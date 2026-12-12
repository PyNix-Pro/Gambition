# Gambition — Data Sources and Licensing

Version: 0.1 (MVP)
Date: 2026-12-06
Revised: 2026-12-12
Status: accepted policy

---

## 1. Purpose

This document records every external data source, code dependency, font, icon, and visual
asset that Gambition ships or calls, the licence or terms that apply, the obligations, and
the evidence kept for audit. It is normative: if an asset is not listed here, it is not
approved for shipping.

The project licence is **AGPL-3.0-or-later**. The reasons are in `DECISIONS.md` (ADR-001).

---

## 2. Source summary

| Source / asset | Use | Licence / terms | Key obligation |
|---|---|---|---|
| Lichess puzzle database | Puzzle FEN, moves, rating, themes | CC0 1.0 | Attribution appreciated; keep provenance |
| Lichess `chess-openings` | Baseline opening names, ECO, PGN (UCI/EPD derived) | CC0 1.0 | Attribution appreciated; keep provenance |
| Lichess opening explorer API | **Deferred to v0.2** | Requires OAuth2 bearer token as specified 2026-12-06 | No anonymous calls; no personal token; needs a user-authorised OAuth design and privacy review |
| Lichess API documentation | Reference only | AGPL-3.0 | Do not copy documentation text into the app |
| Stockfish.js 19.0.2 (current candidate; `lite-single` build to be verified) | Chess engine | GPL-3.0 | Verify exact build and licence in Milestone 2; source offer, notices; separate component |
| chessops | Rules, PGN, attacks | GPL-3.0-or-later | Source, licence, notices |
| chessground (`@lichess-org/chessground`) | Board interaction | GPL-3.0-or-later | Source, licence, notices |
| Better Auth | Authentication | MIT | Preserve copyright/licence notice |
| Drizzle ORM / Kit | Database schema and migrations | Apache-2.0 | Preserve notices |
| Next.js / React | Application framework | MIT | Preserve notices |
| Tailwind CSS | Styling | MIT | Preserve notices |
| Radix UI primitives | Accessible dialogs, menus, tabs | MIT | Preserve notices |
| Lucide | Generic UI icons | ISC | Preserve notice |
| Fraunces | Display typeface | SIL OFL 1.1 | Keep OFL, no selling fonts alone, rename if modified |
| IBM Plex Sans / Mono | UI and notation typefaces | SIL OFL 1.1 | Keep OFL, no selling fonts alone, rename if modified |
| Chessnut piece set | Default pieces | Apache-2.0 | Attribution, licence, NOTICE if present |
| Cburnett piece set | Alternative pieces | GPLv2+ | Source, licence, attribution |
| Kiwen Suwi piece set | Alternative pieces | CC BY 4.0 | Attribution, licence link, indicate changes |
| Chess.com Published-Data API | **Deferred to v0.2** | Public data terms | Serial requests, User-Agent, brand restrictions |
| Lichess games API | **Deferred to v0.2** | Public data + OAuth | Rate limits, user consent, deletion/export |

All version numbers, URLs, retrieval dates, and checksums are recorded in
`data/provenance/`. If a source changes its terms, the project stops using it until this
document is updated.

---

## 3. Lichess puzzle database

### 3.1 What it is

The Lichess open puzzle database is a CC0 dataset of puzzles with a FEN, a UCI move
sequence, a rating, a rating deviation, popularity, play count, themes, a game URL, opening
tags, and an optional daily date.

**Orientation matters.** The published CSV FEN is the position **before** the opponent's
setup move. `moves[0]` is that setup move, and `moves[1]` is the solver's first solution
move. The solver's colour is therefore the side to move **after** `moves[0]`, not the FEN's
original active colour. Gambition validates this during ingest and stores the solver colour
for filters. (Source: `https://database.lichess.org/#puzzles`, schema described in the
Lichess puzzle database documentation.)

