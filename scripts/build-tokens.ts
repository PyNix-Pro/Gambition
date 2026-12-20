import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const OUTPUT_PATH = resolve(ROOT, "packages/ui/src/tokens.css");

const BRAND_PALETTE = {
  forest: "#12382F",
  paper: "#F3F0E7",
  ink: "#191C1A",
  copper: "#A56D4E",
} as const;

type ThemeTokens = {
  paper: string;
  "paper-raised": string;
  "paper-sunken": string;
  ink: string;
  "ink-muted": string;
  "ink-faint": string;
  rule: string;
  forest: string;
  "forest-deep": string;
  copper: string;
  "copper-text": string;
  sage: string;
  oxblood: string;
  gold: string;
  "action-fg": string;
  "danger-fg": string;
};

const LIGHT_TOKENS: ThemeTokens = {
  paper: "#F7F2E7",
  "paper-raised": "#FBF8F0",
  "paper-sunken": "#EFE7D8",
  ink: "#211E19",
  "ink-muted": "#5E574C",
  "ink-faint": "#8A8173",
  rule: "#D8CEBC",
  forest: "#1F3A2D",
  "forest-deep": "#15291F",
  copper: "#B26A3F",
  "copper-text": "#8A4A2A",
  sage: "#A9B7A5",
  oxblood: "#7A2E2A",
  gold: "#C69A4B",
  "action-fg": "#FBF8F0",
  "danger-fg": "#FBF8F0",
};

