"""Descarga las mejores imágenes de equipos + hero y las optimiza."""
import json, re, urllib.request, io, os
from PIL import Image

BASE = "/home/z/my-project/scripts/research"
OUT_EQ = "/home/z/my-project/public/images/equipment"
OUT_HERO = "/home/z/my-project/public/images/hero"
os.makedirs(OUT_EQ, exist_ok=True)
os.makedirs(OUT_HERO, exist_ok=True)

# mapeo: archivo de resultados -> nombre final y carpeta destino
PLAN = {
    "img_hero.txt":     ("hero-main.jpg", OUT_HERO),
    "img_linearray.txt":("line-array.jpg", OUT_EQ),
    "img_moving.txt":   ("moving-heads.jpg", OUT_EQ),
    "img_spark.txt":    ("sparkular.jpg", OUT_EQ),
    "img_co2.txt":      ("co2-jet.jpg", OUT_EQ),
    "img_ledwall.txt":  ("led-wall.jpg", OUT_EQ),
    "img_console.txt":  ("console.jpg", OUT_EQ),
    "img_mic.txt":      ("microfono.jpg", OUT_EQ),
    "img_truss.txt":    ("truss.jpg", OUT_EQ),
    "img_par.txt":      ("par-led.jpg", OUT_EQ),
    "img_dj.txt":       ("dj-booth.jpg", OUT_EQ),
    "img_haze.txt":     ("hazer.jpg", OUT_EQ),
}

def extract_json(path):
    raw = open(path, encoding="utf-8", errors="ignore").read()
    m = re.search(r'^\{', raw, re.M)
    if not m:
        return None
    return json.loads(raw[m.start():])

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    return urllib.request.urlopen(req, timeout=60).read()

for txt, (name, outdir) in PLAN.items():
    path = os.path.join(BASE, txt)
    if not os.path.exists(path):
        print("MISSING", txt); continue
    data = extract_json(path)
    if not data or not data.get("success") or not data.get("results"):
        print("NO RESULTS", txt, (data or {}).get("error", "")); continue
    saved = False
    for r in data["results"]:
        try:
            raw = fetch(r["original_url"])
            im = Image.open(io.BytesIO(raw)).convert("RGB")
            w, h = im.size
            if w < 500 or h < 350:  # demasiado pequeña
                continue
            if max(w, h) > 1600:
                im.thumbnail((1600, 1600), Image.LANCZOS)
            dest = os.path.join(outdir, name)
            im.save(dest, "JPEG", quality=82, optimize=True)
            print(f"OK {name}  {w}x{h} -> {im.size[0]}x{im.size[1]}  src={r.get('source','')[:30]}")
            saved = True
            break
        except Exception as e:
            print("  retry:", str(e)[:60])
    if not saved:
        print("FAILED", txt)
