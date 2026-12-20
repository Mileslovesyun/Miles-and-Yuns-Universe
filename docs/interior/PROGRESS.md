# Interior progress
## 01 · Architectural validation — PASSED
Isolated recovery, two source checkpoints, inventory and runtime tracing, seven plans and sections, candidate schedule, routes, lighting, performance and independent reviewer definitions prepared. Changed tools/interior, docs/interior, .codex/agents and evidence/interior/01 only beyond the audit import. Read build.log, test.log, survey.log, survey.json, connections.json, routes.json, sightlines.json and concealed/ for reproducible evidence. Build passed with main size advisory. 18 tests passed. Original glass furniture test failed. The owner selected adjoining spaces. Four revised closed marker pairs are identical. Hardware is NOT VERIFIED. See REVIEWS.md for findings. Reviewed checkpoint interior-stage-01-pass. Four scoped approvals recorded.

|Stage|Status|Remaining submission|
|---|---|---|
|02|PASSED|Four independent approvals. Reviewed checkpoint interior-stage-02-pass.|
|03|PASSED|Four approvals at interior-stage-03-pass.|
|04|PASSED|Four approvals at interior-stage-04-pass.|
|05|NOT STARTED|Architectural finishing|
|06|NOT STARTED|Materials|
|07|NOT STARTED|Final lighting|
|08|NOT STARTED|Furnishing and interaction|
|09|NOT STARTED|Optimization and hardware|
|10|NOT STARTED|Presentation|
|11|NOT STARTED|Integration and delivery|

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