const DARK_TOKENS: ThemeTokens = {
  paper: "#1B1916",
  "paper-raised": "#24211C",
  "paper-sunken": "#151310",
  ink: "#F1EBDD",
  "ink-muted": "#B9B0A1",
  "ink-faint": "#8C8375",
  rule: "#3A352D",
  forest: "#6E9A7E",
  "forest-deep": "#8FB39A",
  copper: "#D08A5A",
  "copper-text": "#E0A47A",
  sage: "#7F927F",
  oxblood: "#D1756D",
  gold: "#D8B36A",
  "action-fg": "#151310",
  "danger-fg": "#151310",
};

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b];
}

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function hexToOklch(hex: string): string {
  const [sr, sg, sb] = parseHex(hex);
  const r = srgbToLinear(sr);
  const g = srgbToLinear(sg);
  const b = srgbToLinear(sb);

  // Björn Ottosson sRGB -> OKLab matrix
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const okB = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.hypot(a, okB);
  let H = (Math.atan2(okB, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return `oklch(${(L * 100).toFixed(2)}% ${C.toFixed(4)} ${H.toFixed(2)})`;
}

function relativeLuminance(hex: string): number {
  const [sr, sg, sb] = parseHex(hex);
  return 0.2126 * srgbToLinear(sr) + 0.7152 * srgbToLinear(sg) + 0.0722 * srgbToLinear(sb);
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

type ContrastCheck = {
  theme: "light" | "dark";
  pair: string;
  fg: string;
  bg: string;
  minRatio: number;
};

const CONTRAST_CHECKS: ContrastCheck[] = [
  {
    theme: "light",
    pair: "ink / paper",
    fg: LIGHT_TOKENS.ink,
    bg: LIGHT_TOKENS.paper,
    minRatio: 4.5,
  },
  {
    theme: "light",
    pair: "ink / paper-raised",
    fg: LIGHT_TOKENS.ink,
    bg: LIGHT_TOKENS["paper-raised"],
    minRatio: 4.5,
  },
  {
    theme: "light",
    pair: "ink / paper-sunken",
    fg: LIGHT_TOKENS.ink,
    bg: LIGHT_TOKENS["paper-sunken"],
    minRatio: 4.5,
  },
  {
    theme: "light",
    pair: "ink-muted / paper",
    fg: LIGHT_TOKENS["ink-muted"],
    bg: LIGHT_TOKENS.paper,
    minRatio: 4.5,
  },
  {
    theme: "light",
    pair: "forest / paper",
    fg: LIGHT_TOKENS.forest,
    bg: LIGHT_TOKENS.paper,
    minRatio: 4.5,
  },
  {
    theme: "light",
    pair: "action-fg / forest",
    fg: LIGHT_TOKENS["action-fg"],
    bg: LIGHT_TOKENS.forest,
    minRatio: 4.5,
  },
  {
    theme: "light",
    pair: "copper-text / paper",
    fg: LIGHT_TOKENS["copper-text"],
    bg: LIGHT_TOKENS.paper,
    minRatio: 4.5,
  },
  {
    theme: "light",
    pair: "oxblood / paper",
    fg: LIGHT_TOKENS.oxblood,
    bg: LIGHT_TOKENS.paper,
    minRatio: 4.5,
  },
  {
    theme: "light",
    pair: "copper (focus) / paper",
    fg: LIGHT_TOKENS.copper,
    bg: LIGHT_TOKENS.paper,
    minRatio: 3.0,
  },
  { theme: "dark", pair: "ink / paper", fg: DARK_TOKENS.ink, bg: DARK_TOKENS.paper, minRatio: 4.5 },
  {
    theme: "dark",
    pair: "ink / paper-raised",
    fg: DARK_TOKENS.ink,
    bg: DARK_TOKENS["paper-raised"],
    minRatio: 4.5,
  },
  {
    theme: "dark",
    pair: "ink / paper-sunken",
    fg: DARK_TOKENS.ink,
    bg: DARK_TOKENS["paper-sunken"],
    minRatio: 4.5,
  },
  {
    theme: "dark",
    pair: "ink-muted / paper",
    fg: DARK_TOKENS["ink-muted"],
    bg: DARK_TOKENS.paper,
    minRatio: 4.5,
  },
  {
    theme: "dark",
    pair: "forest / paper",
    fg: DARK_TOKENS.forest,
    bg: DARK_TOKENS.paper,
    minRatio: 4.5,
  },
  {
    theme: "dark",
    pair: "action-fg / forest",
    fg: DARK_TOKENS["action-fg"],
    bg: DARK_TOKENS.forest,
    minRatio: 4.5,
  },
  {
    theme: "dark",
    pair: "copper-text / paper",
    fg: DARK_TOKENS["copper-text"],
    bg: DARK_TOKENS.paper,
    minRatio: 4.5,
  },
  {
    theme: "dark",
    pair: "oxblood / paper",
    fg: DARK_TOKENS.oxblood,
    bg: DARK_TOKENS.paper,
    minRatio: 4.5,
  },
  {
    theme: "dark",
    pair: "oxblood / paper-raised",
    fg: DARK_TOKENS.oxblood,
    bg: DARK_TOKENS["paper-raised"],
    minRatio: 4.5,
  },
  {
    theme: "dark",
    pair: "copper (focus) / paper",
    fg: DARK_TOKENS.copper,
    bg: DARK_TOKENS.paper,
    minRatio: 3.0,
  },
];

let failed = false;
console.log("Gambition WCAG 2.2 AA Contrast Audit:");
for (const check of CONTRAST_CHECKS) {
  const ratio = contrastRatio(check.fg, check.bg);
  const pass = ratio >= check.minRatio;
  if (!pass) failed = true;
  console.log(
    `  [${pass ? "PASS" : "FAIL"}] ${check.theme.padEnd(5)} ${check.pair.padEnd(24)} ${ratio.toFixed(2)}:1 (min ${check.minRatio}:1)`,
  );
}

if (failed) {
  console.error("\nOne or more contrast checks failed.");
  process.exit(1);
}

function renderPaletteBlock(tokens: ThemeTokens): string {
  return (Object.entries(tokens) as Array<[keyof ThemeTokens, string]>)
    .map(([key, hex]) => `  --${key}: ${hexToOklch(hex)}; /* ${hex} */`)
    .join("\n");
}

function renderBrandBlock(): string {
  return (Object.entries(BRAND_PALETTE) as Array<[keyof typeof BRAND_PALETTE, string]>)
    .map(([key, hex]) => `  --brand-${key}: ${hexToOklch(hex)}; /* ${hex} */`)
    .join("\n");
}

const css = `/* Generated by scripts/build-tokens.ts — do not edit by hand. */

:root {
  /* Fixed brand identity palette (not for body-size UI text) */
${renderBrandBlock()}

  /* Architectural hybrid geometry */
  --radius-structural: 0px;
  --radius-control: 2px;
  --radius-overlay: 4px;

  /* 4px base spacing scale */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;
  --space-24: 96px;

  /* Editorial motion tokens */
  --duration-control: 150ms;
  --duration-panel: 250ms;
  --ease-enter: cubic-bezier(0.2, 0, 0, 1);
  --ease-exit: ease-out;

  /* Elevation (restrained: flat by default, subtle shadow only on overlays) */
  --shadow-overlay: 0 8px 24px oklch(15% 0.01 70 / 0.14);

  /* Accessible Light UI Tokens (OKLCH) */
${renderPaletteBlock(LIGHT_TOKENS)}

  /* Semantic tokens */
  --bg: var(--paper);
  --bg-raised: var(--paper-raised);
  --bg-sunken: var(--paper-sunken);
  --text: var(--ink);
  --text-muted: var(--ink-muted);
  --text-faint: var(--ink-faint);
  --border: var(--rule);
  --action: var(--forest);
  --action-hover: var(--forest-deep);
  --accent: var(--copper);
  --accent-text: var(--copper-text);
  --danger: var(--oxblood);
  --focus: var(--copper);
  --star: var(--gold);

  color-scheme: light;
}

[data-theme="dark"] {
  /* Accessible Dark UI Tokens (OKLCH) */
${renderPaletteBlock(DARK_TOKENS)}

  --shadow-overlay: 0 10px 28px oklch(5% 0.01 70 / 0.45);
  color-scheme: dark;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-control: 0ms;
    --duration-panel: 0ms;
  }
}

[data-reduced-motion="true"] {
  --duration-control: 0ms;
  --duration-panel: 0ms;
}

@theme inline {
  --color-bg: var(--bg);
  --color-bg-raised: var(--bg-raised);
  --color-bg-sunken: var(--bg-sunken);
  --color-text: var(--text);
  --color-text-muted: var(--text-muted);
  --color-text-faint: var(--text-faint);
  --color-border: var(--border);
  --color-action: var(--action);
  --color-action-hover: var(--action-hover);
  --color-action-fg: var(--action-fg);
  --color-accent: var(--accent);
  --color-accent-text: var(--accent-text);
  --color-sage: var(--sage);
  --color-danger: var(--danger);
  --color-danger-fg: var(--danger-fg);
  --color-focus: var(--focus);
  --color-star: var(--star);
  --color-brand-forest: var(--brand-forest);
  --color-brand-paper: var(--brand-paper);
  --color-brand-ink: var(--brand-ink);
  --color-brand-copper: var(--brand-copper);

  --radius-structural: var(--radius-structural);
  --radius-control: var(--radius-control);
  --radius-overlay: var(--radius-overlay);

  --font-display: var(--font-fraunces), Georgia, serif;
  --font-sans: var(--font-ibm-plex-sans), system-ui, sans-serif;
  --font-mono: var(--font-ibm-plex-mono), ui-monospace, monospace;
}

/* Base editorial rules & focus treatment */
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  background-color: var(--bg);
  color: var(--text);
  font-family: var(--font-ibm-plex-sans), system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}

.font-display {
  font-family: var(--font-fraunces), Georgia, serif;
}

.font-mono-tabular {
  font-family: var(--font-ibm-plex-mono), ui-monospace, monospace;
  font-variant-numeric: tabular-nums;
}

.paper-grain {
  background-image: radial-gradient(oklch(25% 0.01 70 / 0.03) 1px, transparent 0);
  background-size: 16px 16px;
}

@media print {
  .paper-grain {
    background-image: none;
  }
}

[data-high-contrast="true"] .paper-grain {
  background-image: none;
}
`;

mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, css, "utf8");
console.log(`\nWrote OKLCH tokens to ${OUTPUT_PATH}`);
