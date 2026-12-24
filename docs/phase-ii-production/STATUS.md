# Phase II — Release 1 local implementation

24 December 2026 · Owner reopened character modeling for Yun and Miles. Character V1 (BLOCK-03 with WALK-01) is frozen; way back and evidence in `CHARACTERS.md`. V2 direction awaits the owner. The live site on Vercel and Supabase still serves V1. Two-device shared walk on the live site is NOT VERIFIED.

23 December 2026 · Local API now uses the free Supabase project through the session pooler. Direct database host is IPv6-only on this network. Existing synthetic Chat and Memories rows were copied. Tests remain on isolated PGlite. Media files stay on local disk.

23 December 2026 · Partner walk smoothing: pose reports every 50 ms, immediate peer handoff, and 80 ms interpolation. Pair browser still shows both characters. Owner visual smoothness recheck pending.

23 December 2026 · Owner said the walk and invite feel right. MAP-01 is now a simple bird’s-eye with live points. Visual recheck PASS after castle and name-label corrections.

23 December 2026 · Owner accepted II-C local direction and deferred notifications. Owner accepted current BLOCK-03 models and WALK-01 for walking together. Invite testing needs two separate browser profiles on this computer.

23 December 2026 · Stages 7–11 local candidate. Owner forbade remodeling characters or existing models and required the existing walk. Meeting anchors are data only. Shared World uses invite/consent, exclusive control and WALK-01. Map, museum frames, pair-only diaries, sealed letters and capsules are local synthetic features. npm test 4/4, build, walk-preview and --pair passed. Independent visual PASS; technical FAIL then recheck PASS after takeover and account-switch fixes. Gate II-D/II-E remain unapproved. Indoor server collision, physical devices and real privacy remain NOT VERIFIED.

23 December 2026 · WALK-01 supersedes the integration hold for a local solo prototype only. Owner deferred refinements. `/play` builds a separate in-memory client from source, leaving the verified archive untouched. Authenticated BLOCK-03 transfer, procedural stride, follow camera outdoors; first person on residence route. Build, npm tests and Chrome `tests/walk-preview.mjs` (Miles and `--yun`) passed village, garden, keyboard, emulated pad and exit. Independent visual/technical checks PASS for prototype. Private captures `.local-data/{arrival,world-stride,yun-world-stride,garden,garden-phone}.png`. Camera clearance, foot planting, physical devices and multiplayer NOT VERIFIED.

23 December 2026 · Phase 6 restarted in isolation. Owner approved POSE-01 expressions and POSE-02 reach. POSE-03 eyelid, hand and seated fitting passed static rechecks. See [character evidence](CHARACTERS.md). BLOCK-03 remains live in Us.

Baseline `a85cdc005f62467751e35da27d76a06338bf69a7` (Moonpine Stage 11 RC). Development branch `phase-ii/r1-local-20261222` in a separate worktree. Original checkout, original brief, castle assets, historic evidence and original six gates are untouched. The original directory's 24 untracked Gate A documents and ZIP remain owner work; do not stage them.

Mandate: local Phases 1–5 returned at Gate II-C for owner review. On 23 December 2026 the owner approved the current character look and the refined Blender blockout. Later the same day the owner asked to restore that Gate II-B blockout after a detail pass. The Us preview loads the approved block GLBs. Rigging, likeness sign-off and Gate II-D world integration remain closed. Physical Xiaomi/iPhone push, mainland access, account recovery with real users, full PostgreSQL and final privacy decisions remain NOT VERIFIED and block real release. No real accounts, media or external delivery. Phases 7–14 remain separately gated.

Current checkpoint: character look approved at **II-B**; local Release 1 remains an **II-C submission, not approval**. Web shell, Fastify/PGlite, synthetic two-account sessions, ordered Chat, limited media, Memories, offline ZIP export and independent static World entry exist under `phase-ii/`. See `TEST_MATRIX.md` and `GATE_C_REVIEW.md`. Original files remain unchanged. Full PostgreSQL, real-device and WAN certification and final trust decisions remain blocked. Runtime data stays ignored under `phase-ii/.local-data/`. Only synthetic screenshot evidence may be committed. Never expose runtime records, credentials or session cookies.

Runbook: `cd phase-ii && npm ci && npm run dev`, loopback only; see `phase-ii/README.md` for explicit environment and export/restore controls. Do not run original historical capture scripts. Rollback this local branch by returning to the original checkout at `a85cdc0` without resetting it. Schema changes require explicit migration validation and independent recovery drill.
