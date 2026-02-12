import { useCallback, useRef, useEffect } from "react";
import { useAgentFormContext } from "./agent-form-context";
import type { ValidationErrors } from "../_schema/agent.schema";

/**
 * Custom hook that wraps a setter to automatically mark the form as dirty
 * and clear validation errors for the field being edited
 * Optimized to prevent unnecessary re-renders - creates a stable handler
 */
export function useFormField<T>(
  setter: (value: T) => void,
  fieldName?: keyof ValidationErrors
) {
  const { markAsDirty, validationErrors, setValidationErrors } = useAgentFormContext();
  const hasMarkedDirty = useRef(false);
  const setterRef = useRef(setter);
  
  // Keep setter ref up to date
  useEffect(() => {
    setterRef.current = setter;
  }, [setter]);

  return useCallback(
    (value: T) => {
      setterRef.current(value);
      
      // Only call markAsDirty once to avoid repeated state updates
      if (!hasMarkedDirty.current) {
        markAsDirty();
        hasMarkedDirty.current = true;
      }
      
      // Clear validation error for this field when user starts editing
      if (fieldName && validationErrors[fieldName]) {
        const newErrors = { ...validationErrors };
        delete newErrors[fieldName];
        setValidationErrors(newErrors);
      }
    },
    [markAsDirty, fieldName, validationErrors, setValidationErrors]
  );
}

/**
 * Higher-order function version for setter functions that return another function
 * Used for components like Select or Switch that accept a callback
 * Also clears validation errors when field is changed
 */
export function useFormFieldCallback<T>(
  setter: (value: T) => void,
  fieldName?: keyof ValidationErrors
) {
  const { markAsDirty, validationErrors, setValidationErrors } = useAgentFormContext();
  const hasMarkedDirty = useRef(false);
  const setterRef = useRef(setter);
  
  // Keep setter ref up to date
  useEffect(() => {
    setterRef.current = setter;
  }, [setter]);

  return useCallback(
    (value: T) => {
      setterRef.current(value);
      
      // Only call markAsDirty once to avoid repeated state updates
      if (!hasMarkedDirty.current) {
        markAsDirty();
        hasMarkedDirty.current = true;
      }
      
      // Clear validation error for this field when user starts editing
      if (fieldName && validationErrors[fieldName]) {
        const newErrors = { ...validationErrors };
        delete newErrors[fieldName];
        setValidationErrors(newErrors);
      }
    },
    [markAsDirty, fieldName, validationErrors, setValidationErrors]
  );
}
