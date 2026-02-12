"use client";

import { useState, useMemo } from "react";
import type {
  AgentFormInitialData,
  BasicSettingsState,
} from "../_schema/agent.schema";

export function useBasicSettings(
  initialData?: AgentFormInitialData
): BasicSettingsState {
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
  const [callScript, setCallScript] = useState(initialData?.callScript ?? "");
  const [serviceDescription, setServiceDescription] = useState(
    initialData?.serviceDescription ?? ""
  );

  // Calculate missing required fields
  const basicSettingsMissing = useMemo(
    () => [agentName, callType, language, voice, prompt, model].filter((v) => !v).length,
    [agentName, callType, language, voice, prompt, model]
  );

  // Note: setState functions from useState are already stable and don't need useCallback
  return useMemo(
    () => ({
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
      callScript,
      setCallScript,
      serviceDescription,
      setServiceDescription,
      basicSettingsMissing,
    }),
    [
      agentName,
      description,
      callType,
      language,
      voice,
      prompt,
      model,
      latency,
      speed,
      callScript,
      serviceDescription,
      basicSettingsMissing,
    ]
  );
}
