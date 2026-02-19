import { Agent, Language, Model, Prompt, Voice } from "@/types/agent";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!BASE_URL) {
  throw new Error(
    "NEXT_PUBLIC_API_BASE_URL is not set. Please define it in your .env file"
  );
}

async function fetchData<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`);

  if (!res.ok) {
    let errorMessage = `Failed to fetch ${endpoint}`;

    try {
      const err = await res.json();
      errorMessage = err.message || errorMessage;
    } catch {
      const text = await res.text();
      if (text) errorMessage = text;
    }

    throw new Error(errorMessage);
  }

  return res.json();
}

export function getLanguages() {
  return fetchData<Language[]>("/languages");
}

export function getModels() {
  return fetchData<Model[]>("/models");
}

export function getVoices() {
  return fetchData<Voice[]>("/voices");
}

export function getPrompts() {
  return fetchData<Prompt[]>("/prompts");
}

export function getAgents() {
  return fetchData<Agent[]>("/agents");
}