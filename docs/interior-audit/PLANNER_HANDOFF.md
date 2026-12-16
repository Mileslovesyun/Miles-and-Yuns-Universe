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


---
# Moonpine Castle | Architectural survey

The geometry can support a convincing interior if internal faces and vertical circulation are resolved. It contains **zero navigable enclosed rooms** today. A mathematical solid here is a closed triangle surface, with no modeled cavity or construction layers. There is no engineering information about bearing strength.

## Survey control

One unit = 1 m. The square tree is world X,Z (0,0). Y increases upward, +X east, −Z north. Looking north at the front, the spire is left. Castle-local XYZ plus **(35,25,−245)** gives world XYZ. The upper snow pad is local Y 0, pond/bridge −5, village −25. Blender authors (x,−z,y) and exports glTF Y-up. All 60 GLB nodes have identity transforms. Their coordinates are baked, including east–west ridges. Object origins therefore coincide at the group pivot. **Use measured centers for placement, not node.position.**

[Full 60-part schedule](inspection/components.md) gives world centers, width/height/depth, minima and maxima, type and potential area for every mesh. [Machine-readable inventory](CASTLE_GEOMETRY_INVENTORY.json) adds material, rotation, edge closure, access, runtime additions and component IDs. Source names include spaces. GLTFLoader normalizes some names, and the app merges parts. [Runtime batches](inspection/runtime.json) include landscaping and the distant settlement. Their combined box is unsuitable for sizing the castle.

| Measured extent | World XYZ min → max | W × H × D, m |
|---|---|---|
| Eleven principal stone volumes, no caps | 22.50,25,−258.95 → 53.125,43.39,−237.1746 | 30.625 × 18.39 × 21.7754 |
| Building GLB 0–46 including porch, glass, balconies, eaves | 22.43,25,−259.18 → 56.24,49.15,−233.12 | **33.81 × 24.15 × 26.06** |
| Complete GLB including terraces | 18,−0.30,−260 → 58,49.15,−209 | 40 × 49.45 × 51 |
| Highest runtime finial | over west axis X 25.35, Z −240.40 | Y 50.368, 25.368 above terrace |

These dimensions are rounded to the recorded mesh precision. The exported building extent omits runtime snow, railings, dormers, pinnacles and accessories. Determining a single exact furnished volume is impossible without wall thicknesses and floor decisions.

## Rooms implied by massing

Below, X and Z are **local**. Dimensions are gross width × depth. All begin at 0. Approximate spans after 0.30 m lining on each side are screening limits. Rectangles overlap. Do not add their areas.

| GLB ID / body | X interval | Z interval | Gross → lined span, m | Eave edge / ridge Y | Potential connection and obstruction |
|---|---|---|---|---|---|
| 00 North hall | −7.10…9.10 | −8.90…1.60 | 16.2×10.5 → 15.6×9.9 | 10.625 / 15.35 | Broad transverse connector, overlaps five neighboring volumes. No internal passage yet |
| 02 West residence | −9.50…−1.10 | −5.20…5.80 | 8.4×11 → 7.8×10.4 | 9.875 / 14.55 | D051 opens conceptually here. Shared edge with west shaft and central gable |
| 04 Main gable | −3.20…3.20 | −5…7.40 | 6.4×12.4 → 5.8×11.8 | 12.025 / 18.39 | Front axis X 0 differs from entry X −5. Requires a lateral connection |
| 06 Garden gallery | 2.30…11.20 | −5.10…4.90 | 8.9×10 → 8.3×9.4 | 10.425 / 15 | Joins core to bay and tower. Only 0.90 m X overlap with main gable, use deeper north hall for wider turns |
| 08 East crosswing | 9.40…17 | −8.70…3 | 7.6×11.7 → 7×11.1 | 10.225 / 14.55 | Reaches glass room, overlaps 06, separated from 00 by 0.30 m along X. Avoid assuming a continuous north wall |
| 10 East gable | 12.275…18.125 | −4.925…1.825 | 5.85×6.75 → 5.25×6.15 | 10.065 / 14.42 | Large overlap with 08. Mainly an east projection |
| 12 Rear gable | −2.45…4.85 | −12.075…−4.025 | 7.3×8.05 → 6.7×7.45 | 11.575 / 17.90 | North hall to rear bay, balcony interrupts rear wall |
| 14 North bay | center 1.2 | −11 | Ø5.9, 12 sides | flat 4.0 | One level behind three blind doors, slab to 4.32 |
| 16 Garden bay | center 5.38 | 4.91 | 5.0172×5.8308, 8 sides | flat 8.82 | Two tiers overlap gallery. Slabs fill much of both tiers and intersect neighboring tower |

All seven gable bodies include stone to the ridge. In the generating cross-section the knee occurs at 74% of half-span and 17% of nominal rise. Slate is a separately extruded cap with 0.21 m vertical separation between profiles and 0.36 m nominal overhang, 0.46 at main gable and 0.33 at porch. Its inner face is not a finished ceiling. The spire is a closed tapered mass. Flues 21/22 start at +10, stop at +18.2/+17.6 before cap trim. They are neither hollow nor connected to fireplaces. Their positions constrain a future hearth but do not prove a working flue.

## Towers, outdoor surfaces and glass

* **West shaft 23** at local (−9.65,4.60) in X,Z. Radius 2.55 to Y 1.20, 2.38 from 1.48 to 12.65, widening to 2.85 at 15.24. Approximate clear diameter 4.16 m. Spire 24 starts radius 2.92 and narrows to 0.045 at 24.15. At 15.24 only ~6.4 m² passes a 2.4 m height screen after inset. Four blind dormers. This is the tallest tower. There is no additional central tower.
* **Rotunda 26** at (10.30,4.40), radius 2.93 at base, 2.79 from 0.95 to 14.36 and 3.14 at 14.95–15.32. Approximate clear diameter 4.98 m. Dome 29 starts radius 3.04 on a solid cap at 15.32. The 32-segment shell terminates at 21.098 under crown 31 at 21.48. About 18.9 m² at the nominal deck passes the same screen before framing and stair cut. Real clear deck is higher because of the runtime trim.
* **Hidden conflicts.** The stone bands at the feet and heads of both shafts are capped cylinders. Intermediate stone bands sit at west +12.75 and rotunda +11.10. Gold and snow discs also fill the core at west +12.91 and at both crowns. Upper bands reach +15.3675 and +15.5275 respectively. See runtimeBoxes and sections 08–09. A vertical path through them is impossible without masking, splitting or omitting obstructing faces. The roof of each wing also intrudes into overlapping shafts.
* **Conservatory 32–36** at (16.60,4.50). Base radius 4.64, deck +0.32. Glass nominal radius 4.51 to +3.98, tapering to 1.65 at +6.10, skylight to 6.16. Wall-zone clear height ~3.66 m. Actual glass width 8.93334 m because west panels wholly inside the tower were omitted. Approximate floor disc 63.9 m² before overlaps. Independent section estimate ~40 m² after allowances for glazing, rotunda base and wings. Twelve perimeter planters, suspended baskets, eight lamps and central palm still consume this space. Access could meet 08 near X 14–16, Z 3, where a lit panel and planted perimeter constrain the threshold. A clipped seam is not a door.
* **Seven balcony locations.** Slab tops are +4.15/+8.80 on both central gable and garden bay, +4.32 north, +8.19 west and +6.25 east. Added rectangular trim nominal levels +4.18/+8.82 and +8.22/+6.28 put their slab tops 0.005 m below those trim levels. North and bay surfaces use wraparound rails. Most depths in the inventory include buried portions. Main slab projects only ~1.02 m beyond Z 7.4 before rails. West/east slabs overlap curved walls. No operable balcony exits. Upper bay serves as a roof edge. Matching a slab is insufficient to guarantee safe standing and turning.
* **Porch.** Local X −5. Outer arcade centered at Z 11.17 (front face 11.55, eave 11.88) spans 3.62 m between piers, with spring 2.09 and central soffit 3.90. Moldings and columns narrow it. Entry gable sits above +4.02. Approach runs over a pad +0.025. No portcullis or separate gatehouse. The applied door backing overlaps west residence by 0.03 m. D051 is the logical front threshold.
* **Base and connection.** Upper terrace spans X −17…23, Z −15…14. Snow occupies −0.19…0, retaining band −0.81…−0.19 and rock reaches −25.30. Rock and snow extensions add north, east and west walks, to X −18…26 and north Z −20. Lower platform Z 14…36 supports ice at −5. Pond center (10.2,23.8). Two 4.35 m wide stair flights Z 14…19 and 21…26 with 14 treads each, 2 m landing. Existing three-arch bridge is generated separately in approach.ts, world X 30, Z −209…−173, deck Y 20, width 8, span body 7.6. No basement void. Cutting below grade reaches terrace masses directly.

## Floor and volume evidence

**Measured method.** Decode GLB accessors and indexed triangles, transform into the runtime frame, test welded edges and intersect selected planes. All eleven core masses have two incident faces per welded edge at five-decimal precision. There is no wall thickness, cavity, room subdivision, habitable floor stack or ceiling system. Tops, bottoms, balcony slabs, foundations and trim are real polygons. Independent review confirmed solid geometry. Runtime imported masonry is DoubleSide. From inside, an observer can see the reverse of walls and the ends of other solids. FrontSide detail batches can disappear from behind. Merely changing culling would leave the collisions and inside faces unresolved.

**Estimated volume.** [Numerical integration](inspection/volume.txt) unions the seven body prisms, two bays and two tower shafts using 5 cm horizontal cells, 2.5 cm slices and actual stepped 48-sided profiles. Independent horizontal section integration returned ~5,912.3 m³, within 0.06% of the raster result. Approximately **5,909 m³ gross** before wall, slab, stair, void, trim or partition deductions. This excludes porch, slate caps, spire, glazed volumes and chimneys. The JSON also gives two sensitivity checks using constant barrels and projected crown footprints. Neither is net enclosed room volume. No exact usable interior volume currently exists.

| Trial local / world Y | Lead m² | Independent m² | Interpretation |
|---|---:|---:|---|
| 0 / 25 | 404.27 | 403.8 | Ground envelope, excluding glass annex |
| 4.15 / 29.15 | 397.52 | 397.3 | Plausible principal upper tier |
| 8.80 / 33.80 | 342.28 | 342.6 | Loses ~2.46 m² to chimneys. Crosses 20 panel extents |
| 12.50 / 37.50 | 86.63 | 86.25 | Disconnected core ~53.3, west ~13.6, rotunda ~19.4. Crosses 13 panel extents |

These are screens at **2.4 m headroom and 0.30 m horizontal perimeter allowance**, before finishes, stairs, headroom under beams and tower conflicts. Lead raster uses narrow tower barrels. Reviewer used polygon sections across height changes. Agreement within 0.5 m² is a cross-check of the approximation only. Three broad levels plus local attic and tower platforms seem spatially plausible. A 0.30 m hypothetical slab would leave 3.85, 4.35 and 3.40 m between the first successive test levels away from slopes. Do not treat these as finished heights. Side wings could use a lower third level near +7.4 while keeping a higher center. A continuous +7.5 still cuts porch, bay and rotunda windows. At +8.8 the west connection near X −9.2 shrinks from ~2.93 to ~1 m clear in Z. East connection near Z 2.8 retains ~2.58 m. No full-height upper connection at +12.5. Screen possible stairs in the west/core overlap or the broad north crossing, away from both flues. A crosswise route through 00/06 can serve both wings at low levels. Retain a distinct approach to each tower.

