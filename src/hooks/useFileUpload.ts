// hooks/useFileUpload.ts
"use client";

import { useState } from "react";
import { api } from "@/lib/axios";

export interface UploadedFile {
  name: string;
  size: number;
  file: File;
  progress?: number; // 0-100
  status?: "pending" | "uploading" | "success" | "error";
  key?: string;
  attachmentId?: string;
}

export const useFileUpload = () => {
  const [files, setFiles] = useState<UploadedFile[]>([]);

  // Add files
  const addFiles = (newFiles: FileList | File[]) => {
    const arr = Array.from(newFiles).map((f) => ({
      name: f.name,
      size: f.size,
      file: f,
      status: "pending" as const,
      progress: 0,
    }));
    setFiles((prev) => [...prev, ...arr]);
  };

  // Remove file
  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Upload a single file
  const uploadFile = async (fileObj: UploadedFile) => {
    try {
      fileObj.status = "uploading";
      fileObj.progress = 0;
      setFiles([...files]);

      // Step 1: Get signed URL
      const { data: signedData } = await api.post("/attachments/upload-url");
      const { signedUrl, key } = signedData;
      fileObj.key = key;

      // Step 2: Upload file to signed URL
      await api.put(signedUrl, fileObj.file, {
        headers: { "Content-Type": "application/octet-stream" },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total ?? 1)
          );
          fileObj.progress = percent;
          setFiles([...files]);
        },
      });

      // Step 3: Register attachment
      const { data: attachment } = await api.post("/attachments", {
        key,
        fileName: fileObj.file.name,
        fileSize: fileObj.file.size,
        mimeType: fileObj.file.type,
      });

      fileObj.status = "success";
      fileObj.progress = 100;
      fileObj.attachmentId = attachment.id;
      setFiles([...files]);
    } catch (error) {
      console.error("Upload failed:", error);
      fileObj.status = "error";
      setFiles([...files]);
    }
  };

  // Upload all pending files
  const uploadAll = () => {
    files.forEach((f) => f.status !== "success" && uploadFile(f));
  };

  return { files, addFiles, removeFile, uploadFile, uploadAll, setFiles };
};
