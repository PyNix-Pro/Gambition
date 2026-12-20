import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export type MarginaliaProps = {
  label?: string;
  children: ReactNode;
  className?: string;
};

export function Marginalia({ label, children, className }: MarginaliaProps) {
  return (
    <aside
      data-motion-item=""
      className={cn(
        "w-full border-t border-border pt-4 lg:w-[280px] lg:shrink-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6",
        className,
      )}
    >
      {label ? (
        <p className="font-mono-tabular mb-2 text-[11px] font-medium tracking-[0.08em] text-accent-text uppercase">
          {label}
        </p>
      ) : null}
      <div className="space-y-2 text-sm leading-relaxed text-text-muted">{children}</div>
    </aside>
  );
}
