#!/usr/bin/env python3
"""Gera js/mapas/vila-do-moinho.js: o mapa autoral da primeira ilha (80 x 48 blocos).

O resultado é um arquivo de configuração editável à mão: 48 linhas de terreno (uma letra por bloco)
e a lista de objetos (casas, árvores, cercas...) com a posição em blocos. Este script só monta a
primeira versão; depois dá para mexer direto no .js.

Legenda do terreno:  ~ água   . areia   , grama   : terra   = pedra (calçamento)
                     ^ penhasco (face de rocha, bloqueia)   F mata fechada (bloqueia, recebe árvores)
                     D doca   W muro das paliçadas   G portão   A arena do chefe   o pedra solta (bloqueia)
"""
import math, random, json, sys
W, H = 80, 48
PAL = [28, 46, 64]; GY = [22, 25, 23]           # paliçadas (iguais às outras ilhas) e linha do portão de cada uma
CAIS = (7.5, 24.5); ARENA = (72.5, 24.5)
rnd = random.Random(7)
g = [[',' for _ in range(W)] for _ in range(H)]
def setc(x, y, c):
    if 0 <= x < W and 0 <= y < H: g[y][x] = c
def get(x, y): return g[y][x] if 0 <= x < W and 0 <= y < H else '~'
def noise(x, y, s=0): return math.sin(x * 1.7 + s) * .5 + math.sin(y * .9 + x * .3 + s * 2) * .5

# ---- costa: oceano à esquerda, praia acompanhando, com uma enseada no sul ----
for y in range(H):
    costa = 4.2 + 1.6 * math.sin(y / 6.5) + 1.2 * math.sin(y / 2.7 + 1) * .5 + (2.5 if y > 36 else 0) * min(1, (y - 36) / 6)
    praia = costa + 3.6 + 1.2 * math.sin(y / 4 + 2) + (2 if 28 < y < 44 else 0)
    for x in range(W):
        if x < costa: g[y][x] = '~'
        elif x < praia: g[y][x] = '.'
# ---- mata nas bordas (cima, baixo, direita) ----
for x in range(W):
    for y in range(H):
        topo = 2.2 + 1.3 * math.sin(x / 5) + .8 * math.sin(x / 2.3) + (1.0 if x > 20 else 0)
        base = H - 2.6 - 1.2 * math.sin(x / 4.4 + 1) - (1.5 if x > 18 else 0)
        if get(x, y) != '~' and (y < topo or y > base or x > W - 3 - math.sin(y / 3)): g[y][x] = 'F'
# ---- planalto do moinho: penhasco na beira sul (y=11), rampa em x=18..19 ----
for x in range(8, 21):
    for y in (11, 12):
        if get(x, y) != '~': g[y][x] = '^'
for x in (18, 19):
    for y in (11, 12): g[y][x] = ':'
for x in range(7, 10):
    for y in range(3, 12):
        if get(x, y) == '.': g[y][x] = 'o' if (x + y) % 3 == 0 else ','
# ---- caminhos ----
def trilha(pts, c=':', larg=1):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
        for j in range(n + 1):
            u = j / n; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u
            for a in range(-larg, larg + 1):
                for b in range(-larg, larg + 1):
                    if abs(a) + abs(b) <= larg + .5:
                        xx, yy = int(round(x)) + b, int(round(y)) + a
                        if get(xx, yy) not in '~DWG^F': setc(xx, yy, c)
trilha([(8, 24), (12, 24), (14, 23)], ':', 1)                          # cais -> vila
trilha([(14, 23), (17, 21), (21, 21), (24, 22), (28, 22)], '=', 1)       # rua de pedra -> portão 1
trilha([(16, 22), (17, 27), (15, 31), (12, 34)], '=', 1)                # rua de pedra para o sul
trilha([(18, 20), (18, 15), (18.5, 12), (18.5, 10), (16, 8)], ':', 1)  # subida do moinho
trilha([(28, 22), (32, 20), (37, 24), (42, 26), (46, 25)], ':', 1)
trilha([(46, 25), (50, 22), (55, 21), (60, 24), (64, 23)], ':', 1)
trilha([(64, 23), (67, 24), (72, 24.5)], ':', 1)
# trilhas secundárias de terra pelos campos
trilha([(24, 22), (25, 30), (23, 38), (24, 43)], ':', 0)
trilha([(37, 24), (36, 32), (39, 40)], ':', 0)
trilha([(37, 24), (35, 15), (38, 8)], ':', 0)
trilha([(55, 21), (54, 12)], ':', 0); trilha([(55, 21), (57, 33), (53, 40)], ':', 0)
# ---- arena do chefe ----
for y in range(H):
    for x in range(W):
        if math.hypot(x + .5 - ARENA[0], (y + .5 - ARENA[1]) * 1.2) < 5.5: g[y][x] = 'A'
