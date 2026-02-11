/**
 * @file agents.service.ts
 * @description API service layer for the Agents module.
 *
 * All functions communicate with the backend REST API.
 * Base URL is configured via `process.env.BASE_URL` in next.config.ts.
 *
 * Error handling: Each function re-throws errors so they can be
 * caught and handled by the calling hooks/components (e.g. toast notifications).
 */

import axios from "axios";
import {
    AgentDto,
    AgentResponse,
    AttachmentDto,
    AttachmentResponse,
    CallDto,
    CallResponse,
    LanguageDto,
    PromptOrModelDto,
    UploadDto,
    UploadResponse,
    VoiceDto,
} from "../types/agents.types";

/** Base URL for all API requests — set in next.config.ts */
const baseURL = process.env.BASE_URL;

// ─── Dropdown Data Fetchers ──────────────────────────────────────────────────
// These are used as SWR fetcher functions in the hooks layer.

/** Fetch all available languages for the language dropdown. */
export const getLanguages = async (): Promise<LanguageDto[]> => {
    try {
        const { data } = await axios.get(`${baseURL}/languages`);
        return data as LanguageDto[];
    } catch (error) {
        throw error;
    }
};

/** Fetch all available voices for the voice dropdown. */
export const getVoices = async (): Promise<VoiceDto[]> => {
    try {
        const { data } = await axios.get(`${baseURL}/voices`);
        return data as VoiceDto[];
    } catch (error) {
        throw error;
    }
};

/** Fetch all available prompts for the prompt dropdown. */
export const getPrompts = async (): Promise<PromptOrModelDto[]> => {
    try {
        const { data } = await axios.get(`${baseURL}/prompts`);
        return data as PromptOrModelDto[];
    } catch (error) {
        throw error;
    }
};

/** Fetch all available models for the model dropdown. */
export const getModels = async (): Promise<PromptOrModelDto[]> => {
    try {
        const { data } = await axios.get(`${baseURL}/models`);
        return data as PromptOrModelDto[];
    } catch (error) {
        throw error;
    }
};

// ─── File Upload Flow ────────────────────────────────────────────────────────
// Upload flow: getSignedUrl() → UploadFile() → addAttachment()
//
// 1. getSignedUrl  — obtain a pre-signed URL + storage key from the backend
// 2. UploadFile    — PUT the raw file bytes to the signed URL (bucket)
// 3. addAttachment — register the file metadata in the backend DB

/**
 * Step 1: Request a pre-signed upload URL from the backend.
 * @returns {UploadDto} Contains `signedUrl`, `key`, and `expiresIn`.
 */
export const getSignedUrl = async (): Promise<UploadDto> => {
    try {
        const { data } = await axios.post(`${baseURL}/attachments/upload-url`);
        return data as UploadDto;
    } catch (error) {
        throw error;
    }
};

/**
 * Step 2: Upload the file to the storage bucket via the signed URL.
 * @param file      - The File object to upload.
 * @param signedUrl - The pre-signed URL obtained from getSignedUrl().
 */
export const UploadFile = async (file: File, signedUrl: string): Promise<UploadResponse> => {
    try {
        const { data } = await axios.put(signedUrl, file, {
            headers: {
                "Content-Type": "application/octet-stream",
            },
        });
        return data as UploadResponse;
    } catch (error) {
        throw error;
    }
};

/**
 * Step 3: Register the uploaded file as an attachment in the backend.
 * @param attachment - File metadata (key, fileName, fileSize, mimeType).
 * @returns {AttachmentResponse} Contains the attachment `id` used in AgentDto.
 */
export const addAttachment = async (attachment: AttachmentDto): Promise<AttachmentResponse> => {
    try {
        const { data } = await axios.post(`${baseURL}/api/attachments`, attachment);
        return data as AttachmentResponse;
    } catch (error) {
        throw error;
    }
};

// ─── Agent CRUD ──────────────────────────────────────────────────────────────

/**
 * Create a new agent with the given configuration.
 * @param agent - Full agent payload including attachments and tool settings.
 * @returns {AgentResponse} The created agent's `id` and `name`.
 */
export const addAgent = async (agent: AgentDto): Promise<AgentResponse> => {
    try {
        const { data } = await axios.post(`${baseURL}/api/agents`, agent);
        return data as AgentResponse;
    } catch (error) {
        throw error;
    }
};

// ─── Test Call ────────────────────────────────────────────────────────────────

/**
 * Initiate a test call for a specific agent.
 * The agent must be saved first to obtain its ID.
 *
 * @param call - Test call payload (firstName, lastName, gender, phoneNumber).
 * @param id   - The agent ID returned from addAgent().
 * @returns {CallResponse} Call status and identifiers.
 */
export const addTestCall = async (call: CallDto, id: string): Promise<CallResponse> => {
    try {
        const { data } = await axios.post(`${baseURL}/agents/${id}/test-call`, call);
        return data as CallResponse;
    } catch (error) {
        throw error;
    }
};
