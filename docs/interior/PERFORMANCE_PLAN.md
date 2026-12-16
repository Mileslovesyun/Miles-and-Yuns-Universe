# Runtime budgets
Node 24 baseline build passed with a 723.84 kB main bundle warning. All 18 tests and four GLB validations passed. Chromium at 1100 × 720 uses SwiftShader. The first tower sample (73 draws) includes shadow refresh. Warm unchanged tower is 39 calls, 399,650 triangles. Warm glass room is 36 calls, 399,518 triangles. See concealed/sightlines.json and historical audit. No conversion to hardware FPS.

Measure cold startup, first usable frame, castle entry latency, 10 repeated traversals, open doors, dome and pavilion, returning outside and manual clock scrubbing. Log hardware, browser, viewport, quality, frame mean/p95/p99, draw calls, triangles, allocated texture and geometry bytes, renderer resource counts and retained memory. Separate loaded and cold poses. Repeated cycles must plateau. Reject visible gaps, severe transition spikes, disappearance through glazing or continued memory growth.

Physical desktop Chromium and Firefox target 60 FPS at 1080p with 30 FPS fallback. Android Chrome and iOS Safari target sustained 30 FPS. Verify actual simultaneous touch and thermals separately. Hardware NOT VERIFIED here. Require hardware evidence for Stage 9.

Cull conservatively by frustum and recursively visible portals including shadow and reflection views. Keep glazing and open connections resident. Instance repeated forms, share textures, batch static geometry per room while retaining interaction IDs. Reduce device resolution, shadows, reflection refresh and particles before changing presentation. Preserve the continuous architecture.
