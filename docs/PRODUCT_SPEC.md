# Gambition — Product Specification

Version: 0.1 (MVP)
Date: 2026-12-06
Revised: 2026-12-12
Status: approved scope, pending implementation

---

## 1. Product

**Gambition** is a free chess study platform for people who want to understand their moves,
not just collect them. It combines a calm editorial reading experience with a real board,
a local chess engine, a validated explanation engine, an opening catalogue, a puzzle
academy, and a beginner-to-club learning path. All skill levels are welcome to use the
tools.

One sentence: **a free, verifiable chess study journal that explains the position in front
of you and never invents a chess claim.**

### 1.1 Problem

Chess improvement tools are split between powerful free databases that explain little, and
paid coaching products that explain a lot but lock the explanation behind a subscription.
Beginners drown in engine lines; club players review games and see "blunder" without
understanding why. Opening content is often a list of moves without plans. Puzzle sites
track a rating but not the pattern behind the miss.

Gambition's bet is that a small, well-designed product with **verified explanations** is
more useful than a large product with shallow labels.

### 1.2 Principles

1. **Free, with no paid tier.** No ads, no upsell, no "premium analysis".
2. **Verifiable before eloquent.** Every chess claim is grounded in a replayable fact.
3. **Calm, not gamified.** Progress is visible; streak pressure and confetti are not.
4. **Local-first where possible.** Analysis runs on the user's device; early progress is
   stored locally.
5. **No fake features.** A section exists only when it works. No placeholder buttons, no
   "coming soon" navigation.
6. **Portable and zero-cost to develop.** No provider-specific APIs, no paid services.
7. **Respect the commons.** CC0 data, open-source libraries, visible attribution, AGPL.

### 1.3 Audience

**Primary: the improving club player (roughly 800–1800).** Plays online, reviews games
occasionally, knows the pieces and basic tactics, wants to understand mistakes and build a
small opening repertoire without paying.

**Secondary: the returning adult learner.** Knows how the pieces move but lacks structure.
Needs a patient path from legal moves to first plans.

**Tertiary: the beginner.** Needs a board that behaves, plain explanations, and short
lessons. Cannot be assumed to know notation.

**All skill levels are welcome.** Studio, Analysis, and Puzzles are useful to stronger
players, and the board does not simplify the rules. However, v0.1's lesson curriculum is
deliberately beginner-to-club (roughly 800–1800), with no expert/master course, no
professional-coach tools, and no grandmaster-level strategic explanations. The launch
promise is honest about that narrower content depth.

**Not the v0.1 audience:** professional coaches, tournament organisers, multiplayer
communities, mobile-native users, chess-variant players.

### 1.4 Jobs to be done

- "Show me what went wrong in this game and why."
- "Help me understand this opening instead of memorising moves."
- "Give me tactics at the right level and tell me the pattern I missed."
- "Let me set up a position and explore it with an engine."
- "Teach me the game in a sensible order."
- "Keep my progress without charging me."

---

## 2. Scope

### 2.1 v0.1 milestones (approved order)

Each milestone is completed, tested, documented, and accepted before the next begins.
There is no partial hand-off and no v0.2 feature work inside a v0.1 milestone.

| # | Milestone | Outcome |
|---|---|---|
| 1 | Foundation | Design system, navigation, chess rules, interactive board, PGN/FEN support |
| 2 | Position Studio | Position editor, validation, local Stockfish analysis, local saving |
| 3 | Analysis Engine | Game review, move grades and tags, tactical detection, verified explanations |
| 4 | Opening Academy | Aggregated baseline opening graph, searchable catalogue, curated lines, exact/history classification |
| 5 | Puzzle Academy | Licensed puzzle database, solver-color/difficulty filters, themes, rating, progress |
| 6 | Learning Academy | Beginner-to-club lessons, interactive exercises, star progression |
| 7 | Accounts | Registration, skill level, persistent preferences and progress |

### 2.2 Explicit non-goals for v0.1

Chess.com imports, Lichess imports, cloud game libraries, public repertoires, repertoire
training, FSRS, public share links, multiplayer, tournaments, social features, native apps,
chess variants, an LLM coach, server-side Stockfish, live Lichess opening-explorer
statistics, payments, ads, email marketing, public profiles, leaderboards, and
user-generated lessons.

### 2.3 Deferred to v0.2

Game imports, game library and sync, repertoire builder, FSRS review, public/unlisted
repertoire links, OAuth providers (including a user-authorised Lichess opening explorer),
passkeys/2FA, admin content tools, optional cloud analysis queue, opening drill mode,
puzzle rush, and an original Gambition piece set.

### 2.4 Post-v0.2 Future Horizon (v0.3+ proposals, unscheduled)

Expanded **Play** (live & daily multiplayer, Stockfish bot play, pass-and-play, challenges,
tournaments), **Expanded Board & Piece Customisation** (custom square colours, personal saved
themes, additional licensed piece sets), and **Fair Play & Anti-Cheat** systems are planned
for post-v0.2 development (see §16). They do not alter v0.1 Milestones 1–7 or v0.2 scope,
carry no delivery dates, and must not appear in v0.1 navigation.

---

## 3. Cross-cutting requirements

### 3.1 Portability and cost

- Runs locally with Node.js 26 Active LTS and pnpm. Node 24 is a documented fallback only
  if a pinned dependency fails on Node 26.
- Milestones 1–4 need no PostgreSQL or Mailpit. Milestone 6 remains content plus local
  progress and adds no infrastructure. PostgreSQL starts at milestone 5; Mailpit and
  account email start at milestone 7.
