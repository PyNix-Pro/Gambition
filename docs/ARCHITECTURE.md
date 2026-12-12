# Gambition — Architecture

Version: 0.1 (MVP)
Date: 2026-12-06
Revised: 2026-12-12
Status: accepted baseline

---

## 1. Architectural goals

1. **Explain chess honestly.** The review engine must be grounded in replayable facts, not
   generated prose.
2. **Run analysis for free.** Stockfish runs on the user's device; the server never pays for
   engine CPU.
3. **Stay small.** One web application, one PostgreSQL database, shared packages. No
   microservices, no queue, no Redis in v0.1.
4. **Be portable.** Node.js 26 Active LTS, PostgreSQL 17, `DATABASE_URL`, Docker. Node 24
   is a documented fallback only if a pinned dependency fails on Node 26. No provider-specific
   APIs. No deployment in v0.1.
5. **Work before accounts exist.** Milestones 1–6 store user data locally. Milestone 7
   claims that data into an account.
6. **Respect the commons.** AGPL-3.0, CC0 data, visible attribution.

---

## 2. System context

```text
┌──────────────────────────────────────────────────────────────┐
│ Browser                                                      │
│                                                              │
│  Next.js UI (server-rendered shell + client components)      │
│  chessground board · chessops rules                          │
│  Stockfish 19 lite-single WASM in a Web Worker               │
│  IndexedDB: settings, positions, reviews, local progress,    │
│             engine cache                                     │
└───────────────────────────┬──────────────────────────────────┘
                            │ HTTPS / same-origin
┌───────────────────────────▼──────────────────────────────────┐
│ Next.js Node process                                         │
│  · server components and static content                      │
│  · /api/v1 route handlers                                    │
│  · /api/auth/* (Better Auth, milestone 7)                    │
│  · bundled opening graph (build-time, no external call)      │
│  · puzzle API (PostgreSQL, milestone 5)                      │
└───────────────────────────┬──────────────────────────────────┘
                            │ DATABASE_URL (milestone 5+)
                  ┌─────────▼──────────┐
                  │ PostgreSQL 17      │
                  │ puzzles, accounts, │
                  │ progress, reports  │
                  └────────────────────┘

External, server-side only:
  SMTP / Mailpit        ← account email (milestone 7)

There is no live opening-explorer call in v0.1. The Lichess explorer now requires OAuth;
the feature is deferred (see ADR-012).
```

There is no server-side Stockfish, no background worker, no external data API, and no object
storage in v0.1. Those are v0.2 concerns.

---

## 3. Repository shape

```text
AGENTS.md                    agent guide (repository root)
apps/
  web/
    src/app/                 routes, layouts, route handlers
    src/components/          app-specific components
    src/lib/                 client utilities, persistence adapters
    src/server/              server-only services and repositories
    public/engine/           vendored Stockfish build (generated)
packages/
  chess/                     rules, notation, attacks, SEE, motifs, review, engine wrapper
  contracts/                 zod schemas and shared API types
  db/                        Drizzle schema, migrations, queries, seed/ingest helpers
  ui/                        design-system primitives and chess UI components
content/
  openings/                  committed CC0 TSVs + generated catalogue
  lessons/                   MDX lessons and JSON exercises
  paths/                     path definitions
  puzzles/themes.json        original theme descriptions and grouping
data/
  provenance/                dataset URLs, dates, checksums, licences
scripts/
  ingest-openings.ts
  ingest-puzzles.ts
  validate-content.ts
  build-engine-assets.ts
  check-licenses.ts
docs/                        eight project documents + REVISION_NOTES.md; AGENTS.md at root
```

No Turborepo. pnpm workspaces and explicit package scripts are enough. A package is added
only when it owns a real boundary. `packages/contracts` exists so the client and server
share validation without importing server code.

### 3.1 Dependency direction

```text
apps/web → packages/ui
apps/web → packages/contracts
apps/web → packages/chess
apps/web → packages/db
packages/db → packages/contracts (types only)
packages/chess → (chessops only)
packages/ui → (no app or db imports)
```

`packages/chess` must not import React, Next.js, the database, or browser-only globals.
`packages/db` is server-only and imports `server-only`. `packages/ui` is presentation and
chess-agnostic where possible; chess-specific components live in `apps/web` or a clearly
named `packages/ui/chess` entry point.

---

## 4. Runtime views

### 4.1 Milestones 1–4: no database or email dependency

The app runs with content bundled at build time and browser storage. PostgreSQL is not
required for the study board, Studio, Analysis, or the opening catalogue, and Mailpit is not
required until milestone 7. The opening graph is generated at build time; there is no live
opening-explorer call.

```text
Browser
  ├─ static content (opening graph JSON; lesson MDX from milestone 6)
  ├─ IndexedDB (positions, analyses, progress, engine cache)
  └─ Web Worker (Stockfish)

Next.js
  └─ static/server-rendered content only
```

This keeps early milestones testable without infrastructure and makes the local-first
promise real.

### 4.2 Milestone 5: puzzles introduce PostgreSQL

The puzzle API reads from PostgreSQL. The ingest script is an operator command, not a
request-time job. The app still works without accounts.

```text
Browser → /api/v1/puzzles/* → PostgreSQL (puzzles)
Browser → IndexedDB (guest attempts and rating)
```

### 4.3 Milestone 7: accounts

Better Auth owns identity tables. Account data and progress live in PostgreSQL. The
browser keeps a local cache for offline analysis and read-only viewing, but the server is
the source of truth for saved account data.

