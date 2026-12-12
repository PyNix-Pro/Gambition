# Gambition — Design System

Version: 0.1 (MVP)
Date: 2026-12-06
Revised: 2026-12-12
Status: accepted visual direction

---

## 1. Brand idea

Gambition should feel like a **serious chess study journal**: warm paper, ink, forest green,
muted copper, hairline rules, numbered sections, board diagrams with captions, and marginal
notes. It is a reading and thinking environment, not a dashboard and not a game arcade.

Three words: **editorial, exact, calm.**

The design should make a chess position feel like a plate in a printed book and an engine
line feel like a footnote, not a piece of telemetry.

### 1.1 Logo direction

- A custom **Gambition wordmark**, not a chess-piece icon.
- The `G` may carry a subtle knight-move notch or a copper diagonal cut.
- No pawn, crown, knight silhouette, chessboard grid, or generic chess-piece logo.
- Clear space equal to the height of the `G` on all sides.
- One-colour ink version for print and favicon; forest version on paper; ivory on forest.
- Favicon: the notched `G` at 16/32 px, tested for legibility.

### 1.2 Voice

- Precise, patient, never condescending.
- Say "the engine's main line", not "the engine thinks".
- Say "this drops a pawn", not "you blundered".
- No hype, no "unlock", no "master", no "crush your opponents".
- Uncertainty is stated plainly: "No specific tactical motif was verified here."

---

## 2. Colour

### 2.1 Brand palette (fixed)

The brand palette is exactly four colours and is not replaced by theme work:

| Brand colour | Hex | Use |
|---|---|---|
| Forest | `#12382F` | Primary brand mark, deep ground |
| Paper | `#F3F0E7` | Warm page ground, print stock |
| Ink | `#191C1A` | Wordmark, body ink, linework |
| Copper | `#A56D4E` | Accent, rules, highlights |

These hexes are the source of truth for identity assets, print, and large non-text marks.
They are not a UI token set: some pairings do not meet WCAG 2.2 AA at body sizes. Do not
substitute a nearby colour or re-derive the brand palette in components.

### 2.2 Accessible UI tokens

Components consume the tokens below, never raw brand hexes. These are the accessible
working values for surfaces, text, actions, and states; they are intentionally separate
from the fixed brand palette and are contrast-checked in CI. CSS tokens are authored in
OKLCH generated from these values by `scripts/build-tokens.ts`. Do not hand-tune two
versions of the same token.

| Token | Light | Dark | Use |
|---|---|---|---|
| `paper` | `#F7F2E7` | `#1B1916` | Page background |
| `paper-raised` | `#FBF8F0` | `#24211C` | Dialogs, raised plates |
| `paper-sunken` | `#EFE7D8` | `#151310` | Wells, alternate surfaces |
| `ink` | `#211E19` | `#F1EBDD` | Primary text |
| `ink-muted` | `#5E574C` | `#B9B0A1` | Secondary text, captions |
| `ink-faint` | `#8A8173` | `#8C8375` | Disabled, tertiary meta |
| `rule` | `#D8CEBC` | `#3A352D` | Hairlines, borders |
| `forest` | `#1F3A2D` | `#6E9A7E` | Primary actions, links, board dark squares |
| `forest-deep` | `#15291F` | `#8FB39A` | Hover/pressed on forest |
| `copper` | `#B26A3F` | `#D08A5A` | Accent, last move, focus, active rule |
| `copper-text` | `#8A4A2A` | `#E0A47A` | Copper used as text at accessible sizes |
| `sage` | `#A9B7A5` | `#7F927F` | Secondary UI, quiet fills |
| `oxblood` | `#7A2E2A` | `#C96B63` | Errors, check, danger |
| `gold` | `#C69A4B` | `#D8B36A` | Stars and achievement only |

### 2.3 Rules

- Copper is an accent, not body text. Body links use forest. Copper text is allowed only at
  large sizes or on dark backgrounds, using `copper-text`.
