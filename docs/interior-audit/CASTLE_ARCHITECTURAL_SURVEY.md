# Moonpine Castle | Architectural survey

The geometry can support a convincing interior if internal faces and vertical circulation are resolved. It contains **zero navigable enclosed rooms** today. A mathematical solid here is a closed triangle surface, with no modeled cavity or construction layers. There is no engineering information about bearing strength.

## Survey control

One unit = 1 m. The square tree is world X,Z (0,0). Y increases upward, +X east, −Z north. Looking north at the front, the spire is left. Castle-local XYZ plus **(35,25,−245)** gives world XYZ. The upper snow pad is local Y 0, pond/bridge −5, village −25. Blender authors (x,−z,y) and exports glTF Y-up. All 60 GLB nodes have identity transforms. Their coordinates are baked, including east–west ridges. Object origins therefore coincide at the group pivot. **Use measured centers for placement, not node.position.**

[Full 60-part schedule](inspection/components.md) gives world centers, width/height/depth, minima and maxima, type and potential area for every mesh. [Machine-readable inventory](CASTLE_GEOMETRY_INVENTORY.json) adds material, rotation, edge closure, access, runtime additions and component IDs. Source names include spaces. GLTFLoader normalizes some names, and the app merges parts. [Runtime batches](inspection/runtime.json) include landscaping and the distant settlement. Their combined box is unsuitable for sizing the castle.

| Measured extent | World XYZ min → max | W × H × D, m |
|---|---|---|
| Eleven principal stone volumes, no caps | 22.50,25,−258.95 → 53.125,43.39,−237.1746 | 30.625 × 18.39 × 21.7754 |
| Building GLB 0–46 including porch, glass, balconies, eaves | 22.43,25,−259.18 → 56.24,49.15,−233.12 | **33.81 × 24.15 × 26.06** |
| Complete GLB including terraces | 18,−0.30,−260 → 58,49.15,−209 | 40 × 49.45 × 51 |
| Highest runtime finial | over west axis X 25.35, Z −240.40 | Y 50.368, 25.368 above terrace |

These dimensions are rounded to the recorded mesh precision. The exported building extent omits runtime snow, railings, dormers, pinnacles and accessories. Determining a single exact furnished volume is impossible without wall thicknesses and floor decisions.

## Rooms implied by massing

Below, X and Z are **local**. Dimensions are gross width × depth. All begin at 0. Approximate spans after 0.30 m lining on each side are screening limits. Rectangles overlap. Do not add their areas.

| GLB ID / body | X interval | Z interval | Gross → lined span, m | Eave edge / ridge Y | Potential connection and obstruction |
|---|---|---|---|---|---|
| 00 North hall | −7.10…9.10 | −8.90…1.60 | 16.2×10.5 → 15.6×9.9 | 10.625 / 15.35 | Broad transverse connector, overlaps five neighboring volumes. No internal passage yet |
| 02 West residence | −9.50…−1.10 | −5.20…5.80 | 8.4×11 → 7.8×10.4 | 9.875 / 14.55 | D051 opens conceptually here. Shared edge with west shaft and central gable |
| 04 Main gable | −3.20…3.20 | −5…7.40 | 6.4×12.4 → 5.8×11.8 | 12.025 / 18.39 | Front axis X 0 differs from entry X −5. Requires a lateral connection |
| 06 Garden gallery | 2.30…11.20 | −5.10…4.90 | 8.9×10 → 8.3×9.4 | 10.425 / 15 | Joins core to bay and tower. Only 0.90 m X overlap with main gable, use deeper north hall for wider turns |
| 08 East crosswing | 9.40…17 | −8.70…3 | 7.6×11.7 → 7×11.1 | 10.225 / 14.55 | Reaches glass room, overlaps 06, separated from 00 by 0.30 m along X. Avoid assuming a continuous north wall |
| 10 East gable | 12.275…18.125 | −4.925…1.825 | 5.85×6.75 → 5.25×6.15 | 10.065 / 14.42 | Large overlap with 08. Mainly an east projection |
| 12 Rear gable | −2.45…4.85 | −12.075…−4.025 | 7.3×8.05 → 6.7×7.45 | 11.575 / 17.90 | North hall to rear bay, balcony interrupts rear wall |
| 14 North bay | center 1.2 | −11 | Ø5.9, 12 sides | flat 4.0 | One level behind three blind doors, slab to 4.32 |
| 16 Garden bay | center 5.38 | 4.91 | 5.0172×5.8308, 8 sides | flat 8.82 | Two tiers overlap gallery. Slabs fill much of both tiers and intersect neighboring tower |

