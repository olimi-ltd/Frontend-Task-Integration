"use client";

import { useState, useCallback } from "react";
import type { UploadedFile } from "../_schema/agent.schema";
import { ACCEPTED_FILE_TYPES } from "../_schema/agent.schema";
import { uploadFile } from "../_utils/upload-api";

export function useFileUpload(markAsDirty?: () => void) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  /**
   * Uploads a single file using the 3-step flow with progress tracking
   */
  const uploadSingleFile = useCallback(async (file: File, index: number) => {
    try {
      // Update status to uploading
      setUploadedFiles((prev) =>
        prev.map((f, i) =>
          i === index ? { ...f, status: "uploading" as const, progress: 0 } : f
        )
      );

      // Execute 3-step upload flow
      const attachment = await uploadFile(file, (progress) => {
        setUploadedFiles((prev) =>
          prev.map((f, i) =>
            i === index ? { ...f, progress } : f
          )
        );
      });

      // Update status to success
      setUploadedFiles((prev) =>
        prev.map((f, i) =>
          i === index
            ? {
                ...f,
                status: "success" as const,
                progress: 100,
                attachmentId: String(attachment.id),
              }
            : f
        )
      );
    } catch (error) {
      // Update status to error
      setUploadedFiles((prev) =>
        prev.map((f, i) =>
          i === index
            ? {
                ...f,
                status: "error" as const,
                error: error instanceof Error ? error.message : "Upload failed",
              }
            : f
        )
      );
    }
  }, []);

  /**
   * Handles multiple files - adds them to the list and starts uploads
   */
  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files) return;

      const newFiles: UploadedFile[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = "." + file.name.split(".").pop()?.toLowerCase();
        if (ACCEPTED_FILE_TYPES.includes(ext)) {
          newFiles.push({
            name: file.name,
            size: file.size,
            file,
            status: "pending",
            progress: 0,
          });
        }
      }

      // Add files to state
      const startIndex = uploadedFiles.length;
      setUploadedFiles((prev) => [...prev, ...newFiles]);
      
      // Mark form as dirty
      if (markAsDirty && newFiles.length > 0) {
        markAsDirty();
      }

      // Start uploading each file
      newFiles.forEach((file, idx) => {
        uploadSingleFile(file.file, startIndex + idx);
      });
    },
    [uploadedFiles.length, uploadSingleFile, markAsDirty]
  );

  /**
   * Retries a failed upload
   */
  const retryUpload = useCallback(
    (index: number) => {
      const file = uploadedFiles[index];
      if (file && file.status === "error") {
        uploadSingleFile(file.file, index);
      }
    },
    [uploadedFiles, uploadSingleFile]
  );

  const removeFile = useCallback((index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
    
    // Mark form as dirty
    if (markAsDirty) {
      markAsDirty();
    }
  }, [markAsDirty]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  return {
    uploadedFiles,
    isDragging,
    handleFiles,
    removeFile,
    retryUpload,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  };
}
