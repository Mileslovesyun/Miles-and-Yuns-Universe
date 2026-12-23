# 14 · One walkable model, three views

The reviewed [site](../WORLD_LAYOUT.md), [castle stops](../../src/interior/graph.ts) and [plates](../../src/interior/plates.json) are inputs, not a final navigation mesh. `identify` includes fallbacks and threshold tolerances; a room string alone cannot establish collision, visibility or floor.

## Geometry contract

Metres, Y up, north −Z, exterior tree origin. Castle foot point local (x,y,z) → (x+35,y+25,z−245); [action camera](../../src/interior/actions.ts) additionally includes 1.65 eye height. Never add that offset to a foot twice. Bake bounds per layer, north-up pixels = offset + scale × (X−minX, Z−minZ), inverse for picking. Rotate only the optional heading layer. Persist semantic zone/floor IDs and nav revision, not array indices. Test D051 threshold and bridge endpoints against [navigation brief](../interior/NAVIGATION_ARCHITECTURE.md).

Build a versioned offline export from outdoor obstacle footprints, road centreline and sampled height field (`layout`, `journey`, `walk`, `terrace`), interior plate rings including holes, actual `walk.ts` walls and stair runs, `portals.ts`, fittings and furniture obstacles. Subtract voids/headroom failures, inset for .35 m radius and clearance, constrain .18 m step and 1.80 m headroom. Triangulate **per supporting layer**; connect only witnessed adjacent treads, landings and valid door thresholds. Preserve spiral waypoint order and dome interlock. Validate all graph links both directions against current swept collision; graph is a regression oracle, not a list of straight lines. Export compact polygons, portal edges, safe spawns and points of interest for client and server. Separate moving blockers from static mesh.

## Presentation

- Outdoor: illustrated ink silhouettes and sparse gilded paths aligned to anchors, snow contour and fir texture, hero tree, market, named roofs, road, overlook, bridge, pond, gardens and porch. No invented lakes or explorable forest. Show current route, direction, accessible stops and both consenting positions.
- Castle: project actual floor polygons, walls, doors, stairs, corridors and exits. Select Ground + garden, Residence, Wings, Core, Attic, Crowns; expose intermediate west/east and balcony inset datums separately. Label by [inventory](12_CASTLE_ROOM_FUNCTIONAL_PLAN.md), current floor emphasized, partner on another floor as a stair cue, not overlaid at same XZ. Provide text route and interactive list, step count, closed-edge state and optional confirmed travel to vetted broad nodes only.
- Minimap: reuse cached vector tiles and marker transforms at 5 Hz, no second Three render. Collapsible, high contrast, scalable and screen-reader alternative. Map-only mode loads geometry data after authorization, no GLBs. No physical GPS or background tracking.

## Find / Join

Navigation acceptance includes [phone hall arrival](09_UI_UX_DESIGN.md): trace entry and exit and test orientation after restoration. East +10.85 is a stair waypoint only, never a destination. Enforce [shared cap/guard interlock](13_MULTIPLAYER_ARCHITECTURE.md) between 19E and 17. Route toward shared room entry until same-room pose sharing is allowed; never query a hidden pose to refine the path.

Check current sharing and freshness; invite if needed. A* over layers with walking cost, stairs and door actions. Funnel only within a free polygon corridor and resweep each shortcut. If a door can be opened, stop and prompt; otherwise remove edge. Terminate at legal adjacent free space, never occupied point. Replan when target changes layer, obstruction changes or distance drifts >2 m, at most twice/s. No route → explain obstruction, offer common meeting point. Optional short pooled gold glints on the visible segment only; stop at doors, no wall leaks, static arrows for reduced motion. Joining never moves the partner. Lose consent or session → erase marker, path and cached target immediately.

Hash source geometry, semantic IDs, collision parameters and export together. CI rejects orphan anchors, layer jumps, invalid returns or stale manifests. Verify projection round trips within 5 cm, every stop from porch and back, B19 vs B20, pass through 07S, opposite flights at same XZ, both shafts, occupied door, locked cap, stale partner, dynamic furniture and geometry upgrade. Compare traced route to actual feet and floor plan; no manual edits to navigable outlines. Keep previous complete manifest with client/server rollback.
