# Origem do mapa

- **Arquivo:** `Leonida_Map_Poster_Printable.jpg` (5775 × 7900 px, CMYK, 300 dpi), dentro de
  `Leonida_Map_Poster_Printable.zip` (45 MB).
- **Publicado por:** Rockstar Games, em 19/11/2026, na página oficial de downloads de GTA VI:
  https://www.rockstargames.com/VI/downloads ("Leonida Map & Cover Art Poster").
- **Baixado em:** 05/12/2026.
- **Direitos:** © Rockstar Games / Take-Two Interactive. Usado conforme a
  [política da Rockstar para material de fãs](https://support.rockstargames.com/pt-BR/articles/7bNaeoMFTV0iUDGhStTXvz):
  uso não comercial e sem spoilers intencionais. A Take-Two pode pedir a remoção a qualquer momento.
  **Não use este app com anúncios, cobrança ou patrocínio.**

## Como os tiles foram gerados

```bash
pip install pillow
python3 scripts/generate_tiles.py Leonida_Map_Poster_Printable.jpg --max-zoom 5
```

Resultado: 970 tiles WebP de 256 × 256 px (zoom 0 a 5, ≈ 7,5 MB) em `public/maps/tiles/leonida/`.
O arquivo original (45 MB) **não** fica no repositório.

## Sistema de coordenadas

As atividades guardam `x` e `y` **normalizados** (0 a 1) em relação à imagem inteira do pôster,
com origem no canto superior esquerdo:

    pixel_x = x × 5775        pixel_y = y × 7900

No Leaflet (`CRS.Simple`, zoom nativo 5):

    lat = −pixel_y / 2⁵       lng = pixel_x / 2⁵

A grade impressa no pôster (colunas 1–9, linhas A–M) tem células de 600 px: as linhas verticais ficam em
x = 187 + 600·k e as horizontais em y = 47 + 600·k, recortadas pela moldura (x 198–5577, y 198–7701).
Esses valores foram medidos nos pixels da imagem e conferidos com três pontos de controle
(`src/data/maps/leonida.json`), que são testados automaticamente.

## Locais lidos no mapa

Os 131 locais do catálogo com ID `local-*` (cidades, bairros, ilhas, baías, parques e pontos de interesse) foram lidos
no pôster: nome conforme impresso e posição no centro do rótulo (por isso `accuracy: "aproximada"`). As posições
foram conferidas com OCR (Tesseract) e com sobreposição visual no pôster. O condado de cada local foi estimado pela
posição em relação aos rótulos de condado do pôster.
