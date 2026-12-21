# 01 · Independent review record

|Reviewer|Finding and severity|Correction and reinspection|
|---|---|---|
|visual_d · visual|FAIL major, comparison.jpg showed telescope and seating through glass.|Owner selected adjoining amenities. All four concealed pairs identical. PASS after reinspection. Minor ground, upper and attic labels corrected and passed second check.|
|technical · technical|PASS. Both ZIP hashes, 334 tagged files, fsck, typecheck, build, 18 tests, 8 pairs and route starts checked. Minor missing-file and start-point check suggestion.|Maximum observed start deviation .033 m. Added automated required-pair and .05 m start assertions. Rerun clean.|
|technical_d · architecture|FAIL major, lower split stair endpoint .62 m from wing. Check buried lantern and +10.85 sector.|Added supported landing and overhead opening. PASS on independent buffered route check, rooms 13–15 connected. Lantern margin .141 vertical and .203 horizontal after rise. No +10.85 plate.|
|tech_e · performance/device|PASS for software baseline. Minor cold shadow-zone measurement caveat. Physical hardware NOT VERIFIED.|Separated 73-call cold pose and warmed 39-call tower, 36-call glass room. Hardware remains a later required test.|

All four verdicts cover survey feasibility only. Operable portals, walking, guard collision, actual production facade comparisons and device performance remain open for later stages.

# 02 · Recovered greybox review

|Scope|Verdict and evidence|Next verification|
|---|---|---|
|visual_02|FAIL major. Residual seams after two corrections against matching controls. 20 changed pixels in entrance view, 22 in glass tower view, 130 in conservatory view. No identifiable new furnishings or silhouette changes.|Check original triangle interpolation, clipping, threshold and draw ordering. Repeat all ten pairs and refresh open-door views.|
|technical_02|FAIL critical. The closed B15 wall can be crossed at world (35.24,30.80,−256) with displacement (0,−2). D051 inner prompt requires less than 1.70 m while the interlock requires at least 1.78 m.|Restrict crossings to the open portal width minus visitor radius. Match prompt and action range to the swept leaf. Add closed-wall and inside operation regression tests.|
|geometry_02|FAIL critical. Independently crossed B15 to local Z −12.83 at X 2.45. D051 and helical centre lines passed preliminary headroom samples.|Reinspect the full clearance around actual cut openings and all landings including guards and balcony access.|
|cost_02|FAIL major. Chromium measured 6.03 seconds of synchronous cutting, 6.20 seconds including greybox. Independent Node test agreed. Approximately 28.4 MB additional geometry and 166 leaf meshes activated together.|Precompute the derivative or move construction off the main thread. Limit activation to moving components and remeasure cold load and transitions. Physical devices NOT VERIFIED.|

The findings above refer to the earlier blocked submission. The owner authorized the continuation below.

## 02 · Reinspection after recovery

Previous controls and review findings are retained. The intermediate set is `evidence/interior/02/validation`. The final candidate is `index-Bf2YV4M4` in [recheck](../../evidence/interior/02/recheck/). Reviewers remained read-only.

|Review|Finding|Correction and reinspection|
|---|---|---|
|visual_02|FAIL major on upper walls and attic. Exposed slate backs, inward dormer projections and missing return guards. The earlier 10 closed controls had passed.|Intersected the same pitched profiles for the cut shell and inner lining, enclosed the attic perimeter, trimmed the spire and guarded the stairs. visual_check passed the 20 controls and upper views on the intermediate build. Reframed the downward west return per the reviewer's request.|
|geometry_02|FAIL major. Missing physical slab tops at W087, the three rear exits and six balconies despite analytic support. Dormer backs intruded at the west summit.|Added permanent bridging thresholds. Cleared the tapered west crown inside the slate profile. The revised landing bridge and guard allow a full 89-rise east round trip.|
|technical_02|FAIL major. Closing north exits disabled the path to the promenade. B20 allowed closure too near the visitor.|Separated permanent exterior paths from the moving leaves and verified support in the proposed closed state before operation. New outside closure and shallow-deck tests pass. The original B15 bypass and inside D051 prompt were also rechecked.|
|geometry_check|FAIL major on the intermediate build. A hidden section of conservatory glass crossed the kitchen route at Z 1.197. Minor west turn shortfall of 8.6 mm.|PASS on final candidate. The worker trims the concealed overlap in the opaque wing. Twelve additional rays clear the pane. The 1.67 m turn follows the diagonal before resolving wall slides. Independent walk covered 42 stops, 41 links, 13,866 samples, maximum rise 0.1796 m, all 12 closures on return. 6,630 threshold rays, zero failures. West overhead 1.93 m. B15, D051 and the guarded hatch passed.|
|technical_check|FAIL major on the intermediate build. The entrance opened outward through a visitor, and the recessed slides could strike the operator.|Turned the entrance inward. Reserved the swept areas, shortened the slide recess to 80 mm, rounded open panel collision corners and constrained action positions. Added swept-motion regression cases.|
|performance_check|Original 6.03 s synchronous carve was a major failure.|Moved work to a module worker. On the intermediate build 136 heartbeats ran during 2.72 s of worker activity with zero long tasks in that interval. Ten rendered entrance cycles and three all-door cycles held at 183 geometries, 31 textures and 38 programs after warm-up. Endpoints took 0.2–0.6 ms of CPU work. Forced GPU readback took seconds on SwiftShader. These are software diagnostics only.|

