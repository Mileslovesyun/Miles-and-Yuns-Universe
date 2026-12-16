set -eu
node --experimental-strip-types --input-type=module -e "import {houses} from './src/world/layout.ts'; console.log(JSON.stringify(houses))" > art/houses.json
for stage in "$@"; do
 blender -b -t 2 --factory-startup --python-exit-code 1 -P art/scripts/square.py -- "$stage" > /tmp/log-square || { tail -20 /tmp/log-square; exit 1; }
 node tools/validate.mjs art/blender/square.glb > evidence/C/check-"$stage".txt
 node tools/study.mjs "$stage" square
done
if [ "$stage" = 8 ]; then
 node_modules/.bin/gltf-transform meshopt art/blender/square.glb public/assets/village/central.glb --quantize-position 16
fi