- Database configured only by `DATABASE_URL`.
- No deployment in v0.1. The app is Docker-compatible and host-agnostic.
- No paid API, hosted auth, hosted database, queue, or storage in v0.1.
- Stockfish runs in the browser. The server never analyzes positions.
- Free hosting is evaluated only after the MVP is functional.

### 3.2 Quality

- TypeScript strict mode; no `any` in application code.
- Chess logic is unit-tested; detectors have a golden corpus.
- Every user-visible chess explanation is generated from validated facts.
- Every milestone has automated tests and a manual acceptance checklist.
- No known P0/P1 defect at a milestone gate.

### 3.3 Performance budgets

| Surface | Budget |
|---|---|
| Content page initial JS | < 200 KB gzipped |
| Board + rules chunk | < 120 KB gzipped |
| Engine asset | ~1.7 MB, cached, lazy-loaded |
| LCP on 4G | < 2.5 s |
| INP | < 200 ms |
| CLS | < 0.1 |
| API p95 (non-engine) | < 300 ms |
| Opening catalogue query | < 100 ms |
| Puzzle next query | < 100 ms |
| Quick review, 40 moves, reference laptop | < 60 s |
| Deep review, 40 moves, reference laptop | < 3 min |
| Engine load, mid-range laptop/phone | < 3 s |
| Engine load, low-end phone | < 6 s |
| Cancel-to-idle, low-end phone | < 250 ms p95; hard restart at 2 s |
| Peak JS + WASM memory, 4 GB Android | < 350 MB; no OOM on a 40-move review |
| Tab suspension | No data loss; review resumes from IndexedDB |

**Device benchmark matrix.** These are acceptance targets, not measured results. Results
must be recorded in `BENCHMARKS.md` during milestones 2 and 3, with device model, OS,
browser, engine flavour, depth, MultiPV, and date. No performance number is claimed in
product copy until it has been measured on that matrix.

| Class | Example device | Tests |
|---|---|---|
| Low-end Android | 4 GB RAM, 4-core, Chrome | Load, 40-ply quick review, cancel, tab discard/reload, memory, battery %/10 min |
| Mid Android | 6–8 GB RAM, Chrome | Load, quick/deep review, cancel, memory |
| iPhone | iPhone SE-class, Safari | Load, quick review, memory, tab suspension |
| Low-end laptop | 8 GB RAM, 4-core, Chrome and Firefox | Load, quick/deep review, cancel, memory, battery %/10 min |
| Reference laptop | 16 GB RAM, 8-core, Chrome and Firefox | Full budgets and golden review timing |

Battery and thermal behaviour are device-specific. Record measured drain and throttling;
do not publish a battery claim until the matrix is complete. "Budgets are tested, not
assumed" remains the rule.

### 3.4 Accessibility

Target WCAG 2.2 AA. The board must be operable by keyboard and understandable through a
screen reader, with a text move list as an equivalent path. Colour is never the only
signal. Motion respects `prefers-reduced-motion`. Touch targets are at least 44 px.
Accessibility checks are part of every milestone gate.

### 3.5 Privacy

No third-party analytics or trackers in v0.1. Local-first data before accounts. Account
data is limited to what the product needs. Export and deletion are first-class. No selling
or sharing personal data. Puzzle attempts and lesson progress are private.

### 3.6 Licensing

AGPL-3.0-or-later for Gambition. CC0 data for openings and puzzles. Visible attribution and
source link. No copied Lichess/Chess.com visual assets, sounds, UI text, or move-
classification glyphs. See `DATA_SOURCES_AND_LICENSING.md`.

---

## 4. Milestone 1 — Foundation

### 4.1 Goal

A real application shell with a distinctive design system, a correct chess core, and a
board that can be used for every later milestone.

### 4.2 Features

**Application shell**
- Next.js app with a persistent masthead, the Spine navigation, page header, footer, and
  light/dark themes.
- Responsive layout: desktop left rail, mobile bottom index.
- Navigation shows only implemented sections. At this milestone: Home, Study board, and
  Settings. Later milestones add their sections.
- Error boundary, 404, loading skeleton, and a visible source/licence link.
- Local preferences in IndexedDB, including a skill-level choice (`beginner`,
  `intermediate`, `advanced`) that sets later puzzle defaults and lesson recommendations.
  It is local until milestone 7; the UI says so.

**Design system**
- Brand palette is fixed: Forest `#12382F`, Paper `#F3F0E7`, Ink `#191C1A`, Copper
  `#A56D4E`. Accessible UI surface tokens are a separate, contrast-tested set and do not
  replace the brand palette.
- Tokens for colour, type, spacing, rules, focus, and motion.
- Core primitives: Button, IconButton, Input, Select, Dialog, Tabs, Tooltip, Toast, Rule,
  PageHeader, Plate, Caption, Marginalia, EmptyState.
- Self-hosted Fraunces, IBM Plex Sans, and IBM Plex Mono.
- Light and dark themes with tested contrast.

**Chess core**
- `packages/chess` wraps chessops: legal moves, check, checkmate, stalemate, draws,
  castling, en passant, promotion, FEN parse/serialize, PGN parse/serialize, SAN/UCI
  conversion, and game trees.
- Validation rejects illegal FENs with specific errors.
- PGN import preserves headers, comments, NAGs, and variations; the UI renders the
  mainline and allows variation selection.
- Limits: 5 MB PGN, 500 plies, 100 variations. Clear errors on exceed.

**Board**
- chessground-backed React component with click-to-move and drag-to-move.
- Legal move dots, capture rings, last move, check, selected square, promotion dialog,
  orientation flip, coordinates, arrows, and circles.
