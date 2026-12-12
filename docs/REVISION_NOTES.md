# Gambition — Revision Notes

Date: 2026-12-06; re-audited 2026-12-10; patched 2026-12-12
Status: planning revision complete; implementation not started
Scope: the nine Gambition planning documents (`AGENTS.md` plus eight project documents)
and this revision log, currently staged in this directory for review. Final layout:
`AGENTS.md` at the repository root; the eight project documents and this log under `docs/`.

This file records every correction made in response to the review, the sections changed,
the upstream evidence used, and the decisions that still need a human. No application code,
repository file, or dataset was modified.

---

## 1. Review findings and resolutions

| # | Finding | Resolution | Primary documents |
|---|---|---|---|
| 1 | The Lichess opening explorer is now OAuth-gated, so the planned anonymous proxy is invalid | Removed `/api/v1/explorer`, the proxy, cache, explorer table, placeholder, and token env var. Deferred live statistics to v0.2 behind a user-authorised OAuth design and a revised ADR-012. | DECISIONS, PRODUCT_SPEC, DATA_SOURCES, ARCHITECTURE, API_SPECIFICATION, DATABASE_SCHEMA, DESIGN_SYSTEM, ROADMAP, AGENTS |
| 2 | Puzzle setup/solution orientation was wrong | Defined the CSV FEN as the position **before** the opponent's setup move. `moves[0]` is the setup move; `moves[1]` is the solver's first move. Ingest replays `moves[0]` and computes `solver_color` from the resulting side to move. | DECISIONS, PRODUCT_SPEC, DATA_SOURCES, ARCHITECTURE, DATABASE_SCHEMA, API_SPECIFICATION, DESIGN_SYSTEM, ROADMAP, AGENTS |
| 3 | The openings dataset was described as a complete opening tree | Scoped it as an aggregated **baseline of named positions**: 3,865 data rows across five TSVs, not 3,865 unique openings or positions. Transpositions are graph links. Curated lines have separate provenance and never extend the baseline silently. | DECISIONS, PRODUCT_SPEC, DATA_SOURCES, ARCHITECTURE, API_SPECIFICATION, DATABASE_SCHEMA, DESIGN_SYSTEM, ROADMAP, AGENTS |
| 4 | FEN-only classification and history walk-back were conflated | Split the contract: bare FEN = exact EPD match only (`matched: false` on a miss, `ply: null`); supplied PGN/UCI history = replay and backward walk, reporting `mode: "history"` and the matched ply. Both modes and their tests are explicit. | DECISIONS, PRODUCT_SPEC, DATA_SOURCES, ARCHITECTURE, API_SPECIFICATION, ROADMAP, AGENTS |
| 5 | "Accuracy" / "expected-point retention" was mathematically mislabelled | Replaced it with **win-chance retention** = `100 − mean(ΔW)`, clamped to 0–100, under a pinned logistic win-probability model. Explicitly not expected score, not draw-aware, and not Lichess Accuracy. No conventional accuracy score ships. | DECISIONS (ADR-025), PRODUCT_SPEC, ARCHITECTURE, API_SPECIFICATION, DATABASE_SCHEMA, DESIGN_SYSTEM, ROADMAP, AGENTS |
| 6 | Solver-colour and difficulty filters were underspecified | Added stored `solver_color` (after the setup move), an index on `(random_bucket, solver_color, rating)`, and five server-resolved difficulty bands relative to target rating, clamped to 400–3500. | DECISIONS, PRODUCT_SPEC, ARCHITECTURE, DATABASE_SCHEMA, API_SPECIFICATION, DESIGN_SYSTEM, ROADMAP, AGENTS |
| 7 | `DailyDate` milliseconds were treated ambiguously, with no null/duplicate policy | Convert Unix milliseconds explicitly to a UTC date with `new Date(Number(ms)).toISOString().slice(0, 10)`; the CSV field is a string (see the 2026-12-10 re-audit). Zero/null/missing becomes `NULL`; invalid values reject the row. Duplicate non-null dates resolve by highest popularity, then highest plays, then lowest ID. A missing daily date returns a clear 404 state. | DECISIONS, PRODUCT_SPEC, DATA_SOURCES, ARCHITECTURE, DATABASE_SCHEMA, API_SPECIFICATION, ROADMAP, AGENTS |
| 8 | Setup instructions required PostgreSQL and Mailpit from day one | Made setup milestone-scoped: milestones 1–4 need only Node 26 and pnpm; PostgreSQL starts at milestone 5; Mailpit/email starts at milestone 7. | DECISIONS, PRODUCT_SPEC, ARCHITECTURE, ROADMAP, AGENTS |
| 9 | "All skill levels" conflicted with a curriculum that implied advanced/expert depth | Kept all levels welcome for Studio, Analysis, and Puzzles. Stated the narrower launch curriculum (roughly 800–1800, beginner-to-club) and removed any promise of an expert/master path. Local skill choice is `beginner`, `intermediate`, or `advanced`. | DECISIONS, PRODUCT_SPEC, API_SPECIFICATION, DESIGN_SYSTEM, ROADMAP, AGENTS, ARCHITECTURE, DATABASE_SCHEMA |
| 10 | The first detector release was too broad and under-tested | Reduced the first release to **mate, hanging piece, fork, pin, discovered attack, promotion**. Defined precision/recall targets, negative fixtures, an evidence-score confidence field, counterfactual evidence for causal wording, and a template linter. Deferred all positional and extra tactical detectors. | DECISIONS (ADR-008), PRODUCT_SPEC, ARCHITECTURE, DESIGN_SYSTEM, ROADMAP, AGENTS |
| 11 | Idempotency was only described as in-memory or client-ID based | Added the `idempotency_keys` table: user, operation, key, request hash, stored status and response, expiry. Same key + same body replays the response; same key + different body returns 409. Added a unique `(user_id, client_attempt_id)` constraint for attempts and maintenance cleanup. | DECISIONS, PRODUCT_SPEC, ARCHITECTURE, DATABASE_SCHEMA, API_SPECIFICATION, ROADMAP, AGENTS |
| 12 | Better Auth tables were hand-written and custom fields were unspecified | Base schema is generated by the Better Auth CLI against the pinned version; custom `user` fields use Better Auth's supported `additionalFields` mechanism. The Drizzle migration is generated and reviewed. Generated schema wins over the planning draft. | DECISIONS, PRODUCT_SPEC, ARCHITECTURE, DATABASE_SCHEMA, API_SPECIFICATION, ROADMAP, AGENTS |
| 13 | Node 24 was the primary target | Made Node.js 26 Active LTS primary. Node 24 is a documented fallback only if a pinned dependency fails, with a temporary CI compatibility job. | DECISIONS, PRODUCT_SPEC, ARCHITECTURE, ROADMAP, AGENTS |
| 14 | Board customisation scope was undefined | Fixed v0.1 to five board presets (Ivory & Forest, Paper & Ink, Tournament Green, Slate & Copper, High Contrast) and three licensed piece sets (Chessnut, Cburnett, Kiwen Suwi). No arbitrary colours, uploads, or saved custom themes. | DECISIONS, PRODUCT_SPEC, DESIGN_SYSTEM, DATABASE_SCHEMA, API_SPECIFICATION, ROADMAP |
| 15 | Performance targets were not measurable on low-end hardware | Added a device benchmark matrix (low-end Android, mid Android, iPhone, low-end laptop, reference laptop), concrete targets, and a requirement to record measured results in `BENCHMARKS.md`; no unmeasured claims. | PRODUCT_SPEC, ARCHITECTURE, ROADMAP, AGENTS |
| 16 | Move grades and contextual tags were mixed in one classification | Split `grade` (`book`, `forced`, `best`, `good`, `inaccuracy`, `mistake`, `blunder`) from `tags` (`critical`, `sacrifice`, `opening`, `mate`, `promotion`, `tactical`). `sacrifice` is SEE < −1.0, descriptive only, never proof of soundness. | DECISIONS (ADR-025), PRODUCT_SPEC, ARCHITECTURE, API_SPECIFICATION, DATABASE_SCHEMA, DESIGN_SYSTEM, ROADMAP, AGENTS |
| 17 | Error type URLs used an unverified `gambition.org` domain | Replaced with configurable `PROBLEM_TYPE_BASE_URL` defaulting to the reserved placeholder `https://gambition.invalid/errors`. The canonical domain is an explicit open decision. | API_SPECIFICATION, ARCHITECTURE, AGENTS |
| 18 | TSV line counts were presented as data-row counts | Distinguished 3,870 lines (including one header per file) from 3,865 data rows. Recorded per-file counts and required both in provenance. | DECISIONS, PRODUCT_SPEC, DATA_SOURCES, ARCHITECTURE, API_SPECIFICATION, DATABASE_SCHEMA, ROADMAP, AGENTS |
| 19 | Upstream claims needed citations | Added the explorer OpenAPI URL, the Lichess puzzle database URL, the `chess-openings` repository URL, and retrieval dates. Claims that could not be verified were removed rather than invented. | DATA_SOURCES, DECISIONS, PRODUCT_SPEC |

