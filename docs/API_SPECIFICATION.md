# Gambition — API Specification

Version: 0.1 (MVP)
Base path: `/api/v1`
Auth path: `/api/auth/*` (Better Auth)
Date: 2026-12-06
Revised: 2026-12-12

---

## 1. Conventions

### 1.1 Transport and format

- HTTPS only in any deployed environment; HTTP on localhost for development.
- JSON request and response bodies, `Content-Type: application/json`.
- Errors use `application/problem+json` (RFC 9457).
- Timestamps are ISO 8601 UTC strings (`2026-12-06T14:30:00.000Z`).
- IDs are UUID strings for Gambition rows; puzzle IDs are Lichess text IDs.
- Chess moves in API payloads are UCI (`e2e4`, `e7e8q`); SAN is for display only.
- FEN is validated server-side. PGN is validated and size-limited.

### 1.2 Versioning

- `/api/v1` is stable for v0.1.
- Additive fields are allowed without a version bump.
- Removing or changing field semantics requires `/api/v2`.
- Deprecations are announced in the response `Deprecation` header and in the changelog.

### 1.3 Authentication

- Browser sessions use Better Auth cookies: HttpOnly, `Secure` in production,
  `SameSite=Lax`, path `/`.
- Auth endpoints live under `/api/auth/*` and are owned by Better Auth. Exact paths follow
  the pinned Better Auth version; the app does not reimplement them.
- `GET` endpoints that return public content do not require auth.
- User-owned endpoints require a session and return `401` when absent.
- The server never accepts a user ID from the client to identify the caller.

### 1.4 CSRF and origin

- State-changing requests require a same-origin `Origin` or `Referer`.
- Better Auth's CSRF protections apply to auth routes.
- Cross-origin requests are rejected unless explicitly allowed for local development.
- `GET` requests must not mutate state.

### 1.5 Pagination

Cursor pagination for growing collections:

```json
{
  "data": [],
  "nextCursor": "eyJjcmVhdGVkQXQiOiIuLi4iLCJpZCI6Ii4uLiJ9"
}
```

- Cursor is opaque base64url of `(createdAt, id)` or the documented sort key.
- `limit` default 20, maximum 100.
- Invalid cursors return `400`.
- No offset pagination on attempts, positions, analyses, or history.

### 1.6 Idempotency

- `POST /api/v1/me/claim-local` requires `Idempotency-Key`.
- `POST /api/v1/puzzles/{id}/attempts` uses `clientAttemptId` in the body.
- `PUT` endpoints are idempotent by resource ID.
- A repeated idempotent request returns the original result, not a duplicate row.
- `Idempotency-Key` values are scoped to the authenticated user and operation, and stored in
  the `idempotency_keys` table with a hash of the request body, the stored status, the stored
  response, and `expires_at` (24 hours). Reusing a key with the same body returns the stored
  response; reusing it with a different body returns `409`.
- Expired rows are purged by the maintenance script. Concurrent duplicates use the
  `(user_id, operation, key)` primary key and one transaction so only one request commits.
- `clientAttemptId` is enforced by the unique `(user_id, client_attempt_id)` constraint on
  `puzzle_attempts`.

### 1.7 Errors

```json
{
  "type": "https://gambition.invalid/errors/validation",
  "title": "Invalid FEN",
  "status": 422,
  "detail": "The position does not contain exactly one king per side.",
  "instance": "/api/v1/positions/8f1c...",
  "errors": [
    { "path": "fen", "message": "Expected exactly one white king." }
  ]
}
```

`type` is built from `PROBLEM_TYPE_BASE_URL`, whose default is the reserved placeholder
`https://gambition.invalid/errors`. The base is configurable and is replaced with the
canonical public domain only after that domain is secured. `gambition.org` is not claimed or
assumed by this plan.

Standard statuses:

| Status | Meaning |
|---|---|
| 400 | Malformed request, cursor, or query |
| 401 | Missing or invalid session |
| 403 | Authenticated but not allowed |
| 404 | Resource not found or not owned by the caller |
| 409 | ID conflict, duplicate resource, or state conflict |
| 413 | Payload too large |
| 422 | Valid JSON but invalid chess/data |
| 429 | Rate limited; includes `Retry-After` |
| 500 | Unexpected server error; no internals leaked |
| 503 | Required dependency unavailable (database from milestone 5; never a live explorer in v0.1) |

### 1.8 Caching

| Response | Cache policy |
|---|---|
| Opening catalogue/detail/classification | `public, max-age=3600, stale-while-revalidate=86400` + `ETag` |
| Puzzle next | `no-store` |
| User-owned data | `private, no-store` |
| Auth | `no-store` |
| Health/version | `no-store` |

### 1.9 Rate limits

Initial limits for a single instance, in memory:

| Scope | Limit |
|---|---|
| Auth routes | Better Auth defaults + 10/min/IP |
| Public API | 120/min/IP |
| Opening classification | 120/min/IP |
| Puzzle next | 60/min/IP |
| Puzzle attempt | 60/min/user |
| Claim local | 3/day/user |
| Account export | 3/day/user |
| Account delete | 3/day/user |

`429` responses include `Retry-After` and a problem+json body. Limits are per instance and
reset on restart; multi-instance deployment requires a shared limiter (v0.2).

### 1.10 Payload limits

| Payload | Limit |
|---|---|
| Default JSON body | 1 MB |
| FEN | 200 characters |
| PGN | 5 MB, 500 plies, 100 variations |
| Analysis report | 2 MB, 600 moves |
| Claim local | 5 MB, 200 positions, 50 analyses, 1,000 attempts |
| Description/comment | 2,000 characters |
| Name/title | 120 characters |

---

## 2. Endpoint map by milestone

| Milestone | Endpoints |
|---|---|
| 1 Foundation | `GET /health`, `GET /version` |
| 4 Openings | `GET /openings`, `GET /openings/{id}`, `GET /openings/classify` |
| 5 Puzzles | `GET /puzzles/next`, `GET /puzzles/{id}`, `GET /puzzles/daily` |
| 7 Accounts | `/me`, `/me/settings`, `/me/stats`, `/me/claim-local`, `/me/export`, `DELETE /me`, `/me/puzzle-attempts`, `/me/lesson-progress`, `/me/path-progress`, `/positions`, `/analyses`, `POST /puzzles/{id}/hints`, `POST /puzzles/{id}/attempts` |

Endpoints not listed do not exist in v0.1. `/explorer`, `/imports`, `/games`,
`/repertoires`, and share links are v0.2 or later and must not be stubbed. The Lichess
opening explorer is deferred because its current endpoints require OAuth.

---

## 3. System endpoints

### `GET /api/v1/health`

Public. Returns liveness and dependency status.

```json
{
  "status": "ok",
  "database": "ok",
  "version": "0.1.0"
}
```

- `200` when the app is running. Before milestone 5, `database` is `"not_configured"` and
  the status remains `ok` for the local-first milestones.
- `503` when a required dependency for the current milestone is unavailable.

### `GET /api/v1/version`

Public. No secrets.

```json
{
  "gitSha": "abc1234",
  "builtAt": "2026-12-06T12:00:00.000Z",
  "appVersion": "0.1.0",
  "engine": { "name": "Stockfish", "version": "19.0.2", "flavour": "lite-single" },
  "datasets": {
    "openings": "2026-12-06",
    "puzzles": "2026-12-02"
  }
}
```

`engine.version` is the pinned build recorded in `data/provenance/engine.json`.
Stockfish.js 19.0.2 is the current candidate; Milestone 2 verifies the exact package/build
and licence before this example is treated as final.

---

## 4. Opening Academy (milestone 4)

### `GET /api/v1/openings`

Search and browse the bundled CC0 baseline catalogue. The baseline has 3,865 data rows
(3,870 TSV lines including one header per file); it is not a complete opening tree, and
curated lines are returned separately.

Query:

