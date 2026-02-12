"use client";

import { memo } from "react";
import { Switch } from "@/components/ui/switch";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { CollapsibleSection } from "./collapsible-section";
import { useAgentFormContext } from "../_hooks/agent-form-context";
import { useFormFieldCallback } from "../_hooks/use-form-field";

export const ToolsSection = memo(function ToolsSection() {
  const {
    allowHangup,
    setAllowHangup,
    allowCallback,
    setAllowCallback,
    liveTransfer,
    setLiveTransfer,
  } = useAgentFormContext();
  
  const handleHangup = useFormFieldCallback(setAllowHangup);
  const handleCallback = useFormFieldCallback(setAllowCallback);
  const handleTransfer = useFormFieldCallback(setLiveTransfer);
  
  return (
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
                Select if you would like to allow the agent to hang up the call
              </FieldDescription>
            </FieldContent>
            <Switch
              id="switch-hangup"
              checked={allowHangup}
              onCheckedChange={handleHangup}
            />
          </Field>
        </FieldLabel>
        <FieldLabel htmlFor="switch-callback">
          <Field orientation="horizontal" className="items-center">
            <FieldContent>
              <FieldTitle>Allow callback</FieldTitle>
              <FieldDescription>
                Select if you would like to allow the agent to make callbacks
              </FieldDescription>
            </FieldContent>
            <Switch
              id="switch-callback"
              checked={allowCallback}
              onCheckedChange={handleCallback}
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
              id="switch-transfer"
              checked={liveTransfer}
              onCheckedChange={handleTransfer}
            />
          </Field>
        </FieldLabel>
      </FieldGroup>
    </CollapsibleSection>
  );
});