---

## 2. Document-by-document changes

### 2.1 `DECISIONS.md`

- **ADR index:** ADR-010, ADR-011, ADR-012, ADR-013, ADR-017, ADR-018 marked revised; ADR-012 status corrected from "reopened and superseded" to "accepted (revised)"; ADR-025 added.
- **ADR-008:** added the six-detector first-release subset, evidence-score confidence, counterfactual causal rule, and no strategic-explanation promise.
- **ADR-009:** added `idempotency_keys` storage for the local-data claim.
- **ADR-010:** rewrote as the baseline CC0 opening graph; added counts, graph/transposition semantics, curated provenance, and the two classification modes.
- **ADR-011:** added puzzle orientation, `solver_color`, and `DailyDate` conversion.
- **ADR-012:** fully rewrote the explorer decision; cited the OAuth OpenAPI change; withdrew the proxy; listed the requirements for any v0.2 user-authorised OAuth feature.
- **ADR-013:** added generated Better Auth schema and `additionalFields`.
- **ADR-015:** Node 26 primary, Node 24 documented fallback, milestone-scoped infrastructure.
- **ADR-017:** fixed board customisation to five presets and three piece sets.
- **ADR-018:** all levels welcome, beginner-to-club launch curriculum, no expert/master path.
- **ADR-025 (new):** separated grades from contextual tags and defined win-chance retention.

### 2.2 `PRODUCT_SPEC.md`

