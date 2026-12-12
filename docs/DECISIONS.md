# Gambition — Decision Record

Status: accepted architecture baseline for v0.1
Date: 2026-12-06
Revised: 2026-12-12
Owner: project maintainer

This file is the canonical decision log. If an implementation choice conflicts with an
accepted ADR, the ADR wins until it is superseded by a new one. Each ADR records the
context, the decision, the alternatives considered, the consequences, and the trigger
for revisiting it.

---

## Index

| ADR | Decision | Status |
|---|---|---|
| 001 | Licence Gambition under AGPL-3.0 | Accepted |
| 002 | Build a TypeScript modular monolith, not microservices | Accepted |
| 003 | Use Next.js App Router with a thin server shell | Accepted |
| 004 | Use PostgreSQL 17 with Drizzle ORM | Accepted |
| 005 | Use chessops for rules and PGN | Accepted |
| 006 | Use chessground for board interaction | Accepted |
| 007 | Run Stockfish WASM in the browser, not on the server | Accepted |
| 008 | Use deterministic, fact-validated explanations; no LLM chess facts | Accepted |
| 009 | Local-first user data until the Accounts milestone | Accepted |
| 010 | Bundle a baseline CC0 opening graph at build time | Accepted (revised) |
| 011 | Store puzzles in PostgreSQL and support subset/full imports | Accepted (revised) |
| 012 | Defer the Lichess opening explorer from v0.1 | Accepted (revised 2026-12-06) |
| 013 | Use Better Auth with email/password in v0.1 | Accepted (revised) |
| 014 | No background worker, queue, or Redis in v0.1 | Accepted |
| 015 | No deployment in v0.1; keep the app portable | Accepted (revised) |
| 016 | Author lessons in MDX plus validated JSON exercises | Accepted |
| 017 | Use an editorial chess-study design system | Accepted (revised) |
| 018 | Use Elo for puzzle ratings, not Glicko | Accepted (revised) |
| 019 | No public sharing, imports, repertoires, or FSRS in v0.1 | Accepted |
| 020 | English only in v0.1, with i18n-ready structure | Accepted |
| 021 | Target WCAG 2.2 AA and measure it in CI | Accepted |
| 022 | Use in-memory rate limits for a single instance | Accepted |
| 023 | Pin the engine and dataset versions | Accepted |
| 024 | Keep AGENTS.md at the root and eight project documents under `docs/` | Accepted (revised) |
| 025 | Separate primary move grades from contextual tags; use win-chance retention | Accepted |
| 026 | Defer Play, expanded customisation, and Fair Play to post-v0.2 | Proposed (post-v0.2) |

---

## ADR-001 — Licence Gambition under AGPL-3.0

**Status:** Accepted

**Context.** Gambition ships Stockfish, chessops and chessground to the browser. All three
are GPL-3.0-family works. Distributing or serving a combined work without complying with
their licences would be a legal defect. The project is also intended to be free to use.

**Decision.** Gambition is licensed AGPL-3.0-or-later. Source files carry
`SPDX-License-Identifier: AGPL-3.0-or-later`. The application exposes a visible source
link, includes `LICENSE` and `THIRD_PARTY_NOTICES.md`, and offers the corresponding source
for the deployed version. Stockfish remains a separately identified GPL-3.0 component.

**Alternatives.** GPL-3.0 only (compatible but weaker for network use); a permissive
rewrite using chess.js and a custom board (more work, weaker chess primitives, still needs
care around Stockfish); a proprietary release (not compatible with the GPL dependencies
without replacing them).

**Consequences.** Gambition can use the best open chess libraries. Competitors may reuse
the code under the same terms. The project must maintain licence notices and a source
offer. User content is not relicensed by AGPL; the terms of service govern hosted content.

**Revisit.** Only if the chess core is replaced with permissively licensed components and
the legal analysis is redone.

---

## ADR-002 — Build a TypeScript modular monolith, not microservices

**Status:** Accepted

**Context.** One developer, one small team, a free product, and a domain that shares chess
logic between client, server, and scripts. Splitting services would add deployment,
observability, and data-consistency costs without a scaling need.

**Decision.** One repository, one deployable web application, one PostgreSQL database, and
shared packages for chess, contracts, database access, and UI. Process boundaries are
introduced only for measured reasons. v0.1 has no separate worker.

**Alternatives.** Microservices; a separate API server and frontend; serverless functions
per feature; a desktop app.

