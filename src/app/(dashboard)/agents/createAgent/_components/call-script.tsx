"use client";

import { memo } from "react";
import { CollapsibleSection } from "./collapsible-section";
import { FormFieldWrapper, CharacterCount } from "./form-field-wrapper";
import { OptimizedTextarea } from "./optimized-textarea";
import { useAgentFormContext } from "../_hooks/agent-form-context";
import { useFormField } from "../_hooks/use-form-field";
import { MAX_SCRIPT_LENGTH } from "../_schema/agent.schema";

export const CallScript = memo(function CallScript() {
  const { callScript, setCallScript } = useAgentFormContext();
  const handleChange = useFormField(setCallScript, "callScript");
  
  return (
    <CollapsibleSection
      title="Call Script"
      description="What would you like the AI agent to say during the call?"
    >
      <div className="space-y-2">
        <FormFieldWrapper fieldName="callScript">
          {(hasError, errorClassName) => (
            <OptimizedTextarea
              placeholder="Write your call script here..."
              value={callScript}
              onChange={handleChange}
              rows={6}
              maxLength={MAX_SCRIPT_LENGTH}
              className={errorClassName}
            />
          )}
        </FormFieldWrapper>
        <CharacterCount current={callScript.length} max={MAX_SCRIPT_LENGTH} />
      </div>
    </CollapsibleSection>
  );
});
