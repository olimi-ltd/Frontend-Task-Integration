"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { Language, Voice, Prompt, Model } from "@/Types/reference";

interface BasicSettingsProps {
  agentName: string;
  setAgentName: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  callType: string;
  setCallType: (value: string) => void;
  language: string;
  setLanguage: (value: string) => void;
  voice: string;
  setVoice: (value: string) => void;
  prompt: string;
  setPrompt: (value: string) => void;
  model: string;
  setModel: (value: string) => void;
  latency: number[];
  setLatency: (value: number[]) => void;
  speed: number[];
  setSpeed: (value: number[]) => void;
  languages: Language[];
  voices: Voice[];
  prompts: Prompt[];
  models: Model[];
  loadingLanguages: boolean;
  loadingVoices: boolean;
  loadingPrompts: boolean;
  loadingModels: boolean;
}

export function BasicSettings({
  agentName,
  setAgentName,
  description,
  setDescription,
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
  languages,
  voices,
  prompts,
  models,
  loadingLanguages,
  loadingVoices,
  loadingPrompts,
  loadingModels,
}: BasicSettingsProps) {
  const basicSettingsMissing = [agentName, callType, language, voice, prompt, model].filter(
    (v) => !v
  ).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="agent-name">Agent Name <span className="text-destructive">*</span></Label>
        <Input id="agent-name" placeholder="e.g. Sales Assistant" value={agentName} onChange={(e) => setAgentName(e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input id="description" placeholder="Describe what this agent does..." value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label>Call Type <span className="text-destructive">*</span></Label>
        <Select value={callType} onValueChange={setCallType}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select call type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="inbound">Inbound (Receive Calls)</SelectItem>
            <SelectItem value="outbound">Outbound (Make Calls)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Language <span className="text-destructive">*</span></Label>
        <Select value={language} onValueChange={setLanguage} disabled={loadingLanguages}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={loadingLanguages ? "Loading..." : "Select language"} />
          </SelectTrigger>
          <SelectContent>
            {languages.map((l) => <SelectItem key={l.id} value={l.code}>{l.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Voice <span className="text-destructive">*</span></Label>
        <Select value={voice} onValueChange={setVoice} disabled={loadingVoices}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={loadingVoices ? "Loading..." : "Select voice"} />
          </SelectTrigger>
          <SelectContent>
            {voices.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                <div className="flex justify-between items-center w-full">
                  <span>{v.name}</span>
                  {v.tag && <Badge variant="secondary" className="text-xs">{v.tag}</Badge>}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Prompt <span className="text-destructive">*</span></Label>
        <Select value={prompt} onValueChange={setPrompt} disabled={loadingPrompts}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={loadingPrompts ? "Loading..." : "Select prompt"} />
          </SelectTrigger>
          <SelectContent>
            {prompts.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Model <span className="text-destructive">*</span></Label>
        <Select value={model} onValueChange={setModel} disabled={loadingModels}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder={loadingModels ? "Loading..." : "Select model"} />
          </SelectTrigger>
          <SelectContent>
            {models.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                <div className="flex flex-col">
                  <span>{m.name}</span>
                  <span className="text-xs text-muted-foreground">{m.description}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