All seven gable bodies include stone to the ridge. In the generating cross-section the knee occurs at 74% of half-span and 17% of nominal rise. Slate is a separately extruded cap with 0.21 m vertical separation between profiles and 0.36 m nominal overhang, 0.46 at main gable and 0.33 at porch. Its inner face is not a finished ceiling. The spire is a closed tapered mass. Flues 21/22 start at +10, stop at +18.2/+17.6 before cap trim. They are neither hollow nor connected to fireplaces. Their positions constrain a future hearth but do not prove a working flue.

## Towers, outdoor surfaces and glass

* **West shaft 23** at local (−9.65,4.60) in X,Z. Radius 2.55 to Y 1.20, 2.38 from 1.48 to 12.65, widening to 2.85 at 15.24. Approximate clear diameter 4.16 m. Spire 24 starts radius 2.92 and narrows to 0.045 at 24.15. At 15.24 only ~6.4 m² passes a 2.4 m height screen after inset. Four blind dormers. This is the tallest tower. There is no additional central tower.
* **Rotunda 26** at (10.30,4.40), radius 2.93 at base, 2.79 from 0.95 to 14.36 and 3.14 at 14.95–15.32. Approximate clear diameter 4.98 m. Dome 29 starts radius 3.04 on a solid cap at 15.32. The 32-segment shell terminates at 21.098 under crown 31 at 21.48. About 18.9 m² at the nominal deck passes the same screen before framing and stair cut. Real clear deck is higher because of the runtime trim.
* **Hidden conflicts.** The stone bands at the feet and heads of both shafts are capped cylinders. Intermediate stone bands sit at west +12.75 and rotunda +11.10. Gold and snow discs also fill the core at west +12.91 and at both crowns. Upper bands reach +15.3675 and +15.5275 respectively. See runtimeBoxes and sections 08–09. A vertical path through them is impossible without masking, splitting or omitting obstructing faces. The roof of each wing also intrudes into overlapping shafts.
* **Conservatory 32–36** at (16.60,4.50). Base radius 4.64, deck +0.32. Glass nominal radius 4.51 to +3.98, tapering to 1.65 at +6.10, skylight to 6.16. Wall-zone clear height ~3.66 m. Actual glass width 8.93334 m because west panels wholly inside the tower were omitted. Approximate floor disc 63.9 m² before overlaps. Independent section estimate ~40 m² after allowances for glazing, rotunda base and wings. Twelve perimeter planters, suspended baskets, eight lamps and central palm still consume this space. Access could meet 08 near X 14–16, Z 3, where a lit panel and planted perimeter constrain the threshold. A clipped seam is not a door.
* **Seven balcony locations.** Slab tops are +4.15/+8.80 on both central gable and garden bay, +4.32 north, +8.19 west and +6.25 east. Added rectangular trim nominal levels +4.18/+8.82 and +8.22/+6.28 put their slab tops 0.005 m below those trim levels. North and bay surfaces use wraparound rails. Most depths in the inventory include buried portions. Main slab projects only ~1.02 m beyond Z 7.4 before rails. West/east slabs overlap curved walls. No operable balcony exits. Upper bay serves as a roof edge. Matching a slab is insufficient to guarantee safe standing and turning.
* **Porch.** Local X −5. Outer arcade centered at Z 11.17 (front face 11.55, eave 11.88) spans 3.62 m between piers, with spring 2.09 and central soffit 3.90. Moldings and columns narrow it. Entry gable sits above +4.02. Approach runs over a pad +0.025. No portcullis or separate gatehouse. The applied door backing overlaps west residence by 0.03 m. D051 is the logical front threshold.
* **Base and connection.** Upper terrace spans X −17…23, Z −15…14. Snow occupies −0.19…0, retaining band −0.81…−0.19 and rock reaches −25.30. Rock and snow extensions add north, east and west walks, to X −18…26 and north Z −20. Lower platform Z 14…36 supports ice at −5. Pond center (10.2,23.8). Two 4.35 m wide stair flights Z 14…19 and 21…26 with 14 treads each, 2 m landing. Existing three-arch bridge is generated separately in approach.ts, world X 30, Z −209…−173, deck Y 20, width 8, span body 7.6. No basement void. Cutting below grade reaches terrace masses directly.

## Floor and volume evidence

**Measured method.** Decode GLB accessors and indexed triangles, transform into the runtime frame, test welded edges and intersect selected planes. All eleven core masses have two incident faces per welded edge at five-decimal precision. There is no wall thickness, cavity, room subdivision, habitable floor stack or ceiling system. Tops, bottoms, balcony slabs, foundations and trim are real polygons. Independent review confirmed solid geometry. Runtime imported masonry is DoubleSide. From inside, an observer can see the reverse of walls and the ends of other solids. FrontSide detail batches can disappear from behind. Merely changing culling would leave the collisions and inside faces unresolved.