Minor items assigned to the architectural lead for Stage 5 include hairline seams at the ridge and attic roof joints. The efficiency lead owns cold finalization, shadow refresh, upload cost and retained geometry measurements on physical devices for Stage 9. The control and camera pass owns simultaneous input, focus, prompt placement and smoothing.

### Final build reinspection

**Technical · PASS.** technical_check verified index-Bf2YV4M4 and walk-BY_zJVK9. The original D051 standing position cleared moving triangles by 0.751 m, improved from 0.00013 m. With the leaves open, a 0.63 m lateral offset passed with 0.371 m clearance. Offsets of 0.70, 0.79 and 0.815 m were blocked. B25 had at least 0.516 m clearance at the operating point. The reviewer independently traversed all stops and walked all three north approaches with the neighbouring doors also open. The original B15 side failures stayed blocked.

**Performance · PASS for the Stage 2 regression.** performance_check used Chromium 156.0.8078.79 SwiftShader, 1100 × 720, balanced, during concurrent captures. The worker processed 28 requests including the buried glass, yielding 22 replacement batches. During 7.888 s of carving there were 311 heartbeat intervals, maximum 80.4 ms. Main-thread finalization took 488 ms. First-open submission took 586 ms, warm submission 2–27 ms. Derivative geometry used 29,350,608 bytes, 3,889,632 more than the active original batches. Both sets remain resident.

Three rendered entrance cycles and one simultaneous stress cycle held at 183 geometries, 31 textures and 38 programs after first opening. Closed / open counts were 68 / 72 draws, 730,658 / 840,852 triangles. Across 840 simulated entrance ticks the mean, p95 and p99 were 1.00, 2.50 and 30.2 ms. With all twelve openings moving simultaneously they were 9.77, 42.6 and 48.3 ms. Forced readback took 8.68–10.89 s in both states. No sustained hardware frame rate follows from those observations. Stage 9 must profile the cold costs and retained buffers on isolated devices.

**Visual · PASS.** visual_check inspected all 40 captures of the final build. All 20 sealed controls matched the originals byte for byte with zero changed pixels. The entrance now opens inward, and the closed porch before and after walking matches exactly. The revised west-return angle shows the end guard and descending treads. No roof or dormer backs were exposed. Minor finish seams remain assigned to Stage 5.

**Decision · Stage 2 PASSED.** All four reviewers passed this build in their assigned scopes. The browser test returned to the identical porch position. No blocking Stage 2 finding remains. This decision covers the greybox only. The Stage 3 camera and input checks and later physical hardware tests remain open.

## Stage 03 · Camera and controls

Evidence in evidence/interior/03. Four independent scoped passes.

