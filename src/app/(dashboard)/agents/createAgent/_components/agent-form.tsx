"use client";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, X } from "lucide-react";
import type {
  AgentFormProps,
} from "../_schema/agent.schema";
import { AgentFormProvider, useAgentFormContext } from "../_hooks/agent-form-context";
import { BasicSettings } from "./basic-settings";
import { CallScript } from "./call-script";
import { ServiceDescription } from "./service-description";
import { ReferenceData } from "./reference-data";
import { ToolsSection } from "./tools-section";
import { TestCall } from "./test-call";

function AgentFormContent() {
  const {  saveLabel, handleSave, isSaving, apiError, setApiError } = useAgentFormContext();

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Error Banner */}
      {apiError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between gap-2">
            <span>{apiError}</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => setApiError(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column — Form Sections */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <BasicSettings />
          <CallScript />
          <ServiceDescription />
          <ReferenceData />
          <ToolsSection />
        </div>

        {/* Right Column — Test Call */}
        <div className="lg:col-span-1">
          <TestCall />
        </div>
      </div>

      {/* Sticky Bottom Save Bar */}
      <div className="sticky bottom-0 -mx-6 -mb-6 border-t bg-background px-6 py-4">
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : saveLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function AgentForm({ mode, initialData, languages = [], voices = [], prompts = [], models = [] }: AgentFormProps) {
  return (
    <AgentFormProvider
      mode={mode}
      initialData={initialData}
      languages={languages}
      voices={voices}
      prompts={prompts}
      models={models}
    >
      <AgentFormContent />
    </AgentFormProvider>
  );
}
