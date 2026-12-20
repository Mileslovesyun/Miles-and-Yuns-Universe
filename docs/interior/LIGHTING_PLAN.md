# Winter light
Use a single manual 24-hour controller. Day 12, sunset 17, evening 18 and night 23 are initial art anchors. At evening return all saved Gate F values exactly. Interpolate sky, solar and lunar directions, key, hemisphere, fog, snow brightness, shadows, pond and glazing reflections. Keep the facade windows opaque. Update environment uniforms and invalidate static shadows when the sun, door or quality changes.

Exclude snow particles spatially from enclosed room volumes even when seen from the porch. Apply indoor atmosphere to interior surfaces only. Use room-level indirect fill for perceived daylight behind opaque windows, baked gradients, emissive panels and a small pooled set of nearby local lights. Prevent exterior fill and interior shadows from leaking through walls. Never switch off a visible room by camera position alone.

Warm chandelier in the entry, low amber simulated hearths, task lighting in kitchen and library, warmer soft bedroom and intimate memory lighting. Cool moonlight in dome with warm instruments below and original pavilion lanterns. At Stage 7 inspect transitions looking in and out, stair turns, glass sorting, enclosed fog suppression and evening reference at each camera. Leave costly effects off pending comparison.

## Stage 4 implementation

Open Display settings. Day selects 12:00, Sunset 17:00, Evening 18:00 and Night 23:00. The time slider covers every minute of the day. Custom indicates an intermediate value. The session opens at Evening. Time changes preserve position and camera orientation. A guided journey pauses when settings open.

The sky shader moves the sun and moon. The directional key is art-directed to retain the two Gate F shadow angles at 18:00. The hemisphere, key, fog, snow tint and glazing share the clock. The existing pond reflector samples the changed world. Low quality keeps its existing reflection limit. The opaque window assemblies stay intact.

The enclosed wall, tread and floor shader uses local positions, surface orientation, independent daylight fill and ten soft light gradients. These mark the entrance, living hearth, dining, kitchen, other hearth, bedroom, memories, reading, attic and grand stair. These gradients approximate indirect illumination and do not cast individual shadows. The dome and palm house retain their own glass and visible lamps. Weather exclusion uses the displaced particle position when the articulated rooms are active. The original sealed rendering path remains unchanged at Evening.

### Reproduction

Run npm run build and serve dist with Vite preview on port 4317. Use a fresh output directory for any new comparison.

```sh
export MOONPINE_EVIDENCE=.tmp/clock
CLOCK_CHECK=1 node tools/interior/facade.mjs
python3 tools/interior/difference.py
```

The fixed cameras exercise manual time, four presets, open glass connections and resealing before 20 reference comparisons. The browser logs count render calls, geometries and textures. These measurements cannot establish frame rate. Stage 7 owns final material response, room fixtures and moving reflection review. Stage 9 owns sustained slider, traversal and physical-device profiling.

## Stage 7 · Local lighting

The room shader computes bounded pools in castle metres on the existing material batches. Two inserts use the iron backing planes at Z 6.86 and −8.36. Their falloff stops behind each firebox. The dome receives additional cool fill at night. The glazing retains its clock-driven reflection color, without changing the approved evening reflection. Four sprites of the decorative garden railing project through the royal bedroom panels. The assembly stores and restores their exact radii and the point shader rejects zero-radius sprites before rasterization.

Use CLOCK_CHECK=1 LIGHT_CHECK=1 with tools/interior/facade.mjs for the four presets, manual adjustment and return to the twenty exterior cameras. The light study records the unadorned architecture before adding pendants. Use ARCH_CHECK=1 QUICK_LOOK=1 PENDANTS=1 POSES_ONLY=1 for companion fixture views. QUICK_LOOK is a reduced-resolution low-quality diagnostic that cannot run the reference comparison. These views show static reflections from both sides. Continuous motion on physical devices remains for Stage 9.