`DailyDate` is supplied as a string containing a Unix-millisecond value. Gambition trims
it, treats an empty or zero value as null, parses it as a safe integer, rejects malformed
or negative values, and converts it explicitly to a UTC calendar date; it is never
interpreted in the server's local timezone. The conversion, null handling, and duplicate
resolution are defined in `DATABASE_SCHEMA.md` and `PRODUCT_SPEC.md`.

The CSV snapshot is the ingest source. The live Lichess API can differ from the snapshot;
it returned 1865 for `00008` on 2026-12-10 while the CSV row says 1866. Store the CSV
value.

As of **2026-12-02** the published database contained **6,217,718 puzzles** and the
compressed file `lichess_db_puzzle.csv.zst` was **311,006,374 bytes**. These figures are a
snapshot, not a guarantee; the ingest script records the actual file's SHA-256 and row
count.

### 3.2 Licence

CC0 1.0 Universal (public domain dedication). Attribution is not legally required, but
Gambition credits Lichess in the footer, on the puzzle page, and in
`THIRD_PARTY_NOTICES.md`.

### 3.3 Obligations and limits

- Do not imply that Lichess endorses Gambition.
- Do not use the Lichess logo or brand assets without permission.
- Do not re-host the raw database as a competing bulk download; Gambition uses it to power
  its own product.
- Puzzle solutions are UCI moves only. Gambition's explanations are original work produced
  by its own fact engine, not copied from Lichess.
- Lichess theme names are factual labels. Gambition writes its own descriptions and
  grouping.

### 3.4 Provenance

For each import, record:

```json
{
  "source": "https://database.lichess.org/#puzzles",
  "file": "lichess_db_puzzle.csv.zst",
  "retrievedAt": "2026-12-02T00:00:00Z",
  "sha256": "<computed at download>",
  "compressedBytes": 311006374,
  "rows": 6217718,
  "accepted": 0,
  "rejected": 0,
  "mode": "sample-32",
  "importedAt": "<timestamp>"
}
```

Do not commit the puzzle CSV or `.zst` to git. Commit the download script, the provenance
JSON, and the ingest code.

---

## 4. Lichess `chess-openings`

### 4.1 What it is

The `lichess-org/chess-openings` repository publishes opening data in five TSV files
corresponding to ECO volumes A–E. The committed `a.tsv`–`e.tsv` files have three columns:
`eco`, `name`, and `pgn`. The upstream README also documents a generated `dist/` build with
`uci` and `epd` columns; that build is not part of the pinned source tree, so Gambition
derives UCI and canonical EPD from the PGN with chessops. The README defines `epd` as the
position "FEN without move numbers", with the "en passant field only if legal"; that is the
normalization used here.

It is an **aggregated baseline opening-name dataset**: named positions collected from
common practice. It is not the complete set of every recognised opening, not an exhaustive
branching tree, and not a repertoire. Gambition presents it as a baseline and adds curated
lines separately.

At the time of research, the files contained:

| File | Lines including header | Data rows |
|---|---|---|
| `a.tsv` | 824 | 823 |
| `b.tsv` | 782 | 781 |
| `c.tsv` | 1,251 | 1,250 |
| `d.tsv` | 645 | 644 |
| `e.tsv` | 368 | 367 |
| **Total** | **3,870** | **3,865** |

The total is **3,865 data rows**, not 3,865 unique openings and not 3,865 unique positions.
The dataset README notes that multiple entries for a single opening may be added, and
transpositions mean several move paths can reach the same EPD. Line counts include the
header row in each file and must not be reported as opening counts.

Source: `https://github.com/lichess-org/chess-openings` (reviewed 2026-12-06; source-column
check 2026-12-10). Pin the upstream commit; the repository's own README and files are the
authoritative description.

### 4.2 Licence

CC0 1.0. Attribution appreciated. Gambition credits Lichess on opening pages and in the
notices.

### 4.3 Use

