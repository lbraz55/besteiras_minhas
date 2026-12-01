#!/usr/bin/env bash
# =============================================================================
#  build_mtz.sh :: Tema "Terminal ASCII" para Xiaomi HyperOS / MIUI
#  100% offline e gratuito: bash + Python 3 (Pillow) + zip
#  (+ um renderizador SVG livre: cairosvg | rsvg-convert | inkscape | ImageMagick)
#
#  Uso:
#     ./build_mtz.sh                       # build padrao
#     ./build_mtz.sh --extra-icons DIR     # + PNGs <pacote>.png de terceiros
#                                          #   convertidos para monocromatico
#     ./build_mtz.sh --with-mono-font      # + fonte monoespacada do sistema
#                                          #   em fonts/ (modulo de fonte MIUI)
#     ./build_mtz.sh --clean               # apaga build/ e dist/
#
#  Saida: dist/tema_terminal_ascii.mtz
# =============================================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$ROOT/src"
TOOLS="$ROOT/tools"
BUILD="$ROOT/build"
STAGE="$BUILD/mtz"          # raiz do .mtz (vira a raiz do arquivo final)
MODS="$BUILD/modules"       # arvores dos submodulos antes de virarem zip
DIST="$ROOT/dist"
MTZ_NAME="tema_terminal_ascii.mtz"
MTZ="$DIST/$MTZ_NAME"

EXTRA_ICONS=""
WITH_FONT=0

log()  { printf '\033[1;32m[build]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[aviso]\033[0m %s\n' "$*" >&2; }
die()  { printf '\033[1;31m[erro]\033[0m %s\n' "$*" >&2; exit 1; }

while [[ $# -gt 0 ]]; do
  case "$1" in
    --extra-icons)   EXTRA_ICONS="${2:?caminho ausente}"; shift 2 ;;
    --with-mono-font) WITH_FONT=1; shift ;;
    --clean)         rm -rf "$BUILD" "$DIST"; log "build/ e dist/ removidos"; exit 0 ;;
    -h|--help)       sed -n '2,17p' "$0"; exit 0 ;;
    *)               die "opcao desconhecida: $1 (use --help)" ;;
  esac
done

# ----------------------------------------------------------------- 0. checagem
command -v python3 >/dev/null || die "python3 nao encontrado"
command -v zip     >/dev/null || die "zip nao encontrado (sudo apt install zip)"
python3 -c 'import PIL' 2>/dev/null || die "Pillow ausente (pip install pillow  |  sudo apt install python3-pil)"
if ! python3 -c 'import cairosvg' 2>/dev/null \
   && ! command -v rsvg-convert >/dev/null \
   && ! command -v inkscape >/dev/null; then
  if command -v convert >/dev/null || command -v magick >/dev/null; then
    warn "usando ImageMagick para SVG; se falhar: pip install cairosvg ou sudo apt install librsvg2-bin"
  else
    die "nenhum renderizador SVG (pip install cairosvg  |  sudo apt install librsvg2-bin)"
  fi
fi
for f in description.xml icons/transform_config.xml lockscreen/advance/manifest.xml \
         com.android.systemui/theme_values.xml framework-res/theme_values.xml; do
  [[ -f "$SRC/$f" ]] || die "arquivo de origem ausente: src/$f"
done

# ------------------------------------------------------- 1. arvore de pastas
log "1/5 montando arvore de pastas em $BUILD"
rm -rf "$BUILD"
mkdir -p "$STAGE" "$DIST" \
         "$MODS/icons" \
         "$MODS/lockscreen/advance" \
         "$MODS/com.android.systemui" \
         "$MODS/framework-res"

cp "$SRC/description.xml"                        "$STAGE/description.xml"
cp "$SRC/lockscreen/advance/manifest.xml"        "$MODS/lockscreen/advance/manifest.xml"
cp "$SRC/com.android.systemui/theme_values.xml"  "$MODS/com.android.systemui/theme_values.xml"
cp "$SRC/framework-res/theme_values.xml"         "$MODS/framework-res/theme_values.xml"

# ------------------------------------------- 2. geracao de PNGs e wallpapers
log "2/5 gerando icones, assets e wallpapers"
ICON_ARGS=(--out-dir "$MODS/icons")
if [[ -n "$EXTRA_ICONS" ]]; then
  [[ -d "$EXTRA_ICONS" ]] || die "--extra-icons: pasta nao existe: $EXTRA_ICONS"
  ICON_ARGS+=(--extra-dir "$EXTRA_ICONS")
