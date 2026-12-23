# 01 · Existing project audit

21 December 2026 · Planning only · Local clone, before Phase II edits

**Baseline: preserve the Stage 11 release candidate.** Its application is the Stage 10 presentation snapshot. The checked-in static package matches its manifest and all current public assets. The six original world gates are closed; this does not certify physical devices, constitute final residence acceptance or authorize Phase II production.

Scope: read-only Git, source, records, tool availability and in-memory integrity checks. No fetch, remote verification, dependency installation, build, application execution, visual inspection, export or device testing. **Verified here** means local metadata or byte comparisons; **recorded** means historical evidence; missing proof is **NOT VERIFIED**. Paths below are repository-relative unless linked.

## 1. Git identity and recoverability

Initial `git status -sb` was clean on `main` tracking `origin/main`. `git show-ref` found only `refs/heads/main`, `refs/remotes/origin/main`, `refs/remotes/origin/HEAD` and `refs/tags/moonpine-11-rc1`, all at `a85cdc005f62467751e35da27d76a06338bf69a7`. `origin` is configured. Remote-tracking refs are local observations, not confirmation of current server state or release attachments. Non-shallow history: 16 commits, no merges, 1,424 tracked files including 1,104 evidence files (885 under `evidence/interior`).

Chronology from `git log --all`, oldest first:

- `0ab427a7e4773bf697d5fe24ab955ab905a610cd` — restored Gate F baseline, 334 files; history here starts at restoration, not initial production.
- `60e3997` — measured audit inputs; `b19430f` — survey, circulation and sightlines; `574c7a4` — greybox and walking graph; `ebaec04` — visitor and touch; `92f42b1` — daylight.
- `3e9995b` — architecture; `901feda` — finishes and balcony; `2a56b0d` — lighting; `5f12d18` — furnished residence; `a5599ce` — Stage 09 work plus 08b furnishing refinement.
- `4065ff77576f2191ef1f519897827b70b05c2834` — owner-approved 09B software checkpoint, not hardware approval.
- `6e96731d8756a38a225ca9da6804f6fa264d17f3` — Stage 10 presentation and **delivered application**.
- `a83156a` — Stage 11 handover and regression records; `2e8a07f` — package/checksum documentation; `a85cdc0` — ZIP inclusion and current RC tag.

`git diff --name-status 6e96731 HEAD` shows just six documentation files and six Stage 11 evidence files. Both `src` trees resolve to `fb6a25bf92e59188d4729ab2f2d1ac1487c78ebe`; the full RC tree is `b8b60eeed93d203eb1f40639c5bee2b26c1df9fd`. Comparing `0ab427a` to HEAD under `art` and `public` shows only additions: 30 interior maps and `public/assets/residence/patterns.jpg`. This protects source asset bytes, not the appearance of changed runtime code.

The [recovery plan](../interior/GIT_RECOVERY_PLAN.md) describes a different checkout, no remote, `interior/development`, `gate-f-exterior-approved`, local bundles and overlays. Neither that branch nor the baseline tag, `interior-stage-NN-pass` tags or `moonpine-interior-complete` exist in this clone. The Gate F source ZIP digest `81e11a29cd21620757db015acc9bcc2eef9194d175fc5cbb3d6bbf9615eb05d4` is recorded only; the original archive and external recovery paths are **NOT VERIFIED**. Use the full commit IDs above in a separate future recovery checkout. Do not fabricate missing tags or apply historical overlays to the RC.

## 2. Static package and hash verification

Verified the local [ZIP and records](../../evidence/interior/11/) without extracting or executing them:

