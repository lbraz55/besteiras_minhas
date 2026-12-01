#!/usr/bin/env python3
"""Renderiza o modulo `icons` do tema Terminal ASCII.

Gera, dentro de OUT_DIR (raiz do zip `icons`):
  transform_config.xml                     (copiado de src/icons)
  <pacote>.png                             (192px, layout plano usado pelo HyperOS)
  res/drawable-xxhdpi/<pacote>.png         (192px, layout MIUI classico)
  res/drawable-xxxhdpi/<pacote>.png        (256px)
  res/drawable-xx(x)hdpi/icon_background.png, icon_mask.png,
                          icon_border.png, icon_pattern.png
      -> camadas aplicadas pelo sistema aos apps SEM icone proprio,
         forcando formato quadrado e aparencia monocromatica.

Opcional: --extra-dir DIR com PNGs nomeados <pacote>.png (ex.: extraidos de
APKs) -> convertidos para monocromatico (#FFFFFF/#A0A0A0/#333333) dentro da
moldura quadrada, garantindo 100% de monocromia para apps de terceiros.

Backends de SVG (o primeiro disponivel e usado, todos livres/offline):
  cairosvg (pip) | rsvg-convert (librsvg2-bin) | inkscape | ImageMagick
"""
import argparse
import io
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageOps

BG = (0x0A, 0x0A, 0x0A, 255)
WHITE = (0xFF, 0xFF, 0xFF, 255)
GRAY = (0xA0, 0xA0, 0xA0, 255)
DARK = (0x33, 0x33, 0x33, 255)

DENSITIES = {
    "res/drawable-xxhdpi": 192,
    "res/drawable-xxxhdpi": 256,
}
FLAT_SIZE = 192

# Nomes alternativos: o mesmo desenho e gravado para cada pacote/atividade
# equivalente (variacoes Global/China/Google do mesmo app).
ALIASES = {
    "com.android.dialer": [
        "com.android.contacts.activities.TwelveKeyDialer",
        "com.google.android.dialer",
    ],
    "com.android.mms": ["com.google.android.apps.messaging"],
    "com.android.settings": [],
    "com.android.camera": [],
    "com.android.chrome": ["com.android.browser", "com.mi.globalbrowser"],
    "com.mi.android.globalFileexplorer": ["com.android.fileexplorer"],
    "com.android.deskclock": ["com.google.android.deskclock"],
    "com.android.vending": [],
    "com.android.contacts": [
        "com.android.contacts.activities.PeopleActivity",
        "com.google.android.contacts",
    ],
    "com.miui.gallery": ["com.google.android.apps.photos"],
    "com.miui.calculator": ["com.google.android.calculator"],
    "com.miui.notes": [],
}


# ---------------------------------------------------------------- SVG -> PNG
def _render_cairosvg(svg_path, size):
    import cairosvg  # noqa: WPS433

    data = cairosvg.svg2png(url=svg_path, output_width=size, output_height=size)
    return Image.open(io.BytesIO(data)).convert("RGBA")


