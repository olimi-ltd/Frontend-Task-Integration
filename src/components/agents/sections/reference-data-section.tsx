"use client";

import { useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Upload, FileText, Loader2, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { useFileUpload } from "@/hooks/useFileUpload";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export function ReferenceDataSection() {
  const {
    files,
    uploadFiles,
    removeFile,
    getAttachmentIds,
    retryFile,
    acceptedExtensions,
  } = useFileUpload();
  const [open, setOpen] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    uploadFiles(e.dataTransfer.files);
  };

  const attachmentIds = getAttachmentIds();
  const totalProgress =
    files.length > 0
      ? Math.round(
          files.reduce((sum, f) => sum + (f.progress || 0), 0) / files.length
        )
      : 0;

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer select-none">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Reference Data</CardTitle>
                <CardDescription className="mt-1">
                  Enhance your agent&apos;s knowledge base with uploaded files.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-6 space-y-4">
            {/* Hidden inputs for successful attachments so server action receives them */}
            {attachmentIds.map((id) => (
              <input key={id} type="hidden" name="attachmentIds" value={id} />
            ))}

            {files.length > 0 && (
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Total upload progress</span>
                <span>{totalProgress}%</span>
              </div>
            )}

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
                accept={acceptedExtensions.join(",")}
                onChange={(e) => {
                  uploadFiles(e.target.files);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              />
              <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm font-medium">
                Drag &amp; drop files here, or{" "}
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
            {files.length > 0 ? (
              <div className="space-y-2">
                {files.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-md border px-3 py-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        {f.status === "uploading" && (
                          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
                        )}
                        {f.status === "success" && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
                        )}
                        {f.status === "error" && (
                          <AlertCircle className="h-4 w-4 shrink-0 text-destructive" />
                        )}
                        <span className="text-sm truncate">{f.name}</span>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {formatFileSize(f.size)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {f.status === "uploading" && (
                          <span className="text-xs text-muted-foreground">
                            {f.progress}%
                          </span>
                        )}
                        {f.status === "error" && (
                          <Button
                            variant="outline"
                            size="xs"
                            className="h-7 px-2 text-xs"
                            onClick={() => retryFile(f.id)}
                          >
                            Retry
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          disabled={f.status === "uploading"}
                          onClick={() => removeFile(f.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {f.status === "uploading" && (
                      <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-300"
                          style={{ width: `${f.progress}%` }}
                        />
                      </div>
                    )}
                    {f.status === "error" && f.error && (
                      <p className="mt-1 text-xs text-destructive">
                        {f.error}
                      </p>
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
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

