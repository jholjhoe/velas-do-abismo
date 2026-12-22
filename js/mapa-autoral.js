// =====================================================================
// VELAS DO ABISMO — MAPAS AUTORAIS (ilhas montadas com arte própria)
// Uma ilha com entrada em MAPAS_AUTORAIS (js/mapas/*.js) deixa de ser gerada no sorteio:
// o terreno vem das letras do arquivo, as colisões vêm do terreno + base dos objetos,
// e o desenho usa as imagens recortadas do atlas (img/mapas/<pasta>/...).
// Continua valendo tudo das outras ilhas: cais, 3 áreas com paliçada e portão, covil do chefe.
// Camadas: água (funda, ondas, rasa, espuma) → areia → grama com manchas → caminhos → calçamento →
// penhascos → peças planas (doca, hortas, flores...) → sombras. Objetos altos (casas, árvores, cercas...) entram na ordem de
// profundidade junto com personagens e inimigos (js/desenho-ilha.js).
// =====================================================================

// Catálogo das peças: arquivo, escala na tela, base em blocos [largura, altura] (colisão),
// plano = desenhado no chão (não bloqueia, fica sempre atrás), dy = ajuste vertical em px.
const MAPA_ESC = .6;
const MAPA_SPRITES = {
  'moinho':             {arq:'construcoes/moinho', pe:[7, 4], dy:20, esc:.9},
  'casa-telha':         {arq:'construcoes/casa-telha', pe:[6, 3], dy:14, esc:.9},
  'casa-palha':         {arq:'construcoes/casa-palha', pe:[6, 3], dy:14, esc:.9},
  'casa-palha-varanda': {arq:'construcoes/casa-palha-varanda', pe:[6, 3], dy:14, esc:.9},
  'casa-palha-pequena': {arq:'construcoes/casa-palha-pequena', pe:[4, 2], dy:12, esc:.9},
  'taverna':            {arq:'construcoes/taverna', pe:[7, 3], dy:20, esc:.9},
  'galpao':             {arq:'construcoes/galpao', pe:[4, 2], dy:12, esc:.9},
  'telheiro':           {arq:'construcoes/telheiro', pe:[4, 2], dy:12, esc:.9},
  'poco':               {arq:'decoracao/poco', pe:[2, 1], dy:6, esc:.7},
  'doca-grande':        {arq:'docas/doca-grande', area:[7, 3], plano:true, dy:4},
  'doca-rampa':         {arq:'docas/doca-rampa', area:[4, 4], plano:true},
  'barco-1':            {arq:'barcos/barco-1', area:[3, 2], plano:true},
  'barco-2':            {arq:'barcos/barco-2', area:[3, 2], plano:true},
  'barco-vertical':     {arq:'barcos/barco-vertical', area:[2, 4], plano:true},
  'arvore-1':           {arq:'vegetacao/arvore-1', pe:[1, 1], dy:8, esc:.7},
  'arvore-2':           {arq:'vegetacao/arvore-2', pe:[1, 1], dy:8, esc:.7},
  'arvore-3':           {arq:'vegetacao/arvore-3', pe:[1, 1], dy:8, esc:.7},
  'palmeira-1':         {arq:'vegetacao/palmeira-1', pe:[1, 1], dy:6},
  'palmeira-2':         {arq:'vegetacao/palmeira-2', pe:[1, 1], dy:6},
  'palmeira-dupla':     {arq:'vegetacao/palmeira-dupla', pe:[2, 1], dy:6},
  'arbusto-1':          {arq:'vegetacao/arbusto-1', pe:[1, 1], dy:6, esc:.45},
  'arbusto-2':          {arq:'vegetacao/arbusto-2', pe:[1, 1], dy:6, esc:.45},
  'arbusto-flor-1':     {arq:'vegetacao/arbusto-flor-1', pe:[1, 1], dy:6, esc:.45},
  'arbusto-flor-2':     {arq:'vegetacao/arbusto-flor-2', pe:[1, 1], dy:6, esc:.45},
  'capim-1':            {arq:'vegetacao/capim-1', pe:[1, 1], passa:true, esc:.4},
  'capim-2':            {arq:'vegetacao/capim-2', pe:[1, 1], passa:true, esc:.4},
  'capim-3':            {arq:'vegetacao/capim-3', pe:[1, 1], passa:true, esc:.4},
  'capim-4':            {arq:'vegetacao/capim-4', pe:[1, 1], passa:true, esc:.4},
  'capim-5':            {arq:'vegetacao/capim-5', pe:[1, 1], passa:true, esc:.4},
  'capim-6':            {arq:'vegetacao/capim-6', pe:[1, 1], passa:true, esc:.4},
  'capim-7':            {arq:'vegetacao/capim-7', pe:[1, 1], passa:true, esc:.4},
  'flor-1':             {arq:'vegetacao/flor-1', pe:[1, 1], passa:true, esc:.4},
  'plantacao-1':        {arq:'plantacoes/plantacao-1', area:[2, 2], plano:true, esc:.58},
  'plantacao-2':        {arq:'plantacoes/plantacao-2', area:[2, 2], plano:true, esc:.58},
  'plantacao-3':        {arq:'plantacoes/plantacao-3', area:[2, 2], plano:true, esc:.58},
  'plantacao-4':        {arq:'plantacoes/plantacao-4', area:[2, 2], plano:true, esc:.58},
  'cerca-1':            {arq:'cercas/cerca-1', pe:[2, 1], dy:4, esc:.55},
  'cerca-2':            {arq:'cercas/cerca-2', pe:[2, 1], dy:4, esc:.55},
  'cerca-estacas':      {arq:'cercas/cerca-estacas', pe:[2, 1], dy:4, esc:.55},
  'cerca-poste':        {arq:'cercas/cerca-poste', pe:[1, 1], dy:4, esc:.55},
  'barril-1':           {arq:'decoracao/barril-1', pe:[1, 1], dy:4, esc:.5},
  'barril-2':           {arq:'decoracao/barril-2', pe:[1, 1], dy:4, esc:.5},
  'barril-3':           {arq:'decoracao/barril-3', pe:[1, 1], dy:4, esc:.5},
  'caixa':              {arq:'decoracao/caixa', pe:[1, 1], dy:4, esc:.5},
  'caixas-pilha':       {arq:'decoracao/caixas-pilha', pe:[2, 1], dy:4, esc:.5},
  'sacos-1':            {arq:'decoracao/sacos-1', pe:[1, 1], dy:4, esc:.5},
  'sacos-graos':        {arq:'decoracao/sacos-graos', pe:[1, 1], dy:4, esc:.5},
  'lampiao':            {arq:'decoracao/lampiao', pe:[1, 1], dy:4, esc:.55},
  'placa':              {arq:'decoracao/placa', pe:[1, 1], dy:4, esc:.55},
  'varal-2':            {arq:'decoracao/varal-2', pe:[3, 1], dy:4, esc:.6},
  'mesa-banco-1':       {arq:'decoracao/mesa-banco-1', pe:[2, 1], dy:4, esc:.55},
  'carroca':            {arq:'decoracao/carroca', pe:[2, 1], dy:4, esc:.55},
  'carrinho':           {arq:'decoracao/carrinho', pe:[2, 1], dy:4, esc:.55},
  'lenha':              {arq:'decoracao/lenha', pe:[2, 1], dy:4, esc:.5},
  'corda':              {arq:'decoracao/corda', pe:[1, 1], passa:true, esc:.5},
  'ancora':             {arq:'decoracao/ancora', pe:[1, 1], dy:4, esc:.5},
  'rede':               {arq:'decoracao/rede', area:[2, 1], plano:true, esc:.5}
};
// Peças dos atlas de refinamento (ferramentas/recortar-pecas.py). V = bloqueia a base; P = plana (pintada no chão, não bloqueia).
const V = (arq, esc, pe = [1, 1], o = {}) => ({arq, esc, pe, dy:4, ...o});
const P = (arq, esc, area = [1, 1], o = {}) => ({arq, esc, area, plano:true, ...o});
Object.assign(MAPA_SPRITES, {
  'arvore-grande':   V('vegetacao/arvore-grande', .55, [2, 1], {dy:8}), 'arvore-escura': V('vegetacao/arvore-escura', .55, [1, 1], {dy:8}),
  'arvore-jovem':    V('vegetacao/arvore-jovem', .55, [1, 1], {dy:8}),  'arvore-laranja': V('vegetacao/arvore-laranja', .52, [1, 1], {dy:8}),
  'arvore-limao':    V('vegetacao/arvore-limao', .52, [1, 1], {dy:8}),  'arvore-alta': V('vegetacao/arvore-alta', .6, [1, 1], {dy:8}),
  'arvore-cipo':     V('vegetacao/arvore-cipo', .55, [2, 1], {dy:8}),
  'palmeira-3':      V('vegetacao/palmeira-3', .42, [1, 1], {dy:6}),   'palmeira-4': V('vegetacao/palmeira-4', .42, [1, 1], {dy:6}),
  'palmeira-pequena':V('vegetacao/palmeira-pequena', .42, [1, 1], {dy:6}), 'palmeira-torta': V('vegetacao/palmeira-torta', .42, [1, 1], {dy:6}),
  'palmeira-baixa':  V('vegetacao/palmeira-baixa', .36, [1, 1], {dy:6}), 'palmeira-dupla-2': V('vegetacao/palmeira-dupla-2', .42, [2, 1], {dy:6}),
  'arbusto-3':       V('vegetacao/arbusto-3', .32), 'arbusto-4': V('vegetacao/arbusto-4', .32), 'arbusto-5': V('vegetacao/arbusto-5', .32),
  'arbusto-flor-branca': V('vegetacao/arbusto-flor-branca', .3), 'arbusto-flor-rosa': V('vegetacao/arbusto-flor-rosa', .3),
  'arbusto-seco':    V('vegetacao/arbusto-seco', .32), 'arbusto-largo': V('vegetacao/arbusto-largo', .34, [2, 1]),
  'samambaia-1':     V('vegetacao/samambaia-1', .3, [1, 1], {passa:true}), 'samambaia-2': V('vegetacao/samambaia-2', .3, [1, 1], {passa:true}),
  'folhagem':        V('vegetacao/folhagem', .28, [1, 1], {passa:true}), 'capim-alto': V('vegetacao/capim-alto', .3, [1, 1], {passa:true}),
  'capim-seco':      V('vegetacao/capim-seco', .26, [1, 1], {passa:true}), 'capim-8': V('vegetacao/capim-8', .3, [1, 1], {passa:true}),
  'margaridas':      P('vegetacao/margaridas', .28), 'flores-laranja': P('vegetacao/flores-laranja', .28), 'margarida-2': P('vegetacao/margarida-2', .3),
  'margarida-3':     P('vegetacao/margarida-3', .3), 'flor-amarela': P('vegetacao/flor-amarela', .3), 'flor-vermelha': P('vegetacao/flor-vermelha', .3),
  'trevos-1':        P('vegetacao/trevos-1', .3), 'trevos-2': P('vegetacao/trevos-2', .3), 'tufo-1': P('vegetacao/tufo-1', .32),
  'tufo-2':          P('vegetacao/tufo-2', .32), 'tufo-3': P('vegetacao/tufo-3', .32), 'musgo-1': P('vegetacao/musgo-1', .3),
  'musgo-2':         P('vegetacao/musgo-2', .3, [2, 1]), 'suculenta': P('vegetacao/suculenta', .3), 'trepadeira': P('vegetacao/trepadeira', .3),
  'rocha-grande':    V('pedras/rocha-grande', .3, [2, 1]), 'rocha-media': V('pedras/rocha-media', .28), 'rochas-grupo': V('pedras/rochas-grupo', .3, [2, 1]),
  'rocha-chata':     V('pedras/rocha-chata', .28, [2, 1]), 'rocha-grama': V('pedras/rocha-grama', .3, [2, 1]), 'rocha-musgo': V('pedras/rocha-musgo', .3),
  'rocha-limite':    V('pedras/rocha-grande', .26, [1, 1], {sombra:'sombra-rocha'}), 'rochas-limite': V('pedras/rochas-grupo', .26),
  'rochas-areia':    V('pedras/rochas-areia', .28, [2, 1]), 'laje-musgo': V('pedras/laje-musgo', .3, [2, 1]),
  'seixos':          P('pedras/seixos', .24), 'pedrinhas': P('pedras/pedrinhas', .24), 'pisantes': P('pedras/pisantes', .26),
  'monte-terra':     P('pedras/monte-terra', .26, [2, 1]), 'monte-terra-2': P('pedras/monte-terra-2', .26, [2, 1]),
  'tronco-musgo':    V('madeira/tronco-musgo', .28, [2, 1]), 'tronco-oco': V('madeira/tronco-oco', .28, [2, 1]), 'tora': V('madeira/tora', .26, [2, 1]),
  'toco':            V('madeira/toco', .26), 'toco-machado': V('madeira/toco-machado', .26), 'tronco-morto': V('madeira/tronco-morto', .32),
  'galho':           P('madeira/galho', .26, [2, 1]), 'raizes': P('madeira/raizes', .28, [2, 1]), 'madeira-praia': P('madeira/madeira-praia', .26, [2, 1]),
  'lenha-pilha':     V('madeira/lenha-pilha', .26, [2, 1]),
  'cerca-quebrada':  V('cercas/cerca-quebrada', .3), 'estacas-agua': P('agua/estacas', .32, [3, 2]), 'pedras-submersas': P('agua/pedras-submersas', .3, [4, 2], {alfa:.7}),
  'algas':           P('agua/algas', .3, [2, 1])
});
// Sombras projetadas (atlas de sombras): largura da silhueta e pé (base da silhueta) dentro do recorte, em px do atlas.
const MAPA_SOMBRAS = {
  'sombra-palmeira':[242, 118, 33], 'sombra-palmeira-dupla':[335, 36, 110], 'sombra-palmeira-2':[220, 69, 40], 'sombra-arvore-grande':[378, 97, 154],
  'sombra-arvore':[248, 49, 104], 'sombra-arvore-pequena':[165, 28, 23], 'sombra-arvore-alta':[186, 19, 86], 'sombra-moinho':[286, 81, 75],
  'sombra-casa-varanda':[463, -34, 121], 'sombra-casa':[360, -30, 94], 'sombra-casa-pequena':[249, 7, 76], 'sombra-galpao':[236, 2, 66], 'sombra-rocha':[296, 104, 90]
};
// qual sombra cada peça usa (as demais peças que bloqueiam ganham uma elipse suave)
for (const [som, nomes] of Object.entries({
  'sombra-palmeira':['palmeira-1', 'palmeira-3', 'palmeira-4', 'palmeira-torta'], 'sombra-palmeira-2':['palmeira-2', 'palmeira-pequena', 'palmeira-baixa'],
  'sombra-palmeira-dupla':['palmeira-dupla', 'palmeira-dupla-2'], 'sombra-arvore-grande':['arvore-grande', 'arvore-cipo'],
  'sombra-arvore':['arvore-1', 'arvore-2', 'arvore-escura', 'arvore-laranja', 'arvore-limao'], 'sombra-arvore-pequena':['arvore-3', 'arvore-jovem'],
  'sombra-arvore-alta':['arvore-alta'], 'sombra-moinho':['moinho'], 'sombra-casa-varanda':['casa-palha-varanda', 'taverna'],
  'sombra-casa':['casa-telha', 'casa-palha'], 'sombra-casa-pequena':['casa-palha-pequena'], 'sombra-galpao':['galpao', 'telheiro'],
  'sombra-rocha':['rocha-grande', 'rochas-grupo', 'rocha-grama', 'rocha-limite']})) for (const n of nomes) MAPA_SPRITES[n].sombra = som;
