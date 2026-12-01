# Terminal ASCII — tema nativo `.mtz` para Xiaomi HyperOS / MIUI

Tema AMOLED (1080x2400) com estética de terminal. Todo o build roda **offline e
de graça** no Linux: bash, Python 3 + Pillow, zip e um renderizador SVG livre.

| Módulo | O que faz |
|---|---|
| `icons` | 12 ícones SVG quadrados e monocromáticos (#FFFFFF/#A0A0A0 sobre #0A0A0A, borda reta de 1dp) + aliases de pacote; camadas `icon_background/mask/border/pattern` + `transform_config.xml` que enquadram apps sem ícone próprio |
| `com.android.systemui` | `theme_values.xml` com barra de status, notificações, painel de controle e QS em preto/#00FF88/#FF2A1A/#8EFED4, cantos retos; PNGs de sinal/Wi-Fi em blocos |
| `framework-res` | `theme_values.xml` com fundos AMOLED, textos, acentos e diálogos |
| `lockscreen` | `advance/manifest.xml` (MAML): matriz ASCII 44x38 multicolor animada, relógio, data, bateria em barra `[███░░]`, contadores e cursor piscando |
| raiz | `description.xml`, `wallpaper/default_wallpaper.jpg`, `wallpaper/default_lock_wallpaper.jpg`, `preview/*.jpg`, `fonts/` (opcional) |

## Build

```bash
# dependências (uma vez)
sudo apt install python3 python3-pil zip librsvg2-bin   # ou: pip install pillow cairosvg

./build_mtz.sh                         # gera dist/tema_terminal_ascii.mtz
./build_mtz.sh --extra-icons ./meus_pngs   # + ícones de terceiros 100% monocromáticos
./build_mtz.sh --with-mono-font        # + fonte mono livre como fonte do sistema
./build_mtz.sh --clean
```

O script monta a árvore em `build/`, gera PNGs/wallpapers/previews, compacta cada
submódulo com `zip -r -0` **sem extensão**, empacota o `.mtz` com
`description.xml` na raiz, lista o conteúdo e imprime os comandos `adb`.

## Instalar

```bash
adb push dist/tema_terminal_ascii.mtz /sdcard/Download/
adb push dist/tema_terminal_ascii.mtz /sdcard/MIUI/theme/
```
Depois: app **Temas → Perfil → Importar**. Também é possível chamar o Theme
Manager direto (atividade interna, pode ser bloqueada em algumas builds):
`adb shell am start -n com.android.thememanager/.ApplyThemeForScreenshot --es theme_file_path /sdcard/Download/tema_terminal_ascii.mtz --es api_called_from com.android.thememanager`

## Estrutura

```
src/
  description.xml
  icons/transform_config.xml
  icons/svg/<pacote>.svg            (12 ícones)
  lockscreen/advance/manifest.xml
  com.android.systemui/theme_values.xml
  framework-res/theme_values.xml
tools/
  render_icons.py                  SVG -> PNG (xxhdpi 192, xxxhdpi 256, plano 192) + molduras + monocromatizador
  gen_statusbar_icons.py           sinal/Wi-Fi em blocos
  gen_lockscreen_assets.py         textura CRT (scanlines.png)
  gen_lockscreen_manifest.py       regenera o manifest.xml (paleta, grade, charset)
  gen_wallpaper.py                 wallpapers + previews
build_mtz.sh
```

## Limitações conhecidas (leia antes de testar)

- **Monocromia de apps de terceiros:** o motor de ícones do MIUI/HyperOS não
  dessatura ícones sozinho. As camadas de moldura forçam o formato quadrado e
  escurecem as cores (`icon_pattern.png`), mas o cinza puro só sai com PNGs
  próprios: coloque `<pacote>.png` em uma pasta e use `--extra-icons`.
- **Nomes de recursos:** `theme_values.xml` só sobrescreve recursos que existem
  na build. Nomes que não existirem são ignorados sem erro; por isso a lista
  cobre variações de MIUI 12–14 e HyperOS. Alguns itens do HyperOS usam
  vetores internos e não aceitam PNG (os ícones de sinal/Wi-Fi podem ser ignorados).
- **Fonte:** em várias builds do HyperOS a fonte do tema é ignorada (a troca de
  fonte é feita por um pacote separado). Por isso `--with-mono-font` é opcional;
  sem ele a lockscreen pede `fontFamily="monospace"` direto ao sistema.
- **Importação local:** algumas regiões/builds bloqueiam temas `.mtz` não
  assinados pela loja. Isso é política do dispositivo e não do pacote.
- **`transform_config.xml`:** o esquema `IconTransform/PointsMapping` segue o
  formato usado por temas da comunidade; o Xiaomi não publica documentação oficial.