- §1 Product/audience: beginner-to-club launch path; all levels welcome; no expert/master promise.
- §2 Milestones/non-goals/deferred: explorer excluded; board customisation and extra piece sets deferred; grades/tags wording.
- §3.1 Portability: Node 26 primary, Node 24 fallback, milestone-scoped PostgreSQL/Mailpit.
- §3.3 Performance: device matrix, low-end targets, measured-results rule.
- §5 Studio acceptance: measured mobile memory, tab suspension, cancel-to-idle.
- §6 Analysis: six-detector subset, confidence/causal rules, precision/recall targets, grade/tag split, win-chance retention, causal evidence, benchmark gates.
- §7 Openings: 3,865 data-row baseline, graph and transposition semantics, exact/history classification, no explorer, curated provenance.
- §8 Puzzles: correct setup/solution orientation, `solver_color`, difficulty bands, `DailyDate` rules, missing-daily state, acceptance tests.
- §9 Learning: beginner-to-club goal and paths; no expert curriculum.
- §10 Accounts: generated Better Auth schema, skill-level scope, `idempotency_keys`, concurrent-repeat acceptance.
- §11 Content plan: distinct TSV line count and data-row count.
- §12/§13 Metrics/release: win-chance retention wording; low-end benchmark release gate.
- §14 Risks: replaced the old explorer rate-limit risk with OAuth deferral and baseline-scope risk.

### 2.3 `DATA_SOURCES_AND_LICENSING.md`

- §2 Source summary: explorer marked deferred to v0.2 with the OAuth reason.
- §3 Puzzles: added orientation, `solver_color`, UTC `DailyDate`, snapshot counts and source URL.
- §4 Openings: baseline scope note, per-file line/data-row table, graph/transposition use, curated-line provenance, pinned commit.
- §5 Explorer (deferred): cited the OpenAPI OAuth declaration, defined what a future user-authorised design must specify, and banned anonymous calls, personal tokens, and placeholders.
- §15 Prohibited practices: added Lichess personal tokens and anonymous explorer calls.
- §17 Attribution: explorer attribution applies only if a future user-authorised feature ships.
- §20 Review cadence: re-check upstream OAuth requirements before any explorer work.

### 2.4 `ARCHITECTURE.md`

- Goals/system context: removed the explorer from the context and data flow; Node 26 primary.
- §5.4/§6 Review pipeline: exact/history classification, grades/tags, win-chance retention, six validated detectors, evidence and counterfactual validation.
- §6.3 Win probability: pinned logistic model, ΔW definition, grade thresholds, contextual tags, no "brilliant".
- §6.4 Facts: reduced fact union, evidence score, validator steps, counterfactual rule, typed-template fallback.
- §8 Opening Academy: baseline graph, counts, curated provenance, classification modes, explorer deferred.
- §9 Puzzles: setup/solution ingest, `solver_color`, `DailyDate`, deterministic duplicate resolution, selection query, attempt replay from `moves[1]`, idempotency.
- §10 Accounts: generated Better Auth schema and `additionalFields`, skill-level claim, milestone 7 email.
- §12 API conventions: persisted idempotency keys and body hashes.
- §13 Security/performance: removed explorer SSRF/cache surface; added puzzle index and no-external-call rules.
- §14 Testing: precision/recall, negative fixtures, orientation and daily-date tests, idempotency concurrency.
- §16 Portability: milestone-scoped local setup, Node 26 runtime, configurable problem-type base URL, v0.2 explorer note.
- §17 Failure modes: added missing daily-puzzle state.
- §19 Closing rationale: baseline opening graph and no explorer.

### 2.5 `API_SPECIFICATION.md`

- §1.6 Idempotency: persisted `idempotency_keys`, request hash, stored response, 409 on body mismatch, attempt unique constraint.
- §2 Problem details: `gambition.invalid` placeholder and `PROBLEM_TYPE_BASE_URL`; removed explorer error type.
- §3 Cache/limits: removed explorer cache and limit; added opening classification limit.
- §4 Endpoint map: removed `/explorer`; documented that no explorer route or placeholder exists.
- §4 Openings: graph incoming/outgoing/transposition response; exact/history classify request and response; `mode`, `ply`, illegal-history errors; explorer deferred note.
- §5 Puzzles: solver-colour semantics, five difficulty bands with clamping/fallback, corrected example orientation, daily 404 state, solver-only `movesPlayed`, rating recomputation.
- §6/§7 Accounts/exports: generated Better Auth schema; skill-level copy; solver-only attempt export.
- §8 Analysis reports: `grade` + `tags`, `winChanceRetention`, tag counts.
- §10 Error catalogue: dependency-unavailable replaces upstream-unavailable.
- §12 Checklist: no live explorer or external data call.

### 2.6 `DATABASE_SCHEMA.md`

- Relationship diagram: added `idempotency_keys`.
- §4 Better Auth: generated-schema rule and `additionalFields`; `skill_level` in `user`.
- §5.3 Puzzles: `solver_color`, index `(random_bucket, solver_color, rating)`, orientation, `DailyDate`, difficulty-band note.
- §5.4 Attempts: `moves_played` stores solver moves only and excludes the setup move.
- §5.11 `idempotency_keys` (new): columns, SQL, transaction and expiry rules.
- §5.12 `schema_meta`: opening provenance now records lines, data rows, unique EPDs, scope, curated counts.
- §7.1 Puzzle next: solver colour and resolved rating bounds.
- §7.4 Daily puzzle: UTC date query and 404 state.
- §7.5/§8 Reports: grade/tag split and `winChanceRetention`; old `accuracy` rejected.
- §9 Retention: idempotency keys 24 hours; maintenance purges them.
- §10/§13 v0.2: explorer cache described as a future user-authorised OAuth store, not an anonymous proxy.

