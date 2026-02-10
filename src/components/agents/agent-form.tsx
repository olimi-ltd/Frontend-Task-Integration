"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  ChevronDown,
  Upload,
  X,
  FileText,
  Phone,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import DynamicSelection from "../dynamic-selection";
import api from "@/lib/axios";
import { toast } from "sonner";

// --- Types ---

interface UploadedFile {
  id?: string;
  name: string;
  size: number;
  status: "uploading" | "completed" | "error";
  progress: number;
}

interface Attachments {
  id?: string;
  name: string;
  size: number;
  status: "uploading" | "completed" | "error";
  progress: number;
}

export interface AgentFormInitialData {
  id?: string;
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
  attachments?: Attachments[]; // Expecting objects with {id, name, size}
  tools?: {
    allowHangUp?: boolean;
    allowCallback?: boolean;
    liveTransfer?: boolean;
  };
}

interface AgentFormProps {
  mode: "create" | "edit";
  initialData?: AgentFormInitialData;
}

// --- Helper Components ---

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
              <div>
                <CardTitle className="text-base">{title}</CardTitle>
                <CardDescription className="mt-1">{description}</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                {badge !== undefined && badge > 0 && (
                  <Badge variant="destructive">{badge} required</Badge>
                )}
                <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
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

// --- Main Component ---

