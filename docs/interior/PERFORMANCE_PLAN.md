# Runtime budgets
Node 24 baseline build passed with a 723.84 kB main bundle warning. All 18 tests and four GLB validations passed. Chromium at 1100 × 720 uses SwiftShader. The first tower sample (73 draws) includes shadow refresh. Warm unchanged tower is 39 calls, 399,650 triangles. Warm glass room is 36 calls, 399,518 triangles. See concealed/sightlines.json and historical audit. No conversion to hardware FPS.

Measure cold startup, first usable frame, castle entry latency, 10 repeated traversals, open doors, dome and pavilion, returning outside and manual clock scrubbing. Log hardware, browser, viewport, quality, frame mean/p95/p99, draw calls, triangles, allocated texture and geometry bytes, renderer resource counts and retained memory. Separate loaded and cold poses. Repeated cycles must plateau. Reject visible gaps, severe transition spikes, disappearance through glazing or continued memory growth.

Physical desktop Chromium and Firefox target 60 FPS at 1080p with 30 FPS fallback. Android Chrome and iOS Safari target sustained 30 FPS. Verify actual simultaneous touch and thermals separately. Hardware NOT VERIFIED here. Require hardware evidence for Stage 9.

Cull conservatively by frustum and recursively visible portals including shadow and reflection views. Keep glazing and open connections resident. Instance repeated forms, share textures, batch static geometry per room while retaining interaction IDs. Reduce device resolution, shadows, reflection refresh and particles before changing presentation. Preserve the continuous architecture.

## Stage 09 measurements and reproduction

The comparison starts at `interior-stage-08-pass` (5f12d18). All files below are relative to `evidence/interior/09/`. The interim `trial/` study increased aggregate draw calls and was superseded by larger cluster thresholds and sharing small compatible finishes. Each batch stays resident. Three.js tests its bounds using the active camera for each pass, without a room or floor visibility switch. The sealed exterior still uses the original meshes.

|Metric|Stage 08|Stage 09|
|---|---:|---:|
|Room buffer bytes, attributes and indices|37,548,432|29,643,422|
|Room texture estimate, RGBA8 and mipmaps|40 MiB|40 MiB|
|Triangles submitted in nine frames|9,064,824|8,206,465|
|Draw calls across nine frames|876|875|
|First interior map request, median|4.35 s|1.37 s|
|First synchronized frame, median|9.38 s|9.81 s|
|First synchronized frame, range|9.19–10.38 s|9.21–11.09 s|

These are browser diagnostics on two virtual CPUs, Chromium 156 and SwiftShader. Room bytes count the unique typed arrays attached to room meshes, excluding the rest of the world, transfer scratch space, driver memory and render targets. Texture storage is an estimate. Readback waits for a one-pixel WebGL read. The 440 × 288 viewport produced 286 × 187 samples, with the pond pass disabled and shadows enabled. Fixed stills include scene and shadow work. The first open view includes cold work. No sustained FPS or isolated hardware latency can be derived from these numbers.

Cold runs used fresh browsers in order 08, 09, 09, 08, 08, 09. See `before/profile.json`, `after/profile.json` and the four numbered `startup.json` files. The diagnostic route intercept disables HTTP cache. Three samples and overlapping ranges do not establish a faster startup. A separate Stage 09 cache-enabled navigation in `cache.json` reported 9.46 s then 8.36 s. Transfer for the 30 maps fell from 5,723,685 to 9,000 bytes on the second visit. All reported nonzero transfers, consistent with resource revalidation.

The live house ran one warm-up plus ten measured graph traversals with portal ticks and no repositioning between nodes. Each sampled the hall and return porch and checked every room, level, final door position and return to sealed geometry. This exercises all links in both directions. Only two frames per cycle were rendered. Each cycle held at 264 geometries, 69 textures, 58 programs, zero pending mesh update ranges and 139,353,686 bytes of browser backing storage after garbage collection. Used JS heap ranged from 20,482,956 to 20,506,116 bytes. See `after/cycles.json` and `comparison.log` for timing distributions. These counts describe the exercised views only.

### Software checks

Build each revision separately with Node 24. Serve the built distribution on localhost. Use the Stage 09 diagnostic tools with the corresponding server URL. Preserve the original measurements by writing new runs to a fresh directory. For the pre-change build, omit CYCLES and use the before folder name. For the paired cold repeats use STARTUP_ONLY=1 and separate numbered folders. The comparison and sheet scripts read the archived evidence directory.

```sh
npm run build
npm test
node tools/interior/clearance.mjs
export MOONPINE_URL=http://localhost:4320
out=$(mktemp -d)
CYCLES=1 node tools/interior/profile.mjs "$out/after"
STARTUP_ONLY=1 node tools/interior/profile.mjs "$out/after2"
node tools/interior/cache09.mjs "$out/cache.json"
MOONPINE_EVIDENCE="$out/controls" CONTROLS_ONLY=1 node tools/interior/facade.mjs
MOONPINE_EVIDENCE="$out/controls" python3 tools/interior/difference.py
MOONPINE_EVIDENCE="$out/actions" ARCH_CHECK=1 RESIDENCE=1 ACTIONS=1 QUICK_LOOK=1 POSES_ONLY=1 node tools/interior/facade.mjs
MOONPINE_EVIDENCE="$out/touch" PROFILE=1 node tools/interior/mobile03.mjs
python3 tools/interior/compare09.py
node tools/interior/report09.mjs
```

