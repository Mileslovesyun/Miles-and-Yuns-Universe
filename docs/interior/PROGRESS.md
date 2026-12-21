# Interior progress
## 01 · Architectural validation — PASSED
Isolated recovery, two source checkpoints, inventory and runtime tracing, seven plans and sections, candidate schedule, routes, lighting, performance and independent reviewer definitions prepared. Changed tools/interior, docs/interior, .codex/agents and evidence/interior/01 only beyond the audit import. Read build.log, test.log, survey.log, survey.json, connections.json, routes.json, sightlines.json and concealed/ for reproducible evidence. Build passed with main size advisory. 18 tests passed. Original glass furniture test failed. The owner selected adjoining spaces. Four revised closed marker pairs are identical. Hardware is NOT VERIFIED. See REVIEWS.md for findings. Reviewed checkpoint interior-stage-01-pass. Four scoped approvals recorded.

|Stage|Status|Remaining submission|
|---|---|---|
|02|PASSED|Four independent approvals. Reviewed checkpoint interior-stage-02-pass.|
|03|PASSED|Four approvals at interior-stage-03-pass.|
|04|PASSED|Four approvals at interior-stage-04-pass.|
|05|PASSED|Four scoped approvals at interior-stage-05-pass.|
|06|PASSED|Materials and shading at interior-stage-06-pass.|
|07|PASSED|Lighting at interior-stage-07-pass.|
|08|PASSED|Residence at interior-stage-08-pass.|
|09|09B OWNER APPROVED|Physical desktop and phone performance remain unverified for delivery.|
|10|IN REVIEW|Presentation and mobile controls|
|11|SOFTWARE DELIVERED|Physical QA and final acceptance pending|

## 02 · Blockout and spatial architecture — PASSED

### Reviewed scope

The opt-in `/?interior&castle&walk=garden` route uses the same camera, scene and metre coordinates as the original square, approach and castle. Face the porch, walk to the timber doors and use E or the door button. The approved default route remains available. This stage uses plain study surfaces. Furniture, decorative lighting and the clock belong to later stages.

The 42 walking stops include the porch, north exits, guest and private spaces, both sides of the palm, tower landings and the accessible balconies. The graph has 41 two-way links. The upper Memory Room adjoins the gallery. The ground bay is a sitting alcove. B17 stays view-only. The central archive and each tower have separate stairs. Two 306 mm-wide roof tips do not provide standing width. The telescope and tea seating stay reserved for the adjoining enclosed rooms.

The immutable source remains on `gate-f-exterior-approved`. The interval since `interior-stage-01-pass` adds src/interior, the opt-in hooks in src/main.ts, src/core/scene.ts and src/world/castle.ts, the door control in index.html and src/style.css, two test suites, offline tools and the records listed in docs/ASSET_REGISTER.md. No remote or destructive operations. No changes to art, public assets, Gate F evidence, the audit or Stage 1 survey.

### Evidence

Approved submission `index-Bf2YV4M4` on interior/development. [Test log](../../evidence/interior/02/recheck/test.log) records 87 passes across six files. All four GLB validations had zero errors or warnings. [Build](../../evidence/interior/02/recheck/build.log) passed type checking and production bundling. The main chunk is 727.13 kB before gzip. Vite's size advisory is assigned to Stage 9.

[Clearance](../../evidence/interior/02/recheck/clearance.log) includes 5,072 floor and headroom samples. The script uses the GLB, live estate construction, open leaves, stair sectors, deck and inner shell. It also casts along route segments at 0.36, 1.10 and 1.65 m to detect vertical obstacles. These are finite samples. The route suite independently opens, walks and reseals each connection using the production movement functions.

The [walk sheet](../../evidence/interior/02/Moonpine-walk.html) is an offline selection of actual screenshots. The [entrance test](../../evidence/interior/02/recheck/browser.log) uses the controls after setting the initial look direction. Fixed cameras in [facade.mjs](../../tools/interior/facade.mjs) inspect the upper storeys and glass after exercising the leaves. [Pixel checks](../../evidence/interior/02/recheck/difference.log) require all 20 outside or glazed controls. The former solid hall and west tower are deliberately excluded from comparison with their former closed masses.