## Facade control

See [107 placements](inspection/openings.md) and [JSON](WINDOW_DOOR_INVENTORY.json). The unmodified placement loops were observed before merging via an in-memory logger. 103 window calls comprise 93 facade/shaft features and 10 dormers. Four more calls make decorative double doors. IDs follow call order. Window outlines are extruded shapes over closed masses, not cuts. Nominal coordinate means wall datum at sill, not center of each ornament. Pane spans +0.04 to nominal apex and projects 0.21–0.235 along its outward normal. Wood, mullions and sill extend further. Sills and trim consume extra clearance. Floor names are rough associations only.

| IDs | Hosts and constraints |
|---|---|
| W001–020, W021–032 | West and rotunda shafts. Rotunda sills +1.25/+6.44/+11.43. W028–029 buried in garden bay in independent point samples |
| W033–040, W041–044, W045–050 | Front gable paired sills +0.78/+4.47/+9.02/+12.84, over-porch +5.96/+8.14, bay +0.40/+4.57. W045–046 partially intersect main gable |
| D051 | South world (30,25.04,−239.06), 2.42×3.40 arch, full backing mesh 37 plus closed body 02. Applied wood panels ~1.128×2.028×0.09 each. Nominal arch height is not leaf height |
| W052–059, W103–104 | Ten dormers on spire, wings and slopes. Solid cheeks and roof behind |
| W060–065, W066–072, W073–079, W080–090, W091–102 | Rear gable, east gable, west end, east crosswing north/south, north hall. W090 partly intersects rotunda. Side rows +7.62…9.74 and north +7.72…9.92 conflict with +8.8 |
| D105–107 | North bay angled motifs, +0.28 sill, 1.07×2.80 each. Backed by closed bay 14. Narrow portals and raised threshold even if opened |

No door has a discrete hinged leaf, pivot, interaction, opening or passage. Wooden boxes were merged by color. The existing collision policy excludes the building independently of geometry. The sampled overlaps are not a guarantee that every other pane is unobstructed.

## Change sensitivity for a future decision

* Potentially invisible from outside if carefully isolated — inward lining, floors, local ceilings, collision proxies, stairs away from glazing, removing internal overlap faces, converting solid bands into annuli with identical outer profiles, masking internal portions of protruding roofs and trimming buried slab ends. Preserve exterior normals, UVs and shadow silhouettes. Retest views through both glass spaces.
* Can match closed appearance but alters visibility when open — cut D051 through backing and west mass, separate moving leaves, add jambs, threshold and reversing detail. Any secondary portal also needs an explicit cut, sill and return path. Dormer openings need cuts through both roof and stone. Preserve closed facade references before choosing.
* Potentially visible even while closed — transparent windows replacing opaque amber panels, balcony doors instead of windows, stair arrivals through dome, conservatory planting moves, added light sources or altered skylines. These require a separate creative decision. No such changes were made.


---
# Feasibility and architecture choices

**Study only.** None of these spaces has been commissioned or modeled. Dimensions are approximate screening rectangles or allocation examples inside overlapping envelopes, in metres. They compete for the same area. They cannot be summed or treated as a room schedule. See [survey](CASTLE_ARCHITECTURAL_SURVEY.md) for the component datum, [window index](inspection/openings.md) for sill heights and [floor diagrams](architectural-diagrams/) for room-independent boundaries. A potential entrance below implies a new passage. No interior portal exists today.

## Spatial tests

| Candidate | Plausible host and space to test | Windows and access | Navigation, light and main risk |
|---|---|---|---|
| Grand entrance hall | West residence, up to 7.8×10.4 lined before overlaps. A 5×7 arrival space fits geometrically | D051 south, W041–044 above and W073–079 west. Link laterally to main gable | Door swing and threshold, daylight substitute behind transom, warm lanterns. A double-height void sacrifices upper space. Main gable axis is 5 m east |
| Grand staircase | North hall within 15.6×9.9, or west/north crossing. Test ~4×6 return flight for first rise | Enter from D051 hall via internal link, W091–102 at rear | Represent both walks under and over landing, guard edges, light each turn. Example 24 equal risers for 4.15 m ≈173 mm, two runs of 11 × 280 mm plus landings. Check soffit height and both flues. No code compliance implied |
| Romantic living room | Main south gable, ~5.8×7 slice, or gallery overlooking bay | W033–036 or W045–050, entry from west/core | Furniture turning and sidewall collision, warm sconces and controlled window brightness. Curved bay trim intersects the facade |
| Fireplace lounge | Gallery or north crossing, test 5×5 near X 3.95 Z .25 | W045–050 via gallery, from north hall | Reserve hearth exclusion, local fire light and shadow. Existing chimney starts +10. Extending a flue through floors would reduce area |
| Dining room | Gallery, test 5.5×7 within 8.3×9.4 | Bay panel motifs W045–050, connect to 08 and 00 | Allow pull-out chairs and bypass lanes, pendant over table. Floor and slab alignment at bay must remain clear |
| Kitchen | East crosswing, test 4×6 of 7×11.1 | W080–089, passage through 06 or 10 | Counter collision and service turns, task lights, avoid direct sight through conservatory. East gable largely repeats this footprint |
| Master bedroom | Main gable at +4.15, test 5.5×6.5 | W035–036, entry from north via 04, no balcony door | Bed circulation and private landing, shaded light. Balcony access would affect window silhouette |
| Library | North hall or rear gable, ~6×7 | W060–065 and W091–102, internal connection or north bay below | Bookcase collision, shielded reading lights, no stacks in panel zones. Double height competes with central landing and upper route |
| Christmas rooms | A ~4×5 vignette in a chosen hall or lounge | Borrow host windows and route, no separate entrance needed | Keep tree base and presents clear of exit, use inexpensive emissive strings. Dense foliage and transparency add overdraw |
| Glass observation tower | Rotunda Ø4.98 lined shaft, ~19 m² standing screen at nominal dome base before access | W021–032 below, 29 above. Lower access from gallery/east wing, vertical link essential | Continuous spiral or compact stair takes much of the disc. Plan safe landing, sun/moon direction, glass sorting. Bands fill shaft and arrival would be visible outside |
| Conservatory | Ø9.02 nominal, roughly 40 m² envelope after overlap/inset before plants | Glass 34 and skylight 36. Potential junction with 08 near W087 or tower | Threshold +0.32, bypass center planter and low foliage. Lit view from outside, transparent order and lamps. Existing decorative planting obstructs a direct route |
| Balconies and terraces | Main slabs 3.35×1.1 and 4.64×1.1 gross. Upper terrace 40×29 before extensions and obstacles | W035–038, W002–003, W022, W060–061 or bay. Existing external approach and loop | Edge guards, precise floor lip and return, blend exterior lighting. No exits. Main depth tight. Bay slabs and circular tower edges cannot serve as rectangular rooms |
| Connecting corridors | North hall through gallery. Test clear 1.4–1.8 width within the larger crossing | Avoid north panel and door bands. Reach 08 through 06 | Continuous sight and return lighting, obstacle clearance, coordinate seams. At +8.8 west neck ~1 m. The 00/08 gap prevents a direct north route |
| Additional floors | At +12.5 central island ~53 m² and two isolated tower pockets. Spire +15.24 ~6.4 m² before access | W039–040, W064–065, dormers W052–059/W103–104 | Roof collision needs a headroom mask, interior lining and vertical core. Avoid adding exterior dormers without approval |

Large low-level rooms fit the main masses most naturally. Towers, glazed spaces, balcony exits and upper connections depend on localized changes. Treat every choice of double-height space, flue, stair or balcony landing as a subtraction from another candidate.

## Three technical approaches

| Decision | A · Fully continuous | B · Separate interior scene | C · Aligned hybrid |
|---|---|---|---|
| Immersion | Highest with open lines of sight and free return | Threshold transition observable. Needs matching views or proxy vistas | Can keep seamless entry and real windows in shared coordinates, with hidden transitions where appropriate |
| Architectural consistency | Requires complete internal shell reconciliation and correct trim | Can exceed exterior, at cost of window and floor contradictions | Shared datums, matched openings, consistent sightlines. Detail behind portals can be isolated |
| Complexity | High up front for intersections, reverse surfaces and illumination | Lower first cost for independent rooms, rising as views back outside are demanded | High state-management cost, but fewer simultaneous geometry conflicts |
| Performance | Highest simultaneous geometry and lighting exposure if kept resident | Lowest simultaneous draw load when exterior unloaded. Reentry can stall | Cull by room and portal, stream neighbors, retain coarse exterior. Overlapping visibility can erase savings |
| Collision | One connected multi-level world with stair and moving-door tests | Separate floor maps and paired safe spawn points | Shared position with active level and room, adjacent proxies loaded during transition |
| Lighting | Global sky, fog and snow require isolation. Harder to bound light count | Independent exposure and reflected environment, obvious discontinuity risk | Room lighting or separate passes with controlled portal blend. More render-state discipline |
| Maintenance | Single coordinate source, difficult cross-room regressions | Decoupled assets but duplicated facade and doorway contracts drift | Shared anchors and tests, explicit resource ownership and dependency graph |
| Expansion | Cost increases with visible connections and resident content | Independent scenes easy to extend without continuity | Add independent room groups within measured spatial constraints |
| Main failure | Exterior regressions, blocked shafts, hidden draw cost | Teleport sensation, fake views, mismatch on balconies | Visible loading, stale reflections, incorrect neighbor culling, gaps at doorways |

**Recommendation, pending owner review — C.** Use the existing castle transform as the common coordinate reference. Distinguish a persistent exterior representation from interior room groups and local collision surfaces. Favor continuity at D051, the glass spaces, window vistas and any chosen balcony. Selective visibility should retain whatever can be seen through open doors, reflections and glazing. A single opaque wall or closed door can conceal a load boundary. Never drop the active floor or expose a void during loading. Keep the previous reachable location on error. Isolate indoor snow, fog, lighting and quality controls. No global visibility rule should unpack the entire interior when viewed from the village.

A is attractive if unrestricted sightlines are essential and real hardware testing establishes sufficient budget. B becomes preferable if the owner accepts transitions and wants an intentionally larger or fantastical inside. C best balances the current local-coordinate mesh system, distant rendering, expensive pond pass, blind facades and demand for exploration. No technical option authorizes a visible change or fixes the room program.


---
# Visitor, lighting and rendering assessment

## Movement contract verified in source