- Architecture and navigation PASS. Independent replay visited all 42 stops, resealed the doors and returned to the square. Measured eye offsets were −111 to +66.5 mm. At 16∶9 the near-plane corner distance of 124 mm fits within the 350 mm margin. The upper camera bound of 1.809 m clears the measured west turn at 1.93 m.
- Technical FAIL → PASS. Major shortcut leakage while focusing controls. The lead suppressed shortcuts on interactive targets, cleared held keys and restored canvas focus after door actions. Reinspection confirmed suppression of E, W, Right and R, then successful door operation and return in browser.log.
- Visual PASS. Entry, shut interior, stair and matching porch return frames inspected alongside upper landing and tower views from Stage 2. Minor keyboard hints on touch fixed by the lead. Reinspection confirmed touch wording, clear controls and concurrent movement and look in phone-entrance.png, phone-hall.png and phone.log.
- Performance PASS for incremental camera cost. One reusable vector, no extra render pass or GPU resources. Final bundle grew 0.96 kB minified and 0.41 kB compressed from Stage 2. Size advisory assigned to the Stage 9 lead.

NOT VERIFIED on physical devices or in rendered motion for every aspect ratio and stop. The full traversal is simulated. Hardware profiling and sustained traversal belong to Stage 9.

## Stage 04 · First lighting pass

- Architecture PASS after correction. The first mask missed 414 sampled points just behind D051. The lead extended the threshold shield to local Z 6.46 and added a regression check. Independent reinspection found zero misses at 354,090 points over the seven plate polygons at 0.05, 1.65 and 2.05 m above each plate.
- Technical PASS. The lead aligned the moon halo falloff on both sides of 18:00 and prevented overlapping lunar discs. Independent reinspection checked both shader paths, confirmed shelter at 59,220 entrance samples and checked that the porch stays exposed.
- Visual PASS. The four front and hall views and the two daylight and night glass pairs showed distinct times and readable circulation. Both evening frames reviewed in the first run are byte-identical to the repeat frames. Continuous moving reflections remain for Stage 7.
- Performance PASS on incremental scope. After the first garden view, the software renderer reported 215 geometries and 39 textures through all remaining presets. The hall recorded 72 calls, the dome 228 and the garden 77. Front calls ranged from 96 to 130. The Stage 9 lead owns the cost of ten light gradients per fragment, shadow refresh during slider use and the Vite size advisory. Sustained GPU timing, memory recovery and real phones remain NOT VERIFIED.

See evidence/interior/04/final/browser.log for renderer counters. A final touch-only wording change in the settings dialog was included in the phone recheck.

## Stage 05 · Interim pointed head study only

Visual inspection passed the first pointed profiles with a minor finding about pale trim. The lead darkened the outer moulding. The library reveal faced a raised floor, so the lead fitted a recessed bookcase. Check the wall above that shelf during the upper ceiling pass.

Architectural inspection initially failed for insufficient clearance beside the shafts. A 0.35 m disc now clears the projecting bases and shelf bounds. The lead moved the internal gallery partition 80 mm to accommodate the trim. Independent reinspection passed 1,248 lateral and corner probes and both affected gallery links in both directions. The new tests also cover overhead clearance. These are partial checks only.

### Hall and staircase increment

Architecture PASS on 10,288 radial rail probes and 494 arcade probes. The lead corrected an invalid clear-point assertion using the opposite newel verified by the reviewer. Technical PASS on the 5,072-sample route survey after the tread inset. Visual PASS for the ceiling, inlay, arcade and circulation. The lead increased straight tread depth after seeing fine gaps. Closely paired caps at the near turn remain a minor Stage 5 finishing item. Performance PASS for static batching. Measure expanded vertex memory before further replication. No physical device verification. This review covers the increment only.

### Royal rooms and roof study · scoped reviews

- Architecture FAIL → PASS. The back of the bedroom screen projected 8 mm beyond its collision boundary. The lead reserved 10 mm behind each fixture. Reinspection covered 1,120 fitting probes and 2,208 attic probes with 2.537 m minimum sampled clearance under rafters. At 20 degrees on both first spiral treads a visitor could reach a radius of 490 mm. The direct 530 mm limit below the shaft tops stopped the same move at 532.9 mm. All 720 probes at 529 mm were rejected. The closed observatory deck crossing remains accessible.
- Technical PASS for the new assemblies and their integration. No major findings outstanding.
- Visual PASS on eight studies. Minor items assigned to the finishing pass include stray amber glow on the bedroom screen, masonry lines at the Memory Room threshold and low contrast between spiral treads. The archive image shows a ceiling and wall only. Navigation is tested separately.
- Performance PASS for static batches. One extra iron colour batch. The last five room frames held at 207 geometries and 39 textures. Prioritize the salon and ridge stair in Stage 9 device checks.

