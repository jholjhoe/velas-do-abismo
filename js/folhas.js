// =====================================================================
// VELAS DO ABISMO — FOLHAS DE SPRITES DOS PERSONAGENS
// Lê uma folha 4×4 (veja FOLHA em dados.js), apaga o fundo branco e as
// linhas de grade, alinha os pés de todos os quadros e guarda o resultado.
// =====================================================================
const Folhas = {cache:{}, retratos:{}, icones:{}, CEL:192};

// Recebe uma imagem carregada e devolve um canvas limpo (4×4 quadros de CEL px).
// Uma folha mais alta que larga (proporção 4×6) é a folha de 4 direções (FOLHA.dir4).
Folhas.processar = function (img, tipo = '') {
  const C = Folhas.CEL, F = {cols:FOLHA.cols, linhas:(!tipo || tipo === 'forma') && img.naturalHeight / img.naturalWidth > 1.25 ? FOLHA.dir4.linhas : FOLHA.linhas}, out = document.createElement('canvas'); out.width = C * F.cols; out.height = C * F.linhas;
  const o = out.getContext('2d'), cw = img.naturalWidth / F.cols, ch = img.naturalHeight / F.linhas, borda = Math.max(3, Math.round(Math.min(cw, ch) * .02));
  const tmp = document.createElement('canvas'); tmp.width = tmp.height = C; const t = tmp.getContext('2d', {willReadFrequently:true});
  for (let r = 0; r < F.linhas; r++) for (let c = 0; c < F.cols; c++) {
    t.clearRect(0, 0, C, C);
    t.drawImage(img, c * cw + borda, r * ch + borda, cw - borda * 2, ch - borda * 2, 0, 0, C, C);
    const d = t.getImageData(0, 0, C, C), px = d.data, fundo = new Uint8Array(C * C), fila = [];
    const claro = k => { const i = k * 4; if (px[i + 3] < 20) return true; const mx = Math.max(px[i], px[i + 1], px[i + 2]), mn = Math.min(px[i], px[i + 1], px[i + 2]); return mn > 222 && mx - mn < 26; };
    for (let k = 0; k < C; k++) for (const q of [k, (C - 1) * C + k, k * C, k * C + C - 1]) if (!fundo[q] && claro(q)) { fundo[q] = 1; fila.push(q); }
    while (fila.length) { const q = fila.pop(), x = q % C, y = (q / C) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= C || ny >= C) continue; const n = ny * C + nx; if (!fundo[n] && claro(n)) { fundo[n] = 1; fila.push(n); } } }
    let minY = C, maxY = -1;
    for (let q = 0; q < C * C; q++) {
      if (fundo[q]) { px[q * 4 + 3] = 0; continue; }
      // borda suave: pixel claro encostado no fundo fica meio transparente
      const x = q % C, y = (q / C) | 0;
      if ((x && fundo[q - 1]) || (x < C - 1 && fundo[q + 1]) || (y && fundo[q - C]) || (y < C - 1 && fundo[q + C])) { const i = q * 4, b = (px[i] + px[i + 1] + px[i + 2]) / 3; if (b > 200) px[i + 3] = Math.min(px[i + 3], 140); }
      if (px[q * 4 + 3] > 40) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
    }
    t.putImageData(d, 0, 0);
    // pés no mesmo lugar em todos os quadros
    const desce = maxY >= 0 ? (C - 4) - maxY : 0;
    o.drawImage(tmp, c * C, r * C + desce);
  }
  return out;
};
// Folha pronta de um personagem (a enviada no navegador vem primeiro; depois a de dados.js).
Folhas.de = function (id, tipo = '') {
  const ck = id + ':' + tipo; if (ck in Folhas.cache) return Folhas.cache[ck];
  const enviada = Salvar.folhaCarregar(id, tipo), src = enviada || (tipo === 'esp' ? PID[id].especial : tipo === 'esp2' ? PID[id].especial2 : tipo === 'esp3' ? PID[id].especial3 : tipo === 'forma' ? PID[id].forma : PID[id].folha);
  if (!src) return Folhas.cache[ck] = null;
  Folhas.cache[ck] = null;
  const im = new Image(); im.onload = () => { Folhas.cache[ck] = enviada ? im : Folhas.processar(im, tipo); if (!tipo) delete Folhas.retratos[id]; if (typeof aoMudarFolha === 'function') aoMudarFolha(id); }; im.src = src;
  return null;
};
Folhas.esquecer = function (id, tipo = '') { delete Folhas.cache[id + ':' + tipo]; delete Folhas.icones[id + ':' + tipo]; if (!tipo) delete Folhas.retratos[id]; };
// Ícone quadrado da habilidade: o quadro mais cheio da folha (o do golpe), recortado e centralizado.
Folhas.icone = function (id, tipo) {
  const ck = id + ':' + tipo; if (Folhas.icones[ck]) return Folhas.icones[ck];
  const f = Folhas.de(id, tipo); if (!f) return null;
  const C = Folhas.CEL, t = document.createElement('canvas'); t.width = C * 4; t.height = C * 4; const g = t.getContext('2d', {willReadFrequently:true}); g.drawImage(f, 0, 0);
  const d = g.getImageData(0, 0, C * 4, C * 4).data; let mel = null;
  for (let i = 0; i < (tipo === 'forma' ? 4 : 16); i++) { const ox = (i & 3) * C, oy = (i >> 2) * C; let n = 0, x0 = C, x1 = -1, y0 = C, y1 = -1;
    for (let y = 0; y < C; y += 2) for (let x = 0; x < C; x += 2) if (d[((oy + y) * C * 4 + ox + x) * 4 + 3] > 60) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (n && (!mel || n > mel.n)) mel = {n, ox, oy, x0, x1, y0, y1}; }
  if (!mel) return null;
  const lado = Math.max(mel.x1 - mel.x0, mel.y1 - mel.y0) + 12, cx = mel.ox + (mel.x0 + mel.x1) / 2, cy = mel.oy + (mel.y0 + mel.y1) / 2, T = 128;
  const c = document.createElement('canvas'); c.width = c.height = T; const r = c.getContext('2d');
  const gr = r.createRadialGradient(T / 2, T / 2, 8, T / 2, T / 2, T * .75); gr.addColorStop(0, '#1c3a52'); gr.addColorStop(1, '#07121c'); r.fillStyle = gr; r.fillRect(0, 0, T, T);
  r.drawImage(t, cx - lado / 2, cy - lado / 2, lado, lado, 4, 4, T - 8, T - 8);
  return Folhas.icones[ck] = c.toDataURL('image/png');
};
// Rosto recortado do primeiro quadro, para usar como retrato quando não há "imagem".
Folhas.retrato = function (id) {
  if (Folhas.retratos[id]) return Folhas.retratos[id];
  const f = Folhas.de(id); if (!f) return null;
  const C = Folhas.CEL, t = document.createElement('canvas'); t.width = t.height = C; const g = t.getContext('2d', {willReadFrequently:true}); g.drawImage(f, 0, 0, C, C, 0, 0, C, C);
  const d = g.getImageData(0, 0, C, C).data; let minX = C, maxX = 0, minY = C;
  for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) if (d[(y * C + x) * 4 + 3] > 60) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; }
  const lado = Math.round(C * .5), cx = (minX + maxX) / 2, c = document.createElement('canvas'); c.width = c.height = 120; const r = c.getContext('2d');
  r.fillStyle = '#0f2233'; r.fillRect(0, 0, 120, 120); r.drawImage(f, cx - lado / 2, Math.max(0, minY - 4), lado, lado, 0, 0, 120, 120);
  return Folhas.retratos[id] = c.toDataURL('image/png');
};
// Quantas linhas a folha tem (4 = só de lado, 6 = quatro direções).
Folhas.linhas = f => Math.round((f.height || f.naturalHeight) / ((f.width || f.naturalWidth) / FOLHA.cols));
// Qual quadro mostrar agora. Devolve [linha, coluna, espelhar].
Folhas.quadro = function (t, agora, caido, f) {
  const F = FOLHA;
  if (f && Folhas.linhas(f) >= FOLHA.dir4.linhas) { const D = F.dir4;
    if (caido) return [D.derrota, Math.min(3, Math.floor((agora - (t.downT || agora)) / 1000 * F.fps.derrota)), true];
    if (agora - (t.atkT || 0) < 4 / F.fps.ataque * 1000) return [D.ataque, Math.min(3, Math.floor((agora - t.atkT) / 1000 * F.fps.ataque)), true];
    if (agora - (t.movT || 0) < 160) { const ori = t.ori || 'lado'; return [D[ori], Math.floor(t.anda * 2.4) % 4, ori === 'lado']; }
    return [D.parado, Math.floor(agora / 1000 * F.fps.parado) % 4, false]; }
  if (caido) return [F.derrota, Math.min(3, Math.floor((agora - (t.downT || agora)) / 1000 * F.fps.derrota)), true];
  if (agora - (t.atkT || 0) < 4 / F.fps.ataque * 1000) return [F.ataque, Math.min(3, Math.floor((agora - t.atkT) / 1000 * F.fps.ataque)), true];
  if (agora - (t.movT || 0) < 160) return [F.anda, Math.floor(t.anda * 2.4) % 4, true];
  return [F.parado, Math.floor(agora / 1000 * F.fps.parado) % 4, true];
};
const espDur = () => 16 / FOLHA.fps.especial * 1000;
// Qual animação de habilidade está tocando agora ('esp', 'esp2', 'esp3' ou '').
Folhas.tocando = function (t, caido) { if (caido) return ''; const ag = Date.now(); let qual = '', ult = -1;
  for (const [tipo, k] of [['esp', 'espT'], ['esp2', 'esp2T'], ['esp3', 'esp3T']]) { const t0 = t[k] || 0; if (ag - t0 < espDur() && t0 > ult && Folhas.de(t.id, tipo)) { ult = t0; qual = tipo; } }
  return qual; };
