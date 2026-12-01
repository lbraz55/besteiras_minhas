#!/usr/bin/env python3
"""Gera icones de sinal/Wi-Fi da barra de status em estilo terminal (blocos).

Saida: OUT_DIR/res/drawable-xxhdpi/stat_sys_signal_{0..5}.png
       OUT_DIR/res/drawable-xxhdpi/stat_sys_wifi_signal_{0..4}.png

Barras ativas em branco opaco e inativas em branco 25% (o SystemUI aplica
tint claro/escuro conforme o fundo, entao branco+alpha e o formato correto).
Em builds HyperOS que usam apenas vetores internos estes PNGs sao ignorados
sem efeito colateral; as cores continuam vindo de theme_values.xml.
"""
import argparse
import os

from PIL import Image, ImageDraw

ON = (255, 255, 255, 255)
OFF = (255, 255, 255, 64)
H = 51  # ~17dp em xxhdpi


def signal(level, total=5):
    bw, gap = 7, 3
    w = total * bw + (total - 1) * gap
    img = Image.new("RGBA", (w + 4, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for i in range(total):
        h = round(H * 0.3 + (H * 0.7 - 6) * i / (total - 1))
        x0 = 2 + i * (bw + gap)
        d.rectangle([x0, H - 6 - h, x0 + bw - 1, H - 7], fill=ON if i < level else OFF)
    return img


def wifi(level, total=4):
    """Leque invertido de blocos quadrados (base = 1 bloco, topo = 7 blocos).

    Nivel N acende as N fileiras de baixo para cima; nivel 0 = tudo apagado.
    """
    cell, gap = 7, 3
    cols = 2 * total - 1
    w = cols * (cell + gap) - gap
    img = Image.new("RGBA", (w + 4, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    bottom = H - 6
    for k in range(total):  # k = 0 e a fileira de baixo
        n = 2 * k + 1
        start = (cols - n) // 2
        y1 = bottom - k * (cell + gap)
        y0 = y1 - cell + 1
        fill = ON if k < level else OFF
        for c in range(n):
            x0 = 2 + (start + c) * (cell + gap)
            d.rectangle([x0, y0, x0 + cell - 1, y1], fill=fill)
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", required=True, help="raiz do modulo com.android.systemui")
    args = ap.parse_args()
    out = os.path.join(args.out_dir, "res", "drawable-xxhdpi")
    os.makedirs(out, exist_ok=True)
    for lv in range(6):
        signal(lv).save(os.path.join(out, "stat_sys_signal_%d.png" % lv), optimize=True)
    for lv in range(5):
        wifi(lv).save(os.path.join(out, "stat_sys_wifi_signal_%d.png" % lv), optimize=True)
    print("[systemui] icones de sinal/Wi-Fi gerados em %s" % out)


if __name__ == "__main__":
    main()