To repeat, run `npm run build`, `npm test`, and `node tools/interior/clearance.mjs` under Node 24. Serve dist via `node_modules/.bin/vite preview --port 4317 --strictPort`. Run `node tools/interior/inspect.mjs`, `node tools/interior/facade.mjs`, then `python tools/interior/difference.py`. Set MOONPINE_EVIDENCE to a fresh directory for a separate run. The captures use Chromium SwiftShader. Real desktop and phone performance remain NOT VERIFIED until Stage 9.

See [reviews](REVIEWS.md) for reinspection results, limitations and owners. The stage commit is tagged `interior-stage-02-pass` on top of b19430f. All four independent reviews passed. The software worker check reported a maximum 80.4 ms heartbeat gap during cutting. Resource counts held after warm-up. Cold finalization and first-open costs require Stage 9 profiling. Fine seams remain assigned to Stage 5.

The script-free walk sheet embeds twelve captures. It passed a Chromium layout check at 390 pixels wide, with all twelve images loaded and the disclosure controls working. It is a still-image review, separate from the live walking route.

### Earlier stops and recovery

The first stop followed two residual closed-view mismatches. [Earlier counts](../../evidence/interior/02/comparisons.md) and the failed reviews remain archived. The owner authorized further corrections. The earlier ten-view `resumed` set and the first twenty-view `validation` set predate the final inward hinge and pane fixes. Use `recheck` for the final candidate.

The original branch baseline and Stage 1 recovery bundle are untouched. Historical overlays in /workspace/recovery are Moonpine-02-resume.tgz, Moonpine-02-blocked.zip, Moonpine-02-preflight.tgz and Moonpine-02-validated-candidate.tgz. These overlays all predate the reviewed build.

## 03 · Camera and controls — PASSED

[Camera and controls](CAMERA_AND_CONTROLS.md) covers the square, towers and return. The visitor controller and main input handlers preserve a single camera, damp stair movement and support simultaneous touch gestures. Desktop focus and phone prompts were corrected and independently rechecked.

The [build](../../evidence/interior/03/build.log) passed at index-cXsbRLNC with the existing size advisory. [Tests](../../evidence/interior/03/test.log) passed all 88 checks and four GLB validations. The [simulated round trip](../../evidence/interior/03/route.log) covered 42 stops over 27,358 moving frames. [Desktop](../../evidence/interior/03/browser.log) returned to the same porch position. [Touch emulation](../../evidence/interior/03/phone.log) reached the hall at 390 × 844. See REVIEWS.md for scope. Physical devices remain unverified until Stage 9. The next step is the lighting foundation.

## 04 · First lighting pass — PASSED

[Winter light](LIGHTING_PLAN.md) explains the four presets, manual clock, lighting zones and indoor weather protection. [Build](../../evidence/interior/04/build.log) index-fq5nNMdz passes with a 732.62 kB main chunk. [Tests](../../evidence/interior/04/test.log) passed 91 checks and all four GLB validations. See REVIEWS.md for corrections and independent findings.

The [repeat comparison](../../evidence/interior/04/final/difference.log) found zero differing pixels in 20 sealed exterior and through-glass controls after time changes and operating the doors. These captures predate the final adjustment of the non-reference moon glow, the interior threshold snow guard and the touch help copy. None of those paths affects the sealed 18:00 controls. The [phone recheck](../../evidence/interior/04/phone.log) exercised the final production bundle across 17:59, 18:00, 18:01 and 23:30 without moving the camera. It also verified [the standalone still comparison](../../evidence/interior/04/Moonpine-light.html) in Chromium at 390 × 844. Physical devices remain unverified.

The next submission is Stage 5 architectural geometry. The rooms still use study surfaces. Furnishings and detailed light fixtures remain outstanding.

## 05 · Architectural geometry — IN PROGRESS

First interior study over the Stage 4 recovery point. Eleven passages and one library niche receive stepped pointed heads, shafts, plinths and capitals. The niche faces the split-level retaining wall. Six shelves occupy this dead end. The library route stays on the north side. The open-ended dressing-room partition has no opposing jamb and remains unarched.

An independent lateral inspection found the shafts projected beyond the old wall clearance. The correction protects the full plinth corners. That exposed a pinch point on the private landing. Relocating the Memory Gallery partition 80 mm north to −5.08 retained both original walking lines. See tests/arches.test.ts and the interim findings in REVIEWS.md.