* src/main.ts creates a Three PerspectiveCamera, YXZ order, vertical FOV 60° during walking, near 0.08 m, far 800 m. Bookmarks in src/castleViews.ts and main.ts use individual eye and target positions. Castle bookmarks specify their own FOV and village views share 60°. The orthographic site map looks down with north up. It is not a floor selector.
* Visitor = camera, eye 1.65 m above the one returned ground height. No physical body, gravity integration, jumping, crouching, ceiling test, rigid body, avatar or multiplayer/network state. WASD strafes/moves, Shift accelerates, up/down arrows move, left/right turn at 1.55 rad/s plus initial taps. Drag yaw/pitch 0.004 rad/pixel with pitch clipped ±1.45. Normal speed 2.83 m/s, hurry 4.8, plus initial keyboard 0.16 m or pad 0.35 m steps. Delta capped at 0.1 s on hardware and 0.3 s in software. R resets, Escape exits. Screen pad supports held multi-pointer input.
* src/main.ts normalizes input before yaw rotation and scaling. src/navigation/walk.ts then resolves X then Z in subdivisions no larger than 0.15 m. Footprint is a point with region-specific buffers, not a capsule. Village circles or axis-aligned rectangles expanded by 0.35 m. Road uses the profile half-width minus 0.35, bridge minus 0.75. No universal physical radius or body height. A 1.65 m eye cannot certify shoulder or crown clearance.
* groundLevel selects 0, the road profile after world Z −47, or terraceLevel from −209. src/navigation/terrace.ts defines allowed regions and pond ellipse numerically. Stair local Z 14–19 and 21–26 have two 1:2 ramps with a flat landing, both directions. One height per X,Z is fundamental. No downward raycast, arbitrary surface following or collision mesh import.
* The garden loop is a perimeter band at local X −16.45…24.55, Z −18.55…13.35 with four edge tests. Porch approach limits local |X+5| to 1.45 near the door. It stops at Z +6.74, world −238.26, 0.80 m south of D051's base datum and about 0.49 m from the wood front. This is a region rule, not a physical door collision. Crossing the threshold requires both navigation and geometry changes.
* src/navigation/journey.ts stores 2,505 ground-aware route samples between world Z 18 and −232.4. The guide moves at 4.25 m/s simulation time, looking ahead 8 m toward the endpoint. Pause, seek, reduced motion, switching to free walking and garden start remain exterior modes. Guided destination is the terrace, not the door. Saved URLs describe bookmarks or mode, not room state. Current interactions control the viewer only. No object picking, action prompt, inventory or door logic found.

| Scenario | Current support | Required capability if chosen |
|---|---|---|
| Door or outdoor/indoor transition | Blocked | Portal with clearance for leaf sweep, loaded target, valid spawn both ways, retained yaw and input focus, fallback on failure |
| Flat corridors, rooms, furniture | Walking math reusable, interior rejected | Per-floor obstacles or navigation polygons, body radius and height, wall sliding, guard against thin wall tunneling and near-plane leaks |
| Stair up/down and ramps | Exterior profile only | Explicit floor-linked stair volumes, continuous height support, landing transitions, overhead and guard checks |
| Tower or stacked rooms | Cannot distinguish two floors at one X,Z | Active room/level and connectivity, clearance along curves, deterministic floor choice on stair reversal |
| Furnishings, doors and other actions | No semantic object layer | Stable IDs independent of material batching, range/line-of-sight checks, keyboard and touch alternatives, animation and collider synchronization |
| Indoor views, map, reset, return | Manual diagnostic cameras only | Per-room camera limits, floor-aware bookmarks, defined reset/escape and return behavior, reliable reentry and accessible reduced motion |

No full physics engine is inherently required. A floor-aware kinematic controller can retain the feel of the existing walk. A navigation mesh can describe connectivity but needs explicit links and dynamic blocking. A collision engine increases geometry maintenance and runtime cost while supporting more irregular rooms. Preserve the approved exterior route and its tests in any future choice.

## Light and render contract

**Measured/configured.** WebGLRenderer with WebGL 2, antialias true, sRGB output, NoToneMapping (0), exposure 1. No environment map, postprocessing composer, global bloom, point light or spot light found. Sky sphere shader draws evening color and moon using viewing direction and camera Z. No clock or day/night toggle. HemisphereLight sky #b9caff / ground #cda6ca intensity 1.42 supplies global fill. One #ffddcf directional sun targets origin then (35,25,−240) beyond world Z −134. Offsets (−32,42,15) and (−34,33,40), intensities 1.23 and 1.78. PCF shadow map 2048² with ±48 m orthographic bounds, near .1 far 125, normal bias .035 and bias −.00018. Static shadow updates on initialization, load/zone and quality changes. Animation alone does not refresh it. Light mode disables shadows and pond reflection. Walking DPR cap 1 or .65 in software, Light .75, Balanced 1.5 and High 2 outside walking subject to device limit.

FogExp2 interpolates #63729e at .007 toward #98a8ca at .0046 during ascent, removed for map. Snow follows the camera after leaving town, with draw limits 1200/3100/4600. It has no roof exclusion. Castle architecture visible below Z −60, alpine firs below −65, glow below −70 outside plan, village visible when Z > −100 or camera points sufficiently south. Pond Reflector 512×320, zero multisamples, partial ripple shader, eligible between Z −275 and −128. Halos use additive sprites. Emission does not bounce or cast light. No dedicated indoor volume culling.

## Implications for design, not implemented

* Exterior hemisphere illumination ignores walls, static shadowing cannot isolate rooms, and lamps currently illuminate only their own faces. A lit chandelier or wall lamp can reuse the warm emission and halo appearance with baked diffuse pools or a limited local light set. Bound any flickering fireplace light to its room. Per-bulb dynamic shadows are costly.
* Windows block natural light. Transparent exterior glazing samples a procedural sky tint, without tracing. Through-dome moonlight needs a deliberate lighting direction, controlled shadow casters and exposure. Preserve night sightlines when balancing warm interiors. Test double-sided order and backward normals from inside glass.
* Exclude fog, precipitation and bright exterior fill from enclosed zones while retaining them in views outside. Layers alone do not isolate all light interactions in one renderer pass. Consider separate lighting passes, per-room lightmaps/probes and restrained transition blending. No automatic exposure bridge exists. Bright panels can clip under current tone mapping. Avoid changing the exterior globally.
* Indoors, a few baked or selectively updated shadow sources and environment probes are more predictable than a mirror camera in each room. Reflective surfaces must exclude recursive content and preserve doorway visibility. Recheck dark corners, shadow leaks, mobile quality degradation, glass over snow and adaptation on both traversal directions.


---
# Material and asset inventory

[Complete runtime register](inspection/materials.md) lists every observed material and direct map with color, roughness, metalness, transparency, side, emission, map references, dimensions and transfer space. [JSON](inspection/runtime.json) retains original numeric values, opacity and depth-write flags. M numbers identify objects by traversal order in this capture only. A name alone is not unique. Shader uniforms are separate from map slots.

## Castle finishes

Source paths below are relative to the project root. Unless specified, these are opaque MeshStandardMaterial, no maps or emissive contribution, roughness/metalness shown as R/M. Texture color uses sRGB, normal data NoColorSpace. All referenced castle images and village JPEG tiles are 512². Scalar channels are constants. No authored indoor lightmaps, AO or displacement sets found.

| IDs and surfaces | Implementation and source | Suitability |
|---|---|---|
| M111,113,114 limestone, tower, light stone | R/M .85/0. Material Maker ashlar albedo/normal PNG, normal scale .22. Shader mixes 51% lime tint into diffuse. 4 m planar repeat | Matching reveals and masonry. Check joints at arm's length |
| M130,131 modeled stone trim and shade | 1/0, flat tints f5debb and ab8873 | Trim accents. Recheck one-sided reverse faces |
| M112,136 blue slate | .55/0. Material Maker slate pair, .58 normal, 3 m pitch repeat | Exterior-facing roof only. Needs a separate underside |
| M115,118,119,121 plinth, rock, retaining, path | .85/0. Material Maker granite pair .47, 4 m. Rock tinted 88899c | Sills and stone flooring if scaled, avoid repeated external stains |
| M117,133 door panel/wood | .60/0. pinewood.jpg from village generator, 693d29 tint | Door finish, trim. Local box UVs differ from projected backing. Inspect grain direction |
| M116,132 iron and M135 gold | .42/.56 and .31/.52 | Rails, hinges, fittings. Reflections will need a probe or equivalent |
| M110 dome, pavilion and skylight | Custom ShaderMaterial. DoubleSide, transparency, depthWrite false, procedural cool reflection by direction with edge and highlight, alpha .29 + .42 edge + .18 highlight. No physical roughness, metalness, transmission, refraction or environment map | Preserves exterior read. Inspect back views, draw order, fog and reflections from both sides. No indoor pane stack yet |
| M134 windows and lamp faces | .18/0. Opaque b67d43 base, ff952e emission ×1.13 modulated per fragment by position. M128 additive point shader simulates glow | Reusable decorative lighting, cannot see through it or light adjacent geometry |
| M120,137 snow and M122 ice | Snow .96/0, ice .23/0 with M129 separate Reflector shader | Outdoor detail and view continuity only |
| M127 winter plants, M138–140 accents | Double-sided vertex color planting .76/0 with very dark emission, greenery/berries/pots 1/0 | Excellent conservatory reference. Batch includes outdoor plants |
| M141–143 walk, paving and crystal | 1/0 for platform and paving. Crystal .17/0 with 6bb3ff emission ×.36 | Existing terrace and decorative effects |
| Village plaster M2,23,25–34 | .82/0, sRGB lime.jpg, generated by art/scripts/maps.py. Village stone uses stone.jpg and stone-normal.jpg, paving uses cobble pair. Village normal Y handling differs | Plaster starting point. No dedicated castle plaster shader. Match UV and normal conventions per loader |

The imported castle uses src/world/masonry.ts to flatten indexed geometry, assign metre projections by face, cylindrical seam correction on spire/shafts and planar roof UVs, then install maps via name and tint tests. The three PNG pairs repeat with anisotropy 4. West tower and spire wrap four repeats per circumference, rotunda five. Metres per repeat vary with radius. No separate UV2 bake. Do not reuse these assumptions for custom furniture or packed interior UVs. src/world/surfaces.ts sets flipY false on village maps, while the castle loader uses its own texture instances. Material grouping by color means changing a common wood or glow batch could affect the entire estate.

## Material Maker status

**Verified installation.** Portable 1.7 at /workspace/.tools/material_maker_1_7_linux/material_maker.x86_64, SHA-256 dd6fc75a33a23b67dc83e0c2f91fab410db9c1393f9bf1a8c022b78e4fc27714. Version comes from pinned release provenance in docs/MATERIALS.md. The 4.7 banner belongs to Godot. Directories for 1.6 and 1.8 also exist. 1.8 previously crashed during export. Xvfb and Mesa runtime are local under /workspace/.tools/mm-runtime/usr. The project archive does not include those external executables. No install or graph change was needed.

**CLI verdict — output verified, unattended reliability failed.** A copy of ashlar.ptex in a new temporary directory was run on X11 :83 with llvmpipe and a private HOME using the 1.7 binary and arguments `--export-material --target Blender -o <new directory> --size 512 <copied ashlar.ptex>`. It emitted both 2048² PNGs matching the archived originals by SHA-256, then timed out at 65 s. A warm repeat in another fresh output directory exited 139 without a pair. See [log](inspection/cli.log), [digests](inspection/cli-hashes.txt), [repeat](inspection/warm.log). Audio fallback warnings accompanied the session. Cause of crash unverified. The historical three-graph export succeeded on some launches. Current full native batch was not retested. The independent offline rebuild compared **all six** deployed files byte for byte from approved original PNGs [successfully](inspection/maps.log). Gate promotion should require both process and file checks. Preserve the known outputs.

* Project skill .agents/skills/material-maker/SKILL.md exists with scripts/graphs.py for graph generation, maps.py for validation/downsampling and normal renormalization, verify.sh for offline comparison and check_invalid.py for negative tests. Future automatic discovery unverified.
* art/materials/{ashlar,granite,slate}.ptex → art/materials/exports/{name}_{albedo,normal}.png at 2048² → public/assets/castle/maps/ with same names at 512². Bricks and Perlin, Blend, Colorize and tangent normal output. OpenGL +Y. Editor not needed in browser. Installed doc/_sources/export and command_line describe Blender PNG/EXR and engine targets Godot, Unity and Unreal. Only PNG verified in this pipeline.
* Potential interior additions, subject to art direction — joinery panels, end grain, parquet, worn stair edges, woven rugs, fabric, leather, polished stone, brass patina, ceramic tile, soot, painted plaster, paper and books. Select scalar maps only for visible variation. Author no new surfaces until the design is chosen.

