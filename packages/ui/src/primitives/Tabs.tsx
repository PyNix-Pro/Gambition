"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export type TabItem = {
  value: string;
  label: string;
  content: ReactNode;
};

export type TabsProps = {
  items: TabItem[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  ariaLabel?: string;
  className?: string;
};

export function Tabs({
  items,
  defaultValue,
  value,
  onValueChange,
  ariaLabel,
  className,
}: TabsProps) {
  const initial = defaultValue ?? items[0]?.value;

  return (
    <TabsPrimitive.Root
      defaultValue={initial}
      value={value}
      onValueChange={onValueChange}
      className={cn("w-full", className)}
    >
      <TabsPrimitive.List
        aria-label={ariaLabel}
        className="flex flex-wrap gap-6 border-b border-border"
      >
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.value}
            value={item.value}
            className={cn(
              "relative min-h-[44px] border-b-2 border-transparent px-1 pb-2 pt-2 text-sm font-medium text-text-muted transition-colors duration-[var(--duration-control)]",
              "hover:text-text data-[state=active]:border-accent data-[state=active]:text-text",
            )}
          >
            {item.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {items.map((item) => (
        <TabsPrimitive.Content key={item.value} value={item.value} className="pt-5 outline-none">
          {item.content}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}
