# Gambition — Roadmap

Version: 0.1 (MVP)
Date: 2026-12-06
Revised: 2026-12-12
Status: approved sequence

---

## 1. How this roadmap works

v0.1 is built in seven milestones, in the approved order:

1. Foundation
2. Position Studio
3. Analysis Engine
4. Opening Academy
5. Puzzle Academy
6. Learning Academy
7. Accounts

A milestone is complete only when its acceptance gate passes. The next milestone does not
start because the previous one is "mostly done". Breadth is not a reason to lower quality.

The estimates below are for **one developer working full-time**, with AI coding assistance
and human review. They are ranges, not promises. Part-time work scales roughly linearly.
Content authoring is the largest uncertainty and is called out separately.

No deployment happens in v0.1. Hosting is evaluated after the MVP is functional.

---

## 2. Timeline summary

| # | Milestone | Full-time estimate | Main risk |
|---|---|---|---|
| 1 | Foundation | 3–4 weeks | Board accessibility; design system scope |
| 2 | Position Studio | 3 weeks | Engine lifecycle; FEN legality edge cases |
| 3 | Analysis Engine | 7–9 weeks | Explanation quality; detector correctness; performance |
| 4 | Opening Academy | 3 weeks | Baseline graph scope; classification modes; curated provenance |
| 5 | Puzzle Academy | 4 weeks | Ingest orientation; random selection at scale; daily-date edges |
| 6 | Learning Academy | 8–10 weeks | Content authoring; exercise validation |
| 7 | Accounts | 4 weeks | Local claim correctness; auth security |
| **Total** | | **32–37 weeks** | |

Add a 15–20% buffer for integration, content review, and the unexpected: **37–44 weeks**
full-time, roughly 9–11 months. At 20 hours/week, expect 16–20 months. AI assistance helps
with implementation, tests, and drafts; it does not remove review, chess validation, or
content work.

The critical path is **Analysis Engine quality and Learning Academy content**, not the
number of screens.

---

## 3. Milestone 1 — Foundation

**Duration:** 3–4 weeks

### Goal

A real app shell, a distinctive design system, a correct chess core, and an accessible
board that every later milestone can reuse.

### Build

- pnpm workspace, TypeScript strict, ESLint/Prettier, Vitest, Playwright, CI.
- Next.js App Router shell, masthead, Spine navigation, page header, footer, light/dark.
- Design tokens, typography, primitives, board themes, piece sets. Keep the fixed brand
  palette (Forest `#12382F`, Paper `#F3F0E7`, Ink `#191C1A`, Copper `#A56D4E`) separate
  from the accessible UI surface tokens.
- `packages/chess` wrapper over chessops: rules, FEN, PGN, SAN/UCI, game tree.
- chessground React wrapper: click/drag, legal moves, promotion, arrows, flip, sounds.
- Keyboard board navigation and screen-reader announcements.
- Study board page for FEN/PGN paste, navigation, copy, and flip.
- Local preferences in IndexedDB, including a skill-level choice (`beginner`,
  `intermediate`, `advanced`) that sets later puzzle defaults and lesson recommendations.
- Error boundary, 404, loading states, licence/source links.

### Tests and gates

- Unit tests for every legal-move rule and FEN/PGN round-trip.
- Property tests for FEN/PGN invariants.
- E2E: play a legal game, import/export PGN, paste FEN, flip, keyboard move.
- Axe on the shell and study board; manual screen-reader pass.
- Lighthouse budgets on the study board.
- All five fixed board presets and three licensed piece sets render correctly; no custom
  colour editor or upload control exists.
- Licence notices and source link present.
- No navigation item for an unimplemented feature.

### Exit criteria

- [ ] A new user can use the board without instructions.
- [ ] Illegal moves and invalid FENs are rejected with specific messages.
- [ ] Keyboard-only play works; announcements are correct.
- [ ] CI is green and the app builds from a clean checkout.
- [ ] The design system is documented and used consistently.

