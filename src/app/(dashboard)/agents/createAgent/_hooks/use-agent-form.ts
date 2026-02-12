"use client";

import { useMemo } from "react";
import type { AgentFormInitialData, UploadedFile, Language, ValidationErrors } from "../_schema/agent.schema";
import { useBasicSettings } from "./use-basic-settings";
import { useAgentTools } from "./use-agent-tools";
import { useAgentSave } from "./use-agent-save";
import { useTestCall } from "./use-test-call";

interface UseAgentFormParams {
  mode: "create" | "edit";
  initialData?: AgentFormInitialData;
  languages?: Language[];
  fileUploadState?: { uploadedFiles: UploadedFile[] };
  setValidationErrors?: (errors: ValidationErrors) => void;
  setIsDirty?: (dirty: boolean) => void;
  setApiError?: (error: string | null) => void;
}

/**
 * Main orchestrator hook that composes all agent form functionality
 * This hook delegates to specialized hooks for better organization:
 * - useBasicSettings: Agent configuration (name, voice, model, etc.)
 * - useAgentTools: Tool settings (hangup, callback, transfer)
 * - useAgentSave: Save/update logic and agent ID management
 * - useTestCall: Test call functionality
 */
export function useAgentForm({
  mode,
  initialData,
  fileUploadState,
  setValidationErrors,
  setIsDirty,
  setApiError,
}: UseAgentFormParams) {
  // Basic settings state (agent name, voice, model, etc.)
  const basicSettings = useBasicSettings(initialData);

  // Tools state (allowHangup, allowCallback, liveTransfer)
  const tools = useAgentTools();

  // Save/update functionality
  const saveState = useAgentSave(initialData, {
    mode,
    agentName: basicSettings.agentName,
    description: basicSettings.description,
    callType: basicSettings.callType,
    language: basicSettings.language,
    voice: basicSettings.voice,
    prompt: basicSettings.prompt,
    model: basicSettings.model,
    latency: basicSettings.latency,
    speed: basicSettings.speed,
    callScript: basicSettings.callScript,
    serviceDescription: basicSettings.serviceDescription,
    allowHangup: tools.allowHangup,
    allowCallback: tools.allowCallback,
    liveTransfer: tools.liveTransfer,
    uploadedFiles: fileUploadState?.uploadedFiles ?? [],
    setValidationErrors,
    setIsDirty,
    setApiError,
  });

  // Test call functionality
  const testCall = useTestCall({
    agentId: saveState.agentId,
    setAgentId: saveState.setAgentId,
    handleSave: saveState.handleSave,
    agentName: basicSettings.agentName,
    description: basicSettings.description,
    callType: basicSettings.callType,
    language: basicSettings.language,
    voice: basicSettings.voice,
    prompt: basicSettings.prompt,
    model: basicSettings.model,
    latency: basicSettings.latency,
    speed: basicSettings.speed,
    callScript: basicSettings.callScript,
    serviceDescription: basicSettings.serviceDescription,
    allowHangup: tools.allowHangup,
    allowCallback: tools.allowCallback,
    liveTransfer: tools.liveTransfer,
    uploadedFiles: fileUploadState?.uploadedFiles ?? [],
  });

  // Combine all state into a single object
  return useMemo(
    () => ({
      ...basicSettings,
      ...tools,
      ...saveState,
      ...testCall,
    }),
    [basicSettings, tools, saveState, testCall]
  );
}
