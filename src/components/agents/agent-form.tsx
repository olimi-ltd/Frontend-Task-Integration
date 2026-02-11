"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BasicSettingsSection } from "./sections/basic-settings-section";
import { CallScriptSection } from "./sections/call-script-section";
import { ServiceDescriptionSection } from "./sections/service-description-section";
import { ReferenceDataSection } from "./sections/reference-data-section";
import { ToolsSection } from "./sections/tools-section";
import { TestCallCard } from "./sections/test-call-card";
import type { AgentFormInitialData } from "./types";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useFormValidation } from "@/hooks/useFormValidation";

type AgentFormState = {
  agentId?: string;
  status: "idle" | "success" | "error";
  message?: string;
};

type TestCallState = {
  success: boolean;
  status?: "calling" | "connected" | "completed";
  message?: string;
};

type SaveAgentAction = (
  prevState: AgentFormState,
  formData: FormData
) => Promise<AgentFormState>;

type TestCallAction = (
  prevState: TestCallState,
  formData: FormData
) => Promise<TestCallState>;

interface AgentFormProps {
  mode: "create" | "edit";
  initialData?: AgentFormInitialData;
  dropdownData?: {
    languages: any[];
    voices: any[];
    prompts: any[];
    models: any[];
  };
  saveAction: SaveAgentAction;
  testCallAction: TestCallAction;
  initialState: AgentFormState;
}

function SaveButton({
  label,
  disabled,
}: {
  label: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending || disabled}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {label}
    </Button>
  );
}

function NotificationBanner({ state }: { state: AgentFormState }) {
  if (state.status === "idle" || !state.message) return null;

  const isSuccess = state.status === "success";

  return (
    <div
      className={`rounded-md border px-4 py-3 text-sm ${
        isSuccess
          ? "border-green-500/60 bg-green-500/10 text-green-700"
          : "border-destructive/60 bg-destructive/10 text-destructive"
      }`}
    >
      {state.message}
    </div>
  );
}

export function AgentForm({
  mode,
  initialData,
  dropdownData,
  saveAction,
  testCallAction,
  initialState,
}: AgentFormProps) {
  const [saveState, saveFormAction] = useActionState(
    saveAction,
    initialState
  );
  const formRef = useRef<HTMLFormElement | null>(null);
  const { isDirty, markDirty, resetDirty } = useUnsavedChanges();
  const { errors, validateForm, clearErrors } = useFormValidation();
  const [justSaved, setJustSaved] = useState(false);

  const heading = mode === "create" ? "Create Agent" : "Edit Agent";
  const saveLabel = mode === "create" ? "Save Agent" : "Save Changes";

  const effectiveAgentId = saveState.agentId ?? initialData?.id ?? "";
  const canSave = isDirty || saveState.status !== "success";

  useEffect(() => {
    if (saveState.status === "success") {
      resetDirty();
      clearErrors();
      setJustSaved(true);
      const timeout = setTimeout(() => setJustSaved(false), 2000);
      return () => clearTimeout(timeout);
    }
    return;
  }, [saveState.status, resetDirty, clearErrors]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget;
    const isValid = validateForm(form);
    if (!isValid) {
      event.preventDefault();
      return;
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <form
        action={saveFormAction}
        encType="multipart/form-data"
        ref={formRef}
        onSubmit={handleSubmit}
        onChange={markDirty}
        className="flex flex-1 flex-col gap-6"
      >
        {/* Persist agent id across submissions so server action can switch POST/PUT */}
        <input type="hidden" name="agentId" value={effectiveAgentId} />

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">{heading}</h1>
            <div className="flex items-center gap-3">
              {!isDirty && saveState.status === "success" && (
                <span className="text-xs text-muted-foreground">
                  {justSaved ? "All changes saved" : "Saved"}
                </span>
              )}
              <SaveButton label={saveLabel} disabled={!canSave} />
            </div>
          </div>

          <NotificationBanner state={saveState} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column — sections */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <BasicSettingsSection
              initialData={initialData}
              dropdownData={dropdownData}
              errors={errors}
            />
            <CallScriptSection initialData={initialData} />
            <ServiceDescriptionSection initialData={initialData} />
            <ReferenceDataSection />
            <ToolsSection />
          </div>

          {/* Right Column — Test Call */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-6">
              <TestCallCard testCallAction={testCallAction} />
            </div>
          </div>
        </div>

        {/* Sticky bottom save bar */}
        <div className="sticky bottom-0 -mx-6 -mb-6 border-t bg-background px-6 py-4">
          <div className="flex justify-end">
            <SaveButton label={saveLabel} disabled={!canSave} />
          </div>
        </div>
      </form>
    </div>
  );
}