### Windows and upper transitions · interim reviews

Architecture FAIL → PASS. W066 originally allowed the visitor 311 mm from a jamb. A rounded margin covers the entire physical case, including the 40 mm projection. All 7,200 face and corner probes now pass. The original position is blocked and a point at 351 mm is walkable. Another 10,303 valid positions showed no B15 panel incursion. The reviewer confirmed traversal in both directions.

Technical PASS for window backs, sliding panels and stair edges. Performance PASS for shared batches and two moving meshes. Profile repeated cycling, cold assembly and hardware in Stage 9. Visual PASS for the matched balcony pair and window studies. The reviewer flagged a minor broken seam above the library arch. The lead inset the shelf sides by 5 mm to separate them from the arch face.

## Stage 05 · Whole-building review

The final submission supersedes the library arch in earlier studies. The shelf surround and the two wall returns now form one extrusion. The measured partition endpoints are shared with the collision model.

- Architecture PASS. Independent traversal reached 42 stops over 82 crossings and resealed every door. The new library wall passed 7,128 independent rays. All 5,072 route clearance samples passed again.
- Technical PASS on the cumulative implementation. Independent sweep found zero holes in 19,800 library rays. All 101 automated tests and four GLB validations passed.
- Visual PASS. The seam above the shelf is resolved. Distinct minor findings remain on a roof slope behind the stair and at adjacent newel caps. The Stage 6 lead will check the slope seam with the UV grid and the cap spacing with the walnut finish.
- Performance PASS for Stage 5, moderate loading risk. The independent comparison measured 183,676 room triangles and 13.23 MB of geometry buffers versus 23,182 and 1.67 MB in Stage 4. The hall accounts for 126,340 triangles. One Node construction sample rose from 401 to 1,509 ms. This is not a browser load benchmark. Stage 9 owns repeated baluster instancing, spatial batching and physical-device profiling. Avoid replicating more dense ornament until measured.

Review captures, automated results and the final comparison are in evidence/interior/05/review. The standalone overview combines sixteen selected stills from the submitted increments.

## Stage 06 · Interim floor maps

Technical and visual reviewers passed the first projection and material samples. The visual reviewer flagged diamond inserts over the hall compass. The lead masked the tile pattern inside the perimeter ring and checked the corrected walking-height view. All four captures were byte-identical after isolating the shader cache key. All 103 tests passed, including area coverage by triangle count and continuous metre coordinates. This is an initial floor study only. Metal and roughness response remains open.

## Stage 06 · Architectural finishes study

Technical PASS on initial maps and shader, including independent projection checks across 163,012 nondegenerate triangles. Visual PASS on six stills with minor cross-grain on beams and stair risers. Lead changed projection before merging, added a three-axis regression test, and checked the recaptured staircase and galleries. 105 tests passed and four GLB checks returned zero errors. Minor amber glow in bedroom remains assigned to lead for lighting review. Phone sheet loaded six images at 390 CSS pixels in Chromium emulation. Physical devices and full stage acceptance remain unverified.

## Stage 06 · Full materials review

- Architecture initially FAIL, major. Fixed B18 jambs allowed the visitor to overlap the woodwork. Lead added rounded footprint checks in suites.ts. Independent reinspection PASS across 2,880 probes and a balcony round trip. All 4,128 slab triangles preserved.
- Technical initially FAIL on the same clearance and minor UV compression on 256 curved trim triangles. Lead selected the projection from the triangle normal. Reinspection PASS on all 1,136 B18 triangles and 30 texture hashes. Regression tests cover both sides and the center path.
- Visual PASS on finishes, grain, compass, bedroom and balcony. Lead to investigate residual amber highlights beside bedroom panels during Stage 07. Furniture applications are scheduled for 08.
- Performance PASS for the materials increment. Nine architectural pairs loaded, about 2.85 MB compressed and 24 MiB RGBA8 with mipmaps. Six furnishing pairs deferred. Upper gallery 244 calls versus 234 before materials. Measure cold entry latency in 09, particularly texture loading after geometry preparation. Physical hardware NOT VERIFIED.

## Stage 07 · Lighting