| Parameter | Type | Notes |
|---|---|---|
| `q` | string | Name or move prefix; case-insensitive; max 100 chars |
| `eco` | string | `A00`–`E99` or a volume letter |
| `sort` | `name` \| `eco` | Default `name`; ascending |
| `limit` | integer | 1–100, default 50 |
| `cursor` | string | Opaque cursor from a previous response |

Response:

```json
{
  "data": [
    {
      "id": "c50-italian-game-3f2a1c",
      "eco": "C50",
      "name": "Italian Game",
      "pgn": "1. e4 e5 2. Nf3 Nc6 3. Bc4",
      "uci": ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"],
      "epd": "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq -"
    }
  ],
  "nextCursor": null
}
```

`uci` and `epd` are derived from `pgn` at build time. The committed source TSVs contain only
`eco`, `name`, and `pgn`; see `DATA_SOURCES_AND_LICENSING.md` §4 and `ARCHITECTURE.md` §8.1.

Errors: `400` invalid query, `422` invalid ECO.

### `GET /api/v1/openings/{id}`

Returns one entry plus graph relationships derived from the catalogue. A position can have
multiple incoming and outgoing edges; the response must not pretend there is one parent.

```json
{
  "id": "c50-italian-game-3f2a1c",
  "eco": "C50",
  "name": "Italian Game",
  "pgn": "1. e4 e5 2. Nf3 Nc6 3. Bc4",
  "uci": ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"],
  "epd": "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq -",
  "incoming": [
    { "id": "...", "eco": "C50", "name": "Italian Game: ...", "moveUci": "f1c4" }
  ],
  "outgoing": [
    { "id": "...", "eco": "C50", "name": "Italian Game: ...", "moveUci": "f8c5" }
  ],
  "transpositions": [
    { "id": "...", "eco": "C50", "name": "Italian Game (transposed)" }
  ],
  "note": null,
  "source": "baseline"
}
```

`note` is original curated prose when present; otherwise `null`. `source` is `baseline` or
`curated`. Transposition entries share the same EPD but arrive by a different move path.
Curated lines are returned with their own provenance in the detail response and never
overwrite baseline fields.

### `GET /api/v1/openings/classify`

Classify a position from either a bare FEN or a supplied move history.

Query (exactly one of):

| Parameter | Type | Notes |
|---|---|---|
| `fen` | string | Exact-EPD lookup only. Never walks backward. |
| `play` | string | Comma-separated UCI moves from the initial position. Replayed and walked backward. |

A PGN game is converted to its legal mainline UCI sequence by the caller before using
`play`; the server replays and validates it. If both `fen` and `play` are supplied, return
`400` rather than guessing which one to use.

Response for an exact FEN match:

```json
{
  "matched": true,
  "mode": "fen",
  "opening": { "id": "...", "eco": "C50", "name": "Italian Game" },
  "book": true,
  "ply": null
}
```

Response for a history match:

```json
{
  "matched": true,
  "mode": "history",
  "opening": { "id": "...", "eco": "C50", "name": "Italian Game" },
  "book": true,
  "ply": 5
}
```

No match:

```json
{
  "matched": false,
  "mode": "fen",
  "opening": null,
  "book": false,
  "ply": null
}
```

- `mode` is `fen` or `history`.
- EPD is the first four FEN fields after validation: castling rights are canonical, the
  halfmove clock and fullmove number are ignored, and an en passant target is kept only
  when a legal en passant capture exists. See `ARCHITECTURE.md` §8.2.
- FEN-only classification is exact EPD. It does not walk backward and does not return a
  near match. Because no history is supplied, `ply` is `null`.
- History classification replays the line, records visited EPDs, and walks backward to the
  deepest known position. The returned `ply` is the matched ply.
- `matched: false` is a normal `200`, not a 404. Unknown lines are not guessed.
- Illegally formatted `play` returns `422`; illegal moves in it return `422` with the ply.

### Explorer (not in v0.1)