Review images and logs live in evidence/interior/05. The browser command uses ARCH_CHECK=1 and POSES_ONLY=1 with the evidence directory set explicitly. Full Stage 5 facade comparisons, final room and roof geometry, stair, fireplace and architectural detail work, and all stage-level reviews remain open. No Stage 5 approval or tag.

### Entrance hall and stair increment

The interior study now includes a twelve-rib ceiling rose, paired floor compass, five west-wall lancets, panelled dado, turned balusters, newels and stepped handrails. See src/interior/royal.ts. The rail clearance radius now includes the 57 mm collars. A separate west wall collision box protects the arcade.

The first nosing study overhung the risers at 11 route samples. Insetting the strips by 24 mm removed those conflicts. The final strip top is 1.5 mm above the step. The deeper straight treads overlap vertically to close the earlier fine gaps. The newel test was moved to the opposite rail because its original clear point was within the collision margin of a nearby partition.

Use evidence/interior/05/refined for build, navigation, final headroom and renders. The stair log covers the final strip adjustment. The hall directory holds earlier frames and the sealed reference comparison before the west arcade and final tread changes. The study meshes are hidden when the original closed geometry is active. Repeat the full exterior suite at submission. No stage approval yet.

### Royal rooms, attic and spiral stairs · in progress

The drawing room and north lounge have recessed decorative hearth assemblies. They have no flues or combustion. The bedroom screen and two Memory Room panels leave the original balcony paths in place. No personal content has been added. Six coffer fields follow the local ceilings. Rafters line the two unobstructed ridge runs and both original tower spindles have fitted fluting and collars. Structural work remains on room transitions, upper wall joins, reveals and stair finishing. Later passes own surface finishes, electric flame effects, lighting and furnishings.

Source in src/interior/suites.ts, greybox.ts and walk.ts. See tests/suites.test.ts. The [offline study](../../evidence/interior/05/Moonpine-rooms.html) embeds eight stills and passed a 390-pixel Chromium width and image-load check. Generate with node tools/interior/hall-sheet.mjs --suites. For the view suite set ARCH_CHECK=1 and SUITES_ONLY=1 with a fresh MOONPINE_EVIDENCE directory and run tools/interior/facade.mjs. Use tools/interior/difference.py against that same directory.

The suites folder records 97 tests, four GLB validations and 5,072 geometry samples. The render and ray surveys preceded the final movement-only spindle safeguard. That correction leaves the mesh and camera poses unchanged. Device profiling remains open. The Stage 4 Git checkpoint and the subsequent Stage 5 overlays are separate. No Stage 5 approval yet.

The [sealed comparison](../../evidence/interior/05/suites/difference.log) matched all 20 approved views pixel for pixel. The cumulative working overlay is /workspace/recovery/Moonpine-05-suites.tgz on interior-stage-04-pass.

### Window cases and upper transitions · interim submission

W066–069, W075–076 and W080–083 now have shallow recessed cases in the surveyed inner linings. Their sills and lateral axes follow the opening inventory. All ten have opaque backs and the original exterior glazing is untouched. The private Memory Room panels slide behind the north wall with B15. The rear library wall now spans to the attic underside. Both spiral stairs have contrasting leading edges on the rising sectors. The remaining window inventory is unchanged. This is a partial architectural submission.

The [offline study](../../evidence/interior/05/Moonpine-windows.html) uses the same camera for the closed and open B15 pair. Reproduce via tools/interior/facade.mjs with ARCH_CHECK=1 and JOIN_CHECK=1. The additional SHELF_ONLY=1 and POSES_ONLY=1 flags repeat the shelf close-up. Generate the sheet via node tools/interior/hall-sheet.mjs --joins. See evidence/interior/05/joins for the tests, render counters and reference comparisons. The camera controls were captured before a movement-only window clearance correction and the final interior shelf inset.

All 100 tests, four GLB validations and 5,072 clearance samples passed. The sealed comparison found zero changed pixels across all 20 references. The last shelf pass shortened the boards to the arch spring line. A faint joint is still visible at high magnification. The seven images loaded without overflow at 390 × 844 in Chromium. Physical phones remain unverified. Preserve /workspace/recovery/Moonpine-05-windows.tgz over interior-stage-04-pass. Stage 5 remains open for the whole-building review and finishing.