- Never use gradients for surfaces, buttons, or text.
- Never use glassmorphism, blur panels, neon, or purple.
- Red is for errors and check, not decoration.
- Gold is reserved for stars; it is not a general accent.
- Dark mode is a true inversion of hierarchy, not a black background with the same colours.
- Brand hexes are not UI tokens. Use them only for identity assets, print, large non-text
  marks, and board themes that have their own contrast tests.
- The four brand colours are fixed; theme work changes UI tokens, not the brand palette.
- Board colours are part of the theme system, not the global palette.

### 2.4 Semantic tokens

```css
:root {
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
}
```

Components consume semantic tokens, never raw brand values. A theme change must not require
component edits.

---

## 3. Typography

### 3.1 Families

| Role | Family | Licence | Use |
|---|---|---|---|
| Display | **Fraunces** (variable) | SIL OFL 1.1 | Page titles, section titles, pull quotes, opening names |
| UI/body | **IBM Plex Sans** | SIL OFL 1.1 | Body, labels, buttons, navigation |
| Notation/meta | **IBM Plex Mono** | SIL OFL 1.1 | SAN/UCI, FEN, engine lines, coordinates, captions, metadata |

Self-host with `next/font/local`. Subset Latin. Preload the display and body regulars only.
No Google Fonts CDN. `font-display: swap`; test layout shift.

Fraunces is used with restraint: display weights 400–600, optical size for headlines,
italic for decks and opening names. It is not used for buttons or dense tables.

### 3.2 Scale

| Token | Size / line height | Use |
|---|---|---|
| `text-xs` | 12 / 16 | Captions, coordinates, engine meta |
| `text-sm` | 14 / 20 | Labels, table cells, secondary |
| `text-base` | 16 / 26 | Body |
| `text-lg` | 18 / 28 | Lead paragraphs |
| `text-xl` | 22 / 30 | Section headings |
| `text-2xl` | 28 / 34 | Page subheads |
| `text-3xl` | 36 / 42 | Page titles |
| `text-4xl` | 48 / 52 | Display |
| `text-5xl` | 64 / 68 | Hero, clamp on mobile |

Rules:

- Body line length 60–68 characters; content column max 680 px.
- Display tracking −0.02em; body 0; mono 0.01em.
- No all-caps body text. Small caps or uppercase only for folios and labels, with tracking.
- Numerals in tables use tabular figures.
- Chess notation is always mono; never italicise SAN.
- Avoid more than three type sizes in one component.

---

## 4. Layout and grid

### 4.1 Grid

- 12-column editorial grid.
- Max width 1440 px; page margins 24 px mobile, 48 px tablet, 64 px desktop.
- Gutter 24 px.
- Content column 680 px; board plate 560 px; side column 280 px.
- Breakpoints: 480, 768, 1024, 1280, 1440.
- Use CSS grid and container queries for board/analysis panels where useful.

### 4.2 Spacing

Base 4 px: 4, 8, 12, 16, 24, 32, 48, 64, 96. Component padding uses 8/12/16/24. Section
spacing uses 48/64/96. No arbitrary pixel values.

### 4.3 Surfaces and rules

- Content is separated by **hairline rules and whitespace**, not by a grid of rounded cards.
- Radii: 2 px for inputs/tags, 4 px for dialogs/plates. No pill buttons, no 16 px cards.
- Shadows: none by default. Dialogs may use one subtle shadow; menus use a 1 px border.
- Paper texture: optional, extremely subtle, CSS-generated, disabled in high-contrast and
  print. It must not reduce text contrast.
- No decorative blobs, waves, or floating shapes.

### 4.4 Page anatomy

```text
Masthead: wordmark · section · account/settings
────────────────────────────────────────────────
Folio 03 / OPENINGS                  [meta line]
A serif title
An italic deck explaining the page.
────────────────────────────────────────────────
[main content]                         [marginalia]
────────────────────────────────────────────────
Footer: source · licence · version · privacy
```

