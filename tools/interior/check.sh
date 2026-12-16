#!/bin/sh
set -eu
export MPLCONFIGDIR="$PWD/.tmp/mpl"
export PYTHONPATH="$PWD/.tmp/geometry"
node tools/interior/runtime.mjs
python tools/interior/access.py