## 05 · Final architecture review — PASSED

The [phone overview](../../evidence/interior/05/Moonpine-architecture.html) contains sixteen stills. A 390 × 844 browser check loaded all sixteen without horizontal overflow. The continuous library wall supersedes earlier shelf overlays. The [final comparison](../../evidence/interior/05/review/difference.log) confirms exact matches for all 20 exterior and glazed controls after the doors cycled. The production build passed with a 735.66 kB main chunk and Vite size advisory. All 101 tests, four GLB validations and 5,072 clearance checks passed. See REVIEWS.md for the four findings, minor finishing items and performance risk. The acceptance is for architecture only. Physical devices and sustained performance are unverified.

## 06 · Material preparation

Verified the Stage 5 recovery bundle at /workspace/recovery/Moonpine-stage-05.bundle. The project Material Maker validator reproduced all six web textures from the archived exports with exact binary matches. See evidence/interior/06 for hashes and logs. No external texture was overwritten.

The fifteen provisional finish definitions set tint, roughness, metalness and metre repeats. tests/finishes.test.ts checks private sampler state and disposal. These definitions began as a palette. The first live floor application follows below. The room shader currently replaces outgoing light. Preserve the isolated room illumination while introducing a metal and roughness response. Stage 6 remains open.

### Stage 6 · First floor studies

The owner approved Stage 5. The ground slab now uses polished stone with inset diamonds and a plain field under the compass. Upper slab faces use basket-weave parquet. The 2.4 m repeat is continuous through openings. The underside and vertical edge triangles stay in the original batch. These are provisional assignments. Refine the bathroom and tower palettes separately.

The new deterministic floor generator produces four interior-only 512 px maps. Albedo uses sRGB. The normalized detail maps use positive Y with linear sampling. Archived exterior maps remain untouched. The lighting shader isolates the roundel in its own shader program. Full specular response, metalwork, woodwork, room-by-room surfaces, device checks and the formal Stage 6 gate remain outstanding.

Use tools/interior/floors.py to regenerate the samples. Capture the four camera views via tools/interior/facade.mjs with ARCH_CHECK=1, FLOOR_ONLY=1 and POSES_ONLY=1, then tools/interior/hall-sheet.mjs --floors. See evidence/interior/06 for tests, hashes and captures.

### Stage 06 · Architectural finishes in progress

Applied six additional finishes to interior batches. The indoor shader uses view direction, normal detail, roughness and metalness for highlights. Wood grain follows the longer projected dimension of each axis-aligned piece. Curved and diagonal trim still use planar mapping. No changes to the approved exterior assets.

Reproduce the six finish captures with ARCH_CHECK=1 FINISH_ONLY=1 POSES_ONLY=1 and MOONPINE_EVIDENCE=evidence/interior/06/detail using tools/interior/facade.mjs. Run node tools/interior/hall-sheet.mjs --detail for the offline sheet. Remaining work includes fabrics, leather, ceramic, paper, book cloth and stage-wide verification including closed exterior views.

### Stage 06 · Royal bedroom balcony B18

The bedroom camera exposed the reverse of Main gable Light stone through the B18 lining cut. Added paired walnut panels with pointed gold inlay and a fixed surround on the room side. The leaves track the existing portal laterally within the wall pocket. The sealed exterior still uses the original meshes. No collision or facade asset changes.

Capture with ARCH_CHECK=1 B18_CHECK=1 POSES_ONLY=1 and MOONPINE_EVIDENCE=evidence/interior/06/B18. The regression test traces the center, both panels and both edges through close, open and reclose.

## 06 · Materials review — PASSED

[Review eight stills and seven swatches](../../evidence/interior/06/final/Moonpine-materials.html). All 15 images loaded at 390 × 844 CSS pixels without overflow. The 15 finish pairs use metre repeats, isolated samplers, sRGB color and linear normals. Velvet applies only to the bed surround. The six furnishing reserves load on request. Rebuild with floors.py, woodwork.py and textiles.py, then compare final/assets.sha256. The procedural interior maps use Python. The six protected exterior Material Maker maps remain verified separately.

