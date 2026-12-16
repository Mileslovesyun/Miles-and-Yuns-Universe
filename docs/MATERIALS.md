# Stage 8 • Moonpine materials

The project skill lives in [.agents/skills/material-maker](../.agents/skills/material-maker/SKILL.md). It covers editable graphs, image export, WebGL setup and review. No global configuration or runtime editor dependency is required.

## Compatibility and provenance

The workspace was Debian 13 x86-64 with apt and dpkg, a non-root account, about 6.8 GiB available at inspection, and HTTPS downloads. There was no active display or hardware GPU. A pure headless launch produced no maps. Xvfb and Mesa Vulkan from Debian trixie were checked against signed archive metadata and extracted locally under /workspace/.tools/mm-runtime/usr. X11 with software Vulkan ran the command-line exporter. No source build or system package install was necessary.

[Official downloads](https://github.com/RodZill4/material-maker/releases) and [manual](https://rodzill4.github.io/material-maker/doc/) informed setup. The verified 1.8 Linux binary crashed on export in this environment. The working pinned [1.7 Linux archive](https://github.com/RodZill4/material-maker/releases/download/1.7/material_maker_1_7_linux.tar.gz) has release SHA-256 `c8e3b6f1993540875d26fe49645c91511bba36cda0412c715bd13249f7141647`. The extracted binary at /workspace/.tools/material_maker_1_7_linux/material_maker.x86_64 hashes to `dd6fc75a33a23b67dc83e0c2f91fab410db9c1393f9bf1a8c022b78e4fc27714`. Version identification comes from the release artifact and matching digest. The Godot 4.7 banner identifies the engine. The browser uses Three.js WebGL 2.

## Production and verification

1. Specify the surface and metres per repeat. Use 4 m for limestone and weathered granite, 3 m for slate. Cylindrical faces use four or five whole repeats. The pale lime wash reduces masonry contrast.
2. Start with the editable files in art/materials. The skill's graphs.py generates the original three graphs into a fresh directory. Bricks and Perlin feed relief, palette and tangent normal nodes. Preserve hand edits.
3. Preview the graph at scale. Inspect the pattern and bevels across seams.
4. Export the Blender image profile to a fresh directory. See [command syntax](https://rodzill4.github.io/material-maker/doc/command_line.html) and [profiles](https://rodzill4.github.io/material-maker/doc/export.html). From the portable 1.7 directory, with trusted copies of the graphs under examples and a working X11 Vulkan environment, the export invocation was

       ./material_maker.x86_64 --export-material --target Blender -o /tmp/mmout --size 512 examples/ashlar.ptex examples/slate.ptex examples/granite.ptex

   Choose an unused output path. This machine used a private HOME and XDG_RUNTIME_DIR, Xvfb on :83, LD_LIBRARY_PATH pointing to mm-runtime/usr/lib/x86_64-linux-gnu and VK_ICD_FILENAMES pointing to mm-runtime/usr/share/vulkan/icd.d/lvp_icd.json. The size argument did not yield 512 px here. All six actual PNGs were 2048 px. Inspect files even after a success message.
5. Run the skill's maps.py on the staged images. Check dimensions, non-flat color, positive normal Z and signed gradients for the light raised surfaces. Resize albedo with Lanczos, average normals and renormalize. Retain the approved raw originals in art/materials/exports and put only 512 px web maps in public/assets/castle/maps.
6. Load in src/world/masonry.ts with matching wrap, orientation and 4× anisotropy. Albedo uses sRGB. Tangent normals are OpenGL +Y with NoColorSpace. Use limestone, slate and foundation normal strengths 0.22, 0.58 and 0.47 respectively. All three have zero metalness. Slate roughness is 0.55 and stone 0.85. Uniform scalar properties avoid extra maps. No separate AO or displacement is needed. Keep the approved glass shader, dark stained wood using the existing grain map, metal highlights, rough snow, emissive windows and pond reflection.
7. Check the UV test and evidence/E/7sample.png for orientation, scale and seam behavior.
8. Render the pond, facade, glass, stair and rear previews using tools/estate.mjs.
9. Compare the surfaces against image 1 and supporting closeups. Check both independent reviews.
10. Resolve defects and rerun the checks. Dormer slate now shares the main roof maps.
11. Record both internal passes before Stage 9. Gate E remains a separate human decision.

## Reliability

The bundled bricks example and all three Moonpine graphs exported successfully. Three successful batches matched byte for byte. Other launches crashed after logging the output directory. A native automation wrapper failed to make cold starts reliable and is excluded. Keep the known good maps if a launch fails and use the desktop export profile on a compatible workstation for new graphs if necessary. Never treat an empty directory as success.

Run `bash .agents/skills/material-maker/scripts/verify.sh` from the repository with Python, Pillow and NumPy. This offline path reproduced the deployed maps byte for byte. Metadata parsing, script syntax and graph regeneration passed. Automatic discovery by a new Codex session is unverified. See [validation](../evidence/reports/E/validation.txt), [export](../evidence/reports/E/material-maker.log) and [rebuild](../evidence/reports/E/rebuild.txt). Audio warnings relate to the absent sound device.

The negative tests in `.agents/skills/material-maker/scripts/check_invalid.py` run from the repository root. They exercise missing images, mismatched sizes, flat normals and an inverted green channel against temporary copies. [All four were rejected](../evidence/reports/E/negative.txt).
