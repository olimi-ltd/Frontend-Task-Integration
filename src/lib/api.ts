import type { Agent, Attachment, CreateAgentPayload, Language, Model, Prompt, UploadUrlResponse, Voice, TestCallRequest, TestCallResponse } from "@/types/agent";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
        headers: { "Content-Type": "application/json" },
        ...options,
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
}

export async function fetchLanguages(): Promise<Language[]> {
    return fetchApi<Language[]>("/languages");
}
export async function fetchVoices(): Promise<Voice[]> {
    return fetchApi<Voice[]>("/voices");
}
export async function fetchPrompts(): Promise<Prompt[]> {
    return fetchApi<Prompt[]>("/prompts");
}
export async function fetchModels(): Promise<Model[]> {
    return fetchApi<Model[]>("/models");
}

export async function createAgent(payload: CreateAgentPayload): Promise<Agent> {
    return fetchApi<Agent>("/agents", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

export async function updateAgent(id: string, payload: CreateAgentPayload): Promise<Agent> {
    return fetchApi<Agent>(`/agents/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
    });
}

export async function uploadAttachment(file: File): Promise<Attachment> {

    const uploadUrlResponse = await fetchApi<UploadUrlResponse>("/attachments/upload-url", { method: "POST" });
    const { key, signedUrl } = uploadUrlResponse;
    const res = await fetch(signedUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/octet-stream" },
        body: file,
    });
    if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
    const attachment = await fetchApi<Attachment>("/attachments", {
        method: "POST",
        body: JSON.stringify({
            key,
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type,
        }),
    });
    return attachment;
}

export async function initTestCall(agentId: string, testCallRequest: TestCallRequest): Promise<TestCallResponse> {
    return fetchApi<TestCallResponse>(`/agents/${agentId}/test-call`, {
        method: "POST",
        body: JSON.stringify(testCallRequest),
    });
}