Every page has a folio number, a hairline rule, a title, and a one-sentence deck. The deck
is not marketing copy; it tells the reader what the page is for.

---

## 5. Navigation

### 5.1 The Spine

A narrow left rail on desktop:

- 72 px wide, full height, paper-sunken background, right hairline.
- Numbered sections: `01 Learn`, `02 Openings`, `03 Puzzles`, `04 Analysis`, `05 Studio`.
- Number in mono, label in sans; vertical stack.
- Active section: forest text, copper 2 px left rule, paper background.
- Hover/focus: paper-raised background, no movement.
- A small wordmark at the top; settings/account at the bottom.
- Only implemented sections appear. Milestone 1 shows Home/Study/Settings; later
  milestones add their section. No "coming soon" items.

On mobile:

- Bottom index bar with up to five items, 56 px tall, safe-area padding.
- Labels always visible; icons optional and custom, not generic chess pieces.
- Active item: copper top rule, forest text.
- The masthead collapses to wordmark plus page title.

### 5.2 Masthead

- Wordmark left; current section and folio centre/left; account/settings right.
- 56–64 px tall; hairline bottom.
- No mega-menu. No global search in v0.1; search lives on catalogue pages.
- On scroll, the masthead may condense but must not hide the current section.

### 5.3 Footer

- Source code link, licence, third-party notices, privacy, version.
- Dataset attribution when the page uses Lichess data.
- No newsletter, social icons, or cookie banner (no tracking cookies).

---

## 6. Components

### 6.1 Primitives

| Component | Notes |
|---|---|
| `Button` | Three variants: primary (forest fill), secondary (paper + rule), quiet (text). 2 px radius. 44 px min height. Loading state keeps width. |
| `IconButton` | 44 px target, tooltip, accessible label. |
| `Input` / `Select` | 1 px rule, paper-raised, 2 px radius, focus ring copper. Error text below, not a toast. |
| `Dialog` | Paper-raised, 1 px rule, 4 px radius, one subtle shadow, focus trap, Escape, restore focus. |
| `Tabs` | Underline in copper, keyboard arrow support, no pill background. |
| `Tooltip` | Ink background, paper text, 4 px radius, 150 ms delay, keyboard accessible. |
| `Toast` | Bottom-left on desktop, above bottom bar on mobile; 1 px rule; no auto-dismiss for errors. |
| `Rule` | 1 px `--border`; optional 2 px forest/copper emphasis. |
| `EmptyState` | Serif title, one sentence, one real action. No illustration of a sad pawn. |
| `Kbd` | Mono, 1 px rule, 2 px radius. |

### 6.2 Editorial components

**`PageHeader`** — folio, title, deck, meta row, rule. Used on every page.

**`Plate`** — a board or diagram with a 1 px rule, a caption below, and optional marginal
note. Boards are plates, not floating cards.

**`Caption`** — mono 12 px, ink-muted, starts with `Fig. 1` or `Position 3`.

**`Marginalia`** — 280 px side column on desktop, inline note on mobile. Used for engine
metadata, definitions, and "why this matters". Not for primary content.

**`MoveTable`** — two-column move pairs, mono SAN, tabular numbers, active row forest
background/paper text, last move copper rule. Keyboard row navigation. No zebra stripes.

**`EvalBar`** — vertical or horizontal, ivory/forest fill, copper marker at 50%, numeric
eval in mono. Mate shown as `M3`, not a number. Accessible label states the evaluation.

**`EvalGraph`** — area/line in forest with copper critical points; no gradient fill; axis
labels in mono; keyboard focus reveals a move summary.

**`GradeLabel`** — move-quality grade only, text plus a small shape:
- Book: open book glyph or `B` in a square.
- Best: filled forest square.
- Good: half-filled square.
- Inaccuracy: copper triangle.
- Mistake: oxblood triangle.
- Blunder: oxblood double triangle.
- Forced: outline square.
Never colour alone. The tag text is always present.