- Commit the five TSVs under `content/openings/source/` with a `README` and `LICENCE`.
- Pin the upstream commit and record its SHA-256.
- Generate the JSON catalogue **and EPD graph** at build time; do not hand-edit generated
  files.
- Validate every row with chessops: parse the PGN, apply its moves, derive the UCI sequence
  and canonical EPD, and reject illegal or inconsistent rows.
- Canonical EPD is the first four FEN fields: castling rights in canonical order, halfmove
  and fullmove counters ignored, and the en passant target kept only when a legal en passant
  capture exists. See `ARCHITECTURE.md` §8.2.
- Build graph links from move application, not a single-parent tree. A position can have
  multiple incoming and outgoing edges because of transpositions.
- Keep curated opening lines in `content/openings/curated/` with their own provenance:
  source/author, licence, engine check date, human reviewer, and date. Curated lines are
  editorial additions; they never silently replace or extend the baseline's claimed scope.
- Write original opening notes; do not copy Lichess descriptions or UI text.

### 4.4 Provenance

```json
{
  "source": "https://github.com/lichess-org/chess-openings",
  "commit": "<pinned commit>",
  "retrievedAt": "2026-12-06T00:00:00Z",
  "sourceColumns": ["eco", "name", "pgn"],
  "derivedColumns": ["uci", "epd"],
  "files": {
    "a.tsv": { "sha256": "<sha256>", "lines": 824, "dataRows": 823 },
    "b.tsv": { "sha256": "<sha256>", "lines": 782, "dataRows": 781 },
    "c.tsv": { "sha256": "<sha256>", "lines": 1251, "dataRows": 1250 },
    "d.tsv": { "sha256": "<sha256>", "lines": 645, "dataRows": 644 },
    "e.tsv": { "sha256": "<sha256>", "lines": 368, "dataRows": 367 }
  },
  "lineCount": 3870,
  "dataRows": 3865,
  "uniqueEpds": "<computed during ingest>",
  "licence": "CC0-1.0",
  "scopeNote": "Aggregated baseline of named positions; not a complete opening tree."
}
```

### 4.5 Curated opening lines

Curated lines are not part of the CC0 baseline and do not inherit its claims. Each curated
record must include:

```json
{
  "id": "<stable id>",
  "name": "<original editorial name or standard name>",
  "eco": "<ECO>",
  "moves": ["<uci>"],
  "source": "<book/article/analysis origin or 'original analysis'>",
  "author": "<person>",
  "licence": "<licence or 'original, AGPL-3.0-or-later'>",
  "engineCheck": { "engine": "Stockfish.js 19.0.2 (candidate)", "depth": 18, "date": "..." },
  "reviewer": "<person>",
  "reviewedAt": "..."
}
```

If the source is not CC0-compatible, the curated line is not committed; only original
analysis or permissively licensed material is accepted. The provenance file records the
curated collection separately from `openings.dataRows`.

---

## 5. Lichess opening explorer API (deferred to v0.2)

### 5.1 Status and reason

**Not used in v0.1.** As reviewed on **2026-12-06**, the upstream OpenAPI definitions for
the opening explorer endpoints declare OAuth2 security. For example,
`https://github.com/lichess-org/api/blob/master/doc/specs/tags/openingexplorer/masters.yaml`
contains `security: - OAuth2: []`, and the Lichess API specification's authentication
section documents bearer-token authentication. The spec does not enumerate a specific
scope for these endpoints, but it still requires a bearer token; anonymous access is not a
safe assumption. The upstream specification is authoritative and can change.

Using a developer's personal access token would make every user's statistics depend on one
maintainer's account, violate least privilege, and create revocation, privacy, and
single-point-of-failure risks. Gambition will not do that. A user-authorised OAuth design
is required before live explorer statistics can ship.

### 5.2 What a future OAuth design must specify

If v0.2 revisits the explorer:

- Lichess OAuth 2.0 Authorization Code flow with PKCE, `state`, and S256.
- A dedicated Gambition OAuth client, not a personal access token.
- The exact scope requested, confirmed against the pinned upstream version. Do not guess a
  scope because the current specification lists none.