// Peças animadas na água (aparecem e somem em ciclo): ondulações, espuma, ondinhas.
const MAPA_ONDAS = ['agua/ondulacao-1', 'agua/ondulacao-2', 'agua/espuma-1', 'agua/espuma-2', 'agua/onda-pequena'];
// Texturas do chão: arquivo, recorte [x, y, l, a] em fração da imagem (só o miolo) e escala opcional.
const MAPA_CHAO = {
  agua:['agua/agua-funda', [.02, .02, .96, .96]], rasa:['agua/agua-rasa', [.02, .02, .96, .96]], ondas:['agua/agua-calma', [.02, .02, .96, .96]],
  areia:['terreno/t-areia-lisa', [.03, .03, .94, .94]], areiaOndas:['terreno/t-areia-ondas', [.03, .03, .94, .94]],
  areiaPedras:['terreno/t-areia-pedrinhas', [.03, .03, .94, .94]], areiaConchas:['terreno/t-areia-conchas', [.03, .03, .94, .94]],
  grama:['terreno/t-grama-lisa', [.03, .03, .94, .94]], grama2:['terreno/grama-3', [.02, .02, .96, .96]], gramaTrevo:['terreno/t-grama-trevos', [.03, .03, .94, .94]],
  gramaFlor:['terreno/t-grama-flores', [.03, .03, .94, .94]], gramaSeca:['terreno/t-grama-seca', [.03, .03, .94, .94]],
  gramaPedra:['terreno/t-grama-pedrinhas', [.03, .03, .94, .94]], gramaGalho:['terreno/t-grama-galhos', [.03, .03, .94, .94]],
  terra:['terreno/t-terra-cruz', [.3, .3, .4, .4], 1], cascalho:['terreno/t-cascalho', [.4, .1, .2, .8], .8], pedra:['terreno/t-calcada', [.02, .02, .96, .96], .5]
};
// Penhascos desenhados em faixas com as peças do atlas (bordas esfumadas para casar com a grama do mapa).
const MAPA_PENHASCO = {meio:['penhascos/pen-meio-1', 'penhascos/pen-meio-2', 'penhascos/pen-canto-2'], esq:'penhascos/pen-fim-esq', dir:'penhascos/pen-fim-dir', escada:'penhascos/pen-escada'};
const CHAR_B = {'~':B.AGUA, '.':B.AREIA, ',':B.GRAMA, ':':B.TRILHA, '=':B.TRILHA, '^':B.PENHASCO, F:B.ARVORE, D:B.CAIS, W:B.ROCHA, G:B.PORTAO, A:B.ARENA, o:B.PEDRA};