- Keyboard navigation across squares, move by Enter/Space, Escape to cancel, and screen-
  reader announcements for piece, square, legal moves, check, and move played.
- Board themes: five fixed presets — Ivory & Forest (default), Paper & Ink, Tournament
  Green, Slate & Copper, High Contrast. No arbitrary square-colour pickers and no saved
  custom themes in v0.1.
- Piece sets: three fixed, licensed sets — Chessnut (default), Cburnett, Kiwen Suwi.
  Attribution in settings. No piece uploads in v0.1.
- Animation 0/150/250 ms; reduced-motion override; synthesized sounds; mute.
- No premove in v0.1.

**PGN/FEN lab**
- A small study board page to paste FEN or PGN, navigate moves, flip, and copy FEN/PGN.
- This page is a real tool, not a placeholder; it becomes the entry point to Studio and
  Analysis in later milestones.

### 4.3 Acceptance criteria

- [ ] A new user can open the app, switch themes, and use the board on desktop and mobile.
- [ ] Every legal move rule is correct, including castling rights, en passant, and
      promotion; illegal moves are rejected.
- [ ] FEN and PGN round-trip for the test corpus without data loss.
- [ ] Keyboard-only play is possible; a screen reader announces the board state and moves.
- [ ] The app builds, lints, type-checks, and passes unit, integration, and E2E tests.
- [ ] Lighthouse accessibility and performance budgets pass on the study board.
- [ ] Licence, source link, and third-party notices are present.
- [ ] No unfinished navigation item or disabled feature is visible.

### 4.4 Out of scope

Position editing, engine analysis, game review, openings, puzzles, lessons, accounts.

---

## 5. Milestone 2 — Position Studio

### 5.1 Goal

A dependable place to compose, validate, analyze, and save a position locally.

### 5.2 Features

**Editor**
- Place, move, and remove pieces; clear board; set side to move; castling rights;
  en passant square; halfmove clock; fullmove number.
- Palette with all pieces and a "trash" target; drag from palette to board.
- Undo/redo; reset; copy FEN; paste FEN.
- Draft state is allowed, but analysis and saving require a legal position.

**Validation**
- Exactly one king per side.
- No pawns on the first or eighth rank.
- Side not to move must not be in check.
- Castling rights consistent with king/rook placement.
- En passant square consistent with the last move where determinable; otherwise a clear
  warning.
- Kings not adjacent.
- Maximum 32 pieces; no duplicate kings.
- Errors are specific and appear next to the field, not as a generic toast.

**Analysis**
- Local Stockfish.js 19.0.2 candidate lite-single in a Web Worker; verify and pin in
  Milestone 2.
- Controls: depth (6–24), MultiPV (1–5), start/stop, reset, show best move, show eval bar.
- Eval bar and numeric eval from White's point of view, with mate display.
- Principal variations in SAN, with the first move highlighted on the board.
- Engine status: loading, ready, searching, stopped, error, restarting.
- Cache results in IndexedDB keyed by FEN, depth, MultiPV, and engine version.
- Cancel immediately when the position changes; never queue a new position while a search
  is running.
- On mobile or hidden tabs, cap depth and pause when hidden; explain why.

**Saving**
- Save named positions with an optional description and tags.
- List, search, sort by updated time, duplicate, rename, delete, export FEN/PGN.
- Data lives in IndexedDB. A visible note says positions are stored on this device until
  accounts are available.
- Export all positions as JSON for backup.

### 5.3 Acceptance criteria

- [ ] A user can build a legal position from an empty board and analyze it.
- [ ] Invalid positions are blocked with a specific reason; analysis cannot start.
- [ ] The UI remains responsive during search; stopping and restarting works repeatedly.
- [ ] Engine results are cached and survive a reload.
- [ ] Saved positions survive a reload, can be searched, exported, and deleted.
- [ ] Worker crash or timeout recovers without a page reload.
- [ ] Mobile Safari and Chrome run the lite engine within the target memory budget in
      section 3.3, measured and recorded on the device matrix.
- [ ] Tab suspension/discard recovery and cancel-to-idle are measured and recorded.
- [ ] Tests cover validation, editor transitions, engine protocol, and cache keys.

### 5.4 Out of scope

Game review, opening classification, accounts, server storage, sharing.

---

## 6. Milestone 3 — Analysis Engine

### 6.1 Goal

Review a real game and explain the important moments with verified chess facts.

### 6.2 Features

**Input**
- Paste PGN, upload a `.pgn` file, or load a PGN from the study board.
- Headers, comments, NAGs, and variations are preserved.
- Review the mainline. A selected variation can be reviewed as its own line.
- Reject unsupported variants and malformed PGN with specific errors.

**Review**
- Quick pass over every position; refine critical positions at higher depth.
- Eval graph, move list, eval bar, best-move arrow, principal variation.
- Primary move grades: book, forced, best, good, inaccuracy, mistake, blunder.
- A move is `book` only when the pre-move EPD is in the baseline graph and the played move
  is a known outgoing continuation. A legal move that leaves the graph is not book and has
  no `opening` tag; it is graded by the normal forced/win-chance rules.
- Contextual tags kept separate from the grade: critical, sacrifice, opening, mate,
  promotion, tactical. A move can be "Best + sacrifice" or "Blunder + sacrifice".
- `critical` means the position demanded a narrow best move; it does not replace the grade.
- `sacrifice` means SEE < −1.0. It is descriptive, not proof of soundness; compensation is
  only explained when the engine line and a validated fact support it. SEE alone never
  produces a "sound sacrifice" claim.
