import { api } from "@/lib/axios";

export const uploadAttachment = async (file: File, onProgress?: (p: number) => void) => {
  const { data: signed } = await api.post("/attachments/upload-url");

  await api.put(signed.signedUrl, file, {
    headers: { "Content-Type": "application/octet-stream" },
    onUploadProgress: (e) => {
      const percent = Math.round((e.loaded * 100) / e.total!);
      onProgress?.(percent);
    },
  });

  const { data: attachment } = await api.post("/attachments", {
    key: signed.key,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
  });

  return attachment;
};
