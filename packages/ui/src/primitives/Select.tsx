"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { useId } from "react";
import { cn } from "../utils/cn";

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type SelectProps = {
  id?: string;
  label?: string;
  description?: string;
  error?: string;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  disabled?: boolean;
  className?: string;
};

export function Select({
  id,
  label,
  description,
  error,
  placeholder = "Select an option",
  value,
  defaultValue,
  onValueChange,
  options,
  disabled,
  className,
}: SelectProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const descriptionId = description ? `${triggerId}-desc` : undefined;
  const errorId = error ? `${triggerId}-err` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label ? (
        <label htmlFor={triggerId} className="text-sm font-medium text-text">
          {label}
        </label>
      ) : null}
      {description ? (
        <p id={descriptionId} className="text-xs leading-relaxed text-text-muted">
          {description}
        </p>
      ) : null}
      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectPrimitive.Trigger
          id={triggerId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            "inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[var(--radius-control)] border bg-bg-raised px-3 text-left text-sm text-text transition-colors duration-[var(--duration-control)]",
            error ? "border-danger" : "border-border hover:border-text-muted",
            "data-[placeholder]:text-text-faint disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon asChild>
            <ChevronDown className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            className="z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[var(--radius-overlay)] border border-border bg-bg-raised shadow-[var(--shadow-overlay)]"
          >
            <SelectPrimitive.Viewport className="p-1">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={cn(
                    "relative flex min-h-[40px] cursor-pointer select-none items-center justify-between gap-2 rounded-[var(--radius-control)] px-3 py-2 text-sm text-text outline-none",
                    "data-[highlighted]:bg-bg-sunken data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
                    "data-[state=checked]:font-medium data-[state=checked]:text-action",
                  )}
                >
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator>
                    <Check className="h-4 w-4 text-action" aria-hidden="true" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
