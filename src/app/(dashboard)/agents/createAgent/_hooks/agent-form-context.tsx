"use client";

import { createContext, useContext, useMemo, useState, useEffect, useCallback } from "react";
import type {
  Language,
  Voice,
  Prompt,
  Model,
  AgentFormProviderProps,
  ValidationErrors,
} from "../_schema/agent.schema";
import { useAgentForm } from "./use-agent-form";
import { useFileUpload } from "./use-file-upload";

type AgentFormContextType = ReturnType<typeof useAgentForm> & 
  ReturnType<typeof useFileUpload> & {
  languages: Language[];
  voices: Voice[];
  prompts: Prompt[];
  models: Model[];
  validationErrors: ValidationErrors;
  setValidationErrors: (errors: ValidationErrors) => void;
  isDirty: boolean;
  setIsDirty: (dirty: boolean) => void;
  markAsDirty: () => void;
  apiError: string | null;
  setApiError: (error: string | null) => void;
};

const AgentFormContext = createContext<AgentFormContextType | null>(null);

export function AgentFormProvider({
  mode,
  initialData,
  languages = [],
  voices = [],
  prompts = [],
  models = [],
  children,
}: AgentFormProviderProps) {
  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  
  // Unsaved changes tracking
  const [isDirty, setIsDirtyState] = useState(false);
  
  // Memoized setter to prevent re-renders
  const setIsDirty = useCallback((dirty: boolean) => {
    setIsDirtyState(dirty);
  }, []);
  
  // Optimized mark as dirty - only updates if not already dirty
  const markAsDirty = useCallback(() => {
    setIsDirtyState(prev => prev ? prev : true);
  }, []);
  
  // API error state
  const [apiError, setApiError] = useState<string | null>(null);

  const fileUploadState = useFileUpload(markAsDirty);
  const formState = useAgentForm({
    mode,
    initialData,
    languages,
    fileUploadState,
    setValidationErrors,
    setIsDirty,
    setApiError,
  });

  // Warn user about unsaved changes when navigating away
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const contextValue = useMemo(
    () => ({ 
      ...formState, 
      ...fileUploadState,
      languages, 
      voices, 
      prompts, 
      models,
      validationErrors,
      setValidationErrors,
      isDirty,
      setIsDirty,
      markAsDirty,
      apiError,
      setApiError,
    }),
    [formState, fileUploadState, languages, voices, prompts, models, validationErrors, isDirty, markAsDirty, apiError, setIsDirty, setValidationErrors, setApiError]
  );

  return (
    <AgentFormContext.Provider value={contextValue}>
      {children}
    </AgentFormContext.Provider>
  );
}

export function useAgentFormContext() {
  const context = useContext(AgentFormContext);
  if (!context) {
    throw new Error("useAgentFormContext must be used within AgentFormProvider");
  }
  return context;
}