### Out of scope

Editor, engine, review, openings, puzzles, lessons, accounts.

---

## 4. Milestone 2 — Position Studio

**Duration:** 3 weeks

### Goal

Compose, validate, analyze, and save a position locally, with an engine that never freezes
the UI.

### Build

- Board editor: palette, place/move/remove, side to move, castling, en passant, clocks.
- Undo/redo, clear, reset, copy/paste FEN.
- Validation rules and inline errors.
- Stockfish.js 19.0.2 candidate `lite-single` worker: verify the exact package/build,
  GPL-3.0 licence/source, size and SHA-256 before pinning; then load, ready, search, stop,
  restart, and error recovery.
- Depth/MultiPV controls, eval bar, PV lines, best-move arrow.
- IndexedDB engine cache and saved positions.
- Position list: search, rename, duplicate, delete, export.
- Local-storage notice and JSON backup.

### Tests and gates

- Validation unit tests for every rule and edge case.
- Engine candidate verification: exact npm package/build (`lite-single`), GPL-3.0 licence
  and source offer, file size, SHA-256, and provenance record. Do not pin a candidate that
  has not passed this gate.
- Engine wrapper tests: protocol sequencing, cancellation, crash recovery, cache keys.
- E2E: build a position, analyze, stop, save, reload, export.
- Real-device benchmark run on the `PRODUCT_SPEC.md` §3.3 matrix: load time, cancel-to-idle,
  tab suspend/discard recovery, peak JS/WASM memory, and battery drain per 10 minutes.
  Results are recorded in `BENCHMARKS.md`; no claim is made before measurement.
- Mobile Safari/Chrome smoke test for WASM memory.
- No main-thread block during search; INP budget met.

### Exit criteria

- [ ] A legal position can be built from an empty board and analyzed.
- [ ] Invalid positions cannot be analyzed and explain why.
- [ ] Stop/restart works repeatedly without leaking workers.
- [ ] Saved positions survive reload and export correctly.
- [ ] A worker crash recovers without a page reload.
- [ ] The Stockfish.js 19.0.2 candidate is verified and pinned with its exact build,
      licence, and SHA-256.

### Out of scope

Game review, opening classification, accounts, server storage, sharing.

---

## 5. Milestone 3 — Analysis Engine

**Duration:** 7–9 weeks

This is the differentiator. Do not compress it.

### Goal

Review a game and explain the important moments with verified facts, not invented prose.

### Build

- PGN paste/upload, headers, comments, variations, limits and errors.
- One-eval-per-position engine pass, quick and deep budgets.
- Opening classification: exact EPD for a bare FEN; replay and backward walk for a supplied
  move history, using the milestone 4 graph shape (a minimal EPD index may be generated
  early without the Opening Academy UI).
- Win-probability conversion, primary move grades, separate contextual tags, and the
  win-chance-retention summary.
- Eval graph, move list, best move, PV, progressive results.
- **Validated core detectors:** mate, hanging piece, fork, pin, discovered attack, and
  promotion. Skewer, remove-defender, back-rank, trapped-piece, zwischenzug, and positional
  strategy detectors are deferred until the core subset meets its targets.
- Fact schema, evidence, counterfactual evidence for causal claims, validator, salience,
  typed templates.
- Honest fallback; no promise of deep strategic explanation.
- Local save, JSON/Markdown export, PGN export.
- Golden corpus of at least 120 positions and detector precision/recall tests.
- Performance calibration on the full device matrix, including a low-end Android device.

### Tests and gates

- Golden facts and explanation snapshots.
- Detector precision/recall against the targets in `PRODUCT_SPEC.md` §6.2, with negative
  fixtures for every detector.