There is no `/api/v1/explorer` endpoint. The Lichess opening explorer requires OAuth as of
the 2026-12-06 upstream review; Gambition forbids anonymous calls and a maintainer's personal
token. A future user-authorised design needs a new ADR, consent flow, encrypted per-user
token storage, scope confirmation, and privacy review. Until then, opening pages make no
external explorer call and show no placeholder table.

---

## 5. Puzzle Academy (milestone 5)

### `GET /api/v1/puzzles/next`

Query:

| Parameter | Type | Notes |
|---|---|---|
| `rating` | integer | Target rating, 400–3500; default 1500. It is the centre of the selected band, not a hard single value. |
| `themes` | string | Comma-separated theme tags; AND semantics |
| `color` | `white` \| `black` | Solver colour **after** the setup move, not the FEN's original active colour; optional |
| `difficulty` | `easiest` \| `easier` \| `normal` \| `harder` \| `hardest` | Optional band relative to `rating` |

There is no arbitrary min/max rating parameter. `rating` is the centre; the optional
`difficulty` band resolves the lower and upper bounds server-side.

Difficulty bands, clamped to 400–3500:

| Value | Rating band |
|---|---|
| `easiest` | target − 500 to target − 300 |
| `easier` | target − 300 to target − 100 |
| `normal` | target − 100 to target + 100 |
| `harder` | target + 100 to target + 300 |
| `hardest` | target + 300 to target + 500 |

If `difficulty` is absent, use target ± 100. If a band is empty after clamping, widen it by
100 and record the fallback. The exact band is resolved server-side; the client cannot
supply arbitrary SQL bounds.

Response:

```json
{
  "id": "00008",
  "fen": "r6k/pp2r2p/4Rp1Q/3p4/8/1N1P2R1/PqP2bPP/7K b - - 0 24",
  "moves": ["f2g3", "e6e7", "b2b1", "b3c1", "b1c1", "h6c1"],
  "rating": 1866,
  "themes": ["crushing", "hangingPiece", "long", "middlegame"],
  "openingTags": [],
  "solverColor": "white",
  "source": { "name": "Lichess", "licence": "CC0-1.0" }
}
```

- This is the real `00008` row from the Lichess puzzle CSV. The FEN is the position
  **before** the opponent's setup move. `moves[0]` (here `f2g3`) is the setup move, played
  automatically. `moves[1]` is the solver's first move. The FEN's active colour is Black,
  but after `f2g3` it is White to move, so `solverColor` is `white`.
- The client receives the solution for instant local validation. There is no leaderboard
  or competitive stake; server-side validation protects progress integrity.
- `404` if no puzzle matches even after widening filters; the UI offers to reset filters.
- `no-store`.

### `GET /api/v1/puzzles/{id}`

Returns one puzzle by Lichess ID. Same shape as above. `404` if absent.

### `GET /api/v1/puzzles/daily`

Returns the deterministic daily puzzle for the current UTC date. The server resolves
`DailyDate` Unix milliseconds to a UTC date at ingest; it never uses local time. Same shape
as above, cached for the UTC day. If no puzzle has `daily_date` equal to today's UTC date,
return `404` with a clear "no daily puzzle" code; never choose an arbitrary row. Null dates
are not daily puzzles; duplicate non-null dates are resolved deterministically at ingest
(highest popularity, then highest plays, then lowest ID).

### `POST /api/v1/puzzles/{id}/hints`

Auth required. Milestone 7. Records a hint event for the current attempt; the server count
is the only hint input to the Elo calculation for an authenticated attempt.

Request:

```json
{
  "clientAttemptId": "018f4c2a-7b1e-7c3a-9f2e-6a1b2c3d4e5f",
  "hintLevel": 1
}
```

Response `201`:

```json
{
  "hintLevel": 1,
  "hintsUsed": 1,
  "duplicate": false
}
```

- `hintLevel` is 1–3 and requests must be sequential. A repeated level returns `200` with
  the original count and `duplicate: true`; skipping a level returns `409`.
- The event is stored for `(user_id, client_attempt_id, puzzle_id)` before the attempt is
  submitted. After the attempt exists, further hint events return `409` and cannot change
  its rating.
