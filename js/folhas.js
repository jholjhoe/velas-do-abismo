// =====================================================================
// VELAS DO ABISMO — FOLHAS DE SPRITES DOS PERSONAGENS
// Lê uma folha 4×4 (veja FOLHA em dados.js), apaga o fundo branco e as
// linhas de grade, alinha os pés de todos os quadros e guarda o resultado.
// =====================================================================
const Folhas = {cache:{}, retratos:{}, icones:{}, extra:{}, CEL:192}; // extra: folhas prontas vindas de um pacote (arquivo .json) do repositório

// Recebe uma imagem carregada e devolve um canvas limpo (4×4 quadros de CEL px).
// Formatos: '4x4' (só de lado), '4x6' (quatro direções, mais alta que larga) e '5x5' (tudo junto; o jogador escolhe).
Folhas.processar = function (img, tipo = '', fmt = '') {
  if (!fmt) fmt = (!tipo || tipo === 'forma') && img.naturalHeight / img.naturalWidth > 1.25 ? '4x6' : '4x4';
  const M = FOLHA.modelos[fmt], C = Folhas.CEL, F = {cols:M.cols, linhas:M.linhas}, out = document.createElement('canvas'); out.width = C * F.cols; out.height = C * F.linhas; out.fmt = fmt;
  const chave = corDeFundo(img);
  const o = out.getContext('2d'), cw = img.naturalWidth / F.cols, ch = img.naturalHeight / F.linhas, borda = Math.max(3, Math.round(Math.min(cw, ch) * .02));
  const tmp = document.createElement('canvas'); tmp.width = tmp.height = C; const t = tmp.getContext('2d', {willReadFrequently:true});
  for (let r = 0; r < F.linhas; r++) for (let c = 0; c < F.cols; c++) {
    t.clearRect(0, 0, C, C);
    t.drawImage(img, c * cw + borda, r * ch + borda, cw - borda * 2, ch - borda * 2, 0, 0, C, C);
    const maxY = Folhas.limpar(t, C, chave);
    // pés no mesmo lugar em todos os quadros
    const desce = maxY >= 0 ? (C - 4) - maxY : 0;
    o.drawImage(tmp, c * C, r * C + desce);
  }
  return out;
};
// Limpa o fundo de um quadro já desenhado em t (C×C). Devolve a linha mais baixa do desenho (-1 se vazio).
Folhas.limpar = function (t, C, chave) {
  const d = t.getImageData(0, 0, C, C), px = d.data, fundo = new Uint8Array(C * C), fila = [];
  if (chave) { // fundo de cor chapada (verde, magenta…): some em qualquer lugar, até nos buracos, e a borda perde o tom da cor
    const [kr, kg, kb] = chave, fortes = [0, 1, 2].filter(j => chave[j] > 128), fracos = [0, 1, 2].filter(j => chave[j] <= 128); let minY = C, maxY = -1;
    for (let q = 0; q < C * C; q++) { const i = q * 4, dd = Math.hypot(px[i] - kr, px[i + 1] - kg, px[i + 2] - kb);
      if (dd < 80) { px[i + 3] = 0; continue; }
      if (dd < 170) { const al = (dd - 80) / 90; for (let j = 0; j < 3; j++) px[i + j] = Math.max(0, Math.min(255, (px[i + j] - (1 - al) * chave[j]) / al)); px[i + 3] = Math.round(px[i + 3] * al); }
      // tira o reflexo da cor de fundo (brilhos e auras meio transparentes ficam esverdeados sem isto)
      if (fortes.length && fracos.length) { const sp = Math.min(...fortes.map(j => px[i + j])) - Math.max(...fracos.map(j => px[i + j])); if (sp > 0) fortes.forEach(j => px[i + j] -= sp); }
      if (px[i + 3] > 40) { const y = (q / C) | 0; if (y < minY) minY = y; if (y > maxY) maxY = y; } }
    t.putImageData(d, 0, 0); return maxY;
  }
  // fundo: transparente, branco, ou a sombra cinza meio transparente desenhada no chão (só na parte de baixo)
  const claro = k => { const i = k * 4; if (px[i + 3] < 20) return true; const mx = Math.max(px[i], px[i + 1], px[i + 2]), mn = Math.min(px[i], px[i + 1], px[i + 2]); return (mn > 222 && mx - mn < 26) || (px[i + 3] < 215 && mx - mn < 18 && k / C > C * .62); };
  for (let k = 0; k < C; k++) for (const q of [k, (C - 1) * C + k, k * C, k * C + C - 1]) if (!fundo[q] && claro(q)) { fundo[q] = 1; fila.push(q); }
  while (fila.length) { const q = fila.pop(), x = q % C, y = (q / C) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= C || ny >= C) continue; const n = ny * C + nx; if (!fundo[n] && claro(n)) { fundo[n] = 1; fila.push(n); } } }
  // buracos brancos fechados (entre o braço e o corpo, entre as pernas): somem se forem branco liso de fundo;
  // partes brancas do desenho (olhos, barra da roupa) têm sombra e textura e ficam
  const branco = k => { const i = k * 4; if (px[i + 3] < 20) return false; const mx = Math.max(px[i], px[i + 1], px[i + 2]), mn = Math.min(px[i], px[i + 1], px[i + 2]); return mn > 228 && mx - mn < 20; };
  const visto = new Uint8Array(C * C);
  for (let q0 = 0; q0 < C * C; q0++) { if (fundo[q0] || visto[q0] || !branco(q0)) continue;
    const comp = [q0], pilha = [q0]; visto[q0] = 1; let puro = 0;
    while (pilha.length) { const q = pilha.pop(), x = q % C, y = (q / C) | 0; if (Math.min(px[q * 4], px[q * 4 + 1], px[q * 4 + 2]) >= 245) puro++;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= C || ny >= C) continue; const n = ny * C + nx; if (!visto[n] && !fundo[n] && branco(n)) { visto[n] = 1; pilha.push(n); comp.push(n); } } }
    const n = comp.length, pu = puro / n; // olhos e dentes são pequenos; buracos são maiores e de branco puro
    const e = (C / 192) ** 2; if ((n >= 80 * e && pu >= .3) || (n >= 40 * e && pu >= .85)) for (const q of comp) fundo[q] = 1; }
  let minY = C, maxY = -1;
  for (let q = 0; q < C * C; q++) {
    if (fundo[q]) { px[q * 4 + 3] = 0; continue; }
    // borda suave: pixel claro encostado no fundo fica meio transparente
    const x = q % C, y = (q / C) | 0;
    if ((x && fundo[q - 1]) || (x < C - 1 && fundo[q + 1]) || (y && fundo[q - C]) || (y < C - 1 && fundo[q + C])) { const i = q * 4, b = (px[i] + px[i + 1] + px[i + 2]) / 3; if (b > 200) px[i + 3] = Math.min(px[i + 3], 140); }
    if (px[q * 4 + 3] > 40) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  t.putImageData(d, 0, 0); return maxY;
};
// Rosto/busto em alta a partir da imagem original (1º quadro da folha), com fundo transparente.
Folhas.rostoDe = function (img, fmt) {
  const M = FOLHA.modelos[fmt || '4x4'], cw = img.naturalWidth / M.cols, ch = img.naturalHeight / M.linhas, C = 384, b = Math.round(Math.min(cw, ch) * .02);
  const c = document.createElement('canvas'); c.width = c.height = C; const t = c.getContext('2d', {willReadFrequently:true});
  t.drawImage(img, b, b, cw - b * 2, ch - b * 2, 0, 0, C, C); Folhas.limpar(t, C, corDeFundo(img));
  return Folhas.enquadrar(c, true);
};
// Retrato enviado pelo jogador: tira o fundo (branco ou chapado) e enquadra.
Folhas.retratoDe = function (img) {
  const C = 512, esc = Math.min(C / img.naturalWidth, C / img.naturalHeight), c = document.createElement('canvas'); c.width = c.height = C; const t = c.getContext('2d', {willReadFrequently:true});
  const w = img.naturalWidth * esc, h = img.naturalHeight * esc; t.drawImage(img, (C - w) / 2, (C - h) / 2, w, h);
  const cs = corDeFundo(img), d = t.getImageData(0, 0, 1, 1).data; if (cs || d[3] < 20 || Math.min(d[0], d[1], d[2]) > 222) Folhas.limpar(t, C, cs);
  return Folhas.enquadrar(c, false);
};
// Recorta o desenho num quadrado de 256 px; busto = só cabeça e ombros.
Folhas.enquadrar = function (c, busto) {
  const C = c.width, d = c.getContext('2d').getImageData(0, 0, C, C).data; let x0 = C, x1 = -1, y0 = C, y1 = -1;
  for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) if (d[(y * C + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  let lado, cx, top;
  if (busto) { // cabeça e ombros: a parte de cima do desenho, centrada na cabeça
    const alt = (y1 - y0) * .5; let a = C, b = -1; for (let y = y0; y < y0 + alt * .45; y++) for (let x = 0; x < C; x++) if (d[(y * C + x) * 4 + 3] > 60) { if (x < a) a = x; if (x > b) b = x; }
    lado = Math.max(alt, (b - a) * 1.25); cx = (a + b) / 2; top = y0 - lado * .06; }
  else { lado = Math.max(x1 - x0, y1 - y0) * 1.08; cx = (x0 + x1) / 2; top = (y0 + y1) / 2 - lado / 2; }
  const T = 256, o = document.createElement('canvas'); o.width = o.height = T; o.getContext('2d').drawImage(c, cx - lado / 2, top, lado, lado, 0, 0, T, T);
  return o.toDataURL('image/png');
};
// Cor de fundo chapada e saturada (chroma key), lida nos cantos da imagem; null se o fundo for branco ou transparente.
function corDeFundo(img) {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext("2d", {willReadFrequently:true}); g.drawImage(img, 0, 0, 32, 32);
  const d = g.getImageData(0, 0, 32, 32).data, cs = [0, 31, 992, 1023].map(k => [d[k * 4], d[k * 4 + 1], d[k * 4 + 2], d[k * 4 + 3]]);
  if (cs.some(p => p[3] < 200)) return null;
  const m = [0, 1, 2].map(j => cs.reduce((s, p) => s + p[j], 0) / 4);
  if (cs.some(p => Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2]) > 40)) return null;
  return Math.max(...m) - Math.min(...m) > 90 ? m : null;
}
// Folha pronta de um personagem (a enviada no navegador vem primeiro; depois a de dados.js).
Folhas.de = function (id, tipo = '') {
  const ck = id + ':' + tipo; if (ck in Folhas.cache) return Folhas.cache[ck];
  const ext = Folhas.extra[ck], enviada = Salvar.folhaCarregar(id, tipo) || (ext && ext.url), src = enviada || (tipo === 'esp' ? PID[id].especial : tipo === 'esp2' ? PID[id].especial2 : tipo === 'esp3' ? PID[id].especial3 : tipo === 'forma' ? PID[id].forma : PID[id].folha);
  if (!src) return Folhas.cache[ck] = null;
  Folhas.cache[ck] = null;
  const fmt = enviada ? (Salvar.folhaCarregar(id, tipo) ? Salvar.folhaFmt(id, tipo) : ext.fmt || '') : (!tipo ? PID[id].formato : '') || '';
  const im = new Image(); im.onload = () => { if (enviada) im.fmt = fmt; Folhas.cache[ck] = enviada ? im : Folhas.processar(im, tipo, fmt); if (!tipo) delete Folhas.retratos[id]; if (typeof aoMudarFolha === 'function') aoMudarFolha(id); }; im.src = src;
  return null;
};
Folhas.esquecer = function (id, tipo = '') { delete Folhas.cache[id + ':' + tipo]; delete Folhas.icones[id + ':' + tipo]; if (tipo === 'retrato' || tipo === 'rosto') delete Folhas.retratos[id]; if (!tipo) { delete Folhas.retratos[id]; for (const k in Folhas.icones) if (k.startsWith(id + ':')) delete Folhas.icones[k]; } };
// Modelo (formato) de uma folha pronta.
Folhas.modelo = f => FOLHA.modelos[(f && f.fmt) || ((f.height || f.naturalHeight) / (f.width || f.naturalWidth) > 1.25 ? '4x6' : '4x4')];
Folhas.linhas = f => Folhas.modelo(f).linhas;
Folhas.colunas = f => Folhas.modelo(f).cols;
// Folha e quadros de uma habilidade: a folha própria dela, ou a parte certa da folha "tudo junto".
// Ordem: folha própria da habilidade; senão os quadros dela na folha atual (a da forma, se ativa, ou a normal).
// A transformação (tipo 'forma') usa a folha normal primeiro, porque é ela que está na tela quando a forma é ativada.
Folhas.fonteHab = function (id, tipo, naForma) {
  const k = {esp:'esp', esp2:'esp2', esp3:'esp3', forma:'trans'}[tipo];
  const nela = f => { const M = f && Folhas.modelo(f); return M && M[k] ? {f, q:M[k]} : null; };
  if (tipo === 'forma') { const n = nela(Folhas.de(id)); if (n) return n; const f = Folhas.de(id, 'forma'); return f ? {f, q:Folhas.modelo(f).trans || Folhas.modelo(f).parado} : null; }
  const own = Folhas.de(id, tipo); if (own) return {f:own, q:[...Array(16).keys()]};
  return (naForma && nela(Folhas.de(id, 'forma'))) || nela(Folhas.de(id));
};
Folhas.temHab = (id, tipo, naForma) => !!Folhas.fonteHab(id, tipo, naForma);
// Ícone quadrado da habilidade: o quadro mais cheio (o do golpe), recortado e centralizado.
Folhas.icone = function (id, tipo) {
  const ck = id + ':' + tipo; if (Folhas.icones[ck]) return Folhas.icones[ck];
  const fo = Folhas.fonteHab(id, tipo); if (!fo) return null;
  const C = Folhas.CEL, cols = Folhas.colunas(fo.f), t = document.createElement('canvas'); t.width = C; t.height = C; const g = t.getContext('2d', {willReadFrequently:true});
  let mel = null;
  for (const i of fo.q) { const ox = (i % cols) * C, oy = Math.floor(i / cols) * C; g.clearRect(0, 0, C, C); g.drawImage(fo.f, ox, oy, C, C, 0, 0, C, C);
    const d = g.getImageData(0, 0, C, C).data; let n = 0, x0 = C, x1 = -1, y0 = C, y1 = -1;
    for (let y = 0; y < C; y += 2) for (let x = 0; x < C; x += 2) if (d[(y * C + x) * 4 + 3] > 60) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (n && (!mel || n > mel.n)) mel = {n, ox, oy, x0, x1, y0, y1}; }
  if (!mel) return null;
  const lado = Math.max(mel.x1 - mel.x0, mel.y1 - mel.y0) + 12, cx = mel.ox + (mel.x0 + mel.x1) / 2, cy = mel.oy + (mel.y0 + mel.y1) / 2, T = 128;
  const c = document.createElement('canvas'); c.width = c.height = T; const r = c.getContext('2d');
  const gr = r.createRadialGradient(T / 2, T / 2, 8, T / 2, T / 2, T * .75); gr.addColorStop(0, '#1c3a52'); gr.addColorStop(1, '#07121c'); r.fillStyle = gr; r.fillRect(0, 0, T, T);
  r.drawImage(fo.f, cx - lado / 2, cy - lado / 2, lado, lado, 4, 4, T - 8, T - 8);
  return Folhas.icones[ck] = c.toDataURL('image/png');
};
// Rosto recortado do primeiro quadro, para usar como retrato quando não há "imagem".
Folhas.retrato = function (id) {
  if (Folhas.retratos[id]) return Folhas.retratos[id];
  for (const t of ['retrato', 'rosto']) { const u = Salvar.folhaCarregar(id, t) || (Folhas.extra[id + ':' + t] || {}).url; if (u) return Folhas.retratos[id] = u; }
  const f = Folhas.de(id); if (!f) return null;
  const C = Folhas.CEL, t = document.createElement('canvas'); t.width = t.height = C; const g = t.getContext('2d', {willReadFrequently:true}); g.drawImage(f, 0, 0, C, C, 0, 0, C, C);
  const d = g.getImageData(0, 0, C, C).data; let minX = C, maxX = 0, minY = C;
  for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) if (d[(y * C + x) * 4 + 3] > 60) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; }
  const lado = Math.round(C * .5), cx = (minX + maxX) / 2, c = document.createElement('canvas'); c.width = c.height = 120; const r = c.getContext('2d');
  r.fillStyle = '#0f2233'; r.fillRect(0, 0, 120, 120); r.drawImage(f, cx - lado / 2, Math.max(0, minY - 4), lado, lado, 0, 0, 120, 120);
  return Folhas.retratos[id] = c.toDataURL('image/png');
};
// Qual quadro mostrar agora. Devolve [índice do quadro, espelhar].
Folhas.quadro = function (t, agora, caido, f, naForma) {
  const F = FOLHA, M = Folhas.modelo(f), vira = k => !(M.semVirar || []).includes(k);
  if (caido) { const q = M.derrota; return [q[Math.min(q.length - 1, Math.floor((agora - (t.downT || agora)) / 1000 * F.fps.derrota))], true]; }
  if (M.dor && agora - (t.dorT || 0) < 220 && agora - (t.atkT || 0) > 300) return [M.dor[0], true];
  if (agora - (t.atkT || 0) < M.ataque.length / F.fps.ataque * 1000) { const q = M.ataque; return [q[Math.min(q.length - 1, Math.floor((agora - t.atkT) / 1000 * F.fps.ataque))], true]; }
  if (agora - (t.movT || 0) < 160) { const k = M[t.ori || 'lado'] ? (t.ori || 'lado') : M.lado ? 'lado' : 'anda', q = M[k]; return [q[Math.floor(t.anda * 2.4) % q.length], vira(k)]; }
  // na sprite da forma sem quadros de transformação, o 1º quadro de "parado" é o da ativação: não se repete
  if (M.gesto) { const fase = (agora / 1000 + (t.id || '').length * 1.7) % GESTO.cada; if (fase < GESTO.dura) return [M.gesto[Math.min(M.gesto.length - 1, Math.floor(fase / GESTO.dura * M.gesto.length))], vira('parado')]; }
  const q = naForma && !M.trans && M.parado.length >= 4 ? [M.parado[1], M.parado[2], M.parado[3], M.parado[2]] : M.parado;
  return [q[Math.floor(agora / 1000 * F.fps.parado) % q.length], vira('parado')];
};
const espDur = () => 16 / FOLHA.fps.especial * 1000;
// Qual animação de habilidade está tocando agora ('esp', 'esp2', 'esp3' ou '').
Folhas.tocando = function (t, caido) { if (caido) return ''; const ag = Date.now(); let qual = '', ult = -1;
  for (const [tipo, k] of [['esp', 'espT'], ['esp2', 'esp2T'], ['esp3', 'esp3T']]) { const t0 = t[k] || 0; if (ag - t0 < espDur() && t0 > ult && Folhas.temHab(t.id, tipo, t.buff > 0)) { ult = t0; qual = tipo; } }
  return qual; };
