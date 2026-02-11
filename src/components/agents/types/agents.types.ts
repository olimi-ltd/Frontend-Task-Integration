/**
 
 * These types mirror the backend DTOs and API response shapes.
 * Any changes to API contracts should be reflected here.
 */

// ─── Dropdown / Lookup Types ─────────────────────────────────────────────────

/** Language option returned by GET /languages */
export type LanguageDto = {
  id: string;
  name: string;
  code: string;
};

/** Voice option returned by GET /voices */
export type VoiceDto = {
  id: string;
  name: string;
  /** Tag label (e.g. "Premium", "Neural") displayed as a badge */
  tag: string;
  language: string;
};

/** Shared shape for both Prompt and Model options (GET /prompts, GET /models) */
export type PromptOrModelDto = {
  id: string;
  name: string;
  description: string;
};

// ─── File Upload Types ───────────────────────────────────────────────────────

/**
 * Response from POST /attachments/upload-url
 * Contains the pre-signed URL to upload a file to the storage bucket.
 */
export type UploadDto = {
  /** Unique storage key for the uploaded file */
  key: string;
  /** Pre-signed URL to PUT the file to */
  signedUrl: string;
  /** URL expiry time in seconds */
  expiresIn: number;
};

/**
 * Response after uploading the file to the signed URL (PUT).
 * Confirms whether the upload to the bucket succeeded.
 */
export type UploadResponse = {
  success: boolean;
  key: string;
  message: string;
};

/**
 * Payload for POST /api/attachments
 * Registers the uploaded file as an attachment in the backend.
 */
export type AttachmentDto = {
  /** Storage key obtained from UploadDto */
  key: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
};

/**
 * Response from POST /api/attachments
 * The `id` is used to reference this attachment when creating/updating an agent.
 */
export type AttachmentResponse = {
  /** Unique attachment ID — used in AgentDto.attachments[] */
  id: string;
  key: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
};

// ─── Test Call Types ─────────────────────────────────────────────────────────

/** Payload for POST /agents/:id/test-call */
export type CallDto = {
  firstName: string;
  lastName: string;
  gender: "Male" | "Female";
  phoneNumber: string;
};

/** Response from POST /agents/:id/test-call */
export type CallResponse = {
  success: boolean;
  callId: string;
  agentId: string;
  status: string;
};

// ─── Agent CRUD Types ────────────────────────────────────────────────────────

/**
 * Payload for POST /api/agents (create agent).
 * All fields map directly to the agent configuration form.
 */
export type AgentDto = {
  name: string;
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
  /** Array of attachment IDs (from AttachmentResponse.id) */
  attachments: string[];
  /** Tool toggles for call-handling behaviour */
  tools: {
    allowHangUp: boolean;
    allowCallback: boolean;
    liveTransfer: boolean;
  };
};

/** Response from POST /api/agents */
export type AgentResponse = {
  /** The newly created agent's unique ID — needed for test calls */
  id: string;
  name: string;
};