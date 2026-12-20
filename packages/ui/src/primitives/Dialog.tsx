"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { animateOverlayEnter, stopMotion } from "../motion/animations";
import { cn } from "../utils/cn";

export type DialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: string;
  description?: string;
  folio?: string;
  children: ReactNode;
  footer?: ReactNode;
  reducedMotion?: boolean;
  className?: string;
};

export function Dialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  folio,
  children,
  footer,
  reducedMotion,
  className,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return undefined;
    const motion = animateOverlayEnter(panelRef.current, { reducedMotion });
    return () => stopMotion(motion);
  }, [open, reducedMotion]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger> : null}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-text/30" />
        <DialogPrimitive.Content
          ref={panelRef}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 w-[calc(100vw-32px)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-overlay)] border border-border bg-bg-raised p-6 shadow-[var(--shadow-overlay)]",
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {folio ? (
                <p className="font-mono-tabular mb-1.5 text-[11px] tracking-[0.08em] text-text-muted uppercase">
                  {folio}
                </p>
              ) : null}
              <DialogPrimitive.Title className="font-display text-2xl font-normal tracking-[-0.02em] text-text">
                {title}
              </DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="mt-1.5 text-sm leading-relaxed text-text-muted">
                  {description}
                </DialogPrimitive.Description>
              ) : null}
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-transparent text-text-muted transition-colors duration-[var(--duration-control)] hover:border-border hover:bg-bg-sunken hover:text-text"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <div className="mt-4 border-t border-border pt-4 text-sm text-text">{children}</div>

          {footer ? (
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
              {footer}
            </div>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
