#!/bin/bash
# Busca imágenes de banco para la webapp ENIGMA y las descarga
set -e
OUT=/home/z/my-project/public/images/gallery
TMP=/tmp/imgsearch
mkdir -p $TMP

search() {
  local name=$1; shift
  local query=$1; shift
  echo "--- Buscando: $name"
  z-ai image-search -q "$query" --count 6 --gl us --no-rank 2>/dev/null \
    | sed -n '/^{/,$p' > $TMP/$name.json
  python3 - "$name" <<'EOF'
import json, sys
name = sys.argv[1]
d = json.load(open(f'/tmp/imgsearch/{name}.json'))
for i, r in enumerate(d.get('results', [])):
    print(name, i, r['original_url'], r.get('original_width'), r.get('original_height'))
EOF
}

search quince "quinceanera party elegant dress celebration dance floor lights"
search boda "luxury wedding reception string lights night outdoor dinner tables"
search corporativo "corporate event conference stage lighting led screen production"

echo "=== Descargando mejores candidatas ==="
python3 - <<'EOF'
import json, subprocess, os
OUT = "/home/z/my-project/public/images/gallery"
TMP = "/tmp/imgsearch"
picks = {
  # quinceañeras: ambiente fiesta elegante
  "stock_quince_1.jpg": ("quince", 0), "stock_quince_2.jpg": ("quince", 1),
  # bodas adicionales
  "stock_boda_1.jpg": ("boda", 0), "stock_boda_2.jpg": ("boda", 1),
  # corporativo adicional
  "stock_corp_1.jpg": ("corporativo", 0), "stock_corp_2.jpg": ("corporativo", 1),
}
for fname, (name, idx) in picks.items():
    d = json.load(open(f"{TMP}/{name}.json"))
    res = d.get("results", [])
    if idx >= len(res):
        print(f"SKIP {fname} (no index)")
        continue
    url = res[idx]["original_url"]
    dest = os.path.join(OUT, fname)
    r = subprocess.run(["curl", "-sL", "-o", dest, url])
    ok = r.returncode == 0 and os.path.getsize(dest) > 20000
    print(("OK  " if ok else "FAIL") + f" {fname} <- {url} ({os.path.getsize(dest)//1024}KB)" if ok else f"FAIL {fname}")
EOF
echo "Listo"