- The client already has the puzzle payload for instant feedback; this endpoint records
  usage, not the hint text.
- Guests record hints locally and submit the count once through the claim payload. After
  claim, authenticated hint events are server-recorded.

### `POST /api/v1/puzzles/{id}/attempts`

Auth required. Milestone 7.

Request:

```json
{
  "clientAttemptId": "018f4c2a-7b1e-7c3a-9f2e-6a1b2c3d4e5f",
  "movesPlayed": ["e6e7", "b3c1", "h6c1"],
  "solved": true,
  "durationMs": 42000
}
```

`movesPlayed` contains the **solver's moves only**, starting at `moves[1]` after the server
applies the setup move `moves[0]` from the puzzle FEN. For `00008`, the full line is
`f2g3 e6e7 b2b1 b3c1 b1c1 h6c1`; the solver submits only `e6e7`, `b3c1`, `h6c1`, and a
payload containing the opponent reply `b2b1` is invalid. The server:

1. Loads the puzzle.
2. Applies the setup move.
3. Replays `movesPlayed` and derives `solved`; a mismatched client `solved` flag is `422`.
4. Counts server-recorded hint events for `(user_id, clientAttemptId, puzzle_id)`. The
   attempt payload must not contain `hintsUsed`.
5. Computes Elo with the stored rating and the fixed puzzle rating using the half-credit
   score: `S = 1` clean, `S = 0.5` with at least one hint, `S = 0` failed.
6. Ignores client-supplied ratings and returns the recomputed result.

Response `201`:

```json
{
  "attemptId": "9b2e...",
  "solved": true,
  "hintsUsed": 1,
  "ratingBefore": 1500,
  "ratingAfter": 1513,
  "ratingDelta": 13,
  "attempts": 42,
  "solvedCount": 30,
  "currentStreak": 4,
  "duplicate": false
}
```

For `00008`, `P = 1866` and `R = 1500` give `E = 0.108431`. A clean solve (`S = 1`) is
`+29` → `1529`; a solve with one or more hints (`S = 0.5`) is `+13` → `1513`; a failed
attempt (`S = 0`) is `-3` → `1497`.

- `clientAttemptId` identifies one attempt. A retry uses a new ID.
- `solved` is derived from the replay. A client flag that disagrees with the replay is
  `422`.
- A failed attempt may store the correct solver prefix (possibly empty). It is still rated
  with `S = 0` and increments `attempts`.
- A request containing `hintsUsed` is rejected with `422`; hints are server-tracked.
- Duplicate `clientAttemptId` returns `200` with the original result and `duplicate: true`.
  It never applies a second rating change.
- Invalid move sequence: `422`.
- Puzzle not found: `404`.
- Rate limit: `60/min/user`.

---

## 6. Accounts and progress (milestone 7)

### `GET /api/v1/me`

Auth required.

```json
{
  "id": "user_...",
  "name": "Ada",
  "email": "ada@example.com",
  "emailVerified": true,
  "skillLevel": "intermediate",
  "createdAt": "2026-12-06T12:00:00.000Z"
}
```

### `PATCH /api/v1/me`

Request: `{ "name": "Ada", "skillLevel": "advanced" }`. Both optional. Returns the updated
profile. Name 1–80 characters; skill level in the allowed set (`beginner`, `intermediate`,
`advanced`). All levels are welcome; v0.1 lessons target beginner-to-club players and do not
include an expert/master curriculum.

### `GET /api/v1/me/settings`

Returns `user_settings`. If no row exists, returns defaults with `"defaults": true`.

### `PATCH /api/v1/me/settings`

Partial update of the settings fields. Unknown fields are rejected. Returns the full
settings row. Board customisation is limited to the five shipped presets and three piece
sets; arbitrary colours and saved custom themes are not valid fields in v0.1.

### `GET /api/v1/me/stats`

