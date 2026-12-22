#!/usr/bin/env python3
"""Recorta o atlas de cenário (PNG com transparência) em arquivos separados por categoria.

Uso: python3 ferramentas/recortar-atlas.py atlas.png img/mapas/vila-do-moinho

- Acha cada objeto pelo canal alfa (componentes conectados), sem supor grade uniforme.
- Recorta só os pixels do próprio objeto (respingos e vizinhos ficam de fora) e preserva o alfa.
- Remove pixels soltos quase transparentes e apara as bordas vazias.
- Os blocos de terreno (opacos) saem inteiros em terreno/.
A tabela NOMES liga a posição de cada objeto no atlas (canto superior esquerdo, em pixels) ao nome do arquivo.
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

# (x, y) aproximado do canto superior esquerdo no atlas 2688x1512 -> pasta/nome
NOMES = {
  # terreno: primeira fileira (y~43) e segunda (y~207)
  (30, 43): 'terreno/grama-1', (197, 43): 'terreno/grama-2', (362, 43): 'terreno/grama-terra-1', (527, 43): 'terreno/areia-1',
  (694, 43): 'terreno/praia-1', (860, 43): 'terreno/agua-1', (1026, 43): 'terreno/pedra-1', (1192, 43): 'terreno/pedra-2',
  (1359, 43): 'terreno/trilha-cruz-1', (1525, 43): 'terreno/trilha-1', (1692, 43): 'terreno/trilha-curva-1',
  (1858, 43): 'penhascos/penhasco-esq', (2025, 43): 'penhascos/penhasco-meio', (2190, 43): 'penhascos/penhasco-dir',
  (2381, 69): 'docas/tabuas-v1', (2521, 71): 'docas/tabuas-h1',
  (30, 207): 'terreno/grama-3', (196, 207): 'terreno/grama-terra-2', (362, 207): 'terreno/grama-terra-3', (527, 207): 'terreno/areia-2',
  (694, 207): 'terreno/praia-2', (860, 207): 'terreno/agua-2', (1026, 207): 'terreno/pedra-3', (1192, 207): 'terreno/pedra-4',
  (1359, 207): 'terreno/trilha-cruz-2', (1525, 207): 'terreno/trilha-2', (1692, 207): 'penhascos/penhasco-areia-trilha',
  (1858, 207): 'penhascos/penhasco-areia-esq', (2024, 207): 'penhascos/penhasco-areia-meio', (2190, 207): 'penhascos/penhasco-areia-dir',
  (2355, 207): 'docas/tabuas-v2', (2522, 207): 'docas/tabuas-h2',
  # construções
  (1762, 373): 'construcoes/casa-telha', (48, 390): 'construcoes/moinho', (1018, 411): 'construcoes/casa-palha-varanda',
  (1392, 411): 'construcoes/casa-palha', (559, 448): 'construcoes/taverna', (1241, 680): 'construcoes/casa-palha-pequena',
  (1635, 698): 'construcoes/galpao', (1907, 704): 'construcoes/telheiro',
  # docas e barcos
  (2169, 408): 'docas/doca-grande', (2195, 619): 'docas/doca-rampa', (2500, 634): 'docas/prancha', (2550, 770): 'docas/poste-corda',
  (45, 1247): 'barcos/barco-1', (49, 1371): 'barcos/barco-2', (291, 1260): 'barcos/barco-vertical',
  # vegetação
  (756, 902): 'vegetacao/arvore-1', (1013, 905): 'vegetacao/arvore-2', (1267, 950): 'vegetacao/arvore-3',
  (394, 916): 'vegetacao/palmeira-dupla', (46, 923): 'vegetacao/palmeira-1', (238, 970): 'vegetacao/palmeira-2', (681, 1106): 'vegetacao/muda-palmeira',
  (1516, 948): 'vegetacao/arbusto-1', (1689, 964): 'vegetacao/arbusto-2', (1517, 1076): 'vegetacao/arbusto-flor-1', (1688, 1081): 'vegetacao/arbusto-flor-2',
  (1817, 953): 'vegetacao/capim-1', (1944, 968): 'vegetacao/capim-2', (2042, 972): 'vegetacao/capim-3', (2231, 975): 'vegetacao/flor-1', (2153, 979): 'vegetacao/capim-4',
  (1830, 1075): 'vegetacao/capim-5', (1941, 1077): 'vegetacao/capim-6', (2035, 1078): 'vegetacao/capim-7',
  (2499, 941): 'plantacoes/plantacao-1', (2328, 942): 'plantacoes/plantacao-2', (2154, 1071): 'plantacoes/plantacao-3',
  (2328, 1073): 'plantacoes/plantacao-4', (2499, 1073): 'plantacoes/plantacao-5',
  # decoração
  (458, 543): 'decoracao/varal-1', (1888, 1224): 'decoracao/varal-2', (538, 1218): 'decoracao/caixas-pilha', (432, 1265): 'decoracao/caixa',
  (735, 1251): 'decoracao/sacos-1', (893, 1246): 'decoracao/sacos-graos', (739, 1378): 'decoracao/sacos-2', (1039, 1260): 'decoracao/corda',
  (876, 1363): 'decoracao/rede', (1050, 1368): 'decoracao/ancora', (1189, 1259): 'cercas/cerca-1', (1351, 1257): 'cercas/cerca-2',
  (1189, 1382): 'cercas/cerca-estacas', (1524, 1249): 'decoracao/placa', (1617, 1238): 'cercas/muro-pedra-v', (1357, 1389): 'cercas/muro-pedra-h',
  (1703, 1220): 'decoracao/lampiao', (2108, 1230): 'decoracao/mesa-banco-1', (1774, 1355): 'decoracao/mesa-banco-2',
  (2333, 1261): 'decoracao/banquinho-1', (2405, 1285): 'decoracao/banquinho-2', (2485, 1260): 'decoracao/poco',
  (1986, 1358): 'decoracao/carroca', (2181, 1367): 'decoracao/carrinho', (2336, 1381): 'decoracao/lenha',
  (435, 1372): 'decoracao/barril-1', (522, 1372): 'decoracao/barril-2', (611, 1388): 'decoracao/barril-3',
}

def main(src, dst):
    a = np.array(Image.open(src).convert('RGBA')); al = a[:, :, 3]
    lab, n = ndimage.label(ndimage.binary_closing(al > 40, iterations=3))
    sl = ndimage.find_objects(lab); feitos = 0; usados = set()
    for (x, y), nome in NOMES.items():
        # componente cujo canto bate com a tabela (tolerância de 12 px)
        k = next((i for i, s in enumerate(sl) if s and abs(s[1].start - x) <= 12 and abs(s[0].start - y) <= 12 and (lab[s] == i + 1).sum() > 300), None)
        if k is None: print('não achei', nome); continue
        usados.add(k); s = sl[k]; m = lab == k + 1
        if nome == 'construcoes/taverna':  # o banquinho solto ao lado da mesa faz parte da taverna
            for j, t in enumerate(sl):
                if t and j != k and t[1].start > s[1].start and t[1].stop < s[1].stop and t[0].start > s[0].start and t[0].stop < s[0].stop: m |= lab == j + 1
        m = ndimage.binary_dilation(m, iterations=2)
        ys, xs = np.where(m & (al > 8)); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        c = a[y0:y1, x0:x1].copy(); c[:, :, 3] = np.where(m[y0:y1, x0:x1], c[:, :, 3], 0)
        c[:, :, 3][c[:, :, 3] < 10] = 0  # resíduos quase invisíveis
        c[c[:, :, 3] == 0, :3] = 0
        out = os.path.join(dst, nome + '.png'); os.makedirs(os.path.dirname(out), exist_ok=True)
        Image.fromarray(c).save(out); feitos += 1
    print(feitos, 'arquivos')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
