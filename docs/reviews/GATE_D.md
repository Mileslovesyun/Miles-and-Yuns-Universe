# Gate D review • Moonpine Castle

**Independent visual and technical reviews passed. Human approval is pending.** The user supplied the final exterior target, with image 1 taking precedence. The review concerns composition, scale and the exterior walk. Windows, finished stone, snowy slate, decorative balconies, detailed steps, reflective ice, final lighting and planting are reserved for later stages.

## Stage 1 • Concept and references
The inspection found the early studies, an oversized hill reservation and no authored castle model. Earlier alternatives were retained in docs/archive/pre-reference. Both reviewers passed the revised direction in [CASTLE.md](../CASTLE.md) and the [silhouette study](../../evidence/D/castle.png). The primary image determined left and right, the asymmetric entry, the single pond and the two glazed volumes.

## Stage 2 • Site and scale
Both reviewers passed the [site study](../../evidence/D/site.png). The bridge axis and porch align at world X 30. The bridge terminates on the lower platform left of the water. The reviewers requested a clear view of the bay, similar apparent tower heights, a sound glass and stone junction, and protection from lateral stair entry. The final measurements in CASTLE.md include the stage 3 porch and spire corrections.

## Stage 3 • Blockout and corrections
| Review | Observation | Resolution and recheck |
|---|---|---|
| Visual | The initial camera cropped the pond, the mountains competed with the spires and the aerial view exposed sky below the terrain. | Reframed the study, lowered the far ridges and extended the valley floor. The reviewer confirmed the full pond, both flights, skyline and closed terrain. |
| Technical | The first conservatory cut extended into the glazed roof. | Continuous upper glass rings and skylight now meet the partially trimmed lower panes against the tower. A standalone GLB test caught missing transparency in the exported material. The corrected asset passes all material checks. |
| Technical | The earlier tower intruded into the pedestrian route under the porch. The terrace admitted walkers into planting and retaining stones. | Moved the west tower back and left, extended the porch and bounded the planted margins. A repeat eye-height sweep found no accessible obstructions. All 13 walk starts passed. |
| Visual | The location control touched the glass crown. | Tightened the castle header and allowed more headroom on small displays. The reviewer opened both updated pond images and confirmed that the controls clear the tip. |
| Technical | Drawing individual structural parts and mountain silhouettes raised submission counts. | Batched opaque geometry by material and instanced both skylines. The reviewer compared bounds and triangle counts before and after and confirmed the three glass surfaces still blend independently. |

The first view keeps the spire slightly above the glazed crown. The four landmark centers in the reference fall at approximately 39%, 52%, 73% and 86% of frame width. The projected GLB landmarks pass a four-percentage-point tolerance in the 16∶10 review image. These measurements evaluate composition only.

## Evidence
- [Clean massing](../../evidence/D/massing.png), [interactive framing](../../evidence/D/pond.png), [aerial view](../../evidence/D/aerial.png), [site plan](../../evidence/D/plan.png)
- [Village sightline](../../evidence/D/village.png), [overlook](../../evidence/D/overlook.png), [bridge profile](../../evidence/D/arches.png), [bridge arrival](../../evidence/D/bridge.png)
- [Pond terrace](../../evidence/D/terrace.png), [stair approach](../../evidence/D/stair.png), [walk under porch](../../evidence/D/porch.png), [conservatory](../../evidence/D/glass.png)
- [South](../../evidence/D/south.png), [east](../../evidence/D/east.png), [north](../../evidence/D/north.png), [west](../../evidence/D/west.png), [Central Square](../../evidence/D/square.png)
- [Build, tests, model validation and asset checksums](../../evidence/reports/gate-d-checks.txt), [castle browser results](../../evidence/reports/gate-d.txt), [village browser results](../../evidence/reports/gate-d-village.txt)

The automated path checks combine the two routes around the Christmas tree with the uphill road to the door and back. The browser check walks the last portion to the door using keyboard input. Independent tests cover bridge edges, the open arches, stair sides and landing height, the blocked pond and porch clearance. The camera follows a ramp within one riser of real step geometry. A byte comparison of 62 files with the Gate C archive confirmed the village GLB, all six tile maps, the original village modeling files, dressing scripts, village evidence and original brief remain intact. The northern route, hill and skyline now appear beyond the square. The location button opens the castle bookmarks.

The browser evidence is Chromium with software WebGL. Hardware frame rates, dedicated GPU memory and other browser engines are **NOT VERIFIED**. The blockout uses intersecting architectural masses, temporary colors and simplified terrain. The detailed structural junctions, terrace finishes and final atmosphere remain open.

The first high-resolution village input test timed out during simultaneous software renders. The final check kept all eleven village stills at 1440 × 900, used 720 × 450 for movement, and passed walking, reset and recovery after a simulated missing village asset. The final castle capture also passed the map, bridge reset and two-way location switch.