Folhas.desenhar = function (g, f, t, sx, sy, caido) {
  const C = Folhas.CEL, h = FOLHA.altura * 1.25, agora = Date.now(), qual = Folhas.tocando(t, caido), esp = qual && Folhas.fonteHab(t.id, qual, t.buff > 0), t0 = qual === 'esp3' ? t.esp3T : qual === 'esp2' ? t.esp2T : t.espT;
  const forma = t.buff > 0 && Folhas.de(t.id, 'forma'); if (forma) f = forma;
  const trans = t.buff > 0 && !caido && agora - (t.formaT || 0) < BUFF.transforma * 1000 && Folhas.fonteHab(t.id, 'forma');
  let i, vira = true;
  if (trans) { const q = trans.q; f = trans.f; i = q[Math.min(q.length - 1, Math.floor((agora - t.formaT) / (BUFF.transforma * 1000) * q.length))]; vira = !(Folhas.modelo(f).semVirar || []).includes('parado'); }
  else if (esp) { const q = esp.q; f = esp.f; i = q[Math.min(q.length - 1, Math.floor((agora - t0) / espDur() * q.length))]; }
  else [i, vira] = Folhas.quadro(t, agora, caido, f, !!forma);
  const cols = Folhas.colunas(f), col = i % cols, lin = Math.floor(i / cols);
  g.save(); g.translate(sx, sy + 8); if (vira && t.dir < 0) g.scale(-1, 1);
  if (Date.now() - (t.dorT || 0) < 120) g.filter = 'brightness(2.2)';
  if (caido && Folhas.modelo(f).deitar) { const u = Math.min(1, (agora - (t.downT || agora)) / 400); g.translate(0, -h * .12 * u); g.rotate(-Math.PI / 2 * u); g.globalAlpha = .85; }
  g.drawImage(f, col * C, lin * C, C, C, -h / 2, -h, h, h); g.restore();
  return h;
};

