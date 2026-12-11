#!/bin/sh
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$root/.layers-work/v7"
python3 figures.py
python3 build.py
bash qa/run.sh

delivery="$root/Agent讲解配图/AI工作台分层全景-逐层讲解.html"
if ! cmp -s site.html "$delivery"; then
    staged=$(mktemp "$delivery.XXXXXX")
    trap 'rm -f "$staged"' EXIT
    cp site.html "$staged"
    chmod 644 "$staged"
    mv -f "$staged" "$delivery"
fi
python3 - "$delivery" <<'PY'
import hashlib
import sys
from pathlib import Path
path = Path(sys.argv[1])
print(hashlib.sha256(path.read_bytes()).hexdigest(), path)
PY