// ---------------- imagens ----------------
const MAPA_IMG = {}; let mapaPendentes = 0;
function imgMapa(cfg, arq) {
  const k = cfg.pasta + arq; if (MAPA_IMG[k]) return MAPA_IMG[k];
  const im = new Image(); mapaPendentes++;
  im.onload = im.onerror = () => { if (--mapaPendentes === 0) mapaCarregado(); };
  im.src = k + '.png'; return MAPA_IMG[k] = im;
}
const pronta = im => im && im.complete && im.naturalWidth > 0;
// Quando todas as imagens chegam: refaz o chão, o minimapa e a visão do mapa.
function mapaCarregado() { for (const k in DI.fundo) if (_mapas[k.split(':')[0]]?.autoral) delete DI.fundo[k]; for (const k in DI.mini) if (_mapas[k]?.autoral) delete DI.mini[k]; }

// ---------------- geração (colisão + objetos) ----------------
function gerarAutoral(i) {
  const cfg = MAPAS_AUTORAIS[i], th = TEMAS_ILHA[ILHAS[i].mar], g = new Uint8Array(IW * IH), chao = [];
  const id = (x, y) => y * IW + x;
  for (let y = 0; y < IH; y++) { const l = cfg.terreno[y] || ''; for (let x = 0; x < IW; x++) { const c = l[x] || '~'; chao.push(c); g[id(x, y)] = CHAR_B[c] ?? B.GRAMA; } }
  // objetos: resolvidos com a peça do catálogo; a base de quem bloqueia vira OBJ (árvores: ARVORE)
  const objs = [];
  for (const o of cfg.objetos) { const S = MAPA_SPRITES[o.s]; if (!S) { console.warn('peça desconhecida no mapa:', o.s); continue; }
    const [w, h] = S.pe || S.area, ob = {...o, S, w, h, im:imgMapa(cfg, S.arq)};
    if (S.pe && !S.passa && !S.plano) for (let y = o.y; y < o.y + h; y++) for (let x = o.x; x < o.x + w; x++) if (x >= 0 && y >= 0 && x < IW && y < IH) { const t = g[id(x, y)]; if (ANDA.has(t) && t !== B.PORTAO && t !== B.CAIS) g[id(x, y)] = S.arq.startsWith('vegetacao/') ? B.ARVORE : B.OBJ; }
    objs.push(ob); }
  for (const k in MAPA_CHAO) imgMapa(cfg, MAPA_CHAO[k][0]);
  // alcance a pé a partir do cais (portões abertos) e pontos de nascimento só nas áreas de combate
  const alc = new Uint8Array(IW * IH), fila = [id(Math.floor(CAIS_POS.x), Math.floor(CAIS_POS.y))]; alc[fila[0]] = 1;
  while (fila.length) { const k = fila.pop(), x = k % IW, y = (k / IW) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= IW || ny >= IH) continue; const n = id(nx, ny); if (!alc[n] && ANDA.has(g[n])) { alc[n] = 1; fila.push(n); } } }
  const livre = (x, y) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const t = tipoAut(g, x + b, y + a); if (t === B.OBJ || t === B.ROCHA || t === B.PENHASCO) return false; } return true; };
  const spawns = [[], [], [], []];
  (cfg.combate || []).forEach((rets, z) => { for (const [x0, y0, x1, y1] of rets) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = id(x, y);
    if (x >= 0 && y >= 0 && x < IW && y < IH && alc[k] && [B.GRAMA, B.AREIA, B.TRILHA].includes(g[k]) && (cfg.unico ? x > ZX[0] + 1 : zonaX(x) === z && x > ZX[z] + 1) && livre(x, y)) spawns[z].push([x + .5, y + .5]); } });
  // distância (em blocos) até a água para a terra, e até a terra para a água: decide areia molhada, água rasa e ondas
  const dist = alvo => { const d = new Float32Array(IW * IH).fill(99), f = []; for (let k = 0; k < IW * IH; k++) if (alvo(chao[k])) { d[k] = 0; f.push(k); }
    for (let q = 0; q < f.length; q++) { const k = f[q], x = k % IW, y = (k / IW) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, n = ny * IW + nx; if (nx >= 0 && ny >= 0 && nx < IW && ny < IH && d[n] > d[k] + 1) { d[n] = d[k] + 1; f.push(n); } } } return d; };
  const dAgua = dist(c => c === '~'), dTerra = dist(c => c !== '~' && c !== 'D');
  const ondas = []; for (let k = 0; k < IW * IH; k++) if (dTerra[k] >= 1 && dTerra[k] <= 4 && hashI(k % IW, (k / IW) | 0, 41) > .86) ondas.push({x:k % IW + .5, y:((k / IW) | 0) + .5, f:hashI(k, 3, 42), im:imgMapa(cfg, MAPA_ONDAS[(k * 7) % MAPA_ONDAS.length])});
  for (const v of Object.values(MAPA_PENHASCO).flat()) imgMapa(cfg, v);
  for (const n of new Set(objs.map(o => o.S.sombra).filter(Boolean))) imgMapa(cfg, 'sombras/' + n);
  return {i, g, th, gy:cfg.gy || [], unico:!!cfg.unico, spawns, autoral:cfg, chao, objs, dAgua, dTerra, ondas};
}
const tipoAut = (g, x, y) => x < 0 || y < 0 || x >= IW || y >= IH ? B.AGUA : g[y * IW + x];

