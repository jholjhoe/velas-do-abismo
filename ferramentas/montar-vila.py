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
trilha([(24, 22), (26, 28), (27, 34), (26, 35)], ':', 0)
trilha([(37, 24), (36, 30), (40, 31), (41, 38), (39, 41)], ':', 0)
trilha([(37, 24), (35, 15), (38, 8)], ':', 0)
trilha([(55, 21), (54, 12), (54, 5)], ':', 0); trilha([(55, 21), (57, 33), (53, 40)], ':', 0)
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
obj('casa-telha', 10, 15); obj('casa-palha', 20, 16); obj('casa-palha-varanda', 9, 27)
obj('taverna', 18, 25); obj('casa-telha', 10, 35); obj('casa-palha-pequena', 22, 31)
obj('galpao', 39, 19); obj('telheiro', 57, 26)
obj('poco', 15, 19)
# hortas cercadas (fora das trilhas)
HORTAS = [(18, 37, 3, 2), (33, 33, 3, 2)]
for (fx, fy, cols, rows) in HORTAS:
    for r in range(rows):
        for c in range(cols): obj(['plantacao-1', 'plantacao-2', 'plantacao-3', 'plantacao-4'][(r + c + fx) % 4], fx + c * 2, fy + r * 2)
    for c in range(cols): obj('cerca-1', fx + c * 2, fy - 1); obj('cerca-1', fx + c * 2, fy + rows * 2)
    for r in range(rows * 2 + 1): obj('cerca-poste', fx - 1, fy - 1 + r); obj('cerca-poste', fx + cols * 2, fy - 1 + r)
# cercas soltas
for x in range(24, 27, 2): obj('cerca-2', x, 13)
for x in range(41, 45, 2): obj('cerca-2', x, 30)
for x in range(60, 64, 2): obj('cerca-estacas', x, 18)
# decoração da vila
for s, x, y in [('barril-1', 16, 16), ('barril-2', 26, 18), ('caixas-pilha', 26, 26), ('barril-3', 15, 30), ('sacos-1', 8, 22),
                ('caixas-pilha', 7, 27), ('caixa', 9, 21), ('lampiao', 13, 22), ('lampiao', 17, 29), ('placa', 27, 20), ('varal-2', 21, 13),
                ('carroca', 20, 6), ('lenha', 26, 15), ('corda', 6, 28), ('ancora', 6, 20), ('rede', 8, 30),
                ('carrinho', 42, 17), ('lenha', 43, 21), ('barril-1', 59, 25), ('sacos-graos', 61, 28), ('placa', 45, 23), ('placa', 63, 21)]:
    obj(s, x, y)
# barcos na água (enfeite)
obj('barco-1', 1, 28); obj('barco-vertical', 2, 33); obj('barco-2', 3, 41); obj('doca-rampa', 1, 37)

# ---- vegetação, pedras e limites naturais ----
COMBATE = [[[20, 33, 27, 44], [21, 3, 27, 12], [13, 39, 19, 45]], [[30, 15, 45, 32], [30, 34, 45, 43], [40, 4, 45, 12]], [[48, 4, 63, 20], [48, 23, 63, 34], [48, 38, 63, 44]]]
PE = {'moinho': (7, 4), 'casa-telha': (6, 3), 'casa-palha': (6, 3), 'casa-palha-varanda': (6, 3), 'casa-palha-pequena': (4, 2), 'taverna': (7, 3),
      'galpao': (4, 2), 'telheiro': (4, 2), 'poco': (2, 1), 'doca-grande': (7, 3), 'palmeira-dupla': (2, 1), 'varal-2': (3, 1), 'caixas-pilha': (2, 1),
      'mesa-banco-1': (2, 1), 'carroca': (2, 1), 'carrinho': (2, 1), 'lenha': (2, 1), 'cerca-1': (2, 1), 'cerca-2': (2, 1), 'cerca-estacas': (2, 1),
      'arvore-grande': (2, 1), 'arvore-cipo': (2, 1), 'palmeira-dupla-2': (2, 1), 'arbusto-largo': (2, 1), 'rocha-grande': (2, 1), 'rochas-grupo': (2, 1),
      'rocha-chata': (2, 1), 'rocha-grama': (2, 1), 'rochas-areia': (2, 1), 'laje-musgo': (2, 1), 'tronco-musgo': (2, 1), 'tronco-oco': (2, 1), 'tora': (2, 1),
      'lenha-pilha': (2, 1), 'galho': (2, 1), 'raizes': (2, 1), 'madeira-praia': (2, 1), 'monte-terra': (2, 1), 'monte-terra-2': (2, 1), 'musgo-2': (2, 1)}