**Consequences.** Simple local development and deployment. The codebase must enforce
package boundaries so it does not become a tangle. A future worker can be added without
changing the domain packages.

**Revisit.** When background imports or server-side analysis create sustained load that
cannot be handled by the web process.

---

## ADR-003 — Use Next.js App Router with a thin server shell

**Status:** Accepted

**Context.** Lessons and opening pages benefit from server rendering and metadata. The
board, engine, and review pipeline are inherently client-side and interactive.

**Decision.** Use Next.js with the App Router. Server components render content and
metadata. Client components own the board, editor, engine, and review UI. Mutations go
through route handlers under `/api/v1`. Server Actions are not used in v0.1.

**Alternatives.** A Vite single-page app (simpler client, weaker SEO); SvelteKit; Remix;
a hand-rolled Node server plus React.

**Consequences.** Good SEO and a clear API boundary. App Router complexity must be
contained: no React Server Components inside board/engine trees, no exotic caching, and no
framework-specific data layer.

**Revisit.** If App Router complexity consistently costs more than it returns, the client
can move to a Vite shell while keeping the API and packages.

---

## ADR-004 — Use PostgreSQL 17 with Drizzle ORM

**Status:** Accepted

**Context.** The app needs relational integrity for accounts and progress, array and JSONB
queries for puzzles and analyses, and a database that runs locally in Docker and on any
small host.

**Decision.** PostgreSQL 17 is the only database. Drizzle ORM and Drizzle Kit manage the
schema and migrations. `DATABASE_URL` is the only database configuration. SQL is reviewed;
Drizzle is used as a typed query builder, not as a hiding layer.

**Alternatives.** SQLite/Turso (weaker concurrency and hosting story); MySQL; Supabase
(vendor lock-in and free-tier limits); Prisma (heavier runtime and migration model).

**Consequences.** One database for puzzles, accounts, and progress. JSONB is used only for
versioned, bounded payloads. Indexes and query plans are part of review.

**Revisit.** If a managed Postgres becomes necessary, only the connection configuration
changes.

---

## ADR-005 — Use chessops for rules and PGN

**Status:** Accepted

**Context.** The review engine needs legal move generation, attack maps, rays, PGN game
trees, FEN/EPD handling, and variant-aware primitives. chess.js is simpler but weaker for
these needs.

**Decision.** Use chessops as the rules and notation layer. Wrap it in `packages/chess`
so the rest of the app depends on Gambition's own interfaces, not directly on chessops.

**Alternatives.** chess.js (BSD-2, simpler, no rich attack/ray model); a custom move
generator (high risk); a server-side rules service (latency and coupling).

**Consequences.** Strong chess primitives and a GPL-compatible licence. The wrapper must
document chessops semantics and protect against API changes.

**Revisit.** Only if a permissive engine-grade rules library with equivalent primitives
appears.

---

## ADR-006 — Use chessground for board interaction

**Status:** Accepted

**Context.** Drag/drop, touch, promotion, animation, arrows, and accessible interaction are
expensive to build correctly. chessground is proven and fully themeable through CSS.

**Decision.** Use chessground behind a Gambition React wrapper. The visual layer, piece
sets, colours, captions, and accessibility announcements are ours. chessground is not
used as a visual template.

**Alternatives.** A custom board; react-chessboard; a canvas board.

**Consequences.** Reliable mechanics and a small bundle. The wrapper must add keyboard
navigation and screen-reader behaviour that chessground does not provide by itself.

**Revisit.** If chessground's accessibility or mobile behaviour blocks WCAG 2.2 AA.

---

## ADR-007 — Run Stockfish WASM in the browser, not on the server

**Status:** Accepted (revised 2026-12-12)

**Context.** Unlimited free analysis is only financially real if the server does not pay
for engine CPU. Users' machines are fast enough for move classification.

**Decision.** Use Stockfish.js 19.0.2, the current candidate, as a `lite-single` Web
Worker (about 1.7 MB). Milestone 2 verifies the exact package/build and GPL-3.0 licence
before the version is pinned. Analysis runs on the user's device. The server never runs
Stockfish in v0.1. The engine is cached, cancellable, and restarted on failure. A full
multi-threaded build is an opt-in future download, not the default.

**Alternatives.** Server-side Stockfish (cost and abuse risk); a weaker JavaScript engine;
cloud analysis queue (paid infrastructure and privacy cost).

**Consequences.** Zero server engine cost and low latency. Low-end devices need adaptive
depth and clear progress. The app must handle worker crashes and browser memory limits.