## Reusable asset register

The project register attributes shipped models and maps to original project sources. Package metadata declares ISC. No separate artwork license or external redistribution grant was independently established. Treat each row as project-owned for internal reuse pending rights confirmation for distribution. Three.js is MIT. Tools and runtimes retain their own licenses. No third-party asset downloads in this audit.

| Category | Original source → runtime format | Reuse limit |
|---|---|---|
| Castle masonry, arch, slate, towers, stone balcony slabs and glazing bars | art/scripts/moonpine.py → art/blender/moonpine-D.blend → public/assets/castle/moonpine-D.glb | Named edit sources, merged runtime solids. No hollow modular room kit |
| Windows, double doors, wooden leaves, rails, finials, lanterns and carved-looking trim | src/world/estate.ts → procedural Three BufferGeometry | Functions provide profiles. No hinge rig, logical IDs, aperture or independent object after merge |
| Pavilion greenery, stair urns, potted flowers, palms and baskets | src/world/winterGarden.ts and estate.ts → generated triangles | Fixed positions and scale, shared colored batch, no foliage collision |
| Lamps, halos, crystals, pond | estate.ts, winterLight.ts, lanternRoad.ts → meshes, points and shaders | Luminaire styling only. No emitted scene illumination |
| House/stall shells, counters, merchandise, holiday accents, timber | art/houses.json, art/scripts/{square,village,finishes}.py, art/blender/square.blend and square.glb → village/central.glb | Meshopt village prepared for distance. Individual props may require source extraction |
| Tree, garlands, gifts, benches, exterior lighting, shop signs and snowman | src/world/{festival,shopfronts,promenade,snowman,layout}.ts and village GLB | Four bench positions and outdoor props. No dedicated interior dining suite, beds or seating collection found |
| Landscape, trees, gate approach, bridge | kit.py → kit.glb, src/world/{approach,evergreen,lanternRoad,castle}.ts | Preserve for window vistas, avoid loading full detail everywhere |
| Surface library | maps.py in art/scripts, village JPEG tiles, castle PNGs and .ptex above | Review texel density and seam orientation in close views |
| Sound, characters and interactions | No shipped audio files, animated visitor rig or room interaction assets found in runtime | New rights and loading strategy needed if desired |

Additional likely gaps include door hardware as movable parts, jambs, interior stairs and guards, furnishings with collision proxies, fireplaces, books, drapes, chandelier assemblies, kitchen and table props, ceiling trim, acoustic zones and localized light data. These are inventory gaps, not an approved asset list.


---
# Gate F rendering baseline

**Measured in a software renderer.** Debian 13 x86-64 container, 2 CPU quota cores, 8 GiB memory limit, no /dev/dri, Chromium 156.0.8078.79 headless via Playwright 1.66.0. ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver). Local HTTP, fresh browser profile, production dist, 1100 × 720 pixels, DPR 1, Balanced, antialias on. These are forced render costs, not desktop game FPS. Camera coordinates and all five raw samples per viewpoint are in [views.json](inspection/views.json).

| View | Effective FPS | Mean ms | Range ms | Submit median ms | Calls | Triangles | Points | Geom¹ | Tex¹ |
|---|---|---|---|---|---|---|---|---|---|
| square | 0.234 | 4281 | 4102–4446 | 3.9 | 144 | 582670 | 5746 | 141 | 31 |
| approach | 0.218 | 4578 | 4120–4980 | 10.2 | 97 | 911972 | 7849 | 159 | 32 |
| entrance | 0.177 | 5646 | 4349–7405 | 6.7 | 35 | 398512 | 3909 | 159 | 32 |
| close | 0.303 | 3295 | 3222–3373 | 5.7 | 78 | 832194 | 7818 | 159 | 32 |
| aerial | 0.299 | 3345 | 3118–3585 | 6.3 | 102 | 940028 | 6828 | 159 | 32 |

¹ Renderer.info.memory cumulative allocated geometry and texture object counts, including prior views. Calls and triangles are per last warmed render, counters reset before each, including additional reflection draws when triggered. The whole loaded scene references 188 distinct geometry, 144 material and 34 direct texture objects across all views, including hidden groups. Material count per visible frame was not instrumented. [Runtime data](inspection/runtime.json) enumerates materials and map references.

## What the timer includes

[Probe](inspection/capture.mjs) exposes the current scene and camera in the intercepted script response for this Playwright page only. It submits one warm-up render, then five fixed-time updates with the normal scene update, renderer and a 1-pixel synchronous WebGL readback. Effective throughput equals 1000 divided by mean elapsed ms including readback, excluding animation frame waits, PNG encoding and the warm-up. Submit ends before readback and may still include driver stalls. Software mode normally idles when clean and freezes ambient animation. Real motion, window compositing, shadow rebuilds on zone changes, first draw compilation and hardware GPU time are outside this benchmark. Few draws can still be slow at the porch where close opaque and blended surfaces fill the viewport. Software rasterization and synchronization dominate these timings. Shader cost, overdraw and individual CPU/GPU contributions were not profiled independently.

Cold local navigation to first square render submission took 3.65 s and castle-ready flag 10.33 s. Second fresh run reached those markers at 3.01 and 11.64 s. These are browser performance.now markers from navigation start under route interception, not network SLAs or paint completion.

## Size and memory

| Deployed file | Bytes |
|---|---|
| assets/castle/maps/ashlar_albedo.png | 151891 |
| assets/castle/maps/ashlar_normal.png | 227319 |
| assets/castle/maps/granite_albedo.png | 148813 |
| assets/castle/maps/granite_normal.png | 223368 |
| assets/castle/maps/slate_albedo.png | 140184 |
| assets/castle/maps/slate_normal.png | 241837 |
| assets/castle/moonpine-D.glb | 693812 |
| assets/castle-V57Iv-Qr.js | 30879 |
| assets/index-CvzMzh4L.css | 5016 |
| assets/index-CwfHyUMa.js | 723842 |
| assets/kit.glb | 31896 |
| assets/village/central.glb | 4464972 |
| assets/village/cobble-normal.jpg | 50280 |
| assets/village/cobble.jpg | 68016 |
| assets/village/lime.jpg | 76457 |
| assets/village/pinewood.jpg | 50130 |
| assets/village/stone-normal.jpg | 24444 |
| assets/village/stone.jpg | 62647 |
| index.html | 3983 |

The production JS total is 754,721 bytes, about 204.46 kB gzip across main and lazy castle chunks per the build log. Main alone exceeds the 500 kB advisory. Original GLBs, maps, local logs and the offline tools have different lifetimes. Only dist is served.

**Estimate** 22.50 MiB of direct texture objects, summing width × height × 4 bytes × 4/3 for generated mip chains across the runtime list. Includes repeated loaders and canvas labels, excludes driver sharing, uniforms, cubemaps, render targets, framebuffers, multisampling, depth, shadows and geometry buffers. The six castle maps contribute 8 MiB. A 2048² 32-bit depth surface alone would add 16 MiB. Actual VRAM is NOT VERIFIED.

## Budget assessment

Historical project targets are 60 FPS desktop at 1080p (16.7 ms), 30 reduced (33.3 ms), 250 typical / 400 complex calls, 1–2 M visible triangles / 3 M peak and 512 MiB active textures. Earlier Gate E garden north view recorded 276 calls and 1.66 M submitted triangles, including passes. The new inside-glass probe recorded 271 calls even before adding rooms. Prior and current views, passes and resolutions differ. No defensible guaranteed extra frame time or memory budget follows. Do not subtract this table from target caps and spend the difference.

Prefer local room groups with visibility controlled by openings, shared textures and deferred neighboring loads. A monolithic scene simplifies camera continuity but draws hidden groups behind walls because frustum culling alone cannot reject them. Groups alone save submissions, not residency. Streaming reduces memory but adds stalls and retry/disposal complexity. Conservative doorway visibility can keep through-views and reflected neighbors while avoiding broad GPU occlusion queries. Keep a coarse exterior visible through glazing. Measure loaded and cold transitions, worst through-views, memory after repeat visits, 95th/99th percentile frame time and light counts on target devices before setting room budgets. No hardware, Safari, Edge, physical touch or uninterrupted real-time route certification here.


---
# Actual render catalogue

All are production WebGL canvas captures with no HUD. Eye and target are world XYZ in metres. Last column is vertical field of view in degrees. Each link resolves from the audit root. A diagnostic pose does not imply visitor access. The only supported sky is winter evening.

| Image | Eye | Target | FOV |
|---|---|---|---|
| [square](screenshots/square.png) | 5, 9.5, 21 | 0, 5.7, 0 | 60 |
| [approach](screenshots/approach.png) | 30, 21.65, -174 | 36, 31, -245 | 43 |
| [entrance](screenshots/entrance.png) | 30, 26.65, -233 | 30, 26.95, -239.1 | 54 |
| [close](screenshots/close.png) | 28, 32, -213 | 31, 35, -238 | 58 |
| [aerial](screenshots/aerial.png) | 101, 88, -175 | 37, 23, -233 | 46 |
| [front](screenshots/front.png) | 39, 34, -185 | 39, 32, -245 | 39 |
| [rear](screenshots/rear.png) | 39, 42, -323 | 39, 32, -245 | 31 |
| [left](screenshots/left.png) | -19, 38, -245 | 36, 32, -245 | 43 |
| [right](screenshots/right.png) | 96, 37, -244 | 39, 32, -244 | 43 |
| [main-gable](screenshots/main-gable.png) | 35, 36, -217 | 35, 36, -239 | 51 |
| [left-spire](screenshots/left-spire.png) | 13, 39, -223 | 25.35, 40, -240.4 | 61 |
| [glass-tower](screenshots/glass-tower.png) | 56, 41, -222 | 45.3, 40, -240.6 | 50 |
| [glass-room](screenshots/glass-room.png) | 52, 27.4, -230.5 | 51.6, 28.1, -241 | 48 |
| [evening](screenshots/evening.png) | 72.2, 28.6, -167.42 | 47.85, 30.45, -211.05 | 24.55 |
| [from-square](screenshots/from-square.png) | 0, 1.65, -14 | 35, 37, -245 | 42 |
| [inside-hall](screenshots/inside-hall.png) | 35, 26.65, -242 | 35, 27, -251 | 78 |
| [inside-glass](screenshots/inside-glass.png) | 51.6, 27, -240.5 | 52, 28, -234 | 80 |
| [inside-dome](screenshots/inside-dome.png) | 45.3, 42, -240.6 | 44, 44, -236 | 85 |
| [inside-west](screenshots/inside-west.png) | 25.35, 31, -240.4 | 25.35, 31, -235 | 80 |
| [inside-pavilion](screenshots/inside-pavilion.png) | 53.55, 27.1, -239.7 | 50.2, 27.7, -242 | 85 |
| [spire-detail](screenshots/spire-detail.png) | 18, 43, -229 | 25.35, 44, -240.4 | 56 |
| [square-telephoto](screenshots/square-telephoto.png) | 0, 1.65, -14 | 36, 36, -245 | 9 |