- `Moonpine-11.zip`: 10,003,720 bytes. SHA-256 `0282015d5adb92b2771bf587cfbc5bf9c6f9a898debac8565702aaac9bc0e549` matches `Moonpine-11.zip.sha256`.
- Opened with .NET ZipFile, stripped leading `./`, checked for duplicate names, rooted paths, colons, backslashes and parent traversal. 60 entries, six directories, 54 files totaling 13,897,819 uncompressed bytes. Streamed SHA-256 per file and compared the complete path/hash list against `git show HEAD:evidence/interior/11/dist.sha256`: **54/54 match**, no extras or omissions.
- Separately hashed every tracked `public/` file against its packaged path: **46/46 match**. Remaining eight: root `index.html`, one CSS and six JS files including the relief worker. These generated outputs match the manifest; a fresh source-to-build comparison is **NOT VERIFIED** here.
- SHA-256 of Git blob contents: `dist.sha256` = `088a88b62940239d2ded1c11e365315edce4b41e50b135250c68564ee70b4fe3`; `package-lock.json` = `88001b690a74157e45f0ac17f5f313d5855e143363080c4a75ba21a5b2647d1e`. Both are LF in Git and CRLF locally. Compare canonical bytes, not converted working-tree text.
- Rehashed Git blobs named by `evidence/reports/E/village.sha256` (7/7), `evidence/interior/06/exterior.sha256` (6/6), `floors.sha256` (4/4) and `final/assets.sha256` (30/30). All match; the floor set overlaps the final library.

These checks establish internal consistency, not independent release authenticity. [Delivery](../interior/DELIVERY.md) records a GitHub restore, repeated build and matching package. No live hosting, external archive availability or independent rebuild is asserted here.

## 3. Governing workflows and decisions

[BRIEF §5](../BRIEF.md) defines the exact **per-significant-original-asset** sequence. Preserve it independently for the square, each principal cottage, tree, market kit, bridge, castle, towers, gatehouse, wings and future significant structures. Track each in [ASSET_REGISTER](../ASSET_REGISTER.md); a single environment-wide pass cannot replace asset records.

1. Concept and References — establish visual authority and silhouette.
2. Scene Planning and Scale — dimensions, footprint, movement and relationships.
3. Blockout — evaluate simple masses and views before detailing.
4. Primary Geometry — principal structural forms.
5. Secondary Forms — openings, projections and supporting shapes.
6. Refined Geometry and Details — trim, joinery and close-range detail.
7. UV Mapping and Asset Preparation — orientation, scale, seams and export readiness.
8. Materials and Textures — surface response, maps and in-engine review.
9. Lighting and Atmosphere — composition, depth and mood.
10. Integration and Optimization — runtime placement, loading and cost.
11. Final Polish and Quality Assurance — close and distant inspection, regression and correction.

[MASTER_PLAN](../MASTER_PLAN.md) and [APPROVALS](../APPROVALS.md): A plan/stack; B square direction and blockout; C completed square; D castle concept and blockout; E finished exterior and garden loop; F integrated world visually approved. Preserve the original brief and existing work; no other village implementation. The first supplied castle reference governs conflicting angles per [CASTLE](../CASTLE.md). Human gates remain distinct from reviewer passes.

**Interactive work:** BRIEF §§8 and 14H specify desktop-first navigation, camera controls, exploration, collision, interaction and environmental effects. No separate universal numbered interactive-feature workflow was found. [INTEGRATION](../INTEGRATION.md) and [Gate F review](../reviews/GATE_F.md) apply the original stages to the journey. The [residence roadmap](../interior/MASTER_ROADMAP.md) provides a second, project-specific sequence, not a replacement for the asset process:

01 Survey → 02 Greybox → 03 Visitor → 04 First light → 05 Architecture → 06 Materials → 07 Light refinement → 08 Residence → 09 Efficiency → 10 Presentation → 11 Delivery. Thus “Stage 8” and “Stage 11” require a named track. 08b and 09B are revisions, not additional gates.

**Review control:** AGENTS and BRIEF §§9–11 assign implementation, checks, renders, fixes and retests to the lead. Independent inspection-only visual and technical reviewers report issues and verify corrections. Critical/major findings block progress; record minor ownership and missing proof. [Interior protocol](../interior/REVIEW_PROTOCOL.md) adds architectural and performance-device reviewers (four definitions in `.codex/agents`); require scoped evidence, PASS/FAIL/NOT VERIFIED and reinspection. Required unverified results block normal progression. Escalate serious failures after two corrections; pause for new features, protected-view changes, major architectural compromise, rendering architecture changes or destructive Git work. Existing exceptions are not blanket permission.

## 4. Runtime, assets and interaction boundaries

