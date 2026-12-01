#!/usr/bin/env python3
"""Gera src/lockscreen/advance/manifest.xml (matriz ASCII MAML).

Uso: python3 tools/gen_lockscreen_manifest.py [saida.xml]
O manifest.xml ja vem gerado no repositorio; rode isto so para regenerar
apos mudar paleta, tamanho da grade ou conjunto de caracteres.
"""
import os
import random
import sys
random.seed(1337)
CH = "0123456789ABCDEF#$%*+=-:;/|[]{}()!?@^~._" + "░▒▓█▀▄■□"
L = 480
s = "".join(random.choice(CH) for _ in range(L))
COLS, ROWS, ROWH, SIZE = 38, 44, 55, 46
PAL = [(0xFF,0x2A,0x1A),(0x8E,0xFE,0xD4),(0x40,0x50,0x8C),(0xFF,0xE8,0xF0),(0x74,0x46,0x8F),(0x00,0xFF,0x88)]
o = []
w = o.append
w('<?xml version="1.0" encoding="utf-8"?>')
w('<!--')
w('  Terminal ASCII :: lockscreen MAML (MIUI 12+ / HyperOS)')
w('  - Matriz ASCII: 44 linhas x 38 colunas. Cada linha e UM unico elemento Text')
w('    que exibe uma janela deslizante de uma string pseudoaleatoria fixa,')
w('    entao o custo por quadro e de 44 textos (leve, sem bitmaps grandes).')
w('  - Cores: 6 "slots" de paleta recalculados a cada ~0.9s e atribuidos por')
w('    linha (linha r usa o slot r%6), gerando ondas multicoloridas suaves.')
w('  - frameRate 24 + clock de passo 120ms: animacao fluida sem custo alto.')
w('-->')
w('<Lockscreen version="2" frameRate="24" screenWidth="1080" displayDesktop="false">')
w('')
w('    <!-- ===== Relogios de animacao ===== -->')
w('    <Var name="tick" expression="int(#time_sys / 120)"/>')
w('    <Var name="slow" expression="int(#time_sys / 900)"/>')
w('    <Var name="blink" expression="int(#time_sys / 500) % 2"/>')
w('    <Var name="scan_y" expression="(#time_sys / 4) % 2600 - 100"/>')
w('')
w('    <!-- ===== Fonte de caracteres da matriz (%d chars, sem aspas/escapes) ===== -->' % L)
w('    <Var name="ascii" type="string" const="true" expression="\'%s\'"/>' % s)
w('    <Var name="batbars" type="string" const="true" expression="\'██████████░░░░░░░░░░\'"/>')
w('    <Var name="batbar" type="string" expression="substr(@batbars, 10 - int(#battery_level / 10), 10)"/>')
w('')
w('    <!-- ===== Paleta: 6 slots rotativos (R,G,B) ===== -->')
def nested(k, ch):
    expr = str(PAL[5][ch])
    for i in range(4, -1, -1):
        expr = "ifelse(eq((#slow + %d) %% 6, %d), %d, %s)" % (k, i, PAL[i][ch], expr)
    return expr
for k in range(6):
    for ci, cn in enumerate("RGB"):
        w('    <Var name="s%s%d" expression="%s"/>' % (cn, k, nested(k, ci)))
w('')
w('    <!-- ===== Fundo AMOLED ===== -->')
w('    <Rectangle x="0" y="0" w="1080" h="#screen_height" fillColor="#FF000000"/>')
w('')
w('    <!-- ===== Matriz ASCII multicolor ===== -->')
w('    <Group name="matrix" x="12" y="0">')
for r in range(ROWS):
    k = r % 6
    speed = 1 + (r * 7) % 5
    off = (r * 53) % (L - COLS)
    alpha = "int(120 + 70 * sin(#time_sys / %d + %d))" % (600 + (r % 7) * 90, r)
    w('        <Text x="0" y="%d" size="%d" fontFamily="monospace" textExp="substr(@ascii, (#tick * %d + %d) %% %d, %d)" color="argb(%s, #sR%d, #sG%d, #sB%d)"/>'
      % (r * ROWH, SIZE, speed, off, L - COLS, COLS, alpha, k, k, k))