- Summary metric: **win-chance retention** = `100 − mean(ΔW)`, clamped to 0–100, where
  `ΔW` is the win-percentage drop for the mover. It is not expected score, not Lichess
  Accuracy, and is labelled "Win-chance retention". No conventional accuracy score is
  displayed until a draw-aware expected-score model is specified and validated.
- Summary: opening name when known, critical moments, counts by grade and tag, engine depth
  and MultiPV.
- Progressive results: the user can start reading while later moves are analyzed.
- Cancel, pause, resume, and re-run at a different depth.
- Save the review locally; export as JSON and Markdown; export the PGN.

**Explanations — core validated subset**
- Deterministic facts from engine output and chessops detectors.
- v0.1 core detectors only: **mate, hanging piece, fork, pin, discovered attack,
  promotion**. No skewer, remove-defender, back-rank, trapped-piece, zwischenzug, or
  positional-strategy templates in the first release.
- Every fact has evidence: FEN, line, detector, version, and a detector-specific confidence
  score. Confidence is an evidence score, not a probability of truth; a fact is either
  validated or rejected.
- A validator replays the evidence and re-runs the detector; unsupported facts are dropped.
- One to three facts per move, ranked by salience. No repeated boilerplate.
- Causal language ("because", "wins due to") is only allowed when a counterfactual engine
  line supports it. Otherwise the text describes the position and the main line.
- Honest fallback when no fact validates: show the evaluation and main line, state that no
  specific motif was verified.
- No LLM-generated chess claims. No promise of deep strategic explanation in v0.1.

**Quality**
- Golden corpus of at least 120 positions with expected facts and explanations.
- Detector precision/recall targets on the corpus:
  - mate: precision 100%, recall 100% for engine mate scores;
  - promotion: precision 100%, recall 100% where a promotion occurs in the line;
  - hanging piece: precision ≥ 98%, recall ≥ 90%;
  - fork: precision ≥ 95%, recall ≥ 85%;
  - pin: precision ≥ 95%, recall ≥ 85%;
  - discovered attack: precision ≥ 95%, recall ≥ 80%.
- Negative fixtures for every detector: a pin-like line that is not a pin, a fork that
  hangs the forker, a discovered attack blocked by a piece, a hanging piece that is
  adequately defended.
- No rendered claim without a validated fact.
- A 40-move quick review meets the reference and low-end device budgets in section 3.3.

### 6.3 Acceptance criteria

- [ ] A user can paste a PGN, run a review, and understand the three most important moments.
- [ ] Every grade and tag is reproducible from stored eval points and detector output.
- [ ] A move that leaves the baseline opening graph is not graded `book` and has no
      `opening` tag; a known continuation is `book`.
- [ ] Every rendered fact passes the validator; deleting evidence causes the fact to be
      rejected in tests.
- [ ] Precision/recall targets pass for the core detector subset.
- [ ] Confidence is displayed only as evidence metadata, never as "the fact is 80% true".
- [ ] Causal wording is rejected by a template linter unless counterfactual evidence exists.
- [ ] The fallback is used when no fact is verified and is visibly honest.
- [ ] The review survives a reload and can be exported.
- [ ] Engine cancellation and re-run do not leak workers or corrupt state.
- [ ] Golden corpus and performance tests pass on the device matrix.
- [ ] No "brilliant", conventional accuracy score, or copied classification taxonomy appears.

### 6.4 Out of scope

Imports, cloud game library, sharing, server analysis, strategic prose beyond verified
tactical facts, additional detectors, LLM paraphrasing.

---

## 7. Milestone 4 — Opening Academy

### 7.1 Goal

A searchable, readable opening reference built on a clearly scoped baseline dataset, with
curated lines and honest classification. No live explorer statistics in v0.1.

### 7.2 Features

**Catalogue**
- CC0 Lichess `chess-openings` baseline: 3,865 data rows across the five ECO TSVs (line
  counts include one header per file). This is an aggregated baseline of named positions,
  not the complete set of every recognised opening or every branching line.
- Search by name, ECO, or move sequence; filter by ECO volume; sort by name or ECO.
- Opening page: name, ECO, PGN, derived UCI and EPD, move list, board, related positions and
  transposition links, and a short original note only where curated.
- Transpositions are graph links: a position may have several incoming and outgoing edges.
  The UI must not invent a single parent or claim a complete tree.
- **Curated lines** are a separate, provenance-tracked collection: source, author, licence,
  engine check, reviewer, and date. They do not overwrite the baseline. Target 20 curated
  notes, clearly labelled as editorial additions.
- Links to open the position in Studio or Analysis.
- Attribution and dataset date in the footer.

**Classification**
- FEN-only input: exact EPD match only. If no exact match, return `matched: false`; never
  guess from a near position.
- EPD is the first four FEN fields after validation: castling rights are canonical, halfmove
  and fullmove counters are ignored, and the en passant target is kept only when a legal en
  passant capture exists. Different move orders that reach the same EPD are transpositions.
- Supplied PGN/UCI history: replay the line, then walk backward through the EPD graph. The
  response reports `mode: "history"` and the matched ply. The HTTP API receives UCI moves as
  `play`; PGN games are converted to a validated UCI mainline before the call.
- A bare FEN never triggers a backward walk.

**Explorer**
- Not in v0.1. The Lichess explorer endpoints now require OAuth, and Gambition does not use
  anonymous calls or a maintainer's personal token. A user-authorised OAuth design must be
  specified before live statistics return in v0.2.
- Opening pages have no explorer table, no live-stat placeholder, and no external call.

