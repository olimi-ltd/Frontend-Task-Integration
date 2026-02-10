import type { 
  Language, 
  Voice, 
  Prompt, 
  Model,
  UploadUrlResponse,
  AttachmentResponse,
  AgentData,
  TestCallData,
  TestCallResponse
} from "@/types/agent.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';

export async function fetchDropdownData() {
  const [languagesRes, voicesRes, promptsRes, modelsRes] = await Promise.all([
    fetch(`${API_BASE_URL}/languages`),
    fetch(`${API_BASE_URL}/voices`),
    fetch(`${API_BASE_URL}/prompts`),
    fetch(`${API_BASE_URL}/models`),
  ]);

  const [languages, voices, prompts, models] = await Promise.all([
    languagesRes.json(),
    voicesRes.json(),
    promptsRes.json(),
    modelsRes.json(),
  ]);

  return { languages, voices, prompts, models };
}

export async function uploadFile(
  file: File,
  onProgress?: (progress: number) => void
): Promise<AttachmentResponse> {
  const uploadUrlRes = await fetch(`${API_BASE_URL}/attachments/upload-url`, {
    method: 'POST',
  });
  const { key, signedUrl } = await uploadUrlRes.json();

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    
    if (onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };
    }
    
    xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve() : reject();
    xhr.onerror = reject;
    
    xhr.open('PUT', signedUrl);
    xhr.send(file);
  });

  const attachmentRes = await fetch(`${API_BASE_URL}/attachments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      key,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || 'application/octet-stream',
    }),
  });
  
  return attachmentRes.json();
}

export async function saveAgent(agentData: AgentData): Promise<AgentData> {
  const url = agentData.id 
    ? `${API_BASE_URL}/agents/${agentData.id}` 
    : `${API_BASE_URL}/agents`;
  
  const response = await fetch(url, {
    method: agentData.id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(agentData),
  });
  
  return response.json();
}

export async function initiateTestCall(
  agentId: string,
  testCallData: TestCallData
): Promise<TestCallResponse> {
  const response = await fetch(`${API_BASE_URL}/agents/${agentId}/test-call`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(testCallData),
  });
  
  return response.json();
}
