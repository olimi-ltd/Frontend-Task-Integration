"use client";

import { useRef, useState } from "react";
import { Upload, X, FileText, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CollapsibleSection } from "./collapsible-section";
import type { UploadedFile } from "@/types/agent";
import { formatFileSize } from "@/lib/utils";

interface ReferenceFilesProps {
  uploadedFiles: UploadedFile[];
  onFilesSelected: (files: FileList | null) => void;
  onRemove: (index: number) => void;
  onRetry: (index: number) => void;
}

export function ReferenceFiles({
  uploadedFiles,
  onFilesSelected,
  onRemove,
  onRetry,
}: ReferenceFilesProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ACCEPTED_TYPES = [
    ".pdf",
    ".doc",
    ".docx",
    ".txt",
    ".csv",
    ".xlsx",
    ".xls",
  ];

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
    onFilesSelected(e.dataTransfer.files);
  };

  return (
    <CollapsibleSection
      title="Reference Data"
      description="Enhance your agent's knowledge base with uploaded files."
    >
      <div className="space-y-4">
        {/* Drop zone */}
        <div
          className={`relative rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            multiple
            accept={ACCEPTED_TYPES.join(",")}
            onChange={(e) => {
              onFilesSelected(e.target.files);
              e.target.value = "";
            }}
          />
          <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium">
            Drag & drop files here, or{" "}
            <button
              type="button"
              className="text-primary underline"
              onClick={() => fileInputRef.current?.click()}
            >
              browse
            </button>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Accepted: .pdf, .doc, .docx, .txt, .csv, .xlsx, .xls
          </p>
        </div>

        {/* File list */}
        {uploadedFiles.length > 0 ? (
          <div className="space-y-2">
            {uploadedFiles.map((f, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-md border px-3 py-2"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {/* Status Icon */}
                  {f.status === "uploading" && (
                    <Loader2 className="h-4 w-4 shrink-0 text-primary animate-spin" />
                  )}
                  {f.status === "success" && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
                  )}
                  {f.status === "error" && (
                    <AlertCircle className="h-4 w-4 shrink-0 text-destructive" />
                  )}
                  {f.status === "pending" && (
                    <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}

                  <div className="flex flex-col min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm truncate">{f.name}</span>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {formatFileSize(f.size)}
                      </span>
                    </div>

                    {/* Progress bar for uploading files */}
                    {f.status === "uploading" && (
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all duration-300"
                            style={{ width: `${f.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {f.progress}%
                        </span>
                      </div>
                    )}

                    {/* Error message */}
                    {f.status === "error" && f.error && (
                      <span className="text-xs text-destructive mt-1">
                        {f.error}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {/* Retry button for failed uploads */}
                  {f.status === "error" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onRetry(i)}
                      title="Retry upload"
                    >
                      <Upload className="h-4 w-4" />
                    </Button>
                  )}

                  {/* Remove button - disabled during upload */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onRemove(i)}
                    disabled={f.status === "uploading"}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-muted-foreground">
            <FileText className="h-10 w-10 mb-2" />
            <p className="text-sm">No Files Available</p>
          </div>
        )}
      </div>
    </CollapsibleSection>
  );
}