- Tampered-evidence rejection tests.
- Causal-template linter: causal wording is rejected without a replayed counterfactual.
- Grade/tag boundary tests; a sacrifice tag never changes the grade or implies soundness.
- Book-grade regression: a known pre-move EPD plus a legal move that is not a known
  outgoing edge is not `book` and has no `opening` tag; a known edge is `book`.
- Opening classification tests for exact-FEN miss and history walk-back.
- Engine cancellation and re-run tests.
- Quick review of 40 moves under 60 seconds on the reference laptop; deep review under
  3 minutes.
- Low-end device benchmark: load, quick review, cancel-to-idle, tab discard/recovery,
  memory, and battery drain recorded in `BENCHMARKS.md`.
- Manual review of 20 real games: no unsupported claim; explanations judged useful.
- No "brilliant", conventional accuracy score, or copied taxonomy.

### Exit criteria

- [ ] A user can paste a PGN and understand the three most important moments.
- [ ] Every rendered fact has validated evidence and, for causal wording, a replayed
      counterfactual.
- [ ] Core detector precision/recall targets pass; deferred detectors are absent.
- [ ] The fallback is honest and visible.
- [ ] Performance budgets and low-end device benchmarks are met or a documented exception
      is approved.
- [ ] The golden corpus passes in CI.

### Out of scope

Imports, cloud library, sharing, server analysis, LLM paraphrasing, deferred detectors, and
strategic prose beyond validated tactical facts.

---

## 6. Milestone 4 — Opening Academy

**Duration:** 3 weeks

### Goal

A searchable, readable reference built on a clearly scoped baseline opening graph, with
curated lines and exact/history classification. No live explorer statistics in v0.1.

### Build

- Commit the three-column CC0 TSVs (`eco`, `name`, `pgn`) with provenance; record 3,870
  lines including headers and 3,865 data rows; derive UCI and canonical EPD with chessops;
  generate a validated JSON catalogue and EPD graph at build time.
- Catalogue search by name, ECO, and moves; ECO filter.
- Opening detail: board, move list, incoming/outgoing graph links, transposition links,
  original notes only where curated.
- Classification: FEN-only exact EPD; supplied PGN/UCI history replayed and walked backward.
  Return `mode` and matched `ply`; never guess.
- Curated lines stored separately with per-record provenance, engine check, and human review.
- 20 curated opening notes, human-reviewed and labelled as editorial additions.
- No explorer proxy, explorer table, placeholder, or external call.

### Tests and gates

- Dataset validation for every row; line counts and data-row counts are distinguished.
- EPD normalization tests: halfmove/fullmove counters ignored; illegal en passant target
  normalized to `-`; legal en passant retained; different move orders merge at one EPD.
- Classification tests: exact-EPD hit/miss for FEN; history walk-back; illegal history;
  mode and ply.
- Graph tests: multiple incoming/outgoing edges and transpositions, never a forced single
  parent.
- Curated provenance validation; baseline counts unchanged by curated lines.
- E2E: search, open, classify from FEN, classify from history, follow a transposition.
- Performance: catalogue page and detail page budgets.
- No copied Lichess UI text, assets, or live explorer data.

### Exit criteria

- [ ] All 3,865 baseline data rows validate and appear in search.
- [ ] FEN-only classification is exact and returns no match for unknown positions.
- [ ] History classification reports `mode: "history"` and the correct matched ply.
- [ ] Transpositions display as graph links, not one invented parent.
- [ ] Curated lines have complete provenance and do not alter the baseline.
- [ ] No explorer call or placeholder exists.
- [ ] Opening pages are indexable and mobile-friendly.
- [ ] Attribution is visible.

### Out of scope

Live opening explorer statistics (OAuth required), repertoire builder, FSRS, public
repertoires, drills, user notes.

---

## 7. Milestone 5 — Puzzle Academy

**Duration:** 4 weeks

### Goal

A real puzzle trainer with licensed data, fast selection, transparent rating, and local
progress.

### Build