**`ContextTag`** — a separate row for contextual tags such as `critical`, `sacrifice`,
`opening`, `mate`, `promotion`, and `tactical`. These are not grades. `sacrifice` is shown as
a descriptive tag and never implies the sacrifice is sound; the explanation panel may add
"compensation not verified" when evidence is absent. Critical is copper diamond, sacrifice
is a copper broken-arrow mark, opening is a quiet outline, mate is an oxblood `#`, promotion
is a forest chevron. Text is always present; a move can show `Best` plus `sacrifice`.

**`StarRule`** — three stars as outlined/filled shapes with a text label ("2 of 3"). Gold
only for filled stars. No animation on load.

**`EngineLine`** — mono, depth/score prefix, SAN line, horizontal scroll on mobile with a
fade edge. Clicking a move seeks the board. Copy button copies SAN.

**`FactList`** — one to three verified facts with a small evidence toggle ("Show line").
Evidence shows FEN and UCI line in mono. No free-form prose outside the fact.

**`OpeningTree`** — move list with branch counts; active path forest; transposition badge.
No infinite canvas in v0.1.

**`PuzzleMeta`** — rating, themes as text tags, attempts, source. Theme tags are 2 px
radius, paper-sunken, no colour coding.

**`StatLedger`** — a table of numbers with labels and rules, not a row of KPI cards.

**`ProgressRule`** — a thin rule with filled segments for lessons; text label always
present.

### 6.3 Forms and settings

- Settings are grouped by domain: Appearance, Board, Analysis, Account, Data.
- Each row has a label, a short description, and a control; no card per setting.
- Board controls in v0.1 are deliberately fixed: five board presets, three licensed piece
  sets, sound on/off, animation 0/150/250 ms, coordinates, eval bar, and reduced motion.
  There are no arbitrary square-colour pickers, piece uploads, saved custom themes, or
  theme editors in v0.1. Those are v0.2+ design work.
- Skill level offers `beginner`, `intermediate`, and `advanced`, stored locally before
  accounts. The control explains that v0.1 lessons target beginner-to-club players; all
  levels can use Studio, Analysis, and Puzzles.
- Destructive actions are separated by a rule and use oxblood text, not a red filled
  button.
- Save is explicit for account settings; local settings save immediately with a quiet
  "Saved on this device" note.

---

## 7. Board design

### 7.1 Frame

- Square board, 1 px ink/rule border, no radius, no shadow.
- Coordinates outside the board in mono 11–12 px, ink-muted.
- Caption below the board, not a floating label.
- Optional top meta row: turn, move number, opening name.
- Board size: fluid `min(100%, 560px)`; on analysis desktop, board and move list share a
  two-column plate.

### 7.2 Default theme — Ivory & Forest

| Element | Colour |
|---|---|
| Light square | `#EFE7D8` |
| Dark square | `#1F3A2D` |
| Last move | `#B26A3F` at 30% |
| Selected square | `#B26A3F` at 22% |
| Legal move dot | `#211E19` at 18% |
| Legal capture ring | `#211E19` at 22% |
| Check | `#7A2E2A` at 30% plus a 2 px inner ring |
| Hover | `#211E19` at 8% |
| Coordinate | `#5E574C` on light, `#EFE7D8` at 80% on dark |

### 7.3 Other themes

- **Paper & Ink:** light `#F7F2E7`, dark `#3A352D`, copper accent.
- **Tournament Green:** light `#E8E2D2`, dark `#2E5A43`, gold last move.
- **Slate & Copper:** light `#D9D4C8`, dark `#3B4045`, copper accent.
- **High Contrast:** light `#FFFFFF`, dark `#111111`, focus `#FFBF00`, patterns enabled.

