"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { toast, Toaster } from "react-hot-toast";
import {
  ChevronDown,
  Upload,
  X,
  FileText,
  Phone,
  Loader2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguages, useVoices, usePrompts, useModels, useFileAttachment, useTestAgent, useAgentOperations } from "../hooks/useAgents";
import { agentSchema, testCallSchema } from "../validation/agents.valiadtion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PhoneInput } from "@/components/ui/phone-input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UploadedFile {
  name: string;
  size: number;
  file: File;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

const badgeColors = [
  "bg-blue-500/15 text-blue-700 dark:text-blue-300 hover:bg-blue-500/25",
  "bg-green-500/15 text-green-700 dark:text-green-300 hover:bg-green-500/25",
  "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-500/25",
  "bg-orange-500/15 text-orange-700 dark:text-orange-300 hover:bg-orange-500/25",
  "bg-red-500/15 text-red-700 dark:text-red-300 hover:bg-red-500/25",
  "bg-purple-500/15 text-purple-700 dark:text-purple-300 hover:bg-purple-500/25",
  "bg-pink-500/15 text-pink-700 dark:text-pink-300 hover:bg-pink-500/25",
  "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25",
  "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/25",
  "bg-teal-500/15 text-teal-700 dark:text-teal-300 hover:bg-teal-500/25",
];

function getBadgeColor(tag: string) {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % badgeColors.length;
  return badgeColors[index];
}

function CollapsibleSection({
  title,
  description,
  badge,
  defaultOpen = false,
  children,
}: {
  title: string;
  description: string;
  badge?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer select-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <CardTitle className="text-base">{title}</CardTitle>
                  <CardDescription className="mt-1">
                    {description}
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {badge !== undefined && badge > 0 && (
                  <Badge variant="destructive">
                    {badge} required
                  </Badge>
                )}
                <ChevronDown
                  className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""
                    }`}
                />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Separator />
          <CardContent className="pt-6">{children}</CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export interface AgentFormInitialData {
  agentName?: string;
  description?: string;
  callType?: string;
  language?: string;
  voice?: string;
  prompt?: string;
  model?: string;
  latency?: number;
  speed?: number;
  callScript?: string;
  serviceDescription?: string;
}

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
  const [description, setDescription] = useState(initialData?.description ?? "");

  // Call Script
  const [callScript, setCallScript] = useState(initialData?.callScript ?? "");

  // Service/Product Description
  const [serviceDescription, setServiceDescription] = useState(initialData?.serviceDescription ?? "");

  // Tools state
  const [allowHangUp, setAllowHangUp] = useState(false);
  const [allowCallback, setAllowCallback] = useState(false);
  const [liveTransfer, setLiveTransfer] = useState(false);

  // Data Fetching
  const { languages, isLanguagesLoading } = useLanguages();
  const { voices, isVoicesLoading } = useVoices();
  const { prompts, isPromptsLoading } = usePrompts();
  const { models, isModelsLoading } = useModels();
  const { getSignedUrl, uploadFile, addAttachment } = useFileAttachment();
  const { addTestCall } = useTestAgent();
  const { addAgent } = useAgentOperations();

  // Reference Data
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [attachmentIds, setAttachmentIds] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Test Call
  const [testFirstName, setTestFirstName] = useState("");
  const [testLastName, setTestLastName] = useState("");
  const [testGender, setTestGender] = useState("");
  const [testPhone, setTestPhone] = useState("");

  // Validation errors
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [testCallErrors, setTestCallErrors] = useState<Record<string, string>>({});

  // Loading states
  const [isSaving, setIsSaving] = useState(false);
  const [isTestingCall, setIsTestingCall] = useState(false);
  const [agentId, setAgentId] = useState<string | null>(null);

  // Dirty tracking for unsaved changes alert
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Mark form as dirty when any field changes
  const markDirty = () => { if (!isDirty) setIsDirty(true); };

  // Badge counts for required fields
  const basicSettingsMissing = [agentName, callType, language, voice, prompt, model].filter(
    (v) => !v
  ).length;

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

      setIsUploading(true);
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = "." + file.name.split(".").pop()?.toLowerCase();

        if (ACCEPTED_TYPES.includes(ext)) {
          try {
            console.log(`Starting process for file: ${file.name}`);

            // 1. Get Signed URL
            const { signedUrl, key } = await getSignedUrl();
            console.log("Received signed URL and key:", { signedUrl, key });

            // 2. Upload to Bucket
            console.log("Uploading file to bucket...");
            await uploadFile(file, signedUrl);
            console.log("File uploaded successfully.");

            // 3. Add Attachment Reference
            console.log("Adding attachment reference...");
            const attachment = await addAttachment({
              key,
              fileName: file.name,
              fileSize: file.size,
              mimeType: file.type || "application/octet-stream",
            });
            console.log("Attachment added successfully:", attachment);

            // Update state
            setUploadedFiles((prev) => [...prev, { name: file.name, size: file.size, file }]);
            setAttachmentIds((prev) => [...prev, attachment.id]);
            toast.success(`${file.name} uploaded successfully`);
            markDirty();

          } catch (error: any) {
            console.error(`Error processing file ${file.name}:`, error);
            const errorMessage = error?.response?.data?.message || error?.message || "Error uploading file";
            toast.error(errorMessage);
          }
        } else {
          toast.error(`File type not accepted: ${file.name}`);
        }
      }
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getSignedUrl, uploadFile, addAttachment]
  );

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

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

  const heading = mode === "create" ? "Create Agent" : "Edit Agent";
  const saveLabel = mode === "create" ? "Save Agent" : "Save Changes";

  // Save Agent handler
  const handleSaveAgent = async () => {
    const result = agentSchema.safeParse({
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
    });

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((e: any) => {
        if (e.path[0]) errors[e.path[0] as string] = e.message;
      });
      setFormErrors(errors);
      toast.error("Please fix the validation errors before saving");
      return;
    }
    setFormErrors({});
    setIsSaving(true);

    try {
      const response = await addAgent({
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
        attachments: attachmentIds,
        tools: { allowHangUp, allowCallback, liveTransfer },
      });
      setAgentId(response.id);
      setIsDirty(false);
      toast.success(`Agent "${response.name}" saved successfully!`);
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to save agent";
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // Test Call handler
  const handleTestCall = async () => {
    const result = testCallSchema.safeParse({
      firstName: testFirstName,
      lastName: testLastName,
      gender: testGender,
      phoneNumber: testPhone,
    });

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((e: any) => {
        if (e.path[0]) errors[e.path[0] as string] = e.message;
      });
      setTestCallErrors(errors);
      toast.error("Please fix the test call validation errors");
      return;
    }
    setTestCallErrors({});

    if (!agentId) {
      toast.error("Please save the agent first before making a test call");
      return;
    }

    setIsTestingCall(true);
    try {
      await addTestCall(
        {
          firstName: testFirstName,
          lastName: testLastName,
          gender: testGender as "Male" | "Female",
          phoneNumber: testPhone,
        },
        agentId
      );
      toast.success("Test call started successfully!");
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to start test call";
      toast.error(errorMessage);
    } finally {
      setIsTestingCall(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <Toaster position="top-right" />
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{heading}</h1>
        {/* <Button onClick={handleSaveAgent} disabled={isSaving}>
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {saveLabel}
        </Button> */}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column — Collapsible Sections */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Section 1: Basic Settings */}
          <CollapsibleSection
            title="Basic Settings"
            description="Add some information about your agent to get started."
            badge={basicSettingsMissing}
            defaultOpen
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="agent-name">
                  Agent Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="agent-name"
                  placeholder="e.g. Sales Assistant"
                  value={agentName}
                  onChange={(e) => { setAgentName(e.target.value); markDirty(); }}
                  className={formErrors.name ? "border-destructive" : ""}
                />
                {formErrors.name && <p className="text-xs text-destructive">{formErrors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Describe what this agent does..."
                  value={description}
                  onChange={(e) => { setDescription(e.target.value); markDirty(); }}
                />
              </div>

              <div className="space-y-2">
                <Label>
                  Call Type <span className="text-destructive">*</span>
                </Label>
                <Select value={callType} onValueChange={(v) => { setCallType(v); markDirty(); }}>
                  <SelectTrigger className={`w-full ${formErrors.callType ? "border-destructive" : ""}`}>
                    <SelectValue placeholder="Select call type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inbound">Inbound (Receive Calls)</SelectItem>
                    <SelectItem value="outbound">Outbound (Make Calls)</SelectItem>
                  </SelectContent>
                </Select>
                {formErrors.callType && <p className="text-xs text-destructive">{formErrors.callType}</p>}
              </div>

              <div className="space-y-2">
                <Label>
                  Language <span className="text-destructive">*</span>
                </Label>
                <Select value={language} onValueChange={(v) => { setLanguage(v); markDirty(); }}>
                  <SelectTrigger className={`w-full ${formErrors.language ? "border-destructive" : ""}`}>
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    {isLanguagesLoading ? (
                      <div className="flex items-center justify-center p-2">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      </div>
                    ) : (
                      languages?.map((lang) => (
                        <SelectItem key={lang.id} value={lang.code}>
                          {lang.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {formErrors.language && <p className="text-xs text-destructive">{formErrors.language}</p>}
              </div>

              <div className="space-y-2">
                <Label>
                  Voice <span className="text-destructive">*</span>
                </Label>
                <Select value={voice} onValueChange={(v) => { setVoice(v); markDirty(); }}>
                  <SelectTrigger className={`w-full ${formErrors.voice ? "border-destructive" : ""}`}>
                    <SelectValue placeholder="Select voice" />
                  </SelectTrigger>
                  <SelectContent>
                    {isVoicesLoading ? (
                      <div className="flex items-center justify-center p-2">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      </div>
                    ) : (
                      voices?.map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          <div className="flex items-center gap-2">
                            <span>{v.name}</span>
                            {v.tag && (
                              <Badge
                                variant="outline"
                                className={`px-1 py-0 text-xs h-5 border-0 ${getBadgeColor(v.tag)}`}
                              >
                                {v.tag}
                              </Badge>
                            )}
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {formErrors.voice && <p className="text-xs text-destructive">{formErrors.voice}</p>}
              </div>

              <div className="space-y-2">
                <Label>
                  Prompt <span className="text-destructive">*</span>
                </Label>
                <Select value={prompt} onValueChange={(v) => { setPrompt(v); markDirty(); }}>
                  <SelectTrigger className={`w-full ${formErrors.prompt ? "border-destructive" : ""}`}>
                    <SelectValue placeholder="Select prompt" />
                  </SelectTrigger>
                  <SelectContent>
                    {isPromptsLoading ? (
                      <div className="flex items-center justify-center p-2">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      </div>
                    ) : (
                      prompts?.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {formErrors.prompt && <p className="text-xs text-destructive">{formErrors.prompt}</p>}
              </div>

              <div className="space-y-2">
                <Label>
                  Model <span className="text-destructive">*</span>
                </Label>
                <Select value={model} onValueChange={(v) => { setModel(v); markDirty(); }}>
                  <SelectTrigger className={`w-full ${formErrors.model ? "border-destructive" : ""}`}>
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    {isModelsLoading ? (
                      <div className="flex items-center justify-center p-2">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      </div>
                    ) : (
                      models?.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {formErrors.model && <p className="text-xs text-destructive">{formErrors.model}</p>}
              </div>

              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Latency ({latency[0].toFixed(1)}s)</Label>
                  <Slider
                    value={latency}
                    onValueChange={setLatency}
                    min={0.3}
                    max={1}
                    step={0.1}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>0.3s</span>
                    <span>1.0s</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Speed ({speed[0]}%)</Label>
                  <Slider
                    value={speed}
                    onValueChange={setSpeed}
                    min={90}
                    max={130}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>90%</span>
                    <span>130%</span>
                  </div>
                </div>
              </div>

            </div>
          </CollapsibleSection>

          {/* Section 2: Call Script */}
          <CollapsibleSection
            title="Call Script"
            description="What would you like the AI agent to say during the call?"
          >
            <div className="space-y-2">
              <Textarea
                placeholder="Write your call script here..."
                value={callScript}
                onChange={(e) => { setCallScript(e.target.value); markDirty(); }}
                rows={6}
                maxLength={20000}
              />
              <p className="text-xs text-muted-foreground text-right">
                {callScript.length}/20000
              </p>
            </div>
          </CollapsibleSection>

          {/* Section 4: Service/Product Description */}
          <CollapsibleSection
            title="Service/Product Description"
            description="Add a knowledge base about your service or product."
          >
            <div className="space-y-2">
              <Textarea
                placeholder="Describe your service or product..."
                value={serviceDescription}
                onChange={(e) => { setServiceDescription(e.target.value); markDirty(); }}
                rows={6}
                maxLength={20000}
              />
              <p className="text-xs text-muted-foreground text-right">
                {serviceDescription.length}/20000
              </p>
            </div>
          </CollapsibleSection>

          {/* Section 5: Reference Data */}
          <CollapsibleSection
            title="Reference Data"
            description="Enhance your agent's knowledge base with uploaded files."
          >
            <div className="space-y-4 hover:cursor-pointer">
              {/* Drop zone */}
              <div
                className={`relative rounded-lg border-2 border-dashed p-8 text-center transition-colors ${isDragging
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
                  onChange={(e) => handleFiles(e.target.files)}
                  disabled={isUploading}
                />
                {isUploading ? (
                  <div className="flex flex-col items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                    <p className="text-sm font-medium">Uploading...</p>
                  </div>
                ) : (
                  <>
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
                  </>
                )}
              </div>

              {/* File list */}
              {uploadedFiles.length > 0 ? (
                <div className="space-y-2">
                  {uploadedFiles.map((f, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-md border px-3 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="text-sm truncate">{f.name}</span>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {formatFileSize(f.size)}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFile(i);
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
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

          {/* Section 6: Tools */}
          <CollapsibleSection
            title="Tools"
            description="Tools that allow the AI agent to perform call-handling actions and manage session control."
          >
            <FieldGroup className="w-full">
              <FieldLabel htmlFor="switch-hangup">
                <Field orientation="horizontal" className="items-center">
                  <FieldContent>
                    <FieldTitle>Allow hang up</FieldTitle>
                    <FieldDescription>
                      Select if you would like to allow the agent to hang up the call
                    </FieldDescription>
                  </FieldContent>
                  <Switch id="switch-hangup" checked={allowHangUp} onCheckedChange={(v) => { setAllowHangUp(v); markDirty(); }} />
                </Field>
              </FieldLabel>
              <FieldLabel htmlFor="switch-callback">
                <Field orientation="horizontal" className="items-center">
                  <FieldContent>
                    <FieldTitle>Allow callback</FieldTitle>
                    <FieldDescription>
                      Select if you would like to allow the agent to make callbacks
                    </FieldDescription>
                  </FieldContent>
                  <Switch id="switch-callback" checked={allowCallback} onCheckedChange={(v) => { setAllowCallback(v); markDirty(); }} />
                </Field>
              </FieldLabel>
              <FieldLabel htmlFor="switch-transfer">
                <Field orientation="horizontal" className="items-center">
                  <FieldContent>
                    <FieldTitle>Live transfer</FieldTitle>
                    <FieldDescription>
                      Select if you want to transfer the call to a human agent
                    </FieldDescription>
                  </FieldContent>
                  <Switch id="switch-transfer" checked={liveTransfer} onCheckedChange={(v) => { setLiveTransfer(v); markDirty(); }} />
                </Field>
              </FieldLabel>
            </FieldGroup>
          </CollapsibleSection>

        </div>

        {/* Right Column — Sticky Test Call Card */}
        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Test Call
                </CardTitle>
                <CardDescription>
                  Make a test call to preview your agent. Each test call will
                  deduct credits from your account.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="test-first-name">First Name</Label>
                      <Input
                        id="test-first-name"
                        placeholder="John"
                        value={testFirstName}
                        onChange={(e) => setTestFirstName(e.target.value)}
                        className={testCallErrors.firstName ? "border-destructive" : ""}
                      />
                      {testCallErrors.firstName && <p className="text-xs text-destructive">{testCallErrors.firstName}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="test-last-name">Last Name</Label>
                      <Input
                        id="test-last-name"
                        placeholder="Doe"
                        value={testLastName}
                        onChange={(e) => setTestLastName(e.target.value)}
                        className={testCallErrors.lastName ? "border-destructive" : ""}
                      />
                      {testCallErrors.lastName && <p className="text-xs text-destructive">{testCallErrors.lastName}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select value={testGender} onValueChange={setTestGender}>
                      <SelectTrigger className={`w-full ${testCallErrors.gender ? "border-destructive" : ""}`}>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                    {testCallErrors.gender && <p className="text-xs text-destructive">{testCallErrors.gender}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="test-phone">
                      Phone Number <span className="text-destructive">*</span>
                    </Label>
                    <PhoneInput
                      defaultCountry="EG"
                      value={testPhone}
                      onChange={(value) => setTestPhone(value)}
                      placeholder="Enter phone number"
                      className={testCallErrors.phoneNumber ? "border-destructive" : ""}
                    />
                    {testCallErrors.phoneNumber && <p className="text-xs text-destructive">{testCallErrors.phoneNumber}</p>}
                  </div>

                  <Button className="w-full" onClick={handleTestCall} disabled={isTestingCall}>
                    {isTestingCall ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Phone className="mr-2 h-4 w-4" />
                    )}
                    Start Test Call
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Sticky bottom save bar */}
      <div className="sticky bottom-0 -mx-6 -mb-6 border-t bg-background px-6 py-4">
        <div className="flex justify-end">
          <Button onClick={handleSaveAgent} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {saveLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