w('    </Group>')
w('')
w('    <!-- Feixe de varredura (scanline) descendo pela tela -->')
w('    <Rectangle x="0" y="#scan_y" w="1080" h="6" fillColor="#5500FF88"/>')
w('    <Rectangle x="0" y="#scan_y - 40" w="1080" h="40" fillColor="#1100FF88"/>')
w('    <!-- Textura CRT gerada localmente (tools/gen_lockscreen_assets.py) -->')
w('    <Image x="0" y="0" src="scanlines.png"/>')
w('')
w('    <!-- ===== Painel do terminal (relogio/data/bateria) ===== -->')
w('    <Rectangle x="60" y="560" w="960" h="760" fillColor="#E6000000" strokeColor="#FF333333" weight="2"/>')
w('    <Rectangle x="60" y="560" w="960" h="56" fillColor="#FF0A0A0A"/>')
w('    <Rectangle x="84" y="580" w="16" h="16" fillColor="#FFFF2A1A"/>')
w('    <Rectangle x="112" y="580" w="16" h="16" fillColor="#FFFFE8F0"/>')
w('    <Rectangle x="140" y="580" w="16" h="16" fillColor="#FF00FF88"/>')
w('    <Text x="540" y="574" align="center" size="30" fontFamily="monospace" color="#FFA0A0A0" text="tty1 :: hyperos"/>')
w('')
w('    <Text x="96" y="650" size="36" fontFamily="monospace" color="#FF8EFED4" text="root@hyperos:~$ date +%H:%M"/>')
w('    <DateTime x="540" y="700" align="center" size="230" bold="true" fontFamily="monospace" color="#FFFFFFFF" format="HH:mm"/>')
w('    <DateTime x="540" y="960" align="center" size="44" fontFamily="monospace" color="#FFA0A0A0" format="EEE yyyy-MM-dd"/>')
w('')
w('    <Text x="96" y="1050" size="36" fontFamily="monospace" color="#FF8EFED4" text="root@hyperos:~$ acpi -b"/>')
w('    <Text x="96" y="1104" size="40" fontFamily="monospace" format="[%s] %d%%" paras="@batbar, #battery_level"')
w('          color="argb(255, ifelse(lt(#battery_level, 20), 255, 0), ifelse(lt(#battery_level, 20), 42, 255), ifelse(lt(#battery_level, 20), 26, 136))"/>')
w('    <Text x="984" y="1104" align="right" size="40" fontFamily="monospace" color="#FF00FF88" text="[CHG]" visibility="eq(#battery_state, 1)"/>')
w('    <Text x="984" y="1104" align="right" size="40" fontFamily="monospace" color="#FFFF2A1A" text="[LOW]" visibility="eq(#battery_state, 2)"/>')
w('    <Text x="984" y="1104" align="right" size="40" fontFamily="monospace" color="#FF8EFED4" text="[FULL]" visibility="eq(#battery_state, 3)"/>')
w('')
w('    <Text x="96" y="1184" size="34" fontFamily="monospace" color="#FFA0A0A0" format="sms:%d  calls:%d" paras="#sms_unread_count, #call_missed_count"/>')
w('    <Text x="96" y="1240" size="36" fontFamily="monospace" color="#FF00FF88" text="root@hyperos:~$"/>')
w('    <Rectangle x="430" y="1244" w="22" h="40" fillColor="#FF00FF88" alpha="ifelse(eq(#blink, 0), 255, 0)"/>')
w('')
w('    <!-- ===== Dica de desbloqueio ===== -->')
w('    <Text x="540" y="2160" align="center" size="36" fontFamily="monospace" color="#FFFFFFFF" text="&gt; swipe up to login"/>')
w('    <Text x="540" y="2214" align="center" size="36" fontFamily="monospace" color="#FF8EFED4" text="_" alpha="ifelse(eq(#blink, 0), 255, 0)"/>')
w('')
w('    <!-- ===== Desbloqueio por arraste para cima ===== -->')
w('    <Unlocker name="unlocker" alwaysShow="true" bounceInitSpeed="2000" bounceAcceleration="3000">')
w('        <StartPoint x="0" y="1400" w="1080" h="1000"/>')
w('        <EndPoint x="0" y="-2400" w="1080" h="2400">')
w('            <Path x="0" y="1400" tolerance="2000">')
w('                <Position x="0" y="0"/>')
w('                <Position x="0" y="-1800"/>')
w('            </Path>')
w('        </EndPoint>')
w('    </Unlocker>')
w('</Lockscreen>')
DEFAULT_OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "lockscreen", "advance", "manifest.xml")
out = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_OUT
with open(out, "w", encoding="utf-8") as fh:
    fh.write("\n".join(o) + "\n")
print("manifest gerado:", os.path.normpath(out))
