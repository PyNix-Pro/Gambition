"use client";

import { useEffect, useState } from "react";
import { cubicBezier } from "animejs";

export const MOTION_DURATIONS = {
  instant: 0,
  control: 150,
  moveFeedback: 160,
  entrance: 220,
  panel: 250,
} as const;

export const MOTION_EASE = {
  enter: cubicBezier(0.2, 0, 0, 1),
  exit: "outQuad",
} as const;

export function prefersReducedMotion(explicitOverride?: boolean): boolean {
  if (explicitOverride === true) return true;
  if (explicitOverride === false) {
    if (typeof window === "undefined") return false;
    return (
      document.documentElement.dataset.reducedMotion === "true" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }
  if (typeof window === "undefined") return true;
  return (
    document.documentElement.dataset.reducedMotion === "true" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function useReducedMotion(explicitOverride?: boolean): boolean {
  const [reduced, setReduced] = useState<boolean>(() => (explicitOverride === true ? true : false));

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compute = () =>
      Boolean(explicitOverride) ||
      document.documentElement.dataset.reducedMotion === "true" ||
      media.matches;

    setReduced(compute());

    const handleMediaChange = () => setReduced(compute());
    media.addEventListener("change", handleMediaChange);

    const observer = new MutationObserver(() => setReduced(compute()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-reduced-motion"],
    });

    return () => {
      media.removeEventListener("change", handleMediaChange);
      observer.disconnect();
    };
  }, [explicitOverride]);

  return reduced;
}
