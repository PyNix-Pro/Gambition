# Gambition — Agent Guide

Audience: AI coding agents and human contributors working in this repository.
Status: normative for v0.1.
Revised: 2026-12-12
Read first: `docs/PRODUCT_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`.

---

## 1. What this project is

Gambition is a free, AGPL-3.0 chess study platform. v0.1 is built in seven milestones, in
order:

1. Foundation
2. Position Studio
3. Analysis Engine
4. Opening Academy
5. Puzzle Academy
6. Learning Academy
7. Accounts

A milestone must be complete and tested before the next begins. Do not start v0.2 work.
Do not build placeholder features. Do not deploy anything.

The differentiator is **verified chess explanations**: every claim is a typed fact with
evidence that is replayed and re-detected before it reaches the user. No LLM is allowed to
invent chess facts.

---

## 2. Repository map

```text
AGENTS.md                  agent guide (repository root)
apps/web/
  src/app/                 routes, layouts, route handlers
  src/components/          app-specific components
  src/lib/                 client utilities, IndexedDB adapters
  src/server/              server-only services and repositories
  public/engine/           vendored Stockfish (generated; do not edit)
  public/fonts/            self-hosted fonts + OFL licences
packages/
  chess/                   rules, notation, attacks, SEE, motifs, review, engine wrapper
  contracts/               zod schemas and shared API types
  db/                      Drizzle schema, migrations, queries, ingest helpers
  ui/                      design-system primitives and chess UI components
content/
  openings/                CC0 TSVs, generated baseline graph, curated lines, provenance
  lessons/                 MDX lessons and JSON exercises
  paths/                   path definitions
  puzzles/themes.json      original theme descriptions
data/provenance/           source URLs, dates, checksums, licences
scripts/                   ingest, validate, build assets, licence checks
docs/                      eight project documents + REVISION_NOTES.md
```

Dependency direction:

```text
apps/web → packages/ui, contracts, chess, db
packages/db → contracts (types only)
packages/chess → chessops only
packages/ui → no app or db imports
```

`packages/chess` must not import React, Next.js, database code, or browser globals.
`packages/db` must import `server-only`.

---

## 3. Local setup

Primary runtime: **Node.js 26 Active LTS** (verified 2026-12-10). Node 24 is a documented
fallback only if a pinned dependency fails on Node 26. Prerequisites by milestone:

| Milestone | Needs |
|---|---|
| 1–4 Foundation, Studio, Analysis, Openings | Node 26, pnpm 10 |
| 5 Puzzles | Above + Docker + PostgreSQL 17 + `zstd` |
| 6 Learning | Same as 1–4 (content + local progress) |
| 7 Accounts | Same as 5 + Mailpit |

Milestones 1–4:

```bash
pnpm install
cp .env.example .env      # optional until an env var is needed
pnpm dev
```

Milestone 5 adds PostgreSQL:

```bash
docker compose up -d db
# set DATABASE_URL
pnpm db:migrate
pnpm ingest:puzzles --sample 32
pnpm dev
```

Milestone 7 adds Mailpit and auth/email variables:

```bash
docker compose up -d db mailpit
# set BETTER_AUTH_* and EMAIL_* in .env
pnpm db:migrate
pnpm dev
```

The web app runs on the host at `http://localhost:3000`. PostgreSQL and Mailpit run in
Docker only when the current milestone needs them. A production-like check:

```bash
docker compose --profile full up --build
```

No cloud account, API key, or paid service is required. Docker is not a prerequisite for
milestones 1–4.

---

## 4. Commands

```bash
pnpm dev                 # Next.js dev server
pnpm build               # production build
pnpm start               # run the production build
pnpm lint                # ESLint
pnpm format              # Prettier write
pnpm typecheck           # tsc --noEmit
pnpm test                # unit tests
pnpm test:watch          # unit tests in watch mode
pnpm test:integration    # Testcontainers + PostgreSQL
pnpm test:e2e            # Playwright
pnpm test:a11y           # axe checks in Playwright
pnpm test:engine         # real WASM engine smoke tests
pnpm db:up               # docker compose up -d db
pnpm db:down             # docker compose down
pnpm db:generate         # Drizzle Kit generate migration
pnpm db:migrate          # apply migrations
pnpm db:seed             # development seed data
pnpm db:studio           # Drizzle Studio
pnpm ingest:openings     # validate TSVs and generate catalogue
pnpm ingest:puzzles --sample 32   # ~200k dev sample
pnpm ingest:puzzles --all         # full 6.2M dataset
pnpm validate:content    # lessons, exercises, paths, theme descriptions
pnpm build:engine        # vendor Stockfish and record SHA-256
pnpm check:licenses      # dependency/asset licence inventory
pnpm check:docs          # required docs and links
```