```json
{
  "puzzleRating": 1513,
  "puzzlesAttempted": 42,
  "puzzlesSolved": 30,
  "currentStreak": 4,
  "longestStreak": 9,
  "lessonsCompleted": 7,
  "pathsStarted": 2,
  "savedPositions": 5,
  "savedAnalyses": 3
}
```

### `GET /api/v1/me/puzzle-attempts`

Cursor pagination. Query: `limit`, `cursor`, optional `puzzleId`, `solved`.

```json
{
  "data": [
    {
      "id": "9b2e...",
      "puzzleId": "00008",
      "solved": true,
      "hintsUsed": 1,
      "durationMs": 42000,
      "ratingBefore": 1500,
      "ratingAfter": 1513,
      "createdAt": "2026-12-06T14:30:00.000Z"
    }
  ],
  "nextCursor": null
}
```

### `GET /api/v1/me/lesson-progress`

Returns all lesson progress rows, ordered by `updatedAt` desc. Small enough to return
without pagination for v0.1 (maximum content is 30 lessons).

### `PUT /api/v1/me/lesson-progress/{lessonId}`

Idempotent upsert.

```json
{
  "pathId": "foundations",
  "stars": 2,
  "attempts": 3,
  "hintsUsed": 1,
  "completedAt": "2026-12-06T14:30:00.000Z"
}
```

- `stars` 0–3; `attempts`/`hintsUsed` non-negative.
- The server keeps the maximum stars and attempts, and the earliest completion time.
- The lesson ID must exist in the bundled content manifest; otherwise `422`.

### `GET /api/v1/me/path-progress`

Returns path progress rows.

### `PUT /api/v1/me/path-progress/{pathId}`

```json
{
  "currentLessonId": "foundations-04",
  "completedLessons": 4
}
```

The server validates the path and lesson IDs against the content manifest.

### `POST /api/v1/me/claim-local`

Auth required. `Idempotency-Key` required. One-time import of local data.

Request (bounded):

```json
{
  "localVersion": 1,
  "settings": { "theme": "dark", "boardTheme": "ivory-forest" },
  "positions": [
    { "id": "...", "name": "Knight outpost", "fen": "...", "description": null, "tags": [], "createdAt": "...", "updatedAt": "..." }
  ],
  "analyses": [
    { "id": "...", "title": "Club game", "pgn": "...", "initialFen": null, "engineVersion": "19.0.2", "depth": 14, "multipv": 3, "summary": {}, "moves": [], "createdAt": "...", "updatedAt": "..." }
  ],
  "lessonProgress": [
    { "lessonId": "foundations-01", "pathId": "foundations", "stars": 3, "attempts": 1, "hintsUsed": 0, "completedAt": "..." }
  ],
  "puzzleAttempts": [
    { "clientAttemptId": "...", "puzzleId": "00008", "movesPlayed": ["..."], "solved": true, "hintsUsed": 0, "durationMs": 30000, "createdAt": "..." }
  ]
}
```

`puzzleAttempts[].movesPlayed` contains solver moves only, as in the attempt endpoint; the
server applies the puzzle's setup move before replaying it. `puzzleAttempts[].hintsUsed` is
the guest-claim exception: it is validated 0–3 and recorded as `source="claim"` hint events
before the rating replay. Authenticated attempts never accept it from the attempt request.

Response:

```json
{
  "positions": { "accepted": 5, "duplicates": 1, "rejected": 0 },
  "analyses": { "accepted": 3, "duplicates": 0, "rejected": 0 },
  "lessonProgress": { "accepted": 7, "updated": 2 },
  "puzzleAttempts": { "accepted": 40, "duplicates": 2, "rejected": 1 },
  "puzzleRating": 1513,
  "rejected": [
    { "kind": "puzzleAttempt", "clientAttemptId": "...", "reason": "Illegal move sequence" }
  ]
}
```

Rules:

- The server validates every chess payload and recomputes the puzzle rating.
- Limits are enforced before processing; exceeding them returns `413`.
- The operation is idempotent by `Idempotency-Key` and by client IDs. The key, a request-body
  hash, the stored response, and expiry are persisted in `idempotency_keys`; a same-body
  repeat returns the stored response, and a different-body repeat returns `409`.