Folhas.desenhar = function (g, f, t, sx, sy, caido) {
  const C = Folhas.CEL, h = FOLHA.altura * 1.25, agora = Date.now(), qual = Folhas.tocando(t, caido), esp = qual && Folhas.de(t.id, qual), t0 = qual === 'esp3' ? t.esp3T : qual === 'esp2' ? t.esp2T : t.espT;
  const forma = t.buff > 0 && Folhas.de(t.id, 'forma'); if (forma && !esp) f = forma;
  const trans = forma && !caido && agora - (t.formaT || 0) < BUFF.transforma * 1000;
  let lin, col, vira = true; if (trans) { lin = 0; col = Math.min(3, Math.floor((agora - t.formaT) / (BUFF.transforma * 250))); vira = false; } else if (esp) { const i = Math.min(15, Math.floor((agora - t0) / 1000 * FOLHA.fps.especial)); lin = i >> 2; col = i & 3; f = esp; } else [lin, col, vira] = Folhas.quadro(t, agora, caido, f);
  // na forma, o quadro 1 (o da ativação) só toca na transformação: parado usa os quadros 2 a 4
  if (forma && f === forma && !esp && !trans && !caido && lin === 0) col = [1, 2, 3, 2][Math.floor(agora / 1000 * FOLHA.fps.parado) % 4];
  g.save(); g.translate(sx, sy + 8); if (vira && t.dir < 0) g.scale(-1, 1);
  if (Date.now() - (t.dorT || 0) < 120) g.filter = 'brightness(2.2)';
  g.drawImage(f, col * C, lin * C, C, C, -h / 2, -h, h, h); g.restore();
  return h;
};