**Revisit.** If a meaningful share of users cannot run the lite engine, add an optional
server queue with quotas, not a mandatory one.

---

## ADR-008 — Use deterministic, fact-validated explanations; no LLM chess facts

**Status:** Accepted

**Context.** Chess explanations are easy to fabricate. An LLM can produce plausible but
false claims about pins, forks, sacrifices, and causality. Trust is the product.

**Decision.** The review pipeline produces typed facts from engine output and chessops
detectors. Every fact carries evidence and is replayed and re-detected before rendering.
Templates can only read fact fields. If no fact validates, the UI says so. No LLM is used
for chess facts in v0.1. A future LLM may only paraphrase a verified fact sheet, off by
default, with a validator and an explicit label.

**Revision 2026-12-06.** The first Analysis Engine milestone ships a deliberately small,
validated detector subset: mate, hanging piece, fork, pin, discovered attack, and
promotion. Other tactical and positional detectors are deferred until the subset meets its
precision/recall targets. Confidence is an evidence score, not a probability of truth;
facts are validated or rejected before display. Causal language is only allowed when a
counterfactual engine line supports it. Strategic explanations are not promised in v0.1.

**Alternatives.** LLM-generated annotations (cheap, unreliable); human annotation at scale
(too slow); engine-only move labels (accurate but not explanatory).

**Consequences.** Explanations are narrower but defensible. The fact schema and golden
corpus are core engineering work. Templates need careful writing.

**Revisit.** Never for factual claims. Revisit only the paraphrase layer after the
validator and evaluation corpus exist.

---

## ADR-009 — Local-first user data until the Accounts milestone

**Status:** Accepted

**Context.** Accounts are milestone 7. Milestones 1–6 must be genuinely usable without
pretending to have server persistence. Users should not lose work when accounts arrive.

**Decision.** Milestones 1–6 store settings, saved positions, analyses, lesson progress,
puzzle attempts, and local puzzle rating in IndexedDB. A persistence interface separates
storage from UI. At milestone 7, a one-time, idempotent claim endpoint uploads local
records, validates them server-side, and makes the server the source of truth. The
`Idempotency-Key` and a request hash are stored in the `idempotency_keys` table, keyed by
`(user, operation, key)`, so a repeated or concurrent request returns the original result
instead of duplicating records.
Local data is kept as a backup until the user confirms the claim. After login, offline
analysis still works, but saving progress to the account requires connectivity and says so.

**Alternatives.** Require accounts from milestone 1 (contradicts the approved order);
server-only progress with anonymous sessions (more backend work earlier); never migrate
local data (bad UX).

**Consequences.** Early milestones are useful and private. The claim flow is security-
sensitive and must recompute ratings rather than trust client values. Dual-write syncing is
avoided in v0.1.

**Revisit.** If offline progress after login becomes a requirement, add an outbox and
conflict resolution in v0.2.

---

## ADR-010 — Bundle a baseline CC0 opening graph at build time

**Status:** Accepted (revised 2026-12-06)

**Context.** The Lichess `chess-openings` dataset is small (3,865 data rows across the five
ECO TSVs, not 3,865 unique openings), CC0, and changes rarely. It is an aggregated baseline
of named positions, not a claim to contain every recognised opening or every branching
line. The opening catalogue does not need a runtime database.

**Decision.** Commit the five CC0 TSV files with provenance, generate a validated JSON
graph at build time, and serve it from the app. The committed `a.tsv`–`e.tsv` files have
three columns (`eco`, `name`, `pgn`); UCI and canonical EPD are derived with chessops.
Opening pages are server-rendered from that data. No `openings` table exists in v0.1.

The graph is keyed by EPD. Canonical EPD is the first four FEN fields after validation:
castling rights in canonical order, move counters ignored, and the en passant target kept
only when a legal en passant capture exists. This is what makes transpositions merge. A
position can have multiple incoming and outgoing edges, so
transpositions are first-class links rather than a forced single-parent tree. The baseline
dataset supplies the name/ECO nodes and edges; curated opening lines live in a separate
`content/openings/curated/` collection with their own provenance record (source, author,
licence, engine verification date, reviewer). Curated lines do not silently overwrite the
baseline.

Classification is split: a bare FEN is matched by exact EPD only; a supplied PGN or
UCI history is replayed and may be walked backward through the EPD graph. The API reports
which mode was used.