PASSA = {'capim-1', 'capim-2', 'capim-3', 'capim-4', 'capim-5', 'capim-6', 'capim-7', 'flor-1', 'corda', 'rede', 'samambaia-1', 'samambaia-2', 'folhagem', 'capim-alto', 'capim-seco', 'capim-8'}
PLANO = {'margaridas', 'flores-laranja', 'margarida-2', 'margarida-3', 'flor-amarela', 'flor-vermelha', 'trevos-1', 'trevos-2', 'tufo-1', 'tufo-2', 'tufo-3',
         'musgo-1', 'musgo-2', 'suculenta', 'trepadeira', 'seixos', 'pedrinhas', 'pisantes', 'monte-terra', 'monte-terra-2', 'galho', 'raizes', 'madeira-praia',
         'estacas-agua', 'pedras-submersas', 'algas', 'plantacao-1', 'plantacao-2', 'plantacao-3', 'plantacao-4', 'doca-rampa', 'barco-1', 'barco-2', 'barco-vertical'}
bloq = set()        # blocos ocupados por bases que bloqueiam
plano_oc = set()    # blocos já com enfeite plano (evita amontoar)
def ocupar(o):
    w, h = PE.get(o['s'], (1, 1))
    if o['s'] in PLANO or o['s'] in PASSA: return
    for yy in range(o['y'], o['y'] + h):
        for xx in range(o['x'], o['x'] + w): bloq.add((xx, yy))
for o in O: ocupar(o)
def em_combate(x, y): return any(x0 <= x <= x1 and y0 <= y <= y1 for z in COMBATE for (x0, y0, x1, y1) in z)
def perto_de(x, y, r, conj):
    return any(get(x + b, y + a) in conj for a in range(-r, r + 1) for b in range(-r, r + 1))
def cabe(x, y, w, h, chao=',', margem=1, combate_ok=False):
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            if get(xx, yy) not in chao or (xx, yy) in bloq or (not combate_ok and em_combate(xx, yy)): return False
    for yy in range(y - margem, y + h + margem):
        for xx in range(x - margem, x + w + margem):
            if get(xx, yy) in ':=DGA^W' or (xx, yy) in bloq: return False
    return True
def por(s, x, y, **extra):
    o = {'s': s, 'x': x, 'y': y, **extra}; O.append(o); ocupar(o); return o
def jit(): return {'ox': rnd.randint(-8, 8), 'oy': rnd.randint(-4, 4)}

# limites naturais: o muro reto das paliçadas vira uma sebe de rochas, arbustos e tocos (a colisão do muro continua a mesma)
LIMITE = ['rocha-limite', 'arbusto-3', 'rocha-musgo', 'arbusto-seco', 'rochas-limite', 'arbusto-4', 'rocha-media', 'arbusto-flor-branca', 'tronco-morto', 'arbusto-5']
for px in PAL:
    for y in range(H):
        if get(px, y) == 'W' and (not perto_de(px, y, 1, 'F') or rnd.random() < .5):
            O.append({'s': LIMITE[(y * 7 + px) % len(LIMITE)] if rnd.random() < .8 else rnd.choice(LIMITE), 'x': px, 'y': y, 'ox': rnd.randint(-12, 12), 'oy': rnd.randint(-6, 6)})
            # dos lados, plantas baixas que não bloqueiam quebram a linha reta
            for d in (-1, 1):
                if get(px + d, y) == ',' and rnd.random() < .3: O.append({'s': rnd.choice(['samambaia-1', 'samambaia-2', 'capim-alto', 'folhagem', 'tufo-1', 'trevos-1']), 'x': px + d, 'y': y, 'ox': -d * rnd.randint(4, 14), 'oy': rnd.randint(-4, 4)})