**Reading experience**
- Board plate with caption; move table; graph of related lines; marginal notes.
- "What is the idea?" notes are original, human-reviewed, and only for curated lines.
- No repertoire builder, drill, or training in v0.1.

### 7.3 Acceptance criteria

- [ ] All baseline data rows validate against chessops and appear in search.
- [ ] FEN-only classification is exact-EPD and returns no match for unknown positions.
- [ ] EPD normalization ignores move counters, normalizes an illegal en passant target to
      `-`, retains a legal one, and merges different move orders at the same EPD.
- [ ] A supplied move history is replayed and may be walked backward; `mode` is correct.
- [ ] Transpositions display as graph links, not a forced single-parent tree.
- [ ] Curated lines have complete provenance and do not alter the baseline.
- [ ] Opening pages are server-rendered, indexable, and meet performance budgets.
- [ ] No Lichess UI text, logo, visual asset, or explorer call is present.
- [ ] Mobile layout keeps the board and move table usable without horizontal scrolling.

### 7.4 Out of scope

Live opening explorer statistics, repertoire builder, FSRS, public repertoire directory,
opening drills, user notes.

---

## 8. Milestone 5 — Puzzle Academy

### 8.1 Goal

A real puzzle trainer with licensed data, sensible filters, a transparent rating, and
progress that works locally until accounts exist.

### 8.2 Features

**Data**
- Lichess puzzle database, CC0, imported into PostgreSQL.
- Full import supported; development default is a uniform hash sample of about 200,000
  puzzles.
- **Orientation:** the official CSV FEN is the position *before* the opponent's setup move.
  `moves[0]` is that setup move; `moves[1]` is the solver's first solution move. The client
  plays `moves[0]` automatically, then the solver moves from `moves[1]`. Ingest rejects a
  sequence where `moves[0]` is not legal from the FEN or the sides do not alternate.
- **Solver colour:** `solver_color` is the side to move after applying `moves[0]`, not the
  FEN's original active colour. It is stored and indexed for the color filter.
- `DailyDate` is a string containing Unix milliseconds. Trim it; empty or zero becomes
  null. Otherwise parse with `Number()`, require a finite safe integer, and convert
  explicitly to a UTC date (`new Date(n).toISOString().slice(0, 10)`); duplicate non-null
  dates are resolved deterministically at ingest (highest popularity, then highest plays,
  then lowest ID) and the rejected duplicate is logged.
- Themes and opening tags stored as arrays with GIN indexes; `random_bucket` for selection;
  indexes cover `(random_bucket, solver_color, rating)` and theme GIN.
- Ingest records provenance/checksum and rejects malformed rows.

**Solving**
- Puzzle board with the opponent's setup move played automatically.
- "White to move" / "Black to move" reflects `solver_color`; progress dots; solution
  feedback.
- Legal move enforcement; wrong move shows the correct continuation and marks the attempt.
- Hint 1 reveals the theme; hint 2 highlights the piece; hint 3 shows the first solver move
  (`moves[1]`). For authenticated play, each hint is recorded by the server before the
  attempt; guests record hints locally until the one-time claim. The attempt payload cannot
  set `hintsUsed`.
- Client validates moves for instant feedback; the server re-validates the full attempt
  when an account exists.
- Keyboard and screen-reader support.

**Filters and rating**
- Target rating (a centre value with a ±100 default band), themes, solver colour, and
  difficulty. There is no arbitrary min/max rating slider; the optional difficulty band
  resolves the bounds server-side.
- `color` means solver colour, not the original FEN active colour.
- Difficulty is a rating band relative to the target rating, clamped to 400–3500:
  - `easiest`: target − 500 to target − 300;
  - `easier`: target − 300 to target − 100;
  - `normal`: target − 100 to target + 100;
  - `harder`: target + 100 to target + 300;
  - `hardest`: target + 300 to target + 500.
  If the band is empty after clamping, widen by 100 and record the fallback.
- Next-puzzle selection is fast and random within the filter, using `random_bucket`.
- User rating starts at 1500 or the local skill-level default and updates with Elo, K = 32.
  For user rating `R`, puzzle rating `P`, and score `S`:
  `E = 1 / (1 + 10^((P - R) / 400))`;
  `R' = clamp(round_half_away_from_zero(R + 32 * (S - E)), 400, 3500)`.
  `S = 1.0` for a clean solve, `0.5` for a solve with at least one hint, and `0.0` for a
  failed attempt. Multiple hints do not reduce the score below 0.5.
- Every unique completed attempt is recorded once, solved or not. A failed attempt stores
  the correct solver prefix (or an empty array) and still updates the rating. The server
  derives `solved` from the replay, counts server-recorded hint events, and never accepts
  a client-supplied `hintsUsed` for an authenticated attempt. A duplicate attempt returns
  the original result and applies no second rating change; a retry is a new attempt.
- Rating is Gambition's own; never claim Lichess equivalence.
- Guests get a local rating and local history; the UI says it is stored on this device.
  Guest hint counts are submitted once at claim and recorded as `source = 'claim'` hint
  events before the server recomputes the rating; after claim, hints are server-recorded.

**Progress**
- Attempts, solved count, solve rate, current streak, longest streak, and theme breakdown.
- Daily puzzle: deterministic for the UTC date, same for everyone, cached. If no puzzle row
  exists for today's UTC date, show a clear "no daily puzzle today" state and never fall back
  to an arbitrary row. Timezone-boundary tests cover 23:59:59.999 and 00:00:00.000 UTC.
- History with filters and cursor pagination once accounts exist.
- Reset local progress with confirmation.

### 8.3 Acceptance criteria

