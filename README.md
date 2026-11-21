# ShrikDB

**An event-sourced database built around an append-only write-ahead log (WAL).**

ShrikDB treats an immutable, hash-chained event log as the single source of truth. Documents, streams, caches and indexes are *projections*: disposable views that can be deleted and rebuilt at any time by replaying the log.

> **Status:** experimental / learning project. The Go core engine and the TypeScript performance layers are implemented and tested individually. See [Project status](#project-status) for what is and is not included in this repository.

---

## Table of contents

- [Key ideas](#key-ideas)
- [Architecture](#architecture)
- [Repository layout](#repository-layout)
- [Getting started](#getting-started)
- [HTTP API (core engine)](#http-api-core-engine)
- [Event model](#event-model)
- [Write-ahead log](#write-ahead-log)
- [Truth Bridge (Phase 6)](#truth-bridge-phase-6)
- [Console UI](#console-ui)
- [Configuration](#configuration)
- [Testing and verification](#testing-and-verification)
- [Project status](#project-status)
- [Security notes](#security-notes)

---

## Key ideas

| Principle | What it means |
|---|---|
| **Single source of truth** | Every write is an event appended to the WAL. Nothing else is authoritative. |
| **Immutability** | Events are never modified or deleted once written. |
| **Server-assigned ordering** | Sequence numbers (monotonic, gap-free per project) and timestamps are assigned by the server, never by clients. |
| **Tamper evidence** | Each event carries a canonical-JSON SHA-256 payload hash and a `previous_hash` link to the preceding event. |
| **Rebuildable state** | Projections (documents, streams, cache, indexes) are derived by replay and can be discarded safely. |
| **Tenant isolation** | Each project has its own log, its own credentials, and validated identifiers. |
| **Crash safety** | Partial writes are detected and truncated on recovery; sequence gaps and reversals are rejected. |

## Architecture

```
                 +--------------------------+
                 |   Console UI (React)     |
                 +------------+-------------+
                              | HTTP
                 +------------v-------------+
                 |  ShrikDB core (Go)       |
                 |  api / auth / server     |
                 |  projection / query      |
                 |  docstore / replay       |
                 +------------+-------------+
                              | append / read
                 +------------v-------------+
                 |  WAL  (events.wal)       |   <- source of truth
                 +--------------------------+

   Velocity Engine --> Truth Bridge (Phase 6) --> WAL
   (fast, in-memory)   irreversibility gate, idempotency,
                       safe buffer, batch forwarder
```

## Repository layout

| Path | Language | Description |
|---|---|---|
| `shrikdb/` | Go 1.21 | **Core engine** (Phase 1A/1B): WAL, event model, auth, projections, replay, document store, query, HTTP server. Unit, property-based and integration tests. |
| `shrikdb-phase5/` | TypeScript | WAL engine with snapshots, metrics exporter, verification engine, benchmark runner and CLI. |
| `shrikdb-phase5-performance/` | TypeScript | High-throughput WAL (buffering, segments), indexing, partitioned concurrency, projections and a query engine. |
| `phase6/` | TypeScript | **Truth Bridge**: moves irreversible events from an in-memory engine to the WAL with exactly-once semantics. |
| `App.tsx`, `pages/`, `components/`, `store.ts`, `api-client.ts` | TypeScript / React | Developer console: Dashboard, Documents, Streams, Cache, Storage, Audit, Alerts, Settings, SDK docs. |
| `*.cjs`, `frontend-integration.test.ts` | JavaScript | Integration and verification scripts. |

## Getting started

### Prerequisites

- [Go](https://go.dev/dl/) 1.21+ (core engine)
- [Node.js](https://nodejs.org/) 18+ (console and TypeScript phases)

### Run the core engine

```bash
cd shrikdb
go build -o shrikdb ./cmd/shrikdb
./shrikdb            # starts the server
./shrikdb --demo     # runs the built-in demo
```

### Run the console UI

```bash
npm install
npm run dev
```

The UI talks to the backend at `http://localhost:8081` by default (set in `api-client.ts`).

### Run the TypeScript phases

```bash
cd phase6 && npm install && npm run verify
cd ../shrikdb-phase5 && npm install && npm run cli -- wal verify
cd ../shrikdb-phase5-performance && npm install && npm run quick-test
```

## HTTP API (core engine)

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/projects` | Create a project and receive client credentials |
| `POST` | `/api/events` | Append an event |
| `GET`/`POST` | `/api/events/read` | Read events for a project |
| `POST` | `/api/replay` | Replay the log to rebuild projections |
| `GET` | `/health` | Liveness |
| `GET` | `/ready` | Readiness |
| `GET` | `/metrics` | Metrics |

Authenticated requests send `X-Client-ID` and `X-Client-Key` headers. Keys are stored only as hashes.

## Event model

```json
{
  "event_id": "188334b1eee60a0847693762",
  "project_id": "demo-project",
  "event_type": "user.created",
  "payload": { "user_id": "u1", "email": "alice@example.com" },
  "payload_hash": "77dc7a8b...",
  "sequence_number": 1,
  "timestamp": "2025-12-21T10:36:57.68Z",
  "previous_hash": "5f52e575..."
}
```

- `event_id`, `sequence_number` and `timestamp` are server-assigned.
- Payloads must be valid JSON, up to 1 MB.
- `project_id` and `event_type` are validated against strict character sets.

## Write-ahead log

- Sequential, append-only writes; one JSON line per event (human-readable, easy to debug).
- Configurable sync mode: `always` (fsync every write), `batch` (N writes or T duration), `none`.
- Optional file rotation by size.
- Recovery truncates partial trailing writes and verifies sequence continuity.

## Truth Bridge (Phase 6)

Connects a fast in-memory "Velocity Engine" to the WAL while guaranteeing that only irreversible events become truth.

1. **Irreversibility gate**: only events marked irreversible may cross.
2. **Idempotency registry**: exactly-once delivery, even across crashes.
3. **Safe buffer**: crash-safe buffering with recovery and re-delivery.
4. **Batch forwarder**: batching, retry with backoff, backpressure control.

## Console UI

React 19 + Vite + Zustand + Tailwind-style utilities. All state is loaded from and written through the backend event log via `api-client.ts`.

Pages: Dashboard, Documents, Streams, Cache, Storage, Audit, Alerts, Settings, SDK Docs.

## Configuration

The Go engine reads configuration from environment variables or an optional config file (`--config`).

| Variable | Purpose |
|---|---|
| `SHRIKDB_PORT` | Server port |
| `SHRIKDB_DATA_DIR` | Data directory for WAL files and credentials |
| `SHRIKDB_LOG_LEVEL` | Log level |
| `SHRIKDB_RATE_LIMIT` | Request rate limit |
| `WAL_SYNC_MODE` | `always`, `batch` or `none` |

Create your own `.env` locally. **Never commit credentials.**

## Testing and verification

```bash
cd shrikdb && go test ./...        # unit, property-based and integration tests
cd phase6 && npm run verify        # Truth Bridge verification
```

## Project status

Included: Go core engine, Phase 5 / 5-performance / 6 TypeScript layers, and the console UI.

Not included in this repository: the Phase 2AB streams/multitenancy backend and the unified API gateway the console was originally developed against. As a result the full stack cannot be started from this repository alone. Some console pages (for example Storage and Alerts) still contain placeholder behaviour.

## Security notes

- Runtime data (`data/`, `*.wal`), credentials, `.env*` files and compiled binaries are excluded via `.gitignore`.
- Rotate any credentials that were ever generated during development before deploying anywhere real.
- Do not expose API keys through client-side build configuration.

---

Built by [THE-SHRIKS](https://github.com/THE-SHRIKS).
