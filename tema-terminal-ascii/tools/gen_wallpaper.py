#!/usr/bin/env python3
"""Gera wallpapers (1080x2400) e previews do tema Terminal ASCII com Pillow.

Saida em OUT_DIR (raiz do .mtz em montagem):
  wallpaper/default_wallpaper.jpg       tela inicial: preto + detalhes de terminal
  wallpaper/default_lock_wallpaper.jpg  fundo de reserva da lockscreen
  preview/preview_launcher_0.jpg        wallpaper + grade de icones (se --icons-dir)
  preview/preview_icons_0.jpg           grade de icones (se --icons-dir)
  preview/preview_lockscreen_0.jpg      quadro estatico da lockscreen ASCII
"""
import argparse
import os
import random

from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 2400
BLACK = (0, 0, 0)
PALETTE = [(0xFF, 0x2A, 0x1A), (0x8E, 0xFE, 0xD4), (0x40, 0x50, 0x8C),
           (0xFF, 0xE8, 0xF0), (0x74, 0x46, 0x8F), (0x00, 0xFF, 0x88)]

MONO_FONTS = [
    "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
    "/usr/share/fonts/truetype/freefont/FreeMono.ttf",
    "/usr/share/fonts/TTF/DejaVuSansMono.ttf",
    "/usr/share/fonts/dejavu/DejaVuSansMono.ttf",
]


def mono(size):
    for path in MONO_FONTS:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    try:
        return ImageFont.load_default(size=size)
    except TypeError:  # Pillow < 10.1
        return ImageFont.load_default()


def home_wallpaper():
    img = Image.new("RGB", (W, H), BLACK)
    d = ImageDraw.Draw(img)
    # grade de pontos muito discreta
    for y in range(40, H, 60):
        for x in range(30, W, 60):
            d.point((x, y), fill=(0x16, 0x16, 0x16))
    f = mono(30)
    lines = [
        ("Last login: tty1", (0x2A, 0x2A, 0x2A)),
        ("root@hyperos:~$ uname -a", (0x1F, 0x3A, 0x30)),
        ("HyperOS aarch64 GNU/Linux", (0x2A, 0x2A, 0x2A)),
        ("root@hyperos:~$ theme --apply terminal_ascii", (0x1F, 0x3A, 0x30)),
        ("[ OK ] icons: square/mono", (0x24, 0x24, 0x24)),
        ("[ OK ] statusbar: tty", (0x24, 0x24, 0x24)),
        ("[ OK ] lockscreen: ascii-matrix", (0x24, 0x24, 0x24)),
    ]
    y = 170
    for text, col in lines:
        d.text((60, y), text, font=f, fill=col)
        y += 46
    # cursor e regua inferior
    d.text((60, H - 330), "root@hyperos:~$", font=f, fill=(0x1F, 0x3A, 0x30))
    d.rectangle([60 + int(d.textlength("root@hyperos:~$ ", font=f)), H - 326,
                 60 + int(d.textlength("root@hyperos:~$ ", font=f)) + 16, H - 296],
                fill=(0x00, 0x55, 0x2E))
    d.line([(60, H - 250), (W - 60, H - 250)], fill=(0x1A, 0x1A, 0x1A), width=2)
    for i, col in enumerate(PALETTE):
        d.rectangle([60 + i * 28, H - 230, 60 + i * 28 + 16, H - 214],
                    fill=tuple(int(c * 0.35) for c in col))
    return img


def ascii_frame(seed=7):
    """Quadro estatico que imita a matriz animada da lockscreen."""
    rnd = random.Random(seed)
    chars = "0123456789ABCDEF#$%*+=-:;/|[]{}()!?@^~._"
    img = Image.new("RGB", (W, H), BLACK)
    d = ImageDraw.Draw(img)
    f = mono(46)
    for r in range(44):
        col = PALETTE[r % 6]
        a = 0.35 + 0.3 * rnd.random()
        text = "".join(rnd.choice(chars) for _ in range(38))
        d.text((12, r * 55), text, font=f, fill=tuple(int(c * a) for c in col))
    for y in range(0, H, 4):
        d.line([(0, y), (W, y)], fill=(0, 0, 0))
    return img


def lock_wallpaper():
    img = ascii_frame(11)
    overlay = Image.new("RGB", (W, H), BLACK)
    return Image.blend(img, overlay, 0.6)