**Alternatives.** Import openings into PostgreSQL (extra runtime dependency for no gain);
fetch from GitHub at runtime (network dependency and rate risk); hand-maintain a smaller
list (worse coverage); treat the baseline as the complete opening tree (false and
misleading).

**Consequences.** The catalogue works offline and on any host. Dataset updates require a
rebuild and a new provenance record. Search is implemented over a few thousand entries,
which is trivial. The UI must show related/transposition links rather than a fake single
parent. Baseline coverage is honest; curated lines are editorial additions, not a complete
repertoire.

**Revisit.** If openings gain user notes, repertoire data, or server-side search across
millions of positions, add a database table.

---

## ADR-011 — Store puzzles in PostgreSQL and support subset/full imports

**Status:** Accepted (revised 2026-12-06)

**Context.** The full Lichess puzzle database has 6,217,718 puzzles and is 311 MB
compressed. It does not fit comfortably in a 500 MB free database tier. Development does
not need all rows.

**Decision.** Store puzzles in PostgreSQL. The ingest script supports a uniform hash
sample (default about 200k rows for development) and a full import. Puzzle selection uses a
precomputed `random_bucket` and indexes, never an unbounded `ORDER BY random()` over the
whole table. The app works with either dataset size.

Puzzle orientation is stored explicitly. The official Lichess CSV FEN is the position
**before** the opponent's setup move; `moves[0]` is that setup move and `moves[1]` is the
solver's first move. Ingest validates this, computes `solver_color` from the position after
`moves[0]`, and stores it for the color filter. The real CSV row `00008` is the required
fixture. `DailyDate` is a string-typed Unix-millisecond value; it is parsed as a safe
integer and converted explicitly to a UTC date. Empty or zero values become null;
malformed or negative values reject the row.

**Alternatives.** Bundle a small JSON subset (poor coverage and large client payload);
query Lichess at runtime (rate limits and no offline control); use SQLite (weaker
concurrency and hosting).

**Consequences.** One schema serves local development and a full deployment. Ingest is a
repeatable script, not a runtime job. The dataset version and checksum are recorded.

**Revisit.** If puzzle volume outgrows a small VPS, move to a managed Postgres or partition
by rating/theme.

---

## ADR-012 — Defer the Lichess opening explorer from v0.1 (revised)

**Status:** Accepted (revised 2026-12-06; prior proxy decision withdrawn)

**Context.** As reviewed on 2026-12-06, the upstream Lichess opening explorer endpoints
(`/masters` and `/lichess`) declare OAuth2 security in the current OpenAPI specification
(for example
`https://github.com/lichess-org/api/blob/master/doc/specs/tags/openingexplorer/masters.yaml`).
The endpoints declare no specific scope (`OAuth2: []`), but they still require a bearer
token; anonymous calls are no longer an acceptable assumption. A developer's personal token
is not a product design. Using one would make every user's explorer data depend on one
maintainer's account, violate the principle of least privilege, and create a revocation and
privacy hazard.

The v0.1 opening catalogue does not need live explorer statistics to be useful. The CC0
baseline graph, exact-EPD/history classification, and curated lines provide the core
learning experience. Live statistics are a nice-to-have that would require a complete
user-authorised OAuth design.

**Decision.** Defer live explorer statistics from v0.1. Do not ship `/api/v1/explorer`,
an explorer UI, a background explorer cache, or any anonymous/personal-token upstream call.
The Opening Academy uses the local baseline graph and curated lines only.

If the feature is revisited, it must be specified first:

- Lichess OAuth Authorization Code + PKCE with user consent, `state`, and S256.
- A dedicated Gambition OAuth client, not a personal access token.
- Server-side encrypted token storage, per-user, with revocation and deletion.
- The exact scope requested from Lichess (the explorer spec currently lists no scope; this
  must be confirmed against the pinned upstream version).
- A clear consent screen explaining why Gambition is asking for Lichess access.
- Rate limiting, caching, and the ability to use the catalogue without connecting Lichess.
- A privacy review and a fallback that does not degrade the page.

**Alternatives.** Anonymous calls (rejected: upstream now requires OAuth); a maintainer's
personal token (rejected: security, privacy, and single point of failure); scraping or bulk
download (rejected: terms and etiquette); shipping a user OAuth flow in v0.1 (deferred:
scope and security work not justified by the core product).

**Consequences.** v0.1 is smaller and safer. Opening pages show the baseline graph and
curated notes without live game statistics. No external explorer dependency exists in the
runtime, no token is stored, and the SSRF/secret surface shrinks. If users need live
statistics, the feature returns in v0.2 with a proper OAuth design.

