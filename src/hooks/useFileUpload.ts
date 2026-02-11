"use client";

import { useState, useCallback } from "react";
import {
    getUploadUrl,
    uploadFileToSignedUrl,
    registerAttachment,
} from "@/services/attachments";


export type FileUploadStatus = "uploading" | "success" | "error";

export interface FileUploadState {
    id: string;
    file: File;
    name: string;
    size: number;
    status: FileUploadStatus;
    progress: number;
    error?: string;
    attachmentId?: string;
}


const ACCEPTED_EXTENSIONS = [
    ".pdf",
    ".doc",
    ".docx",
    ".txt",
    ".csv",
    ".xlsx",
    ".xls",
];

function isAcceptedFile(file: File): boolean {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    return ACCEPTED_EXTENSIONS.includes(ext);
}


export function useFileUpload() {
    const [files, setFiles] = useState<FileUploadState[]>([]);

    // Helper: update a single file entry by id
    const updateFile = useCallback(
        (id: string, patch: Partial<FileUploadState>) => {
            setFiles((prev) =>
                prev.map((f) => (f.id === id ? { ...f, ...patch } : f))
            );
        },
        []
    );

    const processFile = useCallback(
        async (entry: FileUploadState) => {
            try {
                const { key, signedUrl } = await getUploadUrl();

                try {
                    await uploadFileToSignedUrl(signedUrl, entry.file, (percent) => {
                        updateFile(entry.id, { progress: percent });
                    });
                } catch {
                    updateFile(entry.id, {
                        status: "error",
                        error: "Upload failed",
                    });
                    return;
                }

                try {
                    const registered = await registerAttachment({
                        key,
                        fileName: entry.name,
                        fileSize: entry.size,
                        mimeType: entry.file.type || "application/octet-stream",
                    });

                    updateFile(entry.id, {
                        status: "success",
                        progress: 100,
                        attachmentId: registered.id,
                    });
                } catch {
                    updateFile(entry.id, {
                        status: "error",
                        progress: 100,
                        error: "Upload succeeded but registration failed",
                    });
                }
            } catch {
                updateFile(entry.id, {
                    status: "error",
                    error: "Failed to get upload URL",
                });
            }
        },
        [updateFile]
    );

    const uploadFiles = useCallback(
        (fileList: FileList | null) => {
            if (!fileList) return;

            const newEntries: FileUploadState[] = [];

            for (let i = 0; i < fileList.length; i++) {
                const file = fileList[i];
                if (!isAcceptedFile(file)) continue;

                const entry: FileUploadState = {
                    id: crypto.randomUUID(),
                    file,
                    name: file.name,
                    size: file.size,
                    status: "uploading",
                    progress: 0,
                };
                newEntries.push(entry);
            }

            if (newEntries.length === 0) return;

            setFiles((prev) => [...prev, ...newEntries]);

            newEntries.forEach((entry) => processFile(entry));
        },
        [processFile]
    );

    const removeFile = useCallback((id: string) => {
        setFiles((prev) => prev.filter((f) => f.id !== id));
    }, []);

    const getAttachmentIds = useCallback((): string[] => {
        return files
            .filter((f) => f.status === "success" && f.attachmentId)
            .map((f) => f.attachmentId!);
    }, [files]);

    const retryFile = useCallback(
        (id: string) => {
            setFiles((prev) => {
                const existing = prev.find((f) => f.id === id);
                if (!existing) return prev;

                const entry: FileUploadState = {
                    ...existing,
                    status: "uploading",
                    progress: 0,
                    error: undefined,
                };

                // Start processing again
                processFile(entry);

                return prev.map((f) => (f.id === id ? entry : f));
            });
        },
        [processFile]
    );

    return {
        files,
        uploadFiles,
        removeFile,
        getAttachmentIds,
        retryFile,
        acceptedExtensions: ACCEPTED_EXTENSIONS,
    };
}
