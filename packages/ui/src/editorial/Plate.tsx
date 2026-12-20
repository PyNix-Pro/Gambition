import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export type PlateProps = {
  meta?: ReactNode;
  caption?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Plate({ meta, caption, children, className }: PlateProps) {
  return (
    <figure className={cn("m-0 flex flex-col gap-3", className)} data-motion-item="">
      {meta ? (
        <div className="font-mono-tabular flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2 text-xs text-text-muted">
          {meta}
        </div>
      ) : null}
      <div className="rounded-[var(--radius-structural)] border border-border bg-bg-raised">
        {children}
      </div>
      {caption ? <figcaption className="mt-0.5">{caption}</figcaption> : null}
    </figure>
  );
}