**Revisit.** Only with a written OAuth design, a pinned upstream scope check, and a privacy
review. Until then, the answer is no.

---

## ADR-013 — Use Better Auth with email/password in v0.1

**Status:** Accepted

**Context.** Authentication is security-critical. Hand-rolling it is not acceptable.
OAuth adds provider setup and scopes without being required for the v0.1 learning loop.

**Decision.** Use Better Auth with its Drizzle adapter, database sessions, email/password,
email verification and password reset through a configurable email adapter. Local
development uses Mailpit **only from milestone 7**; milestones 1–6 do not need it. OAuth,
passkeys, and 2FA are v0.2 candidates. Sessions are HttpOnly, Secure in production,
SameSite=Lax, with origin checks.

The Better Auth base schema is generated by the Better Auth CLI against the pinned library
version, not hand-written. Custom user fields (`skillLevel`, `role`) are added through
Better Auth's supported `additionalFields` extension mechanism, then the Drizzle migration
is generated and reviewed. Do not edit generated auth tables by hand.

**Alternatives.** Auth.js (viable, less complete account model); Supabase Auth (vendor
lock-in); Clerk (paid and hosted); hand-rolled auth (rejected).

**Consequences.** A complete account model and local control. Email deliverability is a
deployment concern. Upgrading Better Auth may require a schema regeneration and a migration;
that is deliberate. Auth tables are owned by Better Auth and must be migrated carefully.

**Revisit.** When OAuth or passkeys become a product requirement.

---

## ADR-014 — No background worker, queue, or Redis in v0.1

**Status:** Accepted

**Context.** v0.1 has no game imports and no server-side engine. Puzzle and opening
ingestion are operator scripts. Adding a worker and queue now would be infrastructure
without a workload.

**Decision.** v0.1 runs one Next.js process and PostgreSQL from milestone 5. Ingestion
runs as a CLI script. Email is sent directly with retries surfaced to the user from
milestone 7. Rate limits are in memory. A worker with pg-boss is introduced in v0.2 for
imports and other long-running jobs. No Redis.

**Alternatives.** Add pg-boss now (premature); use a cloud queue (paid and provider-
specific); run imports in request handlers (timeouts and fragility).

**Consequences.** Fewer moving parts. Long imports are operator-run and documented. The
architecture keeps a clean seam for a future worker.

**Revisit.** At the first v0.2 import feature or any job longer than a request should take.

---

## ADR-015 — No deployment in v0.1; keep the app portable

**Status:** Accepted

**Context.** The project must be developed and tested locally at zero cost. Hosting
choices can wait until the MVP is functional. Provider-specific APIs would undermine that
choice.

**Decision.** v0.1 targets **Node.js 26 Active LTS** and PostgreSQL 17 via `DATABASE_URL`,
packaged as a Docker image. Node 24 is the previous Maintenance LTS line, kept only as a
documented fallback if a pinned dependency fails on Node 26; CI runs the primary suite on
Node 26 and a compatibility job on Node 24 while the fallback is needed. Local setup is
milestone-scoped: milestones 1–4 need no PostgreSQL or Mailpit; PostgreSQL starts at
milestone 5; Mailpit/email starts at milestone 7. No deployment, no paid service, no
vendor SDK. The app avoids provider-specific
storage, queues, auth, and cron. After the MVP, evaluate free hosting options including
Cloudflare and Neon, accepting that serverless adapters may require work.

**Alternatives.** Deploy early on a free tier (distraction and constraints); choose a VPS
now (premature cost); use managed services (lock-in).

**Consequences.** Development is reproducible and portable. Some production concerns
(backups, TLS, monitoring) are documented but not exercised until deployment. The in-memory
cache and rate limiter are explicitly single-instance.

**Revisit.** At the v0.1 release gate, with measured resource needs.

---

## ADR-016 — Author lessons in MDX plus validated JSON exercises

**Status:** Accepted

**Context.** Lessons need prose, diagrams, and interactive exercises. A CMS adds runtime
and cost. Chess content must be machine-validated.

**Decision.** Store lessons as MDX with a small whitelist of components and exercises as
typed JSON. A validation script checks FEN legality, solution legality, accepted
alternatives, mate lines, fact evidence, links, and required metadata in CI. Content is
reviewed by a human before merge.