- Architecture initially FAIL. Two upper mounts stopped below the soffits. Lead extended rods and corrected two smaller gaps. Independent reinspection PASS for all nine contacts with at least 2.152 m finished-floor clearance. The initial finial clearance test also failed and the drops were shortened before reinspection.
- Technical PASS on local shading and reversible suppression of the four bedroom sprites. Restored radii in sealed mode.
- Visual PASS across four time presets, both sides of glass, bedroom and pendant stills. Minor dining glow traced to the exterior point at (7.409, 2.477, 5.339). Lead extended the same suppression to this point. The clock study precedes the pendant pass.
- Performance PASS for incremental cost. One wick batch, 30,288 new triangles, no extra texture, shadow pass or dynamic light. Profile the additional per-fragment lighting on hardware at Stage 9.

## Stage 08 · Residence

- Architecture PASS after correction. The cabinet and wardrobe were moved clear of circulation, the entry console cleared the arcade, and shelves and instruments were moved within the surveyed floors. Reinspection found no static architecture intersections. All 42 stops and 82 crossings passed. The furnished ray survey recorded 5,072 probes and no failures.
- Technical PASS on geometry, contact and interaction positions. The initial tree ribbon overrun was corrected. Added distinct west and east memory identities, an explicit return from the E handler, and automated reach tests for all nine lighting controls and three inspection sites.
- Visual initially FAIL on bath feet and unsupported objects. Lead corrected frame supports, the instrument tripod, tub feet, cabinet attachments and tabletop contacts. Suppressed a halo seen from the tea alcove through opaque stone. Reinspection PASS including the restored salon relief. Minor dotted seams at the study ceiling remain for the lead in the presentation pass.
- Incremental performance PASS. Reviewer measured 28 furniture batches and approximately 16.46 MiB vertex storage for 67 pieces. Stage 09 should profile startup, shader cost and repeated geometry. No physical-device claim.

## Stage 09 · Efficiency — OPEN

Evidence root is `evidence/interior/09/`. Four independent reviewers inspected the software changes.

- Architecture PASS for the incremental changes. The measured east roof relief and north backing trim are confined to the active derivative. The chandelier tip belongs to the actual fixture. No new obstruction appeared in 5,072 clearance probes or the repeated 42-stop simulation. See `clearance.log` and `after/cycles.json`.
- Visual PASS for the matched views. The large dotted lines disappeared in the 605 × 396 study comparison. A few faint pixels remain at 286 × 187. The lead will check those at device resolution. The bedroom change includes a single rug-edge pixel. The paired entrance, dome, conservatory and return were identical. The separate post-cycle comparison also matched all 20 protected views pixel for pixel. See `actions/study.png`, `comparison.log` and `difference.log`.
- Technical PASS after reinspection. The first harness omitted the two sets of inner balcony leaves and had no slider timing. The updated clearance harness now adds B15 and B18 in the open position. A separate report series recorded seven clock inputs at a mean 12.7 ms and peak 18.4 ms to CPU submission. Fixed mode recorded no live frame intervals. The reviewer also verified worker sequencing, isolation of the original shell and the matched traversal counts. See `touch/walk.json`, `touch.log`, `tests.log` and `build.log`.
- Performance PASS for software scope after cold and repeat visits. Moderate startup risk remains with the lead. The first texture request moved earlier but median synchronized startup was 4.6% slower in three runs per build. Retained counts plateaued over ten measured simulations. The lead must measure sustained performance and check shadow motion and reflections on devices before advancing.

Physical desktop Chromium and Firefox, Android Chrome and iOS Safari are NOT VERIFIED. This is a blocking gap for the Stage 09 gate. No Stage 09 pass tag or Stage 10 work.

## 08b · Furnishing review

Four independent read-only reviews cover the incremental furniture work. All evidence here is relative to `evidence/interior/08b/`. The lead owns the corrections and remaining checks.

- Architecture PASS after correcting a gap under the bed finials, apron clearance, mantel attachments and gift ribbons. Reinspection found 4 mm of finial contact, secured decoration and clear ribbons. Existing 67 placements remain intact. See `clearance.log` and `tests-final.log`.
- Technical PASS after reinspection of two minor occlusion issues. The solid oven backing hid its front and the canopy support hid the embroidery. The lead inset the backing faces and added exposure rays for the grille, oven door and canopy. The UV, hearth and contact tests passed. The profiler and repeat visit check now include the new map.
- Visual PASS across the 14 final poses after mirroring the cutlery and goblets and checking the canopy. The gallery frame seam is resolved. Both sets of mounts remain empty. Minor pre-existing dotted wall seams appear in `archive.png`, `christmas.png` and `letters.png`. The lead will inspect those wall surfaces during architectural cleanup. No wall geometry changed in this pass.
- Performance PASS for incremental resource use. The additional 4 MiB of estimated texture storage exceeds the 2.28 MiB buffer saving. No growing renderer counts across ten measured circuits. See `comparison.log`, `geometry.log` and `walk/cycles.json`. Physical timing, GPU usage and thermals are NOT VERIFIED and remain a Stage 09 requirement.