def _render_cli(cmd_builder, svg_path, size):
    with tempfile.TemporaryDirectory() as tmp:
        out = os.path.join(tmp, "out.png")
        subprocess.run(cmd_builder(svg_path, out, size), check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return Image.open(out).convert("RGBA").copy()


def _rsvg(svg, out, size):
    return ["rsvg-convert", "-w", str(size), "-h", str(size), "-o", out, svg]


def _inkscape(svg, out, size):
    return ["inkscape", svg, "--export-type=png", "--export-filename=" + out,
            "-w", str(size), "-h", str(size)]


def _magick(svg, out, size):
    exe = "magick" if shutil.which("magick") else "convert"
    return [exe, "-background", "none", "-density", "384", svg,
            "-resize", "%dx%d!" % (size, size), "PNG32:" + out]


def pick_backend():
    try:
        import cairosvg  # noqa: F401,WPS433
        return "cairosvg", _render_cairosvg
    except Exception:  # noqa: BLE001 - qualquer falha de import/libcairo
        pass
    if shutil.which("rsvg-convert"):
        return "rsvg-convert", lambda p, s: _render_cli(_rsvg, p, s)
    if shutil.which("inkscape"):
        return "inkscape", lambda p, s: _render_cli(_inkscape, p, s)
    if shutil.which("magick") or shutil.which("convert"):
        return "imagemagick", lambda p, s: _render_cli(_magick, p, s)
    sys.exit("ERRO: nenhum renderizador SVG encontrado. Instale um deles:\n"
             "  pip install cairosvg   |   sudo apt install librsvg2-bin")


# ----------------------------------------------------------- camadas moldura
def _border_width(size):
    return max(2, round(size * 3 / 192))


def make_background(size):
    img = Image.new("RGBA", (size, size), BG)
    return img


def make_mask(size):
    """Pixels opacos sao recortados do icone original (moldura externa)."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    band = max(4, round(size * 6 / 192))
    d.rectangle([0, 0, size - 1, size - 1], outline=(0, 0, 0, 255), width=band)
    return img


def make_border(size):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    bw = _border_width(size)
    d.rectangle([0, 0, size - 1, size - 1], outline=WHITE, width=bw)
    s = size / 192.0
    d.rectangle([round(156 * s), round(170 * s), round(172 * s) - 1, round(176 * s) - 1], fill=GRAY)
    return img


def make_pattern(size):
    """Veu escuro + linhas de varredura: puxa icones coloridos p/ monocromia."""
    img = Image.new("RGBA", (size, size), (0x0A, 0x0A, 0x0A, 120))
    d = ImageDraw.Draw(img)
    step = max(3, round(size * 4 / 192))
    for y in range(0, size, step):
        d.line([(0, y), (size - 1, y)], fill=(0, 0, 0, 70))
    return img


def frame_layers():
    return {
        "icon_background.png": make_background,
        "icon_mask.png": make_mask,
        "icon_border.png": make_border,
        "icon_pattern.png": make_pattern,
    }


# ------------------------------------------------ monocromatizador terceiros
def monochromize(src_img, size):
    """Converte qualquer icone em glifo de 3 tons dentro da moldura quadrada."""
    src = src_img.convert("RGBA")
    inner = round(size * 0.62)
    src = ImageOps.contain(src, (inner, inner), Image.LANCZOS)
    lum = ImageOps.autocontrast(src.convert("L"))
    alpha = src.getchannel("A")
    out = make_background(size)
    glyph = Image.new("RGBA", src.size, (0, 0, 0, 0))
    gpx = glyph.load()
    lpx = lum.load()
    apx = alpha.load()
    for y in range(src.size[1]):
        for x in range(src.size[0]):
            a = apx[x, y]
            if a < 40:
                continue
            v = lpx[x, y]
            if v >= 150:
                col = WHITE
            elif v >= 70:
                col = GRAY
            else:
                col = DARK
            gpx[x, y] = (col[0], col[1], col[2], 255)
    ox = (size - src.size[0]) // 2
    oy = (size - src.size[1]) // 2
    out.alpha_composite(glyph, (ox, oy))
    out.alpha_composite(make_border(size))
    return out


# ----------------------------------------------------------------- principal
def save_all_sizes(out_dir, name, render):
    render(FLAT_SIZE).save(os.path.join(out_dir, name + ".png"), optimize=True)
    for folder, size in DENSITIES.items():
        render(size).save(os.path.join(out_dir, folder, name + ".png"), optimize=True)


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    root = os.path.normpath(os.path.join(here, ".."))
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--svg-dir", default=os.path.join(root, "src", "icons", "svg"))
    ap.add_argument("--transform", default=os.path.join(root, "src", "icons", "transform_config.xml"))
    ap.add_argument("--out-dir", required=True, help="raiz do modulo icons (build)")
    ap.add_argument("--extra-dir", default=None, help="PNGs <pacote>.png de terceiros")
    args = ap.parse_args()

    for folder in DENSITIES:
        os.makedirs(os.path.join(args.out_dir, folder), exist_ok=True)
    shutil.copy2(args.transform, os.path.join(args.out_dir, "transform_config.xml"))

    backend_name, render_svg = pick_backend()
    print("[icons] renderizador SVG: %s" % backend_name)

    count = 0
    svgs = sorted(f for f in os.listdir(args.svg_dir) if f.endswith(".svg"))
    for fname in svgs:
        pkg = fname[:-4]
        path = os.path.join(args.svg_dir, fname)
        cache = {}

        def render(size, _p=path, _c=cache):
            if size not in _c:
                _c[size] = render_svg(_p, size)
            return _c[size]

        for name in [pkg] + ALIASES.get(pkg, []):
            save_all_sizes(args.out_dir, name, render)
            count += 1
        print("[icons] %-40s + %d alias(es)" % (pkg, len(ALIASES.get(pkg, []))))

    if args.extra_dir and os.path.isdir(args.extra_dir):
        for fname in sorted(os.listdir(args.extra_dir)):
            if not fname.lower().endswith(".png"):
                continue
            pkg = fname[:-4]
            src = Image.open(os.path.join(args.extra_dir, fname))
            save_all_sizes(args.out_dir, pkg, lambda s, _src=src: monochromize(_src, s))
            count += 1
            print("[icons] terceiro monocromatizado: %s" % pkg)

    for folder, size in DENSITIES.items():
        for lname, fn in frame_layers().items():
            fn(size).save(os.path.join(args.out_dir, folder, lname), optimize=True)
    print("[icons] %d icones + camadas de moldura gerados em %s" % (count, args.out_dir))


if __name__ == "__main__":
    main()