def lockscreen_preview():
    img = ascii_frame(7)
    d = ImageDraw.Draw(img)
    d.rectangle([60, 560, 1020, 1320], fill=(0, 0, 0), outline=(0x33, 0x33, 0x33), width=2)
    d.rectangle([60, 560, 1020, 616], fill=(0x0A, 0x0A, 0x0A))
    for i, col in enumerate([(0xFF, 0x2A, 0x1A), (0xFF, 0xE8, 0xF0), (0x00, 0xFF, 0x88)]):
        d.rectangle([84 + i * 28, 580, 100 + i * 28, 596], fill=col)
    d.text((96, 650), "root@hyperos:~$ date +%H:%M", font=mono(36), fill=(0x8E, 0xFE, 0xD4))
    big = mono(210)
    t = "13:37"
    d.text(((W - d.textlength(t, font=big)) / 2, 700), t, font=big, fill=(255, 255, 255))
    f44 = mono(44)
    dt = "Tue 2026-12-01"
    d.text(((W - d.textlength(dt, font=f44)) / 2, 960), dt, font=f44, fill=(0xA0, 0xA0, 0xA0))
    d.text((96, 1050), "root@hyperos:~$ acpi -b", font=mono(36), fill=(0x8E, 0xFE, 0xD4))
    d.text((96, 1104), "[#######---] 72%", font=mono(40), fill=(0x00, 0xFF, 0x88))
    d.text((96, 1184), "sms:0  calls:0", font=mono(34), fill=(0xA0, 0xA0, 0xA0))
    d.text((96, 1240), "root@hyperos:~$", font=mono(36), fill=(0x00, 0xFF, 0x88))
    d.rectangle([430, 1244, 452, 1284], fill=(0x00, 0xFF, 0x88))
    hint = "> swipe up to login"
    d.text(((W - d.textlength(hint, font=mono(36))) / 2, 2160), hint, font=mono(36), fill=(255, 255, 255))
    return img


def icon_grid(base, icons_dir, top=700):
    files = sorted((f for f in os.listdir(icons_dir) if f.endswith(".png") and not f.startswith("icon_")),
                   key=lambda n: (len(n), n))  # nome mais curto vence entre aliases
    unique = {}
    for name in files:
        data = open(os.path.join(icons_dir, name), "rb").read()
        unique.setdefault(data, name)
    files = sorted(unique.values())
    img = base.copy()
    d = ImageDraw.Draw(img)
    f = mono(24)
    cols, cell = 4, 250
    x0 = (W - cols * cell) // 2
    shown = 0
    for name in files:
        icon = Image.open(os.path.join(icons_dir, name)).convert("RGBA").resize((168, 168), Image.LANCZOS)
        r, c = divmod(shown, cols)
        x = x0 + c * cell + (cell - 168) // 2
        y = top + r * 260
        img.paste(icon, (x, y), icon)
        label = name[:-4].split(".")[-1][:10].lower()
        d.text((x + 84 - d.textlength(label, font=f) / 2, y + 180), label, font=f, fill=(0xA0, 0xA0, 0xA0))
        shown += 1
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", required=True, help="raiz do .mtz em montagem")
    ap.add_argument("--icons-dir", default=None, help="pasta com PNGs 192px (para previews)")
    args = ap.parse_args()
    wp = os.path.join(args.out_dir, "wallpaper")
    pv = os.path.join(args.out_dir, "preview")
    os.makedirs(wp, exist_ok=True)
    os.makedirs(pv, exist_ok=True)

    home = home_wallpaper()
    home.save(os.path.join(wp, "default_wallpaper.jpg"), quality=95, subsampling=0)
    lock_wallpaper().save(os.path.join(wp, "default_lock_wallpaper.jpg"), quality=92)
    lockscreen_preview().save(os.path.join(pv, "preview_lockscreen_0.jpg"), quality=90)
    if args.icons_dir and os.path.isdir(args.icons_dir):
        icon_grid(home, args.icons_dir).save(os.path.join(pv, "preview_launcher_0.jpg"), quality=90)
        icon_grid(Image.new("RGB", (W, H), BLACK), args.icons_dir, top=300).save(
            os.path.join(pv, "preview_icons_0.jpg"), quality=90)
    print("[wallpaper] wallpapers e previews gerados em %s" % args.out_dir)


if __name__ == "__main__":
    main()