- PostgreSQL schema and migrations for puzzles.
- Streaming ingest with `zstd`, CSV parse, chessops validation, staging + upsert.
- Correct orientation: CSV FEN before setup; `moves[0]` setup; `moves[1]` solver's first
  move; compute and index `solver_color` from the side to move after the setup.
- `DailyDate` string-typed Unix-ms → UTC date conversion; null handling; deterministic
  duplicate resolution.
- Sample mode (~200k) and full mode (6.2M); provenance and checksums.
- Puzzle API: next, by ID, daily.
- Puzzle UI: setup move, solving, feedback, hints, progress dots, solver-colour turn.
- Filters: rating, themes, solver colour, and the five difficulty bands.
- Indexes for `(random_bucket, solver_color, rating)` and theme GIN.
- Elo rating and local guest rating with K = 32: `S = 1` clean, `S = 0.5` with at least
  one hint, `S = 0` failed; multiple hints do not reduce the score further.
- Local guest hint events keyed by `clientAttemptId`; every unique attempt is recorded once,
  solved or not, and a retry uses a new ID.
- Attempt history, stats, theme solve rate, daily puzzle.
- Original theme descriptions and attribution.

### Tests and gates

- Ingest sample and full dataset; counts and rejects recorded.
- Orientation fixtures: the real Lichess `00008` row; FEN active colour differs from solver
  colour; `moves[0]` setup; `moves[1]` solver; board after setup shows the solver to move;
  wrong orientation, illegal setup/continuation, and solver payloads containing opponent
  moves rejected.
- DailyDate tests: string-typed UTC 23:59:59.999 and 00:00:00.000 boundaries, zero/null,
  malformed value, and duplicate non-null dates.
- Query plan and timing for selection with and without colour/difficulty on both sizes.
- Difficulty-band boundary and clamping tests.
- Target-rating boundary tests (400 and 3500).
- Rating tests: clean/hinted/failed scores, K = 32, rounding, clamping, `00008` from 1500
  to 1529 clean, 1513 hinted, and 1497 failed; duplicate attempts do not double-rate.
- E2E: solve, fail, hint, retry, reload, reset.
- Accessibility of puzzle board and feedback.
- No puzzle data committed to git.

### Exit criteria

- [ ] Imported puzzles are legal and complete, with setup/solution orientation verified.
- [ ] Solver-colour and difficulty filters match the documented semantics.
- [ ] DailyDate converts to the correct UTC date; null/duplicate handling is tested.
- [ ] Selection meets the query budget.
- [ ] Guest progress survives reload.
- [ ] Rating is deterministic and server-ready, including the half-credit hint rule.
- [ ] Daily puzzle is stable for the UTC date, and a missing date returns a clear state.

### Out of scope

Puzzle rush, leaderboards, custom collections, cloud history.

---

## 8. Milestone 6 — Learning Academy

**Duration:** 8–10 weeks

Content is the long pole. Start drafting during milestone 3, but do not build the lesson
feature before its milestone.

### Goal

Three paths that take a beginner to confident club play, with exercises that give
verified feedback. All skill levels may use the product, but the v0.1 curriculum is
explicitly beginner-to-club (roughly 800–1800); there is no expert/master path.

### Build

- Path and lesson content schema; MDX components; JSON exercises.
- Exercise engine: findBestMove, identifyMotif, legalMoves, mateInN.
- Immediate feedback, retries, hints, explanations.
- Stars and lesson/path progress in IndexedDB.
- Content validator in CI.
- Three paths, 30 lessons target (24 minimum), 100 exercises target (80 minimum).
- Human review of every lesson; fact evidence for tactical claims.
- Accessibility and mobile layout for reading and exercises.

### Tests and gates

- Validator: FEN, solutions, alternatives, mate lines, evidence, links, metadata.
- E2E: complete a lesson, fail and retry, earn stars, reset progress.
- Keyboard-only exercise completion; screen-reader pass.
- Content review sign-off per lesson.
- No unsupported chess claim.

