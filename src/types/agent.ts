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

export interface AgentFormInitialData {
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