- [ ] Ingest handles a 200k sample and the full dataset; counts and checksums are recorded.
- [ ] Every imported puzzle has a legal FEN and a legal setup/solution sequence.
- [ ] Explicit tests cover: FEN active colour ≠ solver colour; `moves[0]` legal from FEN;
      `moves[1]` is the solver's first move; the real `00008` fixture shows White to move
      after `f2g3`; wrong orientation, illegal setup/continuation, and solver payloads
      containing opponent moves are rejected.
- [ ] DailyDate conversion tests cover string-typed Unix milliseconds at UTC day
      boundaries, empty/zero/null, malformed values, and duplicate handling.
- [ ] Color filter returns only puzzles whose `solver_color` matches.
- [ ] Difficulty bands match the documented ranges and clamp/fallback deterministically.
- [ ] A user can solve, fail, hint, and retry; the result is recorded once.
- [ ] Puzzle selection meets the query budget on both sample and full datasets.
- [ ] Rating updates are deterministic and tested at boundaries.
- [ ] A clean solve uses `S=1`, a hinted solve uses `S=0.5`, and a failed attempt uses
      `S=0`; multiple hints do not reduce the score further; `00008` from 1500 is 1529
      clean, 1513 hinted, and 1497 failed.
- [ ] Authenticated hints are server-recorded before the attempt; supplying `hintsUsed`
      in the attempt payload is rejected; duplicate attempts do not double-rate.
- [ ] Guest progress survives reload; local reset works.
- [ ] Theme descriptions are original; attribution is visible.
- [ ] No puzzle data is committed to git.

### 8.4 Out of scope

Puzzle rush, leaderboards, custom collections, cloud history, social features.

---

## 9. Milestone 6 — Learning Academy

### 9.1 Goal

A beginner-to-club curriculum that teaches with short readings, real positions, and
exercises that give verified feedback. All skill levels may use the product, but v0.1 does
not promise an expert/master path.

### 9.2 Features

**Paths and lessons**
- Three paths: Foundations (beginner), Tactical Vision (intermediate), Plans & Openings
  (intermediate to club, roughly 800–1800).
- Target 30 lessons and 100 exercises; launch gate is 24 lessons and 80 exercises if
  quality review requires trimming.
- Each lesson: title, level, estimated minutes, objectives, short MDX reading, 1–4
  diagrams, 2–5 exercises, and a summary.
- Lessons are accessible in any order; the path shows a recommended sequence.
- Progress: not started, in progress, completed, stars 0–3.
- Stars: 3 = all exercises correct first try with no hints; 2 = completed with at most two
  retries/hints; 1 = completed. Stars are per lesson and shown as text plus shape.

**Exercises**
- `findBestMove`: play the expected move or an accepted alternative.
- `identifyMotif`: choose the motif that the validator has verified.
- `legalMoves`: select all legal moves in a position.
- `mateInN`: play a forced mate line; every move is validated.
- Immediate feedback: correct, try again, or show the explanation.
- Explanations use the same fact engine as Analysis where a fact applies; otherwise a
  reviewed static explanation with validated evidence.
- No engine required to complete a lesson.

**Content quality**
- MDX with a whitelisted component set: Board, MoveSequence, Exercise, Diagram, Callout,
  KeyIdea, Position.
- JSON exercise schema validated in CI: legal FEN, legal solution, accepted alternatives,
  mate line, fact evidence, required metadata, internal links.
- Human review of every lesson's chess claims.
- Original prose; no copied course text.

### 9.3 Acceptance criteria

- [ ] All paths, lessons, and exercises validate in CI.
- [ ] A beginner can complete the first path without knowing notation.
- [ ] Every exercise gives immediate, specific feedback and can be retried.
- [ ] Stars persist locally and can be reset.
- [ ] Keyboard and screen-reader users can complete exercises.
- [ ] Lesson pages meet performance and accessibility budgets.
- [ ] No lesson contains an unsupported chess claim.
- [ ] Content review sign-off is recorded for each lesson.

### 9.4 Out of scope

User-generated lessons, coaching, classrooms, certificates, leaderboards, translations.

---

## 10. Milestone 7 — Accounts

### 10.1 Goal

Make progress durable across devices without losing the work done before accounts existed.

### 10.2 Features

**Authentication**
- Email/password registration and sign-in with Better Auth.
- Better Auth's base schema is generated by its CLI against the pinned library version;
  Gambition's custom `user` fields are declared through its supported `additionalFields`
  mechanism, then the Drizzle migration is generated and reviewed.
- Email verification and password reset through a configurable email adapter. Local
  development uses Mailpit from this milestone; production uses SMTP configured by
  environment.
- Session management: list and revoke sessions, sign out everywhere.
- Secure cookies, origin checks, rate limits, and generic error messages that do not
  reveal whether an email exists.
- No OAuth, passkeys, or 2FA in v0.1.

**Profile and settings**
- Display name and skill level: beginner, intermediate, advanced. The choice is local from
  milestone 1 and is claimed here.
- All skill levels are welcome. v0.1 lessons target beginner-to-club players (roughly
  800–1800); there is no expert/master curriculum, and the UI does not imply one.
- Skill level sets the initial puzzle rating and lesson recommendations; it can be changed.
- Settings sync: theme, board theme, piece set, sound, animation, coordinates, engine
  depth, MultiPV, eval bar, reduced motion.
- Legal acceptance recorded with document version and timestamp.

