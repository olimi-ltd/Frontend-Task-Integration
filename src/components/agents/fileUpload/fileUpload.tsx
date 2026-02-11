"use client";
import { useRef, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export interface UploadedFile {
  name: string;
  size: number;
  file: File;
  progress?: number;
  status?: "pending" | "uploading" | "success" | "error";
  attachmentId?: string;
}

export function FileUpload({ uploadedFiles, setUploadedFiles, API_BASE }: {
  uploadedFiles: UploadedFile[];
  setUploadedFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
  API_BASE: string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const ACCEPTED_TYPES = [".pdf", ".doc", ".docx", ".txt", ".csv", ".xlsx", ".xls"];

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files) return;
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = "." + file.name.split(".").pop()?.toLowerCase();
        if (!ACCEPTED_TYPES.includes(ext)) continue;

        const uploadedFile: UploadedFile = { name: file.name, size: file.size, file, status: "pending", progress: 0 };
        setUploadedFiles((prev) => [...prev, uploadedFile]);

        try {
          uploadedFile.status = "uploading";
          setUploadedFiles((prev) => [...prev]);

          const res = await fetch(`${API_BASE}/attachments/upload-url`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filename: file.name, contentType: file.type }),
          });
          const { signedUrl, attachmentId } = await res.json();

          await new Promise<void>((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open("PUT", signedUrl);
            xhr.upload.onprogress = (event) => {
              if (event.lengthComputable) {
                uploadedFile.progress = Math.round((event.loaded / event.total) * 100);
                setUploadedFiles((prev) => [...prev]);
              }
            };
            xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error("Upload failed")));
            xhr.onerror = () => reject(new Error("Upload error"));
            xhr.send(file);
          });

          await fetch(`${API_BASE}/attachments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: attachmentId }) });

          uploadedFile.status = "success";
          uploadedFile.attachmentId = attachmentId;
          uploadedFile.progress = 100;
          setUploadedFiles((prev) => [...prev]);
        } catch (err) {
          uploadedFile.status = "error";
          setUploadedFiles((prev) => [...prev]);
          console.error(err);
        }
      }
    },
    [API_BASE, setUploadedFiles]
  );

  const removeFile = (index: number) => setUploadedFiles((prev) => prev.filter((_, i) => i !== index));

  return (
    <div
      className={`border border-dashed rounded-md p-4 flex flex-col items-center justify-center gap-2 ${isDragging ? "border-blue-500 bg-blue-50" : "border-muted"}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
      onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
      onClick={() => fileInputRef.current?.click()}
    >
      <p>Drag & Drop files here or click to upload</p>
      <Button variant="outline">Select Files</Button>
      <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />

      <div className="mt-4 flex flex-col gap-2 w-full">
        {uploadedFiles.map((file, idx) => (
          <div key={idx} className="flex flex-col border p-2 rounded">
            <div className="flex justify-between items-center mb-1">
              <p className="font-medium">{file.name}</p>
              <Button variant="ghost" size="sm" onClick={() => removeFile(idx)}><X className="w-4 h-4" /></Button>
            </div>
            <div className="relative h-2 w-full bg-gray-200 rounded">
              <div className={`h-2 rounded transition-all duration-200 ${file.status === "success" ? "bg-green-500" : file.status === "error" ? "bg-red-500" : "bg-blue-500"}`} style={{ width: `${file.progress || 0}%` }} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">{file.status === "uploading" ? `Uploading... ${file.progress || 0}%` : file.status === "success" ? "Uploaded" : file.status === "error" ? "Error" : "Pending"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
