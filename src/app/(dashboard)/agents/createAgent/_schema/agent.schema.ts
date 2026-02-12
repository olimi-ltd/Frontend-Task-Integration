// Type definitions for Agent feature
import { z } from "zod";

export type UploadStatus = "pending" | "uploading" | "success" | "error";

export interface UploadedFile {
  name: string;
  size: number;
  file: File;
  status: UploadStatus;
  progress: number;
  attachmentId?: string;
  error?: string;
}

export interface Language {
  id: string;
  name: string;
  code: string;
}

export interface Voice {
  id: string;
  name: string;
  tag: string;
}

export interface Prompt {
  id: string;
  name: string;
  description?: string;
  template?: string;
}

export interface Model {
  id: string;
  name: string;
  description?: string;
  version?: string;
}

export interface AgentFormData {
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
  attachments: string[];
  allowHangup: boolean;
  allowCallback: boolean;
  liveTransfer: boolean;
}

export interface AgentFormInitialData {
  id?: string;
  agentName?: string;
  description?: string;
  callType?: string;
  language?: string;
  voice?: string;
  prompt?: string;
  model?: string;
  latency?: number;
  speed?: number;
  callScript?: string;
  serviceDescription?: string;
}

export interface TestCallData {
  firstName: string;
  lastName: string;
  gender: string;
  phoneNumber: string;
}

// ============================================
// Hook State Interfaces
// ============================================

/**
 * State interface for basic agent settings hook
 */
export interface BasicSettingsState {
  agentName: string;
  setAgentName: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  callType: string;
  setCallType: (value: string) => void;
  language: string;
  setLanguage: (value: string) => void;
  voice: string;
  setVoice: (value: string) => void;
  prompt: string;
  setPrompt: (value: string) => void;
  model: string;
  setModel: (value: string) => void;
  latency: number[];
  setLatency: (value: number[]) => void;
  speed: number[];
  setSpeed: (value: number[]) => void;
  callScript: string;
  setCallScript: (value: string) => void;
  serviceDescription: string;
  setServiceDescription: (value: string) => void;
  basicSettingsMissing: number;
}

/**
 * State interface for agent tools hook
 */
export interface AgentToolsState {
  allowHangup: boolean;
  setAllowHangup: (value: boolean) => void;
  allowCallback: boolean;
  setAllowCallback: (value: boolean) => void;
  liveTransfer: boolean;
  setLiveTransfer: (value: boolean) => void;
}

/**
 * State interface for test call hook
 */
export interface TestCallState {
  testFirstName: string;
  setTestFirstName: (value: string) => void;
  testLastName: string;
  setTestLastName: (value: string) => void;
  testGender: string;
  setTestGender: (value: string) => void;
  testPhone: string;
  setTestPhone: (value: string) => void;
  isTestCallInProgress: boolean;
  handleStartCall: () => Promise<void>;
}

/**
 * Dependencies required by test call hook
 */
export interface TestCallDependencies {
  agentId: string | null;
  setAgentId: (id: string) => void;
  handleSave: () => Promise<void>;
  agentName: string;
  description: string;
  callType: string;
  language: string;
  voice: string;
  prompt: string;
  model: string;
  latency: number[];
  speed: number[];
  callScript: string;
  serviceDescription: string;
  allowHangup: boolean;
  allowCallback: boolean;
  liveTransfer: boolean;
  uploadedFiles: UploadedFile[];
}

/**
 * State interface for agent save hook
 */
export interface AgentSaveState {
  agentId: string | null;
  setAgentId: (id: string) => void;
  isSaving: boolean;
  handleSave: () => Promise<void>;
  heading: string;
  saveLabel: string;
}

/**
 * Dependencies required by agent save hook
 */
export interface SaveDependencies {
  mode: "create" | "edit";
  agentName: string;
  description: string;
  callType: string;
  language: string;
  voice: string;
  prompt: string;
  model: string;
  latency: number[];
  speed: number[];
  callScript: string;
  serviceDescription: string;
  allowHangup: boolean;
  allowCallback: boolean;
  liveTransfer: boolean;
  uploadedFiles: UploadedFile[];
}

// ============================================
// Component Props Interfaces
// ============================================

/**
 * Props for AgentForm component
 */
export interface AgentFormProps {
  mode: "create" | "edit";
  initialData?: AgentFormInitialData;
  languages?: Language[];
  voices?: Voice[];
  prompts?: Prompt[];
  models?: Model[];
}

/**
 * Props for AgentFormProvider context
 */
export interface AgentFormProviderProps {
  mode: "create" | "edit";
  initialData?: AgentFormInitialData;
  languages?: Language[];
  voices?: Voice[];
  prompts?: Prompt[];
  models?: Model[];
  children: React.ReactNode;
}

/**
 * Props for CollapsibleSection component
 */
export interface CollapsibleSectionProps {
  title: string;
  description: string;
  badge?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

// ============================================
// API Response Interfaces
// ============================================

/**
 * Response from signed URL request
 */
export interface SignedUrlResponse {
  signedUrl: string;
  fileId: string;
}

/**
 * Response from attachment registration
 */
export interface AttachmentResponse {
  id: string | number;
  filename: string;
  fileUrl: string;
  createdAt: string;
}

// Utility function
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

// Constants
export const ACCEPTED_FILE_TYPES = [
  ".pdf",
  ".doc",
  ".docx",
  ".txt",
  ".csv",
  ".xlsx",
  ".xls",
];

export const MAX_SCRIPT_LENGTH = 20000;

// ============================================
// Zod Validation Schema
// ============================================

export const agentFormSchema = z.object({
  agentName: z
    .string()
    .min(1, "Agent name is required")
    .max(100, "Agent name must be less than 100 characters"),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional()
    .or(z.literal("")),
  callType: z
    .string()
    .min(1, "Call type is required"),
  language: z
    .string()
    .min(1, "Language is required"),
  voice: z
    .string()
    .min(1, "Voice is required"),
  prompt: z
    .string()
    .min(1, "Prompt is required"),
  model: z
    .string()
    .min(1, "Model is required"),
  latency: z
    .union([
      z.array(z.number()).length(1, "Latency must be a single value"),
      z.number()
    ])
    .transform(val => Array.isArray(val) ? val : [val]),
  speed: z
    .union([
      z.array(z.number()).length(1, "Speed must be a single value"),
      z.number()
    ])
    .transform(val => Array.isArray(val) ? val : [val]),
  callScript: z
    .string()
    .max(MAX_SCRIPT_LENGTH, `Call script must be less than ${MAX_SCRIPT_LENGTH} characters`)
    .optional()
    .or(z.literal("")),
  serviceDescription: z
    .string()
    .max(MAX_SCRIPT_LENGTH, `Service description must be less than ${MAX_SCRIPT_LENGTH} characters`)
    .optional()
    .or(z.literal("")),
  attachments: z.array(z.union([z.string(), z.number()])).transform(arr => arr?.map(id => String(id))).optional(),
  allowHangup: z.boolean().default(false),
  allowCallback: z.boolean().default(false),
  liveTransfer: z.boolean().default(false),
});

export type AgentFormValidation = z.infer<typeof agentFormSchema>;

export type ValidationErrors = Partial<Record<keyof AgentFormValidation, string>>;