If a command does not exist yet, add it in the milestone that needs it. Do not document a
command that does not work.

---

## 5. Environment

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | Milestone 5+ | PostgreSQL 17 connection string |
| `BETTER_AUTH_SECRET` | Milestone 7 | At least 32 random bytes |
| `BETTER_AUTH_URL` | Milestone 7 | Public base URL |
| `EMAIL_SERVER` | Milestone 7 | SMTP URL; Mailpit locally |
| `EMAIL_FROM` | Milestone 7 | Sender address |
| `NEXT_PUBLIC_APP_URL` | All | Public origin, no secrets |
| `PROBLEM_TYPE_BASE_URL` | All | Problem+json `type` base; default `https://gambition.invalid/errors` until a domain is secured |
| `SENTRY_DSN` | Optional | Free tier only, added at deployment |

Rules:

- Never put a secret in `NEXT_PUBLIC_*`.
- Never commit `.env`; keep `.env.example` current.
- Server-only code imports `server-only`.
- The app must start without `DATABASE_URL` for milestones 1–4.

---

## 6. Non-negotiable invariants

1. **No fabricated chess claims.** Explanations come from validated facts. If no fact
   validates, use the honest fallback.
2. **No LLM chess facts.** No model call in the explanation path in v0.1.
3. **No server-side Stockfish.** The engine runs in the browser.
4. **No fake features.** Do not add navigation, buttons, or pages for unimplemented work.
5. **No v0.2 work.** Imports, repertoires, FSRS, sharing, OAuth, and public profiles wait.
6. **No paid services.** No hosted auth, queue, storage, analytics, or API.
7. **No provider-specific APIs.** The app must run on any Node.js 26 + PostgreSQL host.
   Node 24 is a documented fallback only, not a second target for new code.
8. **No live opening explorer in v0.1.** The Lichess explorer requires OAuth; do not add
   anonymous calls, a personal token, a proxy, or a placeholder UI.
9. **AGPL compliance.** Keep SPDX headers, notices, source links, and provenance.
10. **All external input is validated.** Zod at the route, chessops for chess data, size
    limits before parsing.
11. **No data loss.** Local data is exported before destructive actions; account claim is
    idempotent and keeps a local copy until confirmed.
12. **Accessibility is part of done.** Keyboard and screen-reader paths are not optional.
13. **Pin versions.** Engine, datasets, and dependencies are recorded.

---

## 7. Coding standards

### 7.1 TypeScript

- `strict: true`; no `any` in application code. Use `unknown` and zod at boundaries.
- Prefer discriminated unions for domain states (`Fact`, `EngineResult`, `MoveReview`).
- No non-null assertions unless the invariant is local and commented.
- No enums; use `as const` objects and union types.
- No default exports except Next.js pages/layouts where required.
- Keep modules small and named after the domain concept.

### 7.2 React and Next.js

- Server components by default; `"use client"` only for interactive leaves.
- No React Server Components inside the board, editor, engine, or review tree.
- No server actions in v0.1. Mutations go through `/api/v1` route handlers.
- No `dangerouslySetInnerHTML`. MDX is compiled at build with a whitelist.
- No client-side secrets or direct Lichess calls.
- Use semantic HTML before ARIA. Every interactive element is keyboard reachable.
- Loading, empty, error, and offline states are real components, not afterthoughts.

### 7.3 Styling

- Use design tokens; no hard-coded hex in components.
- Tailwind for layout/spacing; CSS custom properties for themes and board.
- No gradients, glassmorphism, pill buttons, or rounded card grids.
- Respect `prefers-reduced-motion` and the in-app setting.
- Board colours come from the board theme tokens, not global palette values.