```text
Browser → /api/auth/* → Better Auth → PostgreSQL
Browser → /api/v1/me/* → server services → PostgreSQL
Browser → IndexedDB (cache, unsaved local work)
```

### 4.4 v0.2 seam

A separate worker process can be added later for imports and long jobs. It will share
`packages/db` and `packages/chess`, use pg-boss, and run the same Docker image with a
different command. No domain package needs to change.

---

## 5. Chess domain core (`packages/chess`)

### 5.1 Layers

```text
chessops
  ↓ wrapped by
rules/notation
  ↓
position utilities (attacks, rays, SEE, move application)
  ↓
detectors (validated tactical subset; positional detectors deferred)
  ↓
classification and review compiler
  ↓
engine wrapper (UCI, worker lifecycle)
```

The wrapper exposes Gambition types, not raw chessops objects, at package boundaries.
This keeps a future library swap possible and makes tests readable.

### 5.2 Rules and notation

- Legal move generation, check, checkmate, stalemate, draws, castling, en passant,
  promotion, insufficient material, threefold, fifty-move.
- FEN parse/serialize with validation and specific errors.
- PGN parse/serialize with headers, comments, NAGs, variations, and recursive annotation
  variations where chessops supports them.
- SAN/UCI conversion with ambiguity checks.
- Game tree navigation and mainline extraction.
- Chess960 is supported by chessops but disabled in the v0.1 UI; unsupported variants are
  rejected at import.

### 5.3 Position utilities

- Attackers and defenders of a square.
- Rays and between-squares.
- Absolute and relative pins.
- Discovered lines.
- Static exchange evaluation (SEE) with a documented algorithm and tests.
- King safety inputs: pawn shield, open/semi-open files near the king, attacker count.
- Pawn structure: files, islands, doubled, isolated, backward, passed, connected.
- Mobility per piece and total.
- Outposts, bishop pair, open files, development, space.

These are pure functions over a position. They do not call the engine.

### 5.4 Engine wrapper

The engine is a Web Worker loaded from a vendored Stockfish.js 19.0.2 candidate
`lite-single` build. The exact package/build is verified and pinned in Milestone 2; the
candidate is not final until then.
The exact filename and SHA-256 are recorded by `scripts/build-engine-assets.ts` and in
`data/provenance/engine.json`.

Public API:

```ts
type EngineRequest = {
  fen: string;
  depth: number;
  multipv: number;
  movetimeMs?: number;
  signal?: AbortSignal;
};

type EngineResult = {
  fen: string;
  depth: number;
  multipv: number;
  bestMove: string;
  lines: EngineLine[];
  nodes: number;
  timeMs: number;
};
```

Lifecycle rules:

1. One worker per tab. One active search at a time.
2. `uci` → wait for `uciok`; `isready` → wait for `readyok` before the first search.
3. Set `MultiPV` before `position` and `go`.
4. Send `stop`, wait for `bestmove`, then accept the next request. On a low-end phone the
   cancel-to-idle target is p95 < 250 ms; if `bestmove` does not arrive within 2 seconds,
   terminate and recreate the worker.
5. Never send `position` while a search is active.
6. On worker error, `messageerror`, or an unresponsive stop, terminate and recreate the
   worker. Surface a recoverable error, not a frozen board.
7. On tab hide, visibility change, or `AbortSignal`, stop and release the search. A suspended
   tab must not lose saved work; the review resumes from IndexedDB.
8. Cache by `engineVersion + fen + depth + multipv`.

**Device benchmarks are acceptance work, not claims.** Before the milestone 2 and 3 gates,
record measured load time, 40-ply quick-review time, cancel latency, tab-discard recovery,
peak JS/WASM memory, and battery drain per 10 minutes on the matrix in
`PRODUCT_SPEC.md` §3.3. Test at least one 4 GB Android-class device, one mid-range Android,
one iPhone SE-class device, one low-end laptop, and the reference laptop. Results go in
`BENCHMARKS.md`; no performance or battery claim appears in product copy before it is
measured on that matrix. The engine cache and review state must allow recovery after the
browser discards a suspended tab.

UCI parsing must handle `info` lines with `depth`, `seldepth`, `multipv`, `score cp`,
`score mate`, `nodes`, `nps`, `time`, and `pv`; ignore `info string` and unknown tokens.
Scores are from the side-to-move point of view. The wrapper stores that convention
explicitly and the UI converts to White's point of view for display.

Mate scores are treated as decisive for win probability, but the PV is always replayed to
verify the mate. A `mate n` score is not trusted as proof by itself.

### 5.5 Engine assets and headers

- Serve the worker and `.wasm` from the same origin with `application/wasm`.
- The lite single-threaded build does not require cross-origin isolation. Do not enable
  COOP/COEP globally; it can break external resources.
- CSP needs `script-src 'self' 'wasm-unsafe-eval'` and `worker-src 'self'`.
- Cache the engine asset with a content hash and long-lived immutable headers.
- A full multi-threaded build is not shipped. If added later, it requires COOP
  `same-origin` and COEP `require-corp`, and a new ADR.

---

## 6. Game review pipeline

### 6.1 Stages

```text
PGN/FEN
  → parse and validate (chessops)
  → opening classification: exact EPD for bare FEN,
    or replay + walk-back when a move history exists
  → engine pass (one eval per position, MultiPV 3)
  → refine critical positions (MultiPV 5, higher depth)
  → move grading (win% delta, only-move, SEE)
  → contextual tags (critical, sacrifice, opening, mate, promotion, tactical)
  → fact extraction (validated core subset)
  → fact validation (replay + re-detect)
  → salience ranking (1–3 facts per move)
  → template compilation
  → MoveReview[]
```

