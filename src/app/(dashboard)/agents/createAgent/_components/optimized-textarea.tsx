"use client";

import { memo, useState, useEffect, useTransition } from "react";
import { Textarea } from "@/components/ui/textarea";
import type { ComponentProps } from "react";

interface OptimizedTextareaProps extends Omit<ComponentProps<typeof Textarea>, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Optimized Textarea component that prevents lag by:
 * 1. Using local state for immediate UI updates
 * 2. Using transitions to keep the UI responsive
 */
export const OptimizedTextarea = memo(
  function OptimizedTextarea({ value, onChange, ...props }: OptimizedTextareaProps) {
    const [localValue, setLocalValue] = useState(value);
    const [isPending, startTransition] = useTransition();

    // Sync local value with prop value when it changes externally
    useEffect(() => {
      setLocalValue(value);
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      // Update local state immediately for responsive typing
      setLocalValue(newValue);
      
      // Update parent state with transition to prevent blocking
      startTransition(() => {
        onChange(newValue);
      });
    };

    return (
      <Textarea
        {...props}
        value={localValue}
        onChange={handleChange}
      />
    );
  }
);