# penhascos em volta do covil e nos campos (cristas que limitam o terreno)
def crista(x0, x1, y):
    for x in range(x0, x1):
        for yy in (y, y + 1):
            if get(x, yy) == ',': g[yy][x] = '^'
crista(67, 78, 14); crista(31, 40, 12); crista(49, 58, 36)
# ---- cais (doca) ----
for y in range(23, 26):
    for x in range(0, 7):
        if get(x, y) == '~' or x <= 4: g[y][x] = 'D'
for x in range(5, 8):
    for y in range(21, 28):
        if get(x, y) == '~': g[y][x] = '.'
# ---- paliçadas ----
for k, px in enumerate(PAL):
    for y in range(H):
        if get(px, y) == '~': continue
        g[y][px] = 'G' if abs(y - GY[k]) <= 1 else 'W'
        if abs(y - GY[k]) <= 1:
            for d in (-1, 1):
                if get(px + d, y) in 'F^o': setc(px + d, y, ':')
# pedras soltas pelos campos
for x, y in [(33, 30), (41, 18), (43, 36), (51, 28), (60, 30), (59, 16), (69, 31), (75, 30), (12, 41), (26, 34), (10, 13)]:
    if get(x, y) in ',.': g[y][x] = 'o'

# ---- objetos ----
O = []
def obj(s, x, y): O.append({'s': s, 'x': x, 'y': y})
obj('doca-grande', 0, 23)
obj('moinho', 10, 5)
obj('casa-telha', 12, 15); obj('casa-palha', 21, 16); obj('casa-palha-varanda', 9, 27)
obj('taverna', 18, 24); obj('casa-telha', 11, 31); obj('casa-palha-pequena', 21, 30)
obj('galpao', 39, 19); obj('telheiro', 57, 26)
obj('poco', 15, 18)
# hortas cercadas
for (fx, fy, cols, rows) in [(4 + 9, 36, 3, 2), (22, 34, 2, 2), (33, 33, 3, 2)]:
    for r in range(rows):
        for c in range(cols): obj(['plantacao-1', 'plantacao-2', 'plantacao-3', 'plantacao-4'][(r + c + fx) % 4], fx + c * 2, fy + r * 2)
    for c in range(cols): obj('cerca-1', fx + c * 2, fy - 1); obj('cerca-1', fx + c * 2, fy + rows * 2)
    for r in range(rows * 2 + 1): obj('cerca-poste', fx - 1, fy - 1 + r); obj('cerca-poste', fx + cols * 2, fy - 1 + r)
# cercas soltas
for x in range(24, 27, 2): obj('cerca-2', x, 13)
for x in range(41, 45, 2): obj('cerca-2', x, 30)
for x in range(60, 64, 2): obj('cerca-estacas', x, 18)
# decoração da vila
for s, x, y in [('barril-1', 16, 16), ('barril-2', 26, 18), ('caixas-pilha', 26, 26), ('barril-3', 13, 29), ('sacos-1', 8, 22),
                ('caixas-pilha', 7, 27), ('caixa', 9, 21), ('lampiao', 13, 22), ('lampiao', 20, 28), ('placa', 27, 20), ('varal-2', 9, 14),
                ('mesa-banco-1', 24, 28), ('carroca', 15, 8), ('lenha', 25, 15), ('corda', 6, 28), ('ancora', 6, 20), ('rede', 8, 30),
                ('carrinho', 42, 17), ('lenha', 43, 21), ('barril-1', 59, 25), ('sacos-graos', 61, 28), ('placa', 45, 23), ('placa', 63, 21)]:
    obj(s, x, y)
# barcos na água (enfeite)
obj('barco-1', 1, 28); obj('barco-vertical', 2, 33); obj('barco-2', 3, 41); obj('doca-rampa', 1, 37)