### 2.7 `DESIGN_SYSTEM.md`

- §6.2: replaced `ClassificationTag` with `GradeLabel` plus a separate `ContextTag`; sacrifice/compensation wording.
- §6.3 Settings: fixed board/piece scope; local skill level and audience copy.
- §7.3/§7.4 Board: five presets and three piece sets are the complete v0.1 scope.
- §10.1 Terminology: grades versus tags; win-chance retention, not accuracy; no sound-sacrifice claim from SEE.
- §11.4 Openings: baseline wording, graph/transposition presentation, no explorer table or connect control.
- §11.5 Puzzles: solver colour after setup, solver-colour/difficulty filters.
- §11.7 Account/settings: skill-level and board-scope copy.
- §12 Iconography: only validated detector icons.
- §14 QA: all five themes with all three piece sets.

### 2.8 `ROADMAP.md`

- §2 Timeline: opening risk changed from dataset/explorer etiquette to baseline scope/classification; puzzle risk includes orientation and daily dates.
- §3 Foundation: local skill-level choice; fixed board/piece acceptance.
- §4 Studio: device benchmark gate and low-end measurements.
- §5 Analysis: classification modes, win-chance retention, six-detector subset, precision/recall and causal tests, benchmark gate.
- §6 Openings: baseline counts, graph/transpositions, exact/history classification, curated provenance, no explorer, exit tests.
- §7 Puzzles: orientation, `solver_color`, difficulty bands, `DailyDate`, indexes, tests, missing-date state.
- §8 Learning: beginner-to-club goal.
- §9 Accounts: generated Better Auth schema, `idempotency_keys`, claim concurrency tests.
- §10/§11 Testing/release: orientation, daily-date, idempotency, low-end matrix, opening counts.
- §12 v0.2 backlog: user-authorised explorer placed behind OAuth/PKCE/consent/privacy.
- §13/§14 Cut lines and assumptions: Node 26 primary, milestone-scoped setup.

### 2.9 `AGENTS.md`

- §2 Repository layout: baseline graph and curated lines.
- §3 Setup: Node 26 primary, Node 24 fallback, milestone-scoped PostgreSQL/Mailpit.
- §5 Environment: removed `LICHESS_USER_AGENT`; added `PROBLEM_TYPE_BASE_URL`.
- §6 Non-negotiable invariants: no live explorer, Node 26, persisted idempotency.
- §7.5 API: `idempotency_keys`, not in-memory state.
- §7.4 Database: generated Better Auth schema, solver-colour filtering, idempotency transaction rules.
- §8.2 Evaluation: grades/tags, win-chance retention, no accuracy label.
- §8.3/§8.4 Facts and SEE: six-detector subset, evidence score, counterfactual causal evidence, negative tests, sacrifice semantics.
- §9 Engine rules: low-end device matrix and `BENCHMARKS.md`.
- §10 Local-first rules: skill level before accounts.
- §12 Licensing rules: baseline/curated split and 3,870/3,865 distinction.
- §13/§14 Security and testing: OAuth deferral, generated auth schema, orientation/daily-date/idempotency tests.
- §18 Do not: personal token, anonymous explorer call, FEN-colour inference, accuracy label, SEE-only sacrifice claim.

### 2.10 `REVISION_NOTES.md`

- This file. New.

---

## 3. Cross-document consistency checks

- **Explorer:** no `/api/v1/explorer` route, no explorer UI table, no placeholder, no proxy cache, no `LICHESS_USER_AGENT`, no anonymous call, and no personal token remains as an approved design. Every remaining mention says "deferred" or "prohibited", or is a v0.2 requirement.
- **Opening counts:** every document uses 3,865 data rows and 3,870 TSV lines (including headers), or explicitly says "about 3,865 entries". The earlier approximate count is gone.
- **Puzzle orientation:** every document says FEN is before `moves[0]`; `moves[0]` is setup; `moves[1]` is the solver's first move; `solver_color` is the side to move after `moves[0]`.
- **Metric:** every product-facing reference uses "win-chance retention". "Accuracy" appears only in prohibitions, the old-name rejection note, or the unrelated phrase "rating accuracy" in ADR-018's revisit trigger.
- **Grades/tags:** `grade` and `tags` are separate in the data model, API, UI, tests, and prose. `sacrifice` and `critical` are never grades.
- **Daily date:** all documents use explicit UTC conversion, null-as-null, deterministic duplicate resolution, and a missing-date 404 state.
- **Node:** Node 26 is primary everywhere; Node 24 appears only as the documented fallback.
- **Board scope:** five presets and three piece sets everywhere; no arbitrary colours or saved themes.
- **Skill levels:** `beginner`, `intermediate`, `advanced` are the stored values; the launch curriculum is beginner-to-club; all levels are welcome.
- **Auth:** generated base schema plus `additionalFields` everywhere; no hand-written Better Auth tables.
- **Idempotency:** stored in `idempotency_keys` everywhere; 24-hour expiry; request-body hash; 409 on mismatch.
- **Error URLs:** no approved `gambition.org` URL; the placeholder is `gambition.invalid`, configurable through `PROBLEM_TYPE_BASE_URL`.
- **No placeholders/TODOs:** a scan for `TODO`, `TBD`, `FIXME`, and `???` in the planning documents returned none.