Every theme is tested for piece contrast, coordinate contrast, and colour-blind safety.
Board-theme hexes are separate from both the fixed brand palette and the UI token table.
These five presets are the entire v0.1 board customisation scope. Arbitrary square colours,
user-created presets, and saved custom themes are not shipped; they belong to a later
design and schema change.

### 7.4 Pieces

- Default: **Chessnut** (Apache-2.0; upstream attribution recorded at vendoring).
- Alternatives: **Cburnett** (GPLv2+), **Kiwen Suwi** (CC BY 4.0).
- These three sets are the entire v0.1 piece-set scope. No uploads, generated sets, or
  arbitrary piece overrides in v0.1.
- SVG only, optimised, no raster fallback unless required.
- Minimum piece size 32 px; touch target 44 px via the square.
- No copied Chess.com or Lichess piece designs. Verify each set's licence before shipping.
- A future original Gambition set is a v0.2+ design project.

### 7.5 Interaction

- Click-to-move and drag-to-move.
- Legal destinations shown on piece pickup/selection; capture rings for occupied squares.
- Promotion dialog with four pieces, keyboard and screen-reader support.
- Last move, check, selected square, arrows, and circles.
- Arrows: user copper 70%, engine forest 70%, 8 px; right-click/shift-drag to draw;
  clear with a real button.
- No premove in v0.1.
- Animation 0/150/250 ms; reduced motion forces 0.
- Sounds synthesized with Web Audio: move, capture, check, castle, promotion, illegal.
  Volume and mute in settings. No copied sound files.

### 7.6 Accessibility

- Board is a grid of focusable squares with row/column labels.
- Arrow keys move focus; Enter/Space selects and moves; Escape cancels.
- `aria-live="polite"` announces piece, square, legal move count, check, and move played.
- A text move list is always available as an equivalent path.
- Piece glyphs have accessible names; colour is not the only state signal.
- Board orientation is announced; flipping does not move focus unexpectedly.

---

## 8. Motion

- Duration: 150 ms for controls, 250 ms for plates/panels, 0 ms when reduced motion.
- Easing: `cubic-bezier(0.2, 0, 0, 1)` for enter, `ease-out` for exit.
- No parallax, no auto-playing carousels, no confetti, no bouncing.
- Page transitions: none by default; content appears.
- Loading: a thin copper rule that advances, or a static skeleton with the final layout.
  No spinner-only screens.
- Engine analysis: progressive rows, not a full-page blocker.
- Respect `prefers-reduced-motion` and the in-app reduced-motion setting.

---

## 9. Accessibility

Target WCAG 2.2 AA.

- Text contrast at least 4.5:1; large text and UI at least 3:1. Copper is not body text.
- Focus ring: 2 px copper with 2 px offset; visible on paper and forest.
- Keyboard: every action reachable; no keyboard trap; dialogs restore focus.
- Touch targets at least 44×44 px.
- Text can zoom to 200% without loss of function; board remains usable.
- Colour is never the only signal for classification, check, legal moves, or errors.
- Forms have labels, descriptions, and inline errors tied with `aria-describedby`.
- Tables have captions and header scopes.
- Charts have a text summary and a data table alternative.
- Screen-reader board announcements are tested with NVDA/Firefox and VoiceOver/Safari.
- Reduced motion and high contrast are real settings, not CSS afterthoughts.
- Axe runs on key pages in E2E; manual keyboard and screen-reader checks are part of each
  milestone gate.

---

## 10. Content design

### 10.1 Terminology

Use standard chess terms: White, Black, move, ply, SAN, FEN, PGN, opening, variation,
tactic, pin, fork, discovered attack, hanging piece, promotion, mate.

Use Gambition's **grades**: **book, forced, best, good, inaccuracy, mistake, blunder.**
Keep contextual **tags** separate: **critical, sacrifice, opening, mate, promotion,
tactical.** Do not use "brilliant", "excellent", "great move", or Chess.com's glyph
taxonomy. Do not call a sacrifice sound because SEE is negative; compensation needs
verified evidence.

