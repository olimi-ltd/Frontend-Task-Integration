"use server";

import { revalidatePath } from "next/cache";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ||"http://localhost:3001/api";


export async function getAll(endPoint, query = {}) {
  const url = `${API_BASE_URL}${endPoint}`;
  const res = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch ${endPoint}: ${res.statusText}`);
  }

  return res.json();
}


export async function create(endPoint, data, path) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BACK_URL}/${endPoint}`, {
    method: "POST",
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(
      errorData.message || `Create failed with status ${res.status}`
    );
  }

  const result = await res.json();
  revalidatePath(path);
  return result;
}

async function getUploadUrl() {
  const res = await fetch(`${API_BASE_URL}/attachments/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Failed to get upload URL (${res.status})`);
  }

  return res.json();
}

async function uploadFileToSignedUrl(signedUrl, file) {
  const body = Buffer.from(await file.arrayBuffer());
  const res = await fetch(signedUrl, {
    method: "PUT",
    headers: { "Content-Type": "application/octet-stream" },
    body,
  });

  if (!res.ok) {
    throw new Error(`Upload failed (${res.status})`);
  }
}

async function registerAttachment(metadata) {
  const res = await fetch(`${API_BASE_URL}/attachments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(metadata),
  });

  if (!res.ok) {
    throw new Error(`Failed to register attachment (${res.status})`);
  }

  return res.json();
}

async function buildAgentPayloadWithAttachments(formData) {
  const agentIdRaw = formData.get("agentId");
  const agentId = agentIdRaw ? String(agentIdRaw) : undefined;

  // Upload any new reference files server-side and collect attachment ids
  const existingAttachmentIds = (formData.getAll("attachmentIds") || []).map(
    (v) => String(v)
  );

  const referenceFiles = formData.getAll("referenceFiles") || [];
  const uploadedAttachmentIds = [];

  for (const f of referenceFiles) {
    // Some browsers may submit an empty file input entry
    if (!f || typeof f === "string") continue;
    if (!f.name || !f.size) continue;

    const { key, signedUrl } = await getUploadUrl();
    await uploadFileToSignedUrl(signedUrl, f);
    const registered = await registerAttachment({
      key,
      fileName: f.name,
      fileSize: f.size,
      mimeType: f.type || "application/octet-stream",
    });

    if (registered?.id) uploadedAttachmentIds.push(String(registered.id));
  }

  const attachmentIds = Array.from(
    new Set([...existingAttachmentIds, ...uploadedAttachmentIds])
  );

  const tools = {
    allowHangUp: String(formData.get("toolsAllowHangUp") || "") === "true",
    allowCallback: String(formData.get("toolsAllowCallback") || "") === "true",
    liveTransfer: String(formData.get("toolsLiveTransfer") || "") === "true",
  };

  const payload = {
    name: String(formData.get("agentName") || ""),
    description: String(formData.get("description") || ""),
    callType: String(formData.get("callType") || ""),
    language: String(formData.get("language") || ""),
    voice: String(formData.get("voice") || ""),
    prompt: String(formData.get("prompt") || ""),
    model: String(formData.get("model") || ""),
    latency: Number(formData.get("latency") || 0.5),
    speed: Number(formData.get("speed") || 110),
    callScript: String(formData.get("callScript") || ""),
    serviceDescription: String(formData.get("serviceDescription") || ""),
    attachments: attachmentIds,
    tools,
  };

  return { payload, agentId };
}

export async function saveAgentAction(prevState, formData) {
  const { payload, agentId } = await buildAgentPayloadWithAttachments(formData);

  const method = agentId ? "PUT" : "POST";
  const url = agentId
    ? `${API_BASE_URL}/agents/${agentId}`
    : `${API_BASE_URL}/agents`;

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      let message = `Failed to ${agentId ? "update" : "create"} agent`;
      let code = "AGENT_SAVE_FAILED";
      try {
        const err = await res.json();
        if (err?.message) message = String(err.message);
        if (err?.code) code = String(err.code);
      } catch {
        // ignore
      }

      return {
        ...prevState,
        success: false,
        status: "error",
        message,
        code,
        agentId,
      };
    }

    const saved = await res.json();

    return {
      success: true,
      status: "success",
      message: agentId
        ? "Agent updated successfully."
        : "Agent created successfully.",
      agentId: saved?.id,
    };
  } catch (error) {
    console.error("saveAgentAction error", error);
    return {
      ...prevState,
      success: false,
      status: "error",
      message: "Something went wrong while saving your agent. Please try again.",
      code: "AGENT_SAVE_UNEXPECTED",
      agentId,
    };
  }
}

export async function testCallAction(prevState, formData) {
  let agentIdRaw = formData.get("agentId");
  let agentId = agentIdRaw ? String(agentIdRaw) : undefined;

  // Ensure agent is saved first if no id yet
  if (!agentId) {
    const saveResult = await saveAgentAction(
      { status: "idle", message: undefined, agentId: undefined },
      formData
    );

    if (!saveResult || !saveResult.agentId || saveResult.status === "error") {
      return {
        success: false,
        status: undefined,
        message:
          saveResult?.message ||
          "We couldn't save your agent before starting a test call.",
        code: "TEST_CALL_SAVE_FAILED",
      };
    }

    agentId = String(saveResult.agentId);
  }

  const firstName = String(formData.get("testFirstName") || "");
  const lastName = String(formData.get("testLastName") || "");
  const gender = String(formData.get("testGender") || "");
  const phone = String(formData.get("testPhone") || "");

  if (!phone) {
    return {
      success: false,
      status: undefined,
      message: "Phone number is required to start a test call.",
      code: "TEST_CALL_MISSING_PHONE",
    };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/agents/${agentId}/test-call`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        gender,
        phoneNumber: phone,
      }),
    });

    if (!res.ok) {
      let message = "Failed to start test call.";
      let code = "TEST_CALL_FAILED";
      try {
        const err = await res.json();
        if (err?.message) message = String(err.message);
        if (err?.code) code = String(err.code);
      } catch {
        // ignore parse errors
      }

      return {
        success: false,
        status: undefined,
        message,
        code,
      };
    }

    let data = {};
    try {
      data = await res.json();
    } catch {
      // ignore if no JSON body
    }

    const status = data.status || "calling";
    const message = data.message || "Test call started.";

    return {
      success: true,
      status,
      message,
      code: undefined,
    };
  } catch (error) {
    console.error("testCallAction error", error);
    return {
      success: false,
      status: undefined,
      message: "Something went wrong while starting the test call. Please try again.",
      code: "TEST_CALL_UNEXPECTED",
    };
  }
}
