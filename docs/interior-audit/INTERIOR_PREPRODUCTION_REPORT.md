# Moonpine Castle
## Pre-interior survey and technical handoff

**Decision status.** Miles visually approved the integrated exterior at Gate F. All six original gates are closed. This is a read-only assessment for the next planning discussion. No interior, new gate, floor layout, lighting change or navigation change has been authorized or implemented.

**Principal finding.** The castle has enough external volume for an exploratory interior, but it has no navigable enclosed rooms. Its walls are the outer faces of overlapping solid forms. The visually obvious entrance is a decorative assembly on a closed mass, offset five metres from the main gable axis. The visitor cannot reach its plane. The strongest candidate is a spatially aligned hybrid with selective room visibility and loading. This is a recommendation for comparison, not a roadmap or a binding decision.

![Gate F evening exterior](screenshots/evening.png)

### Evidence conventions

**Verified** means read from code, runtime inspection, file comparison or executable test. **Measured** values refer to a named mesh subset, coordinate system or benchmark. **Estimated** values use stated allowances and are unsuitable as final net areas. **Candidate** locations and changes are design questions only. **NOT VERIFIED** identifies missing tests. All supporting files are included relative to this report. Project source paths in plain text describe the original repository.

## 1 · Project and build architecture

Project **Moonpine Castle and Christmas Central Square**, package moonpine-christmas 1.0.0, at /workspace/moonpine-christmas. Static client-side WebGL 2 experience, no server-side gameplay or persistence system found. Node 24.22.3 on this host. Locked Three.js 0.187.0, TypeScript 7.0.2, Vite 8.4.3, Vitest 5.1.2, Playwright 1.66.0, @gltf-transform/cli 4.5.1 and gltf-validator 2.0.0-dev.3.10. Three is the runtime package. GLTFLoader, MeshoptDecoder, Reflector and BufferGeometryUtils are Three add-ons. No physics library.

| Project path | Function |
|---|---|
| index.html → src/main.ts, src/style.css | WebGLRenderer, standard DOM controls, camera poses, guided and free motion, render loop, quality and retry UI |
| src/core/scene.ts | Scene graph, village import and materials, sky, fog, lights, snow, road, lazy castle load and visibility rules |
| src/castleViews.ts, src/navigation/{walk,terrace,journey}.ts | 14 castle views, XZ collision, height, perimeter and distance-sampled guide. Ten village views in main.ts |
| src/world/castle.ts | Imports named GLB, bakes matrix transforms, groups solids by material and keeps three transparent meshes separate. Adds terrain, trees and distant houses |
| src/world/{estate,winterGarden,winterLight}.ts | Runtime trim, towers' bands, ornament, doors, windows, foliage, lamps, halo points and pond reflection. Static geometry generally merged per color |
| src/world/{masonry,surfaces}.ts | UV projection, castle maps and shader changes, village maps and shared finishes |
| src/world/{layout,approach,lanternRoad,evergreen}.ts | Square obstacle placement and approach, viaduct, snowbanks, trees and lighting |
| src/world/{festival,shopfronts,promenade,snowman}.ts | Seasonal and commercial detail, smoke, signs, benches, lighting and snow |
| art/scripts, art/blender, art/materials, art/houses.json | Python generation, editable Blender assets, GLB intermediates, procedural graph originals and exports, building parameters |
| public/assets, dist | Browser input assets and production output. Root-relative paths require compatible hosting. Editor and source textures stay offline |
| tests, tools, evidence, docs, .agents/skills, .codex/agents | Regression tests, render scripts, prior review records, local material workflow and independent reviewer definitions |

**Commands for context only.** Development uses `npm run dev`. Production `npm run build` runs TypeScript no-emit checking and Vite. Serve dist at root with `python3 -m http.server 3000 --directory dist`. `npm test` runs Vitest and four GLB validations. The saved Gate F log shows 18 passing tests. `node tools/world.mjs` exercises the viewer. Historical capture scripts can overwrite prior evidence. `npm run kit`, `npm run square` and `npm run castle` regenerate source assets using Blender scripts and validators. They were not run in the audit. Blender 4.3.2 is the documented production tool. The app loads kit, square and surfaces first, then dynamically imports the castle. Direct castle and tour URLs wait for the castle. A failed deferred load offers a page reload. No dependencies were installed.