// ---------------------------------------------------------------------
// Folhas dos inimigos (FOLHA_INIM em dados.js). Carregadas uma vez, limpas
// com a mesma remoção de fundo dos personagens, pés alinhados quadro a quadro.
// Folhas.inim[tipo] = {cv, corpo, icone} quando pronta; null enquanto carrega ou se não houver folha.
// ---------------------------------------------------------------------
Folhas.inim = {};
Folhas.inimigo = function (tipo) {
  if (tipo in Folhas.inim) return Folhas.inim[tipo];
  const e = INIMIGOS[tipo]; Folhas.inim[tipo] = null;
  if (!e || !e.folha) return null;
  const im = new Image();
  im.onload = () => { try { Folhas.inim[tipo] = Folhas.processarInimigo(im); } catch (err) { console.warn('Folha do inimigo', tipo, err); } if (typeof aoMudarFolhaInimigo === 'function') aoMudarFolhaInimigo(tipo); };
  im.onerror = () => console.warn('Folha do inimigo não encontrada:', e.folha);
  im.src = e.folha;
  return null;
};
Folhas.processarInimigo = function (img) {
  const F = FOLHA_INIM, C = F.cel, out = document.createElement('canvas'); out.width = C * F.cols; out.height = C * F.linhas;
  const chave = corDeFundo(img), o = out.getContext('2d'), cw = img.naturalWidth / F.cols, ch = img.naturalHeight / F.linhas, borda = Math.max(3, Math.round(Math.min(cw, ch) * .02));
  const tmp = document.createElement('canvas'); tmp.width = tmp.height = C; const t = tmp.getContext('2d', {willReadFrequently:true});
  let corpo = 0, icone = null;
  for (let r = 0; r < F.linhas; r++) for (let c = 0; c < F.cols; c++) {
    t.clearRect(0, 0, C, C);
    t.drawImage(img, c * cw + borda, r * ch + borda, cw - borda * 2, ch - borda * 2, 0, 0, C, C);
    const maxY = Folhas.limpar(t, C, chave);
    if (r === 0 && c === 0) { // 1º quadro parado: mede o corpo e faz o ícone das janelas
      const d = t.getImageData(0, 0, C, C).data; let x0 = C, x1 = -1, y0 = C, y1 = -1;
      for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) if (d[(y * C + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= 0) { corpo = y1 - y0 + 1;
        const lado = Math.max(x1 - x0, y1 - y0) * 1.08, T = 128, ic = document.createElement('canvas'); ic.width = ic.height = T;
        ic.getContext('2d').drawImage(tmp, (x0 + x1) / 2 - lado / 2, (y0 + y1) / 2 - lado / 2, lado, lado, 0, 0, T, T); icone = ic.toDataURL('image/png'); } }
    o.drawImage(tmp, c * C, r * C + (maxY >= 0 ? (C - 4) - maxY : 0)); // pés na mesma linha em todos os quadros
  }
  return {cv:out, corpo:corpo || C * .8, icone};
};
// Quadros de cada animação: os do padrão (FOLHA_INIM.quadros), trocados pelos que o inimigo tiver em "quadros" no cadastro.
// Ex.: quadros:{derrota:[16,17,18]} termina a queda no 3º quadro (o último fica na tela até sumir).
Folhas.quadrosInimigo = tipo => { const q = (INIMIGOS[tipo] || {}).quadros; return q ? {...FOLHA_INIM.quadros, ...q} : FOLHA_INIM.quadros; };
// Quadro do inimigo agora: [índice, opacidade].
Folhas.quadroInimigo = function (e, agora) {
  const F = FOLHA_INIM, Q = Folhas.quadrosInimigo(e.tipo), em = (t0, fps, q) => Math.floor((agora - t0) / 1000 * fps), q = (k, i) => Q[k][Math.min(Q[k].length - 1, i)];
  if (!e.vivo) { const i = em(e.morteT || agora, F.fps.derrota), resto = F.morte * 1000 - (agora - (e.morteT || agora)); return [q('derrota', i), Math.max(0, Math.min(1, resto / 300))]; }
  if (agora - (e.atkT || 0) < Q.ataque.length / F.fps.ataque * 1000) return [q('ataque', em(e.atkT, F.fps.ataque)), 1];
  if (agora - (e.dorT || 0) < Q.dor.length / F.fps.dor * 1000) return [q('dor', em(e.dorT, F.fps.dor)), 1];
  if (agora - (e.movT || 0) < 160) return [Q.anda[Math.floor(e.anda * 2.4) % Q.anda.length], 1];
  return [Q.parado[Math.floor(agora / 1000 * F.fps.parado + (e.hx || 0) * 1.7) % Q.parado.length], 1];
};
// Ícone (1º quadro parado, fundo transparente) ou null se a folha não existir/ainda não carregou.
Folhas.iconeInimigo = tipo => (Folhas.inimigo(tipo) || {}).icone || null;
// Já começa a carregar as folhas cadastradas.
for (const t in INIMIGOS) if (INIMIGOS[t].folha) Folhas.inimigo(t);