**Alternatives.** Database-authored lessons (runtime CMS, more code); plain Markdown
(no interactive exercises); a third-party course platform (lock-in).

**Consequences.** Content is versioned, reviewable, and offline-buildable. Authors need
the validator and the component vocabulary. AI may draft, but a human must review and the
validator must pass.

**Revisit.** If non-technical authors need a browser editor, add an admin CMS in v0.2.

---

## ADR-017 — Use an editorial chess-study design system

**Status:** Accepted (revised 2026-12-12)

**Context.** The product should feel like a serious chess study journal, not a generic AI
SaaS dashboard. The visual identity must be distinctive without copying Lichess or
Chess.com.

**Decision.** Use warm ivory paper, ink charcoal, deep forest green, muted copper, editorial
typography (Fraunces, IBM Plex Sans, IBM Plex Mono), hairline rules, numbered navigation,
board plates with captions, and restrained motion. The brand palette is fixed: Forest
`#12382F`, Paper `#F3F0E7`, Ink `#191C1A`, Copper `#A56D4E`. Accessible UI surface tokens
are a separate set; they may use adjusted values for contrast and do not replace the brand
palette. Components consume semantic UI tokens, never raw brand hexes. Avoid rounded card grids, gradients,
glassmorphism, purple, neon, and generic chess-piece logos. Default pieces are Chessnut
(Apache-2.0); the board is fully restyled.

v0.1 board customisation is deliberately fixed: five board presets and three licensed piece
sets, plus sound, animation, coordinates, and eval-bar toggles. Arbitrary square colours,
user-created board themes, and saved custom themes are v0.2+ work.

**Alternatives.** A conventional SaaS dashboard (generic); a Lichess clone (unoriginal and
legally risky); a dark gamer aesthetic (wrong audience).

**Consequences.** A coherent brand and a strong differentiator. The design system needs
real component work and accessibility testing. Visual assets must be licensed.

**Revisit.** After user testing, not on aesthetic whim.

---

## ADR-018 — Use Elo for puzzle ratings, not Glicko

**Status:** Accepted (revised 2026-12-12)

**Context.** v0.1 needs a simple, explainable puzzle rating. Glicko-2 and FSRS add
complexity without a v0.1 requirement.

**Decision.** Use fixed Lichess puzzle ratings and update the user's puzzle rating with
Elo, K = 32, starting at 1500 (or a skill-level default). For user rating `R`, puzzle
rating `P`, and attempt score `S`:

```text
E = 1 / (1 + 10^((P - R) / 400))
S = 1.0 clean solve; 0.5 solve with at least one hint; 0.0 failed
R' = clamp(round_half_away_from_zero(R + 32 * (S - E)), 400, 3500)
```

Multiple hints do not reduce `S` below 0.5. Every unique completed attempt is recorded and
rated once, solved or not. The server derives `solved` from the replayed solver line and
counts server-recorded hint events; the attempt payload cannot set `hintsUsed`.
Authenticated hints are recorded by `POST /api/v1/puzzles/{id}/hints` before the attempt.
Guest hints are local and are recorded as `source = 'claim'` events during the one-time
claim. Server-side recomputation is authoritative. Label the rating as Gambition's own and
never claim equivalence to Lichess.

v0.1 welcomes all skill levels, but its lesson content targets beginner-to-club players
(roughly 800–1800). The local skill choice is `beginner`, `intermediate`, or `advanced`;
it sets a puzzle starting rating and lesson recommendations, is stored locally before
accounts, and syncs at milestone 7. There is no expert/master curriculum in v0.1; stronger
players can use Studio, Analysis, and Puzzles. An optional self-rating can be added later
without changing the Elo model.

**Alternatives.** Glicko-2 (better uncertainty modelling, more work); no rating (weaker
motivation); copying another site's rating (misleading); expert/master levels without
content to justify them (misleading).

**Consequences.** Simple and testable. Rating volatility is higher than Glicko. The schema
leaves room for RD and Glicko later. The launch promise is honest about content depth.

**Revisit.** If rating accuracy or smurfing becomes a real problem.

---

## ADR-019 — No public sharing, imports, repertoires, or FSRS in v0.1

**Status:** Accepted

**Context.** The approved v0.1 is a functional core, not a broad feature collection. The
deferred features each add significant surface area.

**Decision.** v0.1 excludes Chess.com/Lichess imports, cloud game libraries, public
repertoires, repertoire training, FSRS, multiplayer, tournaments, social features, native
apps, variants, LLM coaching, and public share links. Saved positions and analyses are
private. Export is local JSON/PGN.

