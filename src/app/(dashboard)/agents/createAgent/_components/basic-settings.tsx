"use client";

import { memo } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CollapsibleSection } from "./collapsible-section";
import { FormFieldWrapper } from "./form-field-wrapper";
import { OptimizedInput } from "./optimized-input";
import { useAgentFormContext } from "../_hooks/agent-form-context";
import { useFormField, useFormFieldCallback } from "../_hooks/use-form-field";

export const BasicSettings = memo(function BasicSettings() {
  const {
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
    basicSettingsMissing,
  } = useAgentFormContext();

  // Create field handlers with automatic dirty state tracking
  const handleAgentNameChange = useFormField(setAgentName, "agentName");
  const handleDescriptionChange = useFormField(setDescription, "description");
  const handleCallTypeChange = useFormFieldCallback(setCallType, "callType");
  const handleLanguageChange = useFormFieldCallback(setLanguage, "language");
  const handleVoiceChange = useFormFieldCallback(setVoice, "voice");
  const handlePromptChange = useFormFieldCallback(setPrompt, "prompt");
  const handleModelChange = useFormFieldCallback(setModel, "model");
  const handleLatencyChange = useFormFieldCallback(setLatency, "latency");
  const handleSpeedChange = useFormFieldCallback(setSpeed, "speed");

  return (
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
          <FormFieldWrapper fieldName="agentName">
            {(hasError, errorClassName) => (
              <OptimizedInput
                id="agent-name"
                placeholder="e.g. Sales Assistant"
                value={agentName}
                onChange={handleAgentNameChange}
                className={errorClassName}
              />
            )}
          </FormFieldWrapper>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <FormFieldWrapper fieldName="description">
            {(hasError, errorClassName) => (
              <OptimizedInput
                id="description"
                placeholder="Describe what this agent does..."
                value={description}
                onChange={handleDescriptionChange}
                className={errorClassName}
              />
            )}
          </FormFieldWrapper>
        </div>

        <div className="space-y-2">
          <Label>
            Call Type <span className="text-destructive">*</span>
          </Label>
          <FormFieldWrapper fieldName="callType">
            {(hasError, errorClassName) => (
              <Select value={callType || undefined} onValueChange={handleCallTypeChange}>
                <SelectTrigger className={errorClassName}>
                  <SelectValue placeholder="Select call type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inbound">Inbound (Receive Calls)</SelectItem>
                  <SelectItem value="outbound">Outbound (Make Calls)</SelectItem>
                </SelectContent>
              </Select>
            )}
          </FormFieldWrapper>
        </div>

        <div className="space-y-2">
          <Label>
            Language <span className="text-destructive">*</span>
          </Label>
          <FormFieldWrapper fieldName="language">
            {(hasError, errorClassName) => (
              <Select value={language || undefined} onValueChange={handleLanguageChange}>
                <SelectTrigger className={errorClassName}>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.id} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormFieldWrapper>
        </div>

        <div className="space-y-2">
          <Label>
            Voice <span className="text-destructive">*</span>
          </Label>
          <FormFieldWrapper fieldName="voice">
            {(hasError, errorClassName) => (
              <Select value={voice || undefined} onValueChange={handleVoiceChange}>
                <SelectTrigger className={errorClassName}>
                  <SelectValue placeholder="Select voice" />
                </SelectTrigger>
                <SelectContent>
                  {voices.map((voiceItem) => (
                    <SelectItem key={voiceItem.id} value={voiceItem.id}>
                      <div className="flex items-center gap-2">
                        <span>{voiceItem.name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {voiceItem.tag}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormFieldWrapper>
        </div>

        <div className="space-y-2">
          <Label>
            Prompt <span className="text-destructive">*</span>
          </Label>
          <FormFieldWrapper fieldName="prompt">
            {(hasError, errorClassName) => (
              <Select value={prompt || undefined} onValueChange={handlePromptChange}>
                <SelectTrigger className={errorClassName}>
                  <SelectValue placeholder="Select prompt" />
                </SelectTrigger>
                <SelectContent>
                  {prompts.map((promptItem) => (
                    <SelectItem key={promptItem.id} value={promptItem.id}>
                      {promptItem.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormFieldWrapper>
        </div>

        <div className="space-y-2">
          <Label>
            Model <span className="text-destructive">*</span>
          </Label>
          <FormFieldWrapper fieldName="model">
            {(hasError, errorClassName) => (
              <Select value={model || undefined} onValueChange={handleModelChange}>
                <SelectTrigger className={errorClassName}>
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {models.map((modelItem) => (
                    <SelectItem key={modelItem.id} value={modelItem.id}>
                      <div className="flex items-center justify-between gap-2">
                        <span>{modelItem.name}</span>
                        {(modelItem.version || modelItem.description) && (
                          <span className="text-xs text-muted-foreground">
                            {modelItem.version || modelItem.description}
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormFieldWrapper>
        </div>

        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Latency ({latency[0].toFixed(1)}s)</Label>
            <Slider
              value={latency}
              onValueChange={handleLatencyChange}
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
              onValueChange={handleSpeedChange}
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
});