fi
python3 "$TOOLS/render_icons.py"          "${ICON_ARGS[@]}"
python3 "$TOOLS/gen_statusbar_icons.py"   --out-dir "$MODS/com.android.systemui"
python3 "$TOOLS/gen_lockscreen_assets.py" --out-dir "$MODS/lockscreen/advance"
python3 "$TOOLS/gen_wallpaper.py"         --out-dir "$STAGE" --icons-dir "$MODS/icons"

if [[ "$WITH_FONT" -eq 1 ]]; then
  FONT=""
  for cand in \
      /usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Regular.ttf \
      /usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf \
      /usr/share/fonts/TTF/DejaVuSansMono.ttf \
      /usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf; do
    [[ -f "$cand" ]] && { FONT="$cand"; break; }
  done
  if [[ -n "$FONT" ]]; then
    mkdir -p "$STAGE/fonts"
    cp "$FONT" "$STAGE/fonts/Roboto-Regular.ttf"
    log "fonte monoespacada incluida: $(basename "$FONT") -> fonts/Roboto-Regular.ttf"
  else
    warn "--with-mono-font: nenhuma fonte mono livre encontrada (sudo apt install fonts-dejavu-core)"
  fi
fi

# ------------------------------- 3. submodulos -> ZIP sem extensao, sem compressao
log "3/5 compactando submodulos (zip -r -0, sem extensao)"
for mod in icons lockscreen com.android.systemui framework-res; do
  (
    cd "$MODS/$mod"
    rm -f "$STAGE/$mod"
    # -X: sem atributos extras; -D: sem entradas de diretorio; -0: store
    zip -r -0 -X -D -q "$STAGE/$mod" .
  )
  # zip adiciona ".zip" quando o nome nao tem extensao -> renomeia
  [[ -f "$STAGE/$mod.zip" ]] && mv "$STAGE/$mod.zip" "$STAGE/$mod"
  [[ -f "$STAGE/$mod" ]] || die "falha ao gerar submodulo $mod"
  printf '        %-22s %8s bytes\n' "$mod" "$(stat -c %s "$STAGE/$mod")"
done

# ------------------------------------------------------------ 4. pacote .mtz
log "4/5 empacotando $MTZ_NAME (description.xml na raiz)"
rm -f "$MTZ"
(
  cd "$STAGE"
  # description.xml primeiro; tudo relativo a raiz -> sem pasta pai extra
  zip -X -D -q "$MTZ" description.xml
  zip -r -X -D -q "$MTZ" . -x description.xml
)
unzip -l "$MTZ" | awk '{print $4}' | grep -qx 'description.xml' \
  || die "description.xml nao esta na raiz do .mtz"
for mod in icons lockscreen com.android.systemui framework-res; do
  unzip -tq "$STAGE/$mod" >/dev/null || die "submodulo $mod corrompido"
done

# ------------------------------------------------------------ 5. conferencia
log "5/5 conteudo do $MTZ_NAME"
unzip -l "$MTZ"
echo
log "conteudo dos submodulos (resumo)"
for mod in icons lockscreen com.android.systemui framework-res; do
  n=$(unzip -Z1 "$STAGE/$mod" | wc -l)
  printf '  %-22s %4d arquivos | ex.: %s\n' "$mod" "$n" \
    "$(unzip -Z1 "$STAGE/$mod" | grep -E 'manifest|transform|theme_values' | head -1)"
done
echo
log "pacote pronto: $MTZ ($(stat -c %s "$MTZ") bytes)"
cat <<EOF

  Enviar ao dispositivo (depuracao USB ativa):
    adb push "$MTZ" /sdcard/Download/$MTZ_NAME
    adb push "$MTZ" /sdcard/MIUI/theme/$MTZ_NAME

  Aplicar (MIUI 12-14 / HyperOS com importacao local permitida):
    App Temas > Perfil > Importar/Temas locais > $MTZ_NAME
  ou, direto pelo Theme Manager (atividade interna; pode ser bloqueada
  em algumas builds/regioes):
    adb shell am start -n com.android.thememanager/.ApplyThemeForScreenshot \\
      --es theme_file_path /sdcard/Download/$MTZ_NAME \\
      --es api_called_from com.android.thememanager

EOF