---
# Measured GLB component schedule

World XYZ metres. Baked mesh axes, zero Euler rotation. Centers are box midpoints, not pivots. Last column is estimated ground envelope with 30 cm inset, 2.4 m height before overlap. A dash assigns no separate room. See the survey for attachments, access and limits.

| ID | Name | World center | W × H × D | Min | Max | Geometry | m² |
|---|---|---|---|---|---|---|---|
| 0 | North hall | 36, 32.675, -248.65 | 16.2 × 15.35 × 10.5 | 27.9, 25, -253.9 | 44.1, 40.35, -243.4 | gable prism | 154.44 |
| 1 | North hall • slate | 36, 38.025, -248.65 | 16.92 × 5.07 × 11.22 | 27.54, 35.49, -254.26 | 44.46, 40.56, -243.04 | folded slate cap | — |
| 2 | West residence | 29.7, 32.275, -244.7 | 8.4 × 14.55 × 11 | 25.5, 25, -250.2 | 33.9, 39.55, -239.2 | gable prism | 81.12 |
| 3 | West residence • slate | 29.7, 37.25, -244.7 | 9.12 × 5.02 × 11.72 | 25.14, 34.74, -250.56 | 34.26, 39.76, -238.84 | folded slate cap | — |
| 4 | Main gable | 35, 34.195, -243.8 | 6.4 × 18.39 × 12.4 | 31.8, 25, -250 | 38.2, 43.39, -237.6 | gable prism | 68.44 |
| 5 | Main gable • slate | 35, 40.245, -243.8 | 7.32 × 6.71 × 13.32 | 31.34, 36.89, -250.46 | 38.66, 43.6, -237.14 | folded slate cap | — |
| 6 | Garden gallery | 41.75, 32.5, -245.1 | 8.9 × 15 × 10 | 37.3, 25, -250.1 | 46.2, 40, -240.1 | gable prism | 78.02 |
| 7 | Garden gallery • slate | 41.75, 37.75, -245.1 | 9.62 × 4.92 × 10.72 | 36.94, 35.29, -250.46 | 46.56, 40.21, -239.74 | folded slate cap | — |
| 8 | East crosswing | 48.2, 32.275, -247.85 | 7.6 × 14.55 × 11.7 | 44.4, 25, -253.7 | 52, 39.55, -242 | gable prism | 77.7 |
| 9 | East crosswing • slate | 48.2, 37.425, -247.85 | 8.32 × 4.67 × 12.42 | 44.04, 35.09, -254.06 | 52.36, 39.76, -241.64 | folded slate cap | — |
| 10 | East gable | 50.2, 32.21, -246.55 | 5.85 × 14.42 × 6.75 | 47.275, 25, -249.925 | 53.125, 39.42, -243.175 | gable prism | 32.55 |
| 11 | East gable • slate | 50.2, 37.28, -246.55 | 6.57 × 4.7 × 7.47 | 46.915, 34.93, -250.285 | 53.485, 39.63, -242.815 | folded slate cap | — |
| 12 | Rear gable | 36.2, 33.95, -253.05 | 7.3 × 17.9 × 8.05 | 32.55, 25, -257.075 | 39.85, 42.9, -249.025 | gable prism | 49.58 |
| 13 | Rear gable • slate | 36.2, 39.775, -253.05 | 8.02 × 6.67 × 8.77 | 32.19, 36.44, -257.435 | 40.21, 43.11, -248.665 | folded slate cap | — |
| 14 | North bay | 36.2, 27, -256 | 5.9 × 4 × 5.9 | 33.25, 25, -258.95 | 39.15, 29, -253.05 | lathed or faceted mass | 21.1 |
| 15 | North balcony slab | 36.2, 29.16, -256 | 6.36 × 0.32 × 6.36 | 33.02, 29, -259.18 | 39.38, 29.32, -252.82 | lathed or faceted mass | — |
| 16 | Garden bay | 40.38, 29.41, -240.09 | 5.0172 × 8.82 × 5.8308 | 37.8714, 25, -243.005 | 42.8886, 33.82, -237.175 | lathed or faceted mass | 16.17 |
| 17 | Bay balcony slab | 40.38, 29.025, -240.09 | 5.6048 × 0.25 × 6.696 | 37.5776, 28.9, -243.438 | 43.1824, 29.15, -236.742 | lathed or faceted mass | — |
| 18 | Gable balcony slab | 35, 29.025, -237.13 | 3.35 × 0.25 × 1.1 | 33.325, 28.9, -237.68 | 36.675, 29.15, -236.58 | box or joined extrusions | — |
| 19 | Bay balcony slab.001 | 40.38, 33.675, -240.09 | 5.6048 × 0.25 × 6.696 | 37.5776, 33.55, -243.438 | 43.1824, 33.8, -236.742 | lathed or faceted mass | — |
| 20 | Gable balcony slab.001 | 35, 33.675, -237.13 | 4.64 × 0.25 × 1.1 | 32.68, 33.55, -237.68 | 37.32, 33.8, -236.58 | box or joined extrusions | — |
| 21 | Main chimney | 38.95, 39.1, -244.75 | 1.18 × 8.2 × 1.32 | 38.36, 35, -245.41 | 39.54, 43.2, -244.09 | box or joined extrusions | — |
| 22 | North chimney | 30.1, 38.8, -251.4 | 0.94 × 7.6 × 1 | 29.63, 35, -251.9 | 30.57, 42.6, -250.9 | box or joined extrusions | — |
| 23 | West round tower | 25.35, 32.62, -240.4 | 5.7 × 15.24 × 5.7 | 22.5, 25, -243.25 | 28.2, 40.24, -237.55 | lathed or faceted mass | 13.64 |
| 24 | Spire | 25.35, 44.695, -240.4 | 5.84 × 8.91 × 5.84 | 22.43, 40.24, -243.32 | 28.27, 49.15, -237.48 | lathed or faceted mass | — |
| 25 | West balcony slab | 25.35, 33.055, -238.32 | 3.32 × 0.27 × 2.656 | 23.69, 32.92, -239.648 | 27.01, 33.19, -236.992 | lathed or faceted mass | — |
| 26 | Rotunda | 45.3, 32.66, -240.6 | 6.28 × 15.32 × 6.28 | 42.16, 25, -243.74 | 48.44, 40.32, -237.46 | lathed or faceted mass | 19.57 |
| 27 | East balcony slab | 45.3, 31.125, -238.19 | 3.12 × 0.25 × 2.5584 | 43.74, 31, -239.469 | 46.86, 31.25, -236.911 | lathed or faceted mass | — |
| 28 | Dome mullion | 45.3, 43.227, -240.6 | 6.15723 × 5.81657 × 6.15723 | 42.2214, 40.3187, -243.679 | 48.3786, 46.1353, -237.521 | joined rod frames | — |
| 29 | Dome glass | 45.3, 43.2088, -240.6 | 6.08 × 5.77757 × 6.08 | 42.26, 40.32, -243.64 | 48.34, 46.0976, -237.56 | open glazing skin | — |
| 30 | Dome rim | 45.3, 43.2088, -240.6 | 6.18183 × 5.88261 × 6.18183 | 42.2091, 40.2675, -243.691 | 48.3909, 46.1501, -237.509 | joined rod frames | — |
| 31 | Crown cap | 45.3, 46.2688, -240.6 | 0.8 × 0.42243 × 0.8 | 44.9, 46.0576, -241 | 45.7, 46.48, -240.2 | lathed or faceted mass | — |
| 32 | Pavilion base | 51.6, 25.16, -240.5 | 9.28 × 0.32 × 9.28 | 46.96, 25, -245.14 | 56.24, 25.32, -235.86 | lathed or faceted mass | — |
| 33 | Conservatory mullion | 51.7717, 28.2274, -240.5 | 8.75397 × 5.81485 × 9.09727 | 47.3947, 25.32, -245.049 | 56.1486, 31.1349, -235.951 | joined rod frames | — |
| 34 | Conservatory glass | 51.6433, 28.21, -240.5 | 8.93334 × 5.78 × 9.02 | 47.1767, 25.32, -245.01 | 56.11, 31.1, -235.99 | open glazing skin | — |
| 35 | Conservatory rim | 51.6444, 28.21, -240.5 | 9.03295 × 5.88504 × 9.12183 | 47.128, 25.2675, -245.061 | 56.1609, 31.1525, -235.939 | joined rod frames | — |
| 36 | Skylight | 51.6, 31.13, -240.5 | 3.3 × 0.06 × 3.3 | 49.95, 31.1, -242.15 | 53.25, 31.16, -238.85 | lathed or faceted mass | — |
| 37 | Door allowance | 30, 26.71, -239.145 | 2.42 × 3.42 × 0.17 | 28.79, 25, -239.23 | 31.21, 28.42, -239.06 | box or joined extrusions | — |
| 38 | Portico pier | 27.82, 26.93, -238.79 | 0.74 × 3.86 × 0.76 | 27.45, 25, -239.17 | 28.19, 28.86, -238.41 | box or joined extrusions | — |
| 39 | Portico pier.001 | 27.82, 26.93, -233.83 | 0.74 × 3.86 × 0.76 | 27.45, 25, -234.21 | 28.19, 28.86, -233.45 | box or joined extrusions | — |
| 40 | Arcade side mass | 27.82, 28.805, -236.32 | 0.74 × 0.47 × 5.76 | 27.45, 28.57, -239.2 | 28.19, 29.04, -233.44 | box or joined extrusions | — |
| 41 | Portico pier.002 | 32.18, 26.93, -238.79 | 0.74 × 3.86 × 0.76 | 31.81, 25, -239.17 | 32.55, 28.86, -238.41 | box or joined extrusions | — |
| 42 | Portico pier.003 | 32.18, 26.93, -233.83 | 0.74 × 3.86 × 0.76 | 31.81, 25, -234.21 | 32.55, 28.86, -233.45 | box or joined extrusions | — |
| 43 | Arcade side mass.001 | 32.18, 28.805, -236.32 | 0.74 × 0.47 × 5.76 | 31.81, 28.57, -239.2 | 32.55, 29.04, -233.44 | box or joined extrusions | — |
| 44 | Porch passage | 30, 28.095, -233.83 | 3.62 × 2.01 × 0.76 | 28.19, 27.09, -234.21 | 31.81, 29.1, -233.45 | arched extrusion | — |
| 45 | Entry gable | 30, 29.92, -236.345 | 5.1 × 1.8 × 5.79 | 27.45, 29.02, -239.24 | 32.55, 30.82, -233.45 | gable prism | — |
| 46 | Entry gable • slate | 30, 29.98, -236.345 | 5.76 × 2.1 × 6.45 | 27.12, 28.93, -239.57 | 32.88, 31.03, -233.12 | folded slate cap | — |
| 47 | Upper escarpment | 38, 11.945, -245.5 | 40 × 24.49 × 29 | 18, -0.3, -260 | 58, 24.19, -231 | box or joined extrusions | — |
| 48 | Terrace edge | 38, 24.5, -245.5 | 40 × 0.62 × 29 | 18, 24.19, -260 | 58, 24.81, -231 | box or joined extrusions | — |
| 49 | Upper terrace | 38, 24.905, -245.5 | 40 × 0.19 × 29 | 18, 24.81, -260 | 58, 25, -231 | box or joined extrusions | — |
| 50 | Lower escarpment | 38, 9.665, -220 | 40 × 19.93 × 22 | 18, -0.3, -231 | 58, 19.63, -209 | box or joined extrusions | — |
| 51 | Pond terrace | 38, 19.815, -220 | 40 × 0.37 × 22 | 18, 19.63, -231 | 58, 20, -209 | box or joined extrusions | — |
| 52 | Processional route | 30, 20.012, -214 | 4.4 × 0.024 × 10 | 27.8, 20, -219 | 32.2, 20.024, -209 | box or joined extrusions | — |
| 53 | Porch landing | 30, 25.0125, -235 | 4.2 × 0.025 × 8 | 27.9, 25, -239 | 32.1, 25.025, -231 | box or joined extrusions | — |
| 54 | Stair mass | 30, 22.475, -225 | 4.35 × 5.05 × 12 | 27.825, 19.95, -231 | 32.175, 25, -219 | joined stair boxes | — |
| 55 | Landing | 30, 21.225, -225 | 4.35 × 2.55 × 2 | 27.825, 19.95, -226 | 32.175, 22.5, -224 | box or joined extrusions | — |
| 56 | Stair cheek | 30, 22.72, -225 | 5.15 × 5.52 × 12 | 27.425, 19.96, -231 | 32.575, 25.48, -219 | box or joined extrusions | — |
| 57 | Landing cheek | 27.67, 21.49, -225 | 0.49 × 2.98 × 2 | 27.425, 20, -226 | 27.915, 22.98, -224 | box or joined extrusions | — |
| 58 | Landing cheek.001 | 32.33, 21.49, -225 | 0.49 × 2.98 × 2 | 32.085, 20, -226 | 32.575, 22.98, -224 | box or joined extrusions | — |
| 59 | Pond footprint | 45.2, 20.0255, -221.2 | 15.8 × 0.051 × 12.4 | 37.3, 20, -227.4 | 53.1, 20.051, -215 | lathed or faceted mass | — |


