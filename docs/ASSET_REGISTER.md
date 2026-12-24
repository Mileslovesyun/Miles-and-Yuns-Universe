# Asset register
Original sources only. No third-party models or maps shipped. Palette board in art/references/direction.svg. Geometry generated from art/scripts/kit.py into art/blender/kit.blend and public/assets/kit.glb. Khronos validation clean. Generated unit meshes serve as massing proxies only. No acquired license obligations for these original works.

Stages 1 concept, 2 dimensions and 3 massing are submitted for Gate B. Each row needs separate records for stages 4 structure, 5 secondary forms, 6 details, 7 UV and export, 8 materials, 9 lighting, 10 integration, 11 polish. Dashes mean work has not started.

| Asset | 1–3 evidence | 4–11 |
|---|---|---|
| Square | Site plan, square and all five pedestrian views | — |
| Gingerbread Bakery | Direction board 1, houses[0] | — |
| Lantern Inn | Board 2, houses[3] | — |
| Toymaker | Board 3, houses[4] | — |
| Christmas Florist | Board 4, houses[1] | — |
| Alpine Guesthouse | Board 5, houses[6] | — |
| Clockmaker | Board 6, houses[5] | — |
| Central fir | ART_DIRECTION, layout, tree.png | — |
| Market kit | ART_DIRECTION, layout, market.png | — |
| Bridge, castle and components | Awaiting C, reserve only | — |

For future acquisitions record author, source URL, retrieval date, distribution rights, attribution, format, dimensions, edits, runtime path and both verdicts. Evaluate ambientCG Snow 001 and Paving Stones 036, and Quaternius Ultimate Stylized Nature before adoption.

## Gate C production record
The table above preserves the B checkpoint. Stage 4–8 studies for the reference bakery and the expanded square are in evidence/C, numbered by stage. Assets were reviewed in coordinated stage batches. Every house uses its own parameter row in art/houses.json and a distinct named plaster material. World-space tiled UVs intentionally overlap for shared surfaces. There is no lightmap bake.

| Asset | 4 shell | 5 forms | 6 detail | 7–8 preparation and surfaces | 9–11 runtime evidence |
|---|---|---|---|---|---|
| Square | Approved perimeter | Routes and apron | Benches, lamps, fences | Tiled stone, snow and cobbles | square, arrival and plan |
| Bakery | Gabled ochre shell | Wide bays and door | Loaves, shutters, wreath | Bakery reference GLB, pinewood and lime | bakery |
| Lantern Inn | High gable | Gallery | Balcony rails | Shared timber and tinted plaster | square, plan |
| Toymaker | Rose gable | Shop bays | Striped canopy | Tinted plaster, green shutters | gateway, plan |
| Florist | Low hip | Dormers | Striped canopy | Lime and slate colors | market, square |
| Alpine Guesthouse | Hip | Paired dormers | Loggia rails | Snow cap and timber | gateway, plan |
| Clockmaker | Tall gable | Attic bay | Clock face, ticks and hands | Iron, warm plaster | clock |
| Supporting six | Varied shells | Bays and chimneys | Signs and shutters | Per-house tints | arrival, gateway, plan |
| Fir | Trunk and tiers | Asymmetric branches | Ornaments, star, gifts | Tiled snow and foliage variants | tree, square |
| Stalls | Timber frames | Shelves and counters | Lit garlands and four merchandise families | Pinewood and seasonal finishes | market, square |

All square geometry and six tile maps are original. No third-party art added. Source exports in art/blender, production asset public/assets/village/central.glb. Close views of every individual elevation have not been reviewed separately.

## Gate C refinement
The approved dimensions remain unchanged. The village polish pass uses the established stage 1–5 palette, locations, building shells and shelf dimensions. The west snowman is a small dressing prop at X −6, Z 13. All additions are original, with no new downloads.
- Stage 6 adds gable trim, lighting fixtures, corner stones, ornaments, ribbon loops and tails, scalloped greenery, eight merchandise arrangements and inset counter panels. The expanded Blender scene is authoritative for these refinements. The individual bakery file remains the previous reference sample.
- Stages 7–8 reuse the metre-based surface projection and add enamel, foil, icing, cocoa and ribbon colors. Texture coordinates can span multiple tiles. Meshopt uses 16-bit positions to preserve small decorations.
- Stages 9–11 use the existing warm lighting, new lamp greenery, cup steam, street frost mask, paving inlay and nearby snowy fir branches. See evidence/refined for the review gallery and evidence/reports/refined.txt for browser measurements.