All four independent reviews passed after jamb and trim corrections. The production build passed with its bundle size advisory, 108 tests and four GLB checks passed. The sealed comparison after a door cycle matched all 20 controls exactly, including glazing. The final collision and inlay normal edits touch only the visitor and the hidden interior. The bedroom and open/closed B18 views were recaptured after those edits. See final/retest.log, rebuild.log, doors.log, difference.log and phone.log. Hardware performance remains unverified. Next review the bedroom glow, reading and fireplace lighting, moonlight and glass in Stage 07.

## 07 · Lighting review — PASSED

[Lighting stills](../../evidence/interior/07/Moonpine-07.html) combine fixture studies and glass views. The manual clock and four presets ran before chandelier installation. All 20 closed exterior and glass controls matched exactly after cycling the doors. Final fixture positions were checked separately, with 5,072 clearance probes, 109 passing tests, four clean GLB validations and a successful build with the existing chunk advisory. See evidence/interior/07 and REVIEWS.md for scope. The sheet loaded nine images in a 390 px simulated phone. Physical hardware remains unverified.

## 08 · Residence review — PASSED

[Fourteen furnished views](../../evidence/interior/08/Moonpine-08.html) loaded at 390 CSS pixels in Chromium emulation. The 67 placements use the full 15-finish library. The telescope, stools and chart occupy the enclosed instrument room, and the tea set stays in the east wing. Personal frames and envelopes are placeholders. Bathroom mirrors use opaque panels.

Production build passed with the existing chunk size advisory. All 113 tests passed, four GLBs validated and all 5,072 clearance measurements passed with furniture included. The twenty exterior and glazed controls matched after resealing. The later interior-only relief depth and E key corrections were exercised separately. Browser diagnostics tested keyboard off, touch on and three inspection dialogs. The first run timed out after the E key also entered the held movement keys. The handler now consumes E before movement processing. See actions.log, on.png, off.png, tests.log, difference.log and clearance.log.

For the fixed cameras use ARCH_CHECK=1 RESIDENCE=1 QUICK_LOOK=1 POSES_ONLY=1 with tools/interior/facade.mjs and MOONPINE_EVIDENCE=evidence/interior/08. Add ACTIONS=1 for keyboard and simulated taps. Use CONTROLS_ONLY=1 without quick mode for the reference views, then run difference.py. Generate the phone review with node tools/interior/tour-sheet.mjs 08. Physical devices and sustained performance remain for Stage 09.

## 09 · Runtime efficiency — OPEN

[Phone review](../../evidence/interior/09/Moonpine-09.html) · [Image](../../evidence/interior/09/sheet.png) · [Comparison](../../evidence/interior/09/comparison.log) · [Protected views](../../evidence/interior/09/difference.log)

The same world, entrance, house layout, garden, opaque windows and glass structures remain in place. A worker prepares the furniture while the castle shell and materials load. Room construction overlaps shell carving. Opaque finishes share compatible batches, with a spatial split for heavy groups. Static meshes share identical corners and use signed 16-bit normals. Positions, UVs, portal offsets and exterior attributes retain their original precision. Unseen moving doors no longer accumulate duplicate attribute uploads. Animated shadows refresh on the first and final poses and at intervals of at least 50 ms during travel. Snow updates follow the selected particle count. The active study lining now clears the two easterly roof slopes and the backing of the north window.

The software checks passed. Interior geometry buffers fell from 37.55 to 29.64 MB. The nine matched renders submitted 9.47% fewer triangles. The first texture request moved earlier, but the median first frame took 0.43 s longer across three cold runs per build. The 740.00 kB main chunk still triggers Vite's size advisory.

All 118 tests, four GLB validations and 5,072 clearance checks passed. All 20 closed exterior and glass controls matched after door cycling. Ten measured round trips visited all 42 stops and returned to the sealed porch. Chromium touch emulation exercised concurrent movement and looking, entry and seven clock adjustments. See PERFORMANCE_PLAN.md and REVIEWS.md for the measurement limits. Hardware acceptance, the pass tag and Stage 10 remain pending.

## 08b · Furnishing refinement over the Stage 09 working build

[Phone highlights](../../evidence/interior/08b/Moonpine-Stage-8b.jpg) · [Fourteen before and after views](../../evidence/interior/08b/Moonpine-Stage-8b.html) · [Protected views](../../evidence/interior/08b/difference.log) · [Resource comparison](../../evidence/interior/08b/comparison.log)