### Exit criteria

- [ ] All content validates in CI.
- [ ] A beginner can complete Foundations without notation knowledge.
- [ ] Feedback is specific and retryable.
- [ ] Stars persist and reset correctly.
- [ ] Launch gate content is reviewed and signed off.

### Out of scope

User lessons, coaching, classrooms, certificates, translations.

---

## 9. Milestone 7 — Accounts

**Duration:** 4 weeks

### Goal

Durable, cross-device progress without losing the local work from milestones 1–6.

### Build

- Better Auth with Drizzle: email/password, verification, reset, sessions. Generate the
  base schema with the pinned Better Auth CLI; add custom fields through `additionalFields`;
  review the generated migration.
- Mailpit in development from this milestone; SMTP adapter for deployment.
- Profile and skill level; claim the local skill choice.
- Settings sync.
- Lesson/path progress, puzzle attempts, puzzle stats, saved positions, saved analyses.
- `puzzle_hint_events` and `POST /puzzles/{id}/hints`; the attempt endpoint derives
  `hintsUsed` from server events and rejects a client-supplied field.
- `idempotency_keys` storage for the claim endpoint, plus unique client IDs for attempts.
- Claim-local endpoint with validation, idempotency, rating recomputation.
- Export and delete account.
- Legal acceptance.
- Security tests and rate limits.

### Tests and gates

- Auth integration tests: signup, verify, login, logout, reset, revoke.
- Generated Better Auth schema matches the pinned version; custom fields are present.
- Claim tests: fresh, duplicate, tampered, oversized, partial rejection, repeated
  `Idempotency-Key`, reused key with a different body, concurrent duplicate requests.
- Cross-device sync test.
- Export/delete tests, including cascade and idempotency-key cleanup.
- Hint-event tests: sequential levels, idempotent repeats, skip rejection, post-attempt
  rejection, cross-puzzle events not counting toward an attempt, and attempt-rating use of
  the server count; a request that supplies `hintsUsed` is rejected.
- Claim hint tests: guest counts 0–3 become `source = 'claim'` events before the rating
  replay.
- Auth rate limits and session security.
- No email enumeration.

### Exit criteria

- [ ] A user can claim local progress and see it on another device.
- [ ] Claim is idempotent across restarts and rejects tampered chess data.
- [ ] Settings and skill level sync.
- [ ] Export is complete; deletion cascades.
- [ ] Security checklist passes.

### Out of scope

OAuth, passkeys, 2FA, public profiles, social features, admin UI.

---

## 10. Cross-cutting work

These run through every milestone; they are not a separate phase.

### 10.1 Testing

- Unit and property tests for chess logic.
- Golden tests for facts and explanations, with detector precision/recall.
- Integration tests against real PostgreSQL from milestone 5.
- E2E for critical flows.
- Idempotency, puzzle orientation, DailyDate, and opening classification mode tests.
- Accessibility checks in CI and manual review.
- Performance budgets, bundle checks, and the low-end device matrix.

### 10.2 Documentation

Update the root `AGENTS.md` and the eight project documents under `docs/` in the same pull
request as the behaviour change. Record new decisions as ADRs. Keep the root `AGENTS.md`
current so AI agents do not relearn traps.

### 10.3 Content

- Opening notes: 20.
- Lesson content: 3 paths, 30 lessons, 100 exercises.
- Theme descriptions: all displayed puzzle themes.
- Golden review corpus: 120 positions.
- Legal pages: terms, privacy, licences.

### 10.4 Licence and provenance

- Update notices on every dependency or dataset change.
- Run the licence scan before every milestone gate.
- Record dataset checksums and versions.

---

## 11. Release gate for v0.1

- [ ] All seven milestones accepted.
- [ ] No P0/P1 defects; no known data-loss path.
- [ ] Local-first flow and account claim tested on fresh and returning browsers.
- [ ] Full test suite green.
- [ ] Performance budgets met on desktop, mid-range mobile, and the low-end device matrix;
      benchmark records exist.
