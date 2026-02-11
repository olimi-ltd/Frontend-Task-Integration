/**
 * @file useAgents.ts
 * @description Custom React hooks for the Agents module.
 *
 * ── Data-fetching hooks (SWR-based) ──
 * - useLanguages()  — fetches language options for dropdowns
 * - useVoices()     — fetches voice options for dropdowns
 * - usePrompts()    — fetches prompt options for dropdowns
 * - useModels()     — fetches model options for dropdowns
 *
 * ── Action hooks (imperative) ──
 * - useFileAttachment() — exposes the 3-step file upload flow
 * - useTestAgent()      — exposes the test call API
 * - useAgentOperations()— exposes agent CRUD (create)
 *
 * SWR handles caching, revalidation, and error/loading states automatically.
 * Action hooks are simple wrappers that decouple service imports from components.
 */

import useSWR from "swr";
import {
    getLanguages,
    getVoices,
    getPrompts,
    getModels,
    getSignedUrl,
    UploadFile,
    addAttachment,
    addTestCall,
    addAgent,
} from "../services/agents.service";
import { LanguageDto, VoiceDto, PromptOrModelDto } from "../types/agents.types";

// ─── SWR Data-Fetching Hooks ─────────────────────────────────────────────────

/**
 * Fetches available languages for the language selector.
 * @returns languages    - Array of LanguageDto (undefined while loading)
 * @returns isLanguagesLoading - true while the initial fetch is in progress
 * @returns isLanguagesError   - SWR error object if the fetch failed
 */
export const useLanguages = () => {
    const { data, error, isLoading } = useSWR<LanguageDto[]>("getLanguages", getLanguages);
    return {
        languages: data,
        isLanguagesLoading: isLoading,
        isLanguagesError: error,
    };
};

/**
 * Fetches available voices for the voice selector.
 * @returns voices          - Array of VoiceDto (undefined while loading)
 * @returns isVoicesLoading - true while the initial fetch is in progress
 * @returns isVoicesError   - SWR error object if the fetch failed
 */
export const useVoices = () => {
    const { data, error, isLoading } = useSWR<VoiceDto[]>("getVoices", getVoices);
    return {
        voices: data,
        isVoicesLoading: isLoading,
        isVoicesError: error,
    };
};

/**
 * Fetches available prompts for the prompt selector.
 * @returns prompts          - Array of PromptOrModelDto (undefined while loading)
 * @returns isPromptsLoading - true while the initial fetch is in progress
 * @returns isPromptsError   - SWR error object if the fetch failed
 */
export const usePrompts = () => {
    const { data, error, isLoading } = useSWR<PromptOrModelDto[]>("getPrompts", getPrompts);
    return {
        prompts: data,
        isPromptsLoading: isLoading,
        isPromptsError: error,
    };
};

/**
 * Fetches available models for the model selector.
 * @returns models          - Array of PromptOrModelDto (undefined while loading)
 * @returns isModelsLoading - true while the initial fetch is in progress
 * @returns isModelsError   - SWR error object if the fetch failed
 */
export const useModels = () => {
    const { data, error, isLoading } = useSWR<PromptOrModelDto[]>("getModels", getModels);
    return {
        models: data,
        isModelsLoading: isLoading,
        isModelsError: error,
    };
};

// ─── Action Hooks ────────────────────────────────────────────────────────────

/**
 * Exposes the 3-step file upload flow:
 *   1. getSignedUrl()   → obtain a pre-signed upload URL
 *   2. uploadFile()     → PUT file bytes to the signed URL
 *   3. addAttachment()  → register the file in the backend
 */
export const useFileAttachment = () => {
    return {
        getSignedUrl,
        uploadFile: UploadFile,
        addAttachment,
    };
};

/**
 * Exposes the test call API.
 * Requires an agent ID (from addAgent response) to initiate a call.
 */
export const useTestAgent = () => {
    return {
        addTestCall,
    };
};

/**
 * Exposes agent CRUD operations.
 * Currently supports creating a new agent via addAgent().
 */
export const useAgentOperations = () => {
    return {
        addAgent,
    };
};
