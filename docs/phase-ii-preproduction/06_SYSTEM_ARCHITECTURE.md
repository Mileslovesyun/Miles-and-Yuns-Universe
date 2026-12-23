# 06 · A private application with a world inside it

Proposed change to the historic static-only brief, not permission to change the RC. One deployable application, one database, one private object store. Module boundaries, not network services.

```mermaid
flowchart LR
  U[Two people / multiple devices] --> S[Responsive shell]
  S -->|only on entry| W[Three.js World adapter]
  S -->|HTTPS commands and replay| N[Nginx same origin]
  W -->|WSS inputs| N
  S -->|WSS hints and presence| N
  N --> A[Fastify and Socket.IO]
  A --> P[(PostgreSQL)]
  A --> M[Authorized media gateway]
  M --> O[(Private COS)]
  P --> J[Leased jobs and outbox]
  J --> T[Isolated media processor]
  T --> O
  J --> D[Opt-in alert transport]
  P --> B[Encrypted independent recovery set]
  O --> B
```

## Client contract

Keep Vite + TypeScript and direct Three.js. Proposed React **only for new shell** if approved: route boundaries, accessible reusable composer, editor, lists and error states justify a new dependency for complex state. Compare a plain DOM prototype for R0; if shell misses budget or team prefers, use typed DOM modules. No React Three Fiber rewrite. Never put per-frame transforms in UI state. A small typed client shares session, locale, account replay cursor, durable command reconciliation and one `/sync` socket per active tab plus a separate `/world` transport only during a visit. Use HTTP for resync even when live events fail. Browser history, deep links and desktop/mobile views resolve to the same resources.

Entry boundary: new shell contains no static import of main, scene, Three, worker, GLB or world CSS. CI assert resource entries and dependency graph on cold Chat, including service worker. Home poster opt-in by viewport, no private content before auth. Extract an approved `mount / resume / suspend / dispose` boundary from current self-starting entry on a branch, compare static reference unchanged. Keep one scene, camera and listener set. Stop guide and input on blur. On leaving World release control and pair, checkpoint validated safe spawn, cancel animation frame and worker tasks, audio and timers; keep inert scene briefly on proven desktop budget only (trial 45 s). Mobile or memory pressure → dispose immediately. Restore same room and safe heading using nav revision, revalidate doors and snapshot before accepting input. No exact pose inside furniture or crossing thresholds. Unmount on logout/context loss, dispose shared resources by ownership, release photo textures immediately. Re-enter from map if recovery fails.

Service worker caches only versioned non-sensitive static shell, never API, sockets, media, exports, identities, push payloads or personalized HTML. Avoid speculative world precache. Use immutable hashes and build-specific world asset prefix (legacy absolute paths need explicit adapter); install coherent manifest, activate on safe user boundary after drafts flush; retain last compatible shell during rollback, expire old generations. Offline pending commands stay in memory with visible warning. No guaranteed background sync. Never overwrite a newer draft after reconnect.

## Server choice and failure boundaries

One supported Node LTS/TS process with Fastify schema validation and Socket.IO; share data shapes, not trust. NestJS useful for larger teams, unnecessary lifecycle/decorator layer here. Express viable, more separate policy wiring. PostgreSQL for transactions, row policies, partial uniqueness, backup/replay; SQLite attractive locally but would change permission and concurrent worker tests. No Redis until measured multiple writer need. Single authoritative world loop; DB-backed job leases. Separate restricted media subprocess with no network, staged files only, concurrency one with CPU/memory caps. Never transcode on socket loop. On small VM postpone video jobs under load, preserve queued originals securely. Nginx terminates TLS, limits bodies, proxies upgrade/timeouts and streams bounded ranges. PostgreSQL loopback only. Prefer OS services with pinned release directories, least privileges and health checks; Docker Compose only if reproducibility wins and volumes/restore tested. Neither Kubernetes nor a managed chat SDK needed.

Domains: identity owns sessions and revocation; conversation owns sequence/receipts; archive owns references and derivatives; journals own audience/version; scheduler owns release transitions; World owns movement and object validation; notices consume committed events. [Contracts](07_DATABASE_AND_API_DESIGN.md), [privacy](08_SECURITY_AND_PRIVACY.md), [authority](13_MULTIPLAYER_ARCHITECTURE.md). No cross-module shortcut from a room to a private blob.

DB down → reject writes without false ack and freeze controlling state. COS down → keep text online, retry or show placeholder. Push down → expire alerts, recover feed. Socket down → HTTP delta/backoff, stop movement. Disk pressure → reject new uploads first, alert before WAL fills. Worker restart → resume leased idempotent jobs. Monitor queue age, event loop delay, auth failures, backup lag, disk, certificate age and error counts without content. Single VM outage is accepted only with tested recovery; no claim of HA.

## Binding decisions across drafts

- The original preservation requirement governs: use the restricted original vault in [15](15_MEMORIES_AND_ROMANTIC_FEATURES.md), not lossy archival. Private-to-shared means a deliberate independent publication, not toggling the private record.
- Where regulated logs apply, the legal retention decision in [04](04_CHINA_INFRASTRUCTURE_RESEARCH.md) supersedes the proposed 30-day application diagnostic policy. Separate them, minimize both, block launch pending determination.
- Passkeys preferred; if phone or spare-key access fails, return to Gate A for a maintained Argon2id password + second-factor and recovery design, not an automatic downgrade. No cloud identity requirement.
