"use client";

import { useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import type {
  AgentFormInitialData,
  AgentSaveState,
  SaveDependencies,
  ValidationErrors,
} from "../_schema/agent.schema";
import { agentFormSchema } from "../_schema/agent.schema";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

interface UseAgentSaveParams extends SaveDependencies {
  setValidationErrors?: (errors: ValidationErrors) => void;
  setIsDirty?: (dirty: boolean) => void;
  setApiError?: (error: string | null) => void;
}

export function useAgentSave(
  initialData: AgentFormInitialData | undefined,
  deps: UseAgentSaveParams
): AgentSaveState {
  const [agentId, setAgentId] = useState<string | null>(initialData?.id ?? null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = useCallback(async () => {
    // Clear previous errors
    if (deps.setValidationErrors) {
      deps.setValidationErrors({});
    }
    if (deps.setApiError) {
      deps.setApiError(null);
    }

    // Collect attachment IDs from successfully uploaded files
    const attachmentIds =
      deps.uploadedFiles
        .filter((f) => f.status === "success" && f.attachmentId)
        .map((f) => f.attachmentId!) ?? [];

    // Prepare agent data for validation
    const agentData = {
      agentName: deps.agentName,
      description: deps.description || undefined, // Convert empty string to undefined for optional field
      callType: deps.callType,
      language: deps.language,
      voice: deps.voice,
      prompt: deps.prompt,
      model: deps.model,
      latency: deps.latency,
      speed: deps.speed,
      callScript: deps.callScript || undefined, // Convert empty string to undefined for optional field
      serviceDescription: deps.serviceDescription || undefined, // Convert empty string to undefined for optional field
      attachments: attachmentIds.length > 0 ? attachmentIds : undefined,
      allowHangup: deps.allowHangup,
      allowCallback: deps.allowCallback,
      liveTransfer: deps.liveTransfer,
    };

    // Validate with Zod
    const validationResult = agentFormSchema.safeParse(agentData);
    
    if (!validationResult.success) {
      const errors: ValidationErrors = {};
      
      // Create user-friendly field names
      const fieldNameMap: Record<string, string> = {
        agentName: "Agent Name",
        description: "Description",
        callType: "Call Type",
        language: "Language",
        voice: "Voice",
        prompt: "Prompt",
        model: "Model",
        latency: "Latency",
        speed: "Speed",
        callScript: "Call Script",
        serviceDescription: "Service Description",
        attachments: "Attachments",
      };
      
      validationResult.error.issues.forEach((issue) => {
        const path = issue.path[0] as keyof ValidationErrors;
        errors[path] = issue.message;
      });
      
      if (deps.setValidationErrors) {
        deps.setValidationErrors(errors);
      }
      
      // Count errors for better feedback
      const errorCount = Object.keys(errors).length;
      
      // Build a clean, well-formatted error list
      const errorMessages = Object.keys(errors)
        .map((field) => {
          const friendlyName = fieldNameMap[field] || field;
          return `  • ${friendlyName}`;
        })
        .join('\n');
      
      const errorTitle = `❌ Validation Failed: ${errorCount} Required Field${errorCount > 1 ? 's' : ''}`;
      const errorDescription = `Please complete the following:\n\n${errorMessages}`;
      
      toast.error(errorTitle, {
        description: errorDescription,
        duration: 6000,
        className: 'font-mono',
        style: {
          whiteSpace: 'pre-line',
        },
      });
      
      // Scroll to first error field
      setTimeout(() => {
        const firstErrorField = Object.keys(errors)[0];
        const element = document.querySelector(`[id*="${firstErrorField}"]`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
      
      return;
    }

    // Use the validated and transformed data
    const validatedData = validationResult.data;

    setIsSaving(true);

    try {
      // Determine if we're creating or updating
      const isUpdate = agentId !== null;
      const url = isUpdate
        ? `${API_BASE_URL}/agents/${agentId}`
        : `${API_BASE_URL}/agents`;
      const method = isUpdate ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...validatedData,
          latency: Array.isArray(validatedData.latency) ? validatedData.latency[0] : validatedData.latency,
          speed: Array.isArray(validatedData.speed) ? validatedData.speed[0] : validatedData.speed,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.message || errorData?.error || `Failed to ${isUpdate ? "update" : "create"} agent`;
        throw new Error(errorMessage);
      }

      const savedAgent = await response.json();

      // Store the agent ID for future updates
      if (!isUpdate && savedAgent.id) {
        setAgentId(savedAgent.id);
      }

      // Mark form as clean after successful save
      if (deps.setIsDirty) {
        deps.setIsDirty(false);
      }

      toast.success(
        isUpdate ? "✅ Agent Updated Successfully!" : "✅ Agent Created Successfully!",
        {
          description: isUpdate 
            ? "Your agent has been updated and is ready to use."
            : "Your agent has been created and is ready to use.",
          duration: 4000,
        }
      );
    } catch (error) {
      console.error("Error saving agent:", error);
      const errorMessage = error instanceof Error
        ? error.message
        : "Failed to save agent. Please try again.";
      
      if (deps.setApiError) {
        deps.setApiError(errorMessage);
      }
      
      toast.error("❌ Save Failed", {
        description: errorMessage,
        duration: 5000,
      });
    } finally {
      setIsSaving(false);
    }
  }, [
    agentId,
    deps.agentName,
    deps.description,
    deps.callType,
    deps.language,
    deps.voice,
    deps.prompt,
    deps.model,
    deps.latency,
    deps.speed,
    deps.callScript,
    deps.serviceDescription,
    deps.allowHangup,
    deps.allowCallback,
    deps.liveTransfer,
    deps.uploadedFiles,
    deps.setValidationErrors,
    deps.setIsDirty,
    deps.setApiError,
  ]);

  const heading = useMemo(
    () => (deps.mode === "create" ? "Create Agent" : "Edit Agent"),
    [deps.mode]
  );

  const saveLabel = useMemo(
    () => (deps.mode === "create" ? "Save Agent" : "Save Changes"),
    [deps.mode]
  );

  return useMemo(
    () => ({
      agentId,
      setAgentId,
      isSaving,
      handleSave,
      heading,
      saveLabel,
    }),
    [agentId, isSaving, handleSave, heading, saveLabel]
  );
}
