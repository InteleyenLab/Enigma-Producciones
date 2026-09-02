"""Descarga 3 fotos de grados (graduaciones) y las optimiza para la galería."""
import json, re, urllib.request, io, os
from PIL import Image

BASE = "/home/z/my-project/scripts/research"
OUT = "/home/z/my-project/public/images/gallery"
os.makedirs(OUT, exist_ok=True)

PLAN = {
    "img_grad1.txt": "grad_1.jpg",
    "img_grad2.txt": "grad_2.jpg",
    "img_grad3.txt": "grad_3.jpg",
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

BAN_SOURCES = ("alamy", "unsplash", "shutterstock", "getty", "istock", "dreamstime", "freepik", "123rf", "youtube", "vecteezy", "pixtastock")

def banned(r):
    src = (r.get("source") or "").lower()
    url = (r.get("original_url") or "").lower()
    return any(b in src or b in url for b in BAN_SOURCES)

for txt, name in PLAN.items():
    path = os.path.join(BASE, txt)
    if not os.path.exists(path):
        print("MISSING", txt); continue
    data = extract_json(path)
    if not data or not data.get("success") or not data.get("results"):
        print("NO RESULTS", txt, (data or {}).get("error", "")); continue
    saved = False
    for r in data["results"]:
        if banned(r):
            print("  skip (banco con watermark):", (r.get("source") or "")[:40])
            continue
        try:
            raw = fetch(r["original_url"])
            im = Image.open(io.BytesIO(raw)).convert("RGB")
            w, h = im.size
            if w < 600 or h < 400:  # demasiado pequeña
                continue
            if max(w, h) > 1600:
                im.thumbnail((1600, 1600), Image.LANCZOS)
            dest = os.path.join(OUT, name)
            im.save(dest, "JPEG", quality=82, optimize=True)
            print(f"OK {name}  {w}x{h} -> {im.size[0]}x{im.size[1]}  src={r.get('source','')[:40]}")
            saved = True
            break
        except Exception as e:
            print("  retry:", str(e)[:70])
    if not saved:
        print("FAILED", txt)