## Gate D • Stages 1–3
All new geometry is original. The seven user images establish the approved final exterior. No external art or reference image is embedded in the runtime. The numbered rows below correspond to separate subjects for future review. See the Gate E continuation below for stages 4–11.

| Asset | 1 • Reference | 2 • Placement | 3 • Blockout evidence in evidence/D |
|---|---|---|---|
| Castle composition | Image 1 and castle.png | Upper terrace in site.png | massing, south, north, aerial |
| West tower and spire | Images 1, 2, 5 | West of the porch axis | massing, west |
| Main gable | Image 1 | Projects from the cross ridge | south, terrace |
| West connecting residence | Images 1, 2 | Recessed beside west spire | bridge, west |
| Rear hall and gable | Images 3, 4, 7 | North of the main gable | north, aerial |
| East gallery and crosswing | Images 1, 5 | Behind rotunda and pavilion | east, aerial |
| Projecting garden bay | Images 1, 5 | Between gable and rotunda | terrace, south |
| Round tower and glazed crown | Images 1, 7 | Right flank | massing, east |
| Conservatory | Images 1, 5 | Ground floor at east end | glass, east |
| Porch and entrance | Images 1, 6 | Offset to stair axis | stair, porch |
| Terraces and stairs | Image 1 | 5 m rise to porch | bridge, stair, plan |
| Pond | Image 1 | One oval east of ascent | massing, aerial |
| Three-span bridge | Site approach | 36 m deck at +20 m | arches, bridge |
| Hill road and overlook | Village sightline | Curved west then east | village, overlook |

The editable castle source is art/blender/moonpine-D.blend, generated by art/scripts/moonpine.py. The runtime model is public/assets/castle/moonpine-D.glb. The site meshes and glazed study material are in src/world/approach.ts and src/world/castle.ts. The independent verdicts and corrections are in docs/reviews/GATE_D.md.

## Gate E • Exterior finish
The table continues the corresponding Gate D assets. Refer to [stage evidence and corrections](reviews/GATE_E.md). Final image names below have prefix 11 in evidence/E. Procedural detail runs after the approved GLB loads.

| Asset | 4–6 • Form and trim | 7–8 • Surface | 9–10 • Lighting and integration | 11 • Inspection |
|---|---|---|---|---|
| Castle | Joined roofs, bands and trim | Metre projections, ivory wash | Batches and distance visibility | massing, aerial |
| West tower | Spire, corbels, openings, balcony | Cylindrical stone and slate | Lanterns, lit lancets | west, sample |
| Main gable | Verge, ridge, paired arches | Lime wash and slate | Decorated balconies and varied glazing | sample, south |
| West residence | Dormers and recessed bays | Pitched roof UVs | Warm apertures | west |
| Rear hall | Gable and spaced windows | Stone and slate | Window emission | north |
| East gallery | Crosswing and openings | Stone and slate | Integrated windows | east |
| Garden bay | Framed stacked openings | Pale surrounds and iron | Garland lights | terrace |
| Rotunda | Cornice, tower windows, ribs | Curved stone, retained glazing | Sorted crown and highlights | massing, east |
| Conservatory | Mullions, open rings and planters | Transparent roof and walls | Hanging lamps | glass |
| Entrance | Columns, arch, shield, paired doors | Stained wood, iron and gold | Mounted lamps and door stop | stair, porch |
| Stair and terraces | Two flights, rails, banks | Stone treads and snow | Post lights and walk margins | stair, plan |
| Pond | Rim and two crystal groups | Snow, ice and crystal facets | Rippled reflection and exclusion ellipse | terrace, massing |
| Bridge | Spans, snow caps and posts | Existing masonry and snow | Lamp rhythm and reset | arches, bridge |
| Hill approach | Existing road, firs, valley backdrop | Snow fans and winter foliage | Distant silhouette and valley lights | overlook, village |

### Gate E garden refinement
| Asset | Change | Review evidence in evidence/E/gardens |
|---|---|---|
| Conservatory | Folded palm fronds, terracotta planters, blossoms, suspended baskets and more transparent glass | glass.png |
| Stair planting | Mounted urns, snowy foliage and illuminated garlands on both flights | stair.png |
| Outer promenade | Snow-capped extension, continuous paving, railing lamps and side beds | east.png, west.png, north.png, start.png |
| On-foot controls | Garden walk entry, touch pad and keyboard steering | touch.png and evidence/reports/E/garden-walk.txt |

