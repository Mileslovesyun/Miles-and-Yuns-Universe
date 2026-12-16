# Gate E • Moonpine Castle exterior

**Internal visual PASS and technical PASS. Awaiting the user's visual decision.** Image 1 controls the castle. The remaining six images informed the other elevations, ironwork, glass and porch. The original composition, offset entrance and single pond remain. The browser is the presentation reference.

[Primary exterior](../../evidence/E/11massing.png) · [Facade](../../evidence/E/11sample.png) · [Stair](../../evidence/E/11stair.png) · [Conservatory](../../evidence/E/11glass.png) · [Porch](../../evidence/E/11porch.png) · [Square](../../evidence/E/11square.png)

## Recovery

Git contained no commits. Recovery used saved sources, captures and reviewer findings, then compared the brief, castle Blender and GLB files and seven village assets against the [Gate D archive](../../evidence/reports/E/baseline.txt). All matched. Stages 4 and 5 had passed. Stage 6 geometry was present but had unresolved review findings. Stages 7–11 and new PBR maps were outstanding. Existing glazing and village materials were retained. On the later interruption, all stages through 10 had passed, a Stage 11 capture had finished and the native material export recheck remained open. Saved outputs made reinstalling unnecessary.

## Stage record

Two independent inspection-only reviewers covered visual quality and technical quality. The resumed reviewers were quality_e and tech_e. Verdicts below include corrections. Numbers refer to image prefixes in evidence/E.

| Stage | Visual review | Technical review | Action and evidence |
|---|---|---|---|
| 4 • Primary | PASS | PASS | Tower courses, gable edges and cornices preserve the approved massing. See 4massing and 4facade. |
| 5 • Secondary | PASS after corrections | PASS | Removed crowded west and buried rear openings. Checked pointed windows and dormers in 5sample and 5massing. |
| 6 • Refined | FAIL then PASS | FAIL then PASS | Major detached supports, intersecting belt course, missing lantern mounts and insufficient door clearance. Reset the balcony origin, lowered the ring, added mounts and stopped at local depth 6.74 m. Replaced opaque conservatory trim discs with open rings. See 6stair, 6glass, 6north and 6east. |
| 7 • UVs | PASS | PASS | Metre-based pitch and cylindrical mapping, checker study and 12,988 opaque triangles checked. Minor taper distortion near the spire tip. See 7sample and uv-tests.txt. |
| 8 • Materials | PASS | PASS | Three Material Maker graphs, six web maps, scalar roughness and matching dormer slate. Orientation, scale, color space, memory, opaque and transparent transitions reviewed before lighting. See 8sample, 8glass, 8stair, 8north and [material verification](../MATERIALS.md). |
| 9 • Atmosphere | PASS | PASS | Warm windows and lamp glow, transparent framing and rippled pond reflection. See 9massing and 9glass. |
| 10 • Integration | PASS | PASS | Distant detail culling, shadow changes, reflection-aware counters and moon placement. Stage 10 pond submitted 109 calls. See 10massing and stage-10.txt. |
| 11 • Final | High issue corrected, PASS | PASS after corrections | See the findings and verification below. |

## Stage 11 findings

The first inspection passed composition but identified a high-priority bare cliff and platform, plus medium issues with uniform glazing, entrance detail and a fir obstructing the conservatory. See [the earlier view](../../evidence/E/first-pass/11massing.png). Layered rocks, snowy shrubs and firs now follow the steps and rim. The western valley has a lit ridge settlement. The window lighting varies across the facade. The porch gained iron and gold details and the camera now looks through the conservatory. The last pass brought the crest in front of the crossbeam, varied distant roofs and extended banks around the east edge. Both rechecks passed. The visual reviewer still notes slight repetition in distant houses. The geometry and ornament are more stylized than the first reference.

The technical reviewer found the stair exclusion needed to extend beyond the new rocks. Two later low overlaps were corrected. The final sweep covered 122,494 hillside triangles with no degenerate faces or accessible intersections above 32 cm. The glass camera stays clear. The primary route ends at the exterior door.

## Verification and decision

See [tests](../../evidence/reports/E/tests.txt), [build](../../evidence/reports/E/build.txt), [production capture](../../evidence/reports/E/verified.txt) and [performance](../PERFORMANCE.md). The approval ledger remains at Gate E. Gate F requires a separate decision after integrated-world work.

The final production run exited successfully. All 14 bookmarks rendered without reported browser errors. Walking from the pond bookmark reached the porch and stopped at (30, 26.65, −238.168). The plan, bridge reset, return to the square and castle switch passed. All 16 automated tests passed. The four GLB checks reported zero warnings and errors. The approved village files also passed the separate checksum check.

## Garden refinement • Awaiting Gate E approval

Independent visual PASS and technical PASS. The [conservatory](../../evidence/E/gardens/glass.png) now shows individual fronds, flowering planters and trailing baskets. [Stair planters](../../evidence/E/gardens/stair.png) sit on raised mounts. Additional rock cover hides the exposed eastern extension. The [upper walk](../../evidence/E/gardens/start.png) connects all four sides. The revised paving closes two small gaps and the west fir trunks reach the rocks.

The technical recheck found floor support at 1,000 samples, 45,508 nondegenerate planting triangles and no route collisions. The [production browser test](../../evidence/reports/E/garden-walk.txt) completed a circuit using the movement pad, returned to the porch, exited, reentered with emulated touch and moved by keyboard from the approach. The [automated tests](../../evidence/reports/E/garden-tests.txt) include both loop directions. All 17 passed and all four model files validated. Village asset checksums were unchanged. Physical mobile devices and hardware frame rates remain unverified.
