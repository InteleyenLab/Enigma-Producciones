"""Reemplaza las 4 imágenes problemáticas con las mejores de la segunda ronda."""
import json, re, urllib.request, io, os
from PIL import Image

BASE = "/home/z/my-project/scripts/research"
OUT_EQ = "/home/z/my-project/public/images/equipment"

PLAN = {
    "img_console2.txt": "console.jpg",
    "img_dj2.txt":      "dj-booth.jpg",
    "img_mic2.txt":     "microfono.jpg",
    "img_la2.txt":      "line-array.jpg",
}

def extract_json(path):
    raw = open(path, encoding="utf-8", errors="ignore").read()
    m = re.search(r'^\{', raw, re.M)
    return json.loads(raw[m.start():]) if m else None

for txt, name in PLAN.items():
    data = extract_json(os.path.join(BASE, txt))
    if not data or not data.get("results"):
        print("NO RESULTS", txt); continue
    # ordenar por área descendente; preferir fotos de paisaje/retrato grandes
    best = None
    for r in data["results"]:
        try:
            w = int(re.sub(r"\D", "", r.get("original_width", "0")) or 0)
            h = int(re.sub(r"\D", "", r.get("original_height", "0")) or 0)
            if w < 700 or h < 450:
                continue
            if not best or w * h > best[0]:
                best = (w * h, r)
        except Exception:
            continue
    if not best:
        best = (0, data["results"][0])
    r = best[1]
    try:
        req = urllib.request.Request(r["original_url"], headers={"User-Agent": "Mozilla/5.0"})
        raw = urllib.request.urlopen(req, timeout=60).read()
        im = Image.open(io.BytesIO(raw)).convert("RGB")
        w, h = im.size
        if max(w, h) > 1600:
            im.thumbnail((1600, 1600), Image.LANCZOS)
        im.save(os.path.join(OUT_EQ, name), "JPEG", quality=82, optimize=True)
        print(f"OK {name}  {w}x{h}  src={r.get('source','')[:40]}")
    except Exception as e:
        print("FAILED", name, str(e)[:80])
