import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { MOTION_DURATIONS, prefersReducedMotion, stopMotion } from "../src/motion";
import { cn } from "../src/utils/cn";

describe("@gambition/ui design foundation", () => {
  const tokensCss = readFileSync(resolve(import.meta.dirname, "../src/tokens.css"), "utf8");

  it("merges truthy class names cleanly", () => {
    expect(cn("a", false, null, undefined, "b", "c")).toBe("a b c");
  });

  it("defines the fixed brand palette separately from semantic tokens", () => {
    expect(tokensCss).toContain("--brand-forest:");
    expect(tokensCss).toContain("--brand-paper:");
    expect(tokensCss).toContain("--brand-ink:");
    expect(tokensCss).toContain("--brand-copper:");
    expect(tokensCss).toContain("oklch(");
  });

  it("defines light and dark semantic theme blocks", () => {
    expect(tokensCss).toContain(":root {");
    expect(tokensCss).toContain('[data-theme="dark"]');
    expect(tokensCss).toContain("--action: var(--forest);");
    expect(tokensCss).toContain("--bg: var(--paper);");
    expect(tokensCss).toContain("--focus: var(--copper);");
  });

  it("enforces the architectural hybrid geometry tokens", () => {
    expect(tokensCss).toContain("--radius-structural: 0px;");
    expect(tokensCss).toContain("--radius-control: 2px;");
    expect(tokensCss).toContain("--radius-overlay: 4px;");
  });

  it("includes OS and in-app reduced-motion overrides", () => {
    expect(tokensCss).toContain("@media (prefers-reduced-motion: reduce)");
    expect(tokensCss).toContain('[data-reduced-motion="true"]');
    expect(MOTION_DURATIONS.control).toBe(150);
    expect(MOTION_DURATIONS.panel).toBe(250);
    expect(prefersReducedMotion(true)).toBe(true);
    expect(() => stopMotion(null)).not.toThrow();
  });
});
