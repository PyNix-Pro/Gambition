import type { HTMLAttributes } from "react";
import { cn } from "../utils/cn";

export type RuleProps = HTMLAttributes<HTMLHRElement> & {
  emphasis?: "hairline" | "forest" | "copper";
  orientation?: "horizontal" | "vertical";
};

export function Rule({
  emphasis = "hairline",
  orientation = "horizontal",
  className,
  ...props
}: RuleProps) {
  const colorClass =
    emphasis === "copper" ? "bg-accent" : emphasis === "forest" ? "bg-action" : "bg-border";

  if (orientation === "vertical") {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cn(
          "shrink-0 rounded-[var(--radius-structural)]",
          emphasis === "hairline" ? "w-px" : "w-[2px]",
          colorClass,
          className,
        )}
      />
    );
  }

  return (
    <hr
      className={cn(
        "m-0 w-full shrink-0 border-0 rounded-[var(--radius-structural)]",
        emphasis === "hairline" ? "h-px" : "h-[2px]",
        colorClass,
        className,
      )}
      {...props}
    />
  );
}