### 7.4 Database

- Drizzle schema is the source of truth; migrations are generated and reviewed.
- Better Auth's base schema is generated by the pinned Better Auth CLI, not hand-written.
  Custom `user` fields use its `additionalFields` mechanism; regenerate and review on
  upgrade. Never edit generated auth tables by hand.
- No raw SQL with user input. Parameterized queries only.
- Every user-owned query includes `user_id` in the predicate.
- No N+1 queries; batch or join.
- Use `EXPLAIN (ANALYZE, BUFFERS)` for new hot queries.
- Never run `ORDER BY random()` on the full `puzzles` table; use `random_bucket`.
- Puzzle selection filters on `solver_color` (side to move after `moves[0]`), never the
  FEN's original active colour.
- Puzzle Elo uses K = 32: `S = 1` for a clean solve, `S = 0.5` for a solve with at least
  one hint, and `S = 0` for a failed attempt. Multiple hints do not reduce the score
  further. The server counts hint events; the attempt payload must not set `hintsUsed`.
- `idempotency_keys` is written in the same transaction as the claimed work; same key +
  same body returns the stored response; same key + different body returns `409`.
- No destructive migration without a backup and an expand/contract plan.

### 7.5 API

- Route handlers are thin: auth, validate, call service, map errors.
- Zod schemas in `packages/contracts`; response types derived from them.
- Errors are RFC 9457 problem+json; no stack traces or SQL.
- Cursor pagination for growing collections.
- Idempotency for attempts and claims: `clientAttemptId` uniqueness plus the
  `idempotency_keys` table for `Idempotency-Key`, scoped to `(user, operation, key)`;
  never rely on in-memory state alone.
- Authenticated hint events are recorded by the server before the attempt. The attempt
  endpoint derives `hintsUsed` from those events and rejects a client-supplied
  `hintsUsed` field.
- Rate limits on public and authenticated routes.
- Update `openapi.json` when the API changes.

---

## 8. Chess domain rules

### 8.1 Rules

- Use chessops through `packages/chess`; do not reimplement move generation.
- FEN validation must check: one king per side, no pawns on rank 1/8, side not to move not
  in check, kings not adjacent, castling rights consistent, en passant consistent.
- PGN parsing preserves headers, comments, NAGs, and variations. Review the mainline;
  analyze a selected variation as its own line.
- Limits: 5 MB PGN, 500 plies, 100 variations, 200-char FEN.
- SAN conversion must be unambiguous; test disambiguation.
- Promotion defaults to queen in UI, but underpromotion must be possible.
- En passant, castling rights, and halfmove clock are common bugs. Add fixtures.
- Opening EPD is the first four FEN fields after validation; castling rights are canonical,
  halfmove/fullmove counters are ignored, and en passant is kept only when a legal en passant
  capture exists. Use canonical EPD for exact matches and graph keys.

### 8.2 Evaluation

- UCI scores are from the side-to-move point of view. Store that explicitly.
- The UI displays White's point of view; convert once, at the display boundary.
- Mate scores are decisive for win probability, but always replay the PV to verify mate.
- One engine eval per position; use it as "after" for the previous move and "before" for
  the next.
- Classification uses win% delta, not raw centipawns.
- A move is graded `book` only when the pre-move EPD is in the baseline graph and the
  played move is a known outgoing continuation. A legal move that leaves the graph is not
  book and gets no `opening` tag; grade it with the normal forced/win% rules.
- Keep primary grades separate from contextual tags. `critical` and `sacrifice` are tags;
  they do not replace `best`/`good`/`inaccuracy`/etc.
- The summary metric is **win-chance retention** (`100 − mean(ΔW)`); it is not expected
  score, not Lichess Accuracy, and is never labelled "accuracy". Do not add a conventional
  accuracy score without a validated draw-aware expected-score model.
- Thresholds live in one module with tests. Do not scatter magic numbers.

### 8.3 Facts

- The v0.1 validated detector subset is **mate, hanging piece, fork, pin, discovered
  attack, promotion**. Do not render skewer, remove-defender, back-rank, trapped-piece,
  zwischenzug, pawn-structure, king-safety, mobility, outpost, bishop-pair, or open-file
  facts until the subset meets its precision/recall targets and the milestone adds them.
