import { animate, createTimeline, stagger, type JSAnimation, type Timeline } from "animejs";
import { MOTION_DURATIONS, MOTION_EASE, prefersReducedMotion } from "./preferences";

export type MotionOptions = {
  reducedMotion?: boolean;
};

export type ActiveMotion = JSAnimation | Timeline | null;

export function stopMotion(motion: ActiveMotion): void {
  if (!motion) return;
  motion.pause();
  motion.revert();
}

export function animateNavIndicator(
  element: HTMLElement | null,
  axis: "x" | "y",
  offsetPx: number,
  options: MotionOptions = {},
): ActiveMotion {
  if (!element) return null;
  if (prefersReducedMotion(options.reducedMotion)) {
    element.style.transform =
      axis === "y" ? `translateY(${offsetPx}px)` : `translateX(${offsetPx}px)`;
    return null;
  }

  return animate(element, {
    [axis === "y" ? "translateY" : "translateX"]: offsetPx,
    duration: MOTION_DURATIONS.control,
    ease: MOTION_EASE.enter,
  });
}

export function animatePageEntrance(
  container: HTMLElement | null,
  options: MotionOptions & { childSelector?: string } = {},
): ActiveMotion {
  if (!container) return null;
  const selector = options.childSelector ?? "[data-motion-item]";
  const items = Array.from(container.querySelectorAll<HTMLElement>(selector));
  const targets = items.length > 0 ? items : [container];

  if (prefersReducedMotion(options.reducedMotion)) {
    for (const el of targets) {
      el.style.opacity = "1";
      el.style.transform = "none";
    }
    return null;
  }

  const timeline = createTimeline({
    defaults: {
      duration: MOTION_DURATIONS.entrance,
      ease: MOTION_EASE.enter,
    },
  });

  timeline.add(targets, {
    opacity: [0, 1],
    translateY: [6, 0],
    delay: stagger(32),
    onComplete: () => {
      for (const el of targets) {
        el.style.transform = "none";
      }
    },
  });

  return timeline;
}

export function animateButtonPress(
  element: HTMLElement | null,
  options: MotionOptions = {},
): ActiveMotion {
  if (!element || prefersReducedMotion(options.reducedMotion)) return null;

  return animate(element, {
    scale: [0.985, 1],
    duration: MOTION_DURATIONS.control,
    ease: MOTION_EASE.enter,
  });
}

export function animateSelectionPulse(
  element: HTMLElement | null,
  options: MotionOptions = {},
): ActiveMotion {
  if (!element || prefersReducedMotion(options.reducedMotion)) return null;

  return animate(element, {
    opacity: [0.55, 1],
    translateX: [-2, 0],
    duration: MOTION_DURATIONS.moveFeedback,
    ease: MOTION_EASE.enter,
  });
}

export function animateOverlayEnter(
  element: HTMLElement | null,
  options: MotionOptions = {},
): ActiveMotion {
  if (!element) return null;
  if (prefersReducedMotion(options.reducedMotion)) {
    element.style.opacity = "1";
    element.style.transform = "none";
    return null;
  }

  return animate(element, {
    opacity: [0, 1],
    translateY: [6, 0],
    duration: MOTION_DURATIONS.control,
    ease: MOTION_EASE.enter,
    onComplete: () => {
      element.style.transform = "none";
    },
  });
}

export function animateInvalidShake(
  element: HTMLElement | null,
  options: MotionOptions = {},
): ActiveMotion {
  if (!element || prefersReducedMotion(options.reducedMotion)) return null;

  return animate(element, {
    translateX: [0, -3, 3, -2, 2, 0],
    duration: MOTION_DURATIONS.control,
    ease: MOTION_EASE.exit,
  });
}
