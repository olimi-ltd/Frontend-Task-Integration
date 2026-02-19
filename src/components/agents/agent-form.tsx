"use client";

import { useState } from "react";
import { Upload, X, FileText, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PhoneInput } from "@/components/ui/phone-input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CollapsibleSection from "../sections/CollapsibleSection";
import { useAgentFormLogic } from "@/hooks/useAgentForm";
import toast from "react-hot-toast";
import { AgentFormInitialData } from "@/types/agent";

interface AgentFormProps {
  initialData?: AgentFormInitialData;
}

export function AgentForm({ initialData }: AgentFormProps) {
  const {
    agentId,
    agentName,
    setAgentName,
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
    description,
    setDescription,
    callScript,
    setCallScript,
    serviceDescription,
    setServiceDescription,
    allowHangUp,
    setAllowHangUp,
    allowCallback,
    setAllowCallback,
    liveTransfer,
    setLiveTransfer,
    languagesList,
    voicesList,
    promptsList,
    modelsList,
    uploadedFiles,
    handleFiles,
    removeFile,
    fileInputRef,
    isDragging,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    saveAgent,
    errors,
    setErrors,
  } = useAgentFormLogic(initialData);

  const [testFirstName, setTestFirstName] = useState("");
  const [testLastName, setTestLastName] = useState("");
  const [testGender, setTestGender] = useState("");
  const [testPhone, setTestPhone] = useState("");

  const basicSettingsMissingCount = [
    agentName,
    description,
    callType,
    language,
    voice,
    prompt,
    model,
  ].filter((v) => !v).length;

  const heading = agentId ? "Edit Agent" : "Create Agent";
  const saveLabel = agentId ? "Update Agent" : "Save Agent";

  const startTestCall = async () => {
    let currentAgentId = agentId;

    if (!testPhone) {
      toast.error("Please enter a phone number before starting the test call");
      return;
    }

    if (!currentAgentId) {
      const saved = await saveAgent();
      if (!saved) return;

      currentAgentId = saved.id;
    }

    try {
      const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

      const res = await fetch(
        `${BASE_URL}/agents/${currentAgentId}/test-call`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName: testFirstName,
            lastName: testLastName,
            gender: testGender,
            phoneNumber: testPhone,
          }),
        }
      );

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to start test call");
      }

      toast.success("Test call initiated successfully");
    } catch (error: unknown) {
      console.error(error);

      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Test call failed");
      }
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{heading}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column — Collapsible Sections */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Section 1: Basic Settings */}
          <CollapsibleSection
            title="Basic Settings"
            description="Add some information about your agent to get started."
            badge={basicSettingsMissingCount}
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
                  className={`w-full ${
                    errors.agentName ? "border-red-500" : ""
                  }`}
                  value={agentName}
                  onChange={(e) => {
                    setAgentName(e.target.value);
                    setErrors((prev) => ({ ...prev, agentName: "" }));
                  }}
                />
                {errors.agentName && (
                  <p className="text-sm text-red-500">{errors.agentName}</p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">
                  Description <span className="text-destructive">*</span>
                </Label>

                <Input
                  id="description"
                  placeholder="Describe what this agent does..."
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);

                    setErrors((prev) => ({ ...prev, description: "" }));
                  }}
                  className={errors.description ? "border-red-500" : ""}
                />

                {errors.description && (
                  <p className="text-sm text-red-500">{errors.description}</p>
                )}
              </div>

              {/* Call Type */}
              <div className="space-y-2">
                <Label>
                  Call Type <span className="text-destructive">*</span>
                </Label>

                <Select
                  value={callType}
                  onValueChange={(val) => {
                    setCallType(val);

                    setErrors((prev) => ({ ...prev, callType: "" }));
                  }}
                >
                  <SelectTrigger
                    className={`w-full ${
                      errors.callType ? "border-red-500" : ""
                    }`}
                  >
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

                {errors.callType && (
                  <p className="text-sm text-red-500">{errors.callType}</p>
                )}
              </div>

              {/* Language */}
              <div className="space-y-2">
                <Label>
                  Language <span className="text-destructive">*</span>
                </Label>

                <Select
                  value={language}
                  onValueChange={(val) => {
                    setLanguage(val);

                    setErrors((prev) => ({ ...prev, language: "" }));
                  }}
                >
                  <SelectTrigger
                    className={`w-full ${
                      errors.language ? "border-red-500" : ""
                    }`}
                  >
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>

                  <SelectContent>
                    {languagesList.map((lang) => (
                      <SelectItem key={lang.id} value={lang.code}>
                        {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {errors.language && (
                  <p className="text-sm text-red-500">{errors.language}</p>
                )}
              </div>

              {/* Voice */}
              <div className="space-y-2">
                <Label>
                  Voice <span className="text-destructive">*</span>
                </Label>

                <Select
                  value={voice}
                  onValueChange={(val) => {
                    setVoice(val);

                    setErrors((prev) => ({ ...prev, voice: "" }));
                  }}
                >
                  <SelectTrigger
                    className={`w-full ${errors.voice ? "border-red-500" : ""}`}
                  >
                    <SelectValue placeholder="Select voice" />
                  </SelectTrigger>

                  <SelectContent>
                    {voicesList.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        <div className="flex justify-between items-center">
                          <span>{v.name}</span>
                          {v.tag && <Badge variant="secondary">{v.tag}</Badge>}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {errors.voice && (
                  <p className="text-sm text-red-500">{errors.voice}</p>
                )}
              </div>

              {/* Prompt */}
              <div className="space-y-2">
                <Label>
                  Prompt <span className="text-destructive">*</span>
                </Label>

                <Select
                  value={prompt}
                  onValueChange={(val) => {
                    setPrompt(val);

                    setErrors((prev) => ({ ...prev, prompt: "" }));
                  }}
                >
                  <SelectTrigger
                    className={`w-full ${
                      errors.prompt ? "border-red-500" : ""
                    }`}
                  >
                    <SelectValue placeholder="Select prompt" />
                  </SelectTrigger>

                  <SelectContent>
                    {promptsList.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {errors.prompt && (
                  <p className="text-sm text-red-500">{errors.prompt}</p>
                )}
              </div>

              {/* Model */}
              <div className="space-y-2">
                <Label>
                  Model <span className="text-destructive">*</span>
                </Label>

                <Select
                  value={model}
                  onValueChange={(val) => {
                    setModel(val);

                    setErrors((prev) => ({ ...prev, model: "" }));
                  }}
                >
                  <SelectTrigger
                    className={`w-full ${errors.model ? "border-red-500" : ""}`}
                  >
                    <SelectValue placeholder="Select model" />
                  </SelectTrigger>

                  <SelectContent>
                    {modelsList.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {errors.model && (
                  <p className="text-sm text-red-500">{errors.model}</p>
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

          {/* Reference Data */}
          <CollapsibleSection
            title="Reference Data"
            description="Enhance your agent's knowledge base with uploaded files."
          >
            <div className="space-y-4">
              <div
                className={`relative rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
                  isDragging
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
                  accept=".pdf,.doc,.docx,.txt,.csv,.xlsx,.xls"
                  onChange={(e) => handleFiles(e.target.files)}
                />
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
              </div>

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
                          {f.size < 1024
                            ? `${f.size} B`
                            : f.size < 1024 * 1024
                            ? `${(f.size / 1024).toFixed(1)} KB`
                            : `${(f.size / (1024 * 1024)).toFixed(1)} MB`}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0"
                        onClick={() => removeFile(i)}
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
                      Select if you would like to allow the agent to hang up the
                      call
                    </FieldDescription>
                  </FieldContent>
                  <Switch
                    checked={allowHangUp}
                    onCheckedChange={setAllowHangUp}
                  />
                </Field>
              </FieldLabel>

              <FieldLabel htmlFor="switch-callback">
                <Field orientation="horizontal" className="items-center">
                  <FieldContent>
                    <FieldTitle>Allow callback</FieldTitle>
                    <FieldDescription>
                      Select if you would like to allow the agent to make
                      callbacks
                    </FieldDescription>
                  </FieldContent>
                  <Switch
                    checked={allowCallback}
                    onCheckedChange={setAllowCallback}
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
                    checked={liveTransfer}
                    onCheckedChange={setLiveTransfer}
                  />
                </Field>
              </FieldLabel>
            </FieldGroup>
          </CollapsibleSection>
        </div>

        {/* Right Column — Test Call */}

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
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="test-last-name">Last Name</Label>
                      <Input
                        id="test-last-name"
                        placeholder="Doe"
                        value={testLastName}
                        onChange={(e) => setTestLastName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select value={testGender} onValueChange={setTestGender}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="test-phone">
                      Phone Number <span className="text-destructive">*</span>
                    </Label>
                    <PhoneInput
                      defaultCountry="EG"
                      value={testPhone}
                      onChange={setTestPhone}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <Button
                    disabled={!agentId}
                    className="w-full"
                    onClick={startTestCall}
                  >
                    <Phone className="mr-2 h-4 w-4" />
                    Start Test Call
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Sticky bottom bar */}
      <div className="sticky bottom-0 -mx-6 -mb-6 border-t bg-background px-6 py-4">
        <div className="flex justify-end">
          <Button onClick={saveAgent}>{saveLabel}</Button>
        </div>
      </div>
    </div>
  );
}
