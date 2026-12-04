"""Membuat aset logo transparan dari berkas PNG asli.

Latar belakang putih dihapus lewat flood fill dari tepi gambar, sehingga
bagian putih di dalam maskot (wajah, mata, clipboard) tetap utuh.
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE = Path.home() / "Downloads" / "Logo TaskFlow dengan Maskot Checklist.png"
OUT = ROOT / "public" / "images"
DOCS = ROOT / "docs" / "assets"


def background_mask(rgb: np.ndarray) -> np.ndarray:
    """Tandai piksel putih yang terhubung ke tepi gambar."""
    near_white = (rgb.min(axis=2) >= 244).astype(np.uint8) * 255
    mask = Image.fromarray(near_white, mode="L")
    draw = ImageDraw.Draw(mask)
    width, height = mask.size

    seeds = []
    for x in range(0, width, 3):
        seeds.append((x, 0))
        seeds.append((x, height - 1))
    for y in range(0, height, 3):
        seeds.append((0, y))
        seeds.append((width - 1, y))

    for point in seeds:
        if mask.getpixel(point) == 255:
            ImageDraw.floodfill(mask, point, 128, thresh=0)

    return np.array(mask) == 128


def build_alpha(rgb: np.ndarray) -> np.ndarray:
    """Alpha 0 untuk latar, separuh untuk piksel halo, 255 untuk isi logo."""
    inside = background_mask(rgb)

    mask = Image.fromarray(inside.astype(np.uint8) * 255, mode="L")
    ring = np.array(mask.filter(ImageFilter.MaxFilter(9))) > 0

    lightest = rgb.min(axis=2).astype(np.float32)
    halo = ring & ~inside & (lightest >= 228)

    alpha = np.full(rgb.shape[:2], 255.0, dtype=np.float32)
    alpha[inside] = 0.0
    alpha[halo] = np.clip((255.0 - lightest[halo]) / 27.0, 0.0, 1.0) * 255.0

    return alpha.astype(np.uint8)


def trim(image: Image.Image) -> Image.Image:
    box = image.getbbox()
    return image.crop(box) if box else image


def split_mark(image: Image.Image) -> Image.Image:
    """Potong bagian maskot saja, berhenti sebelum baris tulisan TaskFlow."""
    alpha = np.array(image)[:, :, 3]
    rows = (alpha > 8).sum(axis=1)
    height = len(rows)

    filled = [y for y, count in enumerate(rows) if count > 0]
    if not filled:
        return image

    # Cari celah kosong pertama setelah sepertiga tinggi gambar.
    start = filled[0]
    cursor = start
    for y in range(start, height):
        if rows[y] > 0:
            cursor = y
        elif y - cursor > 6 and y > height * 0.35:
            return image.crop((0, start, image.width, cursor + 1))

    return image


def main() -> int:
    if not SOURCE.exists():
        print(f"sumber tidak ditemukan: {SOURCE}")
        return 1

    # Buang tepi 3 px agar sisa garis bingkai tidak ikut terbaca.
    source = Image.open(SOURCE).convert("RGB")
    rgb = np.array(source.crop((3, 3, source.width - 3, source.height - 3)))
    alpha = build_alpha(rgb)

    rgba = np.dstack([rgb, alpha])
    full = trim(Image.fromarray(rgba, mode="RGBA"))

    OUT.mkdir(parents=True, exist_ok=True)
    DOCS.mkdir(parents=True, exist_ok=True)

    full.save(OUT / "logo-full.png", optimize=True)
    full.save(DOCS / "logo-taskflow-transparan.png", optimize=True)

    mark = trim(split_mark(full))
    mark.save(OUT / "logo-mark.png", optimize=True)
    mark.save(DOCS / "logo-mark.png", optimize=True)

    side = max(mark.size)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(mark, ((side - mark.width) // 2, (side - mark.height) // 2))
    icon = canvas.resize((512, 512), Image.LANCZOS)
    icon.save(OUT / "app-icon.png", optimize=True)
    icon.resize((64, 64), Image.LANCZOS).save(ROOT / "public" / "favicon.png", optimize=True)

    print("logo-full", full.size)
    print("logo-mark", mark.size)
    return 0


if __name__ == "__main__":
    sys.exit(main())
