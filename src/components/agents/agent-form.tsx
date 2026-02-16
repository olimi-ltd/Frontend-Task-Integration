"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { ChevronDown, Upload, X, FileText, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PhoneInput } from "@/components/ui/phone-input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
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

import { useFetchDropDowns } from "@/hooks/use-fetchDropDowns";
import { Progress } from "../ui/progress";

interface UploadedFile {
  name: string;
  size: number;
  file: File;
  id?: string;
  status: "pending" | "uploading" | "success" | "error";
  progress: number;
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
                  <Badge variant="destructive">{badge} required</Badge>
                )}
                <ChevronDown
                  className={`h-5 w-5 text-muted-foreground transition-transform duration-200 ${
                    open ? "rotate-180" : ""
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
  id?: string; // أضفنا الـ ID هنا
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
  // Hydration Fix
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Form states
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
  const [callScript, setCallScript] = useState(initialData?.callScript ?? "");
  const [serviceDescription, setServiceDescription] = useState(
    initialData?.serviceDescription ?? "",
  );
  const [isCalling, setIsCalling] = useState(false);
  const [callStatus, setCallStatus] = useState<
    "idle" | "calling" | "success" | "error"
  >("idle");

  // Tools States
  const [allowHangUp, setAllowHangUp] = useState(true);
  const [allowCallback, setAllowCallback] = useState(false);
  const [liveTransfer, setLiveTransfer] = useState(false);

  // Dropdowns Hook
  const { languages, voices, prompts, models, loading, error, refetch } =
    useFetchDropDowns();

  // Agent ID management (Crucial for Task 3)
  const [agentId, setAgentId] = useState<string | null>(
    initialData?.id ?? null,
  );
  const [isSaving, setIsSaving] = useState(false);

  // File Upload Logic
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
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

  const [errors, setErrors] = useState<Record<string, string>>({});
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!agentName.trim()) newErrors.agentName = "Agent name is required";
    if (!callType) newErrors.callType = "Please select a call type";
    if (!language) newErrors.language = "Language is required";
    if (!voice) newErrors.voice = "Voice is required";
    if (!prompt) newErrors.prompt = "Prompt is required";
    if (!model) newErrors.model = "Model is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (!isMounted) return;

    const hasChanges =
      agentName !== (initialData?.agentName ?? "") ||
      callType !== (initialData?.callType ?? "") ||
      language !== (initialData?.language ?? "") ||
      voice !== (initialData?.voice ?? "") ||
      prompt !== (initialData?.prompt ?? "") ||
      model !== (initialData?.model ?? "") ||
      callScript !== (initialData?.callScript ?? "") ||
      serviceDescription !== (initialData?.serviceDescription ?? "");

    setIsDirty(hasChanges);
  }, [
    agentName,
    callType,
    language,
    voice,
    prompt,
    model,
    callScript,
    serviceDescription,
    initialData,
    isMounted,
  ]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const startThreeStepUpload = async (file: File) => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    const resUrl = await fetch(`${baseUrl}/attachments/upload-url`, {
      method: "POST",
    });
    if (!resUrl.ok) throw new Error();
    const { signedUrl, key } = await resUrl.json();

    const resBinary = await fetch(signedUrl, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": "application/octet-stream" },
    });
    if (!resBinary.ok) throw new Error();

    const resRegister = await fetch(`${baseUrl}/attachments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: key,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || "application/octet-stream",
      }),
    });
    const finalAttachment = await resRegister.json();
    return finalAttachment.id;
  };

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files) return;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = "." + file.name.split(".").pop()?.toLowerCase();
      if (ACCEPTED_TYPES.includes(ext)) {
        setUploadedFiles((prev) => [
          ...prev,
          {
            name: file.name,
            size: file.size,
            file,
            status: "uploading",
            progress: 0,
          },
        ]);
        const interval = setInterval(() => {
          setUploadedFiles((prev) =>
            prev.map((f) =>
              f.name === file.name && f.progress < 90
                ? { ...f, progress: f.progress + 10 }
                : f,
            ),
          );
        }, 100);
        try {
          const id = await startThreeStepUpload(file);
          clearInterval(interval);
          setUploadedFiles((prev) =>
            prev.map((f) =>
              f.name === file.name
                ? { ...f, status: "success", progress: 100, id }
                : f,
            ),
          );
        } catch {
          clearInterval(interval);
          setUploadedFiles((prev) =>
            prev.map((f) =>
              f.name === file.name ? { ...f, status: "error", progress: 0 } : f,
            ),
          );
        }
      }
    }
  }, []);

  // Task 3: Handle Save Agent
  const handleSaveAgent = async () => {
    if (!validateForm()) {
      toast.error("Please fill the required fields.");
      return;
    }
    setIsSaving(true);
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

    const payload = {
      name: agentName,
      description,
      language,
      voiceId: voice,
      promptId: prompt,
      modelId: model,
      latency: latency[0],
      speed: speed[0],
      callScript,
      serviceDescription,
      attachments: uploadedFiles
        .filter((f) => f.status === "success")
        .map((f) => f.id),
      tools: {
        allowHangUp,
        allowCallback,
        liveTransfer,
      },
    };

    try {
      const url = agentId
        ? `${baseUrl}/agents/${agentId}`
        : `${baseUrl}/agents`;
      const method = agentId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error();

      const data = await res.json();
      setAgentId(data.id); // Store ID for subsequent saves
      setIsDirty(false);

      toast.success(agentId ? "Agent updated!" : "Agent created!", {
        description: `Successfully saved ${agentName}`,
      });
      return data.id;
    } catch (error) {
      toast.error("Failed to save", {
        description: "Please check your fields and try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Test Call States
  const [testFirstName, setTestFirstName] = useState("");
  const [testLastName, setTestLastName] = useState("");
  const [testGender, setTestGender] = useState("");
  const [testPhone, setTestPhone] = useState("");

  if (!isMounted) return null;

  const basicSettingsMissing = [
    agentName,
    callType,
    language,
    voice,
    prompt,
    model,
  ].filter((v) => !v).length;

  const handleTestCall = async () => {
    // 1. التحقق من رقم الهاتف
    if (!testPhone) {
      toast.error("Phone number is required for the test call.");
      return;
    }

    setIsCalling(true);
    setCallStatus("calling");

    try {
      // 2. الـ Auto-save (مهم جداً عشان المكالمة تستخدم أحدث Script)
      // هنعدل handleSaveAgent عشان ترجع الـ ID
      const currentId = await handleSaveAgent();

      if (!currentId) throw new Error("Save failed, cannot start call");

      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

      // 3. طلب المكالمة (POST /api/agents/:id/test-call)
      const res = await fetch(`${baseUrl}/agents/${currentId}/test-call`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: testFirstName,
          lastName: testLastName,
          gender: testGender,
          phone: testPhone,
        }),
      });

      if (!res.ok) throw new Error("Call request failed");

      setCallStatus("success");
      toast.success("Call started!", {
        description: "The agent is calling you now... 📞",
      });
    } catch (error) {
      setCallStatus("error");
      toast.error("Call failed", {
        description: "Could not initiate the test call. Please try again.",
      });
    } finally {
      setIsCalling(false);
    }
  };

  const heading = mode === "create" ? "Create Agent" : "Edit Agent";
  const saveLabel = mode === "create" ? "Save Agent" : "Save Changes";

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{heading}</h1>
        <Button onClick={handleSaveAgent} disabled={isSaving || loading}>
          {isSaving ? "Saving..." : saveLabel}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <CollapsibleSection
            title="Basic Settings"
            description="General info about your agent."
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
                  placeholder="Sales Assistant"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                />
                {errors.agentName && (
                  <p className="text-xs text-destructive mt-1">
                    {errors.agentName}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Brief description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>
                  Call Type <span className="text-destructive">*</span>
                </Label>
                <Select value={callType} onValueChange={setCallType}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inbound">
                      Inbound (Receive Calls)
                    </SelectItem>
                    <SelectItem value="outbound">
                      Outbound (Make Calls)
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.callType && (
                  <p className="text-xs text-destructive mt-1">
                    {errors.callType}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>
                  Language <span className="text-destructive">*</span>
                </Label>
                <Select value={language} onValueChange={setLanguage} disabled={loading}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Language" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((l) => (
                      <SelectItem key={l.id} value={l.id}>
                        {l.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.language && (
                  <p className="text-xs text-destructive mt-1">
                    {errors.language}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>
                  Voice <span className="text-destructive">*</span>
                </Label>
                <Select value={voice} onValueChange={setVoice}disabled={loading}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Voice" />
                  </SelectTrigger>
                  <SelectContent>
                    {voices.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        <div className="flex justify-between w-full gap-2">
                          <span>{v.name}</span>
                          <Badge variant="secondary">{v.tag}</Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.voice && (
                  <p className="text-xs text-destructive mt-1">
                    {errors.voice}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>
                  Prompt <span className="text-destructive">*</span>
                </Label>
                <Select value={prompt} onValueChange={setPrompt} disabled={loading}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Prompt" />
                  </SelectTrigger>
                  <SelectContent>
                    {prompts.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.prompt && (
                  <p className="text-xs text-destructive mt-1">
                    {errors.prompt}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>
                  Model <span className="text-destructive">*</span>
                </Label>
                <Select value={model} onValueChange={setModel} disabled={loading}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Model" />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.model && (
                  <p className="text-xs text-destructive mt-1">
                    {errors.model}
                  </p>
                )}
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
                </div>
              </div>
              {loading && (
                <div className="space-y-3 animate-pulse">
                  <div className="h-10 bg-muted rounded-md" />
                  <div className="h-10 bg-muted rounded-md" />
                  <div className="h-10 bg-muted rounded-md" />
                </div>
              )}
            </div>
          </CollapsibleSection>

          <CollapsibleSection
            title="Call Script"
            description="AI Agent script."
          >
            <Textarea
              value={callScript}
              onChange={(e) => setCallScript(e.target.value)}
              rows={6}
              maxLength={20000}
            />
          </CollapsibleSection>

          <CollapsibleSection
            title="Service Description"
            description="Knowledge base."
          >
            <Textarea
              value={serviceDescription}
              onChange={(e) => setServiceDescription(e.target.value)}
              rows={6}
              maxLength={20000}
            />
          </CollapsibleSection>

          <CollapsibleSection
            title="Reference Data"
            description="Knowledge enhancement via files."
          >
            <div className="space-y-4">
              <div
                className={`border-2 border-dashed p-8 text-center rounded-lg transition-colors ${isDragging ? "bg-primary/5 border-primary" : "border-muted-foreground/25"}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFiles(e.dataTransfer.files);
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  multiple
                  accept={ACCEPTED_TYPES.join(",")}
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-2 text-sm">
                  Drag files or{" "}
                  <button
                    className="text-primary underline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    browse
                  </button>
                </p>
              </div>
              {uploadedFiles.map((f, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-2 rounded-md border p-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="h-4 w-4" />
                      <span className="text-sm font-medium">{f.name}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() =>
                        setUploadedFiles((prev) =>
                          prev.filter((_, idx) => idx !== i),
                        )
                      }
                      disabled={f.status === "uploading"}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress value={f.progress} className="h-2 flex-1" />
                    <Badge variant="outline">{f.status}</Badge>
                    <span className="text-[10px] font-mono">{f.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Tools" description="AI handling actions.">
            <FieldGroup className="w-full">
              <Field
                orientation="horizontal"
                className="items-center justify-between py-2"
              >
                <FieldContent>
                  <FieldTitle>Allow hang up</FieldTitle>
                  <FieldDescription>Agent can end the call.</FieldDescription>
                </FieldContent>
                <Switch
                  checked={allowHangUp}
                  onCheckedChange={setAllowHangUp}
                />
              </Field>
              <Separator />
              <Field
                orientation="horizontal"
                className="items-center justify-between py-2"
              >
                <FieldContent>
                  <FieldTitle>Allow callback</FieldTitle>
                  <FieldDescription>
                    Agent can schedule callbacks.
                  </FieldDescription>
                </FieldContent>
                <Switch
                  checked={allowCallback}
                  onCheckedChange={setAllowCallback}
                />
              </Field>
              <Separator />
              <Field
                orientation="horizontal"
                className="items-center justify-between py-2"
              >
                <FieldContent>
                  <FieldTitle>Live transfer</FieldTitle>
                  <FieldDescription>Transfer to human agent.</FieldDescription>
                </FieldContent>
                <Switch
                  checked={liveTransfer}
                  onCheckedChange={setLiveTransfer}
                />
              </Field>
            </FieldGroup>
          </CollapsibleSection>
        </div>

        {/* Right Column - Sticky Test Call */}
        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" /> Test Call
                </CardTitle>
                <CardDescription>Try your agent live.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="First Name"
                    value={testFirstName}
                    onChange={(e) => setTestFirstName(e.target.value)}
                  />
                  <Input
                    placeholder="Last Name"
                    value={testLastName}
                    onChange={(e) => setTestLastName(e.target.value)}
                  />
                </div>
                <Select value={testGender} onValueChange={setTestGender}>
                  <SelectTrigger>
                    <SelectValue placeholder="Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
                <PhoneInput
                  defaultCountry="EG"
                  value={testPhone}
                  onChange={setTestPhone}
                />
                <div className="space-y-2">
                  <Button
                    className="w-full"
                    onClick={handleTestCall}
                    disabled={isCalling || isSaving}
                  >
                    {isCalling ? (
                      <>
                        <span className="animate-pulse mr-2">●</span> Calling...
                      </>
                    ) : (
                      <>
                        <Phone className="mr-2 h-4 w-4" /> Start Test Call
                      </>
                    )}
                  </Button>

                  {/* رسالة توضيحية للحالة */}
                  {callStatus === "success" && (
                    <p className="text-center text-xs text-green-600 font-medium animate-bounce">
                      Ringing now... Check your phone!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 -mx-6 -mb-6 border-t bg-background/80 backdrop-blur px-6 py-4 flex justify-end">
        <Button onClick={handleSaveAgent} disabled={isSaving || loading}>
          {isSaving ? "Saving..." : saveLabel}
        </Button>
      </div>
    </div>
  );
}
