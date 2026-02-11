import { useState, useRef, useCallback } from "react";
import { uploadAttachment } from "@/lib/api";
import { toast } from "sonner";

export interface UploadedFile {
    name: string;
    size: number;
    file: File;
    status: "uploading" | "success" | "error";
    attachmentId?: string;
    error?: string;
}

const ACCEPTED_TYPES = [".pdf", ".doc", ".docx", ".txt", ".csv", ".xlsx", ".xls"];

export function formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function useFileUpload() {
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFiles = useCallback((files: FileList | null) => {
        if (!files) return;
        const validFiles: File[] = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const ext = "." + file.name.split(".").pop()?.toLowerCase();
            if (ACCEPTED_TYPES.includes(ext)) {
                validFiles.push(file);
            }
        }

        // Add files to state immediately with "uploading" status
        const newEntries: UploadedFile[] = validFiles.map((file) => ({
            name: file.name,
            size: file.size,
            file,
            status: "uploading" as const,
        }));
        setUploadedFiles((prev) => [...prev, ...newEntries]);

        // Trigger upload for each file
        validFiles.forEach((file) => {
            uploadAttachment(file)
                .then((attachment) => {
                    setUploadedFiles((prev) =>
                        prev.map((f) =>
                            f.file === file
                                ? { ...f, status: "success" as const, attachmentId: attachment.id }
                                : f
                        )
                    );
                })
                .catch((err) => {
                    setUploadedFiles((prev) =>
                        prev.map((f) =>
                            f.file === file
                                ? { ...f, status: "error" as const, error: err instanceof Error ? err.message : "Upload failed" }
                                : f
                        )
                    );
                    toast.error(`Failed to upload ${file.name}`);
                });
        });
    }, []);

    const removeFile = (index: number) => {
        setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const retryUpload = useCallback((index: number) => {
        const entry = uploadedFiles[index];
        if (!entry || entry.status !== "error") return;
        setUploadedFiles((prev) =>
            prev.map((f, i) => (i === index ? { ...f, status: "uploading" as const, error: undefined } : f))
        );
        uploadAttachment(entry.file)
            .then((attachment) => {
                setUploadedFiles((prev) =>
                    prev.map((f, i) =>
                        i === index ? { ...f, status: "success" as const, attachmentId: attachment.id } : f
                    )
                );
            })
            .catch((err) => {
                setUploadedFiles((prev) =>
                    prev.map((f, i) =>
                        i === index
                            ? { ...f, status: "error" as const, error: err instanceof Error ? err.message : "Upload failed" }
                            : f
                    )
                );
                toast.error(`Failed to upload ${entry.name}`);
            });
    }, [uploadedFiles]);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
    };

    return {
        uploadedFiles,
        isDragging,
        fileInputRef,
        handleFiles,
        removeFile,
        retryUpload,
        handleDragOver,
        handleDragLeave,
        handleDrop,
        acceptedTypes: ACCEPTED_TYPES,
    };
}