Kept the existing 67 furniture placements and the Stage 09 rendering changes. The suite has a gathered canopy, woven medallions and matching bed linen. The drawing room has a new winter landscape, upholstered seating and decorated hearth. Both mantels have greenery and candles. The dining room, tea setting and kitchen now have individual dishes, place settings, cookware and preparation items. Upstairs refinements include book bindings, the desk, bath, winter tree, archive and telescope. Personal frames remain blank. The tea setting and telescope remain outside the glazed rooms.

The production build, 122 tests, four GLB validations and 5,072 clearance checks passed. All 20 closed controls matched the audit pixel for pixel. All three memory inspections opened and closed. Ten post-warm-up traversals reached all 42 stops with stable renderer counts. Touch emulation passed the entrance, concurrent two-finger movement and look, clock and report checks. The comparison gallery loaded all 28 images at 320, 390 and 1024 CSS pixels. Stage 09 stays open for real desktop and phone testing. No move to Stage 10.

## 09b · Upper-room seams, texture storage and loading — OPEN

[Phone comparison](../../evidence/interior/09b/Moonpine-09b.png) · [Fourteen room checks](../../evidence/interior/09b/rooms.log) · [Resource comparison](../../evidence/interior/09b/comparison.log) · [Exterior controls](../../evidence/interior/09b/difference.log)

Kept the Stage 08b furnishings, collision layout and closed exterior. Relieved one buried edge and limited depth correction to views from the enclosed upper rear and west rooms. The archive and Memory Room lines disappeared. Two isolated faint pixels remain at high magnification beside the former Christmas room line. Full-resolution packed normals reduce estimated room texture storage from 44 to 34 MiB while retaining 7.5 MiB of packed arrays on the CPU. Castle preparation now overlaps village loading on interior routes.

The build passed with the existing large-chunk advisory. All 125 tests, four GLB validations, 5,072 clearance probes and 20 closed-view comparisons passed. The dome, conservatory and sealed return also matched Stage 08b exactly. Ten measured walks visited 42 stops each with fixed counts of 263 geometries, 70 textures and 60 programs. No queued buffer updates remained. Stage 09 requires real desktop and phone testing before Stage 10.

The lead verified Chromium touch emulation and three cold navigations per build. Median synchronized startup was 9.64 seconds compared with 10.05 seconds before. Ranges overlap on the software renderer. See [timing samples and scope](PERFORMANCE_PLAN.md#09b--full-resolution-normal-maps-and-startup).

## 10 · Presentation — IN REVIEW

The owner approved the 09b work and explicitly requested Stage 10. This supersedes the earlier hold on presentation. Physical-device verification remains outstanding before final delivery. The approved software checkpoint is 4065ff7. No hardware pass tag was created.

[Phone sheet](../../evidence/interior/10/Moonpine-10.jpg) · [Full captures](../../evidence/interior/10/Moonpine-10.html)

The room name follows the existing walk route across 42 stops. The view caption follows all four winter presets and the manual clock, including after a site plan visit. The walking and guided journey captions remain independent. Touch controls have larger targets, touch-specific hints, a shorter footer on small screens and separate space for the door action. The castle overview reserves space above the glass crown on wide screens. Walking cameras, gallery positions, the Central Square camera, approved assets, lighting curves and all scene materials remain unchanged.

The evening preset retains the most facade detail. Noon gives strong snow highlights and night emphasizes the warm windows. The review retained the approved exposure and added no postprocessing. The same overview appears at balanced quality for evening and light quality for the other three touch captures. This is a composition and usability comparison. Do not use it to isolate lighting differences.

Run the production preview at localhost:4320 after building. Use a fresh MOONPINE_EVIDENCE directory for tools/interior/presentation.mjs, desktop10.mjs and mobile03.mjs. For mobile03 also set MOONPINE_URL=http://localhost:4320 and PRESENTATION=1. The sheet generator tools/interior/sheet10.mjs uses the recorded evidence in this stage.

## Stage 11 · Software delivery

Restored 6e96731 from GitHub. Locked install, production build, 127 tests and four GLB validations passed. See docs/interior/DELIVERY.md. Physical QA and final acceptance remain open.
