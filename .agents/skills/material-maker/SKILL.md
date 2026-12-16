---
name: material-maker
description: Author, export, validate and review Moonpine Castle procedural PBR textures in Material Maker and Three.js during Stage 8. Use for .ptex edits, material variants and texture debugging.
---

# Moonpine material production

Material Maker is a Godot node editor. Use the approved exterior and docs/CASTLE.md for target colors, and start after Stage 7 geometry and UV review. Preserve existing glazing and the approved village. Keep this process offline at runtime. No global Codex settings are needed.

## Author

1. Specify the physical repeat length, finish, resolution and useful maps. The castle uses ivory ashlar over 4 m, slate blue over 3 m and weathered granite over 4 m. All are dielectrics with uniform roughness. Add other maps only when surface variation justifies them.
2. Edit a copy of art/materials/*.ptex in Material Maker. Connect Bricks and Perlin through Blend to Colorize and Normal Map, then into the Material albedo and normal inputs. Save the editable graph. For reproducible baselines use `python .agents/skills/material-maker/scripts/graphs.py /tmp/new-graphs` with a new folder. Never overwrite an artist's edits.
3. Use a verified [official release](https://github.com/RodZill4/material-maker/releases) and compare its SHA-256 to the release metadata. This environment uses the Linux 1.7 executable. See docs/MATERIALS.md. Use only trusted graphs.

## Export and validate

From the project root run `bash .agents/skills/material-maker/scripts/verify.sh` with Python, NumPy and Pillow. This rebuilds the web maps in a temporary directory from the six original Material Maker PNGs in art/materials/exports. It compares the results with the deployed files. Use a fresh destination for new work. A different image library version can change PNG encoding. Inspect decoded pixels before replacing any files.

For graph changes, export via the Material Maker Blender image profile into an empty staging folder. See docs/MATERIALS.md for the tested native command, renderer setup and cold-start failures. Never promote an incomplete set. Do not ship engine-specific files or add a runtime dependency on the editor.

For a custom graph use the Export menu or the documented command `material_maker --export-material --target Blender -o OUTPUT INPUT.ptex`. Check actual size with identify. For the three supplied pairs use `python .agents/skills/material-maker/scripts/maps.py OUTPUT OUTPUT/web` to verify matching square maps, variation, positive Z and OpenGL +Y gradient orientation, downsample and renormalize. This gradient test assumes light raised surfaces. For other materials compare to a known height ramp. Reject flat, missing or mismatched maps. Review before copying web PNGs to public/assets/castle/maps.

## Apply and review

Configure MeshStandardMaterial explicitly in src/world/masonry.ts. Use sRGB only for albedo. Leave normals and scalar data at NoColorSpace. Keep the same repeat wrapping and vertical orientation for both textures. Use the green channel for roughness, blue for metalness and red for AO with matching UVs if added. Do not double invert normal Y. Verify stone courses, rotated faces, tapered seams and tile size against the stage 7 checker. Inspect mobile-sized and close camera views and look for transparent surfaces accidentally covered by solid meshes.

Run npm test and npm run build, then serve dist on port 3000 and run `STAGE=8 node tools/estate.mjs pond facade glass`. Inspect the renders and console. Check memory including mipmaps and draw counts. Obtain both independent PASS verdicts, correct defects and repeat before lighting. Record the graphs, output hashes, version, map decisions and limitations. Only the user approves Gate E.

If CLI export fails, verify the output path, X display and Vulkan driver, isolate caches with a fresh HOME and try the known working stable release. Pure Godot headless mode may lack a rendering device. If the process crashes or writes partial output retain the last validated maps. Check the [manual](https://rodzill4.github.io/material-maker/doc/), [export profiles](https://rodzill4.github.io/material-maker/doc/export.html), [CLI](https://rodzill4.github.io/material-maker/doc/command_line.html) and [versioned parser](https://github.com/RodZill4/material-maker/blob/1.7/parse_args.gd).

After changing the validator, run `python .agents/skills/material-maker/scripts/check_invalid.py` from the repository root. All four deliberately invalid inputs must be rejected. Then run verify.sh on the known good set.