### Gate F additions and revisions
See reviews/GATE_F.md for stages 1–11. No changes to the exported village or castle files.

| Asset | Construction and review | Evidence in evidence/F |
|---|---|---|
| Uphill road | Existing profile with metre-scaled cobble and normal map | chromium-forest.png |
| Stone bridge | Retained arches and deck, updated UVs and stone | arches.png, bridge.png |
| Fir stands | Shared evergreen crowns and instanced trunks | overlook.png |
| Snowbanks | Variable drifts fitted to both shoulders | chromium-return.png |
| Lantern posts | Iron, gold and warm panes placed outside the walking bounds | chromium-forest.png |
| Western overlook | Fence and open approach to the sightline | overlook.png, chromium-light.png |
| Guided path | Bidirectional distance samples with on-foot handoff | chromium-high.png, ../reports/F/tests.txt |

## Interior 01
Survey only. No changes to approved exterior assets. See interior/ROOM_SCHEDULE.md for 01–20 and the seven balcony candidates. Separate measured records for house shell 00–22, west tower 23–25, rotunda 26–31, conservatory 32–36, porch 37–46 and terrace 47–59 remain in interior-audit/inspection/components.md. All new architectural assets awaiting greybox.

## Interior 02 · Spatial study

All work below is original code in the interior branch. The GLB, art sources and public assets are unchanged. The final evidence directory is `evidence/interior/02/recheck`.

|Asset|Construction|Checks|
|---|---|---|
|Floor plates and split stair|Survey-derived rings in plates.json, generated by tools/interior/plates.py|clearance.log and tests/routes.test.ts|
|Sloping roof linings and rooms|roof.ts, linings.ts and greybox.ts. Recessed cuts match the pitched inner shells.|upper, ridge, attic, attic-return|
|Entrance D051|Paired pivots, retained arch, jambs and threshold|threshold, opened, closedInside, outsideAgain|
|North exits D105–107|Reversible panels and permanent exterior approaches|tests/interior.test.ts and clearance.log|
|Grand return stair and rails|Shared tread and barrier coordinates in walk.ts and greybox.ts|stair, upper-landing|
|West stair and spire|87 rises, a short turning arc, tapered liner and end guard|west-top, west-return|
|East stair and dome|89 rises, offset landing, flush hatch and lifting guard|dome-open, dome-stair, inside-dome|
|Winter garden|W087, two threshold rises, original glazed pavilion and plants|winter-in, winter-out, inside-pavilion|
|Balconies|Recessing panels at B15, B18, B19, B20, B25 and B27. B17 remains view-only.|balcony-north, balcony-south, clearance.log|
|Articulated shell|cut.ts, portals.ts, transfer.ts, relief.worker.ts and assembly.ts. Original joined exterior stays available when sealed.|difference.log|
|Walking network|graph.ts and walk.ts, 42 stops with room and floor IDs|test.log, browser.log|

### Interior Stage 03

|Component|Source|Evidence in evidence/interior/03|
|---|---|---|
|Visitor camera|src/navigation/visitor.ts and tests/visitor.test.ts|route.log and test.log|
|Desktop focus and door controls|src/main.ts and tools/interior/desktop03.mjs|browser.log, threshold.png and outsideAgain.png|
|Concurrent touch controls|src/main.ts and tools/interior/mobile03.mjs|phone.log, phone-entrance.png and phone-hall.png|

### Interior Stage 04