- Every fact has `fen`, `line`, `detector`, `version`, `confidence`. Confidence is an
  evidence score, not a probability of truth, and must not be shown as "80% true".
- The validator replays the line and re-runs the detector. A fact that does not reproduce
  is dropped.
- Causal wording ("because", "wins due to") requires a replayed counterfactual line
  evaluated under the same engine/depth convention. Without it, use descriptive wording.
- Templates only read fact fields. No free-form chess prose in template code.
- At most three facts per move; rank by salience; avoid repetition.
- If no fact validates, say so. Do not invent a reason.
- No "brilliant" label. `critical` is a contextual tag for a position that demanded a
  narrow best move; it is not a grade.
- Detector tests must include negative cases (a "pin" that is not a pin, a fork that hangs
  the forking piece, a discovered attack blocked by a piece) and meet the precision/recall
  targets in `docs/PRODUCT_SPEC.md` §6.2.

### 8.4 SEE and material

- SEE is a pure function with a documented algorithm and tests.
- `sacrifice` means SEE < −1.0. It is descriptive only; it is **not** proof that the
  sacrifice is sound or that compensation exists.
- Explain compensation only from a validated engine line and replayable facts. Otherwise
  report the material investment and evaluation without calling it sound.
- Hanging-piece detection must distinguish undefended from insufficiently defended.

---

## 9. Engine rules

- Engine: Stockfish.js 19.0.2 is the current candidate, not yet pinned. Milestone 2
  verifies the exact `lite-single` package/build and GPL-3.0 licence/source, records the
  SHA-256, and then pins it. Do not upgrade the engine blindly; re-run the golden corpus
  and wrapper tests, and add an ADR if behaviour changes.
- One worker per tab, one active search.
- Protocol order: `uci` → `uciok`, `isready` → `readyok`, set MultiPV, `position`, `go`.
- To cancel: `stop`, wait for `bestmove`, then proceed.
- Never send `position` while searching.
- On error/messageerror/unresponsive stop, terminate and recreate; show a recoverable error.
- Cache key: `engineVersion + fen + depth + multipv`.
- No engine on catalogue or lesson pages.
- No COOP/COEP globally; lite-single does not need cross-origin isolation.
- CSP must allow `wasm-unsafe-eval` and same-origin workers.
- Test the real WASM engine in headless Chromium at fixed depth; do not rely only on mocks.
- Run the low-end device matrix before milestone 2 and 3 gates: load, 40-ply quick review,
  cancel-to-idle, tab suspend/discard recovery, peak JS/WASM memory, and battery drain per
  10 minutes. Record results in `docs/BENCHMARKS.md`; do not claim unmeasured performance.
- Do not edit files in `public/engine/`; regenerate them.

---

## 10. Local-first rules

- Milestones 1–6 use IndexedDB through `apps/web/src/lib/persistence`.
- UI components never call IndexedDB directly.
- Every local record has a client UUID and timestamps.
- Local schema is versioned; migrations report failure instead of wiping data.
- Engine cache is capped and LRU-evicted.
- Export local data before destructive actions.
- Do not add user-owned server persistence before milestone 7. The puzzle catalogue is
  shared reference data from milestone 5, not user data.
- Local skill level (`beginner`, `intermediate`, `advanced`) exists before accounts and is
  claimed at milestone 7. All levels are welcome, but v0.1 lessons target beginner-to-club.
- The claim endpoint validates and recomputes; never trust a client rating or solved flag.
- After claim, the server is the source of truth. Offline analysis still works; account
  saves require connectivity and must say so.

---

## 11. Content rules

- Lessons: MDX with only the whitelisted components (Board, MoveSequence, Exercise,
  Diagram, Callout, KeyIdea, Position).
- Exercises: JSON matching the schema; legal FEN; legal solution; accepted alternatives;
  mate lines verified; fact evidence valid.
