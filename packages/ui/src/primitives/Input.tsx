"use client";

import { forwardRef, useEffect, useId, useRef, type InputHTMLAttributes } from "react";
import { animateInvalidShake, stopMotion } from "../motion/animations";
import { cn } from "../utils/cn";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  description?: string;
  error?: string;
  mono?: boolean;
  reducedMotion?: boolean;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    description,
    error,
    mono = false,
    reducedMotion,
    className,
    "aria-describedby": ariaDescribedBy,
    ...props
  },
  forwardedRef,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = description ? `${inputId}-desc` : undefined;
  const errorId = error ? `${inputId}-err` : undefined;
  const describedBy =
    [ariaDescribedBy, descriptionId, errorId].filter(Boolean).join(" ") || undefined;
  const localRef = useRef<HTMLInputElement | null>(null);
  const prevErrorRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (error && error !== prevErrorRef.current) {
      const motion = animateInvalidShake(localRef.current, { reducedMotion });
      prevErrorRef.current = error;
      return () => stopMotion(motion);
    }
    prevErrorRef.current = error;
    return undefined;
  }, [error, reducedMotion]);

  const setRef = (node: HTMLInputElement | null) => {
    localRef.current = node;
    if (typeof forwardedRef === "function") {
      forwardedRef(node);
    } else if (forwardedRef) {
      forwardedRef.current = node;
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={inputId} className="text-sm font-medium text-text">
          {label}
        </label>
      ) : null}
      {description ? (
        <p id={descriptionId} className="text-xs leading-relaxed text-text-muted">
          {description}
        </p>
      ) : null}
      <input
        ref={setRef}
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={cn(
          "min-h-[44px] w-full rounded-[var(--radius-control)] border bg-bg-raised px-3 text-sm text-text placeholder:text-text-faint transition-colors duration-[var(--duration-control)]",
          error ? "border-danger" : "border-border hover:border-text-muted",
          mono && "font-mono-tabular tracking-[0.01em]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
});
