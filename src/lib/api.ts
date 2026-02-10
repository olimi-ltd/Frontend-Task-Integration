import { Agent, Attachment } from "../Types/reference";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function saveAgent(agentData: Agent) {
  const method = agentData.id ? "PUT" : "POST";
  const url = agentData.id 
    ? `${BASE_URL}/agents/${agentData.id}`
    : `${BASE_URL}/agents`;

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(agentData),
  });

  if (!res.ok) throw new Error("Failed to save agent");
  return res.json(); // Returns saved agent with id
}

export async function testCall(agentId: string, data: { firstName: string; lastName: string; gender: string; phoneNumber: string }) {
  const res = await fetch(`${BASE_URL}/agents/${agentId}/test-call`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error("Test call failed");
  return res.json();
}

// File upload 3-step
export async function uploadFile(file: File): Promise<string> {
  // Step 1: get signed URL
  const res1 = await fetch(`${BASE_URL}/attachments/upload-url`, { method: "POST" });
  const { key, signedUrl } = await res1.json();

  // Step 2: upload binary
  await fetch(signedUrl, { method: "PUT", body: file });

  // Step 3: register attachment
  const res3 = await fetch(`${BASE_URL}/attachments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, fileName: file.name, fileSize: file.size, mimeType: file.type }),
  });

  const attachment: Attachment = await res3.json();
  return attachment.id;
}