- Run `pnpm validate:content` before committing content.
- Every lesson needs human chess review and a recorded sign-off.
- AI may draft prose; a human must review it. No AI-only chess content.
- No copied course text, puzzle explanations, opening notes, or Lichess/Chess.com UI text.
- Puzzle theme descriptions are original.
- Opening notes are original and only for curated entries. Label curated lines and keep
  their provenance; do not present the baseline `chess-openings` data as a complete opening
  tree. Distinguish 3,870 TSV lines (including headers) from 3,865 data rows.
- The committed opening TSVs have `eco`, `name`, and `pgn` columns only. Derive UCI and
  canonical EPD with chessops; do not expect or invent source `uci`/`epd` columns.
- Use standard chess terms; avoid hype and anthropomorphism.

---

## 12. Licensing rules

- Project licence: AGPL-3.0-or-later. New source files get
  `SPDX-License-Identifier: AGPL-3.0-or-later`.
- Do not add a dependency without checking its licence and updating
  `docs/DATA_SOURCES_AND_LICENSING.md` and `THIRD_PARTY_NOTICES.md`.
- Do not copy Lichess or Chess.com logos, pieces, colours, sounds, glyphs, or UI text.
- Datasets: record URL, retrieval date, licence, SHA-256, line counts, data-row counts,
  and unique EPD counts where relevant in `data/provenance/`.
- Do not commit the puzzle CSV/`.zst`; do commit the small CC0 opening TSVs.
- Do not use a Lichess personal access token, and do not add anonymous opening-explorer
  calls. The live explorer is deferred until a user-authorised OAuth design is approved.
- Stockfish is a separate GPL-3.0 component; keep its source offer and notices.
- Run `pnpm check:licenses` before a milestone gate.

---

## 13. Security rules

- Treat all input as hostile: validate with zod, limit sizes, reject unknown fields.
- No user-supplied URL fetching. v0.1 makes no external data API call; the only outbound
  service is operator-configured SMTP for account email from milestone 7. The Lichess
  explorer is deferred because it requires OAuth.
- Auth: Better Auth only; generate its schema from the pinned version and use
  `additionalFields` for custom fields.
- Cookies: HttpOnly, Secure in production, SameSite=Lax; origin checks on mutations.
- No `dangerouslySetInnerHTML`; no raw HTML from users.
- No secrets in client bundles, logs, error messages, or the repository.
- Rate limit public, auth, attempt, and claim routes.
- Ownership check on every user-owned read/write.
- Do not log PGNs, FENs, emails, or engine lines.
- Run `pnpm audit` and the dependency review before a gate.
- If a security issue is found, stop feature work and fix it first.

---

## 14. Testing rules

- Chess logic: unit tests with known positions; property tests for invariants.
- Facts: golden corpus, precision/recall targets, negative fixtures, and
  tampered/counterfactual-evidence rejection tests.
- Engine: protocol tests with a fake worker; real WASM smoke test separately; device
  benchmark results recorded.
- Database: real PostgreSQL via Testcontainers from milestone 5; no mocked SQL.
- Puzzle ingest: `moves[0]` setup, `moves[1]` solver, the real Lichess `00008` fixture
  (after `f2g3`, White to move), FEN active colour ≠ solver colour, wrong orientation,
  illegal setup/continuation, solver payloads containing opponent moves rejected,
  string-typed DailyDate UTC boundaries/zero/null/malformed/duplicates.
- Puzzle rating: clean solve `S=1`, hinted solve `S=0.5`, failed `S=0`, K=32, rounding and
  400–3500 clamping; a hinted `00008` solve moves 1500 to 1513; duplicate attempts never
  apply a second rating change; the server hint count, not the attempt payload, is used.
- Book-grade regression: a known pre-move EPD plus a legal move that is not a known
  outgoing edge is not `book` and has no `opening` tag; a known edge is `book`.
- Opening: exact-EPD FEN miss, history walk-back, EPD normalization (move counters ignored,
  illegal en passant normalized, legal en passant retained, transpositions merge),
  transposition graph links, baseline vs curated counts.
- API: success, validation failure, auth failure, ownership failure, rate limit, repeated
  idempotency key, reused key with different body.
- E2E: critical user flows, keyboard path, mobile viewport.
- Accessibility: axe plus manual keyboard/screen-reader checks.
- Performance: Lighthouse CI, engine benchmark, and the low-end device matrix; budgets in
  `docs/PRODUCT_SPEC.md`.