- `index.html`, `src/main.ts` and `src/style.css` coordinate a single TypeScript/Three.js WebGL 2 application. `src/core` owns scene, daylight, refresh and profiling; `src/world` combines local GLBs with procedural village, road, castle, masonry, gardens and atmosphere. Static root HTTP(S) deployment, no backend required. The Blender file alone is not the final presentation.
- Default `/` starts in the square, castle closed. `?castle=1` opens castle review; `view`, plan, walk and garden modes share the world. `?tour=1` and `?castle=1&tour=1` guide opposite directions. `src/navigation` separates journey, terrace, walking, visitor and presentation logic. Preserve drag, keyboard, pad, pause/seek, free handoff, reset, exit, reduced motion, snow and Light/Balanced/High settings.
- Presence of `interior` dynamically enables `src/interior/walk.ts`. `/?interior` starts in the village; `/?interior&castle&walk=garden` starts **outside** near the porch, not inside. Approach and press E or tap. Preserve door cycles, lights, memory dialogs, room captions, manual clock and four presets. `profile` loads optional reporting; keep browser/GPU reports private.
- `graph`, `layout`, `greybox`, `cut`, `linings`, `reveals`, `portals`, `assembly`, `batches`, `relief.worker`, `furniture`, `contacts` and `actions` divide route, shell, moving geometry, furnishing and interaction responsibilities. Recorded: 42 stops, 41 two-way connections, 67 placements, upper Memory Room beside gallery, ground sitting bay, B17 view-only. Personal frames and envelopes remain intentionally empty; bathroom mirrors use opaque panels.
- [Facade contract](../interior/FACADE_PRESERVATION_CONTRACT.md): preserve the 103 opaque window features including ten dormers, four double-door motifs, seven balcony rail sets, original glass, planting, silhouettes, slate, snow, illumination and sightlines. Use reversible named derivatives and exact rest transforms. No fake occlusion. Telescope in adjoining 19E and tea in east wing protect through-glass views. Repeat identical evening cameras after opening and resealing, including reflected and surrounding views. A checksum cannot prove optical equivalence.

### Material provenance

`art/blender` retains kit, bakery, square and moonpine-D sources; exported GLBs and `art/scripts` support regeneration. Village maps use the Python pipeline. [MATERIALS](../MATERIALS.md) and the project-local Material Maker procedure govern exterior Stage 8 after geometry/UV approval. Specify surface and metre repeats, preserve editable `art/materials/{ashlar,granite,slate}.ptex`, preview seams, export to a fresh location, validate and resize, configure Three.js, check UVs, render representative views, independently inspect, repair and record both passes before lighting.

Historical working exporter: Material Maker 1.7 Linux, X11/Xvfb and software Vulkan. 1.8 crashed in that environment; even 1.7 launches could fail. Six raw 2048 px PNGs in `art/materials/exports` became six 512 px web maps under `public/assets/castle/maps`. Validate dimensions, nonflat data, normal sign and renormalization, not just exit status. `src/world/masonry.ts`: 4 m stone, 3 m slate, sRGB albedo, linear +Y tangent normals, 4× anisotropy, scalar roughness/metalness. Preserve approved shaders and raw exports. Prior validation, rebuild and rejection tests live under `evidence/reports/E`.

Interior Stage 06 instead uses `tools/interior/{floors,woodwork,textiles}.py` for 15 interior-only albedo/normal pairs. `src/interior/finishes.ts` isolates samplers and metre repeats. Stage 09B packed normal storage trades CPU retention for lower estimated GPU allocation. Do not attribute these maps to Material Maker or assume a runtime editor dependency.

## 5. Dependencies and environment

`moonpine-christmas` 1.0.0, ISC, ESM. `package-lock.json` v3 has 297 package keys including root. Direct locked runtime: `three` 0.187.0. Development: `@gltf-transform/cli` 4.5.1, `@types/node` 24.19.5, `@types/three` 0.187.0, `gltf-validator` 2.0.0-dev.3.10, `playwright` 1.66.0, `typescript` 7.0.2, `vite` 8.4.3, `vitest` 5.1.2. Manifest uses caret ranges; reproduce with lockfile, not an incidental upgrade. Historical install warned about deprecated `glob@10.5.0`; assess separately before any dependency change. No tracked GitHub Actions workflow found.