## 2 · Architectural basis

The 60-node public/assets/castle/moonpine-D.glb comes from art/scripts/moonpine.py and art/blender/moonpine-D.blend. Its name records the blockout lineage. The approved appearance combines that geometry with later TypeScript construction. Seven swept stone prisms and independent slate caps form the wings. Faceted lofts form bays, towers and spire. Ring meshes, structural rods and a small skylight form the two glazed structures. Extruded arch, piers, balcony slabs, platform boxes and stair masses are in the GLB. Runtime Three primitives, custom triangles, extruded pointed panels, beams, repeated procedural components, plants, material maps and lighting finish the view. A Blender-only inspection misses the door leaves, glow, extensive internal obstructions and much of the visible detail.

Local axes in metres are east X, up Y, south Z. **World = local + (35,25,−245)**. Main approach looks north. Square Y 0, pond 20, upper terrace 25 world. Building GLB nodes 0–46 span **33.81 W × 24.15 H × 26.06 D m**, world bounds **(22.43,25,−259.18) to (56.24,49.15,−233.12)**. The separate decorative spire tip reaches world Y **50.368**. Complete exported platform model spans 40 × 49.45 × 51 m. Use these distinct frames to avoid including the hillside settlement or excluding the spire ornament.

![Measured plan](architectural-diagrams/01-footprint.png)

* **Measurements and inferred capacity.** Eleven stone masses have a combined gross envelope of approximately 5,909 m³ after overlap removal. No net usable volume can be measured from the current exterior. Independent geometric integration gave ~5,912 m³. At local Y 0, 4.15, 8.80 and 12.50, estimated area with 2.4 m standing height and 0.30 m perimeter allowance is ~404, 398, 342 and 87 m² respectively. These are horizontal tests, not promised floors. Three broad levels and some isolated upper rooms seem plausible. The highest slice is disconnected. The glass room may offer ~40 m² before plants and the dome ~19 m² before access.
* **Physical constraints.** There are no interior wall returns, continuous story floors, finished ceilings or interior stairs. Reverse masonry faces actually render. Overlapping roof ends, balcony slabs, chimneys and solid trim discs penetrate candidate room volumes. Underlying rock leaves no basement. Preserve slate blue solid roofs, glazed dome and pavilion, the winter evening silhouette, existing garden walk and village. Any cut through an approved opening, sightline or glazed area requires careful closed/open comparison.
* **Doors and windows.** The executed placement program creates **103 windows** (including ten dormers) and **four additional double-door motifs**. All are opaque applied decorations with emissive infill. Two windows sampled as completely buried and three partially overlapped. Only the dome, conservatory and small skylight use the castle glass shader. D051 at world (30,25.04,−239.06) has nominal arch 2.42 × 3.40 m, no passage or hinge. Three narrow motifs face north. Seven balcony locations have no existing exits. The +8.80 test floor cuts 20 nominal panels, +12.50 cuts 13. A single shared grid would require compromises around windows and towers.

[Architectural survey](CASTLE_ARCHITECTURAL_SURVEY.md) · [Full component table](inspection/components.md) · [Geometry JSON](CASTLE_GEOMETRY_INVENTORY.json) · [Opening table](inspection/openings.md) · [Opening JSON](WINDOW_DOOR_INVENTORY.json)

## 3 · Technical constraints

**Materials.** Standard PBR materials plus custom shaders and additive points. Three editable Material Maker graphs produce six castle albedo/normal maps. 2048² masters yield 512² deployed PNGs. The portable 1.7 editor and project skill exist. Offline validation reproduced every web map. An isolated CLI run reproduced both ashlar outputs but timed out. Repeat crashed. Use known-good files and independent output validation. Interior materials can borrow stone, wood, gold, iron, plaster and botanical treatments. New surfaces would need close-range validation. [Full material and asset inventory](MATERIAL_INVENTORY.md) · [144 material records](inspection/materials.md)

