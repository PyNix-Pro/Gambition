"use client";

import { forwardRef, useRef, type ButtonHTMLAttributes, type MouseEvent } from "react";
import { animateButtonPress } from "../motion/animations";
import { cn } from "../utils/cn";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "destructive";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
  reducedMotion?: boolean;
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border border-action bg-action text-action-fg hover:border-action-hover hover:bg-action-hover",
  secondary: "border border-border bg-bg-raised text-text hover:border-text-muted hover:bg-bg",
  quiet: "border border-transparent bg-transparent text-action hover:bg-bg-sunken",
  destructive: "border border-transparent bg-transparent text-danger hover:bg-bg-sunken",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "secondary",
    loading = false,
    disabled,
    reducedMotion,
    className,
    children,
    onClick,
    type = "button",
    ...props
  },
  forwardedRef,
) {
  const localRef = useRef<HTMLButtonElement | null>(null);
  const isDisabled = Boolean(disabled || loading);

  const setRef = (node: HTMLButtonElement | null) => {
    localRef.current = node;
    if (typeof forwardedRef === "function") {
      forwardedRef(node);
    } else if (forwardedRef) {
      forwardedRef.current = node;
    }
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!isDisabled) {
      animateButtonPress(localRef.current, { reducedMotion });
    }
    onClick?.(event);
  };

  return (
    <button
      ref={setRef}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={handleClick}
      className={cn(
        "relative inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-control)] px-4 text-sm font-medium transition-colors duration-[var(--duration-control)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      <span className={cn("inline-flex items-center gap-2", loading && "opacity-0")}>
        {children}
      </span>
      {loading ? (
        <span
          aria-hidden="true"
          className="font-mono-tabular absolute inset-0 flex items-center justify-center text-xs tracking-wider uppercase"
        >
          Working
        </span>
      ) : null}
    </button>
  );
});