|Component|Source|Evidence in evidence/interior/04|
|---|---|---|
|Clock and time controls|src/core/daylight.ts, src/main.ts, index.html and src/style.css|test.log, phone.log, final/manual.png|
|Sky, shadow rigs, exterior fill and snowfall|src/core/scene.ts and tests/daylight.test.ts|final/*-front.png and final/difference.log|
|Interior indirect light|lightRooms in src/core/daylight.ts|final/*-hall.png|
|Glazed reflection response|src/world/castle.ts|final/*-dome.png and final/*-garden.png|
|Offline comparison|tools/interior/light-sheet.mjs and phone04.mjs|Moonpine-light.html|

### Interior Stage 05 · Work in progress

|Component|Source|Evidence in evidence/interior/05|
|---|---|---|
|Pointed profiles, shafts, stepped trim|src/interior/tracery.ts and greybox.ts|hall-east.png, dining.png and memory.png|
|Library recess and shelf boards|src/interior/tracery.ts|library.png|
|Projected base collision and gallery alignment|src/interior/walk.ts and tests/arches.test.ts|test.log and clearance.log|
|Ceiling rose and compass inlay|src/interior/royal.ts|refined/arrival.png and refined/vault.png|
|Five west wall lancets and panelled dado|royal.ts and walk.ts|refined/arcade.png|
|Turned balusters, newels and stair edges|royal.ts and greybox.ts|refined/grand.png and refined/return.png|
|Offline phone study|tools/interior/hall-sheet.mjs|Moonpine-hall.html|
|South and north decorative hearths|src/interior/suites.ts|suites/salon.png and hearth.png|
|Bedroom and memory panels|suites.ts and tests/suites.test.ts|suites/bedroom.png and keepsakes.png|
|Six coffer fields|suites.ts|suites/supper.png|
|Rear and central rafters|suites.ts|suites/archive.png and ridge-study.png|
|Fluted spiral spindles and clearance|greybox.ts and walk.ts|suites/tower-study.png and test.log|
|Offline room sheet|tools/interior/hall-sheet.mjs --suites|Moonpine-rooms.html|
|Ten blind window cases|src/interior/reveals.ts, greybox.ts, walk.ts and tests/reveals.test.ts|joins/*-windows.png|
|Memory balcony inner lining|reveals.ts, assembly.ts and portals.ts|joins/threshold.png and balcony-view.png|
|Library wall and shelf join|greybox.ts and tracery.ts|joins/upper-join.png|
|Contrasting spiral edges|greybox.ts|joins/spiral.png|
|Window review|tools/interior/hall-sheet.mjs --joins|Moonpine-windows.html|
|Continuous library surround|tracery.ts, walk.ts and greybox.ts|review/library.png, upper-join.png and library-reverse.png|
|Stage 5 overview|tools/interior/hall-sheet.mjs --review|Moonpine-architecture.html and review/phone.log|
|Interior finish library preparation|src/interior/finishes.ts and tests/finishes.test.ts|../06/material-maker.log and exterior.sha256|

### Stage 06 · Interior-only floor samples

|Surface|Implementation|Evidence in evidence/interior/06|
|---|---|---|
|Polished stone with inset diamonds|floors.py, finishes.ts, greybox.ts, daylight.ts|stone.png and salon.png|
|Basket-weave parquet|floors.py, finishes.ts, greybox.ts|parquet.png and memory.png|
|Floor review|hall-sheet.mjs --floors|Moonpine-floors.html|

### Interior architectural finishes · Stage 06 study

Twelve original procedural PNGs in public/assets/interior pair sRGB albedo and linear tangent normals for oak, walnut, marble, plaster, aged gold and brass. Regenerate with tools/interior/woodwork.py. See evidence/interior/06/detail/maps.log and Moonpine-finishes.html.

### Stage 06 · Remaining surfaces and B18

Each pair in public/assets/interior uses a 512 px sRGB albedo and linear +Y normal. Original procedural sources are tools/interior/textiles.py and surface.py. Hashes for all 30 maps are in evidence/interior/06/final/assets.sha256.

|Asset|Repeat|Purpose|
|---|---|---|
|velvet|32 cm|Royal bedroom inset panels|
|linen|28 cm|Bedding reserve|
|upholstery|48 cm|Burgundy woven seating reserve|
|leather|45 cm|Seating and bindings reserve|
|bookCloth|32 cm|Cloth bindings reserve|
|paper|30 cm|Stationery reserve|
|ceramic|80 cm|Glazed 20 cm tile grid reserve|
|B18|2.34 m opening|bedroom.ts, suites.ts. Paired walnut panels, gold inlay and guarded jambs|

### Interior Stage 07

|Asset|Source|Evidence|
|---|---|---|
|Nine original candle chandeliers|src/interior/fixtures.ts, brass arms and marble drops, shared wick batch|07/pendants|
|Two simulated electric fireplace inserts|src/core/daylight.ts, filtered to back plane behind both grates|07/12-salon.png and 07/23-salon.png|
|Reading pools and observatory moonlight|src/core/daylight.ts|07/*-reading.png and 07/*-dome.png|
|Buried garden garland suppression|src/interior/assembly.ts and src/world/winterLight.ts|07/pendants/bedroom.png|

### Stage 08 · Residence

All meshes below are original procedural pieces. The [placement list](../src/interior/layout.ts) records each item's dimensions and rotation. [Geometry](../src/interior/furniture.ts) uses the Stage 06 texture library. No imported personal content.

|Family|Pieces and finishes|Capture in evidence/interior/08|
|---|---|---|
|Royal suite|Canopy bed, drapery, linen, nightstands, lamps, wardrobe and rug|bedroom.png|
|Salon|Sofas, armchairs, coffee table, winter landscape, presents, tree and rug|salon.png|
|Dining|Long table, leather seats, settings and cabinet|dinner.png|
|Service wing|Island, cabinet fronts, oven and copper pots|kitchen.png|
|Tea setting|Table, porcelain cups and chairs inside east wing|tea.png|
|Private sitting area|Upholstery, table and bookcase|lounge.png|
|Dressing and bath|Vanities, brass bath, opaque mirror panels|bath.png|
|Memories|Gilt blank frames with stands, letter table and sealed envelopes|gallery.png, letters.png|
|Library and study|Reading desk, books, bindings, seating and map|library.png, study.png|
|Seasonal collection|Decorated fir, presents, bench and chest|christmas.png|
|Towers and storage|Archive chest, perimeter shelving, instrument tripod, sky chart and stools|archive.png, instruments.png|
|Hall and sitting alcoves|Console, flower arrangement and benches|layout.ts, residence.test.ts|

## Interior 08b · Furnishing refinements

All additions below are original work created for this project. The models use castle metres and the existing finishes. The single new texture is generated by `node tools/interior/textiles.mjs` and sampled by `src/interior/ornament.ts`. The 67 placed items keep their existing layout coordinates. Evidence paths below are relative to `evidence/interior/08b/`.

|Asset|Production source or detail|Review|
|---|---|---|
|Residence texture sheet|public/assets/residence/patterns.jpg · 1024 × 768 · seven UV regions|ornament.test.ts|
|Medallion carpet|Rug border and repeated floral medallions|salon.png|
|Canopy textiles|Indigo valance and wine runner, pleated curtains, bound cushions and gilded headboard|bedroom.png|
|Suite fittings|Gothic cabinet panels, drawers, pulls and bedside lamps|bedroom.png|
|Valley painting|Moonlit mountains and river composition|salon.png|
|Upholstery|Individual seat cushions, embroidery, piping, button trim and carved backs|lounge.png, dinner.png|
|Mantel greenery|Two garlands, wreaths, ties, fasteners and lit candles in mantel.ts|salon.png, actions/on.png|
|Seasonal fir|Layered boughs, gold strands, ornaments and wrapped gifts|christmas.png|
|Royal place settings|Six mirrored settings across the table, cutlery, linen, stemware, candles and flowers|dinner.png|
|Kitchen worktop|Copper pots, spice rack, bottles, cookware, oven grille and dishes|kitchen.png|
|Preparation island|Cutting board, loaf, knife, fruit and bowl|kitchen.png|
|Tea service|Porcelain, handles, saucers, teapot and gold rings|tea.png|
|Library and archive|Varied bindings, quill, desk objects, chest straps and lock|library.png, study.png, archive.png|
|Memory frames|Gilt mounts and blank picture fields with sealed envelopes|gallery.png, letters.png|
|Bath furnishings|Marble rim and basin, brass tap, towels, vanity bottles|bath.png|
|Astronomy instruments|Telescope and tripod, illustrated star chart|instruments.png, furniture.ts|
|Contact shadows|Feathered vertex colours on one static mesh in contacts.ts|ornament.test.ts, bedroom.png|

## Phase II · 22 Dec 2026 · initial studies only

Owner supplied a 1024² illustration as visual direction. Local use only; no external distribution or sticker rights assumed. Source and portraits omitted from Git. No changes to Moonpine assets. See `phase-ii-production/CHARACTERS.md`.

On 23 December 2026 the owner approved that illustration as the current character look. The block studies below remain unfinished and are not the approved finished models.

- **YUN-PORTRAIT-01** — 248² WebP crop (279,30), generated by `phase-ii/scripts/character-reference.mjs`, authenticated only.
- **MILES-PORTRAIT-01** — 248² WebP crop (550,4), same private workflow.
- **PAIR-REFERENCE-01** — 1024² local WebP study reference, original retained separately.
- **YUN-BLOCK-01** — earlier procedural Three.js study, retained as history. Not the approved finished model.
- **MILES-BLOCK-01** — earlier procedural Three.js study, retained as history. Not the approved finished model.
- **PAIR-MOTION-01** — earlier rigid joint rest/stride/wave previews only; superseded for preview by the Blender scale studies.
- **YUN-BLOCK-02** — Blender 4.3.2 scale study from `phase-ii/art/scripts/characters.py`. Copper bob with side waves, pink headband, pink dress, dark belt, red strap shoes. Metres, feet on origin. Private `.local-data/characters/yun-block.{blend,glb}`. Stages 1–3 refinement after the owner withheld the first blockout. Not final.
- **MILES-BLOCK-02** — same generator. Swept hair with tuft, ivory shirt, chest pocket, cuffed denim, brown shoes. Private `.local-data/characters/miles-block.{blend,glb}`. Stages 1–3 refinement. Not final.
- **PAIR-BLOCK-02** — shared lineup in `pair-block.blend` and local review renders `block-*.png`, including face close-ups. Skinning, authored clips and contact validation outstanding.
- **YUN-BLOCK-03** — approved stages 1–3 blockout. History copies: `yun-block-03.{blend,glb}`.
- **MILES-BLOCK-03** — approved stages 1–3 blockout. History copies: `miles-block-03.{blend,glb}`.
- **PAIR-BLOCK-03** — approved lineup. Rigid studies only.
- **YUN-DETAIL-01** — withdrawn stages 4–8 study. Not loaded by the Us preview after the owner restored BLOCK-03.
- **MILES-DETAIL-01** — withdrawn stages 4–8 study. Not loaded by the Us preview after the owner restored BLOCK-03.
- **PAIR-DETAIL-01** — withdrawn detail lineup. Current preview is the approved BLOCK-03 pair.
- **YUN-POSE-01** — private BLOCK-03 derivative, static neutral, eyes closed and bent elbows; no runtime replacement.
- **MILES-POSE-01** — private BLOCK-03 derivative, static neutral, eyes closed and bent elbows; no runtime replacement.
- **PAIR-POSE-01** — Blender comparison and reset evidence in `.local-data/characters/pose-01/`; owner approved static expressions on 23 December 2026.
- **YUN-POSE-02** — isolated half/full reach, wrist and finger study from YUN-BLOCK-03.
- **MILES-POSE-02** — isolated half/full reach, wrist and finger study from MILES-BLOCK-03.
- **PAIR-POSE-02** — private `.local-data/characters/pose-02/pair.blend`; owner approved static reach on 23 December 2026.
- **YUN-POSE-03** — eyelid surfaces, fused hand and seated dress fitting from YUN-BLOCK-03. Private `pose-03/Yun-lids.blend` and shared seated sample.
- **MILES-POSE-03** — eyelid surfaces, fused hand and seated shirt/trouser fitting from MILES-BLOCK-03. Private `pose-03/Miles-lids.blend` and shared seated sample.
- **PAIR-POSE-03** — `.local-data/characters/pose-03/seated.blend`, static 440 mm seat reference. Corrected samples passed internal reinspection; not runtime assets.
- **WALK-01** — original shared procedural arm/leg swing in `phase-ii/server/walker.js`, using unchanged YUN-BLOCK-03 or MILES-BLOCK-03. Local solo prototype, no rig or new model files.
- **MEET-01** — data-only meeting anchors in `phase-ii/server/meeting-points.mjs`. No village reconstruction.
- **WORLD-02** — local two-person walk using WALK-01 and unchanged BLOCK-03 models. Consent required. Not Gate II-D approval.
- **MAP-01** — simple bird’s-eye of the existing village and castle route. Solo shows only the signed-in person. Shared walk shows Miles and Yun at their current locations. No remodeled floors.
- **MUSEUM-01** — revisioned frames bound to existing gallery insert IDs. Castle meshes unchanged.
- **WRITE-01** — pair-only diaries, sealed letters and capsules. No administrator access.
- **CHARACTER-V1** - frozen 24 December 2026: YUN-BLOCK-03, MILES-BLOCK-03, PAIR-BLOCK-03 and WALK-01. Hashes in `phase-ii/art/versions/v1.json`; private copies in `.local-data/characters/versions/v1/` and Supabase `character_asset` `v1/<file>`; code at git tag `characters-v1`. Way back: `docs/phase-ii-production/CHARACTERS.md`. Never overwritten; V2 work uses separate files and entries.
- **YUN-V2** — private Stage 4–5 study, `yun-v2.glb`. Saved 24 December 2026. Not in the world.
- **MILES-V2** — private Stage 4–5 study, `miles-v2.glb`. Saved 24 December 2026. Not in the world.
- **PAIR-V2** — private editable pair, `pair-v2.blend`. Hashes in `phase-ii/art/versions/v2.json`. Vault `.local-data/characters/versions/v2/` and Supabase `v2/<file>`.