### 6.2 Eval points

One engine evaluation per position is enough for both the move before and the move after.
The review stores:

```ts
type EvalPoint = {
  ply: number;
  fen: string;
  sideToMove: "white" | "black";
  cp?: number;            // side-to-move POV
  mate?: number;          // side-to-move POV, moves
  bestUci: string;
  pvs: Array<{
    multipv: number;
    cp?: number;
    mate?: number;
    uci: string[];
    san: string[];
  }>;
  depth: number;
  nodes: number;
};
```

The final position is evaluated too, so every move has a before and after point.

### 6.3 Win probability

Use a published logistic win-probability model (Lichess's `winningChances`, parameter
`0.00368208`) with a citation in code and tests. Convert centipawns to a 0–100 win
percentage, clamped. Mate for the side to move is 100%; mate against is 0%. The exact
formula is pinned in `packages/chess` and covered by tests so a library change cannot
silently alter classifications.

For a move by the player to move:

```text
W_before = winPct(eval before, mover POV)
W_after  = 100 - winPct(eval after, opponent POV)
ΔW       = max(0, W_before - W_after)
```

Move quality and context are separate fields:

- `grade`: `book`, `forced`, `best`, `good`, `inaccuracy`, `mistake`, `blunder`.
- `tags`: zero or more of `critical`, `sacrifice`, `opening`, `mate`, `promotion`,
  `tactical`.

Grading thresholds are initial and calibrated on the golden corpus:

| Grade | Rule |
|---|---|
| Book | Pre-move EPD is in the baseline graph and the played move is a known outgoing continuation |
| Forced | Only one legal move |
| Best | Played move equals engine best, or ΔW ≤ 0.5 |
| Good | ΔW < 3 |
| Inaccuracy | 3 ≤ ΔW < 8 |
| Mistake | 8 ≤ ΔW < 15 |
| Blunder | ΔW ≥ 15 |

`book` is a move grade, not a position label. A position being in the dataset does not make
the next move book. If the played move is legal but is not a known outgoing edge, the move
leaves the graph: it is not `book`, it gets no `opening` tag, and it is graded by the normal
forced/win-chance rules. `book` takes precedence when the only legal move is also a known
continuation.

Contextual tags do not replace the grade:

| Tag | Meaning |
|---|---|
| Critical | The position demanded a narrow best move; the played move is not best |
| Sacrifice | SEE < −1.0 for the played move. Descriptive only: it is **not** proof that the sacrifice is sound or that compensation exists |
| Opening | The played move is a known outgoing continuation in the baseline graph |
| Mate | A verified mate line exists |
| Promotion | The move promotes a pawn |
| Tactical | A validated tactical fact applies |

No "brilliant" label. No Chess.com glyphs or taxonomy. Compensation is explained only when
the engine line and a validated fact support it; otherwise the UI reports the material
investment and the engine evaluation without calling the sacrifice sound.

The summary metric is **win-chance retention**: `100 − mean(ΔW)`, clamped to 0–100, where
ΔW is the win-percentage drop for the mover under the pinned win-probability model. It is
not expected score, not a draw-aware expected-score model, and not Lichess Accuracy. The UI
labels it "Win-chance retention" and explains it in one sentence. No conventional accuracy
score is displayed until a separate expected-score model (with draw probability) is
specified and validated.

### 6.4 Facts

A fact is a typed, bounded claim with evidence. The **v0.1 core** is deliberately small:

```ts
type Fact =
  | { kind: "eval"; before: EvalPoint; after: EvalPoint; winDelta: number }
  | { kind: "bestMove"; uci: string; san: string; pv: string[] }
  | { kind: "opening"; eco: string; name: string; book: boolean }
  | { kind: "mate"; inMoves: number; line: string[] }
  | { kind: "pin"; attacker: PieceRef; target: PieceRef; behind: PieceRef; absolute: boolean }
  | { kind: "fork"; attacker: PieceRef; targets: PieceRef[] }
  | { kind: "discoveredAttack"; mover: PieceRef; attacker: PieceRef; target: PieceRef }
  | { kind: "hanging"; piece: PieceRef; attackers: PieceRef[]; defenders: PieceRef[]; see: number }
  | { kind: "promotion"; square: Square; piece: PieceRole };
```

Deferred until the core subset meets its precision/recall targets: skewer, remove-defender,
back-rank, trapped piece, zwischenzug, pawn structure, king safety, mobility/activity,
outpost, bishop pair, and open-file facts. The schema may reserve names, but no deferred
detector is rendered in v0.1. Strategic explanation is therefore **not promised** in v0.1;
the product explains verified tactical facts and the engine line.

Every fact carries:

```ts
type Evidence = {
  fen: string;
  line: string[];       // UCI moves replayed from fen
  detector: string;
  version: string;
  confidence: number;   // evidence score 0–1, not probability of truth
  counterfactual?: {
    line: string[];     // legal alternative line used to test a causal claim
    evalCp: number;     // same engine/depth convention as the primary evidence
  };
};
```

**Confidence is an evidence score.** It records how completely the detector's required
inputs were verified (for example, all attackers and defenders resolved, the line replayed,
the target identified). It is never shown as "this fact is 80% true" and never rescues an
otherwise invalid fact. A fact is either validated or rejected.

The validator:

1. Replays `line` from `fen` with chessops; rejects on any illegal move.
2. Re-runs the detector on the resulting position and intermediate plies where the detector
   requires it.
