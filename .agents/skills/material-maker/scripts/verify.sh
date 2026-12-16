#!/usr/bin/env bash
# Compare the archived Material Maker outputs with the deployed WebGL maps.
set -eu
work=$(mktemp -d)
trap 'python -c "import shutil,sys; shutil.rmtree(sys.argv[1])" "$work"' EXIT
python "$(dirname "$0")/maps.py" art/materials/exports "$work"
for name in ashlar slate granite; do
  for channel in albedo normal; do
    file="${name}_${channel}.png"
    cmp "$work/$file" "public/assets/castle/maps/$file"
  done
done
echo "All six deployed textures match the processed Material Maker exports."
