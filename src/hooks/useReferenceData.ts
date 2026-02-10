import { useState, useEffect } from "react";
import { Language, Voice, Prompt, Model } from "../Types/reference";

export function useReferenceData() {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [langRes, voiceRes, promptRes, modelRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/languages`),
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/voices`),
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/prompts`),
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/models`),
        ]);

        setLanguages(await langRes.json());
        setVoices(await voiceRes.json());
        setPrompts(await promptRes.json());
        setModels(await modelRes.json());
      } catch (err) {
        setError("Failed to fetch reference data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, []);

  return { languages, voices, prompts, models, loading, error };
}