3. Compares the fact's pieces/squares to the detector output.
4. Drops the fact on mismatch or missing required evidence.
5. For a causal claim, replays the `counterfactual` line and verifies it is legal and
   evaluated under the same engine/depth convention. If the counterfactual does not support
   the claim, the template must fall back to descriptive wording.
6. Records the rejection in development logs and tests, never in user-facing prose.

The compiler only sees validated facts. Templates are typed functions over fact variants;
they cannot accept free-form chess prose. If no fact validates, the fallback is:

> The engine evaluates this position at +0.4 for White. Its main line is … No specific
> tactical motif was verified here.

Fact precision and recall are measured on the golden corpus with the targets in
`PRODUCT_SPEC.md` §6.2. Every detector has negative fixtures. A detector that misses its
target is removed from the rendered subset rather than excused.

### 6.5 Salience

Rank facts by: mate > decisive material > best-move-only > validated tactical motif >
opening. Do not rank deferred positional features because they are not emitted in v0.1.
Show at most three per move and avoid repeating the same fact kind for consecutive moves
unless it is the main point. The headline names the most important fact; the body adds one
or two supporting facts and the principal variation.

### 6.6 Progressive review

The engine pass is incremental. The UI receives results per ply as they complete, so the
user can read the opening and early middlegame while later positions are analyzed. A
review can be paused, cancelled, or re-run. Results are stored locally; after accounts,
they can be saved to PostgreSQL.

### 6.7 Performance strategy

1. Skip engine work while the game is in the opening book.
2. Quick pass at depth 12 or a 200 ms cap, MultiPV 3.
3. Refine positions with a large ΔW, a mate score, or a tactical fact at depth 18 or a
   1,000 ms cap, MultiPV 5.
4. Cache each eval point in IndexedDB.
5. Cancel on navigation; pause when hidden or when the tab is suspended.
6. Cap depth on mobile and low-memory devices. On a 4 GB Android-class device the review
   must not OOM; target peak JS + WASM memory under 350 MB.
7. Never run the engine on catalogue or lesson pages.

These are starting budgets. The golden corpus and real-device tests calibrate them.

---

## 7. Local-first persistence

### 7.1 Stores

IndexedDB database `gambition`, versioned, with object stores:

| Store | Key | Contents |
|---|---|---|
| `settings` | `id = "current"` | theme, board, pieces, sound, engine defaults |
| `positions` | `id` (UUID) | name, FEN, description, tags, timestamps |
| `analyses` | `id` (UUID) | PGN, settings, summary, moves, timestamps |
| `lessonProgress` | `lessonId` | stars, attempts, hints, completedAt |
| `pathProgress` | `pathId` | current lesson, completed count |
| `puzzleAttempts` | `clientAttemptId` | puzzle ID, moves, solved, hints, duration, rating delta |
| `puzzleHintEvents` | `(clientAttemptId, hintLevel)` | puzzle ID, hint level, source, createdAt |
| `puzzleStats` | `id = "current"` | rating, attempts, solved, streaks |
| `engineCache` | cache key | EvalPoint, size, last used |

Use a small IndexedDB wrapper (`idb`, MIT) and a typed repository layer. UI components do
not call IndexedDB directly.

### 7.2 Rules

- All local records have a client-generated UUID and `createdAt`/`updatedAt`.
- Local storage is versioned; a migration runs on open and reports failure instead of
  silently discarding data.
- Engine cache is capped (for example 50 MB) and evicted least-recently-used.
- `navigator.storage.estimate()` is shown in settings with a "clear cache" action.
- Export all local data as JSON before destructive actions.
- Milestones 1–4 need no server call, account, or external data source. Milestone 5 adds
  the local puzzle API; milestone 6 remains content plus local progress. No account or
  external internet call is required until the user chooses accounts (milestone 7) or a
  future v0.2 explorer connection.

### 7.3 Claim to account (milestone 7)

`POST /api/v1/me/claim-local` accepts a bounded payload. The server:

1. Authenticates the user and enforces a rate limit.
2. Validates every FEN, PGN, move, and exercise ID.
3. Deduplicates positions and analyses by client UUID.
4. Upserts lesson/path progress, keeping the best stars and highest attempts.
5. Validates claimed hint counts 0–3 and inserts `puzzle_hint_events` with
   `source = 'claim'` before replaying the rating.
6. Replays puzzle attempts in chronological order and recomputes the puzzle rating.
7. Inserts attempts idempotently by `clientAttemptId`.
8. Returns per-entity counts and any rejected records.
9. Runs in a transaction per batch, not one unbounded transaction.

The client keeps local data until the user confirms. After confirmation, the server is the
source of truth. Offline analysis still works; account saves show a clear "not saved"
state.

---

## 8. Opening Academy architecture

### 8.1 Data

- Commit the five CC0 TSV files (`a.tsv`–`e.tsv`) with a provenance file containing the
  source URL, commit, retrieval date, SHA-256 per file, line counts, data-row counts, and
  licence.
- The dataset is an **aggregated baseline** of named positions: 3,865 data rows, not 3,865
  unique openings, not every recognised opening, and not every branching line. Per-file
  line counts include one header each; only data rows are catalogue entries.
- `scripts/ingest-openings.ts` parses and validates each row with chessops: it checks PGN
  legality, derives the UCI sequence and canonical EPD, and assigns a unique deterministic
  ID and slug. The committed source TSVs have only `eco`, `name`, and `pgn`; UCI and EPD
  are generated.
- Output: `content/openings/openings.json` plus an EPD index/graph generated at build time.
  Do not hand-edit.
