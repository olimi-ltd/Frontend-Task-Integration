"use client";

import { memo } from "react";
import { CollapsibleSection } from "./collapsible-section";
import { FormFieldWrapper, CharacterCount } from "./form-field-wrapper";
import { OptimizedTextarea } from "./optimized-textarea";
import { useAgentFormContext } from "../_hooks/agent-form-context";
import { useFormField } from "../_hooks/use-form-field";
import { MAX_SCRIPT_LENGTH } from "../_schema/agent.schema";

export const ServiceDescription = memo(function ServiceDescription() {
  const { serviceDescription, setServiceDescription } = useAgentFormContext();
  const handleChange = useFormField(setServiceDescription, "serviceDescription");
  
  return (
    <CollapsibleSection
      title="Service/Product Description"
      description="Add a knowledge base about your service or product."
    >
      <div className="space-y-2">
        <FormFieldWrapper fieldName="serviceDescription">
          {(hasError, errorClassName) => (
            <OptimizedTextarea
              placeholder="Describe your service or product..."
              value={serviceDescription}
              onChange={handleChange}
              rows={6}
              maxLength={MAX_SCRIPT_LENGTH}
              className={errorClassName}
            />
          )}
        </FormFieldWrapper>
        <CharacterCount current={serviceDescription.length} max={MAX_SCRIPT_LENGTH} />
      </div>
    </CollapsibleSection>
  );
});