// ---------------- chão ----------------
// Textura sem emenda: o miolo do bloco espelhado 2 x 2, na escala do mapa.
function texturaMapa(cfg, k, esc = MAPA_ESC) {
  const [arq, [fx, fy, fw, fh], e2] = MAPA_CHAO[k]; esc = e2 || esc; const im = imgMapa(cfg, arq); if (!pronta(im)) return null;
  const sw = im.naturalWidth * fw, sh = im.naturalHeight * fh, w = Math.max(8, Math.round(sw * esc)), h = Math.max(8, Math.round(sh * esc));
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const x = c.getContext('2d');
  for (const [mx, my] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { x.save(); x.translate(mx ? w * 2 : 0, my ? h * 2 : 0); x.scale(mx ? -1 : 1, my ? -1 : 1); x.drawImage(im, im.naturalWidth * fx, im.naturalHeight * fy, sw, sh, 0, 0, w, h); x.restore(); }
  return c;
}
// Máscara com bordas orgânicas: blocos que passam no teste, suavizados e com ruído na borda.
// limiar < .5 avança para fora dos blocos; amp = quanto o ruído ondula a borda; suave = largura do degradê.
function mascaraMapa(m, teste, {limiar = .5, amp = .3, suave = .08, sem = 1, dx = 0, dy = 0, blur = 0} = {}) {
  const P = document.createElement('canvas'); P.width = IW; P.height = IH; const p = P.getContext('2d'), d = p.createImageData(IW, IH);
  for (let k = 0; k < IW * IH; k++) if (teste(m.chao[k], k)) { d.data[k * 4 + 3] = 255; d.data[k * 4] = d.data[k * 4 + 1] = d.data[k * 4 + 2] = 255; }
  p.putImageData(d, 0, 0);
  const F = 6, M = document.createElement('canvas'); M.width = IW * F; M.height = IH * F; const mx = M.getContext('2d');
  mx.imageSmoothingEnabled = true; mx.imageSmoothingQuality = 'high'; if (blur) mx.filter = `blur(${blur * F}px)`; mx.drawImage(P, 0, 0, IW, IH, 0, 0, IW * F, IH * F); mx.filter = 'none';
  const md = mx.getImageData(0, 0, M.width, M.height), a = md.data;
  for (let y = 0; y < M.height; y++) for (let x = 0; x < M.width; x++) { const k = (y * M.width + x) * 4;
    const n = amp ? (ruidoI(x / F, y / F, 1.6, sem) * .65 + ruidoI(x / F, y / F, .55, sem + 9) * .35 - .5) * amp : 0;
    const v = a[k + 3] / 255 + n, t = Math.max(0, Math.min(1, (v - limiar) / suave + .5)); a[k] = a[k + 1] = a[k + 2] = 255; a[k + 3] = t * 255; }
  mx.putImageData(md, 0, 0);
  // devolve a máscara pequena (F px por bloco); quem pinta amplia na hora: poupa ~24 MB por máscara
  M._dx = dx; M._dy = dy; return M;
}
// Máscara no tamanho do mapa (só para as camadas usadas a cada quadro).
function ampliarMascara(M) { const C = document.createElement('canvas'); C.width = IW * TL; C.height = IH * TL; const c = C.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(M, M._dx || 0, M._dy || 0, IW * TL, IH * TL); return C; }
let _tmpPintura = null;
// Pinta uma textura (ou cor) através de uma máscara no canvas do chão.
function pintarMascara(dst, masc, fonte, alfa = 1, modo = 'source-over', giro = 0) {
  // uma tela de trabalho reaproveitada em todas as pinturas
  const T = _tmpPintura && _tmpPintura.width === dst.canvas.width && _tmpPintura.height === dst.canvas.height ? _tmpPintura : (_tmpPintura = document.createElement('canvas'), _tmpPintura.width = dst.canvas.width, _tmpPintura.height = dst.canvas.height, _tmpPintura);
  const t = T.getContext('2d'); t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, T.width, T.height); t.imageSmoothingEnabled = true; t.imageSmoothingQuality = 'high';
  if (typeof fonte === 'string') { t.fillStyle = fonte; t.fillRect(0, 0, T.width, T.height); } else { const pt = t.createPattern(fonte, 'repeat'); if (giro) pt.setTransform(new DOMMatrix().translate(fonte.width * .37, fonte.height * .61).rotate(giro)); t.fillStyle = pt; t.fillRect(0, 0, T.width, T.height); }
  t.globalCompositeOperation = 'destination-in'; if (masc.width === T.width) t.drawImage(masc, 0, 0); else t.drawImage(masc, masc._dx || 0, masc._dy || 0, T.width, T.height);
  dst.save(); dst.globalAlpha = alfa; dst.globalCompositeOperation = modo; dst.drawImage(T, 0, 0); dst.restore();
}
const ruidoK = (k, e, sem) => ruidoI(k % IW, (k / IW) | 0, e, sem);
// Cor média de uma textura (fundo liso por baixo dela).
function corMedia(c) { const t = document.createElement('canvas'); t.width = t.height = 1; const x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, 1, 1); const [r, g, b] = x.getImageData(0, 0, 1, 1).data; return `rgb(${r},${g},${b})`; }
function fundoAutoral(m) {
  const cfg = m.autoral, T = {}; for (const k in MAPA_CHAO) if (!(T[k] = texturaMapa(cfg, k))) return null;
  if (m.objs.some(o => (o.S.plano || o.S.sombra) && !pronta(o.im)) || !Object.values(MAPA_PENHASCO).flat().every(a => pronta(imgMapa(cfg, a)))) return null;
  if (m.objs.some(o => o.S.sombra && !pronta(imgMapa(cfg, 'sombras/' + o.S.sombra)))) return null;
  const C = document.createElement('canvas'); C.width = IW * TL; C.height = IH * TL; const x = C.getContext('2d');
  const terra = c => c !== '~' && c !== 'D', dA = k => m.dAgua[k], dT = k => m.dTerra[k];
  // 1. mar: água funda, ondas ao largo, água rasa (transparente, com fundo de areia) perto da costa e espuma
  x.fillStyle = x.createPattern(T.agua, 'repeat'); x.fillRect(0, 0, C.width, C.height);
  pintarMascara(x, mascaraMapa(m, (c, k) => !terra(c) && dT(k) > 5 && ruidoK(k, 7, 31) > .45, {limiar:.5, amp:.5, suave:.6, sem:32}), T.ondas, .5);
  pintarMascara(x, mascaraMapa(m, (c, k) => terra(c) || dT(k) <= 2, {limiar:.3, amp:.3, suave:.6, sem:3}), T.rasa, .85);
  pintarMascara(x, mascaraMapa(m, terra, {limiar:.2, amp:.2, suave:.4, sem:3}), '#e8d29a', .25);
  pintarMascara(x, mascaraMapa(m, terra, {limiar:.36, amp:.32, suave:.06, sem:5}), '#ffffff', .55);
  // 2. areia: lisa por baixo, molhada junto à água, ondulada perto do mar e manchas de pedrinhas e conchas
  const mAreia = mascaraMapa(m, terra, {limiar:.46, amp:.32, suave:.06, sem:5});
  pintarMascara(x, mAreia, T.areia);
  const sobreAreia = (teste, op) => { const t = mascaraMapa(m, (c, k) => terra(c) && teste(c, k), op); const c2 = t.getContext('2d'); c2.globalCompositeOperation = 'destination-in'; c2.drawImage(mAreia, 0, 0); return t; };
  pintarMascara(x, sobreAreia((c, k) => dA(k) <= 3 && ruidoK(k, 5, 33) > .35, {limiar:.5, amp:.5, suave:.5, sem:34}), T.areiaOndas, .8);
  pintarMascara(x, sobreAreia((c, k) => dA(k) > 2 && ruidoK(k, 4, 35) > .62, {limiar:.5, amp:.5, suave:.4, sem:36}), T.areiaPedras, .8);
  pintarMascara(x, sobreAreia((c, k) => dA(k) >= 1 && dA(k) <= 4 && ruidoK(k, 3, 37) > .66, {limiar:.5, amp:.5, suave:.4, sem:38}), T.areiaConchas, .75);
  pintarMascara(x, sobreAreia((c, k) => dA(k) <= 1, {limiar:.35, amp:.25, suave:.5, sem:39}), '#6b5530', .3, 'source-atop');
  // 3. grama: lisa por baixo, manchas grandes de grama seca, trevos, flores, pedrinhas e galhos (sem padrão repetido)
  const verde = c => c === ',' || c === 'F' || c === 'o' || c === 'W' || c === '^';
  pintarMascara(x, mascaraMapa(m, verde, {limiar:.5, amp:.45, suave:.12, sem:7}), T.grama);
  pintarMascara(x, mascaraMapa(m, (c, k) => verde(c) && ruidoK(k, 5, 61) > .5, {limiar:.5, amp:.6, suave:.6, sem:62}), T.grama, 1, 'source-over', 90);
  const mancha = (tex, e, lim, sem, alfa = 1, extra = () => true) => pintarMascara(x, mascaraMapa(m, (c, k) => verde(c) && extra(k) && ruidoK(k, e, sem) > lim, {limiar:.5, amp:.55, suave:.45, sem:sem + 1}), T[tex], alfa);
  mancha('grama2', 6, .55, 11, .55); mancha('gramaSeca', 9, .63, 41, .75); mancha('gramaTrevo', 4, .66, 43, .6);
  mancha('gramaFlor', 3.5, .72, 45, .85); mancha('gramaPedra', 4, .7, 47, .8); mancha('gramaGalho', 3, .74, 49, .6, k => m.chao[k] === 'F' || dA(k) > 6);
  pintarMascara(x, mascaraMapa(m, c => c === 'F', {limiar:.4, amp:.3, suave:.4, sem:8}), '#1d3a12', .32);
  // 4. caminhos: borda gasta, terra batida com cascalho; calçamento com meio-fio de terra
  const caminho = c => c === ':' || c === 'G' || c === 'A' || c === '=';
  pintarMascara(x, mascaraMapa(m, caminho, {limiar:.3, amp:.4, suave:.25, sem:13, blur:.5}), '#4a3520', .22);
  const mCam = mascaraMapa(m, caminho, {limiar:.4, amp:.36, suave:.12, sem:13, blur:.5});
  // terra: cor média por baixo e a textura com contraste reduzido (a área grande da arena não mostra o espelhamento)
  pintarMascara(x, mCam, corMedia(T.terra)); pintarMascara(x, mCam, T.terra, .6);
  pintarMascara(x, mascaraMapa(m, (c, k) => caminho(c) && ruidoK(k, 5, 63) > .5, {limiar:.5, amp:.6, suave:.7, sem:64}), '#e8cf9a', .12, 'source-atop');
  pintarMascara(x, mascaraMapa(m, (c, k) => caminho(c) && ruidoK(k, 6, 65) > .55, {limiar:.5, amp:.5, suave:.7, sem:66}), '#2e1d0e', .12, 'source-atop');
  pintarMascara(x, mascaraMapa(m, (c, k) => caminho(c) && ruidoK(k, 3, 51) > .55, {limiar:.55, amp:.5, suave:.35, sem:52}), T.cascalho, .55, 'source-atop');
  pintarMascara(x, mascaraMapa(m, c => c === 'A', {limiar:.5, amp:.25, suave:.3, sem:14}), '#3a1e10', .25);
  pintarMascara(x, mascaraMapa(m, c => c === '=', {limiar:.5, amp:.25, suave:.1, sem:15, blur:.35}), T.pedra);
  pintarMascara(x, mascaraMapa(m, c => c === '=', {limiar:.56, amp:.25, suave:.5, sem:15}), '#2a2016', .12, 'source-atop');
  // 5. luz suave (quebra a uniformidade de tom)
  pintarMascara(x, mascaraMapa(m, (c, k) => terra(c) && ruidoK(k, 6, 21) > .58, {limiar:.5, amp:.4, suave:.8, sem:22}), '#fff3c4', .07);
  pintarMascara(x, mascaraMapa(m, (c, k) => terra(c) && ruidoK(k, 8, 23) < .35, {limiar:.5, amp:.4, suave:.8, sem:24}), '#0b2a10', .07);
  // 6. penhascos, 7. peças planas (doca, hortas, flores, pedrinhas...), 8. sombras projetadas
  desenharPenhascos(x, m);
  for (const o of m.objs) if (o.S.plano) desenharPeca(x, o, 0, 0, o.S.alfa);
  desenharSombras(x, m);
  // camadas animadas (usadas a cada quadro): espuma da costa e reflexo da água deslocado
  m._espuma = ampliarMascara(mascaraMapa(m, terra, {limiar:.33, amp:.32, suave:.05, sem:5}));
  const R = document.createElement('canvas'); R.width = C.width; R.height = C.height; const r = R.getContext('2d');
  r.fillStyle = r.createPattern(T.rasa, 'repeat'); r.translate(T.rasa.width / 4, T.rasa.height / 3); r.fillRect(-T.rasa.width, -T.rasa.height, C.width + T.rasa.width * 2, C.height + T.rasa.height * 2);
  r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'destination-out'; r.drawImage(mascaraMapa(m, terra, {limiar:.42, amp:.32, suave:.06, sem:5}), 0, 0, C.width, C.height);
  m._reflexo = R;
  return C;
}
// Faixas de penhasco: cada trecho de '^' (linha de cima) recebe peças do atlas emendadas; rampas de terra viram escada.
function penhascoPeca(cfg, arq, fades) {
  const k = 'pen:' + arq + fades; if (MAPA_IMG[k]) return MAPA_IMG[k];
  const im = imgMapa(cfg, arq), c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  x.globalCompositeOperation = 'destination-out';
  const borda = (x0, y0, x1, y1, w, h) => { const gr = x.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#0000'); x.fillStyle = gr; x.fillRect(...w); };
  borda(0, 0, 0, c.height * .2, [0, 0, c.width, c.height * .2]);                                       // topo: grama some na grama do mapa
  borda(0, c.height, 0, c.height * .86, [0, c.height * .86, c.width, c.height * .14]);                 // pé: areia some no chão
  if (fades.includes('e')) borda(0, 0, c.width * .12, 0, [0, 0, c.width * .12, c.height]);
  if (fades.includes('d')) borda(c.width, 0, c.width * .88, 0, [c.width * .88, 0, c.width * .12, c.height]);
  return MAPA_IMG[k] = c;
}
function desenharPenhascos(x, m) {
  const cfg = m.autoral, ch = (X, Y) => X < 0 || Y < 0 || X >= IW || Y >= IH ? '~' : m.chao[Y * IW + X];
  for (let y = 0; y < IH; y++) for (let x0 = 0; x0 < IW; x0++) {
    if (ch(x0, y) !== '^' || ch(x0, y - 1) === '^' || (ch(x0 - 1, y) === '^' && ch(x0 - 1, y - 1) !== '^')) continue;
    let x1 = x0; while (ch(x1 + 1, y) === '^' && ch(x1 + 1, y - 1) !== '^') x1++;
    let lin = 1; while (ch(x0, y + lin) === '^') lin++;
    const alt = (lin + 1.25) * TL, top = y * TL - .42 * TL, peca = a => penhascoPeca(cfg, a, 'ed');
    const pw = alt * 239 / 224, ini = x0 * TL, fim = (x1 + 1) * TL, n = Math.max(1, Math.round((fim - ini) / (pw * .8))), passo = n > 1 ? (fim - ini - pw) / (n - 1) : 0;
    for (let j = 0; j < n; j++) { const a = MAPA_PENHASCO.meio[(j + x0 + y) % 3]; x.drawImage(peca(a), n > 1 ? ini + j * passo : (ini + fim - pw) / 2, top, pw, alt); }
    // pontas: quando o trecho não encosta em outra rocha, termina com a peça de canto
    const ponta = (lado, X) => { if (ch(X, y) === '^' || ch(X, y) === ':' || ch(X, y) === '~') return; const im = penhascoPeca(cfg, MAPA_PENHASCO[lado], lado === 'esq' ? 'd' : 'e');
      const w = alt * im.width / im.height; x.drawImage(im, lado === 'esq' ? ini - w * .55 : fim - w * .45, top, w, alt); };
    ponta('esq', x0 - 1); ponta('dir', x1 + 1);
    x0 = x1;
  }
  // escadas onde uma trilha corta o penhasco
  for (let y = 0; y < IH; y++) for (let x0 = 0; x0 < IW; x0++) {
    if (ch(x0, y) !== ':' || ch(x0 - 1, y) !== '^' || ch(x0, y - 1) === '^') continue;
    let x1 = x0; while (ch(x1 + 1, y) === ':') x1++; if (ch(x1 + 1, y) !== '^') continue;
    let lin = 1; while (ch(x0 - 1, y + lin) === '^') lin++;
    const alt = (lin + 1.25) * TL, im = penhascoPeca(cfg, MAPA_PENHASCO.escada, 'ed'), w = alt * im.width / im.height;
    x.drawImage(im, (x0 + x1 + 1) / 2 * TL - w / 2, y * TL - .42 * TL, w, alt);
  }
}
// Sombras: as do atlas para árvores, palmeiras, casas e rochas; elipse suave para o resto do que bloqueia.
function desenharSombras(x, m) {
  x.save();
  for (const o of m.objs) { if (o.S.plano || !pronta(o.im)) continue; const r = retPeca(o), bx = r.x + r.w / 2, by = r.y + r.h;
    if (o.S.sombra) { const im = imgMapa(m.autoral, 'sombras/' + o.S.sombra), [sw, px, py] = MAPA_SOMBRAS[o.S.sombra], e = r.w / sw;
      x.filter = 'blur(2px)'; x.globalAlpha = /casa|moinho|taverna|galpao|telheiro/.test(o.S.arq) ? .2 : .26; x.drawImage(im, bx - px * e, by - py * e, im.naturalWidth * e, im.naturalHeight * e); x.filter = 'none'; }
    else if (!o.S.passa) { x.globalAlpha = .2; x.fillStyle = '#000'; x.beginPath(); x.ellipse(bx + r.w * .08, by - 4, r.w * .42, Math.max(5, r.w * .12), 0, 0, 7); x.fill(); } }
  x.restore();
}
// Água viva: o reflexo deslocado respira por cima do mar, a espuma da costa vai e volta, e ondulações aparecem e somem.
function aguaAnimada(g, m, ox, oy, vw, vh, tm) {
  if (!m._reflexo) return;
  // só a faixa que tem mar (as camadas são grandes; desenhar a tela toda custaria quadros)
  if (m._aguaX == null) { let mx = 0; for (let k = 0; k < IW * IH; k++) if (m.chao[k] === '~') mx = Math.max(mx, k % IW); m._aguaX = (mx + 2) * TL; }
  const sx = Math.max(0, ox), sy = Math.max(0, oy), w = Math.min(vw, m._aguaX - sx, IW * TL - sx), h = Math.min(vh, IH * TL - sy); if (w <= 0 || h <= 0) return;
  g.save();
  g.globalAlpha = .18 + .14 * Math.sin(tm * .9); g.drawImage(m._reflexo, sx, sy, w, h, sx - ox, sy - oy, w, h);
  const d = Math.sin(tm * 1.1) * 3; g.globalAlpha = .22 + .2 * Math.sin(tm * 1.1 + 1);
  g.drawImage(m._espuma, sx, sy, w, h, sx - ox - d, sy - oy, w, h);
  for (const o of m.ondas) { const px = o.x * TL - ox, py = o.y * TL - oy; if (px < -80 || py < -60 || px > vw + 80 || py > vh + 60 || !pronta(o.im)) continue;
    const f = (tm / 4 + o.f) % 1, e = .22 + .12 * f, iw = o.im.naturalWidth * e, ih = o.im.naturalHeight * e;
    g.globalAlpha = Math.sin(f * Math.PI) * .55; g.drawImage(o.im, px - iw / 2, py - ih / 2, iw, ih); }
  g.restore();
}
// Desenha uma peça com a base alinhada ao fundo do seu retângulo em blocos.
function retPeca(o) { const e = o.S.esc || MAPA_ESC, w = o.im.naturalWidth * e, h = o.im.naturalHeight * e, cx = (o.x + o.w / 2) * TL + (o.ox || 0), by = (o.y + o.h) * TL + (o.S.dy || 0) + (o.oy || 0); return {x:cx - w / 2, y:by - h, w, h}; }
function desenharPeca(g, o, ox, oy, alfa) {
  if (!pronta(o.im)) return; const r = retPeca(o);
  if (alfa) { g.save(); g.globalAlpha = alfa; }
  // a cada quadro: cópia já reduzida ao tamanho da tela (reduzir a imagem grande em todo quadro pesa)
  if (ox || oy || !o.S.plano) { const w = Math.round(r.w), h = Math.round(r.h), k = 'esc:' + o.S.arq + w + 'x' + h;
    let c = MAPA_IMG[k]; if (!c) { c = MAPA_IMG[k] = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(o.im, 0, 0, w, h); }
    g.drawImage(c, Math.round(r.x - ox), Math.round(r.y - oy)); }
  else g.drawImage(o.im, r.x - ox, r.y - oy, r.w, r.h);
  if (alfa) g.restore();
}
// Peças altas visíveis na tela, para a lista de profundidade (y = linha da base).
function pecasVisiveis(m, ox, oy, vw, vh, L) {
  const out = [];
  for (const o of m.objs) { if (o.S.plano || !pronta(o.im)) continue; const r = retPeca(o);
    if (r.x + r.w < ox || r.x > ox + vw || r.y + r.h < oy || r.y > oy + vh) continue;
    const base = o.y + o.h - .05;
    // quem passa atrás de uma casa ou árvore continua visível: a peça fica translúcida
    let alfa = 0; if (L && !o.S.passa && L.y < base && L.y > base - o.h - 4 && L.x * TL > r.x + 6 && L.x * TL < r.x + r.w - 6 && L.y * TL - 30 > r.y && L.y * TL < r.y + r.h) alfa = .5;
    out.push({y:base, o, alfa}); }
  return out;
}
// Minimapa e visão do mapa: o chão encolhido + as peças por cima.
function miniAutoral(m, Z) {
  const f = fundoAutoral(m); if (!f) return null;
  const c = document.createElement('canvas'); c.width = IW * Z; c.height = IH * Z; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  x.drawImage(f, 0, 0, c.width, c.height); x.save(); x.scale(Z / TL, Z / TL);
  for (const o of [...m.objs].filter(o => !o.S.plano && !o.S.passa).sort((a, b) => a.y + a.h - b.y - b.h)) desenharPeca(x, o, 0, 0);
  x.restore(); return c;
}
