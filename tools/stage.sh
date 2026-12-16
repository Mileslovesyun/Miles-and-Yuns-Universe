set -eu
blender -b -t 2 --factory-startup --python-exit-code 1 -P art/scripts/run.py -- "$1" > /tmp/blender-log || { tail -20 /tmp/blender-log; exit 1; }
node tools/validate.mjs art/blender/bakery.glb
node tools/study.mjs "$1"