export function AgentForm({ mode, initialData }: AgentFormProps) {
  // Lifecycle & UI States
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [agentId, setAgentId] = useState<string | null>(initialData?.id ?? null);

  // Form Basic Settings
  const [agentName, setAgentName] = useState(initialData?.agentName ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [callType, setCallType] = useState(initialData?.callType ?? "");
  const [language, setLanguage] = useState(initialData?.language ?? "");
  const [voice, setVoice] = useState(initialData?.voice ?? "");
  const [prompt, setPrompt] = useState(initialData?.prompt ?? "");
  const [model, setModel] = useState(initialData?.model ?? "");
  const [latency, setLatency] = useState([initialData?.latency ?? 0.5]);
  const [speed, setSpeed] = useState([initialData?.speed ?? 110]);

  // Content States
  const [callScript, setCallScript] = useState(initialData?.callScript ?? "");
  const [serviceDescription, setServiceDescription] = useState(initialData?.serviceDescription ?? "");

  // Tools States
  const [allowHangUp, setAllowHangUp] = useState(initialData?.tools?.allowHangUp ?? true);
  const [allowCallback, setAllowCallback] = useState(initialData?.tools?.allowCallback ?? false);
  const [liveTransfer, setLiveTransfer] = useState(initialData?.tools?.liveTransfer ?? false);

  // File Upload States
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>(
    initialData?.attachments?.map(a => ({ ...a, status: "completed", progress: 100 })) ?? []
  );
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Test Call States
  const [testFirstName, setTestFirstName] = useState("");
  const [testLastName, setTestLastName] = useState("");
  const [testGender, setTestGender] = useState("");
  const [testPhone, setTestPhone] = useState("");

  const ACCEPTED_TYPES = [".pdf", ".doc", ".docx", ".txt", ".csv", ".xlsx", ".xls"];

  // --- Logic: 3-Step Upload ---
  const performUpload = async (file: File) => {
    const tempId = Math.random().toString(36).substring(7);
    const newFileEntry: UploadedFile = {
      id: tempId,
      name: file.name,
      size: file.size,
      status: "uploading",
      progress: 10,
    };

    setUploadedFiles((prev) => [...prev, newFileEntry]);

    try {
      // Step 1: Request Signed URL
      const { data: uploadSign } = await api.post("/attachments/upload-url", {
        fileName: file.name,
        contentType: file.type,
      });

      // Step 2: Upload to Cloud Provider (S3/GCS)
      setUploadedFiles(prev => prev.map(f => f.id === tempId ? { ...f, progress: 50 } : f));
      await fetch(uploadSign.url, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      // Step 3: Register in Backend
      setUploadedFiles(prev => prev.map(f => f.id === tempId ? { ...f, progress: 80 } : f));
      const { data: attachment } = await api.post("/api/attachments", {
        name: file.name,
        key: uploadSign.key || file.name,
        size: file.size,
      });

      setUploadedFiles(prev =>
        prev.map(f => (f.id === tempId ? { ...f, id: attachment.id, status: "completed", progress: 100 } : f))
      );
      toast.success(`${file.name} uploaded`);
    } catch (error) {
      setUploadedFiles(prev => prev.map(f => (f.id === tempId ? { ...f, status: "error" } : f)));
      toast.error(`Upload failed for ${file.name}`);
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      const ext = "." + file.name.split(".").pop()?.toLowerCase();
      if (ACCEPTED_TYPES.includes(ext)) {
        performUpload(file);
      } else {
        toast.error(`Invalid file type: ${file.name}`);
      }
    });
  };

  const handleSave = async (silent = false) => {
    // Validations
    if (!agentName || !callType || !language || !voice || !prompt || !model) {
      toast.error("Required fields missing", { description: "Please complete the Basic Settings." });
      return null;
    }

    const payload = {
      agentName,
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
      attachments: uploadedFiles.filter(f => f.status === "completed").map(f => f.id),
      tools: { allowHangUp, allowCallback, liveTransfer },
    };

    try {
      setIsSaving(true);
      let res;
      if (agentId) {
        res = await api.put(`/agents/${agentId}`, payload);
      } else {
        res = await api.post("/agents", payload);
        setAgentId(res.data.id);
      }
      if (!silent) toast.success("Agent saved successfully");
      return res.data.id;
    } catch (error) {
      toast.error("Error saving agent");
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestCall = async () => {
    if (!testPhone) {
      toast.error("Phone number required");
      return;
    }

    const currentId = await handleSave(true);
    if (!currentId) return;

    try {
      setIsTesting(true);
      await api.post(`/agents/${currentId}/test-call`, {
        firstName: testFirstName,
        lastName: testLastName,
        gender: testGender,
        phoneNumber: testPhone,
      });
      toast.success("Test call started!");
    } catch (error) {
      toast.error("Failed to initiate test call");
    } finally {
      setIsTesting(false);
    }
  };

  const basicSettingsMissing = [agentName, callType, language, voice, prompt, model].filter(v => !v).length;
  const heading = agentId || mode === "edit" ? "Edit Agent" : "Create Agent";
  const saveLabel = agentId || mode === "edit" ? "Save Changes" : "Save Agent";

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{heading}</h1>
        <Button onClick={() => handleSave()} disabled={isSaving}>
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {saveLabel}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 flex flex-col gap-4">

          <CollapsibleSection
            title="Basic Settings"
            description="Core configuration for your agent."
            badge={basicSettingsMissing}
            defaultOpen
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Agent Name <span className="text-destructive">*</span></Label>
                <Input value={agentName} onChange={(e) => setAgentName(e.target.value)} placeholder="e.g. Sales Assistant" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this agent do?" />
              </div>
              <div className="space-y-2">
                <Label>Call Type <span className="text-destructive">*</span></Label>
                <Select value={callType} onValueChange={setCallType}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inbound">Inbound</SelectItem>
                    <SelectItem value="outbound">Outbound</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Language <span className="text-destructive">*</span></Label>
                <DynamicSelection url="/languages" value={language} onValueChange={setLanguage} placeholder="Select language" />
              </div>
              <div className="space-y-2">
                <Label>Voice <span className="text-destructive">*</span></Label>
                <DynamicSelection url="/voices" value={voice} onValueChange={setVoice} placeholder="Select voice" />
              </div>
              <div className="space-y-2">
                <Label>Prompt Template <span className="text-destructive">*</span></Label>
                <DynamicSelection url="/prompts" value={prompt} onValueChange={setPrompt} placeholder="Select prompt" />
              </div>
              <div className="space-y-2">
                <Label>Model <span className="text-destructive">*</span></Label>
                <DynamicSelection url="/models" value={model} onValueChange={setModel} placeholder="Select model" />
              </div>

              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                <div className="space-y-4">
                  <div className="flex justify-between"><Label>Latency</Label><span className="text-xs font-mono">{latency[0]}s</span></div>
                  <Slider value={latency} onValueChange={setLatency} min={0.3} max={1.5} step={0.1} />
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between"><Label>Speed</Label><span className="text-xs font-mono">{speed[0]}%</span></div>
                  <Slider value={speed} onValueChange={setSpeed} min={80} max={150} step={1} />
                </div>
              </div>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Call Script" description="Primary instructions for the agent's behavior.">
            <Textarea
              value={callScript}
              onChange={(e) => setCallScript(e.target.value)}
              placeholder="Example: You are a helpful assistant for a dental clinic..."
              rows={6}
            />
          </CollapsibleSection>

          <CollapsibleSection title="Reference Data" description="Upload PDFs or CSVs to provide the agent with a knowledge base.">
            <div
              className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors ${isDragging ? "border-primary bg-primary/5" : "border-muted"}`}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
              onClick={() => fileInputRef.current?.click()}
            >
              <input type="file" ref={fileInputRef} className="hidden" multiple accept={ACCEPTED_TYPES.join(",")} onChange={(e) => handleFiles(e.target.files)} />
              <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-4" />
              <p className="text-sm font-medium">Click or drag files to upload</p>
              <p className="text-xs text-muted-foreground mt-1">Supports PDF, DOCX, TXT, CSV (Max 10MB)</p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2">
              {uploadedFiles.map((file) => (
                <div key={file.id} className="flex items-center justify-between border rounded-lg p-3 bg-card">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileText className="h-5 w-5 text-blue-500 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      {file.status === "uploading" && (
                        <div className="w-32 h-1 bg-secondary rounded-full mt-1 overflow-hidden">
                          <div className="h-full bg-primary transition-all duration-300" style={{ width: `${file.progress}%` }} />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {file.status === "completed" ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : file.status === "error" ? (
                      <Badge variant="destructive">Failed</Badge>
                    ) : (
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    )}
                    <Button variant="ghost" size="icon" onClick={(e) => {
                      e.stopPropagation();
                      setUploadedFiles(prev => prev.filter(f => f.id !== file.id));
                    }}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleSection>

          <CollapsibleSection title="Tools" description="Actionable capabilities for the agent.">
            <FieldGroup>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldTitle>Allow hang up</FieldTitle>
                  <FieldDescription>Agent can decide to end the call naturally.</FieldDescription>
                </FieldContent>
                <Switch checked={allowHangUp} onCheckedChange={setAllowHangUp} />
              </Field>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldTitle>Allow callback</FieldTitle>
                  <FieldDescription>Agent can suggest a callback if busy.</FieldDescription>
                </FieldContent>
                <Switch checked={allowCallback} onCheckedChange={setAllowCallback} />
              </Field>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldTitle>Live transfer</FieldTitle>
                  <FieldDescription>Allow agent to transfer to a human operator.</FieldDescription>
                </FieldContent>
                <Switch checked={liveTransfer} onCheckedChange={setLiveTransfer} />
              </Field>
            </FieldGroup>
          </CollapsibleSection>
        </div>

        {/* Right Column (Sticky) */}
        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-6">
            <Card className="shadow-lg border-primary/20">
              <CardHeader className="bg-primary/5">
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-primary" /> Test Your Agent
                </CardTitle>
                <CardDescription>{`We'll`} call this number to preview the agent.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">First Name</Label>
                    <Input value={testFirstName} onChange={(e) => setTestFirstName(e.target.value)} placeholder="John" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">Last Name</Label>
                    <Input value={testLastName} onChange={(e) => setTestLastName(e.target.value)} placeholder="Doe" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Gender</Label>
                  <Select value={testGender} onValueChange={setTestGender}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">Phone Number</Label>
                  <PhoneInput defaultCountry="EG" value={testPhone} onChange={setTestPhone} />
                </div>
                <Button
                  className="w-full h-12 text-base font-semibold"
                  onClick={handleTestCall}
                  disabled={isTesting || isSaving}
                >
                  {isTesting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Phone className="mr-2 h-5 w-5" />}
                  {isTesting ? "Calling..." : "Start Test Call"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer Bar */}
      <div className="sticky bottom-0 -mx-6 -mb-6 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6 py-4 flex justify-end gap-3 z-10">
        <Button variant="outline" onClick={() => window.history.back()}>Cancel</Button>
        <Button onClick={() => handleSave()} disabled={isSaving} className="px-8">
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {saveLabel}
        </Button>
      </div>
    </div>
  );
}