**Visitor.** A 60° eye camera at 1.65 m moves at 2.83 or 4.8 m/s. One height per X,Z plus hard-coded plan masks cannot distinguish floors. Door collision is independent of rendering. The approach stops at world Z −238.26. No gravity, capsule, room identity, object actions, door animation, avatar or multiplayer. Retain the existing controls while considering level-aware support, localized obstacles, safe landing selection, guardrails, door state and a fallback if the next area fails to load. [Navigation and lighting assessment](NAVIGATION_ASSESSMENT.md)

**Lighting.** One hemisphere fill and one static-shadow directional light, global fog, camera-following snow, procedural evening sky, opaque glowing windows, additive halos and a local planar pond reflection. No working room lights, day cycle, environmental lighting map, bloom or adaptive exposure. Enclosed rooms need separate weather and light control. Exposure transitions, reverse glass order and shadow leaks need visual tests from both sides.

**Performance.** On software Chromium at 1100×720 with forced synchronous readback, five benchmark poses submitted 35–144 calls and 398,512–940,028 triangles. Mean completion times ranged from 3.295 to 5.646 seconds per forced draw. A diagnostic camera in the pavilion produced 271 calls. Direct scene texture objects estimate 22.50 MiB with mipmaps. Local startup reached square submission in 3.01–3.65 s and castle-ready in 10.33–11.64 s across two runs. No real hardware budget can be inferred. Main JS 723,842 bytes, separate castle module 30,879. [Performance methodology and table](PERFORMANCE_BASELINE.md) · [Runtime objects](inspection/runtime.json)

## 4 · Feasibility and technical recommendation

The broadest shared volume is the north hall. The real entrance backs onto the west residence. The south gable has the strongest vertical alignment for formal rooms. The garden gallery connects to the east wing. The dome and conservatory matter most for exterior continuity and pose the highest risk of visible changes. The upper towers lack standing-height connections at the highest test level. A grand stair and double-height reception space would consume part of the same lower envelope.

**Prefer option C for further evaluation.** Retain common world coordinates and continuous thresholds where views matter. Keep room geometry, visibility, load lifecycle, collision and light data independently controllable. Hide or isolate internal mass faces without changing outward silhouettes. Guard against loading gaps, culling visible neighbors and leaking ambient light. A fully continuous resident scene maximizes direct sightlines at the greatest reconciliation and rendering cost. A separate scene simplifies isolation but risks spatial discontinuity and inconsistent windows. No room assignment is final. [All 14 candidate spaces and comparison of A, B and C](INTERIOR_FEASIBILITY.md)

## 5 · Actual visual evidence

[All 22 PNGs with camera coordinates and FOV](RENDER_CATALOGUE.md). Playwright exposed the existing renderer and camera solely in the intercepted local browser response. The inspection took canvas frames without the control overlay. It did not change the build, saved camera bookmarks, movement logic or materials. Inside cameras bypass normal walking restrictions and are diagnostic views only. **Only one lighting state exists.** The moonlit evening is the available nighttime reference. Daylight and a separate deep-night state are unsupported and have not been simulated.

| Reference | Captures |
|---|---|
| Exterior | [Front](screenshots/front.png) · [Rear](screenshots/rear.png) · [Left](screenshots/left.png) · [Right](screenshots/right.png) · [Aerial](screenshots/aerial.png) · [Evening](screenshots/evening.png) |
| Detail | [Entrance](screenshots/entrance.png) · [Main gable](screenshots/main-gable.png) · [Tallest tower](screenshots/spire-detail.png) · [West tower in context](screenshots/left-spire.png) · [Glass tower](screenshots/glass-tower.png) · [Conservatory](screenshots/glass-room.png) |
| Sightlines | [Square overview](screenshots/square.png) · [Square sightline](screenshots/from-square.png) · [Same eye, telephoto](screenshots/square-telephoto.png) · [Bridge](screenshots/approach.png) · [Close facade](screenshots/close.png) |
| Diagnostic interiors | [Hall obstruction](screenshots/inside-hall.png) · [West shaft](screenshots/inside-west.png) · [Dome](screenshots/inside-dome.png) · [Pavilion](screenshots/inside-pavilion.png) · [Central palm obstruction](screenshots/inside-glass.png) |