---
# Opening index

XYZ in world metres at nominal sill center. Yaw in degrees from south toward east. IDs include doors. All are blind applied panels. See JSON for actual lit face, floor hypothesis and material.

| ID | Host | Kind | World XYZ | W × H | Yaw | Local sill–apex | Overlap flag |
|---|---|---|---|---|---|---|---|
| W001 | West round tower | window | 25.35, 26.3, -238.02 | 0.8 × 2.09 | 0.0 | 1.3–3.39 |  |
| W002 | West round tower | window | 25.35, 29.76, -238.02 | 0.8 × 2.09 | 0.0 | 4.76–6.85 |  |
| W003 | West round tower | window | 25.35, 33.54, -238.02 | 0.8 × 2.09 | 0.0 | 8.54–10.63 |  |
| W004 | West round tower | window | 25.35, 38.22, -237.78 | 0.46 × 1.12 | 0.0 | 13.22–14.34 |  |
| W005 | West round tower | window | 26.7489, 29.76, -238.475 | 0.8 × 2.09 | 36.0 | 4.76–6.85 |  |
| W006 | West round tower | window | 26.7489, 33.54, -238.475 | 0.8 × 2.09 | 36.0 | 8.54–10.63 |  |
| W007 | West round tower | window | 26.89, 38.22, -238.28 | 0.46 × 1.12 | 36.0 | 13.22–14.34 |  |
| W008 | West round tower | window | 23.9511, 26.3, -242.325 | 0.8 × 2.09 | 216.0 | 1.3–3.39 |  |
| W009 | West round tower | window | 23.9511, 29.76, -242.325 | 0.8 × 2.09 | 216.0 | 4.76–6.85 |  |
| W010 | West round tower | window | 23.9511, 33.54, -242.325 | 0.8 × 2.09 | 216.0 | 8.54–10.63 |  |
| W011 | West round tower | window | 23.81, 38.22, -242.52 | 0.46 × 1.12 | 216.0 | 13.22–14.34 |  |
| W012 | West round tower | window | 22.8582, 38.22, -241.21 | 0.46 × 1.12 | 252.0 | 13.22–14.34 |  |
| W013 | West round tower | window | 23.0865, 26.3, -239.665 | 0.8 × 2.09 | 288.0 | 1.3–3.39 |  |
| W014 | West round tower | window | 23.0865, 29.76, -239.665 | 0.8 × 2.09 | 288.0 | 4.76–6.85 |  |
| W015 | West round tower | window | 23.0865, 33.54, -239.665 | 0.8 × 2.09 | 288.0 | 8.54–10.63 |  |
| W016 | West round tower | window | 22.8582, 38.22, -239.59 | 0.46 × 1.12 | 288.0 | 13.22–14.34 |  |
| W017 | West round tower | window | 23.9511, 26.3, -238.475 | 0.8 × 2.09 | 324.0 | 1.3–3.39 |  |
| W018 | West round tower | window | 23.9511, 29.76, -238.475 | 0.8 × 2.09 | 324.0 | 4.76–6.85 |  |
| W019 | West round tower | window | 23.9511, 33.54, -238.475 | 0.8 × 2.09 | 324.0 | 8.54–10.63 |  |
| W020 | West round tower | window | 23.81, 38.22, -238.28 | 0.46 × 1.12 | 324.0 | 13.22–14.34 |  |
| W021 | Rotunda | window | 45.3, 26.25, -237.81 | 1.06 × 2.36 | 0.0 | 1.25–3.61 |  |
| W022 | Rotunda | window | 45.3, 31.44, -237.81 | 1.06 × 2.36 | 0.0 | 6.44–8.8 |  |
| W023 | Rotunda | window | 45.3, 36.43, -237.81 | 0.83 × 2.36 | 0.0 | 11.43–13.79 |  |
| W024 | Rotunda | window | 46.9399, 26.25, -238.343 | 1.06 × 2.36 | 36.0 | 1.25–3.61 |  |
| W025 | Rotunda | window | 46.9399, 31.44, -238.343 | 1.06 × 2.36 | 36.0 | 6.44–8.8 |  |
| W026 | Rotunda | window | 46.9399, 36.43, -238.343 | 0.83 × 2.36 | 36.0 | 11.43–13.79 |  |
| W027 | Rotunda | window | 47.9534, 36.43, -239.738 | 0.83 × 2.36 | 72.0 | 11.43–13.79 |  |
| W028 | Rotunda | window | 42.6465, 26.25, -239.738 | 1.06 × 2.36 | 288.0 | 1.25–3.61 | buried in garden bay |
| W029 | Rotunda | window | 42.6465, 31.44, -239.738 | 1.06 × 2.36 | 288.0 | 6.44–8.8 | buried in garden bay |
| W030 | Rotunda | window | 42.6465, 36.43, -239.738 | 0.83 × 2.36 | 288.0 | 11.43–13.79 |  |
| W031 | Rotunda | window | 43.6601, 26.25, -238.343 | 1.06 × 2.36 | 324.0 | 1.25–3.61 |  |
| W032 | Rotunda | window | 43.6601, 31.44, -238.343 | 1.06 × 2.36 | 324.0 | 6.44–8.8 |  |
| W033 | Main gable | window | 34.36, 25.78, -237.59 | 1 × 2.52 | 0.0 | 0.78–3.3 |  |
| W034 | Main gable | window | 35.64, 25.78, -237.59 | 1 × 2.52 | 0.0 | 0.78–3.3 |  |
| W035 | Main gable | window | 34.36, 29.47, -237.59 | 1 × 2.52 | 0.0 | 4.47–6.99 |  |
| W036 | Main gable | window | 35.64, 29.47, -237.59 | 1 × 2.52 | 0.0 | 4.47–6.99 |  |
| W037 | Main gable | window | 34.36, 34.02, -237.59 | 1 × 2.52 | 0.0 | 9.02–11.54 |  |
| W038 | Main gable | window | 35.64, 34.02, -237.59 | 1 × 2.52 | 0.0 | 9.02–11.54 |  |
| W039 | Main gable | window | 34.36, 37.84, -237.59 | 1 × 2.17 | 0.0 | 12.84–15.01 |  |
| W040 | Main gable | window | 35.64, 37.84, -237.59 | 1 × 2.17 | 0.0 | 12.84–15.01 |  |
| W041 | West residence | window | 28.9, 30.96, -239.19 | 0.87 × 1.62 | 0.0 | 5.96–7.58 |  |
| W042 | West residence | window | 28.9, 33.14, -239.19 | 0.87 × 1.62 | 0.0 | 8.14–9.76 |  |
| W043 | West residence | window | 30.76, 30.96, -239.19 | 0.87 × 1.62 | 0.0 | 5.96–7.58 |  |
| W044 | West residence | window | 30.76, 33.14, -239.19 | 0.87 × 1.62 | 0.0 | 8.14–9.76 |  |
| W045 | Garden bay | window | 38.5026, 25.4, -237.966 | 1.14 × 2.78 | 315.0 | 0.4–3.18 | partial main gable overlap |
| W046 | Garden bay | window | 38.5026, 29.57, -237.966 | 1.23 × 3.13 | 315.0 | 4.57–7.7 | partial main gable overlap |
| W047 | Garden bay | window | 40.38, 25.4, -237.177 | 1.14 × 2.78 | 0.0 | 0.4–3.18 |  |
| W048 | Garden bay | window | 40.38, 29.57, -237.177 | 1.23 × 3.13 | 0.0 | 4.57–7.7 |  |
| W049 | Garden bay | window | 42.2574, 25.4, -237.966 | 1.14 × 2.78 | 45.0 | 0.4–3.18 |  |
| W050 | Garden bay | window | 42.2574, 29.57, -237.966 | 1.23 × 3.13 | 45.0 | 4.57–7.7 |  |
| D051 | Door allowance | double door motif | 30, 25.04, -239.06 | 2.42 × 3.4 | 0.0 | 0.04–3.44 |  |
| W052 | Spire | dormer | 23.7642, 40.73, -238.592 | 0.71 × 1.59 | 318.747 | 15.73–17.32 |  |
| W053 | Spire | dormer | 26.8245, 40.73, -238.5 | 0.71 × 1.59 | 37.8152 | 15.73–17.32 |  |
| W054 | Spire | dormer | 27.1434, 40.73, -242.002 | 0.71 × 1.59 | 131.7803 | 15.73–17.32 |  |
| W055 | Spire | dormer | 23.8785, 40.73, -242.302 | 0.71 × 1.59 | 217.724 | 15.73–17.32 |  |
| W056 | West residence | dormer | 29.24, 35.56, -239.525 | 0.71 × 1.59 | 0.0 | 10.56–12.15 |  |
| W057 | Garden gallery | dormer | 40.68, 36.01, -240.285 | 0.71 × 1.59 | 0.0 | 11.01–12.6 |  |
| W058 | Main gable | dormer | 38.125, 37.98, -241.22 | 0.71 × 1.59 | 90.0 | 12.98–14.57 |  |
| W059 | Main gable | dormer | 31.855, 37.95, -241.41 | 0.71 × 1.59 | 270.0 | 12.95–14.54 |  |
| W060 | Rear gable | window | 37.34, 29.6, -257.08 | 1.28 × 2.35 | 180.0 | 4.6–6.95 |  |
| W061 | Rear gable | window | 35.06, 29.6, -257.08 | 1.28 × 2.35 | 180.0 | 4.6–6.95 |  |
| W062 | Rear gable | window | 37.34, 33.15, -257.08 | 1.28 × 2.35 | 180.0 | 8.15–10.5 |  |
| W063 | Rear gable | window | 35.06, 33.15, -257.08 | 1.28 × 2.35 | 180.0 | 8.15–10.5 |  |
| W064 | Rear gable | window | 37.34, 37.22, -257.08 | 1.28 × 2.35 | 180.0 | 12.22–14.57 |  |
| W065 | Rear gable | window | 35.06, 37.22, -257.08 | 1.28 × 2.35 | 180.0 | 12.22–14.57 |  |
| W066 | East gable | window | 53.13, 25.84, -245.11 | 1.18 × 2.12 | 90.0 | 0.84–2.96 |  |
| W067 | East gable | window | 53.13, 25.84, -247.99 | 1.18 × 2.12 | 90.0 | 0.84–2.96 |  |
| W068 | East gable | window | 53.13, 29.39, -245.11 | 1.18 × 2.12 | 90.0 | 4.39–6.51 |  |
| W069 | East gable | window | 53.13, 29.39, -247.99 | 1.18 × 2.12 | 90.0 | 4.39–6.51 |  |
| W070 | East gable | window | 53.13, 32.62, -245.11 | 1.18 × 2.12 | 90.0 | 7.62–9.74 |  |
| W071 | East gable | window | 53.13, 32.62, -247.99 | 1.18 × 2.12 | 90.0 | 7.62–9.74 |  |
| W072 | East gable | window | 53.13, 35.73, -246.55 | 1.2 × 2.05 | 90.0 | 10.73–12.78 |  |
| W073 | West residence | window | 25.49, 25.84, -247.22 | 1.18 × 2.12 | 270.0 | 0.84–2.96 |  |
| W074 | West residence | window | 25.49, 25.84, -243.78 | 1.18 × 2.12 | 270.0 | 0.84–2.96 |  |
| W075 | West residence | window | 25.49, 29.39, -247.22 | 1.18 × 2.12 | 270.0 | 4.39–6.51 |  |
| W076 | West residence | window | 25.49, 29.39, -243.78 | 1.18 × 2.12 | 270.0 | 4.39–6.51 |  |
| W077 | West residence | window | 25.49, 32.62, -247.22 | 1.18 × 2.12 | 270.0 | 7.62–9.74 |  |
| W078 | West residence | window | 25.49, 32.62, -243.78 | 1.18 × 2.12 | 270.0 | 7.62–9.74 |  |
| W079 | West residence | window | 25.49, 35.73, -245.5 | 1.2 × 2.05 | 270.0 | 10.73–12.78 |  |
| W080 | East crosswing | window | 49.92, 25.84, -253.71 | 1.18 × 2.12 | 180.0 | 0.84–2.96 |  |
| W081 | East crosswing | window | 46.48, 25.84, -253.71 | 1.18 × 2.12 | 180.0 | 0.84–2.96 |  |
| W082 | East crosswing | window | 49.92, 29.39, -253.71 | 1.18 × 2.12 | 180.0 | 4.39–6.51 |  |
| W083 | East crosswing | window | 46.48, 29.39, -253.71 | 1.18 × 2.12 | 180.0 | 4.39–6.51 |  |
| W084 | East crosswing | window | 49.92, 32.62, -253.71 | 1.18 × 2.12 | 180.0 | 7.62–9.74 |  |
| W085 | East crosswing | window | 46.48, 32.62, -253.71 | 1.18 × 2.12 | 180.0 | 7.62–9.74 |  |
| W086 | East crosswing | window | 48.2, 35.73, -253.71 | 1.2 × 2.05 | 180.0 | 10.73–12.78 |  |
| W087 | East crosswing | window | 49.76, 25.84, -241.99 | 1.18 × 2.12 | 0.0 | 0.84–2.96 |  |
| W088 | East crosswing | window | 49.76, 29.39, -241.99 | 1.18 × 2.12 | 0.0 | 4.39–6.51 |  |
| W089 | East crosswing | window | 49.76, 32.62, -241.99 | 1.18 × 2.12 | 0.0 | 7.62–9.74 |  |
| W090 | East crosswing | window | 48.2, 35.73, -241.99 | 1.2 × 2.05 | 0.0 | 10.73–12.78 | partial rotunda overlap |
| W091 | North hall | window | 43.4, 25.9, -253.92 | 1.06 × 2.2 | 180.0 | 0.9–3.1 |  |
| W092 | North hall | window | 43.4, 29.35, -253.92 | 1.06 × 2.2 | 180.0 | 4.35–6.55 |  |
| W093 | North hall | window | 43.4, 32.72, -253.92 | 1.06 × 2.2 | 180.0 | 7.72–9.92 |  |
| W094 | North hall | window | 41.05, 25.9, -253.92 | 1.06 × 2.2 | 180.0 | 0.9–3.1 |  |
| W095 | North hall | window | 41.05, 29.35, -253.92 | 1.06 × 2.2 | 180.0 | 4.35–6.55 |  |
| W096 | North hall | window | 41.05, 32.72, -253.92 | 1.06 × 2.2 | 180.0 | 7.72–9.92 |  |
| W097 | North hall | window | 31.35, 25.9, -253.92 | 1.06 × 2.2 | 180.0 | 0.9–3.1 |  |
| W098 | North hall | window | 31.35, 29.35, -253.92 | 1.06 × 2.2 | 180.0 | 4.35–6.55 |  |
| W099 | North hall | window | 31.35, 32.72, -253.92 | 1.06 × 2.2 | 180.0 | 7.72–9.92 |  |
| W100 | North hall | window | 28.83, 25.9, -253.92 | 1.06 × 2.2 | 180.0 | 0.9–3.1 |  |
| W101 | North hall | window | 28.83, 29.35, -253.92 | 1.06 × 2.2 | 180.0 | 4.35–6.55 |  |
| W102 | North hall | window | 28.83, 32.72, -253.92 | 1.06 × 2.2 | 180.0 | 7.72–9.92 |  |
| W103 | North hall | dormer | 31.4, 36.33, -253.575 | 0.71 × 1.59 | 180.0 | 11.33–12.92 |  |
| W104 | North hall | dormer | 41.76, 36.33, -253.575 | 0.71 × 1.59 | 180.0 | 11.33–12.92 |  |
| D105 | North bay | double door motif | 37.8601, 25.28, -258.426 | 1.07 × 2.8 | 145.6225 | 0.28–3.08 |  |
| D106 | North bay | double door motif | 36.2, 25.28, -258.94 | 1.07 × 2.8 | 180.0 | 0.28–3.08 |  |
| D107 | North bay | double door motif | 34.5399, 25.28, -258.426 | 1.07 × 2.8 | 214.3775 | 0.28–3.08 |  |


