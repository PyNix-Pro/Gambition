"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { animateOverlayEnter, stopMotion } from "../motion/animations";
import { cn } from "../utils/cn";

export type ToastTone = "info" | "success" | "error";

export type ToastProps = {
  open: boolean;
  onDismiss: () => void;
  title: string;
  description?: string;
  tone?: ToastTone;
  reducedMotion?: boolean;
  className?: string;
};

export function Toast({
  open,
  onDismiss,
  title,
  description,
  tone = "info",
  reducedMotion,
  className,
}: ToastProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return undefined;
    const motion = animateOverlayEnter(ref.current, { reducedMotion });
    if (tone === "error") {
      return () => stopMotion(motion);
    }
    const timer = window.setTimeout(onDismiss, 4500);
    return () => {
      window.clearTimeout(timer);
      stopMotion(motion);
    };
  }, [open, tone, onDismiss, reducedMotion]);

  if (!open) return null;

  const accentBar =
    tone === "error"
      ? "border-l-danger"
      : tone === "success"
        ? "border-l-action"
        : "border-l-accent";

  return (
    <div
      ref={ref}
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={cn(
        "fixed bottom-20 left-4 z-50 flex w-[calc(100vw-32px)] max-w-sm items-start justify-between gap-3 rounded-[var(--radius-overlay)] border border-border border-l-2 bg-bg-raised px-4 py-3 shadow-[var(--shadow-overlay)] md:bottom-6 md:left-6",
        accentBar,
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-text">{title}</p>
        {description ? (
          <p className="mt-0.5 text-xs leading-relaxed text-text-muted">{description}</p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="inline-flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[var(--radius-control)] text-text-muted hover:bg-bg-sunken hover:text-text"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
