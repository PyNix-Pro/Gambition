"use client";

import { Copy, Eye, FlipVertical2, Moon, Play, RotateCcw, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  animateInvalidShake,
  animateNavIndicator,
  animatePageEntrance,
  animateSelectionPulse,
  Button,
  Caption,
  Dialog,
  EmptyState,
  IconButton,
  Input,
  Kbd,
  Marginalia,
  MoveTable,
  PageHeader,
  Plate,
  Rule,
  Select,
  stopMotion,
  Tabs,
  Toast,
  Tooltip,
  type MovePair,
  type MoveSelection,
  type ToastTone,
} from "@gambition/ui";

const BRAND_SWATCHES = [
  {
    name: "Forest",
    hex: "#12382F",
    token: "var(--brand-forest)",
    use: "Primary brand mark, deep ground",
  },
  {
    name: "Paper",
    hex: "#F3F0E7",
    token: "var(--brand-paper)",
    use: "Warm page ground, print stock",
  },
  { name: "Ink", hex: "#191C1A", token: "var(--brand-ink)", use: "Wordmark, body ink, linework" },
  {
    name: "Copper",
    hex: "#A56D4E",
    token: "var(--brand-copper)",
    use: "Accent, rules, highlights",
  },
] as const;

const SEMANTIC_SWATCHES = [
  { name: "--bg", label: "Paper", value: "bg-bg" },
  { name: "--bg-raised", label: "Paper raised", value: "bg-bg-raised" },
  { name: "--bg-sunken", label: "Paper sunken", value: "bg-bg-sunken" },
  { name: "--text", label: "Ink", value: "bg-text" },
  { name: "--text-muted", label: "Ink muted", value: "bg-text-muted" },
  { name: "--border", label: "Rule", value: "bg-border" },
  { name: "--action", label: "Forest", value: "bg-action" },
  { name: "--action-hover", label: "Forest deep", value: "bg-action-hover" },
  { name: "--accent", label: "Copper", value: "bg-accent" },
  { name: "--accent-text", label: "Copper text", value: "bg-accent-text" },
  { name: "--danger", label: "Oxblood", value: "bg-danger" },
  { name: "--star", label: "Gold", value: "bg-star" },
] as const;

const SPACING_STEPS = [
  { token: "4px", widthClass: "w-1" },
  { token: "8px", widthClass: "w-2" },
  { token: "12px", widthClass: "w-3" },
  { token: "16px", widthClass: "w-4" },
  { token: "24px", widthClass: "w-6" },
  { token: "32px", widthClass: "w-8" },
  { token: "48px", widthClass: "w-12" },
  { token: "64px", widthClass: "w-16" },
  { token: "96px", widthClass: "w-24" },
] as const;

const SAMPLE_MOVES: MovePair[] = [
  { moveNumber: 1, white: "e4", black: "e5" },
  { moveNumber: 2, white: "Nf3", black: "Nc6" },
  { moveNumber: 3, white: "Bc4", black: "Bc5" },
  { moveNumber: 4, white: "c3", black: "Nf6" },
  { moveNumber: 5, white: "d3", black: "d6" },
];

const DEMO_SPINE_ITEMS = ["01 Identity", "02 Type", "03 Controls", "04 Motion"] as const;

