"use client";

import { memo, useState, useEffect, useTransition } from "react";
import { Input } from "@/components/ui/input";
import type { ComponentProps } from "react";

interface OptimizedInputProps extends Omit<ComponentProps<typeof Input>, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Optimized Input component that prevents lag by:
 * 1. Using local state for immediate UI updates
 * 2. Using transitions to keep the UI responsive
 */
export const OptimizedInput = memo(
  function OptimizedInput({ value, onChange, ...props }: OptimizedInputProps) {
    const [localValue, setLocalValue] = useState(value);
    const [isPending, startTransition] = useTransition();

    // Sync local value with prop value when it changes externally
    useEffect(() => {
      setLocalValue(value);
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      // Update local state immediately for responsive typing
      setLocalValue(newValue);
      
      // Update parent state with transition to prevent blocking
      startTransition(() => {
        onChange(newValue);
      });
    };

    return (
      <Input
        {...props}
        value={localValue}
        onChange={handleChange}
      />
    );
  }
);