- The local copy is not deleted by the server; the client deletes it only after user
  confirmation.

### `GET /api/v1/me/export`

Auth required. Returns a JSON attachment with `Content-Disposition`.

```json
{
  "exportedAt": "2026-12-06T14:30:00.000Z",
  "schemaVersion": 1,
  "profile": {},
  "settings": {},
  "lessonProgress": [],
  "pathProgress": [],
  "puzzleAttempts": [],
  "puzzleStats": {},
  "positions": [],
  "analyses": [],
  "legalAcceptances": []
}
```

No pagination; the export is bounded by the user's data. If it exceeds 20 MB, return `413`
and a documented support path (v0.1 does not have a background export job).

### `DELETE /api/v1/me`

Auth required. Request:

```json
{
  "password": "...",
  "confirmation": "delete my account"
}
```

- Verifies the password.
- Deletes the `"user"` row and cascades.
- Returns `204`.
- The client clears local caches after success.
- Rate limited to 3/day/user.

### `GET /api/v1/positions`

Auth required. Cursor pagination, `limit`, `cursor`, optional `q` (name substring).

### `PUT /api/v1/positions/{id}`

Auth required. Client-generated UUID in the path. Creates or replaces the position.

```json
{
  "name": "Knight outpost",
  "fen": "r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 4 4",
  "description": "A quiet d5 outpost.",
  "tags": ["outpost", "middlegame"]
}
```

- The server validates the FEN and ownership.
- A duplicate ID owned by another user returns `409`.
- Returns `200` with the saved row.

### `GET /api/v1/positions/{id}`

Auth required. `404` if not owned.

### `DELETE /api/v1/positions/{id}`

Auth required. `204`; `404` if not owned.

### `GET /api/v1/analyses`

Auth required. Cursor pagination.

### `PUT /api/v1/analyses/{id}`

Auth required. Client-generated UUID. Stores a review snapshot.

```json
{
  "title": "Club game",
  "pgn": "[Event \"...\"]\n1. e4 e5 ...",
  "initialFen": null,
  "engineVersion": "19.0.2",
  "reportVersion": 1,
  "depth": 14,
  "multipv": 3,
  "summary": { "winChanceRetention": 82, "counts": { "blunder": 1 },
               "tagCounts": { "sacrifice": 2 } },
  "moves": [
    {
      "ply": 1,
      "san": "e4",
      "grade": "book",
      "tags": ["opening"],
      "evalBefore": {},
      "evalAfter": {},
      "best": {},
      "facts": [],
      "headline": "",
      "body": "",
      "confidence": {}
    }
  ]
}
```

- `grade` and `tags` are separate fields. A move can be `"grade": "best"` with
  `"tags": ["sacrifice", "critical"]`; the tag does not change the grade. `sacrifice` is
  descriptive (SEE < −1.0), not proof of soundness or compensation.
- A move is `book` only when the pre-move EPD is in the baseline graph and the played move
  is a known outgoing continuation. A legal move that leaves the graph is not `book` and
  has no `opening` tag.
- The summary uses `winChanceRetention`, not `accuracy`; it is not expected score and not
  Lichess Accuracy.

- The server validates PGN, report version, move count, and fact evidence shape.
- It does not re-run the engine; the report is a client-produced snapshot. Facts are
  validated by the client before upload and by the server's schema/replay checks.
- Size limit 2 MB; 600 moves maximum.
- `409` on ID collision with another user.

### `GET /api/v1/analyses/{id}` and `DELETE /api/v1/analyses/{id}`

Standard owned-resource behaviour.

---

## 7. Auth endpoints (Better Auth)

Mounted at `/api/auth/*`. The app does not reimplement these. Expected flows:

| Flow | Typical Better Auth path |
|---|---|
| Sign up with email/password | `/api/auth/sign-up/email` |
| Sign in with email/password | `/api/auth/sign-in/email` |
| Sign out | `/api/auth/sign-out` |
| Current session | `/api/auth/get-session` |
| Verify email | `/api/auth/verify-email` |
| Request password reset | `/api/auth/forget-password` |
| Reset password | `/api/auth/reset-password` |
| List/revoke sessions | Better Auth session management |

