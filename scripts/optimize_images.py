"""Optimiza imágenes para web y crea logo transparente."""
from PIL import Image
import os

GAL = "/home/z/my-project/public/images/gallery"
HERO = "/home/z/my-project/public/images/hero"

# 1) Optimizar galería: max 1600px, calidad 82
for f in sorted(os.listdir(GAL)):
    p = os.path.join(GAL, f)
    if not f.endswith(('.jpg', '.jpeg', '.png')):
        continue
    im = Image.open(p).convert("RGB")
    if max(im.size) > 1600:
        im.thumbnail((1600, 1600), Image.LANCZOS)
    im.save(p, "JPEG", quality=82, optimize=True)
    print(f"opt {f}: {im.size} {os.path.getsize(p)//1024}KB")

# 2) Hero: reducir partículas doradas
hp = os.path.join(HERO, "gold-particles.jpg")
im = Image.open(hp).convert("RGB")
im.thumbnail((1600, 1600), Image.LANCZOS)
im.save(hp, "JPEG", quality=82, optimize=True)
print(f"opt gold-particles: {im.size} {os.path.getsize(hp)//1024}KB")

# 3) Logo 'e' blanco -> PNG transparente
logo = Image.open("/home/z/my-project/public/images/logo-e.jpg").convert("L")
logo.thumbnail((600, 600), Image.LANCZOS)
rgba = Image.new("RGBA", logo.size, (0, 0, 0, 0))
px = logo.load()
out = rgba.load()
for y in range(logo.size[1]):
    for x in range(logo.size[0]):
        v = px[x, y]  # blanco = logo, negro = fondo
        out[x, y] = (255, 255, 255, v)
rgba.save("/home/z/my-project/public/images/logo-e.png")
print(f"logo-e.png: {rgba.size} {os.path.getsize('/home/z/my-project/public/images/logo-e.png')//1024}KB")
os.remove("/home/z/my-project/public/images/logo-e.jpg")
print("Listo")
