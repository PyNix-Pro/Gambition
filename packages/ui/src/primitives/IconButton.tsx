"use client";

import { forwardRef, useRef, type ButtonHTMLAttributes, type MouseEvent } from "react";
import { animateButtonPress } from "../motion/animations";
import { cn } from "../utils/cn";

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
  "aria-label": string;
  reducedMotion?: boolean;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { className, onClick, disabled, reducedMotion, type = "button", children, ...props },
  forwardedRef,
) {
  const localRef = useRef<HTMLButtonElement | null>(null);

  const setRef = (node: HTMLButtonElement | null) => {
    localRef.current = node;
    if (typeof forwardedRef === "function") {
      forwardedRef(node);
    } else if (forwardedRef) {
      forwardedRef.current = node;
    }
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      animateButtonPress(localRef.current, { reducedMotion });
    }
    onClick?.(event);
  };

  return (
    <button
      ref={setRef}
      type={type}
      disabled={disabled}
      onClick={handleClick}
      className={cn(
        "inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border bg-bg-raised text-text transition-colors duration-[var(--duration-control)]",
        "hover:border-text-muted hover:bg-bg disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});
