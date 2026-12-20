import type { HTMLAttributes } from "react";
import { cn } from "../utils/cn";

export type KbdProps = HTMLAttributes<HTMLElement>;

export function Kbd({ className, ...props }: KbdProps) {
  return (
    <kbd
      className={cn(
        "font-mono-tabular inline-flex min-h-[22px] min-w-[22px] items-center justify-center rounded-[var(--radius-control)] border border-border bg-bg-sunken px-1.5 text-[11px] font-medium leading-none text-text",
        className,
      )}
      {...props}
    />
  );
}
