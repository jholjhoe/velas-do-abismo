#!/usr/bin/env python3
"""Recorta os atlas de refinamento da vila (enviados depois do atlas original) em peças separadas.

Uso: python3 ferramentas/recortar-pecas.py img/mapas/vila-do-moinho

- Lê os atlas brutos de <pasta>/brutos/ (nunca os altera) e grava as peças processadas em <pasta>/<categoria>/.
- Os números de cada tabela são os da folha de conferência de ferramentas/numerar-atlas.py
  (mesma ordem de leitura). Uma lista junta várias partes soltas numa peça só (ex.: pedrinhas).
- Preserva o alfa original; só zera resíduos quase invisíveis e apara as bordas vazias.
- Sombras: do atlas de sombras sai só a sombra projetada no chão (a silhueta do objeto é removida).
  O script imprime, para cada sombra, a largura e o pé (base) da silhueta, usados para alinhar a sombra à peça.
"""
import sys, os, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

AQUI = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('numerar', os.path.join(AQUI, 'numerar-atlas.py'))
numerar = importlib.util.module_from_spec(spec); spec.loader.exec_module(numerar)

TABELAS = {
 'atlas-vegetacao.png': {
  0: 'vegetacao/palmeira-3', 1: 'vegetacao/palmeira-4', 2: 'vegetacao/palmeira-pequena', 3: 'vegetacao/palmeira-dupla-2',
  4: 'vegetacao/palmeira-torta', 5: 'vegetacao/palmeira-baixa',
  6: 'vegetacao/arvore-grande', 7: 'vegetacao/arvore-escura', 8: 'vegetacao/arvore-jovem', 9: 'vegetacao/arvore-laranja',
  10: 'vegetacao/arvore-limao', 11: 'vegetacao/arvore-alta', 12: 'vegetacao/arvore-cipo',
  13: 'vegetacao/arbusto-3', 14: 'vegetacao/arbusto-4', 15: 'vegetacao/arbusto-5', 16: 'vegetacao/arbusto-flor-branca',
  17: 'vegetacao/arbusto-flor-rosa', 18: 'vegetacao/arbusto-seco', 19: 'vegetacao/arbusto-largo', 20: 'vegetacao/samambaia-1',
  21: 'vegetacao/capim-alto', 22: 'vegetacao/capim-8', 23: 'vegetacao/margaridas', 24: 'vegetacao/flores-laranja',
  25: 'vegetacao/capim-seco', 26: 'vegetacao/samambaia-2', 27: 'vegetacao/folhagem', (29, 30): 'vegetacao/trevos-1',
  28: 'vegetacao/trevos-2', 32: 'vegetacao/margarida-2', 31: 'vegetacao/margarida-3', 34: 'vegetacao/flor-amarela',
  33: 'vegetacao/flor-vermelha', 35: 'vegetacao/tufo-1', 38: 'vegetacao/tufo-2', 36: 'vegetacao/tufo-3',
  37: 'vegetacao/musgo-1', 39: 'vegetacao/musgo-2', 40: 'vegetacao/suculenta', 41: 'vegetacao/trepadeira'},
 'atlas-terrenos.png': {
  0: 'terreno/t-grama-lisa', 1: 'terreno/t-grama-flores', 2: 'terreno/t-grama-pedrinhas', 3: 'terreno/t-grama-trevos',
  4: 'terreno/t-grama-terra', 5: 'terreno/t-grama-seca', 6: 'terreno/t-grama-umida', 7: 'terreno/t-grama-galhos',
  8: 'terreno/t-areia-lisa', 9: 'terreno/t-areia-ondas', 10: 'terreno/t-areia-pedrinhas', 11: 'terreno/t-areia-algas',
  12: 'terreno/t-areia-molhada', 13: 'terreno/t-areia-conchas',
  14: 'terreno/t-terra-cruz', 15: 'terreno/t-terra-curva-1', 16: 'terreno/t-terra-curva-2', 17: 'terreno/t-terra-t',
  18: 'terreno/t-cascalho', 19: 'terreno/t-calcada', 20: 'terreno/t-lajes', 21: 'terreno/t-pedra-terra',
  22: 'terreno/t-trilha-solta', 23: 'terreno/t-trilha-solta-t',
  **{n: 'terreno/t-transicao-%02d' % (n - 23) for n in range(24, 42)},
  42: 'penhascos/pen-meio-1', 43: 'penhascos/pen-meio-2', 44: 'penhascos/pen-fim-dir', 45: 'penhascos/pen-fim-esq',
  46: 'penhascos/pen-canto-1', 47: 'penhascos/pen-canto-2', 48: 'penhascos/pen-escada-lado', 49: 'penhascos/pen-escada',
  50: 'penhascos/pen-baixo'},
 'atlas-agua.png': {
  0: 'agua/agua-funda', 1: 'agua/agua-rasa', 2: 'agua/agua-ondas', 3: 'agua/agua-rasa-areia', 4: 'agua/agua-calma',
  5: 'agua/costa-1', 6: 'agua/costa-vertical', 7: 'agua/costa-diagonal-1', 8: 'agua/costa-diagonal-2', 9: 'agua/costa-onda',
  10: 'agua/costa-2', 11: 'agua/costa-3', 12: 'agua/costa-rochas', 16: 'agua/costa-4', 17: 'agua/costa-pedras',
  (13, 14, 15): 'agua/estacas', (18, 19, 20, 21): 'agua/ondulacao-1', (22, 23, 24, 25): 'agua/ondulacao-2',
  (26, 27, 28): 'agua/espuma-1', (29, 30, 31): 'agua/espuma-2', (32, 33): 'agua/respingo', 34: 'agua/onda-pequena',
  (35, 36, 37, 38): 'agua/algas', 39: 'agua/onda-grande', 40: 'agua/pedras-submersas'},
 'atlas-pedras-madeira.png': {
  0: 'pedras/rocha-grande', 1: 'pedras/rocha-media', 2: 'pedras/rochas-grupo', 3: 'pedras/rocha-chata',
  (4, 12): 'pedras/seixos', (5, 6, 7, 8, 9, 13): 'pedras/pedrinhas', 10: 'pedras/rocha-grama', 11: 'pedras/rocha-musgo',
  14: 'madeira/tronco-musgo', 15: 'madeira/tronco-oco', 16: 'madeira/tora', 17: 'madeira/toco', 18: 'madeira/toco-machado',
  19: 'madeira/tronco-morto', 20: 'madeira/galho', 21: 'madeira/lenha-pilha', (22, 23): 'madeira/madeira-praia',
  24: 'madeira/raizes', 25: 'pedras/monte-terra', 26: 'pedras/monte-terra-2', 27: 'pedras/barranco', 28: 'pedras/rochas-areia',
  29: 'pedras/buraco', 30: 'pedras/laje-musgo', (31, 32, 33, 34, 35, 36): 'pedras/pisantes',
  37: 'decoracao/placa-2', 38: 'decoracao/estacas-corda', 39: 'cercas/cerca-quebrada', 40: 'cercas/cerca-3',
  41: 'cercas/mureta-pedra', 42: 'decoracao/carroca-2', 43: 'decoracao/poste-corda', 44: 'decoracao/caixa-saco',
  45: 'decoracao/rede-2', 46: 'decoracao/ancora-2'},
 # sombras projetadas: (número da peça) -> nome
 'atlas-sombras.png': {
  0: 'sombras/sombra-palmeira', 1: 'sombras/sombra-palmeira-dupla', 2: 'sombras/sombra-palmeira-2', 3: 'sombras/sombra-arvore-grande',
  4: 'sombras/sombra-arvore', 5: 'sombras/sombra-arvore-pequena', 6: 'sombras/sombra-arvore-alta', 7: 'sombras/sombra-moinho',
  8: 'sombras/sombra-casa-varanda', 9: 'sombras/sombra-casa', 10: 'sombras/sombra-casa-pequena', 11: 'sombras/sombra-galpao',
  14: 'sombras/sombra-rocha'},
}