The exact paths and payloads are defined by the pinned Better Auth version and its
documentation. The Better Auth base schema is generated by its CLI against that pinned
version; custom `user` fields are declared through Better Auth's supported
`additionalFields` mechanism, then the Drizzle migration is generated and reviewed. Do not
hand-write or hand-edit Better Auth tables. The app wraps the routes with consistent error
pages and rate limits. Auth responses are `no-store`.

Security:

- Generic errors for unknown email or wrong password.
- Email verification and reset tokens are single-use and expiring.
- Passwords are hashed by Better Auth's built-in password hasher; never hand-rolled.
- Session cookies are rotated on privilege changes.
- No OAuth in v0.1.

---

## 8. OpenAPI

- Request/response schemas live in `packages/contracts` as zod schemas.
- `scripts/generate-openapi.ts` produces `openapi.json` from the route schemas.
- The generated file is committed and checked in CI for drift.
- Every endpoint has a summary, auth requirement, parameters, request body, responses,
  and at least one example.
- The OpenAPI document is public; it contains no secrets.
- Breaking changes require a new version path and an ADR.

---

## 9. Error catalogue

| Code | Type suffix | When |
|---|---|---|
| `validation` | `/errors/validation` | Invalid FEN, PGN, move, theme, cursor |
| `unauthorized` | `/errors/unauthorized` | Missing/expired session |
| `forbidden` | `/errors/forbidden` | Authenticated but not owner |
| `not_found` | `/errors/not-found` | Missing resource or not owned |
| `conflict` | `/errors/conflict` | Duplicate ID owned by another user |
| `payload_too_large` | `/errors/payload-too-large` | Body or claim limit exceeded |
| `rate_limited` | `/errors/rate-limited` | Limit exceeded |
| `dependency_unavailable` | `/errors/dependency-unavailable` | Required database dependency unavailable |
| `internal` | `/errors/internal` | Unexpected error |

`detail` is user-readable and never includes stack traces, SQL, file paths, or secrets.
`instance` is the request path without query secrets.

---

## 10. Examples

### 10.1 Rate-limited response

```http
HTTP/1.1 429 Too Many Requests
Content-Type: application/problem+json
Retry-After: 30

{
  "type": "https://gambition.invalid/errors/rate-limited",
  "title": "Too many requests",
  "status": 429,
  "detail": "Try again in 30 seconds.",
  "instance": "/api/v1/puzzles/next"
}
```

### 10.2 Invalid position

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "type": "https://gambition.invalid/errors/validation",
  "title": "Invalid position",
  "status": 422,
  "detail": "The side not to move is in check.",
  "instance": "/api/v1/positions/8f1c...",
  "errors": [{ "path": "fen", "message": "Black is in check but it is White to move." }]
}
```

### 10.3 Claim duplicate

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "positions": { "accepted": 0, "duplicates": 5, "rejected": 0 },
  "analyses": { "accepted": 0, "duplicates": 3, "rejected": 0 },
  "lessonProgress": { "accepted": 0, "updated": 7 },
  "puzzleAttempts": { "accepted": 0, "duplicates": 40, "rejected": 0 },
  "puzzleRating": 1513,
  "rejected": []
}
```

---

## 11. Security checklist for routes

- [ ] Auth requirement declared and enforced.
- [ ] Zod validation for path, query, and body.
- [ ] Ownership check for every user-owned resource.
- [ ] Size limits before parsing expensive chess data.
- [ ] No user-supplied URL fetch.
- [ ] No live opening-explorer or other external data call in v0.1.
- [ ] No secrets or PII in logs.
- [ ] Rate limit applied.
- [ ] Error mapping does not leak internals.
- [ ] Cache headers correct.
- [ ] OpenAPI updated.
- [ ] Integration test covers success, validation failure, auth failure, and ownership
      failure.
