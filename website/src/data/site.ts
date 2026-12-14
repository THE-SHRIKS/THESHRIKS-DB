export const SITE_NAME = "THE SHRIKS DB";
export const REPO = "https://github.com/THE-SHRIKS/THESHRIKS-DB";
export const REPO_BLOB = REPO + "/blob/main/";
export const REPO_TREE = REPO + "/tree/main/";
export const STATUS_DATE = "2026-12-14";
export const NAV = [{href:"/engine/",label:"Engine"},{href:"/security/",label:"Integrity"},{href:"/architecture/",label:"Architecture"},{href:"/docs/",label:"Docs"}];
export const STEPS = [
 {n:"01",title:"Submit an event",text:"Send JSON through the authenticated HTTP API. The event describes a change rather than overwriting a record.",alt:"Pixel packets entering the engine"},
 {n:"02",title:"Assign its position",text:"The server validates identifiers and payloads, then assigns a timestamp and per-project sequence number.",alt:"Pixel numbered blocks sorting into a queue"},
 {n:"03",title:"Hash and chain",text:"Canonical payload hashes and previous-event links allow integrity checks.",alt:"Pixel event blocks connected in a chain"},
 {n:"04",title:"Append to the WAL",text:"Write a JSON line to the project's append-only log. Select a sync mode to trade durability against throughput.",alt:"Pixel records stacking into a log"},
 {n:"05",title:"Derive state",text:"Projections turn events into documents and queryable views. The log remains authoritative.",alt:"Pixel log branching into derived views"},
 {n:"06",title:"Replay and rebuild",text:"Replay the log to recreate projections; recovery handles incomplete trailing writes.",alt:"Pixel records replaying into reconstructed state"}
] as const;
export const SECURITY = [
 {label:"Event hashes",claim:"Canonical JSON payloads have SHA-256 hashes; the chain links event ID, payload hash and sequence number.",path:"shrikdb/pkg/event/event.go",kind:"blob"},
 {label:"Ordering",claim:"The WAL assigns sequence numbers per project and checks continuity during recovery.",path:"shrikdb/pkg/wal/wal.go",kind:"blob"},
 {label:"Credentials",claim:"Project credentials are checked by the authentication package; keys are stored as hashes.",path:"shrikdb/pkg/auth/auth.go",kind:"blob"},
 {label:"Replay",claim:"Replay supports regeneration of derived state from the log.",path:"shrikdb/pkg/replay/replay.go",kind:"blob"},
 {label:"Truth Bridge",claim:"The experimental bridge includes an irreversibility gate, registry and crash-safe buffer.",path:"phase6/bridge",kind:"tree"},
 {label:"Tests",claim:"The repository contains unit, property-based and integration test sources.",path:"shrikdb/pkg/integration",kind:"tree"}
] as const;
export function sourceHref(path:string,kind:"blob"|"tree"="blob"){return(kind==="tree"?REPO_TREE:REPO_BLOB)+path;}