**Progress**
- Lesson progress and stars, path progress, puzzle attempts, puzzle rating, daily activity.
- Saved positions and saved analyses.
- One-time claim of local data after sign-in:
  - the request requires `Idempotency-Key`, stored with its request hash and response in
    `idempotency_keys`; a repeat returns the stored result;
  - client-generated IDs make individual records idempotent as well;
  - the server validates every FEN, PGN, move, and solution;
  - claimed guest hint counts are validated 0–3 and recorded as `source = 'claim'` hint
    events before the rating replay; this is the only client-reported hint path;
  - puzzle rating is recomputed from claimed attempts, never trusted from the client;
  - limits: 200 positions, 50 analyses, 1,000 puzzle attempts, 5 MB payload;
  - the local copy is kept until the user confirms.
- After the claim, the server is the source of truth. Offline analysis still works, but
  account saves require connectivity and show a clear state.

**Data rights**
- Export all account data as JSON, including profile, settings, progress, positions,
  analyses, and attempts.
- Delete the account with password confirmation and a typed phrase; cascade deletion;
  immediate sign-out. The UI recommends exporting first.
- Privacy policy and terms in plain language.

### 10.3 Acceptance criteria

- [ ] Sign-up, verification, sign-in, sign-out, reset, and session revocation work.
- [ ] A user can claim local progress and see the same stars, positions, analyses, and
      puzzle rating after signing in on another device.
- [ ] Claiming twice with the same data does not duplicate records, including after a server
      restart or a concurrent repeat.
- [ ] Reusing an idempotency key with a different body is rejected.
- [ ] The server rejects tampered ratings, illegal moves, and malformed PGN/FEN.
- [ ] Settings sync across devices.
- [ ] Export produces a complete, valid JSON file.
- [ ] Deletion removes the account and all owned rows; a second sign-in fails.
- [ ] Auth rate limits and session security tests pass.
- [ ] No email address is exposed to another user.

### 10.4 Out of scope

OAuth, passkeys, 2FA, public profiles, social features, email marketing, admin UI.

---

## 11. Content plan

| Content | v0.1 target | Owner |
|---|---|---|
| Opening catalogue | 3,865 CC0 baseline data rows (3,870 TSV lines incl. headers) | Generated + validated |
| Curated opening notes | 20 openings, original | Human + engine review |
| Puzzles | Full DB or 200k dev sample | Generated + validated |
| Puzzle theme descriptions | All displayed themes | Original writing |
| Learning paths | 3 | Human |
| Lessons | 30 target / 24 minimum | Human, AI-assisted drafts |
| Exercises | 100 target / 80 minimum | Human, validator |
| Golden review corpus | 120 positions | Human + engine fixtures |
| Legal pages | Terms, privacy, licences | Human review |

AI may draft prose and exercises. A human must review the chess content and the validator
must pass. No AI-only chess content ships.

---

## 12. Metrics

Metrics are collected without third-party trackers. Logged-in aggregate counts come from
`daily_activity`; anonymous behaviour is not individually tracked. No advertising IDs, no
cross-site pixels.

**Activation**
- First lesson completed or first puzzle attempted within 24 hours.
- First review completed.

**Engagement**
- Lessons completed per active user per week.
- Puzzles attempted and solved per active user per week.
- Games reviewed per active user per month.
- Opening pages viewed per session.

**Retention**
- D7 and D30 return rate for accounts.
- Streak length distribution (reported as a distribution, not a pressure mechanic).

**Quality**
- Explanation helpfulness (in-product 3-point rating on reviews, optional).
- Fact validator rejection rate (engineering health).
- Review completion rate and abandonment point.
- Puzzle rating calibration: expected solve rate vs actual by rating band.

**Performance and cost**
- LCP, INP, CLS p75.
- API p95.
- Engine load failure rate.
- Monthly infrastructure cost per 1,000 active users (target: near zero at MVP).

---

## 13. Release criteria for v0.1

- [ ] All seven milestones accepted.
- [ ] No P0/P1 defects; no known data-loss path.
- [ ] Local-first flow and account claim verified on fresh and returning browsers.
- [ ] Full test suite green: unit, property, golden, integration, E2E, accessibility.
- [ ] Performance budgets met on desktop, mid-range mobile, and the low-end device matrix,
      with benchmark records in `BENCHMARKS.md`.
- [ ] Security checklist complete: auth, CSRF, XSS, SQL injection, SSRF, rate limits,
      PGN/FEN limits, dependency audit.
- [ ] Licence audit complete: AGPL notices, source link, third-party notices, dataset
      provenance, no copied assets.
- [ ] Backups and restore documented; a restore drill passes on a local copy.
- [ ] Content QA: every lesson reviewed; every displayed explanation validated.
- [ ] Documentation updated: architecture, schema, API, design, licensing, roadmap,
      decisions, agent rules.
- [ ] No v0.2 feature is visible or half-built.

---

## 14. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Explanations feel shallow or wrong | High | Fact schema, validator, golden corpus, honest fallback, human review |
| Engine too slow on low-end devices | High | Lite engine, adaptive depth, progressive UI, cache, mobile caps |
| Content authoring takes longer than code | High | Start content early, reuse facts, minimum launch gate, AI drafts with human review |
| Scope creep | High | Milestone gates, explicit non-goals, no placeholder features |
| Local-to-account migration loses data | High | Idempotent claim, server validation, keep local copy, tests |
| Puzzle import is slow or corrupt | Medium | Staging table, validation, checksums, sample mode, resumable import |
| Lichess explorer requires OAuth | Low | Deferred from v0.1; catalogue works without it; no token dependency |
| Opening baseline mistaken for a complete tree | Medium | Scope note in UI/docs, curated lines separate, graph/transposition model, tests |
| Licence or attribution mistake | High | Licence inventory, CI check, notices, no copied assets |
| Accessibility retrofit | High | Board keyboard/screen-reader work in milestone 1, axe in CI |
| Single developer bus factor | High | ADRs, AGENTS.md, tests, runbooks, documented restore |

