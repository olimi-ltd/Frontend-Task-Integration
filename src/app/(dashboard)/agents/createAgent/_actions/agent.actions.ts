"use server";

import type { Language, Voice, Prompt, Model, AgentFormData } from "../_schema/agent.schema";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

/**
 * Fetch available languages from the API
 */
export async function getLanguages(): Promise<Language[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/languages`, {
      cache: "no-store",
    });
    
    if (!response.ok) {
      throw new Error("Failed to fetch languages");
    }
    
    return response.json();
  } catch (error) {
    console.error("Error fetching languages:", error);
    return [];
  }
}

/**
 * Fetch available voices from the API
 */
export async function getVoices(): Promise<Voice[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/voices`, {
      cache: "no-store",
    });
    
    if (!response.ok) {
      throw new Error("Failed to fetch voices");
    }
    
    return response.json();
  } catch (error) {
    console.error("Error fetching voices:", error);
    return [];
  }
}

/**
 * Fetch available prompts from the API
 */
export async function getPrompts(): Promise<Prompt[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/prompts`, {
      cache: "no-store",
    });
    
    if (!response.ok) {
      throw new Error("Failed to fetch prompts");
    }
    
    return response.json();
  } catch (error) {
    console.error("Error fetching prompts:", error);
    return [];
  }
}

/**
 * Fetch available models from the API
 */
export async function getModels(): Promise<Model[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/models`, {
      cache: "no-store",
    });
    
    if (!response.ok) {
      throw new Error("Failed to fetch models");
    }
    
    return response.json();
  } catch (error) {
    console.error("Error fetching models:", error);
    return [];
  }
}

/**
 * Fetch all form data (languages, voices, prompts, models) concurrently using Promise.all
 * This is more efficient than fetching them sequentially
 */
export async function getAgentFormData() {
  try {
    const [languages, voices, prompts, models] = await Promise.all([
      getLanguages(),
      getVoices(),
      getPrompts(),
      getModels(),
    ]);

    return {
      languages,
      voices,
      prompts,
      models,
    };
  } catch (error) {
    console.error("Error fetching agent form data:", error);
    return {
      languages: [],
      voices: [],
      prompts: [],
      models: [],
    };
  }
}

/**
 * Create a new agent
 */
export async function createAgent(data: AgentFormData) {
  try {
    const response = await fetch(`${API_BASE_URL}/agents`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error("Failed to create agent");
    }
    
    return response.json();
  } catch (error) {
    console.error("Error creating agent:", error);
    throw error;
  }
}

/**
 * Update an existing agent
 */
export async function updateAgent(id: string, data: Partial<AgentFormData>) {
  try {
    const response = await fetch(`${API_BASE_URL}/agents/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error("Failed to update agent");
    }
    
    return response.json();
  } catch (error) {
    console.error("Error updating agent:", error);
    throw error;
  }
}

/**
 * Get signed URL for file upload
 */
export async function getUploadUrl(fileName: string, fileSize: number) {
  try {
    const response = await fetch(`${API_BASE_URL}/attachments/upload-url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fileName, fileSize }),
    });
    
    if (!response.ok) {
      throw new Error("Failed to get upload URL");
    }
    
    return response.json();
  } catch (error) {
    console.error("Error getting upload URL:", error);
    throw error;
  }
}

/**
 * Register attachment after upload
 */
export async function registerAttachment(key: string, fileName: string, fileSize: number, mimeType: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/attachments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        key,
        fileName,
        fileSize,
        mimeType,
      }),
    });
    
    if (!response.ok) {
      throw new Error("Failed to register attachment");
    }
    
    return response.json();
  } catch (error) {
    console.error("Error registering attachment:", error);
    throw error;
  }
}

/**
 * Initiate a test call
 */
export async function initiateTestCall(
  agentId: string, 
  testCallData: {
    firstName: string;
    lastName: string;
    gender: string;
    phoneNumber: string;
  }
) {
  try {
    const response = await fetch(`${API_BASE_URL}/agents/${agentId}/test-call`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(testCallData),
    });
    
    if (!response.ok) {
      throw new Error("Failed to initiate test call");
    }
    
    return response.json();
  } catch (error) {
    console.error("Error initiating test call:", error);
    throw error;
  }
}