---

## 4. Upstream evidence used

- **Lichess opening explorer OAuth:** the current OpenAPI specification declares OAuth2
  security for the opening-explorer endpoints. Example reviewed:
  `https://github.com/lichess-org/api/blob/master/doc/specs/tags/openingexplorer/masters.yaml`.
  The spec shows `security: OAuth2: []` (no named scope), but the endpoints still require a
  bearer token. The plan therefore says "OAuth required", not a specific scope.
- **Lichess puzzle database:** `https://database.lichess.org/#puzzles`. Snapshot recorded on
  2026-12-02: 6,217,718 puzzles; `lichess_db_puzzle.csv.zst` = 311,006,374 bytes. These are
  snapshot figures, not guarantees.
- **Lichess `chess-openings`:** `https://github.com/lichess-org/chess-openings`. Per-file
  counts verified from the TSVs: 823 + 781 + 1,250 + 644 + 367 = 3,865 data rows; 3,870
  lines including one header per file.
- **Node.js release status:** Node.js 26 is the current Active LTS line as of 2026-12-06;
  Node 24 is the previous LTS line, kept only as a fallback.
- **Better Auth:** the plan intentionally does not hard-code model field lists as
  authoritative. The pinned library version and its CLI are the source of truth at
  implementation time.

No API response shapes, scopes, licence terms, or benchmark results were invented. Where a
detail is not verified (for example the exact explorer scope), the plan says so.

---

## 5. Decisions still required from a human

1. **Canonical domain for error type URLs.** The plan uses
   `https://gambition.invalid/errors` as a reserved placeholder. Choose the public domain
   before release and set `PROBLEM_TYPE_BASE_URL`; do not assume `gambition.org`.
2. **Daily puzzle with no row for today's UTC date.** Current decision: return 404 with a
   clear "no daily puzzle today" state. Confirm that this is preferable to a deterministic
   fallback from the nearest available date (which would weaken "same puzzle for everyone").
3. **Exact Lichess OAuth scope if the v0.2 explorer is pursued.** The current upstream spec
   lists no named scope (`OAuth2: []`), but this must be confirmed against the pinned
   upstream version and Lichess's current OAuth documentation before any implementation.
4. **Benchmark hardware and results.** The matrix names device classes, not owned devices.
   A human must confirm which physical devices are available and record real results in
   `BENCHMARKS.md`. No low-end performance claim is valid before that.
5. **Node 24 fallback duration.** The plan keeps a compatibility CI job only while a pinned
   dependency requires it. Decide the removal date after the dependency audit.
6. **Idempotency-key retention.** The plan uses 24 hours and a maintenance purge. Confirm
   that window is acceptable for the claim flow, or set a different policy.
7. **Grade-threshold calibration.** The ΔW thresholds (0.5/3/8/15) and the logistic
   parameter are initial values. They need calibration against the 120-position golden
   corpus and human approval before they are presented as final.
8. **Curated opening-line sources.** The plan requires per-record provenance and a human
   reviewer but does not choose the 20 sources. That is an editorial decision with licence
   implications.
9. **Pinned dependency versions.** Node 26 is fixed, but the exact Better Auth, Stockfish,
   chessops, chessground, Next.js, and Drizzle versions are resolved at implementation and
   must be recorded in the lockfile and provenance files.

---

## 6. What was not done

- No repository file was created or modified. `README.md` remains empty and untracked.
- No application code, schema migration, dataset download, or benchmark run was performed.
- The planning documents remain outside the repository at `/home/pynix/.opencode/plan/`.
  ADR-024 defines the final layout: root `AGENTS.md`; the eight project documents and this
  log under `docs/`.
- The Lichess explorer was not called, and no token was created or stored.
- No claim is made that the plan is implemented, tested, or performance-verified.

---

## 7. Next step

Implementation requires switching out of Plan mode. The first build step is milestone 1
(Foundation), with Node.js 26, pnpm, and no PostgreSQL or Mailpit. Before coding, move
`AGENTS.md` to the repository root and the eight project documents plus this log into
`docs/` as required by ADR-024, and answer or explicitly defer the human decisions in
section 5.

---

## 8. 2026-12-10 recovery re-audit

The planning session was recovered on 2026-12-10. All ten Markdown files in this directory
(the nine planning documents plus this revision log) were re-read, the 2026-12-06 revision
was checked against the current upstream sources, and only residual inconsistencies were
corrected. The
approved product decisions, scope, and structure were preserved. No repository file,
application code, dependency, migration, or dataset was created or modified.

### 8.1 Residual corrections