- A consent screen that explains the request, and a catalogue that works without connecting
  Lichess.
- Server-side encrypted token storage, per user, with revocation, expiry, and deletion.
- Single-flight requests, caching, a descriptive `User-Agent`, and `429`/`5xx` handling.
- No bulk scraping or enumeration.
- A privacy review covering token storage, logs, and account deletion.
- A fallback that does not degrade the opening page.

### 5.3 v0.1 behaviour

- No `/api/v1/explorer` route.
- No explorer table, placeholder, or "connect Lichess" control.
- No external explorer request from the browser or server.
- No `LICHESS_USER_AGENT` or Lichess token environment variable is required.
- Opening pages use the bundled baseline graph and curated lines only.

### 5.4 Documentation licence

The `lichess-org/api` documentation repository is AGPL-3.0. Gambition may read it to
understand the API, but must not copy its prose, examples, or OpenAPI text into the app or
its docs. API field names and factual endpoint descriptions are used nominatively.

---

## 6. Stockfish

### 6.1 What ships

- The current candidate is Stockfish.js **19.0.2**, `lite-single` build, about 1.7 MB.
  It is not pinned until Milestone 2 verifies the exact npm package, build artifacts,
  GPL-3.0 licence and source offer, then records the filename and SHA-256 in
  `data/provenance/engine.json`.
- The engine runs in a Web Worker in the browser.
- The exact file is vendored by `scripts/build-engine-assets.ts`; the script records the
  filename and SHA-256 in `data/provenance/engine.json`.
- Do not upgrade the engine blindly. An engine change requires re-running the golden
  corpus and wrapper tests; a material behaviour change needs a new ADR entry.

### 6.2 Licence

GPL-3.0. Stockfish is a separate GPL-3.0 component. Gambition is AGPL-3.0-or-later, which
is compatible, and the combined distribution complies with the GPL/AGPL source and notice
requirements.

### 6.3 Obligations

- Include the full GPL-3.0 text and Stockfish's copyright notice.
- Provide the corresponding source for the exact Stockfish version and build, or a written
  offer valid for three years.
- State clearly that Stockfish is a separate component and that Gambition is not endorsed
  by the Stockfish project.
- Do not remove copyright headers from the engine files.
- If the engine is modified, publish the modified source and mark the changes.
- Do not use the Stockfish name or logo in a way that suggests endorsement.

### 6.4 Source offer

The deployed app's `/source` page links to the Gambition repository, the exact engine
source tag, and the build script. The repository contains the scripts needed to reproduce
the vendored asset.

---

## 7. chessops and chessground

### 7.1 chessops

- Licence: GPL-3.0-or-later.
- Use: rules, FEN/PGN, attacks, rays, game trees, variants.
- Obligation: source and licence notices; AGPL-compatible.

### 7.2 chessground (`@lichess-org/chessground`)

- Licence: GPL-3.0-or-later.
- Use: board interaction mechanics.
- Obligation: source and licence notices; AGPL-compatible.
- The visual design, CSS, piece assets, and wrapper are Gambition's; chessground's code
  remains under its licence.

### 7.3 Why not chess.js

chess.js is BSD-2-Clause and simpler, but it lacks the attack/ray primitives the fact
engine needs. Since Gambition is AGPL, the copyleft of chessops is not a blocker. This is
recorded in `DECISIONS.md` (ADR-005).

---

## 8. Application dependencies

These are shipped in the application bundle or used at build time. Their notices are
included in `THIRD_PARTY_NOTICES.md`.

