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

export interface Agent {
  id: string;
  name: string;
}

export interface UploadedFile {
  name: string;
  size: number;
  file: File;
  id?: string;
  key?: string;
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
  id?: string;
  tools?: {
    allowHangUp?: boolean;
    allowCallback?: boolean;
    liveTransfer?: boolean;
  };
}
