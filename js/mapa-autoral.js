// =====================================================================
// VELAS DO ABISMO — MAPAS AUTORAIS (ilhas montadas com arte própria)
// Uma ilha com entrada em MAPAS_AUTORAIS (js/mapas/*.js) deixa de ser gerada no sorteio:
// o terreno vem das letras do arquivo, as colisões vêm do terreno + base dos objetos,
// e o desenho usa as imagens recortadas do atlas (img/mapas/<pasta>/...).
// Continua valendo tudo das outras ilhas: cais, 3 áreas com paliçada e portão, covil do chefe.
// Camadas: água → areia (com espuma) → grama → terra → pedra → penhascos → peças planas (doca,
// hortas, barcos) → muros. Objetos altos (casas, árvores, cercas...) entram na ordem de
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
// Texturas do chão: arquivo e recorte [x, y, l, a] em fração da imagem (só o miolo, sem bordas de outro terreno).
const MAPA_CHAO = {
  agua:  ['terreno/agua-1', [.02, .02, .96, .96]], areia: ['terreno/areia-1', [.02, .02, .96, .96]],
  grama: ['terreno/grama-1', [.02, .02, .96, .96]], grama2: ['terreno/grama-3', [.02, .02, .96, .96]],
  terra: ['terreno/trilha-cruz-1', [.36, .34, .28, .32]], pedra: ['terreno/pedra-1', [.02, .02, .96, .96]],
  rocha: ['penhascos/penhasco-areia-esq', [.05, .2, .9, .42], .9], muro: ['cercas/muro-pedra-v', [0, 0, 1, 1]]
};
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
    if (x >= 0 && y >= 0 && x < IW && y < IH && alc[k] && [B.GRAMA, B.AREIA, B.TRILHA].includes(g[k]) && zonaX(x) === z && x > ZX[z] + 1 && livre(x, y)) spawns[z].push([x + .5, y + .5]); } });
  return {i, g, th, gy:cfg.gy, spawns, autoral:cfg, chao, objs};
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
function mascaraMapa(m, teste, {limiar = .5, amp = .3, suave = .08, sem = 1, dx = 0, dy = 0} = {}) {
  const P = document.createElement('canvas'); P.width = IW; P.height = IH; const p = P.getContext('2d'), d = p.createImageData(IW, IH);
  for (let k = 0; k < IW * IH; k++) if (teste(m.chao[k], k)) { d.data[k * 4 + 3] = 255; d.data[k * 4] = d.data[k * 4 + 1] = d.data[k * 4 + 2] = 255; }
  p.putImageData(d, 0, 0);
  const F = 10, M = document.createElement('canvas'); M.width = IW * F; M.height = IH * F; const mx = M.getContext('2d');
  mx.imageSmoothingEnabled = true; mx.imageSmoothingQuality = 'high'; mx.drawImage(P, 0, 0, IW, IH, 0, 0, IW * F, IH * F);
  const md = mx.getImageData(0, 0, M.width, M.height), a = md.data;
  for (let y = 0; y < M.height; y++) for (let x = 0; x < M.width; x++) { const k = (y * M.width + x) * 4;
    const n = amp ? (ruidoI(x / F, y / F, 1.6, sem) * .65 + ruidoI(x / F, y / F, .55, sem + 9) * .35 - .5) * amp : 0;
    const v = a[k + 3] / 255 + n, t = Math.max(0, Math.min(1, (v - limiar) / suave + .5)); a[k] = a[k + 1] = a[k + 2] = 255; a[k + 3] = t * 255; }
  mx.putImageData(md, 0, 0);
  const C = document.createElement('canvas'); C.width = IW * TL; C.height = IH * TL; const c = C.getContext('2d');
  c.imageSmoothingEnabled = true; c.drawImage(M, dx, dy, IW * TL, IH * TL); return C;
}
// Pinta uma textura (ou cor) através de uma máscara no canvas do chão.
function pintarMascara(dst, masc, fonte, alfa = 1, modo = 'source-over') {
  const T = document.createElement('canvas'); T.width = dst.canvas.width; T.height = dst.canvas.height; const t = T.getContext('2d');
  if (typeof fonte === 'string') { t.fillStyle = fonte; t.fillRect(0, 0, T.width, T.height); } else { t.fillStyle = t.createPattern(fonte, 'repeat'); t.fillRect(0, 0, T.width, T.height); }
  t.globalCompositeOperation = 'destination-in'; t.drawImage(masc, 0, 0);
  dst.save(); dst.globalAlpha = alfa; dst.globalCompositeOperation = modo; dst.drawImage(T, 0, 0); dst.restore();
}
function fundoAutoral(m) {
  const cfg = m.autoral, T = {}; for (const k in MAPA_CHAO) if (!(T[k] = k === 'muro' ? (pronta(imgMapa(cfg, MAPA_CHAO.muro[0])) && MAPA_IMG[cfg.pasta + MAPA_CHAO.muro[0]]) : texturaMapa(cfg, k))) return null;
  if (m.objs.some(o => o.S.plano && !pronta(o.im))) return null;
  const C = document.createElement('canvas'); C.width = IW * TL; C.height = IH * TL; const x = C.getContext('2d');
  const terra = c => c !== '~' && c !== 'D';
  // 1. mar com água rasa perto da costa e espuma
  x.fillStyle = x.createPattern(T.agua, 'repeat'); x.fillRect(0, 0, C.width, C.height);
  pintarMascara(x, mascaraMapa(m, terra, {limiar:.12, amp:.2, suave:.5, sem:3}), '#8ff0e6', .35);
  pintarMascara(x, mascaraMapa(m, terra, {limiar:.03, amp:.1, suave:.9, sem:4}), '#0a3a5a', .18, 'source-atop');
  pintarMascara(x, mascaraMapa(m, terra, {limiar:.36, amp:.32, suave:.06, sem:5}), '#ffffff', .75);
  // 2. areia em toda a terra firme
  pintarMascara(x, mascaraMapa(m, terra, {limiar:.46, amp:.32, suave:.06, sem:5}), T.areia);
  pintarMascara(x, mascaraMapa(m, terra, {limiar:.46, amp:.32, suave:.35, sem:5}), '#6b5a3a', .12, 'source-atop');
  // 3. grama (com manchas de outra grama para quebrar a repetição), mais escura perto da mata
  const verde = c => c === ',' || c === 'F' || c === 'o' || c === 'W' || c === '^';
  const mg = mascaraMapa(m, verde, {limiar:.5, amp:.45, suave:.1, sem:7}); pintarMascara(x, mg, T.grama);
  const manchas = mascaraMapa(m, (c, k) => verde(c) && ruidoI(k % IW, (k / IW) | 0, 4, 11) > .55, {limiar:.5, amp:.5, suave:.3, sem:12});
  pintarMascara(x, manchas, T.grama2, .7);
  pintarMascara(x, mascaraMapa(m, c => c === 'F', {limiar:.4, amp:.3, suave:.4, sem:8}), '#1d3a12', .38);
  // 4. terra (trilhas, portões e arena) e 5. calçamento de pedra
  pintarMascara(x, mascaraMapa(m, c => c === ':' || c === 'G' || c === 'A' || c === '=', {limiar:.5, amp:.35, suave:.1, sem:13}), T.terra);
  pintarMascara(x, mascaraMapa(m, c => c === 'A', {limiar:.5, amp:.25, suave:.3, sem:14}), '#3a1e10', .28);
  pintarMascara(x, mascaraMapa(m, c => c === '=', {limiar:.52, amp:.28, suave:.08, sem:15}), T.pedra);
  // 6. penhascos: face de rocha, sombra embaixo, borda de grama por cima
  const pen = c => c === '^';
  pintarMascara(x, mascaraMapa(m, pen, {limiar:.5, amp:.2, suave:.25, sem:16, dy:26}), '#000', .35);
  pintarMascara(x, mascaraMapa(m, pen, {limiar:.45, amp:.18, suave:.05, sem:16, dy:8}), T.rocha);
  pintarMascara(x, mascaraMapa(m, pen, {limiar:.45, amp:.18, suave:.05, sem:16, dy:8}), '#2a1a0a', .2, 'source-atop');
  const linhaTopo = (c, k) => c === '^' && m.chao[k - IW] !== '^';
  pintarMascara(x, mascaraMapa(m, linhaTopo, {limiar:.6, amp:.4, suave:.05, sem:17, dy:-18}), '#16300c', .45);
  pintarMascara(x, mascaraMapa(m, linhaTopo, {limiar:.6, amp:.4, suave:.05, sem:17, dy:-22}), T.grama);
  // 7. luz e sombra suaves para não parecer tudo igual
  pintarMascara(x, mascaraMapa(m, (c, k) => terra(c) && ruidoI(k % IW, (k / IW) | 0, 6, 21) > .58, {limiar:.5, amp:.4, suave:.8, sem:22}), '#fff3c4', .08);
  // 8. muros das paliçadas (pedra empilhada)
  const mu = T.muro, mw = mu.naturalWidth * MAPA_ESC, mh = mu.naturalHeight * MAPA_ESC;
  PALICADA_X.forEach(px => { for (let y = 0; y < IH; y++) { if (m.chao[y * IW + px] !== 'W') continue; let y1 = y; while (y1 + 1 < IH && m.chao[(y1 + 1) * IW + px] === 'W') y1++;
    const alt = (y1 - y + 1) * TL, n = Math.max(1, Math.round(alt / mh)), h = alt / n; for (let k = 0; k < n; k++) x.drawImage(mu, px * TL + (TL - mw) / 2, y * TL + k * h - 6, mw, h + 8); y = y1; } });
  // 9. peças planas: doca, hortas, barcos
  for (const o of m.objs) if (o.S.plano) desenharPeca(x, o, 0, 0);
  return C;
}
// Desenha uma peça com a base alinhada ao fundo do seu retângulo em blocos.
function retPeca(o) { const e = o.S.esc || MAPA_ESC, w = o.im.naturalWidth * e, h = o.im.naturalHeight * e, cx = (o.x + o.w / 2) * TL, by = (o.y + o.h) * TL + (o.S.dy || 0); return {x:cx - w / 2, y:by - h, w, h}; }
function desenharPeca(g, o, ox, oy, alfa) {
  if (!pronta(o.im)) return; const r = retPeca(o);
  if (alfa) { g.save(); g.globalAlpha = alfa; }
  g.drawImage(o.im, r.x - ox, r.y - oy, r.w, r.h);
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
