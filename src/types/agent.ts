interface Language {
    id: string;
    name: string;
    code: string;
}

interface Voice {
    id: string;
    name: string;
    tag: string;
    language: string;
}

interface Prompt {
    id: string;
    name: string;
    description: string;
}

interface Model {
    id: string;
    name: string;
    description: string;
}

interface CreateAgentPayload {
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
    attachments: string[];
    tools: {
        allowHangUp: boolean;
        allowCallback: boolean;
        liveTransfer: boolean;
    };
}

interface Agent extends CreateAgentPayload {
    id: string;
}

interface UploadUrlResponse {
    key: string;
    signedUrl: string;
    expiresIn: number;
}

interface UploadFileResponse {
    success: boolean;
    key: string;
    message: string;
}

interface Attachment {
    id: string;
    key: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
}


interface TestCallRequest {
    firstName: string;
    lastName: string;
    gender: string;
    phoneNumber: string;
}

interface TestCallResponse {
    success: boolean;
    callId: string;
    agentId: string;
    status: string;
}


export type {
    Language,
    Voice,
    Prompt,
    Model,
    CreateAgentPayload,
    Agent,
    UploadUrlResponse,
    UploadFileResponse,
    Attachment,
    TestCallRequest,
    TestCallResponse
}