| Dependency | Licence | Notes |
|---|---|---|
| Next.js | MIT | Framework |
| React / React DOM | MIT | UI |
| TypeScript | Apache-2.0 | Build |
| Tailwind CSS | MIT | Styling |
| Radix UI primitives | MIT | Accessibility primitives |
| Drizzle ORM / Drizzle Kit | Apache-2.0 | Database |
| Better Auth | MIT | Auth |
| zod | MIT | Validation |
| `idb` | ISC | IndexedDB wrapper |
| `pino` | MIT | Logging |
| Lucide | ISC | Icons |
| Vitest | MIT | Tests |
| Playwright | Apache-2.0 | E2E |
| Testcontainers | MIT | Integration tests |
| fast-check | MIT | Property tests |
| axe-core | MPL-2.0 | Accessibility tests |

Build/test-only dependencies do not ship to users, but their licences are still tracked.
A dependency is not added without a licence check and a note in this table.

---

## 9. Fonts

| Font | Licence | Use | Obligation |
|---|---|---|---|
| Fraunces | SIL OFL 1.1 | Display | Keep OFL text; do not sell the font by itself; rename if modified |
| IBM Plex Sans | SIL OFL 1.1 | UI/body | Same |
| IBM Plex Mono | SIL OFL 1.1 | Notation/meta | Same |

Self-host the WOFF2 files under `apps/web/public/fonts/` with the OFL licence files.
Subset Latin. Do not use the Google Fonts CDN. Do not modify the fonts without renaming.

---

## 10. Icons

- **Lucide** (ISC): generic UI icons. Keep the ISC notice.
- **Custom Gambition icons** (AGPL-3.0-or-later): board flip, engine, mate, hanging piece,
  fork, pin, discovered attack, promotion, and grade/tag marks. Drawn for Gambition; no
  copied chess-site glyphs. Do not ship icons for deferred detectors.
- No emoji as UI icons.
- No Lichess or Chess.com icons.

---

## 11. Piece sets

| Set | Licence | Use | Obligation |
|---|---|---|---|
| Chessnut | Apache-2.0 | Default | Attribution, licence, NOTICE if present |
| Cburnett | GPLv2+ | Alternative | Source, licence, attribution |
| Kiwen Suwi | CC BY 4.0 | Alternative | Attribution, licence link, indicate changes |

Rules:

- Verify the licence and author from the upstream `COPYING.md` or piece-set metadata at the
  exact commit before vendoring. Record it in `data/provenance/pieces.json`.
- Keep the licence files next to the assets.
- Do not use CC BY-NC, CC BY-ND, or unlicensed piece sets.
- Do not copy Chess.com or Lichess board colours, piece designs, or sounds.
- A future original Gambition set is a separate design project with its own licence.

---

## 12. Sounds

All sounds are synthesized in the browser with the Web Audio API: move, capture, check,
castle, promotion, illegal. No sound files are copied from Lichess, Chess.com, or any
other site. The synthesis code is AGPL-3.0-or-later.

---

## 13. Chess.com Published-Data API (deferred to v0.2)

Not used in v0.1. Recorded here so v0.2 starts from the known constraints:

- Read-only public data; no general user-delegated OAuth for private data.
- Serial requests are effectively unlimited; parallel requests may return `429`.
- Send a recognisable `User-Agent` with contact information.
- Endpoint data refreshes at most every 12–24 hours; do not poll aggressively.
- Monthly PGN archives are available for public games.
- Brand and IP restrictions: do not copy piece designs, board palettes, sounds, move
  classification glyphs, or imply affiliation.
- Import by username, not by scraping the website.
- Store only what the product needs; allow deletion/export.
- A legal review is required before v0.2 import ships.

---

## 14. Lichess games API (deferred to v0.2)

Not used in v0.1. v0.2 plans:

- OAuth 2.0 Authorization Code + PKCE for user-delegated access.
- Public username export where appropriate.
- NDJSON streaming, one request at a time, respecting documented throttles.
- Store the user's games only with consent; allow deletion and export.
- Do not use Lichess logos or imply endorsement.
- A legal review is required before v0.2 import ships.

---

## 15. Prohibited assets and practices

Do not ship or use:

