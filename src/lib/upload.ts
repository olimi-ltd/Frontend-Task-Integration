import { api } from "./api";

export interface SignedUrlResponse {
  key: string;
  signedUrl: string;
  expiresIn: number;
}

export interface UploadResponse {
  success: boolean;
  key: string;
  message: string;
}

export interface AttachmentResponse {
  id: string;
  key: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export async function requestSignedUrl(): Promise<SignedUrlResponse> {
  const response = await api.post<SignedUrlResponse>("/attachments/upload-url");
  return response.data;
}

export async function uploadToSignedUrl(
  signedUrl: string,
  file: File,
  onProgress?: (progress: UploadProgress) => void,
): Promise<UploadResponse> {
  const response = await api.put<UploadResponse>(signedUrl, file, {
    headers: {
      "Content-Type": "application/octet-stream",
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const loaded = progressEvent.loaded;
        const total = progressEvent.total;
        const percentage = Math.round((loaded / total) * 100);
        onProgress({ loaded, total, percentage });
      }
    },
  });
  return response.data;
}

export async function registerAttachment(
  key: string,
  fileName: string,
  fileSize: number,
  mimeType: string,
): Promise<AttachmentResponse> {
  const response = await api.post<AttachmentResponse>("/attachments", {
    key,
    fileName,
    fileSize,
    mimeType,
  });
  return response.data;
}

export async function uploadFile(
  file: File,
  onProgress?: (progress: UploadProgress) => void,
): Promise<AttachmentResponse> {
  // Step 1: Get signed URL
  const { key, signedUrl } = await requestSignedUrl();

  // Step 2: Upload file
  await uploadToSignedUrl(signedUrl, file, onProgress);

  // Step 3: Register attachment
  const attachment = await registerAttachment(
    key,
    file.name,
    file.size,
    file.type || "application/octet-stream",
  );

  return attachment;
}