# pedras soltas ('o') ganham rochas de verdade
for y in range(H):
    for x in range(W):
        if g[y][x] == 'o': O.append({'s': rnd.choice(['rocha-media', 'rocha-musgo', 'rocha-limite', 'rochas-limite']), 'x': x, 'y': y, **jit()})

# mata fechada: árvores variadas espaçadas, com sub-bosque
ARV_MATA = ['arvore-1', 'arvore-2', 'arvore-escura', 'arvore-escura', 'arvore-alta', 'arvore-grande', 'arvore-3', 'arvore-cipo', 'arvore-jovem']
pontos = []
for y in range(H):
    for x in range(W):
        perto_horta = any(fx - 2 <= x <= fx + c * 2 + 1 and fy - 1 <= y <= fy + r * 2 + 4 for fx, fy, c, r in HORTAS)  # copa não cobre a horta
        if g[y][x] == 'F' and rnd.random() < .6 and (x, y) not in bloq and not perto_horta:
            if all(math.hypot(x - a, (y - b) * 1.35) > 2.2 for a, b in pontos):
                s = rnd.choice(ARV_MATA); w = PE.get(s, (1, 1))[0]
                if w == 2 and (get(x + 1, y) != 'F' or (x + 1, y) in bloq): s = 'arvore-escura'
                pontos.append((x, y)); por(s, x, y, ox=rnd.randint(-6, 6))
for y in range(H):
    for x in range(W):
        if g[y][x] == 'F' and (x, y) not in bloq and rnd.random() < .35:
            por(rnd.choice(['samambaia-1', 'samambaia-2', 'arbusto-4', 'arbusto-5', 'arbusto-3', 'folhagem', 'capim-alto']), x, y, **jit())
# orla da mata: arbustos, samambaias, troncos e tocos (fora das áreas de caça e das trilhas)
for k in range(260):
    x, y = rnd.randint(8, 78), rnd.randint(1, 46)
    if get(x, y) != ',' or not perto_de(x, y, 1, 'F'): continue
    s = rnd.choice(['arbusto-3', 'arbusto-4', 'arbusto-5', 'arbusto-flor-rosa', 'arbusto-flor-branca', 'arbusto-seco', 'samambaia-1', 'samambaia-2', 'folhagem',
                    'capim-alto', 'tronco-musgo', 'toco', 'toco-machado', 'rocha-musgo', 'arbusto-largo', 'tronco-oco', 'rocha-grama'])
    w, h = PE.get(s, (1, 1))
    if s in PASSA or cabe(x, y, w, h, margem=1): por(s, x, y, **jit())

# praia: palmeiras variadas, madeira trazida pelo mar, seixos e rochas
PALMAS = ['palmeira-1', 'palmeira-2', 'palmeira-3', 'palmeira-4', 'palmeira-torta', 'palmeira-pequena', 'palmeira-baixa']
for x, y in [(8, 15), (7, 9), (9, 18), (8, 33), (10, 39), (12, 44), (6, 12), (7, 31), (11, 43), (6, 16), (7, 38), (9, 41), (8, 46), (10, 45)]:
    if get(x, y) in ',.' and cabe(x, y, 1, 1, chao=',.', margem=0): por(rnd.choice(PALMAS), x, y, ox=rnd.randint(-6, 6))
for x, y in [(29, 41), (48, 30), (49, 12), (52, 14), (61, 39), (66, 32)]:
    if cabe(x, y, 1, 1, margem=0, combate_ok=True): por(rnd.choice(PALMAS[:5]), x, y)
if cabe(40, 41, 2, 1, margem=0, combate_ok=True): por('palmeira-dupla-2', 40, 41)
if cabe(50, 18, 2, 1, margem=0, combate_ok=True): por('palmeira-dupla', 50, 18)
for k in range(40):
    x, y = rnd.randint(4, 14), rnd.randint(2, 46)
    if get(x, y) != '.' or (x, y) in plano_oc or (x, y) in bloq or perto_de(x, y, 0, 'D'): continue
    s = rnd.choice(['seixos', 'madeira-praia', 'pedrinhas', 'algas', 'seixos', 'musgo-1'])
    if s == 'algas' and not perto_de(x, y, 1, '~'): s = 'seixos'
    O.append({'s': s, 'x': x, 'y': y, **jit()}); plano_oc.add((x, y))