| # | Residual issue | Correction | Documents |
|---|---|---|---|
| R1 | The API puzzle example used an invented line (`f2g1 ...`) that became illegal at `b1g1` (the queen moved onto its own bishop) and a rating/themes that did not match the real row. | Replaced it with the exact Lichess CSV row `00008`: FEN `r6k/pp2r2p/4Rp1Q/3p4/8/1N1P2R1/PqP2bPP/7K b - - 0 24`; moves `f2g3 e6e7 b2b1 b3c1 b1c1 h6c1`; rating 1866; themes `crushing hangingPiece long middlegame`; empty opening tags. The attempt example now submits only the solver moves `e6e7`, `b3c1`, `h6c1`; an opponent reply such as `b2b1` is rejected. | API_SPECIFICATION, DATABASE_SCHEMA, PRODUCT_SPEC, ARCHITECTURE, ROADMAP, AGENTS |
| R2 | API idempotency said the unique constraint was `(user_id, key)`; the schema uses `(user_id, operation, key)`. | Aligned the API, architecture, AGENTS, and ADR-009 wording with the authoritative primary key `(user_id, operation, key)`; keys are scoped to `(user, operation)` and cannot collide across endpoints. | API_SPECIFICATION, ARCHITECTURE, AGENTS, DECISIONS |
| R3 | The AGENTS milestone table said milestone 6 was "Same as 5", implying PostgreSQL and `zstd`; milestone 6 is content plus IndexedDB progress. The row 7 "Above" reference also became ambiguous. | Milestone 6 is now "Same as 1–4 (content + local progress)"; milestone 7 is "Same as 5 + Mailpit". PRODUCT_SPEC and ROADMAP state that milestone 6 adds no infrastructure. | AGENTS, PRODUCT_SPEC, ROADMAP, DATABASE_SCHEMA, ARCHITECTURE |
| R4 | Node.js LTS status was only dated 2026-12-06. | Re-verified on 2026-12-10: Node 26 is Active LTS (LTS 2026-10-28, supported to 2027-10-27, EOL 2029-04-30); Node 24 is Maintenance LTS (active support ended 2026-10-20, EOL 2028-04-30). Node 26 remains primary; Node 24 remains a documented fallback. | AGENTS, DECISIONS |
| R5 | The `DailyDate` snippet called `new Date(ms)` even though the CSV field arrives as a string; a numeric string is not a valid `Date` input. | The ingest trims the string, maps empty/zero/null/missing to `NULL`, parses with `Number()`, requires a finite safe integer, rejects malformed/negative values, then uses `new Date(n).toISOString().slice(0, 10)`. Tests cover string-typed boundaries and malformed values. | DATABASE_SCHEMA, DATA_SOURCES, DECISIONS, PRODUCT_SPEC, ROADMAP, AGENTS |
| R6 | The opening docs described five source columns (`eco`, `name`, `pgn`, `uci`, `epd`), but the committed `a.tsv`–`e.tsv` files have three (`eco`, `name`, `pgn`). | Clarified that UCI and canonical EPD are derived with chessops from the PGN; the generated `dist/` build named in the upstream README is not the pinned source. Updated provenance (`sourceColumns`, `derivedColumns`) and agent guidance. Counts remain 3,870 lines / 3,865 data rows. | DATA_SOURCES, ARCHITECTURE, API_SPECIFICATION, DECISIONS, AGENTS, ROADMAP, PRODUCT_SPEC, DATABASE_SCHEMA |
| R7 | EPD normalization was not defined, although the review required en passant handling for exact matching and transpositions. | Defined canonical EPD as the first four FEN fields with canonical castling rights, no move counters, and an en passant target only when a legal en passant capture exists. Different move orders that reach the same EPD merge as transpositions. Added normalization tests. | ARCHITECTURE, API_SPECIFICATION, PRODUCT_SPEC, DATA_SOURCES, DECISIONS, AGENTS, ROADMAP |
| R8 | "Rating range" in the puzzle filter copy could be read as an arbitrary min/max control; the API exposes a target rating plus a difficulty band. | Replaced the wording with "target rating (a centre value with a ±100 default band)" and stated that there is no arbitrary min/max slider; the server resolves the bounds. | PRODUCT_SPEC, API_SPECIFICATION, DESIGN_SYSTEM, ROADMAP |
| R9 | One studio acceptance criterion said "measured memory budget" before any benchmark had been run. | Changed it to the "target memory budget" measured and recorded on the device matrix, consistent with the acceptance-targets rule. | PRODUCT_SPEC |
| R10 | Puzzle ingest tests were named but not concrete enough to catch the orientation bug. | Added a required fixture matrix anchored on the real `00008` row: board after `moves[0]`, `solver_color` after setup, wrong-orientation, illegal-setup, illegal-continuation, and opponent-move-in-attempt rejection. | DATABASE_SCHEMA, ARCHITECTURE, PRODUCT_SPEC, ROADMAP, AGENTS |

### 8.2 Verification of the earlier revision

The following were re-checked and remain correct:

- Explorer: no route, proxy, cache, placeholder, personal token, or anonymous call; OAuth
  requirement confirmed from the upstream OpenAPI (`security: OAuth2: []`).
- Opening counts: 824 + 782 + 1,251 + 645 + 368 = 3,870 TSV lines including headers;
  823 + 781 + 1,250 + 644 + 367 = 3,865 data rows.
- Puzzle orientation: FEN before `moves[0]`; `moves[0]` setup; `moves[1]` solver.
- Win-chance retention: no "accuracy" label; no expected-score claim.
- Grades and tags: separate; `sacrifice` is SEE < −1.0 and descriptive only.
- Board scope: five presets, three piece sets; no arbitrary colours or saved themes.
- Better Auth: generated schema plus `additionalFields`; no hand-written auth tables.
- Error URLs: `https://gambition.invalid/errors` placeholder via `PROBLEM_TYPE_BASE_URL`.
- DailyDate: string-typed Unix milliseconds, UTC conversion, zero/null and duplicate
  policy; missing daily date is a clear 404 state.

