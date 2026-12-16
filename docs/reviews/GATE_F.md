# Gate F • Integrated world

The approved buildings, stairs and garden route remain the reference. See [integration intent](../INTEGRATION.md). The lead ran the implementation and checks. Separate visual and technical reviewers inspected the stages. Miles visually approved Gate F. The verification limits below still apply.

| Stage | Visual inspection | Technical inspection |
|---|---|---|
| 1 Direction | PASS, continue the village light and fir family | PASS, reuse local assets and existing corridor |
| 2 Scale | PASS, keep open views from the bend | PASS, existing world and eye scale |
| 3 Blockout | PASS, inherited crossing and approach | PASS, 972 road and bridge samples within 0.000001 m |
| 4 Structure | PASS, retain three readable arches | PASS, single road profile |
| 5 Secondary forms | PASS after completing the woodland | Medium issue resolved, 161 crowns now have instanced trunks rooted below grade. Recheck PASS |
| 6 Details | PASS after varying banks, adjusting fence and clearing the west lamp at 121 m | Medium issue resolved, banks that crossed the margin by up to 0.43 m now follow each section per vertex. Recheck PASS with over 0.24 m clearance |
| 7 UV | PASS, paving direction and scale | PASS, two metre repeat and nondegenerate bridge mapping |
| 8 Materials | PASS, matched existing square surfaces | PASS, existing normal maps and masonry reused |
| 9 Light | PASS, warm lamps and clear overlook | PASS, shared glow geometry |
| 10 Integration | PASS, portrait margin recommendation addressed by widening the narrow castle overview | PASS, corrected the final heading on return and enabled WASD while the progress range has focus |
| 11 Final checks | PASS, both browser views and the portrait controls reviewed. Firefox arrival capture rechecked separately | PASS, 18 tests, four validated GLBs, two browser engines and touch emulation |

## Evidence and limits

- [Stage captures](../../evidence/F/) include the square, approach, overlook, bridge, castle, descent and portrait controls. The bridge side view has a small visible fir tip near the right landing. The lane and arches remain open.
- [Tests](../../evidence/reports/F/tests.txt) include 1,201 positions each way with collision and height checks. [Public file comparison](../../evidence/reports/F/assets.txt) covers all 15 files from the Gate E Gardens archive.
- [Chromium](../../evidence/reports/F/chromium.txt) and [Firefox](../../evidence/reports/F/firefox.txt) exercised deferred castle loading, reduced motion, pause, resume, range keyboard input, both destinations, display settings and free movement. The browser runs used seeking between checkpoints. A full uninterrupted real-time browser trip is NOT VERIFIED.
- [Touch](../../evidence/reports/F/touch.txt) records a separate Chromium journey launch and the final portrait captures. The logged fetch error is a deliberate simulation of castle load failure. Retry succeeded. See [performance notes](../PERFORMANCE.md) for remaining device coverage.
- Firefox initially captured the previous frame at the porch. Waiting for the overview position and a subsequent rendered frame restored the expected pond panorama in [the new capture](../../evidence/F/firefox-castle.png).
