import { useState, useEffect } from "react";

export interface Language {
  id: string;
  name: string;
  code: string;
}
export interface Voice {
  id: string;
  name: string;
  tag: string;
  language: string;
}
export interface Prompt {
  id: string;
  name: string;
  description: string;
}
export interface Model {
  id: string;
  name: string;
  description: string;
}

export function useFetchDropDowns() {
  const [data, setData] = useState<{
    languages: Language[];
    voices: Voice[];
    prompts: Prompt[];
    models: Model[];
  }>({
    languages: [],
    voices: [],
    prompts: [],
    models: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

      const responses = await Promise.all([
        fetch(`${baseUrl}/languages`),
        fetch(`${baseUrl}/voices`),
        fetch(`${baseUrl}/prompts`),
        fetch(`${baseUrl}/models`),
      ]);

      if (responses.some((r) => !r.ok))
        throw new Error("Failed to load dropdown data");

      const [languages, voices, prompts, models] =
        await Promise.all(responses.map((r) => r.json()));

      setData({ languages, voices, prompts, models });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Something went wrong";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    ...data,
    loading,
    error,
    refetch: fetchData,
  };
}