### Physical checks still required

Use `/?interior&castle&walk=garden&profile` with animation enabled on the target hardware. Record model, operating system, browser, quality and thermal conditions. Repeat the porch, hall, salon, study, towers, conservatory and return. Include simultaneous walking and looking on phones, door transitions, the pond with reflections, all four presets and manual clock movement. Compare an initial run with a sustained run. Check the shadow cadence during opening and closing. Export **Save walk report** under Display settings. The JSON stays on the device. There is no telemetry upload or extra control on the ordinary route.

The report records first render submission, up to 72,000 recent samples per series and 2,048 state changes. Frame intervals exclude hidden pages, fixed or reduced-motion views, site plan and open dialogs. Counts include visible submissions. Slider input to CPU submission is a separate series. Fixed mode correctly reports no frame rate. Use device profilers for GPU memory, heat and presentation timing. Keep Stage 09 open until the desktop and phone targets above have real evidence.

## 08b · Incremental cost on top of Stage 09

The comparison uses `09/after` and `08b/walk` under `evidence/interior/`. The 67 pieces alone fell from 179,804 to 141,092 triangles. Mantel decorations add 5,864 and the contact mesh adds 3,744. Small accents use simpler geometry. The contact mesh uses feathered vertex opacity and adds no shadow pass. The original pattern sheet adds 442,852 bytes to download. The main JavaScript bundle still produces a size advisory at 740.02 kB.

|Measured quantity|Stage 09|With 08b|
|---|---:|---:|
|Room buffer bytes|29,643,422|27,255,804|
|Estimated room textures including mipmaps|40 MiB|44 MiB|
|Nine submissions, triangles|8,206,465|8,106,715|
|Nine submissions, draws|875|883|

The estimated combined room storage increased by 1.72 MiB. The second navigation transferred 9,300 bytes for 31 maps after 6,166,837 bytes on first navigation. The dome, garden and sealed return were identical. The entrance sees changed interior details. After warm-up, ten traversals retained 263 geometries, 70 textures, 60 programs, zero pending updates and 136,967,602 bytes of backing storage. Post-collection JavaScript heap stayed between 20,568,612 and 20,586,672 bytes. Captures overlapped on a software renderer. Do not infer device timing or memory usage from these figures.

Reproduce the additional counts with `node tools/interior/residence-cost.mjs`. Run `python3 tools/interior/compare09.py --residence` on the stored profiles. For fresh checks, use the Stage 09 commands in a fresh output directory with the current build, saving profile data in a walk subdirectory. Use `POSE_SCALE=.85` for the 14 residence poses. Keep the original evidence folders intact. The pattern map is counted by default. When testing the earlier 30-map build with the new repeat-visit tool, set `BASE09=1`.

## 09b · Full-resolution normal maps and startup

On interior URLs the castle import and worker preparation begin alongside the square assets. Scene insertion still waits for the original assembly and lighting setup. Ordinary village loads keep their previous schedule. All 15 source normals retain 512 × 512 samples. In a browser with 2D canvas support, the two tangent components use RG8. Three.js reconstructs the positive third component in the fragment shader. Without a usable canvas the loader retains the original PNG textures. Downloads are unchanged.

Estimated room texture storage including mipmaps fell from 44 to 34 MiB. The packed arrays also occupy 7.5 MiB of CPU storage. These allocations are separate from driver allocations and the browser's decoded image cache. Avoid reporting the GPU estimate as total process savings. Geometry buffers stayed at 27,255,804 bytes. Nine matched cameras submitted 8,106,715 triangles and 883 draws in each build.

The diagnostic tooling lives in `tools/interior/`. Use two independent Vite previews of a5599ce and the 09b build, then run `BASE_URL=http://localhost:4323 MOONPINE_URL=http://localhost:4320 bash tools/interior/cold09b.sh /tmp/moonpine-cold` into a fresh folder without other render workloads. The series alternates order between pairs. The readback includes GPU completion on the software renderer, browser startup after navigation, shader compilation and application work. It does not measure physical-device frame rate. The base0 through base4 and new1 through new4 directories are exploratory runs, some concurrent with other work. Only the cold directory is used for final timing.

For recorded evidence run `python3 tools/interior/compare09.py --packed` and `python3 tools/interior/verify09b.py`. The latter compares every furnished view and measures local contrast at representative seam locations. `node tools/interior/report09b.mjs` builds the illustrated review from the recorded PNGs. The room captures precede the addition of a missing-document guard for Node. The browser path is unchanged.

|Cold navigation, milliseconds|a5599ce samples|09b samples|Median change|
|---|---|---|---|
|First interior texture request|1419.8, 1386.1, 1157.9|1152.4, 1107, 1226.4|1386.1 → 1152.4|
|Ready with synchronized readback|10128, 10053.9, 9213.8|9969.8, 9377.5, 9636|10053.9 → 9636|

The 418 ms lower median is preliminary. Three samples per build and overlapping ranges do not establish a consistent speedup. In the independent repeated-walk test, measured backing store was flat at 144,833,313 bytes. Touch emulation recorded seven clock updates with a mean of 12.84 ms and peak 23.4 ms to CPU submission. See `09b/touch/walk.json`. Fixed mode reports no frame rate.