- The catalogue is about 3,865 entries; client-side search over this size is trivial.
- Opening IDs are stable: `eco-slug-name-shortHash(canonicalEpd)`. Duplicate names are allowed.
- Curated opening lines live separately under `content/openings/curated/` with per-record
  provenance (source/author, licence, engine check, reviewer, date). They do not alter the
  baseline counts or silently widen its scope.

### 8.2 Graph and classification

The EPD index is a **graph**, not a single-parent tree. Applying a row's UCI moves from the
initial position yields edges into the named position; transpositions can give a position
multiple incoming and outgoing edges. The UI shows related positions and transposition
links rather than inventing one parent.

**EPD normalization.** An EPD is the first four FEN fields after the position validates:
piece placement, active colour, castling rights in canonical order, and the en passant
target. The halfmove clock and fullmove number are ignored. The en passant target is kept
only when at least one legal en passant capture exists; otherwise it is written as `-`.
This matches the upstream `epd` convention and makes an exact match independent of move
counters or a stale en passant field. Two move orders that reach the same normalized EPD
(including the same active colour, castling rights, and legal en passant state) are the
same graph node and are linked as transpositions. Classification never infers history from
a bare FEN.

Classification has two explicit modes:

1. **FEN-only (exact):** validate the FEN, canonicalize it to EPD using the rules above, and
   look for an exact named position. If none exists, return `matched: false`; never guess
   from a near position and never walk backward without a history.
2. **History (PGN/UCI moves):** replay the supplied line from its start position, collecting
   the canonical EPD at each ply, then walk backward through those visited EPDs. The
   deepest named position encountered is the match, and the response reports
   `mode: "history"` plus the matched ply. The PGN/move history must be legal and
   size-limited.

The review's "book" state is derived from the same baseline EPD index; curated lines are
labeled separately and do not silently change the baseline's book boundaries.

### 8.3 Explorer — deferred

There is no explorer proxy in v0.1. The Lichess explorer endpoints require OAuth as reviewed
on 2026-12-06; anonymous calls and a maintainer's personal token are both forbidden. A
future user-authorised OAuth design is a v0.2 decision and needs a new ADR, consent flow,
encrypted per-user tokens, scope confirmation, caching, and a privacy review. Opening pages
must show no explorer table, placeholder, or external call.

---

## 9. Puzzle architecture

### 9.1 Ingest

`scripts/ingest-puzzles.ts`:

1. Accept `.csv` or `.csv.zst`; use the `zstd` CLI for decompression (documented dev
   dependency) or a pure-JS fallback if added later.
2. Stream-parse with a CSV parser.
3. Validate the FEN, the setup/solution sequence, rating fields, themes, and optional daily
   date.
4. **Orientation:** the CSV FEN is the position **before** the opponent's setup move.
   `moves[0]` is the setup move and `moves[1]` is the solver's first move. Replay `moves[0]`
   from the FEN; reject if illegal. Compute `solver_color` from the side to move after
   `moves[0]`, then validate that the remaining moves alternate and are legal. Reject wrong
   orientation.
5. **Daily date:** treat `DailyDate` as a string of Unix milliseconds. Trim it; an empty
   string or `0` becomes null. Otherwise parse with `Number()`, require a finite safe
   integer, and convert with `new Date(n).toISOString().slice(0, 10)` in UTC. Reject
   malformed, negative, or out-of-range values. Resolve duplicate non-null dates
   deterministically: highest popularity, then highest `nb_plays`, then lowest ID; log
   rejected duplicates.
6. Compute `random_bucket` from a stable hash of the puzzle ID.
7. Write to a staging table with `COPY`, then upsert into `puzzles`.
8. Record source URL, retrieval date, SHA-256, row count, accepted/rejected counts, and
   import timestamp in `schema_meta`.
9. Support `--sample 32` (about 1/32 of rows, about 200k) for development and `--all` for the
   full dataset.
10. Be resumable: a failed import can restart without duplicating rows.

### 9.2 Selection

```sql
-- one bucket chosen in the app: 0..255
SELECT id, fen, moves, rating, themes, solver_color, ...
FROM puzzles
WHERE random_bucket = $1
  AND solver_color = $2
  AND rating BETWEEN $3 AND $4
  AND ($5::text[] IS NULL OR themes @> $5)
ORDER BY random()
LIMIT 1;
```

The rating bounds come from the target rating and the optional difficulty band defined in
`PRODUCT_SPEC.md` and `API_SPECIFICATION.md`; they are not left to the SQL caller. If no row
matches, widen the rating band by 100 (then 200), drop theme filters, then try another
bucket. The query plan and index usage are tested on the sample and full datasets. Never run
an unbounded `ORDER BY random()` over the full table.

The index `(random_bucket, solver_color, rating)` supports this path, and GIN indexes cover
themes. Solver colour is never inferred from the FEN's original active colour at query time.

### 9.3 Attempts and rating

The client validates moves for instant feedback. The server re-validates the full attempt
when an account exists and is the authority for the rating.

**Elo rule.** Let `R` be the user's puzzle rating before the attempt, `P` the puzzle's
fixed CSV rating, and `S` the attempt score:

```text
E = 1 / (1 + 10^((P - R) / 400))
S = 1.0  if solved with 0 hints
S = 0.5  if solved with 1 or more hints
S = 0.0  if not solved
R' = clamp(round_half_away_from_zero(R + 32 * (S - E)), 400, 3500)
ratingDelta = R' - R
```

`K` is always 32. Multiple hints do not reduce `S` below 0.5. Rounding is to the nearest
integer with exact halves away from zero. Both `rating_before` and `rating_after` are
clamped to 400–3500.

**Attempt recording.** Every unique completed attempt is recorded once, solved or not:

1. Load the puzzle and its expected move list.
2. Apply `moves[0]` (the setup move) from the stored FEN with chessops.
3. Replay the solver's moves from the resulting position. Derive `solved` from whether the
   full expected continuation was played; a client `solved` flag that disagrees is `422`.
   A failed attempt stores the correct solver prefix before the first wrong move (possibly
   an empty array), never the setup move.
4. Count server-recorded hint events for `(user_id, client_attempt_id, puzzle_id)`. The
   attempt payload cannot set `hintsUsed`; authenticated hints are recorded through the
   hint endpoint before the attempt is submitted.
5. Compute Elo with the stored rating, the fixed puzzle rating, and the score above.
6. Insert the attempt idempotently by `(user_id, client_attempt_id)`; a duplicate returns
   the original result and never applies a second rating change. A retry is a new attempt
   with a new `client_attempt_id`.
7. Update `user_puzzle_stats` in the same transaction: every attempt increments `attempts`;
   a solve increments `solved` and the current streak; a failure resets the current streak.
8. Return rating before/after, the derived hint count, and the next review state.

**Hint events.** Authenticated hint use is stored in `puzzle_hint_events` by
`POST /api/v1/puzzles/{id}/hints`; levels are sequential, repeated levels are idempotent,
and events after the attempt exists are rejected. Guests record hints locally and submit
the count once through the claim payload; the server records those as `source = 'claim'`
events before replaying the rating. After claim, the server event log is authoritative.
Because the puzzle payload is delivered to the client for instant feedback, the rating is
not an anti-cheat or competitive score; server-side hint events ensure the Elo calculation
does not take a client-supplied count from the attempt request.

Guests use the same Elo formula locally. Claiming a guest history replays attempts
server-side; the client's rating is never trusted.

---

## 10. Accounts architecture (milestone 7)

- Better Auth with the Drizzle adapter, mounted at `/api/auth/*`.
- Email/password, email verification, password reset.
- Database sessions, HttpOnly cookies, `Secure` in production, `SameSite=Lax`.
- Origin checks on mutations; CSRF protection per Better Auth and route policy.
- Better Auth's rate limits plus route-level limits.
- **Schema generation:** the Better Auth base schema is generated by the Better Auth CLI
  against the pinned library version, not hand-written. Custom fields (`skillLevel`, `role`)
  are declared through Better Auth's supported `additionalFields` extension mechanism, then
  the Drizzle migration is generated and reviewed. Upgrading Better Auth requires
  regenerating the schema and reviewing the diff.
- `user` custom fields: `skillLevel` (`beginner` | `intermediate` | `advanced`), `role`
  (`user` | `admin`, reserved), `createdAt`, `updatedAt`.
- `user_settings` one-to-one.
- `legal_acceptances` versioned.
- Email adapter: Mailpit in development from milestone 7; SMTP in any deployment. No
  provider SDK in application code.
- No OAuth, passkeys, 2FA, public profiles, or admin UI in v0.1.
- The local skill-level choice exists from milestone 1 and is claimed at milestone 7.

Session and account tables are owned by Better Auth. Custom tables reference `user.id`
with `ON DELETE CASCADE`.

---

## 11. API and server boundaries

- Route handlers under `apps/web/src/app/api/v1/**/route.ts`.
- Request/response schemas in `packages/contracts` with zod.
- Server services in `apps/web/src/server/**`; they call `packages/db` and `packages/chess`.
- Route handlers are thin: authenticate, validate, call a service, map errors.
- Errors use RFC 9457 `application/problem+json`.
- Cursor pagination for user history; no offset pagination on growing tables.
- Idempotency via client IDs or `Idempotency-Key`. `Idempotency-Key` results are stored in
  the `idempotency_keys` table, scoped to `(user, operation)`, with a request-body hash,
  status, response body, and expiry (24 hours). A repeated key returns the stored result;
  a reused key with a different body returns `409`. Expired keys are purged by the
  maintenance script.
- Public content responses use `ETag` and `Cache-Control`; authenticated responses are
  `no-store`.
- The API is versioned at `/api/v1`; breaking changes require `/api/v2`.
- No GraphQL, tRPC, or server actions in v0.1.

Detailed endpoints are in `API_SPECIFICATION.md`.

---

## 12. Security architecture

### 12.1 Trust boundaries

| Boundary | Rule |
|---|---|
| Browser → API | Treat all input as hostile; zod validation; size limits; auth checks |
| Browser → hint count | Authenticated attempts use server-recorded hint events; the attempt payload cannot set `hintsUsed`. Guest counts are client-reported only during the one-time claim. |
| API → PostgreSQL | Parameterized Drizzle queries; no raw SQL with user input |
| API → external services | None for user data in v0.1. Email SMTP is operator-configured and fixed; no URL fetching from user input |
| Browser → engine | Engine output is data; facts are replayed and validated before display |
| Content → app | MDX is repository-trusted, compiled at build, no raw HTML from users |

### 12.2 Controls

- **XSS:** React escaping; no `dangerouslySetInnerHTML`; MDX whitelist; plain-text fields.
- **CSRF:** SameSite cookies, origin checks, Better Auth protections.
- **SQL injection:** Drizzle parameterization; reviewed raw SQL only for ingestion.
- **SSRF:** no user-supplied URLs are fetched. v0.1 has no external data API call. If a
  user-authorised Lichess explorer returns in v0.2, it must use a fixed allowlisted host and
  a dedicated OAuth design, never a URL from the client.
- **PGN/FEN DoS:** 5 MB PGN, 500 plies, 100 variations, 200-char FEN, parse timeouts,
  server-side re-validation before storage.