---
# Runtime schedule

M numbers are inspection identifiers in traversal order. Standard = MeshStandardMaterial. R/M = roughness / metalness. F = front, D = double, B = back. Texture IDs appear below. Normal is X scale. See parent inventory for shader overrides.

| ID | Role | Name | Type | sRGB tint | R / M | Side | Transparent | Maps | Normal | Emission × intensity |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 | World |  | Standard | ffffff | 0.95 / 0 | F | False | {} | 1 | 000000 × 1 |
| 1 | World | stone | Standard | 9a8786 | 0.82 / 0 | D | False | {'map': 0, 'normalMap': 1} | 0.4 | 000000 × 1 |
| 2 | World | plaster.0 | Standard | e5ac8a | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 3 | World | wood | Standard | 582c27 | 0.82 / 0 | D | False | {'map': 3} | 1 | 000000 × 1 |
| 4 | World | roof | Standard | 2d415e | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 5 | World | snow | Standard | e5eeff | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 6 | World | brick | Standard | 9a4936 | 0.82 / 0 | D | False | {'map': 0, 'normalMap': 1} | 0.4 | 000000 × 1 |
| 7 | World | glass | Standard | ffba52 | 0.29 / 0 | D | False | {} | 1 | ff8526 × 0.93 |
| 8 | World | oak | Standard | 9a4d2a | 0.82 / 0 | D | False | {'map': 3} | 1 | 000000 × 1 |
| 9 | World | green | Standard | 357767 | 0.82 / 0 | D | False | {'map': 3} | 1 | 000000 × 1 |
| 10 | World | iron | Standard | 1f2c47 | 0.32 / 0.55 | D | False | {} | 1 | 000000 × 1 |
| 11 | World | amber | Standard | ff9632 | 0.29 / 0 | D | False | {} | 1 | ff8526 × 0.93 |
| 12 | World | gold | Standard | ffc264 | 0.32 / 0.55 | D | False | {} | 1 | 000000 × 1 |
| 13 | World | pine | Standard | 125340 | 0.82 / 0 | D | False | {} | 1 | 000000 × 1 |
| 14 | World | red | Standard | 9e212d | 0.82 / 0 | D | False | {} | 1 | 000000 × 1 |
| 15 | World | bread | Standard | e59540 | 0.82 / 0 | D | False | {} | 1 | 000000 × 1 |
| 16 | World | cream | Standard | fff0c0 | 0.82 / 0 | D | False | {} | 1 | 000000 × 1 |
| 17 | World | velvet | Standard | be0a23 | 0.82 / 0 | D | False | {} | 1 | 9b0715 × 0.4 |
| 18 | World | crimson | Standard | e72434 | 0.82 / 0 | D | False | {} | 1 | 9b0715 × 0.4 |
| 19 | World | wine | Standard | 760e1f | 0.82 / 0 | D | False | {} | 1 | 000000 × 1 |
| 20 | World | foil | Standard | ffbe40 | 0.32 / 0.55 | D | False | {} | 1 | fc8a29 × 0.33 |
| 21 | World | light | Standard | fff7b1 | 0.29 / 0 | D | False | {} | 1 | ffda76 × 2.2 |
| 22 | World | spruce | Standard | 0a4334 | 0.82 / 0 | D | False | {} | 1 | 000000 × 1 |
| 23 | World | plaster.1 | Standard | f4d5a5 | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 24 | World | dim | Standard | ea7322 | 0.29 / 0 | D | False | {} | 1 | ac4b21 × 0.47 |
| 25 | World | plaster.2 | Standard | c57e71 | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 26 | World | plaster.3 | Standard | f0c99c | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 27 | World | plaster.4 | Standard | bd8f89 | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 28 | World | plaster.5 | Standard | b0766d | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 29 | World | plaster.6 | Standard | efb890 | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 30 | World | plaster.7 | Standard | efd7b1 | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 31 | World | plaster.8 | Standard | eec191 | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 32 | World | plaster.9 | Standard | b77868 | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 33 | World | plaster.10 | Standard | ca9481 | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 34 | World | plaster.11 | Standard | e6b991 | 0.82 / 0 | D | False | {'map': 2} | 1 | 000000 × 1 |
| 35 | World | sky | Standard | 7694af | 0.82 / 0 | D | False | {} | 1 | 000000 × 1 |
| 36 | World | icing | Standard | fff2db | 0.82 / 0 | D | False | {} | 1 | 000000 × 1 |
| 37 | World | cocoa | Standard | 4a1b10 | 0.82 / 0 | D | False | {} | 1 | 000000 × 1 |
| 38 | World | tip | Standard | 326554 | 0.82 / 0 | D | False | {} | 1 | 000000 × 1 |
| 39 | World |  | Standard | ffffff | 1 / 0 | D | False | {} | 1 | 000000 × 1 |
| 40 | World |  | Standard | ffffff | 1 / 0 | D | False | {} | 1 | 000000 × 1 |
| 41 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 4} | — | — × — |
| 42 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 5} | — | — × — |
| 43 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 6} | — | — × — |
| 44 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 7} | — | — × — |
| 45 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 8} | — | — × — |
| 46 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 9} | — | — × — |
| 47 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 10} | — | — × — |
| 48 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 11} | — | — × — |
| 49 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 12} | — | — × — |
| 50 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 13} | — | — × — |
| 51 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 14} | — | — × — |
| 52 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 15} | — | — × — |
| 53 | World |  | ShaderMaterial | — | — / — | F | True | {} | — | — × — |
| 54 | World |  | MeshBasicMaterial | ffffff | — / — | F | True | {'map': 16} | — | — × — |
| 55 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 56 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 57 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 58 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 59 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 60 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 61 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 62 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 63 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 64 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 65 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 66 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 67 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 68 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 69 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 70 | World |  | LineBasicMaterial | 222337 | — / — | F | False | {} | — | — × — |
| 71 | World |  | Standard | 9c5532 | 0.77 / 0 | F | False | {} | 1 | 000000 × 1 |
| 72 | World |  | Standard | e5efff | 0.77 / 0 | F | False | {} | 1 | 000000 × 1 |
| 73 | World |  | Standard | 175143 | 0.77 / 0 | F | False | {} | 1 | 000000 × 1 |
| 74 | World |  | Standard | df122e | 0.77 / 0 | F | False | {} | 1 | 000000 × 1 |
| 75 | World |  | Standard | 222337 | 0.77 / 0 | F | False | {} | 1 | 000000 × 1 |
| 76 | World |  | Standard | dda349 | 0.77 / 0 | F | False | {} | 1 | 000000 × 1 |
| 77 | World |  | MeshBasicMaterial | ffecac | — / — | F | False | {} | — | — × — |
| 78 | World |  | Standard | 222337 | 0.77 / 0 | F | False | {} | 1 | 000000 × 1 |
| 79 | World |  | Standard | e5efff | 0.77 / 0 | F | False | {} | 1 | 000000 × 1 |
| 80 | World |  | Standard | dda349 | 0.77 / 0 | F | False | {} | 1 | 000000 × 1 |
| 81 | World |  | MeshBasicMaterial | ffecac | — / — | F | False | {} | — | — × — |
| 82 | World |  | Standard | 9c5532 | 0.77 / 0 | F | False | {} | 1 | 000000 × 1 |
| 83 | World |  | ShaderMaterial | — | — / — | F | True | {} | — | — × — |
| 84 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 17} | — | — × — |
| 85 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 18} | — | — × — |
| 86 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 19} | — | — × — |
| 87 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 20} | — | — × — |
| 88 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 21} | — | — × — |
| 89 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 22} | — | — × — |
| 90 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 23} | — | — × — |
| 91 | World |  | MeshBasicMaterial | ffffff | — / — | F | False | {'map': 24} | — | — × — |
| 92 | World |  | Standard | ffffff | 0.86 / 0 | F | False | {} | 1 | 000000 × 1 |
| 93 | World |  | Standard | 9da0b4 | 0.72 / 0 | F | False | {'map': 25, 'normalMap': 26} | 0.37 | 000000 × 1 |
| 94 | World |  | Standard | 9da0b4 | 0.72 / 0 | F | False | {'map': 25, 'normalMap': 26} | 0.37 | 000000 × 1 |
| 95 | World |  | Standard | b9adac | 0.72 / 0 | F | False | {'map': 25, 'normalMap': 26} | 0.37 | 000000 × 1 |
| 96 | World |  | Standard | ffffff | 0.94 / 0 | F | False | {} | 1 | 000000 × 1 |
| 97 | World |  | Standard | b1aeba | 0.82 / 0 | F | False | {'map': 25, 'normalMap': 26} | 0.27 | 000000 × 1 |
| 98 | World |  | Standard | ffffff | 1 / 0 | D | False | {} | 1 | 000000 × 1 |
| 99 | World |  | Standard | 543931 | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 100 | World |  | Standard | afa69f | 1 / 0 | F | False | {'map': 0} | 1 | 000000 × 1 |
| 101 | World |  | Standard | aaa4af | 1 / 0 | F | False | {'map': 25} | 1 | 000000 × 1 |
| 102 | World |  | Standard | d5ced1 | 1 / 0 | F | False | {'map': 0} | 1 | 000000 × 1 |
| 103 | World |  | Standard | ffffff | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 104 | World |  | MeshBasicMaterial | ffdf94 | — / — | F | False | {} | — | — × — |
| 105 | World |  | ShaderMaterial | — | — / — | F | True | {} | — | — × — |
| 106 | World |  | ShaderMaterial | — | — / — | B | False | {} | — | — × — |
| 107 | World |  | Standard | 8290ae | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 108 | World |  | Standard | cbd4e9 | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 109 | World |  | ShaderMaterial | — | — / — | F | True | {} | — | — × — |
| 110 | Glazing |  | ShaderMaterial | — | — / — | D | True | {} | — | — × — |
| 111 | Limestone | Limestone | Standard | ffffff | 0.85 / 0 | D | False | {'map': 27, 'normalMap': 28} | 0.22 | 000000 × 1 |
| 112 | Slate caps | Slate blue | Standard | e9f0ff | 0.55 / 0 | D | False | {'map': 29, 'normalMap': 30} | 0.58 | 000000 × 1 |
| 113 | Tower stone | Tower stone | Standard | ffffff | 0.85 / 0 | D | False | {'map': 27, 'normalMap': 28} | 0.22 | 000000 × 1 |
| 114 | Light stone | Light stone | Standard | ffffff | 0.85 / 0 | D | False | {'map': 27, 'normalMap': 28} | 0.22 | 000000 × 1 |
| 115 | Plinth | Plinth | Standard | ffffff | 0.85 / 0 | D | False | {'map': 31, 'normalMap': 32} | 0.47 | 000000 × 1 |
| 116 | Iron | Iron | Standard | 354662 | 0.42 / 0.56 | D | False | {} | 1 | 000000 × 1 |
| 117 | Door backing | Door mass | Standard | 693d29 | 0.6 / 0 | D | False | {'map': 33} | 1 | 000000 × 1 |
| 118 | Rock | Rock | Standard | 88899c | 0.85 / 0 | D | False | {'map': 31, 'normalMap': 32} | 0.47 | 000000 × 1 |
| 119 | Retaining | Retaining stone | Standard | ffffff | 0.85 / 0 | D | False | {'map': 31, 'normalMap': 32} | 0.47 | 000000 × 1 |
| 120 | Snow | Snow | Standard | e1ecfa | 0.96 / 0 | D | False | {} | 1 | 000000 × 1 |
| 121 | Path | Approach | Standard | ffffff | 0.85 / 0 | D | False | {'map': 31, 'normalMap': 32} | 0.47 | 000000 × 1 |
| 122 | Ice | Ice | Standard | 6994b7 | 0.23 / 0 | D | False | {} | 1 | 000000 × 1 |
| 123 | Settlement lights |  | PointsMaterial | ffd49a | — / — | F | False | {} | — | — × — |
| 124 | Firs |  | Standard | ffffff | 1 / 0 | D | False | {} | 1 | 000000 × 1 |
| 125 | Hillside |  | Standard | ffffff | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 126 | Hillside |  | Standard | ffffff | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 127 | Planting |  | Standard | ffffff | 0.76 / 0 | D | False | {} | 1 | 0a1004 × 1 |
| 128 | Lamp halos |  | ShaderMaterial | — | — / — | F | True | {} | — | — × — |
| 129 | Pond reflector | ReflectorShader | ShaderMaterial | — | — / — | F | False | {} | — | — × — |
| 130 | Stone trim |  | Standard | f5debb | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 131 | Shade trim |  | Standard | ab8873 | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 132 | Iron trim |  | Standard | 302838 | 0.42 / 0.56 | F | False | {} | 1 | 000000 × 1 |
| 133 | Wood trim |  | Standard | 693d29 | 0.6 / 0 | F | False | {'map': 33} | 1 | 000000 × 1 |
| 134 | Lit panes / lamps |  | Standard | b67d43 | 0.18 / 0 | F | False | {} | 1 | ff952e × 1.13 |
| 135 | Gold |  | Standard | dca454 | 0.31 / 0.52 | F | False | {} | 1 | 000000 × 1 |
| 136 | Dormer slate | Slate blue | Standard | e9f0ff | 0.55 / 0 | F | False | {'map': 29, 'normalMap': 30} | 0.58 | 000000 × 1 |
| 137 | Snow trim |  | Standard | f4faff | 0.96 / 0 | F | False | {} | 1 | 000000 × 1 |
| 138 | Greenery |  | Standard | 154535 | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 139 | Berries |  | Standard | ab2021 | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 140 | Pots |  | Standard | 964c31 | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 141 | Escarpment |  | Standard | 777c90 | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 142 | Paving |  | Standard | b8a89e | 1 / 0 | F | False | {} | 1 | 000000 × 1 |
| 143 | Crystals |  | Standard | ade4ff | 0.17 / 0 | F | False | {} | 1 | 6bb3ff × 0.36 |

