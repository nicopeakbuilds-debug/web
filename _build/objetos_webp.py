"""Pasa los renders de objetos_blender.py a img/obj/<rubro>-<pase>.webp (600 px, con transparencia).
Uso: python _build/objetos_webp.py CARPETA_DE_RENDERS"""
import os, sys
from PIL import Image

src = sys.argv[1]
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img", "obj")
os.makedirs(dst, exist_ok=True)
total = 0
for slug in sorted(os.listdir(src)):
    for pase in ("base", "a", "b", "c"):
        f = os.path.join(src, slug, pase + ".png")
        im = Image.open(f).convert("RGBA").resize((600, 600), Image.LANCZOS)
        out = os.path.join(dst, f"{slug}-{pase}.webp")
        im.save(out, "WEBP", quality=84, method=6)
        total += os.path.getsize(out)
print(f"listo: {total // 1024} KB en {dst}")
