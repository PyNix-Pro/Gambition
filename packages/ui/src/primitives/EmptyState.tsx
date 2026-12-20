import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
  folio?: string;
  className?: string;
};

export function EmptyState({ title, description, action, folio, className }: EmptyStateProps) {
  return (
    <section
      className={cn(
        "rounded-[var(--radius-structural)] border border-border bg-bg-raised px-6 py-8 md:px-8 md:py-12",
        className,
      )}
    >
      {folio ? (
        <p className="font-mono-tabular mb-3 text-xs tracking-[0.08em] text-text-muted uppercase">
          {folio}
        </p>
      ) : null}
      <h3 className="font-display text-2xl font-normal tracking-[-0.02em] text-text">{title}</h3>
      <p className="mt-2 max-w-[54ch] text-base leading-relaxed text-text-muted">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </section>
  );
}