- [ ] Security checklist complete.
- [ ] Licence and provenance audit complete, including baseline/curated opening counts.
- [ ] Content QA complete.
- [ ] Backups and restore documented and drilled locally.
- [ ] Documentation current.
- [ ] No v0.2 feature visible or half-built.

Only then evaluate hosting. Free options include Cloudflare plus Neon, or a small free/paid
VPS if the full puzzle database and background jobs justify it. No hosting choice is made
before the gate.

---

## 12. v0.2 backlog (not scheduled)

Ordered by likely value:

1. Lichess OAuth import and Chess.com public import.
2. User-authorised Lichess opening explorer (OAuth + PKCE, consent, encrypted per-user
   tokens, scope confirmation, privacy review).
3. Game library and cloud sync.
4. Repertoire builder and FSRS trainer.
5. Unlisted repertoire sharing.
6. OAuth sign-in, passkeys, 2FA.
7. Optional server analysis queue for low-end devices.
8. Admin content tools.
9. Puzzle rush and custom collections.
10. Additional languages.
11. Original Gambition piece set.

Each v0.2 item needs its own spec, licence review, and ADR.

---

## 12.1 Post-v0.2 future horizon (v0.3+, unscheduled)

The following major product areas are planned for after v0.2. They carry **no delivery
dates**, must not delay v0.1 Milestones 1–7, and do not select paid hosting or services
prematurely:

1. **Expanded Board & Piece Customisation** (v0.3+): Custom light/dark square colours,
   personal saved themes, and additional licensed piece sets and board themes (presentation-
   only; v0.1 remains fixed at 5 presets and 3 piece sets).
2. **Play Experience** (v0.3+): Local pass-and-play, Stockfish bot play at selectable
   difficulty levels, online human matchmaking, direct/private/custom challenges,
   independent Bullet/Blitz/Rapid/Daily rating categories (rating algorithm to be
   researched before implementation), authoritative clocks/moves, and future
   tournaments/arenas.
3. **Fair Play & Anti-Cheat System** (v0.3+): Multi-signal detection, disclosed minimal
   visibility/focus telemetry during rated live human games, mode-specific assistance rules,
   human review, appeals, proportionate enforcement, and rating corrections.

Each post-v0.2 area requires its own specification, privacy/licence review, and ADRs before
implementation begins.

---

## 13. Cut lines

If the schedule slips, cut breadth, not explanation quality:

- Reduce lessons from 30 to 24 and exercises from 100 to 80, with the same review bar.
- Reduce curated opening notes from 20 to 10.
- Reduce golden corpus from 120 to 100 positions, but keep detector targets.
- Defer the Markdown export; keep JSON and PGN.
- Defer the daily puzzle if the deterministic selection is not solid.

Do not cut:

- Fact validation or the honest fallback.
- Board accessibility.
- Auth security.
- Licence notices.
- Tests for data-loss paths.
- The local-to-account claim.

---

## 14. Operating assumptions

- One developer, Linux, ~8 GB RAM, free AI coding models, no paid subscriptions.
- Primary runtime is Node.js 26 Active LTS. Node 24 is a documented fallback only if a
  pinned dependency fails on Node 26; CI tests the primary suite on Node 26 and keeps a
  compatibility job on Node 24 while the fallback is needed.
- Milestones 1–4 need no PostgreSQL or Mailpit. Milestone 6 remains content plus local
  progress and adds no infrastructure. Development uses Docker Compose for PostgreSQL from
  milestone 5 and Mailpit from milestone 7; no cloud services.
- AI may draft code, tests, and content, but a human reviews chess claims and security.
- Each milestone ends with a demo, a test report, and a short retro.
- Estimates are revisited after milestones 1 and 3, when the real velocity is known.
