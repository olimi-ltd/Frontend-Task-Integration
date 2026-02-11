import { useEffect, useState, useCallback } from "react";
import { fetchLanguages, fetchVoices, fetchPrompts, fetchModels } from "@/lib/api";
import type { Language, Voice, Prompt, Model } from "@/types/agent";

export default function useDropdownData() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [languages, setLanguages] = useState<Language[]>([]);
    const [voices, setVoices] = useState<Voice[]>([]);
    const [prompts, setPrompts] = useState<Prompt[]>([]);
    const [models, setModels] = useState<Model[]>([]);

    const refetch = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const [langs, vcs, prpts, mdls] = await Promise.all([
                fetchLanguages(),
                fetchVoices(),
                fetchPrompts(),
                fetchModels(),
            ]);
            setLanguages(langs);
            setVoices(vcs);
            setPrompts(prpts);
            setModels(mdls);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load data");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        refetch();
    }, [refetch]);

    return { isLoading, error, languages, voices, prompts, models, refetch };
}