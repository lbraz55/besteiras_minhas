#!/usr/bin/env python3
"""
Gera os tiles (blocos 256x256) do mapa para o Leaflet, a partir do arquivo
oficial da Rockstar "Leonida_Map_Poster_Printable.jpg".

Uso (dentro da pasta gta6-map):
    pip install pillow
    python3 scripts/generate_tiles.py CAMINHO/Leonida_Map_Poster_Printable.jpg --max-zoom 5

Saída:
    public/maps/tiles/leonida/{z}/{x}/{y}.webp
    (no terminal) largura, altura e zoom nativo, para conferir com src/data/maps/leonida.json

Esquema (Leaflet CRS.Simple): no zoom máximo (nativo) a imagem tem o tamanho
original (ou reduzido por --scale). A cada zoom abaixo, metade do tamanho.
Tiles da borda são completados com transparência para ficarem 256x256.
"""
import argparse
import json
import math
import shutil
from pathlib import Path

from PIL import Image

Image.MAX_IMAGE_PIXELS = None  # a imagem oficial tem 45 milhões de pixels
TILE = 256


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('source')
    parser.add_argument('--max-zoom', type=int, default=5)
    parser.add_argument('--scale', type=float, default=1.0, help='reduz a imagem antes (ex.: 0.5)')
    parser.add_argument('--quality', type=int, default=72)
    parser.add_argument('--out', default='public/maps/tiles/leonida')
    args = parser.parse_args()

    image = Image.open(args.source).convert('RGB')  # o original é CMYK
    if args.scale != 1.0:
        image = image.resize((round(image.width * args.scale), round(image.height * args.scale)), Image.LANCZOS)
    width, height = image.size

    needed = math.ceil(math.log2(max(width, height) / TILE))
    if args.max_zoom < needed:
        raise SystemExit(f'--max-zoom precisa ser pelo menos {needed} para esta imagem')

    out = Path(args.out)
    if out.exists():
        shutil.rmtree(out)

    total = 0
    for z in range(args.max_zoom, -1, -1):
        factor = 2 ** (args.max_zoom - z)
        level = image if factor == 1 else image.resize(
            (max(1, round(width / factor)), max(1, round(height / factor))), Image.LANCZOS)
        cols, rows = math.ceil(level.width / TILE), math.ceil(level.height / TILE)
        for x in range(cols):
            for y in range(rows):
                box = (x * TILE, y * TILE, min((x + 1) * TILE, level.width), min((y + 1) * TILE, level.height))
                tile = Image.new('RGBA', (TILE, TILE), (0, 0, 0, 0))
                tile.paste(level.crop(box), (0, 0))
                path = out / str(z) / str(x) / f'{y}.webp'
                path.parent.mkdir(parents=True, exist_ok=True)
                tile.save(path, 'WEBP', quality=args.quality, method=6)
                total += 1
        print(f'zoom {z}: {cols}x{rows} tiles')

    meta = {'width': width, 'height': height, 'tileSize': TILE, 'maxNativeZoom': args.max_zoom, 'tiles': total}
    print('Confira estes valores em src/data/maps/leonida.json:')
    print(json.dumps(meta))


if __name__ == '__main__':
    main()