**Estimated volume.** [Numerical integration](inspection/volume.txt) unions the seven body prisms, two bays and two tower shafts using 5 cm horizontal cells, 2.5 cm slices and actual stepped 48-sided profiles. Independent horizontal section integration returned ~5,912.3 m³, within 0.06% of the raster result. Approximately **5,909 m³ gross** before wall, slab, stair, void, trim or partition deductions. This excludes porch, slate caps, spire, glazed volumes and chimneys. The JSON also gives two sensitivity checks using constant barrels and projected crown footprints. Neither is net enclosed room volume. No exact usable interior volume currently exists.

| Trial local / world Y | Lead m² | Independent m² | Interpretation |
|---|---:|---:|---|
| 0 / 25 | 404.27 | 403.8 | Ground envelope, excluding glass annex |
| 4.15 / 29.15 | 397.52 | 397.3 | Plausible principal upper tier |
| 8.80 / 33.80 | 342.28 | 342.6 | Loses ~2.46 m² to chimneys. Crosses 20 panel extents |
| 12.50 / 37.50 | 86.63 | 86.25 | Disconnected core ~53.3, west ~13.6, rotunda ~19.4. Crosses 13 panel extents |

These are screens at **2.4 m headroom and 0.30 m horizontal perimeter allowance**, before finishes, stairs, headroom under beams and tower conflicts. Lead raster uses narrow tower barrels. Reviewer used polygon sections across height changes. Agreement within 0.5 m² is a cross-check of the approximation only. Three broad levels plus local attic and tower platforms seem spatially plausible. A 0.30 m hypothetical slab would leave 3.85, 4.35 and 3.40 m between the first successive test levels away from slopes. Do not treat these as finished heights. Side wings could use a lower third level near +7.4 while keeping a higher center. A continuous +7.5 still cuts porch, bay and rotunda windows. At +8.8 the west connection near X −9.2 shrinks from ~2.93 to ~1 m clear in Z. East connection near Z 2.8 retains ~2.58 m. No full-height upper connection at +12.5. Screen possible stairs in the west/core overlap or the broad north crossing, away from both flues. A crosswise route through 00/06 can serve both wings at low levels. Retain a distinct approach to each tower.

## Facade control

See [107 placements](inspection/openings.md) and [JSON](WINDOW_DOOR_INVENTORY.json). The unmodified placement loops were observed before merging via an in-memory logger. 103 window calls comprise 93 facade/shaft features and 10 dormers. Four more calls make decorative double doors. IDs follow call order. Window outlines are extruded shapes over closed masses, not cuts. Nominal coordinate means wall datum at sill, not center of each ornament. Pane spans +0.04 to nominal apex and projects 0.21–0.235 along its outward normal. Wood, mullions and sill extend further. Sills and trim consume extra clearance. Floor names are rough associations only.

| IDs | Hosts and constraints |
|---|---|
| W001–020, W021–032 | West and rotunda shafts. Rotunda sills +1.25/+6.44/+11.43. W028–029 buried in garden bay in independent point samples |
| W033–040, W041–044, W045–050 | Front gable paired sills +0.78/+4.47/+9.02/+12.84, over-porch +5.96/+8.14, bay +0.40/+4.57. W045–046 partially intersect main gable |
| D051 | South world (30,25.04,−239.06), 2.42×3.40 arch, full backing mesh 37 plus closed body 02. Applied wood panels ~1.128×2.028×0.09 each. Nominal arch height is not leaf height |
| W052–059, W103–104 | Ten dormers on spire, wings and slopes. Solid cheeks and roof behind |
| W060–065, W066–072, W073–079, W080–090, W091–102 | Rear gable, east gable, west end, east crosswing north/south, north hall. W090 partly intersects rotunda. Side rows +7.62…9.74 and north +7.72…9.92 conflict with +8.8 |
| D105–107 | North bay angled motifs, +0.28 sill, 1.07×2.80 each. Backed by closed bay 14. Narrow portals and raised threshold even if opened |

No door has a discrete hinged leaf, pivot, interaction, opening or passage. Wooden boxes were merged by color. The existing collision policy excludes the building independently of geometry. The sampled overlaps are not a guarantee that every other pane is unobstructed.

## Change sensitivity for a future decision

* Potentially invisible from outside if carefully isolated — inward lining, floors, local ceilings, collision proxies, stairs away from glazing, removing internal overlap faces, converting solid bands into annuli with identical outer profiles, masking internal portions of protruding roofs and trimming buried slab ends. Preserve exterior normals, UVs and shadow silhouettes. Retest views through both glass spaces.
* Can match closed appearance but alters visibility when open — cut D051 through backing and west mass, separate moving leaves, add jambs, threshold and reversing detail. Any secondary portal also needs an explicit cut, sill and return path. Dormer openings need cuts through both roof and stone. Preserve closed facade references before choosing.
* Potentially visible even while closed — transparent windows replacing opaque amber panels, balcony doors instead of windows, stair arrivals through dome, conservatory planting moves, added light sources or altered skylines. These require a separate creative decision. No such changes were made.