def salvar(a, m, dst, nome):
    al = a[:, :, 3]
    ys, xs = np.where(m & (al > 8)); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    c = a[y0:y1, x0:x1].copy(); c[:, :, 3] = np.where(m[y0:y1, x0:x1], c[:, :, 3], 0)
    c[:, :, 3][c[:, :, 3] < 10] = 0; c[c[:, :, 3] == 0, :3] = 0
    out = os.path.join(dst, nome + '.png'); os.makedirs(os.path.dirname(out), exist_ok=True)
    Image.fromarray(c).save(out); return x0, y0, x1, y1

def main(pasta):
    total = 0
    for arq, tab in TABELAS.items():
        a = np.array(Image.open(os.path.join(pasta, 'brutos', arq)).convert('RGBA'))
        ps, lab = numerar.pecas(a)
        for chave, nome in tab.items():
            nums = chave if isinstance(chave, tuple) else (chave,)
            m = np.zeros(lab.shape, bool)
            for n in nums: m |= lab == ps[n][4]
            m = ndimage.binary_dilation(m, iterations=2)
            if nome.startswith('sombras/'):
                al = a[:, :, 3]
                silh = ndimage.binary_dilation((al > 124) & m, iterations=3)
                ys, xs = np.where(silh); sx0, sx1, sy1 = xs.min(), xs.max() + 1, ys.max() + 1
                # silhueta fora; a sombra fica com alfa uniforme (a pintura do jogo decide a força)
                s = a.copy(); s[:, :, :3] = 0; s[:, :, 3] = np.where(m & ~silh & (al > 20), np.minimum(255, al.astype(int) * 2), 0).astype(np.uint8)
                x0, y0, x1, y1 = salvar(s, m & ~silh, pasta, nome)
                # dados de alinhamento: largura da silhueta e posição do pé (centro, base) dentro do recorte
                print('  %s: silhueta l=%d  pé=(%d,%d)  recorte %dx%d' % (nome, sx1 - sx0, (sx0 + sx1) / 2 - x0, sy1 - y0, x1 - x0, y1 - y0))
            else:
                salvar(a, m, pasta, nome)
            total += 1
    print(total, 'peças')

if __name__ == '__main__':
    main(sys.argv[1])