**Alternatives.** Include imports and repertoires (adds months and risk); ship placeholders
(rejected: no fake features).

**Consequences.** The team can finish a coherent product. Navigation only shows features
that exist. v0.2 has a clear backlog.

**Revisit.** Only after the v0.1 release gate passes.

---

## ADR-020 — English only in v0.1, with i18n-ready structure

**Status:** Accepted

**Context.** Translation is content work, not just string extraction. The first release
should not ship half-translated chess explanations.

**Decision.** v0.1 UI and content are English. User-facing strings live in typed
dictionaries, dates/numbers use `Intl`, and chess notation is locale-independent. No
machine-translated lesson content.

**Alternatives.** Ship multiple languages (quality risk); hard-code strings (expensive to
change).

**Consequences.** A smaller initial audience. Adding a language later does not require a
rewrite.

**Revisit.** When there is demand and a reviewer for a language.

---

## ADR-021 — Target WCAG 2.2 AA and measure it in CI

**Status:** Accepted

**Context.** A chess board is a difficult accessibility surface. Retrofitting accessibility
is expensive.

**Decision.** Target WCAG 2.2 AA. The board supports keyboard navigation and screen-reader
announcements; move lists are text alternatives; classifications use text and shape, not
colour alone; focus is visible; touch targets are at least 44 px; reduced motion is
honoured. Axe checks run in E2E and a manual keyboard/screen-reader checklist is part of
each milestone gate.

**Alternatives.** Basic accessibility only (excludes users); claim compliance without
testing (dishonest).

**Consequences.** More design and test work. Some visual ideas will be rejected.

**Revisit.** Never lower the target; adjust techniques as the board evolves.

---

## ADR-022 — Use in-memory rate limits for a single instance

**Status:** Accepted

**Context.** v0.1 runs one process. A database-backed rate limiter adds writes to every
request and a table to maintain.

**Decision.** Use an in-memory fixed-window/LRU limiter keyed by IP and user for public and
authenticated routes. Better Auth's own limits cover auth. Document that limits are
per-instance. Move to Postgres or Redis when the app runs multiple instances.

**Alternatives.** Database-backed limits now (extra cost); no limits (abuse); a paid edge
limiter (cost).

**Consequences.** Simple and fast. A restart clears counters. Multi-instance deployment
requires a new ADR.

**Revisit.** At the first multi-instance deployment.

---

## ADR-023 — Pin the engine and dataset versions

**Status:** Accepted (revised 2026-12-12)

**Context.** Engine output changes between versions, and review facts must be reproducible.
Puzzle and opening datasets change over time.

**Decision.** The current engine candidate is Stockfish.js 19.0.2, `lite-single` build. It
is not pinned yet. Milestone 2 verifies the exact npm package/build, GPL-3.0 licence and
source offer, file size, and SHA-256, then records them in `data/provenance/engine.json`
and the lockfile. Do not upgrade the engine blindly: re-run the golden corpus and wrapper
tests, and add a new ADR entry if behaviour changes materially. Record the puzzle dataset
URL, retrieval date, SHA-256, and row count in `schema_meta` and the provenance file.
Record the openings dataset commit and checksum. Engine cache keys include the engine
version, depth, and MultiPV. Golden tests use fixed fixtures.

**Alternatives.** Use latest at runtime (irreproducible); no version metadata (cannot audit
reviews).

**Consequences.** Reproducible analysis and honest provenance. Upgrades are deliberate and
require re-running the golden corpus.

**Revisit.** On a planned engine or dataset upgrade, with a new ADR entry if behaviour
changes materially.

---

## ADR-024 — Keep AGENTS.md at the root and eight project documents under `docs/`

**Status:** Accepted (revised 2026-12-12)

**Context.** The architecture, schema, API, design, licensing, roadmap, decisions, and
agent rules must live with the code so they are reviewed and updated together. Coding
agents also need a predictable entry point at the repository root.

**Decision.** Keep `AGENTS.md` at the repository root so agents find it automatically.
Commit the eight project documents — `PRODUCT_SPEC.md`, `ARCHITECTURE.md`, `DECISIONS.md`,
`DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`, `DESIGN_SYSTEM.md`,
`DATA_SOURCES_AND_LICENSING.md`, and `ROADMAP.md` — under `docs/`. Commit
`REVISION_NOTES.md` under `docs/` as the revision history. Until the repository is ready,
all ten files live in `/home/pynix/.opencode/plan` for review. The root guide references
the docs with the `docs/` prefix; links between documents under `docs/` use bare sibling
filenames.

