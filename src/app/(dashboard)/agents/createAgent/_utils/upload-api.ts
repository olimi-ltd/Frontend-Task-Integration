/**
 * Utilities for handling the 3-step file upload flow:
 * 1. Request a signed URL
 * 2. Upload file to signed URL
 * 3. Register the attachment
 */

import type {
  SignedUrlResponse,
  AttachmentResponse,
} from "../_schema/agent.schema";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

/**
 * Step 1: Request a signed URL for file upload
 */
export async function requestSignedUrl(
  fileName: string,
  fileType: string,
  fileSize: number
): Promise<SignedUrlResponse> {
  const response = await fetch(`${API_BASE_URL}/attachments/upload-url`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fileName,
      fileType,
      fileSize,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to request signed URL: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Step 2: Upload file to the signed URL
 */
export async function uploadToSignedUrl(
  signedUrl: string,
  file: File,
  onProgress?: (progress: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    // Track upload progress
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && onProgress) {
        const progress = Math.round((event.loaded / event.total) * 100);
        onProgress(progress);
      }
    });

    // Handle completion
    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    });

    // Handle errors
    xhr.addEventListener("error", () => {
      reject(new Error("Network error during upload"));
    });

    xhr.addEventListener("abort", () => {
      reject(new Error("Upload aborted"));
    });

    // Send the file
    xhr.open("PUT", signedUrl);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.send(file);
  });
}

/**
 * Step 3: Register the attachment in the database
 */
export async function registerAttachment(
  fileId: string,
  fileName: string,
  fileSize: number,
  fileType: string
): Promise<AttachmentResponse> {
  const response = await fetch(`${API_BASE_URL}/attachments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fileId,
      fileName,
      fileSize,
      fileType,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to register attachment: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Complete 3-step upload flow for a single file
 */
export async function uploadFile(
  file: File,
  onProgress?: (progress: number) => void
): Promise<AttachmentResponse> {
  // Step 1: Request signed URL (33% of total progress)
  onProgress?.(10);
  const { signedUrl, fileId } = await requestSignedUrl(
    file.name,
    file.type,
    file.size
  );

  // Step 2: Upload to signed URL (33% - 90% of total progress)
  await uploadToSignedUrl(signedUrl, file, (uploadProgress) => {
    // Map 0-100 upload progress to 33-90 overall progress
    const overallProgress = 10 + Math.round(uploadProgress * 0.8);
    onProgress?.(overallProgress);
  });

  // Step 3: Register attachment (90% - 100% of total progress)
  onProgress?.(95);
  const attachment = await registerAttachment(
    fileId,
    file.name,
    file.size,
    file.type
  );

  onProgress?.(100);
  return attachment;
}