- Chess.com or Lichess logos, wordmarks, piece designs, board colours, sounds, or UI text.
- Chess.com move-classification names or glyphs ("Brilliant", "Great", etc.).
- Commercial puzzle databases, opening books, or game collections without a licence.
- CC BY-NC, CC BY-ND, or unlicensed fonts, icons, pieces, or images.
- Scraped data from a site whose terms prohibit it.
- An LLM-generated chess claim presented as verified.
- A dataset without provenance (URL, date, licence, checksum).
- A dependency without a licence entry.
- A Lichess personal access token used to serve other users' explorer requests.
- Anonymous or unauthenticated opening-explorer calls presented as supported.
- "Powered by" claims that imply endorsement.

---

## 16. AGPL compliance checklist

For every release:

- [ ] `LICENSE` contains AGPL-3.0-or-later.
- [ ] Source files carry SPDX identifiers.
- [ ] `/source` page links to the exact source for the deployed version.
- [ ] The repository contains the build scripts for the vendored engine.
- [ ] `THIRD_PARTY_NOTICES.md` lists every shipped dependency and asset with licence and
      attribution.
- [ ] The GPL-3.0 text is included for Stockfish.
- [ ] The engine source offer is visible and valid.
- [ ] Any modification to GPL code is documented and published.
- [ ] The app does not imply endorsement by Lichess, Chess.com, or Stockfish.
- [ ] Dataset provenance files are committed.
- [ ] No prohibited asset from section 15 is present.
- [ ] `pnpm check:licenses` passes in CI.

---

## 17. Attribution text

Use these exact strings where the corresponding data or code appears.

**Puzzles**

> Puzzle data from the Lichess open puzzle database (CC0 1.0), retrieved 2026-12-02.
> Explanations are original Gambition work.

**Openings**

> Opening data from the Lichess `chess-openings` dataset (CC0 1.0). This is a baseline
> catalogue, not a complete opening tree.

**Explorer**

Not displayed in v0.1. If a user-authorised explorer returns in v0.2, the attribution must
name the source and the user's consent state; it must not imply endorsement.

**Engine**

> Powered by Stockfish (GPL-3.0). The exact version is shown on the `/source` page from
> `data/provenance/engine.json`. Stockfish is a separate open-source component.
> Gambition is not endorsed by the Stockfish project.

**Board**

> Board interaction by chessground (GPL-3.0-or-later). Rules and notation by chessops
> (GPL-3.0-or-later).

**Pieces**

> Chessnut piece set (Apache-2.0). See third-party notices for author and source.

**Fonts**

> Fraunces and IBM Plex are licensed under the SIL Open Font License 1.1.

**Project**

> Gambition is free software under the GNU Affero General Public License v3.0 or later.
> Source: <repository URL>.

---

## 18. Third-party notices template

`THIRD_PARTY_NOTICES.md` is generated/checked by `scripts/check-licenses.ts` and must
contain, for each entry:

```text
Name:
Version:
Licence:
Copyright:
Source:
Modifications (if any):
Required notice:
Where used:
```

The file is committed and shipped with the app. The build fails if a shipped dependency is
missing from the inventory.

---

## 19. Provenance files

```text
data/provenance/
  engine.json
  openings.json
  puzzles.json
  pieces.json
  fonts.json
  dependencies.json
```

Each file records source, version/commit, retrieval date, SHA-256 where applicable,
licence, and the person or script that verified it. These files are small and committed.

---

## 20. Review cadence

- On every dependency addition or upgrade: update the inventory and notices.
- On every dataset import: update the provenance and `schema_meta`.
- Before every release: run the AGPL checklist and the licence scan.
- Quarterly: re-read the terms of Lichess and Chess.com; check for licence and API changes.
- Before any explorer work: re-check the current upstream OAuth requirements and write a new
  ADR; do not assume the 2026-12-06 review is still current.
- On any legal question: stop and get advice rather than guessing.

This document is not legal advice. It is an engineering compliance record.
