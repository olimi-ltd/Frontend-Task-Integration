"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CollapsibleSection } from "./collapsible-section";
import type { Language, Voice, Prompt, Model } from "@/types/api";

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
  loading: {
    languages: boolean;
    voices: boolean;
    prompts: boolean;
    models: boolean;
  };
  errors: {
    languages: string;
    voices: string;
    prompts: string;
    models: string;
  };
  missingFieldsCount: number;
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
  loading,
  errors,
  missingFieldsCount,
}: BasicSettingsProps) {
  return (
    <CollapsibleSection
      title="Basic Settings"
      description="Add some information about your agent to get started."
      badge={missingFieldsCount}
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
            onChange={(e) => setAgentName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Input
            id="description"
            placeholder="Describe what this agent does..."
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
              <SelectValue placeholder="Select call type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="inbound">Inbound (Receive Calls)</SelectItem>
              <SelectItem value="outbound">Outbound (Make Calls)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>
            Language <span className="text-destructive">*</span>
          </Label>
          {loading.languages ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                {errors.languages ? (
                  <SelectItem value="__error__" disabled>
                    {errors.languages}
                  </SelectItem>
                ) : (
                  languages.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="space-y-2">
          <Label>
            Voice <span className="text-destructive">*</span>
          </Label>
          {loading.voices ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select value={voice} onValueChange={setVoice}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select voice" />
              </SelectTrigger>
              <SelectContent>
                {errors.voices ? (
                  <SelectItem value="__error__" disabled>
                    {errors.voices}
                  </SelectItem>
                ) : (
                  voices.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      <div className="flex items-end justify-between w-full gap-2">
                        <span className="flex-1 font-medium">{v.name}</span>
                        {v.tag && (
                          <Badge
                            className={`text-[10px] font-semibold px-2 py-0.5 shrink-0 ${
                              v.tag === "Premium"
                                ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-sm"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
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
          )}
        </div>

        <div className="space-y-2">
          <Label>
            Prompt <span className="text-destructive">*</span>
          </Label>
          {loading.prompts ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select value={prompt} onValueChange={setPrompt}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select prompt" />
              </SelectTrigger>
              <SelectContent>
                {errors.prompts ? (
                  <SelectItem value="__error__" disabled>
                    {errors.prompts}
                  </SelectItem>
                ) : (
                  prompts.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="space-y-2">
          <Label>
            Model <span className="text-destructive">*</span>
          </Label>
          {loading.models ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select model" />
              </SelectTrigger>
              <SelectContent>
                {errors.models ? (
                  <SelectItem value="__error__" disabled>
                    {errors.models}
                  </SelectItem>
                ) : (
                  models.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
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
  );
}
