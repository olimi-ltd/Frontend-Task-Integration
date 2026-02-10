"use client";

import { useState, useEffect } from "react";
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
}

interface AgentFormProps {
  mode: "create" | "edit";
  initialData?: AgentFormInitialData;
}

export function AgentForm({ mode, initialData }: AgentFormProps) {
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

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);


  
  const basicSettingsMissing = [agentName, callType, language, voice, prompt, model].filter(
    (v) => !v
  ).length;

  const [agentId, setAgentId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { show } = useToast();

  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

  const agentPayload = {
    name: agentName,
    description,
    callType,
    language,
    voice,
    prompt,
    model,
    latency: latency[0],
    speed: speed[0],
    callScript: "",
    serviceDescription: "",
    attachments: uploadedFiles.map((f) => f.attachmentId).filter(Boolean),
    tools: {
      allowHangUp: true,
      allowCallback: false,
      liveTransfer: false,
    },
  };

  const isFormValid = !!(agentName && callType && language && voice && prompt && model);

  const handleSaveAgent = async () => {
    if (!isFormValid) return;

    try {
      setIsSaving(true);

      const responsePromise = fetch(
        agentId ? `${API_BASE}/agents/${agentId}` : `${API_BASE}/agents`,
        {
          method: agentId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(agentPayload),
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
        </div>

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

      <div className="sticky bottom-0 -mx-6 -mb-6 border-t bg-background px-6 py-4 flex justify-end">
        <Button disabled={!isFormValid || isSaving} onClick={handleSaveAgent}>
          {isSaving ? "Saving..." : saveLabel}
        </Button>
      </div>
    </div>
  );
}