- **Abuse:** per-IP and per-user limits; import/claim quotas; Cloudflare/Turnstile later if
  needed.
- **Secrets:** server-only env; never `NEXT_PUBLIC_`; no secrets in logs.
- **CSP:** `default-src 'self'`; `script-src 'self' 'wasm-unsafe-eval'`; `worker-src
  'self'`; `style-src 'self' 'unsafe-inline'` (Tailwind/React inline styles); `img-src
  'self' data: blob:`; `font-src 'self'`; `connect-src 'self'`; `object-src 'none'`;
  `base-uri 'self'`; `frame-ancestors 'none'`. Dev mode relaxes what Next.js requires.
- **Dependencies:** lockfile, pinned versions, `pnpm audit`, Dependabot, licence scan.
- **Privacy:** no third-party analytics; minimal logs; account export/delete; session IP
  retained only for session security and purged with the session.

---

## 13. Performance architecture

### 13.1 Client

- Server-render content pages; hydrate only interactive islands.
- Lazy-load the board, engine, and review route.
- Keep the engine asset out of the initial bundle; prefetch on intent.
- Use CSS for board theming; no runtime style libraries.
- Self-host subset fonts with `next/font/local`.
- Avoid large images; pieces are optimized SVGs; diagrams are DOM/SVG.
- Code-split the opening catalogue search and lesson exercise engine.
- Measure with Lighthouse CI and the bundle analyzer.

### 13.2 Server and database

- Indexes for every hot query: puzzle selection by `(random_bucket, solver_color, rating)`,
  attempts by user, lesson progress, saved positions, analyses by user.
- No N+1 queries; batch or join explicitly.
- Content is static or cached; no database query for lesson prose.
- API responses are small; no raw engine dumps.
- Use `EXPLAIN (ANALYZE, BUFFERS)` for new query patterns on realistic data.

### 13.3 Engine

- One worker, one search, cancellable; cancel-to-idle target p95 < 250 ms on a low-end phone.
- Quick pass plus targeted refinement.
- IndexedDB cache and recoverable state after tab suspension.
- Adaptive depth and pause on hidden tabs.
- No engine on pages that do not need it.
- Measured low-end device benchmark before declaring performance done.

---

## 14. Testing architecture

| Layer | Tool | Scope |
|---|---|---|
| Unit | Vitest | chess rules, notation, SEE, detectors, classification, templates, rating, schemas |
| Property | fast-check | FEN/PGN round-trip, legal move invariants, board symmetry, SEE bounds |
| Golden | Vitest fixtures | engine eval points, fact extraction, explanation snapshots |
| Integration | Vitest + Testcontainers | PostgreSQL schema, queries, API, auth, claim, rate limits |
| E2E | Playwright | board, studio, analysis, openings, puzzles, lessons, accounts |
| Accessibility | axe + manual | key pages, board keyboard, screen reader |
| Visual | Playwright screenshots | themes, responsive layouts, board states |
| Performance | Lighthouse CI, bundle analyzer, engine benchmark | budgets |
| Security | audit, CodeQL, secret scanning, licence scan | CI |

Rules:

- Chess logic is tested against known positions, not snapshots alone.
- Engine tests use fixed depth and fixtures; timing assertions are separate and generous.
- Fact tests prove rejection when evidence is tampered with, and measure precision/recall
  for the core detector subset against the golden corpus.
- Integration tests use a real PostgreSQL 17 container, not a mock, from milestone 5.
- Puzzle ingest tests cover `moves[0]` as setup, `moves[1]` as the solver's first move,
  the real Lichess `00008` row (after `f2g3`, White is to move), FEN active colour
  differing from `solver_color`, wrong-orientation, illegal-setup and illegal-continuation
  rejection, and rejection of solver payloads containing opponent moves. They also cover
  string-typed UTC `DailyDate` boundaries, zero/null/malformed dates, and duplicate
  resolution. See `DATABASE_SCHEMA.md` §5.3 for the fixture matrix.
- Puzzle rating tests cover clean/hinted/failed scores, K = 32, rounding, 400–3500
  clamping, a hinted `00008` solve from 1500 to 1513, duplicate idempotency, and
  server-derived hint counts scoped to the attempt's puzzle. A request that supplies
  `hintsUsed` is rejected.
- Book-grade regression: a known pre-move EPD plus a legal move that is not a known
  outgoing edge is not `book` and has no `opening` tag; a known edge is `book`.
- Opening tests cover exact-EPD-only FEN classification, history walk-back, transposition
  graph links, the baseline/curated split, and EPD normalization: move counters ignored,
  an illegal en passant target normalized to `-`, a legal en passant target retained, and
  different move orders merging at the same EPD.
- Idempotency tests cover repeated keys, reused keys with different bodies, expiry, and
  concurrent duplicate requests.
- Critical E2E flows are required before a milestone gate.
- Device benchmarks from `PRODUCT_SPEC.md` §3.3 are recorded in `BENCHMARKS.md` before
  milestone 2 and 3 gates.
- Test data is original, public domain, or CC0; no copyrighted PGN collections.

---

## 15. Observability

- Structured JSON logs with pino; request ID, route, status, duration, user ID (not email),
  and error code.
- No board contents, PGNs, or engine lines in logs.
- `/api/v1/health` returns app and database status (database optional before milestone 5).
- `/api/v1/version` returns git SHA, build time, engine version, openings dataset version,
  and puzzle dataset version.