The review summary is **win-chance retention**, not accuracy, expected score, or Lichess
Accuracy. Do not display a conventional accuracy percentage until a draw-aware
expected-score model has been specified and validated.

### 10.2 Explanation style

- Headline: one sentence, specific, no hype.
- Body: one to three sentences, grounded in the fact and the principal variation.
- End with the engine line when it clarifies: "The main line continues 14...Nf5 15.Qd3."
- Never claim causality that the evidence does not support.
- If no fact validates, say so.
- Use "the engine evaluates" for numbers, not "the engine wants".
- Use "White" and "Black" in analysis; use "you" in lessons and feedback.

### 10.3 Microcopy

- Buttons: verbs ("Analyze position", "Save position", "Show line").
- Empty states: what this is, why it is empty, one real action.
- Errors: what happened, what to do, no blame.
- Destructive confirmations: name the object and the consequence.
- Local storage: "Saved on this device. Accounts are not available yet."
- Loading: "Analyzing move 18 of 42" rather than "Loading...".

### 10.4 Notation

- SAN in mono, no italics.
- Move numbers with a thin space: `12. Nf3 Nc6`.
- UCI only in technical evidence, not primary prose.
- FEN in a copyable mono block with a monospace wrap.
- Evaluation: `+0.4`, `−1.2`, `M3`; use a true minus sign, not a hyphen.
- Percentages: `54%`, no decimal unless meaningful.

---

## 11. Page templates

### 11.1 Home

- Masthead, folio, a short statement of what Gambition is, and three real entry points:
  Study board, Openings, Puzzles (only once those milestones exist).
- A "continue" strip for local/account progress.
- No marketing hero with a fake product screenshot.
- No testimonials, pricing, or newsletter.

### 11.2 Study board / Studio

- Board plate left, controls and saved positions right.
- FEN/PGN input in a mono field with validation below.
- Engine panel in marginalia with depth, MultiPV, eval, and PV.
- Save action with name/description dialog.
- On mobile: board first, controls below, sticky action bar.

### 11.3 Analysis

- Board left; move list and eval graph right; explanation below or in a side panel.
- Critical moments marked in the move list with text tags.
- Explanation panel uses `FactList`; evidence is expandable.
- Progressive analysis status is visible but not blocking.
- Export and save actions in a quiet menu.

### 11.4 Openings

- Index: search field, ECO filter, table/list of baseline openings with name, ECO, moves.
  Say "baseline catalogue", not "all openings".
- Detail: board plate, title (opening name), ECO, move table, graph of incoming/outgoing
  lines, transposition links, original note, attribution.
- A position may have several incoming lines. Never draw a single parent as if it were the
  only route; transposition badges are explicit.
- Curated lines are labeled and show their provenance; they do not silently modify the
  baseline.
- No explorer table or live-statistics panel in v0.1. The Lichess explorer requires OAuth
  and is deferred; there is no placeholder or disabled "connect" control.
- No card grid; use a table/list with rules.

### 11.5 Puzzles

- Board centred; meta above (rating, themes, turn); progress dots; hint and solution
  controls below.
- The turn indicator uses the solver colour after the setup move, not the raw FEN colour.
  The setup move is visibly played before the clock for the solver starts.
- Filters use the target rating, solver colour, and the documented difficulty bands; the UI
  never labels the FEN's active colour as the solver's colour.
- Feedback appears in a fixed area, not a toast that covers the board.
- History is a table with filters.
- Rating is shown as a number with "Gambition rating", not a badge.

### 11.6 Lessons

- Reading column 680 px; diagrams break out to the plate width.
- Exercise inline, with a clear "Check" action and feedback area.
- Path page: a list of lessons with stars and progress rules, not a card grid.
- Lesson header: path, lesson number, level, estimated minutes, objectives.

### 11.7 Account and settings