---

## 15. Definition of done (per feature)

A feature is done when:

1. It works end-to-end on desktop and mobile.
2. It has automated tests at the right level.
3. It has no fake state: loading, empty, error, and offline states are real.
4. It is keyboard operable and announced by a screen reader where relevant.
5. It meets the performance budget or has a documented exception.
6. It has no unlicensed asset, copied text, or missing attribution.
7. It is documented in the relevant project document.
8. It does not introduce a v0.2 dependency.
9. It has been reviewed against the milestone acceptance criteria.

---

## 16. Post-v0.2 Future Play, Customisation & Fair Play Vision (Unscheduled)

> **Status:** Future product proposal (post-v0.2). None of the capabilities below are part
> of v0.1 (Milestones 1–7) or v0.2. No delivery dates are promised, no paid hosting or
> external services are selected, and no navigation or code stubs may appear in v0.1.

### 16.1 Future Play Experience

- **Game modes:** Bullet, Blitz, Rapid, Daily correspondence chess, and Custom time controls.
- **Ways to play:**
  - Online matchmaking against human opponents.
  - Direct challenges to friends, private invitation links, and custom challenges.
  - Play against Stockfish at selectable difficulty levels.
  - Local two-player pass-and-play.
  - Future tournaments and arenas.
- **Matchmaking and challenge settings:**
  - Rated and unrated games; colour preference (Random, White, or Black).
  - Opponent rating filters: minimum/maximum opponent rating, rating difference preferences,
    custom rating ranges, and automatic matchmaking range expansion. Rating ranges filter
    opponent preference only and never allow players to assign their own rating.
  - Preset and custom time controls, challenge expiration/cancellation, and saved challenge
    presets.
- **Independent ratings (unresolved):** Independent rating categories for Bullet, Blitz,
  Rapid, and Daily. The exact rating algorithm (e.g., Glicko-2 vs. Elo) is an **unresolved
  technical decision** to be researched before implementation; no formula is prematurely
  locked.
- **Online game capabilities:** Authoritative server-side move validation, real-time game
  communication, server-controlled chess clocks, resignation and draw offers, rematches,
  reconnection and interrupted-game recovery, persistent game history, matchmaking fairness,
  and Daily game deadlines and notifications.

### 16.2 Future Board & Piece Customisation

- **v0.1 baseline preserved:** v0.1 ships exactly five fixed board presets and three licensed
  piece sets.
- **v0.3+ expansion:** Additional board themes, additional licensed piece sets, custom light
  and dark square colours, and personal saved themes, alongside coordinates, orientation/flip,
  legal move indicators, last-move/check highlights, user arrows/circles, sound, animation,
  and reduced-motion preferences.
- **Presentation-only invariant:** Board and piece preferences are strictly client/profile
  presentation settings. They must never alter game state or the opponent's board appearance.

### 16.3 Future Fair Play & Anti-Cheat System

- **Gameplay integrity:** Server-side legal move and chess clock validation, protection
  against forged or reordered moves, reliable game-state persistence, and prevention of
  replay and request manipulation.
- **Multi-signal cheating detection:** Evaluates long-term patterns across multiple signals,
  including unusually strong engine-like move choices across games, statistical move-quality
  patterns in game context, move-timing and thinking-time patterns, sudden and sustained
  performance changes, suspicious rating progression, engine-assisted play, human
  assistance and account sharing, bot behaviour, sandbagging, rating manipulation, collusion,
  and multi-account abuse.
  - **Safeguards:** Accuracy percentage is never standalone proof. No player is
    automatically punished for one suspicious move or one unusual game. Detection
    thresholds, signal weights, and sensitive implementation details remain private. Automated
    risk scoring is strictly separated from a final finding of misconduct, with human review,
    appeals, and accounting for false positives and unusual legitimate styles.
- **Tab and focus monitoring:**
  - During future **rated live human games** only, Gambition may record limited browser
    `visibilitychange` and focus-loss events.
  - Monitoring must be clearly disclosed in the Fair Play policy and privacy notice, and
    record only the minimum necessary event metadata.
  - Focus loss or hidden-tab events are treated strictly as a **weak contextual signal**,
    never proof of cheating and never the sole basis for a ban or penalty. Evaluation must
    account for mobile app switching, browser minimisation, OS interruptions, and
    accessibility needs.
  - **Technical limits:** Browser Visibility APIs can only report whether Gambition's own
    document is visible or hidden; they cannot inspect other tabs or running OS processes.
- **Strict privacy restrictions:** Gambition will **not** implement keylogging, covert screen
  recording, unannounced camera monitoring, secret collection of other-tab content, or
  unauthorised process scanning. Any future intensive tournament proctoring would be a
  separate opt-in system with explicit notice, consent, security, and privacy controls.
- **Fair Play governance & mode-specific rules:**
  - **Rated live human games:** No engines, opening databases, tablebases, or outside human
    assistance.
  - **Daily correspondence chess:** Separate rules (to be finalised before launch) defining
    explicitly whether/when opening books or non-engine reference materials are permitted,
    while prohibiting engine move generation.
  - **Learning, completed-game review, and Studio/Analysis:** Engines, opening references,
    and study tools are permitted and central to the experience.
  - **Workflow:** Opponent reporting, investigation workflows, human review of uncertain
    cases, appeals, proportionate enforcement, rating corrections where appropriate, and
    strict data retention and access controls.
