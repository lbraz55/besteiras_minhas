#!/usr/bin/env python3
"""Gera os assets bitmap da lockscreen (referenciados por manifest.xml).

Saida: OUT_DIR/scanlines.png  (1080x2400, textura CRT translucida)
"""
import argparse
import os

from PIL import Image, ImageDraw

W, H = 1080, 2400


def scanlines():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for y in range(0, H, 4):
        d.line([(0, y), (W - 1, y)], fill=(0, 0, 0, 90))
    # vinheta leve nas bordas (estilo monitor CRT)
    for i in range(60):
        a = int(110 * (1 - i / 60.0) ** 2)
        d.rectangle([i, i, W - 1 - i, H - 1 - i], outline=(0, 0, 0, a))
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", required=True, help="pasta lockscreen/advance do build")
    args = ap.parse_args()
    os.makedirs(args.out_dir, exist_ok=True)
    scanlines().save(os.path.join(args.out_dir, "scanlines.png"), optimize=True)
    print("[lockscreen] scanlines.png gerado em %s" % args.out_dir)


if __name__ == "__main__":
    main()
