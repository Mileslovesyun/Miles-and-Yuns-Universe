# Gate B measurements
Chromium with SwiftShader at 1440 × 900. See evidence/reports/browser.txt for per-camera render counters. Counts include the initial static shadow pass when rendered. Single GLB about 32 kB. A temporary glTF Transform Meshopt trial produced about 14 kB. Keep the uncompressed kit for now. KTX2 is deferred until textures exist. Vite flags the 626 kB minified JavaScript bundle (158 kB gzip). Revisit splitting when adding zones.

No hardware FPS or GPU memory certification. Test the final route at 1080p on real desktop graphics, targeting 60 FPS and a 30 FPS minimum on reduced settings. Track frame-time percentiles, quality, GPU and browser. Aim for 250 typical calls, 400 complex, 1–2 million visible triangles, 3 million peak and 512 MiB active textures. Assess Chrome, Edge and Firefox, then Safari where available. Record exceptions.

## Gate C
Production evidence in evidence/reports/gate-c.txt and gate-c-checks.txt. At 1440 × 900 in Chromium software rendering the captures ranged from 59 to 153 calls. The peak 524,582 triangles includes the initial shadow pass. Meshopt reduced the square from 11.09 MB to 3.49 MB. The reviewer checked decoded bounds within 1 mm and 158,084 retained model triangles. The validator does not inspect EXT_meshopt_compression itself. Its other informational notices concern UVs used by browser-supplied maps. Zero validation errors or warnings. Vite reports a large JavaScript chunk, 664 kB minified and 171 kB gzip. The production directory is approximately 4.4 MiB.

Snow and chimney motion freeze on detected SwiftShader or llvmpipe, reduced-motion settings and still captures. Interactive rendering can be slow under software emulation. No hardware frame-rate claim.

## Refined village
The runtime square is 4.46 MB compressed. The build totals 5.3 MiB. The first perspective render including the one-time shadow pass submits 179 calls and 769,170 triangles. The new snowman merges colored parts in one mesh. Eight signs use individual canvas textures. Extra near-tree snow geometry is instanced. This pass adds rendering work and requires GPU measurement before final release. The Vite JavaScript size advisory remains.

## Gate D
The Blender export is 693,812 bytes. The production directory is approximately 6 MiB. The minified JavaScript bundle is 716.49 kB, 188.44 kB gzip, and still triggers the Vite chunk advisory. The model and hilltop planting and rock masses use 32,846 triangles. Static material batches and three separately sorted glass surfaces reduce those 62 meshes to 17 at runtime. Both distant ridgelines use one instanced mesh.

Chromium with SwiftShader at 1440 × 900 submitted 47 calls and 102,932 triangles for the initial pond view including shadows, down from 153 calls before batching. The first village frame including shadows submitted 190 calls and 836,234 triangles. Camera changes between the village and castle relocate the static shadow map. See evidence/reports/gate-d.txt and gate-d-village.txt. Walk input checks use a 720 × 450 viewport to limit software rasterization time. No hardware frame-rate claim.

## Gate E
The build is about 7.2 MiB. The JavaScript bundle is 740.31 kB minified and 197.87 kB gzip. Vite still flags the large chunk. Six 512 × 512 PNGs take about 1.1 MiB on disk and an estimated 8 MiB as RGBA8 with mipmaps. The 2048 px originals and editor stay outside dist.

The production Chromium SwiftShader run at 1120 × 700 submitted 114 calls and 1,017,814 triangles at the pond, including the initial shadows and reflection. The north elevation was heavier at 268 calls and 1,514,870 triangles. These are submitted triangles across passes, including repeated geometry. Landscaping increased costs relative to Stage 10. The optional 512 × 320 pond reflection is hidden on the map and at a distance. Detailed architecture and alpine branches are culled from the square. Walk checks use 720 × 450. See [capture counters](../evidence/reports/E/verified.txt). Software rendering is slow. Hardware frame rates and other browsers remain unverified for Gate F.

## Gate E garden refinement
The 1120 × 700 pond capture submitted 125 calls and 1,190,670 triangles across passes. The north elevation submitted 276 calls and 1,660,446 triangles. Folded leaves and flowers share one vertex-colored batch. Walking caps pixel ratio at 1 on hardware and 0.65 under software rendering. The production JavaScript bundle is 746.16 kB minified, 200.23 kB gzip. The size advisory remains. See evidence/reports/E/garden-views.txt and garden-build.txt.

## Gate F
The production output is 7.2 MiB. Vite reports 723.84 kB for the main script (191.34 kB gzip) and 30.87 kB for the castle module (13.12 kB gzip). The main chunk still triggers the 500 kB advisory. The square renders before the castle finishes loading on normal entry. Direct journeys wait for both areas.

Light caps the pixel ratio at 0.75, removes shadows and the pond reflection, and limits snow to 1,200 points. Balanced and High use 3,100 and 4,600 points respectively. In Chromium the 900 × 570 Light overlook capture submitted 50 calls and 469,974 triangles. The High bridge view submitted 129 calls and 1,221,102 triangles. The views differ, so these are workload samples, not a controlled comparison. See evidence/reports/F for logs. Software WebGL is slow and freezes ambient motion. Hardware FPS, GPU memory, physical mobile devices and Safari remain NOT VERIFIED.
