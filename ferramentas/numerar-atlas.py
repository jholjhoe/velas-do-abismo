#!/usr/bin/env python3
"""Acha as peças de um atlas transparente pelo canal alfa e gera uma folha de conferência numerada.

Uso: python3 ferramentas/numerar-atlas.py atlas.png conferencia.jpg
Imprime: número, x, y, largura, altura de cada peça (ordem de leitura: linhas de cima para baixo).
Os números servem para preencher a tabela de nomes em ferramentas/recortar-pecas.py.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

def pecas(a, lim=40, fecho=4, min_px=400):
    al = a[:, :, 3]
    lab, n = ndimage.label(ndimage.binary_closing(al > lim, iterations=fecho))
    out = []
    for i, s in enumerate(ndimage.find_objects(lab)):
        if s is None or (lab[s] == i + 1).sum() < min_px: continue
        out.append((s[1].start, s[0].start, s[1].stop - s[1].start, s[0].stop - s[0].start, i + 1))
    # ordem de leitura: agrupa por linha (centro vertical) e ordena por x
    out.sort(key=lambda p: p[1] + p[3] / 2)
    linhas, atual = [], []
    for p in out:
        if atual and p[1] > max(q[1] + q[3] * .6 for q in atual): linhas.append(atual); atual = []
        atual.append(p)
    if atual: linhas.append(atual)
    return [p for l in linhas for p in sorted(l)], lab

if __name__ == '__main__':
    im = Image.open(sys.argv[1]).convert('RGBA'); a = np.array(im)
    ps, _ = pecas(a)
    fundo = Image.new('RGBA', im.size, (60, 60, 70, 255)); fundo.alpha_composite(im)
    d = ImageDraw.Draw(fundo)
    for n, (x, y, w, h, _) in enumerate(ps):
        d.rectangle([x, y, x + w, y + h], outline=(255, 0, 0), width=3)
        d.text((x + 6, y + 4), str(n), fill=(255, 255, 0), font_size=44, stroke_width=3, stroke_fill=(0, 0, 0))
        print(n, x, y, w, h)
    fundo.convert('RGB').resize((im.width // 2, im.height // 2)).save(sys.argv[2], quality=85)
