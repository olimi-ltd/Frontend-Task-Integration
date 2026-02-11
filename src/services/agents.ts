const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

export interface AgentPayload {
  agentName: string;
  description: string;
  callType: string;
  language: string;
  voice: string;
  prompt: string;
  model: string;
  latency: number;
  speed: number;
  callScript: string;
  serviceDescription: string;
  attachmentIds: string[];
}

export interface AgentResponse extends AgentPayload {
  id: string;
  // Allow additional fields without forcing callers to type them all
  [key: string]: unknown;
}

async function sendAgentRequest(
  method: "POST" | "PUT",
  payload: AgentPayload,
  agentId?: string
): Promise<AgentResponse> {
  const url =
    method === "POST"
      ? `${API_BASE_URL}/agents`
      : `${API_BASE_URL}/agents/${agentId}`;

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let message = `Failed to ${method === "POST" ? "create" : "update"} agent`;
    try {
      const errorBody = await res.json();
      if (errorBody && typeof errorBody.message === "string") {
        message = errorBody.message;
      }
    } catch {
      // Ignore JSON parse errors and fall back to generic message
    }

    throw new Error(message);
  }

  return res.json();
}

export async function createAgent(
  payload: AgentPayload
): Promise<AgentResponse> {
  return sendAgentRequest("POST", payload);
}

export async function updateAgent(
  id: string,
  payload: AgentPayload
): Promise<AgentResponse> {
  return sendAgentRequest("PUT", payload, id);
}

