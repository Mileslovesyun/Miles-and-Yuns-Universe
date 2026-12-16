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