# vegetação: palmeiras na praia, árvores na mata e nos campos
ocup = set()
for o in O: ocup.add((o['x'], o['y']))
def livre(x, y, r=1):
    for a in range(-r, r + 1):
        for b in range(-r, r + 1):
            if get(x + b, y + a) in ':=DWGA^': return False
    return True
palmas = [(8, 15), (7, 9), (9, 18), (8, 33), (10, 39), (12, 44), (6, 12), (7, 31), (11, 43), (29, 41), (48, 30), (49, 12), (52, 14), (61, 39), (66, 32)]
for x, y in palmas:
    if get(x, y) in ',.' and livre(x, y, 0): obj(rnd.choice(['palmeira-1', 'palmeira-2', 'palmeira-1']), x, y)
obj('palmeira-dupla', 40, 41); obj('palmeira-dupla', 50, 18)
# mata: árvores espaçadas sobre as células F
pontos = []
for y in range(H):
    for x in range(W):
        if g[y][x] == 'F' and rnd.random() < .55:
            if all(math.hypot(x - a, (y - b) * 1.35) > 2.3 for a, b in pontos): pontos.append((x, y))
for x, y in pontos: obj(rnd.choice(['arvore-1', 'arvore-2', 'arvore-3']), x, y)
# bosques nos campos
for cx, cy, n in [(31, 9, 3), (43, 10, 4), (58, 10, 3), (33, 42, 3), (47, 41, 3), (62, 42, 3), (69, 9, 2), (68, 40, 3), (24, 8, 2)]:
    for k in range(n):
        x, y = cx + rnd.randint(-2, 2), cy + rnd.randint(-1, 1)
        if get(x, y) == ',' and livre(x, y, 1) and all(math.hypot(x - a, y - b) > 2 for a, b in pontos): pontos.append((x, y)); obj(rnd.choice(['arvore-1', 'arvore-2', 'arvore-3']), x, y)
# arbustos e capim (não bloqueiam o capim)
for k in range(120):
    x, y = rnd.randint(8, 77), rnd.randint(2, 45)
    if get(x, y) == ',' and livre(x, y, 1) and (x, y) not in ocup:
        s = rnd.choice(['capim-1', 'capim-2', 'capim-3', 'capim-4', 'capim-5', 'capim-6', 'capim-7', 'flor-1', 'capim-2', 'arbusto-1', 'arbusto-2', 'arbusto-flor-1', 'arbusto-flor-2'])
        obj(s, x, y); ocup.add((x, y))

# áreas de combate (onde os inimigos nascem), por área 1, 2 e 3: retângulos x0, y0, x1, y1
COMBATE = [[[20, 33, 27, 44], [21, 3, 27, 12], [13, 39, 19, 45]], [[30, 15, 45, 32], [30, 34, 45, 43], [40, 4, 45, 12]], [[48, 4, 63, 20], [48, 23, 63, 34], [48, 38, 63, 44]]]

linhas = [''.join(r) for r in g]
if '--ver' in sys.argv: print('\n'.join(linhas)); sys.exit()
out = ['// =====================================================================',
       '// VILA DO MOINHO — mapa autoral da primeira ilha (gerado por ferramentas/montar-vila.py, editável à mão)',
       '// Terreno: uma letra por bloco (80 x 48).  ~ água  . areia  , grama  : terra  = pedra (calçamento)',
       '//   ^ penhasco  F mata fechada  D doca  W muro  G portão  A arena  o pedra solta',
       '// Objetos: {s: nome em MAPA_SPRITES (js/mapa-autoral.js), x, y: bloco do canto superior esquerdo da base}',
       '// combate: retângulos [x0, y0, x1, y1] onde nascem os inimigos das áreas 1, 2 e 3.',
       '// =====================================================================',
       'MAPAS_AUTORAIS[0] = {',
       "  nome: 'Vila do Moinho', pasta: 'img/mapas/vila-do-moinho/',",
       '  gy: ' + json.dumps(GY) + ',',
       '  combate: ' + json.dumps(COMBATE) + ',',
       '  terreno: [',
       *["    '" + l + "'," for l in linhas],
       '  ],',
       '  objetos: [',
       *['    ' + ', '.join('{s:%s, x:%d, y:%d}' % (json.dumps(o['s']).replace('"', "'"), o['x'], o['y']) for o in O[i:i + 4]) + ',' for i in range(0, len(O), 4)],
       '  ]',
       '};', '']
open(sys.argv[1], 'w').write('\n'.join(out))
print(len(O), 'objetos')