The lead repeated the closed-view comparison against the 20 original controls, including the glazed rooms. Zero different pixels. The mobile exercise in `touch.log` used Chromium emulation. Stage 09 remains open.

## 09b · Loading, normal maps and wall seams

The comparison starts at Git checkpoint a5599ce. Evidence is in `evidence/interior/09b/`. The existing gate remains open for physical-device testing.

- Technical PASS for parallel preparation, Three.js 0.187.0 RG8 support and texture accounting. The reviewer inspected all 15 opaque normal maps. The largest reconstructed normal Z error before filtering was 0.00522. The initial Node test could not create a canvas. The lead retained the original normal texture in environments without a document or 2D context. See `tests.log`.
- Architectural PASS. The open derivative has 20 mm more clearance on the buried west edge of the north hall, leaving 276 mm to its exterior. The lining, stairs, collisions, openings and furnishings retain their original coordinates. Both the reviewer and lead measured 5,072 successful probes.
- Visual PASS across 14 matched 935 × 612 views. The Memory Room and archive no longer show the dotted lines. The diagonal above the Christmas tree and the line on the rear wall are resolved. Minor residual finding for the lead to monitor on hardware, two isolated faint pixels at (753,229) and (754,232) in `rooms/christmas.png`. The comparison found no visible lighting, material or furnishing regression. Memory frames remain blank. See `rooms.log` and `Moonpine-09b.png`.

The technical reviewer independently passed the corrected Node fallback and depth reset on reinspection. The lead verified all 20 closed-view controls against the approved originals with zero pixel changes. The dome, garden and sealed return in the traversal profile also matched 08b exactly.

Performance PASS for software resource use and timing methodology. The reviewer confirmed the 7.5 MiB CPU backing store increase, 10 MiB reduction in estimated GPU texture allocation, flat post-warm-up counts and unchanged submission totals. The lead subsequently verified simultaneous forward motion and camera rotation, porch entry, hall arrival and seven manual clock changes using Chromium touch emulation. Physical desktop Chromium and Firefox, Android Chrome and iOS Safari are NOT VERIFIED. This blocks advancement.

## 10 · Presentation

- Architecture PASS. Independent traversal covered 42 stops and 82 crossings. Every stop received a name. The terrace caption clears on return to the outdoor walking route. Geometry and collision are unchanged.
- Technical PASS for room captions, time selection and route reset. The reviewer checked control widths from 320 through 1051 CSS pixels. No overflow found.
- Performance PASS for incremental UI scope. The changes add no new geometry, textures, lights or render passes. The heading is updated only when its text changes. Physical device tests remain NOT VERIFIED.
- Visual PASS for the four preset views and initial landscape and narrow phone captures. Evening preserves the clearest architectural detail. The lead reduced the narrow footer after a minor pond overlap, moved the landscape interaction button and revised framing for the 1280-pixel overview. Portrait views retain more sky and foreground to show the full castle.

Visual reinspection PASS. The final desktop dome clears the controls, the 320 px footer clears the pond, and the landscape door action sits above the pad with the entrance visible. The final build, 127 tests and four GLB validations passed. The lead exercised keyboard view switching, 18:01 custom time, dialog dismissal, exit to the square, all four presets, plan return, simultaneous touch movement and look, orientation changes and threshold crossing. See `evidence/interior/10/{desktop,mobile,presentation,tests,build}.log`. The sheet loaded at 320, 390 and 870 CSS pixels. Owner review pending.

## Stage 11
Independent architectural and technical reviewers confirmed the prior visual, navigation and software resource evidence applies to unchanged application 6e96731. Lead verified restoration from GitHub, locked install, build, 127 tests, four GLBs and ZIP integrity. Hardware NOT VERIFIED.
