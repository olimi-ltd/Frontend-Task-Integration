"use client";

import { useRef } from "react";
import { Upload, X, FileText, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CollapsibleSection } from "./collapsible-section";
import { useAgentFormContext } from "../_hooks/agent-form-context";
import {
  formatFileSize,
  ACCEPTED_FILE_TYPES,
} from "../_schema/agent.schema";

export function ReferenceData() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    uploadedFiles,
    isDragging,
    handleFiles,
    removeFile,
    retryUpload,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  } = useAgentFormContext();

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
            accept={ACCEPTED_FILE_TYPES.join(",")}
            onChange={(e) => handleFiles(e.target.files)}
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
                className="flex flex-col gap-2 rounded-md border px-3 py-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="text-sm truncate">{f.name}</span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {formatFileSize(f.size)}
                    </span>
                    
                    {/* Status indicators */}
                    {f.status === "success" && (
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                    )}
                    {f.status === "error" && (
                      <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1">
                    {/* Retry button for failed uploads */}
                    {f.status === "error" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0"
                        onClick={() => retryUpload(i)}
                        title="Retry upload"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    )}
                    
                    {/* Remove button */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0"
                      onClick={() => removeFile(i)}
                      disabled={f.status === "uploading"}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Progress bar for uploading files */}
                {(f.status === "uploading" || f.status === "pending") && (
                  <div className="space-y-1">
                    <Progress value={f.progress} className="h-1.5" />
                    <p className="text-xs text-muted-foreground">
                      {f.status === "pending" ? "Preparing..." : `Uploading... ${f.progress}%`}
                    </p>
                  </div>
                )}

                {/* Error message */}
                {f.status === "error" && f.error && (
                  <p className="text-xs text-destructive">{f.error}</p>
                )}

                {/* Success message */}
                {f.status === "success" && (
                  <p className="text-xs text-green-600">Upload complete</p>
                )}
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