![Diagnostic view in conservatory](screenshots/inside-pavilion.png)

### Measured diagram index

The 17 plates use local coordinates. Elevations reconstruct the projected GLB envelope with nominal window rectangles. They intentionally omit runtime ornament and show facade markers even where obscured. Cut lines trace intersected faces. Dashed datums and green allowances are hypothetical only. Window schedule suffixes correspond to JSON IDs. Read overlapping projections with the XYZ index.

* [01 Footprint](architectural-diagrams/01-footprint.png) · [02 Front](architectural-diagrams/02-front.png) · [03 Rear](architectural-diagrams/03-rear.png) · [04 Left](architectural-diagrams/04-left.png) · [05 Right](architectural-diagrams/05-right.png)
* [06 Longitudinal](architectural-diagrams/06-section.png) · [07 Transverse](architectural-diagrams/07-section.png) · [08 West tower](architectural-diagrams/08-section.png) · [09 Glass tower](architectural-diagrams/09-section.png) · [10 Glass room](architectural-diagrams/10-conservatory.png)
* [11 Ground](architectural-diagrams/11-level.png) · [12 +4.15](architectural-diagrams/12-level.png) · [13 +8.80](architectural-diagrams/13-level.png) · [14 +12.50](architectural-diagrams/14-level.png)
* [15 Front/rear openings](architectural-diagrams/15-openings.png) · [16 Side openings](architectural-diagrams/16-openings.png) · [17 Entrance section](architectural-diagrams/17-section.png)

## 6 · Review system and historical exceptions

AGENTS.md in the repository root assigns authoring to the lead and two separate inspection-only reviews at each production stage. Configuration .codex/agents/visual-reviewer.toml requires opening actual renders, assessing silhouette, spatial scale, materials, lighting and composition, and disclosing missing views. .codex/agents/technical-reviewer.toml covers code, runtime behavior, assets, navigation, collision, browser loading and measured cost. Both require evidence and severity, PASS, FAIL or NOT VERIFIED, suggested correction and recheck. Critical and major issues block progression. Human approval remains separate. Reviewers can inspect local PNGs and run instrumented Playwright sessions when the browser is available. They cannot certify absent hardware.

Existing session handles include visual, technical, visual_d, technical_d, approach, quality_e and tech_e. These are session workers, not seven permanent role definitions. For this audit technical_d independently measured sections and checked the exported records, visual_d verified panel placement and overlap, tech_e checked technical claims and raw timing data, and quality_e inspected the plates and captures. No new agent was created. Initial visual QA flagged two overlapping label pairs and a porch centerline label. Plates 15–17 were corrected and passed reinspection. Independent technical checks passed with clarifications to movement order, tile repeats, area estimates and tower band material incorporated here. No unresolved major audit defect was reported.

| Gate | Historical baseline and residual risk |
|---|---|
| A | Stack and validation accepted. No separate Gate A review file found in docs/reviews. Do not infer hardware results |
| B | Path, scale markers, reset and camera issues corrected. Skyline separation remained a view-specific check |
| C | Camera, compressed triangle and sign problems corrected. Earlier angular fir snow and repetitive goods are style notes, persistence after refinement not independently established |
| D | Approach and stair routes passed. Intersecting masses persist as a structural limitation for entry. Temporary finishes superseded |
| E | Cliff dressing, glazing, entry and planting improvements rechecked. Minor spire UV taper noted. Garden circuit exercised with emulated touch |
| F | Grounding, snowbank clearance, lamp placement, return heading, portrait margin and Firefox arrival capture corrected. Small fir tip by bridge landing, main bundle warning and software slowness remain. Route evidence used seeking and sampled walk checks |