export function ShowcaseClient() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [toastState, setToastState] = useState<{
    open: boolean;
    tone: ToastTone;
    title: string;
    description: string;
  }>({ open: false, tone: "info", title: "", description: "" });
  const [selectedMove, setSelectedMove] = useState<MoveSelection>({
    moveNumber: 3,
    side: "white",
  });
  const [boardPreset, setBoardPreset] = useState("ivory-forest");
  const [fenInput, setFenInput] = useState(
    "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R b KQkq - 0 5",
  );
  const [fenError, setFenError] = useState<string | undefined>(undefined);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [activeSpineIndex, setActiveSpineIndex] = useState(0);

  const pageRef = useRef<HTMLDivElement | null>(null);
  const spineIndicatorRef = useRef<HTMLDivElement | null>(null);
  const shakeBoxRef = useRef<HTMLDivElement | null>(null);
  const pulseBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (reducedMotion) {
      document.documentElement.dataset.reducedMotion = "true";
    } else {
      delete document.documentElement.dataset.reducedMotion;
    }
  }, [reducedMotion]);

  useEffect(() => {
    const motion = animatePageEntrance(pageRef.current, { reducedMotion });
    return () => stopMotion(motion);
  }, [reducedMotion]);

  useEffect(() => {
    const motion = animateNavIndicator(spineIndicatorRef.current, "y", activeSpineIndex * 44, {
      reducedMotion,
    });
    return () => stopMotion(motion);
  }, [activeSpineIndex, reducedMotion]);

  const triggerToast = (tone: ToastTone) => {
    if (tone === "error") {
      setToastState({
        open: true,
        tone,
        title: "Invalid position string",
        description: "Errors do not auto-dismiss so you can read and correct them.",
      });
    } else if (tone === "success") {
      setToastState({
        open: true,
        tone,
        title: "Saved locally",
        description: "Preferences are stored on this device.",
      });
    } else {
      setToastState({
        open: true,
        tone,
        title: "Reduced motion respected",
        description: "Anime.js collapses durations to 0ms when enabled.",
      });
    }
  };

  const replayEntrance = () => {
    animatePageEntrance(pageRef.current, { reducedMotion });
  };

  const runShakeDemo = () => {
    animateInvalidShake(shakeBoxRef.current, { reducedMotion });
  };

  const runPulseDemo = () => {
    animateSelectionPulse(pulseBoxRef.current, { reducedMotion });
  };

  const toggleLoadingDemo = () => {
    setLoadingDemo(true);
    window.setTimeout(() => setLoadingDemo(false), 1200);
  };

  return (
    <div className="min-h-screen bg-bg text-text">
      {/* Internal masthead bar (not product navigation) */}
      <header className="sticky top-0 z-30 border-b border-border bg-bg-raised">
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between gap-4 px-6 md:px-12 lg:px-16">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-lg font-medium tracking-[-0.02em] text-text">
              Gambition
            </span>
            <span className="font-mono-tabular whitespace-nowrap text-[11px] tracking-[0.08em] text-text-muted uppercase">
              <span className="hidden sm:inline">Internal </span>Design System
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              reducedMotion={reducedMotion}
              onClick={() => setReducedMotion((prev) => !prev)}
              aria-pressed={reducedMotion}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">
                {reducedMotion ? "Motion: Reduced" : "Motion: On"}
              </span>
            </Button>
            <IconButton
              aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
              reducedMotion={reducedMotion}
              onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4" aria-hidden="true" />
              )}
            </IconButton>
          </div>
        </div>
      </header>

      <main ref={pageRef} className="mx-auto max-w-[1440px] px-6 py-10 md:px-12 md:py-12 lg:px-16">
        <PageHeader
          folio="SPECIMEN 01 / DESIGN SYSTEM"
          title="Editorial Chess-Study Foundation"
          deck="A working specimen of Gambition's brand identity, semantic OKLCH tokens, architectural hybrid geometry, and restrained motion."
          meta={`Theme: ${theme} · Reduced motion: ${reducedMotion ? "on" : "off"}`}
        />

        {/* 1. Brand palette & Semantic UI tokens */}
        <section className="mt-12 space-y-8" data-motion-item="">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1 space-y-8">
              <div>
                <h2 className="font-display text-2xl font-normal tracking-[-0.02em] text-text">
                  01. Fixed Brand Palette
                </h2>
                <p className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-text-muted">
                  These four colours anchor identity marks and large non-text surfaces. They are
                  intentionally separated from the accessible UI token table below.
                </p>
                <div className="mt-4 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
                  {BRAND_SWATCHES.map((swatch) => (
                    <div key={swatch.name} className="bg-bg-raised">
                      <div
                        className="h-20 w-full border-b border-border"
                        style={{ backgroundColor: swatch.token }}
                      />
                      <div className="p-4">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-base text-text">{swatch.name}</span>
                          <span className="font-mono-tabular text-xs text-text-muted">
                            {swatch.hex}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-text-muted">{swatch.use}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display text-xl font-normal tracking-[-0.02em] text-text">
                  Semantic OKLCH UI Tokens ({theme === "light" ? "Light" : "Dark"})
                </h3>
                <div className="mt-4 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3 lg:grid-cols-4">
                  {SEMANTIC_SWATCHES.map((swatch) => (
                    <div key={swatch.name} className="flex flex-col bg-bg-raised p-3">
                      <div className={`h-10 w-full border border-border ${swatch.value}`} />
                      <p className="font-mono-tabular mt-2 text-xs font-medium text-text">
                        {swatch.name}
                      </p>
                      <p className="text-xs text-text-muted">{swatch.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Marginalia label="Contrast Gate">
              <p>
                Every body text, link, and control pairing is verified against WCAG 2.2 AA by{" "}
                <span className="font-mono-tabular text-text">scripts/build-tokens.ts</span>.
              </p>
              <p>
                Copper is reserved for focus rings, active rules, and accents. Body links use
                forest; small copper text uses{" "}
                <span className="font-mono-tabular">copper-text</span>.
              </p>
            </Marginalia>
          </div>
        </section>

        <Rule className="my-12" />

        {/* 2. Typography & Spacing */}
        <section className="space-y-8" data-motion-item="">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1 space-y-8">
              <div>
                <h2 className="font-display text-2xl font-normal tracking-[-0.02em] text-text">
                  02. Typography &amp; Scale
                </h2>
                <div className="mt-5 space-y-6 border-t border-border pt-6">
                  <div>
                    <p className="font-mono-tabular text-[11px] tracking-[0.08em] text-text-muted uppercase">
                      Display — Fraunces (Variable, SIL OFL 1.1)
                    </p>
                    <p className="font-display mt-2 text-4xl font-normal leading-[1.08] tracking-[-0.02em] text-text md:text-5xl">
                      The bishop pair in an open position.
                    </p>
                    <p className="font-display mt-2 text-xl italic text-text-muted">
                      Italian Game — Giuoco Pianissimo, C50
                    </p>
                  </div>
                  <Rule />
                  <div>
                    <p className="font-mono-tabular text-[11px] tracking-[0.08em] text-text-muted uppercase">
                      UI &amp; Body — IBM Plex Sans (SIL OFL 1.1)
                    </p>
                    <p className="mt-2 max-w-[65ch] text-base leading-[1.6] text-text">
                      Gambition reads like a printed study journal. Prose is kept between 60 and 68
                      characters per line, separated by hairline rules and whitespace rather than
                      decorative shadows or card grids.
                    </p>
                  </div>
                  <Rule />
                  <div>
                    <p className="font-mono-tabular text-[11px] tracking-[0.08em] text-text-muted uppercase">
                      Notation &amp; Metadata — IBM Plex Mono (Tabular Figures, SIL OFL 1.1)
                    </p>
                    <p className="font-mono-tabular mt-2 text-sm text-text">
                      1. e4 e5 &nbsp; 2. Nf3 Nc6 &nbsp; 3. Bc4 Bc5 &nbsp; 4. c3 Nf6 &nbsp; 5. d3 d6
                    </p>
                    <p className="font-mono-tabular mt-1 text-xs break-all text-text-muted">
                      r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R b KQkq - 0 5
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-display text-xl font-normal tracking-[-0.02em] text-text">
                  4 px Base Spacing Scale
                </h3>
                <div className="mt-4 divide-y divide-border border border-border bg-bg-raised">
                  {SPACING_STEPS.map((step) => (
                    <div key={step.token} className="flex items-center gap-4 px-4 py-2.5">
                      <span className="font-mono-tabular w-12 text-xs text-text-muted">
                        {step.token}
                      </span>
                      <div className={`h-3 bg-action ${step.widthClass}`} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Marginalia label="Type Rules">
              <p>Display weights stay between 400 and 600. SAN is never italicised.</p>
              <p>All three families are self-hosted WOFF2 Latin subsets with OFL licences.</p>
            </Marginalia>
          </div>
        </section>

        <Rule className="my-12" />

        {/* 3. Architectural Hybrid Geometry */}
        <section className="space-y-6" data-motion-item="">
          <h2 className="font-display text-2xl font-normal tracking-[-0.02em] text-text">
            03. Architectural Hybrid Geometry
          </h2>
          <p className="max-w-[65ch] text-sm leading-relaxed text-text-muted">
            Three deliberate corner tokens establish visual hierarchy without falling back to a
            uniform rounded-card system.
          </p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-[var(--radius-structural)] border border-border bg-bg-raised p-6">
              <p className="font-mono-tabular text-xs text-accent-text uppercase">
                --radius-structural: 0px
              </p>
              <p className="font-display mt-2 text-xl text-text">Structural</p>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Chessboard frames, editorial plates, hairline rules, Spine rail, and move tables.
              </p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-border bg-bg-raised p-6">
              <p className="font-mono-tabular text-xs text-accent-text uppercase">
                --radius-control: 2px
              </p>
              <p className="font-display mt-2 text-xl text-text">Controls</p>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Buttons, inputs, selects, keyboard hints, and compact inline tags.
              </p>
            </div>
            <div className="rounded-[var(--radius-overlay)] border border-border bg-bg-raised p-6 shadow-[var(--shadow-overlay)]">
              <p className="font-mono-tabular text-xs text-accent-text uppercase">
                --radius-overlay: 4px
              </p>
              <p className="font-display mt-2 text-xl text-text">Overlays</p>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Dialogs, tooltips, select popovers, and floating toast notifications.
              </p>
            </div>
          </div>
        </section>

        <Rule className="my-12" />

        {/* 4. Interactive Controls & Primitives */}
        <section className="space-y-8" data-motion-item="">
          <h2 className="font-display text-2xl font-normal tracking-[-0.02em] text-text">
            04. Controls, Inputs &amp; Overlays
          </h2>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
            <div className="min-w-0 flex-1 space-y-8">
              {/* Buttons */}
              <div className="space-y-3 border-t border-border pt-5">
                <p className="font-mono-tabular text-xs text-text-muted uppercase">
                  Buttons &amp; IconButton (44 px minimum target)
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" reducedMotion={reducedMotion}>
                    Primary action
                  </Button>
                  <Button variant="secondary" reducedMotion={reducedMotion}>
                    Secondary
                  </Button>
                  <Button variant="quiet" reducedMotion={reducedMotion}>
                    Quiet action
                  </Button>
                  <Button variant="destructive" reducedMotion={reducedMotion}>
                    Delete local data
                  </Button>
                  <Button
                    variant="primary"
                    loading={loadingDemo}
                    reducedMotion={reducedMotion}
                    onClick={toggleLoadingDemo}
                  >
                    Test loading
                  </Button>
                  <Button variant="secondary" disabled>
                    Disabled
                  </Button>
                  <Tooltip content="Flip board orientation">
                    <IconButton aria-label="Flip board orientation" reducedMotion={reducedMotion}>
                      <FlipVertical2 className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content="Copy notation">
                    <IconButton aria-label="Copy notation" reducedMotion={reducedMotion}>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    </IconButton>
                  </Tooltip>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-text-muted">
                  <span>Keyboard hints:</span>
                  <Kbd>Enter</Kbd>
                  <Kbd>Esc</Kbd>
                  <Kbd>←</Kbd>
                  <Kbd>→</Kbd>
                </div>
              </div>

              {/* Inputs & Select */}
              <div className="grid grid-cols-1 gap-6 border-t border-border pt-5 md:grid-cols-2">
                <Input
                  label="Position FEN"
                  mono
                  reducedMotion={reducedMotion}
                  description="Inline error validation triggers a subtle shake."
                  value={fenInput}
                  error={fenError}
                  onChange={(e) => {
                    setFenInput(e.target.value);
                    if (fenError) setFenError(undefined);
                  }}
                />
                <Select
                  label="Board preset (v0.1 fixed set)"
                  description="Presentation preference only."
                  value={boardPreset}
                  onValueChange={setBoardPreset}
                  options={[
                    { value: "ivory-forest", label: "Ivory & Forest (Default)" },
                    { value: "paper-ink", label: "Paper & Ink" },
                    { value: "tournament-green", label: "Tournament Green" },
                    { value: "slate-copper", label: "Slate & Copper" },
                    { value: "high-contrast", label: "High Contrast" },
                  ]}
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  reducedMotion={reducedMotion}
                  onClick={() =>
                    setFenError("Side not to move cannot be in check. Check your FEN string.")
                  }
                >
                  Trigger inline error
                </Button>
                <Button
                  variant="quiet"
                  reducedMotion={reducedMotion}
                  onClick={() => setFenError(undefined)}
                >
                  Clear error
                </Button>
              </div>

              {/* Dialog, Tabs, Toast */}
              <div className="space-y-4 border-t border-border pt-5">
                <Tabs
                  ariaLabel="Overlay demonstrations"
                  items={[
                    {
                      value: "overlays",
                      label: "Dialogs & Toasts",
                      content: (
                        <div className="flex flex-wrap items-center gap-3">
                          <Dialog
                            open={dialogOpen}
                            onOpenChange={setDialogOpen}
                            folio="DIALOG / RADIX"
                            title="Export local preferences"
                            description="Focus is trapped inside this overlay, Escape closes it, and focus returns to the trigger."
                            reducedMotion={reducedMotion}
                            trigger={
                              <Button variant="primary" reducedMotion={reducedMotion}>
                                Open dialog
                              </Button>
                            }
                            footer={
                              <>
                                <Button
                                  variant="quiet"
                                  reducedMotion={reducedMotion}
                                  onClick={() => setDialogOpen(false)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  variant="primary"
                                  reducedMotion={reducedMotion}
                                  onClick={() => {
                                    setDialogOpen(false);
                                    triggerToast("success");
                                  }}
                                >
                                  Confirm
                                </Button>
                              </>
                            }
                          >
                            <p className="leading-relaxed text-text-muted">
                              All local records remain on your device. This overlay demonstrates the
                              4 px corner token and hairline divider hierarchy.
                            </p>
                          </Dialog>
                          <Button
                            variant="secondary"
                            reducedMotion={reducedMotion}
                            onClick={() => triggerToast("info")}
                          >
                            Info toast
                          </Button>
                          <Button
                            variant="secondary"
                            reducedMotion={reducedMotion}
                            onClick={() => triggerToast("success")}
                          >
                            Success toast
                          </Button>
                          <Button
                            variant="destructive"
                            reducedMotion={reducedMotion}
                            onClick={() => triggerToast("error")}
                          >
                            Error toast
                          </Button>
                        </div>
                      ),
                    },
                    {
                      value: "empty",
                      label: "Empty State",
                      content: (
                        <EmptyState
                          folio="EMPTY / NO DATA"
                          title="No saved positions yet"
                          description="Positions saved on this device will appear here once Position Studio is implemented in Milestone 2."
                          action={
                            <Button
                              variant="secondary"
                              reducedMotion={reducedMotion}
                              onClick={() => triggerToast("info")}
                            >
                              Acknowledge
                            </Button>
                          }
                        />
                      ),
                    },
                  ]}
                />
              </div>
            </div>

            <Marginalia label="Interaction Notes">
              <p>
                Dialogs, selects, tabs, and tooltips are backed by Radix UI primitives for focus
                management, keyboard navigation, and screen-reader semantics.
              </p>
              <p>Destructive actions use oxblood text rather than solid red fills.</p>
            </Marginalia>
          </div>
        </section>

        <Rule className="my-12" />

        {/* 5. Editorial Components & Presentational MoveTable */}
        <section className="space-y-6" data-motion-item="">
          <h2 className="font-display text-2xl font-normal tracking-[-0.02em] text-text">
            05. Editorial Plates &amp; MoveTable
          </h2>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
            <Plate
              meta={
                <>
                  <span>FIG. 1 · GRID SPECIMEN</span>
                  <span>0 px frame</span>
                </>
              }
              caption={
                <Caption label="Fig. 1">
                  Editorial plate geometry and Ivory &amp; Forest surface ratio (pure CSS grid, no
                  chessboard engine loaded here).
                </Caption>
              }
            >
              <div className="grid aspect-[4/3] grid-cols-8">
                {Array.from({ length: 32 }).map((_, idx) => {
                  const row = Math.floor(idx / 8);
                  const col = idx % 8;
                  const dark = (row + col) % 2 === 1;
                  return (
                    <div
                      key={idx}
                      className={dark ? "bg-brand-forest" : "bg-bg-sunken"}
                      aria-hidden="true"
                    />
                  );
                })}
              </div>
            </Plate>

            <div className="space-y-4">
              <MoveTable
                caption="Presentational MoveTable (use arrow keys)"
                moves={SAMPLE_MOVES}
                active={selectedMove}
                onSelect={setSelectedMove}
                reducedMotion={reducedMotion}
              />
              <Caption label="Selected ply">
                Move {selectedMove.moveNumber} ({selectedMove.side}) — purely presentational; no
                chess rules imported in <span className="font-mono-tabular">@gambition/ui</span>.
              </Caption>
            </div>
          </div>
        </section>

        <Rule className="my-12" />

        {/* 6. Anime.js v4 Motion Demonstrations */}
        <section className="space-y-6" data-motion-item="">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-normal tracking-[-0.02em] text-text">
                06. Anime.js v4 Motion Layer
              </h2>
              <p className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-text-muted">
                Purposeful interface motion (150–250 ms). Chessground handles chess-piece movement
                in Stage 3; Anime.js handles surrounding UI feedback and respects reduced motion.
              </p>
            </div>
            <Button variant="secondary" reducedMotion={reducedMotion} onClick={replayEntrance}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Replay page entrance
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Spine indicator demo */}
            <div className="border border-border bg-bg-raised p-5">
              <p className="font-mono-tabular mb-3 text-xs text-text-muted uppercase">
                Spine Indicator Slide
              </p>
              <div className="relative flex flex-col border-l border-border">
                <div
                  ref={spineIndicatorRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 -left-[1px] h-[44px] w-[2px] bg-accent"
                />
                {DEMO_SPINE_ITEMS.map((item, idx) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setActiveSpineIndex(idx)}
                    className={`flex min-h-[44px] items-center px-4 text-left text-sm transition-colors duration-[var(--duration-control)] ${
                      activeSpineIndex === idx
                        ? "bg-bg-sunken font-medium text-action"
                        : "text-text-muted hover:text-text"
                    }`}
                  >
                    <span className="font-mono-tabular">{item}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Selection pulse demo */}
            <div className="flex flex-col justify-between gap-4 border border-border bg-bg-raised p-5">
              <div>
                <p className="font-mono-tabular text-xs text-text-muted uppercase">
                  Move-Row Selection Pulse
                </p>
                <div
                  ref={pulseBoxRef}
                  className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-l-2 border-l-accent bg-action px-4 py-3 text-sm text-action-fg"
                >
                  <span className="font-mono-tabular">3. Bc4</span>
                  <span className="text-xs">active indicator</span>
                </div>
              </div>
              <Button variant="secondary" reducedMotion={reducedMotion} onClick={runPulseDemo}>
                <Play className="h-4 w-4" aria-hidden="true" />
                Pulse selection
              </Button>
            </div>

            {/* Invalid shake demo */}
            <div className="flex flex-col justify-between gap-4 border border-border bg-bg-raised p-5">
              <div>
                <p className="font-mono-tabular text-xs text-text-muted uppercase">
                  Invalid Action Shake
                </p>
                <div
                  ref={shakeBoxRef}
                  className="mt-4 rounded-[var(--radius-control)] border border-danger bg-bg px-4 py-3 text-sm text-danger"
                >
                  Illegal move rejected (±3 px)
                </div>
              </div>
              <Button variant="destructive" reducedMotion={reducedMotion} onClick={runShakeDemo}>
                <Play className="h-4 w-4" aria-hidden="true" />
                Trigger shake
              </Button>
            </div>
          </div>
        </section>

        <Rule emphasis="copper" className="my-12" />

        <footer className="flex flex-wrap items-baseline justify-between gap-4 text-xs text-text-muted">
          <p className="font-mono-tabular">
            Gambition Internal Specimen · Stage 2 Design Foundation · Not listed in public nav
          </p>
          <p>Fraunces &amp; IBM Plex (SIL OFL 1.1) · Anime.js 4.5.0 (MIT) · Radix UI (MIT)</p>
        </footer>
      </main>

      <Toast
        open={toastState.open}
        tone={toastState.tone}
        title={toastState.title}
        description={toastState.description}
        reducedMotion={reducedMotion}
        onDismiss={() => setToastState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
