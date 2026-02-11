"use client";

import { useCallback, useState } from "react";

export type FormErrors = {
  [field: string]: string | undefined;
};

export function useFormValidation() {
  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = useCallback((form: HTMLFormElement | null) => {
    if (!form) return false;

    const data = new FormData(form);
    const requiredFields = [
      "agentName",
      "callType",
      "language",
      "voice",
      "prompt",
      "model",
    ];

    const nextErrors: FormErrors = {};

    for (const field of requiredFields) {
      const value = String(data.get(field) || "").trim();
      if (!value) {
        nextErrors[field] = "This field is required.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, []);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  return { errors, validateForm, clearErrors };
}