### 8.3 Upstream evidence used on 2026-12-10

- **Lichess puzzle row and API:** `https://lichess.org/api/puzzle/00008` and the first rows
  of `https://database.lichess.org/lichess_db_puzzle.csv.zst`. The exact CSV row is:

  ```text
  00008,r6k/pp2r2p/4Rp1Q/3p4/8/1N1P2R1/PqP2bPP/7K b - - 0 24,f2g3 e6e7 b2b1 b3c1 b1c1 h6c1,1866,76,95,10675,crushing hangingPiece long middlegame,https://lichess.org/game/787zsVup/black#48,,
  ```

  The CSV snapshot stores rating 1866. The live API returned 1865 on 2026-12-10; the CSV
  snapshot is the ingest source, so the documents use 1866.

- **Puzzle schema:** `https://database.lichess.org/#puzzles` states that the FEN is the
  position before the opponent's move, the first move is the setup, the second begins the
  solution, and `DailyDate` is a Unix timestamp in milliseconds.
- **Openings:** `https://github.com/lichess-org/chess-openings` README and raw
  `https://raw.githubusercontent.com/lichess-org/chess-openings/master/a.tsv` (and b–e):
  the root TSVs have `eco`, `name`, `pgn`; the README documents generated `dist/` fields
  `uci` and `epd`, and defines `epd` as the position "FEN without move numbers", with the
  "en passant field only if legal". Counts re-checked with `wc -l` and data-row counts.
- **Node.js:** `https://endoflife.date/api/nodejs.json` on 2026-12-10: Node 26 is Active
  LTS; Node 24 is Maintenance LTS.
- **Lichess explorer:** `https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/openingexplorer/masters.yaml`
  still declares `security: OAuth2: []`; the deferral stands.

### 8.4 Remaining human decisions

The decisions in section 5 remain open. This re-audit adds no new blocking decision. In
particular, a human still needs to:

1. Choose the canonical public domain for `PROBLEM_TYPE_BASE_URL`.
2. Confirm the missing-daily-puzzle 404 policy.
3. Confirm the exact Lichess OAuth scope if the v0.2 explorer is pursued.
4. Confirm the physical benchmark devices and record real results in
   `BENCHMARKS.md`.
5. Decide when the Node 24 fallback CI job can be removed.
6. Confirm the 24-hour idempotency-key retention window.
7. Calibrate the grade thresholds and win-probability parameter.
8. Choose the 20 curated opening-line sources.
9. Pin the exact dependency and dataset versions at implementation time.

### 8.5 What was not done

- No file in `/home/pynix/Projects/Gambition` was created, modified, or deleted. The
  repository still has no commits and its pre-existing untracked `README.md` is unchanged.
- No application code, schema migration, dependency install, dataset import, benchmark, or
  deployment was performed.
- No Lichess explorer call was made; no token was created or stored.
- No application feature or API was implemented.

## 9. 2026-12-12 targeted pre-build documentation patch

This is a targeted patch, not a new architecture review. It applies five pre-build
corrections to the approved plan and preserves the product scope, milestones, datasets, and
architecture. No application code, dependency, migration, dataset, or Gambition repository
file was created or modified.

### 9.1 Corrections

| # | Correction | Documents |
|---|---|---|
| P1 | Repository layout: `AGENTS.md` at the root; eight project documents and this log under `docs/`. | DECISIONS (ADR-024), AGENTS, ARCHITECTURE, ROADMAP, REVISION_NOTES |
| P2 | Brand palette restored as the fixed four-colour identity set; accessible UI surface tokens kept separate. | DESIGN_SYSTEM, DECISIONS (ADR-017), PRODUCT_SPEC, ROADMAP |
| P3 | Elo rule fixed at K=32 with half-credit hints; every attempt recorded once; hint usage server-tracked. | ARCHITECTURE, PRODUCT_SPEC, API_SPECIFICATION, DATABASE_SCHEMA, DECISIONS (ADR-018), AGENTS, ROADMAP |
| P4 | Book grade requires a known outgoing continuation; regression test for leaving the graph. | ARCHITECTURE, PRODUCT_SPEC, DECISIONS (ADR-025), API_SPECIFICATION, AGENTS, ROADMAP |
| P5 | Stockfish.js 19.0.2 recorded as the current candidate; Milestone 2 verifies and pins it. | DATA_SOURCES, DECISIONS (ADR-007/023), ROADMAP, AGENTS, PRODUCT_SPEC, ARCHITECTURE, API_SPECIFICATION |

### 9.2 Elo and attempt rules adopted

Let `R` be the user's puzzle rating, `P` the puzzle's fixed CSV rating, and `S` the score:

```text
E = 1 / (1 + 10^((P - R) / 400))
S = 1.0 clean solve; 0.5 solve with at least one hint; 0.0 failed
R' = clamp(round_half_away_from_zero(R + 32 * (S - E)), 400, 3500)
```

- K is always 32. Multiple hints do not reduce `S` below 0.5.
- Every unique completed attempt is recorded and rated once, solved or not. A failed
  attempt stores the correct solver prefix (or an empty array) and still changes the
  rating.
- The server derives `solved` from the replayed solver line and rejects a mismatched client
  flag.