**Alternatives.** A wiki (drifts from code); external docs site (extra infrastructure);
no docs (unsustainable for one developer and AI agents); all nine docs under `docs/`
(agents must discover the guide indirectly).

**Consequences.** Agents get a stable root entry point; project docs stay grouped and
reviewable. Documentation changes are part of pull requests. CI can check links and
required sections. The plan directory is a staging area, not the permanent home.

**Revisit.** If a docs site is added, keep the repository as the source of truth.

---

## ADR-025 — Separate primary move grades from contextual tags; use win-chance retention

**Status:** Accepted (revision 2026-12-06; revised 2026-12-12)

**Context.** The original review model mixed move-quality labels and contextual ideas
(`sacrifice`, `critical`) in one classification. That makes a sacrifice look like a grade
and lets SEE alone imply a sound investment. The original "accuracy" formula was a
win-probability retention value, not expected score, not a draw-aware expected-score model,
and not comparable to Lichess Accuracy.

**Decision.** MoveReview has two separate fields:

- `grade`: `book`, `forced`, `best`, `good`, `inaccuracy`, `mistake`, `blunder`.
- `tags`: zero or more contextual tags such as `critical`, `sacrifice`, `opening`, `mate`,
  `promotion`, `tactical`.

`book` is a move grade, not a position label. A move is `book` only when the pre-move EPD
is in the baseline graph and the played move is a known outgoing continuation. A legal move
that leaves the graph is not `book` and gets no `opening` tag; it is graded by the normal
forced/win-chance rules.

`critical` means the position demanded a narrow best move; it does not replace the grade.
`sacrifice` means static exchange evaluation is below −1.0; it is descriptive and is **not**
a claim that the sacrifice is sound or that compensation exists. Compensation is only
explained when the engine's line and a validated fact support it; otherwise the UI reports
the material investment and the engine evaluation without calling it sound.

The summary metric is **win-chance retention**: `100 − mean(ΔW)`, clamped to 0–100, where
`ΔW` is the win-percentage drop for the mover. It is not expected score and is not Lichess
Accuracy. The UI labels it "Win-chance retention" and explains it in one sentence. A
conventional accuracy score is not displayed until a draw-aware expected-score model is
specified and validated.

**Alternatives.** Keep one mixed classification (misleading); call the metric accuracy
(false precision); model expected score with a draw probability now (more research than
v0.1 needs); use Lichess's formula and call it the same thing (inaccurate and unnecessary).

**Consequences.** Clearer UI and data model, more honest metrics, and no "sound sacrifice"
claims from SEE alone. Templates and tests need to handle grade and tags independently.

**Revisit.** When a draw-aware expected-score model and a validated accuracy metric exist.

---

## ADR-026 — Defer Play, expanded customisation, and Fair Play to post-v0.2

**Status:** Proposed (post-v0.2 horizon; does not alter v0.1)

**Context.** Gambition's long-term vision includes a full Play section (live/daily human
games, Stockfish bots, pass-and-play, challenges, tournaments), expanded presentation
customisation (custom square colours, personal saved themes), and a privacy-conscious Fair
Play system. However, the immediate priority is shipping the v0.1 learning platform
(Milestones 1–7) and v0.2 study/import features without scope creep or premature
infrastructure commitments.

**Decision.** Place Play, expanded customisation, and Fair Play in the post-v0.2 horizon
(v0.3+):

- **v0.1 preserved:** No multiplayer code, matchmaking, visibility/focus telemetry, or
  custom colour pickers are built in v0.1.
- **Unresolved rating system:** Independent Bullet, Blitz, Rapid, and Daily rating
  categories will be researched (e.g., Glicko-2 vs. Elo) before implementation rather than
  committing prematurely to an arbitrary formula.
- **Privacy & integrity boundaries:** Fair Play rejects keylogging, covert screen
  recording, unannounced camera monitoring, other-tab inspection, and process scanning.
  Disclosed visibility/focus events during rated live human games are weak contextual
  signals only; automated risk scores never replace human review and appeals.

**Consequences.** v0.1 Milestones 1–7 stay focused and unblocked while preserving clear
architectural and privacy guardrails for future multiplayer work.

**Revisit.** After v0.1 and v0.2 gates pass, with dedicated technical ADRs for real-time
transport, rating math, and Fair Play governance.
