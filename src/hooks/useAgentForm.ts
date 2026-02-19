"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  getLanguages,
  getModels,
  getPrompts,
  getVoices,
} from "@/lib/refrencesApi";
import toast from "react-hot-toast";

import {
  AgentFormInitialData,
  Language,
  Model,
  Prompt,
  UploadedFile,
  Voice,
} from "@/types/agent";

const ACCEPTED_TYPES = [
  ".pdf",
  ".doc",
  ".docx",
  ".txt",
  ".csv",
  ".xlsx",
  ".xls",
];

export function useAgentFormLogic(initialData?: AgentFormInitialData) {
  const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form fields
  const [agentId, setAgentId] = useState(initialData?.id ?? "");
  const [agentName, setAgentName] = useState(initialData?.agentName ?? "");
  const [callType, setCallType] = useState(initialData?.callType ?? "");
  const [language, setLanguage] = useState(initialData?.language ?? "");
  const [voice, setVoice] = useState(initialData?.voice ?? "");
  const [prompt, setPrompt] = useState(initialData?.prompt ?? "");
  const [model, setModel] = useState(initialData?.model ?? "");
  const [latency, setLatency] = useState([initialData?.latency ?? 0.5]);
  const [speed, setSpeed] = useState([initialData?.speed ?? 110]);
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [callScript, setCallScript] = useState(initialData?.callScript ?? "");
  const [serviceDescription, setServiceDescription] = useState(
    initialData?.serviceDescription ?? ""
  );
  const [allowHangUp, setAllowHangUp] = useState(
    initialData?.tools?.allowHangUp
  );
  const [allowCallback, setAllowCallback] = useState(
    initialData?.tools?.allowCallback
  );
  const [liveTransfer, setLiveTransfer] = useState(
    initialData?.tools?.liveTransfer
  );

  // Reference data
  const [languagesList, setLanguagesList] = useState<Language[]>([]);
  const [voicesList, setVoicesList] = useState<Voice[]>([]);
  const [promptsList, setPromptsList] = useState<Prompt[]>([]);
  const [modelsList, setModelsList] = useState<Model[]>([]);

  // File upload
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const requiredFields = [
    { key: "agentName", value: agentName },
    { key: "description", value: description },
    { key: "callType", value: callType },
    { key: "language", value: language },
    { key: "voice", value: voice },
    { key: "prompt", value: prompt },
    { key: "model", value: model },
  ];

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    requiredFields.forEach((field) => {
      if (!field.value) {
        newErrors[field.key] = "This field is required";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const uploadFileToServer = useCallback(
    async (file: File) => {
      try {
        const res1 = await fetch(`${BASE_URL}/attachments/upload-url`, {
          method: "POST",
        });
        if (!res1.ok) throw new Error("Failed to get signed URL");
        const { key, signedUrl } = await res1.json();

        const res2 = await fetch(signedUrl, {
          method: "PUT",
          headers: { "Content-Type": "application/octet-stream" },
          body: file,
        });
        if (!res2.ok) throw new Error("Failed to upload file");

        const res3 = await fetch(`${BASE_URL}/attachments`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            key,
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type,
          }),
        });
        if (!res3.ok) throw new Error("Failed to register file");

        const registeredFile = await res3.json();
        return registeredFile;
      } catch (error: unknown) {
        console.error(error);

        if (error instanceof Error) {
          toast.error(error.message);
        } else {
          toast.error("File Upload failed");
        }
      }
    },
    [BASE_URL]
  );

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files) return;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = "." + file.name.split(".").pop()?.toLowerCase();
        if (!ACCEPTED_TYPES.includes(ext)) continue;

        setUploadedFiles((prev) => [
          ...prev,
          { name: file.name, size: file.size, file },
        ]);

        const registered = await uploadFileToServer(file);

        if (registered) {
          setUploadedFiles((prev) =>
            prev.map((f) =>
              f.file === file
                ? { ...f, id: registered.id, key: registered.key }
                : f
            )
          );
        }
      }
    },
    [uploadFileToServer]
  );

  const removeFile = (index: number) =>
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));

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

  useEffect(() => {
    async function load() {
      try {
        const [languages, voices, prompts, models] = await Promise.all([
          getLanguages(),
          getVoices(),
          getPrompts(),
          getModels(),
        ]);
        setLanguagesList(languages);
        setVoicesList(voices);
        setPromptsList(prompts);
        setModelsList(models);
      } catch (error) {
        console.error(error);
      }
    }
    load();
  }, []);

  const saveAgent = async () => {
    if (!validateForm()) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      const payload = {
        name: agentName,
        description,
        callType,
        language,
        voice,
        prompt,
        model,
        latency: latency[0],
        speed: speed[0],
        callScript,
        serviceDescription,
        attachments: uploadedFiles.map((f) => f.id).filter(Boolean),
        tools: { allowHangUp, allowCallback, liveTransfer },
      };

      const method = agentId ? "PUT" : "POST";
      const url = agentId
        ? `${BASE_URL}/agents/${agentId}`
        : `${BASE_URL}/agents`;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        let errorMessage = "Failed to save agent";

        try {
          const err = await res.json();
          errorMessage = err.message || errorMessage;
        } catch {
          const text = await res.text();
          if (text) errorMessage = text;
        }

        throw new Error(errorMessage);
      }

      const data = await res.json();
      setAgentId(data.id);
      toast.success("Agent saved successfully!");
      return data;
    } catch (error: unknown) {
      console.error(error);

      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Something went wrong");
      }
    }
  };

  return {
    agentId,
    agentName,
    setAgentName,
    callType,
    setCallType,
    language,
    setLanguage,
    voice,
    setVoice,
    prompt,
    setPrompt,
    model,
    setModel,
    latency,
    setLatency,
    speed,
    setSpeed,
    description,
    setDescription,
    callScript,
    setCallScript,
    serviceDescription,
    setServiceDescription,
    allowHangUp,
    setAllowHangUp,
    allowCallback,
    setAllowCallback,
    liveTransfer,
    setLiveTransfer,
    languagesList,
    voicesList,
    promptsList,
    modelsList,
    uploadedFiles,
    handleFiles,
    removeFile,
    fileInputRef,
    isDragging,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    saveAgent,
    errors,
    setErrors,
  };
}