for x, y in [(7, 44), (9, 36)]:
    if cabe(x, y, 2, 1, chao='.', margem=0): por('rochas-areia', x, y)
# mar: estacas velhas perto do cais, pedras no raso e algas
O.append({'s': 'estacas-agua', 'x': 1, 'y': 19}); O.append({'s': 'algas', 'x': 3, 'y': 15}); O.append({'s': 'algas', 'x': 2, 'y': 31})

# vila: árvores de fruta nos quintais e canteiros de flores junto às casas
for s, x, y in [('arvore-laranja', 7, 20), ('arvore-limao', 26, 23), ('arvore-laranja', 16, 33), ('arvore-limao', 25, 9), ('arvore-jovem', 15, 13)]:
    if cabe(x, y, 1, 1, chao=',.', margem=0): por(s, x, y)
# bosques nos campos (fora das áreas de caça)
for cx, cy, n in [(31, 9, 3), (43, 10, 4), (58, 10, 3), (33, 42, 3), (47, 41, 3), (62, 42, 3), (69, 9, 2), (68, 40, 3), (24, 8, 2), (74, 34, 2), (70, 18, 2)]:
    for k in range(n * 3):
        x, y = cx + rnd.randint(-3, 3), cy + rnd.randint(-2, 2)
        s = rnd.choice(['arvore-1', 'arvore-2', 'arvore-3', 'arvore-jovem', 'arvore-escura', 'arvore-alta', 'arvore-grande'])
        w, h = PE.get(s, (1, 1))
        if cabe(x, y, w, h, margem=1) and all(math.hypot(x - a, y - b) > 2.2 for a, b in pontos):
            pontos.append((x, y)); por(s, x, y, ox=rnd.randint(-6, 6)); n -= 1
            # sub-bosque ao redor
            for d in range(2):
                bx, by = x + rnd.choice([-1, 1, 2]), y + rnd.choice([0, 1])
                b2 = rnd.choice(['arbusto-4', 'arbusto-5', 'samambaia-1', 'capim-alto', 'arbusto-flor-rosa'])
                if b2 in PASSA or cabe(bx, by, 1, 1, margem=0): por(b2, bx, by, **jit())
        if n <= 0: break
# pedras e troncos espalhados pelos campos, longe das trilhas e das áreas de caça
for k in range(70):
    x, y = rnd.randint(9, 77), rnd.randint(2, 45)
    s = rnd.choice(['rocha-media', 'rocha-musgo', 'rocha-grande', 'rochas-grupo', 'rocha-chata', 'tora', 'toco', 'arbusto-3', 'arbusto-flor-branca', 'arbusto-largo', 'lenha-pilha' if x < 30 else 'arbusto-5'])
    w, h = PE.get(s, (1, 1))
    if cabe(x, y, w, h, margem=1): por(s, x, y, **jit())
# chão vivo: flores, tufos, trevos, musgo e pedrinhas (planos, não bloqueiam; entram também nas áreas de caça, de leve)
CHAO_VIVO = ['tufo-1', 'tufo-2', 'tufo-3', 'trevos-1', 'trevos-2', 'margaridas', 'margarida-2', 'margarida-3', 'flor-amarela', 'flor-vermelha', 'flores-laranja',
             'musgo-1', 'pedrinhas', 'suculenta', 'tufo-1', 'tufo-2', 'galho', 'trepadeira']
for k in range(900):
    x, y = rnd.randint(7, 78), rnd.randint(1, 46)
    if get(x, y) != ',' or (x, y) in bloq or (x, y) in plano_oc: continue
    if em_combate(x, y) and rnd.random() < .6: continue
    # aglomerados: flores perto de flores, em vez de espalhar por igual
    viz = sum((x + b, y + a) in plano_oc for a in (-2, -1, 0, 1, 2) for b in (-2, -1, 0, 1, 2))
    if viz == 0 and rnd.random() < .45: continue
    O.append({'s': rnd.choice(CHAO_VIVO), 'x': x, 'y': y, **jit()}); plano_oc.add((x, y))