Local Windows 10.0.26300, PowerShell 5.1.26100.10248, Git 2.51.0.windows.1, Node 26.13.0 and npm 11.20.0. Documented baseline is **Node 24**. Neither `node_modules` nor `dist` present at inspection. `python` resolves to a Store stub; Blender and `material_maker` not found on PATH. `bash.exe` resolves but a working Unix environment is **NOT VERIFIED**. Alternate installations, Pillow, NumPy, browser binaries, WebGL 2 and GPU availability are **NOT VERIFIED**. Historical Debian `/workspace` paths, POSIX variable assignments and Bash scripts are not turnkey PowerShell commands. Optional source regeneration documents Blender 4.3.2; normal review can use the shipped assets.

## 6. Evidence, contradictions and outstanding work

**Recorded checks, not rerun:** [Stage 11 build](../../evidence/interior/11/build.log) ran `tsc --noEmit` and Vite; main chunk 742.01 kB (198.05 kB gzip), above 500 kB warning. [Test log](../../evidence/interior/11/tests.log) shows 17 files, 127 passes; kit, `art/blender/square.glb`, village central and castle moonpine-D each had zero errors/warnings (square 38 and village 40 informational messages). `npm test` does not run the full browser, hardware, screenshot or clearance program. `tests/` spans world layout, approach, castle, journey, visitor, routes, architecture, furnishings, finishes, normals, daylight, efficiency and presentation.

- `evidence/F` and `evidence/reports/F`: guided browser controls in Chromium and Firefox, seek-based journeys, emulated touch, intentional load failure and retry. Uninterrupted real-time browser round trip **NOT VERIFIED**.
- `evidence/interior/09b`: [20 unchanged closed/glazed references](../../evidence/interior/09b/difference.log), 5,072 clearance probes, ten 42-stop traversals, stable warm counts (263 geometries, 70 textures, 60 programs). Estimated texture storage 44 → 34 MiB, plus 7.5 MiB retained CPU arrays. Software-renderer startup medians 10.05 → 9.64 s with overlapping ranges. These are sampled checks, not hardware benchmarks. Monitor two faint Christmas room pixels and the Gate F bridge-side fir tip.
- `evidence/interior/10/{desktop,mobile,presentation}.log` and [reviews](../interior/REVIEWS.md): captions, four presets, custom time, narrow layouts, simultaneous emulated touch, entrance and framing corrections. Stage 11 explicitly records architectural and technical confirmation of inherited evidence, not four fresh independent device/visual passes.

**Resolve records by scope and chronology:**

1. [PROGRESS](../PROGRESS.md) says no further gates under the original roadmap. Its later delivery note and the interior ledger cover a subsequent residence project. `docs/` contains the progress, approvals and register files referenced by basename in AGENTS. The original “two definitions” now coexist with four interior roles.
2. [Interior progress](../interior/PROGRESS.md) retains interim Stage 05 “in progress” and Stage 09/09b holds. Later Stage 05 pass, owner-approved 09B and express Stage 10/11 directions supersede those scheduling holds only. Stage 10 still says “IN REVIEW”; Stage 11 delivery authorization is not explicit final acceptance. No completion tag or hardware pass is evidenced.
3. The recovery plan predates the current published-clone layout. Use [DELIVERY](../interior/DELIVERY.md) for current software restoration; `6e96731` alone lacks the later ZIP and handover. Keep the RC reference for those. The root README's `capture:castle`, village capture defaults and some historical scripts can overwrite evidence. Future tests need isolated output paths and a disposable checkout.
4. [Performance plan](../interior/PERFORMANCE_PLAN.md) proposes portal culling but later describes resident batches and per-pass frustum tests. Treat the former as intent. Bundle cost, first-entry latency, retained memory, actual GPU use, sustained thermals and real concurrent input remain risks.

**Before claiming readiness:** obtain explicit scope and approval for new work. In a separately authorized verification pass, reproduce on Node 24, compare static outputs and protected images, run browser and route regressions with fresh evidence, and measure cold start, door transitions, clock changes and repeated full returns. Target physical desktop Chromium and Firefox at 1080p/60 FPS with 30 fallback, Android Chrome and iPhone Safari sustained 30 FPS; record frame tails, resource plateau, real touch and heat. Physical QA, current visual quality and final owner acceptance remain **NOT VERIFIED**. No product changes or approval decisions are implied by this audit.
