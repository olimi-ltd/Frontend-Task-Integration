import { type ReactNode } from "react";
import { useAgentFormContext } from "../_hooks/agent-form-context";
import type { ValidationErrors } from "../_schema/agent.schema";

interface FormFieldWrapperProps {
  fieldName: keyof ValidationErrors;
  children: (hasError: boolean, errorClassName: string) => ReactNode;
}

/**
 * Wrapper component that handles validation error display
 * Reduces duplication of error styling and messages
 */
export function FormFieldWrapper({ fieldName, children }: FormFieldWrapperProps) {
  const { validationErrors } = useAgentFormContext();
  const error = validationErrors[fieldName];
  const hasError = !!error;
  const errorClassName = hasError ? "border-destructive" : "";

  return (
    <>
      {children(hasError, errorClassName)}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </>
  );
}

interface CharacterCountProps {
  current: number;
  max: number;
}

/**
 * Reusable character counter component
 */
export function CharacterCount({ current, max }: CharacterCountProps) {
  return (
    <p className="text-xs text-muted-foreground text-right">
      {current}/{max}
    </p>
  );
}
