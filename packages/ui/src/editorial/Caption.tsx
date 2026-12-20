import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export type CaptionProps = {
  label?: string;
  children: ReactNode;
  className?: string;
};

export function Caption({ label, children, className }: CaptionProps) {
  return (
    <p
      className={cn(
        "font-mono-tabular m-0 text-xs leading-relaxed tracking-[0.01em] text-text-muted",
        className,
      )}
    >
      {label ? <span className="font-medium text-text">{label}</span> : null}
      {label ? " — " : null}
      {children}
    </p>
  );
}
