"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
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
import { ChevronDown } from "lucide-react";
import type { AgentFormInitialData } from "../types";
import type { FormErrors } from "@/hooks/useFormValidation";

type Props = {
  initialData?: AgentFormInitialData;
  dropdownData?: {
    languages: any[];
    voices: any[];
    prompts: any[];
    models: any[];
  };
  errors?: FormErrors;
};

export function BasicSettingsSection({ initialData, dropdownData, errors }: Props) {
  const languages = dropdownData?.languages || [];
  const voices = dropdownData?.voices || [];
  const prompts = dropdownData?.prompts || [];
  const models = dropdownData?.models || [];

  const [callType, setCallType] = useState(initialData?.callType ?? "");
  const [language, setLanguage] = useState(initialData?.language ?? "");
  const [voice, setVoice] = useState(initialData?.voice ?? "");
  const [prompt, setPrompt] = useState(initialData?.prompt ?? "");
  const [model, setModel] = useState(initialData?.model ?? "");
  const [latency, setLatency] = useState([initialData?.latency ?? 0.5]);
  const [speed, setSpeed] = useState([initialData?.speed ?? 110]);

  const requiredMissing = useMemo(
    () =>
      [
        initialData?.agentName,
        callType,
        language,
        voice,
        prompt,
        model,
      ].filter((v) => !v).length,
    [callType, language, voice, prompt, model, initialData?.agentName]
  );

  const [open, setOpen] = useState(true);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer select-none">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Basic Settings</CardTitle>
                <CardDescription className="mt-1">
                  Add some information about your agent to get started.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                {requiredMissing > 0 && (
                  <Badge variant="destructive">{requiredMissing} required</Badge>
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
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Agent Name */}
              <div className="space-y-2">
                <Label htmlFor="agent-name">
                  Agent Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="agent-name"
                  name="agentName"
                  placeholder="e.g. Sales Assistant"
                  defaultValue={initialData?.agentName ?? ""}
                />
                {errors?.agentName && (
                  <p className="text-xs text-destructive">
                    {errors.agentName}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  name="description"
                  placeholder="Describe what this agent does..."
                  defaultValue={initialData?.description ?? ""}
                />
              </div>

              {/* Call Type */}
              <div className="space-y-2">
                <Label>
                  Call Type <span className="text-destructive">*</span>
                </Label>
                <Select value={callType} onValueChange={setCallType}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select call type" />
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
                <input type="hidden" name="callType" value={callType} />
                {errors?.callType && (
                  <p className="text-xs text-destructive">
                    {errors.callType}
                  </p>
                )}
              </div>

              {/* Language */}
              <div className="space-y-2">
                <Label>
                  Language <span className="text-destructive">*</span>
                </Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang: any) => (
                      <SelectItem key={lang.id} value={lang.id}>
                        {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input type="hidden" name="language" value={language} />
                {errors?.language && (
                  <p className="text-xs text-destructive">
                    {errors.language}
                  </p>
                )}
              </div>

              {/* Voice */}
              <div className="space-y-2">
                <Label>
                  Voice <span className="text-destructive">*</span>
                </Label>
                <Select value={voice} onValueChange={setVoice}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select voice" />
                  </SelectTrigger>
                  <SelectContent>
                    {voices.map((v: any) => (
                      <SelectItem key={v.id} value={v.id}>
                        <div className="flex items-center gap-2">
                          <span>{v.name}</span>
                          {v.tag && (
                            <Badge
                              variant={
                                v.tag === "Premium" ? "default" : "secondary"
                              }
                              className="text-xs"
                            >
                              {v.tag}
                            </Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input type="hidden" name="voice" value={voice} />
                {errors?.voice && (
                  <p className="text-xs text-destructive">
                    {errors.voice}
                  </p>
                )}
              </div>

              {/* Prompt */}
              <div className="space-y-2">
                <Label>
                  Prompt <span className="text-destructive">*</span>
                </Label>
                <Select value={prompt} onValueChange={setPrompt}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select prompt" />
                  </SelectTrigger>
                  <SelectContent>
                    {prompts.map((p: any) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input type="hidden" name="prompt" value={prompt} />
                {errors?.prompt && (
                  <p className="text-xs text-destructive">
                    {errors.prompt}
                  </p>
                )}
              </div>

              {/* Model */}
              <div className="space-y-2">
                <Label>
                  Model <span className="text-destructive">*</span>
                </Label>
                <Select value={model} onValueChange={setModel}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((m: any) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input type="hidden" name="model" value={model} />
                {errors?.model && (
                  <p className="text-xs text-destructive">
                    {errors.model}
                  </p>
                )}
              </div>

              {/* Latency & Speed */}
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
                  <input type="hidden" name="latency" value={latency[0]} />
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
                  <input type="hidden" name="speed" value={speed[0]} />
                </div>
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

