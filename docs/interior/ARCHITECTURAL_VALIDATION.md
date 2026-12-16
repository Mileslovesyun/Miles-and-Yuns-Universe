# 01 · Measured architectural study
Read with the [room schedule](ROOM_SCHEDULE.md), [navigation plan](NAVIGATION_ARCHITECTURE.md) and [evidence](../../evidence/interior/01/). Local metres, X east, Z south. Add (35,25,−245) once. The castle body including projections is 33.81 × 24.15 × 26.06 m. Eleven closed stone bodies occupy roughly 5,909 m³ together. Existing enclosed room count is zero.

## Sources and method
Use the preserved survey, feasibility, navigation, rendering, material, performance and handoff documents in docs/interior-audit, including all 17 plates, 22 renders, the 60-component inventory and 107 window/door entries. The approved single world replaces the earlier alternative architecture.

We decode indexed positions with identity-transform assertions. Horizontal sections join edge-plane intersections by convex hull within each convex host profile. Complex arches appear in raw section drawings only. Union before insetting. Intersect floor and overhead profiles including elevation breaks, subtract both flues and reserve 0.30 m perimeter. This tests proposed relief after removing buried faces, roof intrusions and internal discs. It does not imply voids exist in the shipped GLB. Solid overlaps by pair, disjoint zone boundaries and shared edge lengths are in survey.json. Runtime trace independently matches all opening datums before batching, plus 20 large drum bands.

|Local Y|Screened area m²|Nominal panels crossed|Design response|
|---|---:|---:|---|
|0|403.16|0|Separate pavilion and entry relief|
|4.15|396.52|0|Inset the .22 m slab at four rotunda trim envelopes|
|7.30|387.15|9|Side wings only, relieve all local trim envelopes|
|8.80|339.73|20|Restricted core with west split stair|
|12.50|53.18 + 19.41 + 13.55|13|Three independent pockets, setbacks at dormers and tower trim|
|15.24|19.21 + 6.44 + .95|0|Tower screens only. Central residual disappears with visitor radius.|
|15.55|18.10 + 5.65|0|Rotunda check above the original snow cap|

The 2.4 m standing test includes the actual narrow tower sections across the height. This explains small differences against the audit. A 0.22 m trial slab is checked against full trim, including below-sill projections and keystones. Conservatively trim the proposed floor polygon around each affected assembly with an additional .03 m allowance. Inset guard/lining at voids. No slab may extend through a panel. The +7.30 and +8.80 plans divide a single tier. No blanket floor across them. No basement.

## Analytical preflight
Use the [sections](../../evidence/interior/01/sections.png) and [screen](../../evidence/interior/01/masks.png). Each surveyed height is drawn across four sections. The working envelope excludes chimneys 21 and 22 where they rise above +10. Keep hearths electrically simulated. Remove only buried portions of slate caps, slab ends and bands on named derivatives. Maintain their exterior UVs and normals. Rebuild wall linings and true slopes around the union. Cut no new roof opening.

The proposed D051 path clears porch masses at +.06, .90 and 1.84 apart from intended cuts 02 and 37. The offset hall leads to an east-west return stair clear of both flues. Check a continuous stairwell above both runs, minimum 1.32 m landing depth and .22 m construction. Repeat stair and guard checks on finished mesh before release. Route grids use .05 m intervals and .35 m inset, before partitions. Samples prove reserved space only. Independent landing links and tower helix checks do not establish a continuous walk. Stage 2 must demonstrate it.

## Reproduction
From the isolated root with Node 24 and installed lockfile dependencies, use Python 3.12 with numpy, scipy, Pillow, matplotlib and shapely 2.2.0 (local install under .tmp/geometry supported). Run `bash tools/interior/check.sh`. For fresh baseline images use `npm run build`, `node_modules/.bin/vite preview --port 4317 --strictPort` and the two Playwright fixtures sightlines.mjs and conceal.mjs in tools/interior on a scratch checkout of the unchanged application. They use a test-only probe tied to the original production bundle. Preserve reference evidence before a rerun. No historical capture tool should overwrite a submission.
