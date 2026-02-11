const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

// ── Types ──────────────────────────────────────────────────────────────

export interface UploadUrlResponse {
    key: string;
    signedUrl: string;
    expiresIn: number;
}

export interface UploadResult {
    success: boolean;
    key: string;
    message: string;
}

export interface AttachmentMetadata {
    key: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
}

export interface RegisteredAttachment {
    id: string;
    key: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
}

// ── Step 1: Request a signed upload URL ────────────────────────────────

export async function getUploadUrl(): Promise<UploadUrlResponse> {
    const res = await fetch(`${API_BASE_URL}/attachments/upload-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) {
        throw new Error(`Failed to get upload URL (${res.status})`);
    }

    return res.json();
}

// ── Step 2: Upload file to the signed URL (XMLHttpRequest for progress) ─

export function uploadFileToSignedUrl(
    signedUrl: string,
    file: File,
    onProgress?: (percent: number) => void
): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener("progress", (e) => {
            if (e.lengthComputable && onProgress) {
                const percent = Math.round((e.loaded / e.total) * 100);
                onProgress(percent);
            }
        });

        xhr.addEventListener("load", () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    resolve(JSON.parse(xhr.responseText));
                } catch {
                    resolve({ success: true, key: "", message: "Upload completed" });
                }
            } else {
                reject(new Error(`Upload failed (${xhr.status})`));
            }
        });

        xhr.addEventListener("error", () => {
            reject(new Error("Upload failed — network error"));
        });

        xhr.addEventListener("abort", () => {
            reject(new Error("Upload aborted"));
        });

        xhr.open("PUT", signedUrl);
        xhr.setRequestHeader("Content-Type", "application/octet-stream");
        xhr.send(file);
    });
}

// ── Step 3: Register the attachment ────────────────────────────────────

export async function registerAttachment(
    metadata: AttachmentMetadata
): Promise<RegisteredAttachment> {
    const res = await fetch(`${API_BASE_URL}/attachments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(metadata),
    });

    if (!res.ok) {
        throw new Error(`Failed to register attachment (${res.status})`);
    }

    return res.json();
}
