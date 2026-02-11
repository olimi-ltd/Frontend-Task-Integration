"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAll, api } from "@/lib/api";
import { uploadFile, type UploadProgress } from "@/lib/upload";
import { toast } from "sonner";
import type { Language, Voice, Prompt, Model } from "@/types/api";
import type {
  UploadedFile,
  UploadStatus,
  AgentFormInitialData,
} from "@/types/agent";

import { BasicSettings } from "./form-sections/basic-settings";
import { ScriptAndDescription } from "./form-sections/script-and-description";
import { ReferenceFiles } from "./form-sections/reference-files";
import { AgentTools } from "./form-sections/agent-tools";
import { TestCallPanel } from "./form-sections/test-call-panel";

interface AgentFormProps {
  mode: "create" | "edit";
  initialData?: AgentFormInitialData;
}

export function AgentForm({ mode, initialData }: AgentFormProps) {
  // Form state — initialized from initialData when provided
  const [agentName, setAgentName] = useState(initialData?.agentName ?? "");
  const [callType, setCallType] = useState(initialData?.callType ?? "");
  const [language, setLanguage] = useState(initialData?.language ?? "");
  const [voice, setVoice] = useState(initialData?.voice ?? "");
  const [prompt, setPrompt] = useState(initialData?.prompt ?? "");
  const [model, setModel] = useState(initialData?.model ?? "");
  const [latency, setLatency] = useState([initialData?.latency ?? 0.5]);
  const [speed, setSpeed] = useState([initialData?.speed ?? 110]);
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );

  // Call Script
  const [callScript, setCallScript] = useState(initialData?.callScript ?? "");

  // Service/Product Description
  const [serviceDescription, setServiceDescription] = useState(
    initialData?.serviceDescription ?? "",
  );

  // Reference Data
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  
  // Test Call
  const [testFirstName, setTestFirstName] = useState("");
  const [testLastName, setTestLastName] = useState("");
  const [testGender, setTestGender] = useState("");
  const [testPhone, setTestPhone] = useState("");

  // Tools
  const [allowHangUp, setAllowHangUp] = useState(false);
  const [allowCallback, setAllowCallback] = useState(false);
  const [liveTransfer, setLiveTransfer] = useState(false);

  // Save state
  const [agentId, setAgentId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Test call state
  const [isTestCalling, setIsTestCalling] = useState(false);

  // Unsaved changes state
  const [isDirty, setIsDirty] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Mark form as loaded on mount
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Track changes to form fields
  useEffect(() => {
    if (isLoaded) {
      setIsDirty(true);
    }
  }, [
    agentName,
    description,
    callType,
    language,
    voice,
    prompt,
    model,
    latency,
    speed,
    callScript,
    serviceDescription,
    uploadedFiles,
    allowHangUp,
    allowCallback,
    liveTransfer,
    isLoaded,
  ]);

  // Warn on unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = ""; // Required for Chrome
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Badge counts for required fields
  const basicSettingsMissing = [
    agentName,
    callType,
    language,
    voice,
    prompt,
    model,
  ].filter((v) => !v).length;

  // Dropdown data from API
  const [languages, setLanguages] = useState<Language[]>([]);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [promptsList, setPromptsList] = useState<Prompt[]>([]);
  const [modelsList, setModelsList] = useState<Model[]>([]);

  const [loadingLists, setLoadingLists] = useState({
    languages: false,
    voices: false,
    prompts: false,
    models: false,
  });

  const [errorLists, setErrorLists] = useState({
    languages: "",
    voices: "",
    prompts: "",
    models: "",
  });

  useEffect(() => {
    let mounted = true;

    const fetchDropdownData = async () => {
      setLoadingLists({
        languages: true,
        voices: true,
        prompts: true,
        models: true,
      });
      setErrorLists({ languages: "", voices: "", prompts: "", models: "" });

      try {
        const [langs, vs, ps, ms] = await Promise.all([
          getAll<Language[]>("/languages"),
          getAll<Voice[]>("/voices"),
          getAll<Prompt[]>("/prompts"),
          getAll<Model[]>("/models"),
        ]);

        if (mounted) {
          setLanguages(langs);
          setVoices(vs);
          setPromptsList(ps);
          setModelsList(ms);
        }
      } catch (error) {
        if (mounted) {
          setErrorLists({
            languages: "Unable to load languages",
            voices: "Unable to load voices",
            prompts: "Unable to load prompts",
            models: "Unable to load models",
          });
        }
      } finally {
        if (mounted) {
          setLoadingLists({
            languages: false,
            voices: false,
            prompts: false,
            models: false,
          });
        }
      }
    };

    fetchDropdownData();

    return () => {
      mounted = false;
    };
  }, []);

  // File upload handlers
  const ACCEPTED_TYPES = [
    ".pdf",
    ".doc",
    ".docx",
    ".txt",
    ".csv",
    ".xlsx",
    ".xls",
  ];

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files) return;
      const newFiles: UploadedFile[] = [];

      // Add files with pending status
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = "." + file.name.split(".").pop()?.toLowerCase();
        if (ACCEPTED_TYPES.includes(ext)) {
          newFiles.push({
            name: file.name,
            size: file.size,
            file,
            status: "pending",
            progress: 0,
          });
        }
      }

      setUploadedFiles((prev) => [...prev, ...newFiles]);

      // Upload each file
      for (let i = 0; i < newFiles.length; i++) {
        const fileToUpload = newFiles[i];
        const fileIndex = uploadedFiles.length + i;

        // Update status to uploading
        setUploadedFiles((prev) =>
          prev.map((f, idx) =>
            idx === fileIndex
              ? { ...f, status: "uploading" as UploadStatus }
              : f,
          ),
        );

        try {
          // Upload with progress tracking
          const attachment = await uploadFile(
            fileToUpload.file,
            (progress: UploadProgress) => {
              setUploadedFiles((prev) =>
                prev.map((f, idx) =>
                  idx === fileIndex
                    ? { ...f, progress: progress.percentage }
                    : f,
                ),
              );
            },
          );

          // Update to success with attachment ID
          setUploadedFiles((prev) =>
            prev.map((f, idx) =>
              idx === fileIndex
                ? {
                    ...f,
                    status: "success" as UploadStatus,
                    progress: 100,
                    attachmentId: attachment.id,
                  }
                : f,
            ),
          );
        } catch (error) {
          // Update to error state
          const errorMessage =
            error instanceof Error ? error.message : "Upload failed";
          setUploadedFiles((prev) =>
            prev.map((f, idx) =>
              idx === fileIndex
                ? { ...f, status: "error" as UploadStatus, error: errorMessage }
                : f,
            ),
          );
        }
      }
    },
    [uploadedFiles.length],
  );

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const retryUpload = async (index: number) => {
    const fileToRetry = uploadedFiles[index];
    if (!fileToRetry) return;

    // Reset to uploading state
    setUploadedFiles((prev) =>
      prev.map((f, idx) =>
        idx === index
          ? {
              ...f,
              status: "uploading" as UploadStatus,
              progress: 0,
              error: undefined,
            }
          : f,
      ),
    );

    try {
      const attachment = await uploadFile(
        fileToRetry.file,
        (progress: UploadProgress) => {
          setUploadedFiles((prev) =>
            prev.map((f, idx) =>
              idx === index ? { ...f, progress: progress.percentage } : f,
            ),
          );
        },
      );

      setUploadedFiles((prev) =>
        prev.map((f, idx) =>
          idx === index
            ? {
                ...f,
                status: "success" as UploadStatus,
                progress: 100,
                attachmentId: attachment.id,
              }
            : f,
        ),
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Upload failed";
      setUploadedFiles((prev) =>
        prev.map((f, idx) =>
          idx === index
            ? { ...f, status: "error" as UploadStatus, error: errorMessage }
            : f,
        ),
      );
    }
  };

  // Validation
  const validateForm = (): string[] => {
    const errors: string[] = [];

    if (!agentName.trim()) errors.push("Agent name is required");
    if (!callType) errors.push("Call type is required");
    if (!language) errors.push("Language is required");
    if (!voice) errors.push("Voice is required");
    if (!prompt) errors.push("Prompt is required");
    if (!model) errors.push("Model is required");

    return errors;
  };

  // Save handler
  const handleSave = async () => {
    // Validate
    const errors = validateForm();
    if (errors.length > 0) {
      toast.error("Validation Error", {
        description: errors.join(", "),
      });
      return null;
    }

    setIsSaving(true);

    try {
      // Collect form data
      const agentData = {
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
        attachments: uploadedFiles
          .filter((f) => f.status === "success" && f.attachmentId)
          .map((f) => f.attachmentId!),
        tools: {
          allowHangUp,
          allowCallback,
          liveTransfer,
        },
      };

      let response;

      if (agentId) {
        // Update existing agent
        response = await api.put(`/agents/${agentId}`, agentData);
        toast.success("Agent updated successfully!");
        setIsDirty(false); // Reset dirty state
        return agentId;
      } else {
        // Create new agent
        response = await api.post("/agents", agentData);
        setAgentId(response.data.id);
        toast.success("Agent created successfully!");
        setIsDirty(false); // Reset dirty state
        return response.data.id;
      }
    } catch (error) {
      toast.error("Failed to save agent", {
        description:
          error instanceof Error ? error.message : "An error occurred",
      });
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  // Test call handler
  const handleTestCall = async () => {
    // Validate all test call fields
    const errors: string[] = [];

    if (!testFirstName.trim()) errors.push("First name");
    if (!testLastName.trim()) errors.push("Last name");
    if (!testGender) errors.push("Gender");
    if (!testPhone.trim()) errors.push("Phone number");

    if (errors.length > 0) {
      toast.error("Test call validation failed", {
        description: `Required fields: ${errors.join(", ")}`,
      });
      return;
    }

    setIsTestCalling(true);

    try {
      let currentAgentId = agentId;

      // Auto-save if no agent ID exists (new agent)
      if (!currentAgentId) {
        toast.info("Saving agent first...");
        const savedId = await handleSave();

        if (!savedId) {
          toast.error("Please fix validation errors before making a test call");
          return;
        }

        currentAgentId = savedId;
      }

      // Make test call
      const response = await api.post(`/agents/${currentAgentId}/test-call`, {
        firstName: testFirstName,
        lastName: testLastName,
        gender: testGender,
        phoneNumber: testPhone,
      });

      // Show success with call details
      toast.success("Test call initiated!", {
        description: `Call ID: ${response.data.callId} | Status: ${response.data.status}`,
      });
    } catch (error) {
      toast.error("Failed to initiate test call", {
        description:
          error instanceof Error ? error.message : "An error occurred",
      });
    } finally {
      setIsTestCalling(false);
    }
  };

  const heading = mode === "create" ? "Create Agent" : "Edit Agent";
  const saveLabel = mode === "create" ? "Save Agent" : "Save Changes";

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{heading}</h1>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSaving ? "Saving..." : saveLabel}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column — Collapsible Sections */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <BasicSettings
            agentName={agentName}
            setAgentName={setAgentName}
            description={description}
            setDescription={setDescription}
            callType={callType}
            setCallType={setCallType}
            language={language}
            setLanguage={setLanguage}
            voice={voice}
            setVoice={setVoice}
            prompt={prompt}
            setPrompt={setPrompt}
            model={model}
            setModel={setModel}
            latency={latency}
            setLatency={setLatency}
            speed={speed}
            setSpeed={setSpeed}
            languages={languages}
            voices={voices}
            prompts={promptsList}
            models={modelsList}
            loading={loadingLists}
            errors={errorLists}
            missingFieldsCount={basicSettingsMissing}
          />

          <ScriptAndDescription
            callScript={callScript}
            setCallScript={setCallScript}
            serviceDescription={serviceDescription}
            setServiceDescription={setServiceDescription}
          />

          <ReferenceFiles
            uploadedFiles={uploadedFiles}
            onFilesSelected={handleFiles}
            onRemove={removeFile}
            onRetry={retryUpload}
          />

          <AgentTools
            allowHangUp={allowHangUp}
            setAllowHangUp={setAllowHangUp}
            allowCallback={allowCallback}
            setAllowCallback={setAllowCallback}
            liveTransfer={liveTransfer}
            setLiveTransfer={setLiveTransfer}
          />
        </div>

        {/* Right Column — Test Call */}
        <div className="lg:col-span-1">
          <TestCallPanel
            testFirstName={testFirstName}
            setTestFirstName={setTestFirstName}
            testLastName={testLastName}
            setTestLastName={setTestLastName}
            testGender={testGender}
            setTestGender={setTestGender}
            testPhone={testPhone}
            setTestPhone={setTestPhone}
            isTestCalling={isTestCalling}
            onTestCall={handleTestCall}
          />
          <div className="mt-4 lg:hidden">
            <Button onClick={handleSave} disabled={isSaving} className="w-full">
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSaving ? "Saving..." : saveLabel}
            </Button>
          </div>
        </div>
      </div>
      
      {/* Sticky bottom save bar */}
      <div className="sticky bottom-0 -mx-6 -mb-6 border-t bg-background px-6 py-4">
         <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSaving ? "Saving..." : saveLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
