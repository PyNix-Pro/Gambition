import type { ReactNode } from "react";
import { cn } from "../utils/cn";
import { Rule } from "../primitives/Rule";

export type PageHeaderProps = {
  folio: string;
  title: string;
  deck: string;
  meta?: ReactNode;
  className?: string;
};

export function PageHeader({ folio, title, deck, meta, className }: PageHeaderProps) {
  return (
    <header className={cn("w-full", className)} data-motion-item="">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono-tabular text-xs font-medium tracking-[0.08em] text-text-muted uppercase">
          {folio}
        </p>
        {meta ? <div className="font-mono-tabular text-xs text-text-muted">{meta}</div> : null}
      </div>
      <h1 className="font-display text-3xl font-normal leading-[1.12] tracking-[-0.02em] text-text md:text-5xl">
        {title}
      </h1>
      <p className="font-display mt-3 max-w-[62ch] text-lg font-normal italic leading-[1.45] text-text-muted md:text-xl">
        {deck}
      </p>
      <Rule className="mt-6" />
    </header>
  );
}