- Client error boundary with a readable fallback and a "copy diagnostics" action.
- Sentry is optional and free-tier only, added at deployment if useful. No paid APM.
- Metrics are first-party and aggregate; no third-party trackers.

---

## 16. Portability and deployment

### 16.1 Local

Milestones 1–4 need no PostgreSQL and no Mailpit:

```text
pnpm install
cp .env.example .env      # optional until an env var is needed
pnpm dev
```

Milestone 5 adds PostgreSQL:

```text
docker compose up -d db
# set DATABASE_URL in .env
pnpm db:migrate
pnpm ingest:puzzles --sample 32
pnpm dev
```

Milestone 7 adds Mailpit and auth/email variables:

```text
docker compose up -d db mailpit
# set BETTER_AUTH_* and EMAIL_* in .env
pnpm db:migrate
pnpm dev
```

The web app runs on the host for fast reload; PostgreSQL and Mailpit run in Docker when the
current milestone needs them. A `full` Compose profile builds and runs the web image for
production-like checks. Docker is not a prerequisite for milestones 1–4.

### 16.2 Packaging

- Multi-stage Dockerfile, Next.js `output: "standalone"`, non-root user, healthcheck.
- Runtime env: `DATABASE_URL` (milestone 5+), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`,
  `EMAIL_*` (milestone 7), `NEXT_PUBLIC_APP_URL`, `PROBLEM_TYPE_BASE_URL`.
- No build-time secrets.
- Migrations run as an explicit command, not on every container start.
- Primary runtime is Node.js 26 Active LTS. Keep a CI compatibility job on Node 24 only
  while a pinned dependency requires the fallback.

### 16.3 Hosting later

Any host that runs a Node.js 26 container and provides PostgreSQL 17 can run Gambition.
Free options to evaluate after the MVP: Cloudflare (via an OpenNext adapter) plus Neon
Postgres, or a free/small VPS. Serverless caveats:

- In-memory rate limits become per-instance; move them to Postgres or a shared store if
  multiple instances run.
- Long-running scripts (puzzle ingest) must run outside the request path.
- The full puzzle database may exceed a free database tier; use the sample mode.
- Next.js server features must be compatible with the chosen adapter.
- A future user-authorised Lichess explorer would need shared cache and token storage; it is
  not part of v0.1.

No hosting decision is made in v0.1. The application must not import a provider SDK.

---

## 17. Failure modes

| Failure | Behaviour |
|---|---|
| Engine fails to load | Show a clear error, retry, and keep the board usable; analysis disabled |
| Engine crashes mid-search | Terminate worker, recreate, offer re-run from the last completed ply |
| IndexedDB quota exceeded | Warn, offer cache clear/export; do not silently drop saved work |
| Tab suspended/discarded | Review state is recoverable from IndexedDB; no silent loss |
| PostgreSQL unavailable (milestone 5+) | Puzzle/account routes return 503; static content and local analysis still work |
| Email delivery fails | Show a specific error and retry path; do not claim the email was sent |
| Daily puzzle absent for the UTC date | Return a clear "no daily puzzle today" state; never pick an arbitrary row |
| Claim payload too large | Return 413 with limits; client splits or trims with user confirmation |
| Invalid PGN/FEN | Specific validation error; no partial save |
| Worker search hangs | Stop timeout, terminate, recreate, report |

---

## 18. Architecture decisions

The rationale for each major choice is in `DECISIONS.md`. The most consequential are:
AGPL-3.0, the modular monolith, client-side Stockfish, deterministic fact-based
explanations, local-first data with an account claim, a bundled baseline opening graph,
PostgreSQL puzzles, no live opening explorer in v0.1, and no worker or deployment in v0.1.

---

## 19. Post-v0.2 future architecture concepts (unscheduled)

> **Status:** Future proposal (post-v0.2). No multiplayer, real-time transport, or Fair
> Play telemetry is implemented in v0.1 or v0.2.

### 19.1 Authoritative Play & Matchmaking

- **Authoritative server state:** Legal move validation (via `packages/chess`), server-
  controlled chess clocks, protection against forged/reordered moves, replay/request
  manipulation prevention, and persistent game state with reconnection recovery.
- **Unresolved technical decisions:** Real-time transport (e.g., WebSocket vs. SSE +
  mutations), matchmaking queue topology, Daily deadline notification delivery, and the
  independent rating algorithm for Bullet, Blitz, Rapid, and Daily (to be researched
  before implementation).

### 19.2 Presentation-only customisation boundary

- Expanded board themes, custom light/dark square colours, personal saved themes, and
  additional piece sets remain strictly client/profile presentation preferences. They never
  mutate game state or affect the opponent's board rendering.

### 19.3 Fair Play & privacy boundaries

- **Multi-signal analysis:** Server-side evaluation of long-term cross-game patterns,
  timing, rating progression, and account-abuse signals. Detection thresholds, signal
  weights, and sensitive heuristics remain private and are never shipped to client bundles.
- **Visibility/focus telemetry:** Future rated live human games may record minimal,
  disclosed `visibilitychange` / focus-loss timestamps. Browser Visibility APIs only report
  whether Gambition's own document is visible or hidden; they cannot inspect other tabs or
  OS processes. Such events are weak contextual signals only and never trigger automatic
  bans or penalties.
- **Prohibited practices:** No keylogging, covert screen recording, unannounced camera
  monitoring, secret other-tab inspection, or unauthorised process scanning. Any future
  intensive tournament proctoring requires a separate opt-in system with explicit notice,
  consent, security, and privacy controls.
- **Separation of scoring and enforcement:** Automated risk scoring is distinct from a
  final finding of misconduct; uncertain cases require human review and an appeals path.