- No snapshot-only tests for chess correctness.
- Test data must be original, public domain, or CC0.
- A bug fix includes a regression test.

Coverage targets: `packages/chess` 90%+, server services 70%+, critical E2E 100%.

---

## 15. Definition of done

A change is done when:

- [ ] It works end-to-end on desktop and mobile.
- [ ] It has tests at the right level and they pass.
- [ ] Loading, empty, error, and offline states are real.
- [ ] Keyboard and screen-reader paths work where relevant.
- [ ] Performance budget is met or an exception is documented.
- [ ] No fake feature or unimplemented navigation is visible.
- [ ] No unlicensed asset, copied text, or missing attribution.
- [ ] Docs and OpenAPI are updated.
- [ ] No v0.2 dependency was introduced.
- [ ] The milestone acceptance criteria still hold.

---

## 16. Pull request checklist

- [ ] Scope is one coherent change; no drive-by refactors.
- [ ] Linked issue or milestone criterion.
- [ ] Tests added/updated.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` pass.
- [ ] Integration/E2E run when relevant.
- [ ] Accessibility checked when UI changed.
- [ ] Licence/provenance updated when assets/dependencies changed.
- [ ] Docs updated when behaviour/API/schema changed.
- [ ] No secrets, debug logs, or commented-out code.
- [ ] Screenshots for visual changes, light and dark.

Keep pull requests small. If a change exceeds roughly 400 lines of non-generated code,
split it unless it is a single migration or generated file.

---

## 17. Common tasks

### Add a new API endpoint

1. Add zod request/response schemas in `packages/contracts`.
2. Add a service in `apps/web/src/server`.
3. Add a thin route handler with auth, validation, rate limit, error mapping.
4. Add integration tests (success, validation, auth, ownership).
5. Update `docs/API_SPECIFICATION.md` and regenerate `openapi.json`.

### Add a new chess detector

1. Define the fact variant and evidence.
2. Implement a pure detector in `packages/chess`.
3. Add positive and negative fixtures.
4. Add a validator test that tampers with evidence.
5. Add a template and salience rule.
6. Add to the golden corpus.
7. Update `docs/ARCHITECTURE.md` and the fact schema docs.

### Add a lesson

1. Create the MDX and JSON under `content/lessons/{path}/`.
2. Use only whitelisted components.
3. Validate every FEN, solution, and fact.
4. Run `pnpm validate:content`.
5. Human chess review; record sign-off.
6. Check keyboard and mobile.

### Add a dependency

1. Check the licence and maintenance status.
2. Add it to `docs/DATA_SOURCES_AND_LICENSING.md` and the notices.
3. Pin the version and update the lockfile.
4. Run the licence check and tests.
5. If it affects the bundle, check the size budget.

---

## 18. Do not

- Do not implement v0.2 features, imports, repertoires, FSRS, sharing, OAuth, deployment,
  or a live opening explorer.
- Do not add server-side Stockfish.
- Do not call an LLM for chess facts or explanations.
- Do not invent a chess claim, evaluation, or best move.
- Do not use a Lichess personal token or anonymous explorer call.
- Do not copy Lichess/Chess.com assets, text, or classification glyphs.
- Do not add analytics, ads, trackers, or paid services.
- Do not use `any`, raw HTML, or unvalidated input.
- Do not use offset pagination on growing tables.
- Do not run `ORDER BY random()` on the full puzzle table.
- Do not infer solver colour from the FEN's original active colour.
- Do not display "accuracy" or claim a sacrifice is sound from SEE alone.
- Do not commit datasets over 5 MB or the puzzle file.
- Do not edit generated files or applied migrations.
- Do not hide unfinished work behind a disabled button.
- Do not sacrifice tests or accessibility to move faster.

---

## 19. When stuck

1. Re-read the relevant ADR and the milestone acceptance criteria.
2. Reduce the problem to a failing test.
3. Check the chessops/chessground/Stockfish documentation for the pinned version.
4. Prefer the simpler design that preserves the invariant.
5. If a decision is missing, write a short ADR proposal in the PR description; do not
   silently choose a new architecture.
6. If a chess claim cannot be validated, remove it. Honesty beats coverage.
