# Moonpine Castle and Christmas Central Square

**Stage 11 software delivery** · [Setup, restore and review](docs/interior/DELIVERY.md)

[Download the Stage 11 build and checksum](https://github.com/Mileslovesyun/Miles-and-Yuns-Universe/releases/tag/moonpine-11-rc1)

After starting the server, open `/?interior&castle&walk=garden` to explore the residence. Approach the front doors and press E or tap the action button. Start at `/?interior` for the full village approach.

Gate F brings together the approved square, woodland approach and Moonpine Castle. Miles visually approved Gate F, the last of the six planned gates. See [verification limits](docs/PROGRESS.md#gate-f--visual-approval). The castle combines the approved Blender model with procedural detailing, lighting and Material Maker textures in Three.js.

## Run locally
Use Node 24, npm and a desktop WebGL 2 browser.

    npm ci
    npm run dev

Open the printed URL for Central Square. Select **Castle** or add `?castle=1` for the pond view. Add `&view=4` for the bridge, `&view=12` for the aerial study or `&view=14` for the west spire and hall. The **Village** button returns to the square. Drag to look around and use the arrow keys or on-screen arrows to change views. Site plans face north.

**Walk to castle** starts the guide at the tree. **Walk to village** starts it on the porch. Direct links use `?tour=1` and `?castle=1&tour=1`. Pause to linger, or scrub the slider to stop anywhere. With the slider focused, arrow keys adjust progress. Resume continues from that spot. **Free walk**, WASD or dragging the scene hands control to you at the current position. Exit walk returns to the starting bookmark or, after arrival, the destination overview.

Display settings offer Light, Balanced and High graphics, a snow toggle and reduced motion. Reduced motion starts journeys paused and freezes ambient motion. Selecting Resume explicitly starts the guide. Changing settings pauses the guide.

**Garden walk** starts at the upper porch, facing the conservatory. The direct URL is `?castle=1&walk=garden`. Follow the paving around all four sides. Use WASD or the on-screen direction pad to move. Drag to look or use the left and right arrow keys to turn. Choose **Exit walk** to return to review mode.

**Walk** switches to eye level. Use WASD, drag to turn, Shift to hurry and Escape to return to the bookmark. R resets to the bridge in castle mode or the arrival street in village mode. From the first castle view hold W to reach the outer door. For the whole walk, follow the square's north street from either side of the tree, turn with the uphill road to the overlook, then follow the bend to the bridge and the staircase left of the pond. Turn left or right at the top of the stairs to join the exterior loop. The default tour keeps the castle closed. Enable the residence route above to enter.

## Build and verify
- With the production server running, use `node tools/world.mjs` to check guided controls, display settings, keyboard handoff, emulated touch and recovery. Use `BROWSER=firefox node tools/world.mjs` for the desktop checks with Playwright Firefox and a display. See [Gate F evidence](docs/reviews/GATE_F.md).
- Run `node tools/gardenWalk.mjs` for the on-screen loop and touch checks. Use `CAPTURE_PREFIX=gardens/ node tools/estate.mjs pond stair glass east north west facade` for the revised stills.
- `npm test` checks routes, pedestrian starts, actual tread heights, roof materials, glazing and framing. It also validates the kit, village and castle GLBs.
- `npm run build` produces dist. For the capture commands below serve it at the root with `python -m http.server 3000 --directory dist`.
- Run `STAGE=11 node tools/estate.mjs` against the production server to record all 14 views, the exterior walk, map, reset and village return in evidence/E. Append `pond stair glass facade` for selected images. The historical capture:castle command writes to Gate D and should only be used in a separate checkout.
- To check the village separately, create an output directory and run `CAPTURE_DIR=/tmp/village-check URL=http://127.0.0.1:3000 npm run capture`. This also tests a blocked central.glb and retry. The defaults for the village command use Vite on port 5173 and overwrite evidence/refined. Both capture commands accept URL and CHROMIUM.
- Exported assets are included. Optional regeneration uses Blender 4.3.2. Run `npm run castle` for the residence and terraces. The road, bridge, hillside and study glazing are in src/world. The original D boards are generated with `python art/scripts/studies.py && node tools/board.mjs castle site`.
- For the older village pipeline use the running Vite server at port 5173, `npm run kit`, `bash tools/stage.sh 8` for the bakery and `npm run square` for the village. The texture generator is art/scripts/maps.py with Pillow and NumPy.

Read [the reference hierarchy and dimensions](docs/CASTLE.md), [Gate E reviews](docs/reviews/GATE_E.md), [Material Maker workflow](docs/MATERIALS.md), [current progress](docs/PROGRESS.md) and [approval ledger](docs/APPROVALS.md). The browser view is the presentation reference. The Blender and GLB source forms are in art/blender and public/assets/castle.

## Stage 11 · Software delivery

[Handover and reproduction](docs/interior/DELIVERY.md). Fresh GitHub restore, production build, 127 tests and four GLB validations passed. Hardware and final owner sign-off remain pending.