| ID | Map relative to public/assets | Pixels | Color space | Mipmaps |
|---|---|---|---|---|
| 0 | village/stone.jpg | 512 × 512 | srgb | True |
| 1 | village/stone-normal.jpg | 512 × 512 | NoColorSpace | True |
| 2 | village/lime.jpg | 512 × 512 | srgb | True |
| 3 | village/pinewood.jpg | 512 × 512 | srgb | True |
| 4 | generated | 512 × 88 | srgb | True |
| 5 | generated | 512 × 88 | srgb | True |
| 6 | generated | 512 × 88 | srgb | True |
| 7 | generated | 512 × 88 | srgb | True |
| 8 | generated | 512 × 88 | srgb | True |
| 9 | generated | 512 × 88 | srgb | True |
| 10 | generated | 512 × 88 | srgb | True |
| 11 | generated | 512 × 88 | srgb | True |
| 12 | generated | 512 × 88 | srgb | True |
| 13 | generated | 512 × 88 | srgb | True |
| 14 | generated | 512 × 88 | srgb | True |
| 15 | generated | 512 × 88 | srgb | True |
| 16 | generated | 128 × 128 | NoColorSpace | True |
| 17 | generated | 512 × 112 | srgb | True |
| 18 | generated | 512 × 112 | srgb | True |
| 19 | generated | 512 × 112 | srgb | True |
| 20 | generated | 512 × 112 | srgb | True |
| 21 | generated | 512 × 112 | srgb | True |
| 22 | generated | 512 × 112 | srgb | True |
| 23 | generated | 512 × 112 | srgb | True |
| 24 | generated | 512 × 112 | srgb | True |
| 25 | village/cobble.jpg | 512 × 512 | srgb | True |
| 26 | village/cobble-normal.jpg | 512 × 512 | NoColorSpace | True |
| 27 | castle/maps/ashlar_albedo.png | 512 × 512 | srgb | True |
| 28 | castle/maps/ashlar_normal.png | 512 × 512 | NoColorSpace | True |
| 29 | castle/maps/slate_albedo.png | 512 × 512 | srgb | True |
| 30 | castle/maps/slate_normal.png | 512 × 512 | NoColorSpace | True |
| 31 | castle/maps/granite_albedo.png | 512 × 512 | srgb | True |
| 32 | castle/maps/granite_normal.png | 512 × 512 | NoColorSpace | True |
| 33 | village/pinewood.jpg | 512 × 512 | srgb | True |


