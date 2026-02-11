"use client";

import { useState, useEffect, useRef } from "react";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Language, Voice, Prompt, Model } from "@/Types/reference";
import { BasicSettings } from "./BasicSettings";
import { FileUpload } from "./fileUpload/fileUpload";
import { TestCall } from "./testCall/testCall";
import { CollapsibleSection } from "./CollapsibleSection/CollapsibleSection";
import { Textarea } from "@/components/ui/textarea";
import {
  FieldGroup,
  FieldLabel,
  Field,
  FieldContent,
  FieldTitle,
  FieldDescription,
} from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";

interface UploadedFile {
  name: string;
  size: number;
  file: File;
  progress?: number;
  status?: "pending" | "uploading" | "success" | "error";
  attachmentId?: string;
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

export function AgentForm({ mode, initialData }: AgentFormProps) {
  // Basic Settings
  const [agentName, setAgentName] = useState(initialData?.agentName ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [callType, setCallType] = useState(initialData?.callType ?? "");
  const [language, setLanguage] = useState(initialData?.language ?? "");
  const [voice, setVoice] = useState(initialData?.voice ?? "");
  const [prompt, setPrompt] = useState(initialData?.prompt ?? "");
  const [model, setModel] = useState(initialData?.model ?? "");
  const [latency, setLatency] = useState([initialData?.latency ?? 0.5]);
  const [speed, setSpeed] = useState([initialData?.speed ?? 110]);

  const [languages, setLanguages] = useState<Language[]>([]);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [models, setModels] = useState<Model[]>([]);

  const [loadingLanguages, setLoadingLanguages] = useState(false);
  const [loadingVoices, setLoadingVoices] = useState(false);
  const [loadingPrompts, setLoadingPrompts] = useState(false);
  const [loadingModels, setLoadingModels] = useState(false);

  // Call Script & Service/Product Description
  const [callScript, setCallScript] = useState(initialData?.callScript ?? "");
  const [serviceDescription, setServiceDescription] = useState(
    initialData?.serviceDescription ?? ""
  );

  // Tools
  const [tools, setTools] = useState({
    allowHangUp: initialData?.tools?.allowHangUp ?? true,
    allowCallback: initialData?.tools?.allowCallback ?? false,
    liveTransfer: initialData?.tools?.liveTransfer ?? false,
  });

  // Attachments
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  // Badge count for Basic Settings required fields
  const basicSettingsMissing = [agentName, callType, language, voice, prompt, model].filter(
    (v) => !v
  ).length;

  // Agent save state
  const [agentId, setAgentId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { show } = useToast();
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

  const isFormValid = !!(agentName && callType && language && voice && prompt && model);

  const handleSaveAgent = async () => {
    if (!isFormValid) return;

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
      attachments: uploadedFiles.map((f) => f.attachmentId).filter(Boolean),
      tools,
    };

    try {
      setIsSaving(true);

      const responsePromise = fetch(
        agentId ? `${API_BASE}/agents/${agentId}` : `${API_BASE}/agents`,
        {
          method: agentId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const delay = new Promise((resolve) => setTimeout(resolve, 1000));

      const [response] = await Promise.all([responsePromise, delay]);

      if (!response.ok) throw new Error("Failed to save agent");

      const data = await response.json();

      if (!agentId) setAgentId(data.id);

      show(
        (agentId ? "Changes saved" : "Agent created") +
          " - Your agent has been saved successfully."
      );
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // Fetch reference data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingLanguages(true);
        const langs = await fetch(`${API_BASE}/languages`).then((res) => res.json());
        setLanguages(langs);

        setLoadingVoices(true);
        const vs = await fetch(`${API_BASE}/voices`).then((res) => res.json());
        setVoices(vs);

        setLoadingPrompts(true);
        const ps = await fetch(`${API_BASE}/prompts`).then((res) => res.json());
        setPrompts(ps);

        setLoadingModels(true);
        const ms = await fetch(`${API_BASE}/models`).then((res) => res.json());
        setModels(ms);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingLanguages(false);
        setLoadingVoices(false);
        setLoadingPrompts(false);
        setLoadingModels(false);
      }
    };
    fetchData();
  }, []);

  const heading = mode === "create" ? "Create Agent" : "Edit Agent";
  const saveLabel = mode === "create" ? "Save Agent" : "Save Changes";

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{heading}</h1>
        <Button disabled={!isFormValid || isSaving} onClick={handleSaveAgent}>
          {isSaving ? "Saving..." : saveLabel}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Basic Settings */}
          <CollapsibleSection
            title="Basic Settings"
            description="Add some information about your agent."
            badge={basicSettingsMissing}
            defaultOpen
          >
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
              prompts={prompts}
              models={models}
              loadingLanguages={loadingLanguages}
              loadingVoices={loadingVoices}
              loadingPrompts={loadingPrompts}
              loadingModels={loadingModels}
            />
          </CollapsibleSection>

          {/* Call Script */}
          <CollapsibleSection
            title="Call Script"
            description="What would you like the AI agent to say during the call?"
          >
            <div className="space-y-2">
              <Textarea
                placeholder="Write your call script here..."
                value={callScript}
                onChange={(e) => setCallScript(e.target.value)}
                rows={6}
                maxLength={20000}
              />
              <p className="text-xs text-muted-foreground text-right">
                {callScript.length}/20000
              </p>
            </div>
          </CollapsibleSection>

          {/* Service/Product Description */}
          <CollapsibleSection
            title="Service/Product Description"
            description="Add a knowledge base about your service or product."
          >
            <div className="space-y-2">
              <Textarea
                placeholder="Describe your service or product..."
                value={serviceDescription}
                onChange={(e) => setServiceDescription(e.target.value)}
                rows={6}
                maxLength={20000}
              />
              <p className="text-xs text-muted-foreground text-right">
                {serviceDescription.length}/20000
              </p>
            </div>
          </CollapsibleSection>

          {/* Attachments */}
          <CollapsibleSection
            title="Attachments"
            description="Upload files for this agent."
            badge={uploadedFiles.length === 0 ? 1 : undefined}
            defaultOpen
          >
            <FileUpload
              uploadedFiles={uploadedFiles}
              setUploadedFiles={setUploadedFiles}
              API_BASE={API_BASE}
            />
          </CollapsibleSection>

          {/* Tools */}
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
                  <Switch
                    id="switch-hangup"
                    checked={tools.allowHangUp}
                    onCheckedChange={(val) => setTools((prev) => ({ ...prev, allowHangUp: val }))}
                  />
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
                  <Switch
                    id="switch-callback"
                    checked={tools.allowCallback}
                    onCheckedChange={(val) => setTools((prev) => ({ ...prev, allowCallback: val }))}
                  />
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
                  <Switch
                    id="switch-transfer"
                    checked={tools.liveTransfer}
                    onCheckedChange={(val) => setTools((prev) => ({ ...prev, liveTransfer: val }))}
                  />
                </Field>
              </FieldLabel>
            </FieldGroup>
          </CollapsibleSection>
        </div>

        {/* Test Call */}
        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Test Call
                </CardTitle>
                <CardDescription>
                  Make a test call to preview your agent. Each test call will deduct credits from your account.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TestCall
                  agentId={agentId}
                  handleSaveAgent={handleSaveAgent}
                  isFormValid={isFormValid}
                  isSaving={isSaving}
                  showToast={show}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Sticky save button */}
      <div className="sticky bottom-0 -mx-6 -mb-6 border-t bg-background px-6 py-4 flex justify-end">
        <Button disabled={!isFormValid || isSaving} onClick={handleSaveAgent}>
          {isSaving ? "Saving..." : saveLabel}
        </Button>
      </div>
    </div>
  );
}