for k in range(130):
    x, y = rnd.randint(8, 78), rnd.randint(2, 45)
    if get(x, y) == ',' and (x, y) not in bloq and not perto_de(x, y, 0, ':=') and not em_combate(x, y):
        O.append({'s': rnd.choice(['capim-1', 'capim-2', 'capim-3', 'capim-5', 'capim-6', 'capim-7', 'capim-8', 'capim-seco', 'flor-1']), 'x': x, 'y': y, **jit()})
# pisantes e montinhos de terra junto às trilhas
for k in range(60):
    x, y = rnd.randint(8, 78), rnd.randint(2, 45)
    if get(x, y) == ',' and perto_de(x, y, 1, ':') and (x, y) not in bloq and (x, y) not in plano_oc:
        O.append({'s': rnd.choice(['pisantes', 'monte-terra-2', 'pedrinhas', 'seixos']), 'x': x, 'y': y, **jit()}); plano_oc.add((x, y))

# áreas de combate (onde os inimigos nascem), por área 1, 2 e 3: retângulos x0, y0, x1, y1
# ---- revisão: nada de enfeite no meio do caminho nem dentro das hortas ----
def na_horta(x, y): return any(fx - 1 <= x <= fx + c * 2 and fy - 1 <= y <= fy + r * 2 for fx, fy, c, r in HORTAS)
GRANDES = {'moinho', 'casa-telha', 'casa-palha', 'casa-palha-varanda', 'casa-palha-pequena', 'taverna', 'galpao', 'telheiro', 'doca-grande', 'doca-rampa', 'barco-1', 'barco-2', 'barco-vertical', 'estacas-agua', 'algas'}
HORTA_PECAS = {'plantacao-1', 'plantacao-2', 'plantacao-3', 'plantacao-4', 'cerca-1', 'cerca-poste'}
def cobre_trilha(o, w, h): return any(get(xx, yy) in ':=' for yy in range(o['y'], o['y'] + h) for xx in range(o['x'], o['x'] + w))
limpos = []
bloq.clear()
for o in O:
    if o['s'] in GRANDES or o['s'] in HORTA_PECAS: ocupar(o)
for o in O:
    s_ = o['s']; w, h = PE.get(s_, (1, 1))
    if s_ in GRANDES or s_ in HORTA_PECAS: limpos.append(o); continue
    leve = s_ in PLANO or s_ in PASSA
    if leve and (cobre_trilha(o, w, h) or na_horta(o['x'], o['y'])): continue      # enfeite de chão no caminho: some
    if not leve and get(o['x'], o['y']) not in 'FWo' and (cobre_trilha(o, w, h) or any((xx, yy) in bloq for yy in range(o['y'], o['y'] + h) for xx in range(o['x'], o['x'] + w))):
        # objeto sólido em cima da trilha ou de outra base: procura o lugar livre mais perto
        alvo = None
        for r in range(1, 4):
            for dy in range(-r, r + 1):
                for dx in range(-r, r + 1):
                    nx, ny = o['x'] + dx, o['y'] + dy
                    if alvo is None and all(get(xx, yy) in ',.' and (xx, yy) not in bloq for yy in range(ny, ny + h) for xx in range(nx, nx + w)) and not cobre_trilha({'x': nx, 'y': ny}, w, h): alvo = (nx, ny)
        if alvo is None: continue
        o = {**o, 'x': alvo[0], 'y': alvo[1]}
    if not leve: ocupar(o)
    limpos.append(o)
O = limpos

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
       *['    ' + ', '.join(('{s:%s, x:%d, y:%d' % (json.dumps(o['s']).replace('"', "'"), o['x'], o['y']) + (', ox:%d, oy:%d' % (o.get('ox', 0), o.get('oy', 0)) if o.get('ox') or o.get('oy') else '') + '}') for o in O[i:i + 4]) + ',' for i in range(0, len(O), 4)],
       '  ]',
       '};', '']
open(sys.argv[1], 'w').write('\n'.join(out))
print(len(O), 'objetos')