- Authenticated hints are stored in `puzzle_hint_events` by
  `POST /api/v1/puzzles/{id}/hints` before the attempt. The attempt counts only events for
  the same `(user_id, clientAttemptId, puzzleId)`; the attempt payload cannot set
  `hintsUsed`, and a request containing it is rejected.
- Guests record hints locally. The one-time claim validates 0–3 and inserts
  `source = 'claim'` hint events before the rating replay. After claim, server events are
  authoritative. This is the only client-reported hint path; there is no leaderboard.
- A duplicate `clientAttemptId` returns the original result and never applies a second
  rating change. A retry is a new attempt with a new ID.

For `00008` (`P = 1866`, `R = 1500`): `E = 0.108431`.

- Clean solve: `+29` → `1529`
- Hinted solve: `+13` → `1513`
- Failed attempt: `-3` → `1497`

### 9.3 Book-grade rule

A move receives `book` only when the pre-move EPD is in the baseline opening graph and the
played move is a known outgoing continuation. A position being in the dataset does not make
the next move book. A legal move that leaves the graph is not `book`, gets no `opening` tag,
and is graded by the normal forced/win-chance rules.

Regression test: in a small synthetic graph, a known node plus a legal non-edge move must
not be `book` and must have no `opening` tag; the control known edge must be `book`. Added
to `ARCHITECTURE.md` §14, `AGENTS.md` §14, and `ROADMAP.md` milestone 3.

### 9.4 Stockfish candidate

Stockfish.js 19.0.2 is the current candidate, not pinned. Milestone 2 verifies the exact
npm package/build (`lite-single`), GPL-3.0 licence and source offer, file size, and SHA-256,
then records them in `data/provenance/engine.json` and the lockfile. Any engine change
requires re-running the golden corpus and wrapper tests; a material behaviour change needs
a new ADR. The UI attribution reads the version from provenance rather than hard-coding a
candidate.

### 9.5 Verification

- All current `19.0.1` references were replaced by `19.0.2` candidate wording; no document
  presents `19.0.2` as pinned.
- ADR-024, both repository diagrams, and the AGENTS document references now reflect the
  root `AGENTS.md` + `docs/` layout; `AGENTS.md` is no longer described as living under
  `docs/`.
- The brand palette table contains exactly `#12382F`, `#F3F0E7`, `#191C1A`, `#A56D4E`;
  the accessible UI token table remains separate.
- The Elo examples in the API, product, architecture, and test plans agree: `00008` from
  1500 is 1529 clean, 1513 hinted, and 1497 failed.
- The book-grade rule and regression test are present in the architecture, product, API,
  agents, and roadmap documents.
- No `TODO`, `TBD`, `FIXME`, or `???` was introduced.
- `/home/pynix/Projects/Gambition` was not modified. It still has only the pre-existing
  untracked `README.md`. No dependency, migration, dataset, or code was created.

### 9.6 Remaining gates and human decisions

The decisions in sections 5 and 8.4 remain open. In addition, Milestone 2 must verify and
pin the Stockfish.js 19.0.2 candidate before any engine version is treated as final. The
half-credit hint policy is now decided; guest hint counts are the only client-reported
input and are limited to the one-time claim.

---

## 10. Stage 1 licence and dependency corrections (2026-12-13)

During Milestone 1 Stage 1 dependency verification against npm registry metadata:

- Corrected `idb` licence in `DATA_SOURCES_AND_LICENSING.md` §8 from `MIT` to `ISC`.
- Corrected `pino` licence in `DATA_SOURCES_AND_LICENSING.md` §8 from `Apache-2.0` to `MIT`.
- Replaced deprecated `chessground@9.2.1` with `@lichess-org/chessground@10.5.0` (`GPL-3.0-or-later`) in `packages/ui/package.json` and updated `DATA_SOURCES_AND_LICENSING.md` §2 and §7.2.

---

## 11. Post-v0.2 future Play, customisation & Fair Play specification (2026-12-13)

Documentation-only expansion placing Play, expanded board/piece customisation, and Fair Play
in the post-v0.2 future horizon without modifying v0.1 scope, milestones, or code:

- `PRODUCT_SPEC.md` (§2.3, §2.4, §16): Documented proposed v0.3+ Play modes (Bullet, Blitz,
  Rapid, Daily, custom time controls), ways to play (matchmaking, challenges, Stockfish bot,
  pass-and-play, tournaments), matchmaking/challenge filters, unresolved rating-system
  research for independent categories, presentation-only customisation, and privacy-conscious
  Fair Play rules (multi-signal detection, disclosed minimal visibility/focus telemetry for
  rated live human games, strict privacy prohibitions, human review, and appeals).
- `ROADMAP.md` (§12.1): Placed expanded customisation, Play, and Fair Play in the post-v0.2
  horizon with no delivery dates and no premature paid-service commitments.
- `ARCHITECTURE.md` (§19): Added future authoritative Play, presentation-only customisation,
  and Fair Play privacy/technical boundaries.
- `DATABASE_SCHEMA.md` (§11): Added conceptual post-v0.2 schema entities (not created in
  v0.1 or v0.2).
- `DESIGN_SYSTEM.md` (§15): Preserved v0.1's five presets and three piece sets while
  documenting presentation-only and accessibility invariants for future customisation.
- `DECISIONS.md` (ADR-026): Added proposed post-v0.2 deferral and privacy/rating guardrails.