Older stage notes may say “pending.” The authoritative approval is docs/APPROVALS.md, echoed in docs/PROGRESS.md. Historical QA is sufficient for visual and technical review of interior evidence if it includes new tests for both sides of openings, head clearance and stair reversal, occlusion, exposure and exterior regression. A specialist in architectural circulation/accessibility and a real-device rendering profiler would add independent coverage. No additional review role was installed.

**NOT VERIFIED** — hardware FPS, VRAM, physical mobile controls, Safari and the full uninterrupted real-time route. Earlier checks used Chromium and Firefox. This audit measured Chromium software rendering only. No interior behavior was play-tested because none exists. Lighting alternatives, final room capacities, furnishing clearances and structural safety remain unknown.

## 7 · Git and recovery

**High operational risk.** At /workspace/moonpine-christmas the current branch name is master with no initial commit. HEAD cannot resolve to a commit hash. Zero tracked files, no tags, no local commits, no configured remote. The project is untracked, including approved source and artwork. There is no evidence of an approved push from this checkout. PROJECT_STATUS.md was not found. Root AGENTS.md and docs/{MASTER_PLAN,PROGRESS,APPROVALS}.md exist.

**Verified file checkpoint** — /workspace/Moonpine-Gate-F-Approved.zip, SHA-256 `81e11a29cd21620757db015acc9bcc2eef9194d175fc5cbb3d6bbf9615eb05d4`. CRC and all **334** included files match the workspace byte for byte. [Verification log](inspection/verification.txt). This supports source and asset restoration into a separate empty directory. It does not include node_modules, dist, .git, Blender backup files, external tools or this audit. A fresh clean-machine rebuild and independent off-machine backup are NOT VERIFIED. Never run destructive Git cleanup here.

**Recommendation only.** Preserve and independently copy the verified archive before future production. In an isolated checkout, inspect filenames, licenses and secrets, verify the baseline and commit only intentionally reviewed project inputs. Tag the exterior baseline, for example gate-f-exterior-approved. Keep audit records separately identifiable. Branch from the tag for interior work with an isolated worktree, retain the approved render comparisons, and use small reversible changes. Publish only to an owner-approved remote. No commit, tag, push, deployment or reset was performed.

## 8 · Questions for Miles before a roadmap

1. Should entry be completely seamless or may a closed door conceal a short loading transition? Must every viewpoint correspond precisely to the outside?
2. Which rooms are essential, and should the character be an intimate winter home, a grand residence, or a mix? Is a double-height arrival worth sacrificing upper floor area?
3. Should the main stair face the off-center entrance or be revealed after turning into the central hall? Are split levels, compact stairs or an accessible alternative acceptable?
4. Which towers, roof pockets, balconies and rear doors must be reachable? Should the public route include the garden loop from inside?
5. Can selected glowing panels become real transparent openings and balcony doors? How much visible change through the dome and conservatory is acceptable?
6. Should it stay a moonlit winter evening? Are time changes, interactive hearths, doors, books, sound or persistent object states important?
7. Which target devices, minimum graphics setting and accessibility requirements govern tradeoffs? Who signs off on any visible exterior effect?

This handoff ends at assessment. The measured records, estimates and tradeoffs are inputs for the external planner. The original gates remain closed.

### Inspection provenance

The inspection folder contains the in-memory placement probe, GLB decoder and survey scripts, raster and section generator, raw runtime data and benchmark logs. They use existing Node 24, Three.js, Playwright, Python, NumPy and Matplotlib. Measurements do not require a reconstructed interior. In a separate copy only, the source-dependent order is probe.mjs, measure.py, volume.py, plates.py, capture.mjs and its EXTRA=1 run against the saved production bundle on port 3000, then tables.py and append.py. The capture hook is specific to the approved bundled variable names. check.py compares against the sibling approved archive. All conclusions are readable without executing these files.