- Plain form layout with rules, not cards.
- Skill level offers beginner, intermediate, and advanced. Explain in one sentence that all
  levels are welcome, while the v0.1 lesson curriculum focuses on beginner-to-club players
  (roughly 800–1800). Do not imply an expert/master curriculum that does not exist.
- Board controls are limited to the five presets and three piece sets; no custom colour
  editor or saved themes in v0.1.
- Data section: export, claim local data, delete account.
- Session list with device, last active, revoke.

### 11.8 Auth

- Single column, 420 px, paper background, wordmark, serif title, plain form.
- No split-screen stock photo, no gradient panel.
- Error messages above the form, specific and non-revealing.
- Password reset and verification states are real pages, not modals.

---

## 12. Iconography

- **Lucide** (ISC) for generic UI icons: chevrons, search, settings, copy, external link.
- Custom chess-specific icons only where Lucide is wrong: board flip, engine, pin, fork.
  Draw them on a 24 px grid, 1.5 px stroke, ink currentColor. Do not ship icons for
  detectors that are not in the v0.1 validated subset.
- No chess-piece icons in navigation or logo.
- No emoji as UI icons.
- Icons always have a text label or accessible name.

---

## 13. Anti-patterns

Do not ship:

- Generic AI SaaS layouts: hero + three feature cards + gradient CTA.
- Excessive rounded cards, pill buttons, floating shadows, glassmorphism.
- Purple/blue AI gradients, neon dark mode, glowing borders.
- A generic chess-piece logo or a pawn favicon.
- Copied Lichess or Chess.com layouts, colours, piece designs, sounds, or move glyphs.
- Fake dashboards, fake charts, fake testimonials, fake user counts.
- "Coming soon" navigation or disabled features that imply a roadmap.
- Confetti, streak guilt, loot-box mechanics, or aggressive notifications.
- Autoplay video, carousels, or motion that cannot be paused.
- Dense KPI card rows where a table belongs.
- Colour-only classification or check indicators.
- Text baked into images.

---

## 14. Design QA checklist

Before a milestone gate:

- [ ] All colours come from tokens; no hard-coded hex in components.
- [ ] Light and dark themes pass contrast checks.
- [ ] All five board themes render correctly with all three piece sets.
- [ ] Keyboard-only path works for the board, dialogs, forms, and move lists.
- [ ] Screen-reader announcements are correct for a full move sequence.
- [ ] 200% zoom and 320 px width remain usable.
- [ ] Touch targets are at least 44 px.
- [ ] Reduced motion removes non-essential animation.
- [ ] Empty, loading, error, and offline states are designed and implemented.
- [ ] No anti-pattern from section 13 is present.
- [ ] Every page has a folio, title, deck, and rule.
- [ ] Every chart has a text alternative.
- [ ] Licence and source links are visible.
- [ ] Screenshots are captured for desktop, tablet, and mobile in both themes.

---

## 15. Post-v0.2 future customisation & Play surfaces (unscheduled)

- **v0.1 scope preserved:** v0.1 ships exactly five fixed board presets and three licensed
  piece sets. No custom square-colour picker, saved custom themes, or Play navigation items
  appear in v0.1.
- **Future board & piece customisation (v0.3+):** When expanded customisation ships, users
  may configure custom light/dark square colours, personal saved themes, and additional
  licensed piece sets alongside existing coordinate, orientation, legal-move, last-move,
  check, arrow/circle, sound, animation, and reduced-motion preferences.
- **Presentation-only & accessibility invariants:** Custom board themes are strictly
  presentation-only (they never alter game state or an opponent's board) and must preserve
  piece, coordinate, check, and focus-ring contrast against WCAG 2.2 AA.
- **Play surfaces (v0.3+):** Future Play UI (matchmaking, challenges, clocks, Daily games,
  tournaments) will follow the same editorial plate, hairline rule, and non-gamified voice
  established in sections 1–13.
