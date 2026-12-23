// =====================================================================
// VELAS DO ABISMO — DESENHO DAS ILHAS (blocos, árvores, tripulação)
// =====================================================================
const TL = 40; // tamanho do bloco na tela
const DI = {fundo:{}, objs:{}, mini:{}};
// Textos do canvas: Cinzel (placas, nomes de área, avisos, falas) e Inter (números, nomes e níveis), ambas locais.
// O chão é desenhado uma vez e guardado: quando as fontes terminam de carregar, os chãos já guardados são refeitos.
if (document.fonts) Promise.all(['600 15px Cinzel', '700 15px Cinzel', '600 12px Inter', '700 20px Inter', '500 16px Inter'].map(f => document.fonts.load(f))).then(() => { for (const k in DI.fundo) delete DI.fundo[k]; }).catch(() => {});
function sombraCor(hex, f) { return escurecer(hex, f); }

// Desenha o chão inteiro da ilha uma vez (água, areia, grama, trilha, cais, muros).
function fundoIlha(m, Z = TL) {
  const ck = m.i + ':' + Z; if (DI.fundo[ck]) return DI.fundo[ck];
  if (m.autoral) { const f = Z === TL ? (m._fundo || (m._fundo = fundoAutoral(m))) : miniAutoral(m, Z); if (f) return DI.fundo[ck] = f; }
  const c = document.createElement('canvas'); c.width = IW * Z; c.height = IH * Z; const x = c.getContext('2d'), th = m.th;
  x.scale(Z / 40, Z / 40); Z = 40;
  const R = (a, b, k) => hashI(a, b, k + m.i * 3), q = Z / 40;
  x.save();
  for (let y = 0; y < IH; y++) for (let X = 0; X < IW; X++) {
    const t = m.g[y * IW + X], px = X * Z, py = y * Z;
    const chao = t >= B.PENHASCO ? B.GRAMA : t === B.ARVORE || t === B.PEDRA ? (tipoVizinho(m, X, y) === B.AREIA ? B.AREIA : B.GRAMA) : t;
    if (chao === B.AGUA) { const g = x.createLinearGradient(0, py, 0, py + Z); g.addColorStop(0, th.agua); g.addColorStop(1, th.agua2); x.fillStyle = g; x.fillRect(px, py, Z, Z);
      if (R(X, y, 1) < .25) { x.strokeStyle = '#ffffff30'; x.lineWidth = 2; x.beginPath(); x.moveTo(px + 6, py + 20); x.quadraticCurveTo(px + 14, py + 14, px + 22, py + 20); x.stroke(); } }
    else if (chao === B.AREIA) { x.fillStyle = th.areia; x.fillRect(px, py, Z, Z); x.fillStyle = sombraCor(th.areia, .9); for (let k = 0; k < 4; k++) x.fillRect(px + R(X, y, k) * 36, py + R(y, X, k) * 36, 3, 2); }
    else if (chao === B.GRAMA) { x.fillStyle = (X + y) % 2 ? th.chao : th.chao2; x.fillRect(px, py, Z, Z); x.strokeStyle = sombraCor(th.chao, .75); x.lineWidth = 2; x.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const a = px + R(X, y, k + 4) * 34 + 3, b = py + R(y, X, k + 4) * 32 + 6; x.beginPath(); x.moveTo(a, b); x.lineTo(a - 2, b - 5); x.moveTo(a + 3, b); x.lineTo(a + 4, b - 6); x.stroke(); } }
    else if (chao === B.TRILHA) { x.fillStyle = th.trilha; x.fillRect(px, py, Z, Z); x.fillStyle = sombraCor(th.trilha, .85); for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(px + R(X, y, k + 8) * 36 + 2, py + R(y, X, k + 8) * 36 + 2, 4, 2.5, 0, 0, 7); x.fill(); } }
    else if (chao === B.ARENA) { x.fillStyle = sombraCor(th.trilha, .8); x.fillRect(px, py, Z, Z); x.strokeStyle = sombraCor(th.trilha, .6); x.lineWidth = 1; x.strokeRect(px + 1, py + 1, Z - 2, Z - 2); }
    else if (chao === B.CAIS) { x.fillStyle = th.agua2; x.fillRect(px, py, Z, Z); x.fillStyle = '#8a5a32'; x.fillRect(px, py + 2, Z, Z - 4); x.strokeStyle = '#5a3a1e'; x.lineWidth = 2; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(px + k * 10, py + 2); x.lineTo(px + k * 10, py + Z - 2); x.stroke(); } }
    else if (chao === B.ROCHA || chao === B.PORTAO) {
      x.fillStyle = th.chao2; x.fillRect(px, py, Z, Z);
      if (chao === B.ROCHA) { x.fillStyle = th.rocha; x.beginPath(); x.roundRect(px + 2, py + 2, Z - 4, Z - 4, 8); x.fill(); x.fillStyle = sombraCor(th.rocha, .7); x.fillRect(px + 2, py + Z * .6, Z - 4, Z * .4 - 2); x.fillStyle = sombraCor(th.rocha, 1.25); x.fillRect(px + 6, py + 6, 12, 5); }
      else { x.fillStyle = th.trilha; x.fillRect(px, py, Z, Z); }
    }
    // borda de areia molhada junto da água
    if (chao !== B.AGUA && chao !== B.CAIS) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (tipoI(m, X + dx, y + dy) === B.AGUA) { x.fillStyle = '#ffffff55'; x.fillRect(px + (dx > 0 ? Z - 3 : 0), py + (dy > 0 ? Z - 3 : 0), dx ? 3 : Z, dy ? 3 : Z); }
  }
  // placas das áreas
  x.font = '700 15px Cinzel, serif'; x.textAlign = 'center';
  x.restore(); return DI.fundo[ck] = c;
}
function tipoVizinho(m, X, y) { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = tipoI(m, X + dx, y + dy); if (t === B.AREIA || t === B.GRAMA) return t; } return B.GRAMA; }

// Árvores e pedras são mais altas que um bloco e entram na ordem de desenho junto com os personagens.
function objIlha(t, th, v) {
  const k = t + th.arvore + v; if (DI.objs[k]) return DI.objs[k];
  const c = document.createElement('canvas'); c.width = 64; c.height = 80; const x = c.getContext('2d');
  x.fillStyle = '#0004'; x.beginPath(); x.ellipse(32, 74, 18, 5, 0, 0, 7); x.fill(); x.lineWidth = 2.2; x.strokeStyle = '#10201a';
  if (t === B.ARVORE) {
    if (th.arvore === 'palmeira') {
      x.strokeStyle = '#6a4a2a'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(32, 74); x.quadraticCurveTo(26 + v * 3, 46, 34, 22); x.stroke();
      x.strokeStyle = '#4a3218'; x.lineWidth = 1.5; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(26 + v, 70 - i * 8); x.lineTo(34 + v, 68 - i * 8); x.stroke(); }
      x.fillStyle = th.copa; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + v; x.save(); x.translate(34, 22); x.rotate(a); x.beginPath(); x.ellipse(16, 0, 18, 5, .25, 0, 7); x.fill(); x.restore(); }
      x.fillStyle = '#7a4a1a'; x.beginPath(); x.arc(32, 25, 3.5, 0, 7); x.arc(37, 25, 3.5, 0, 7); x.fill();
    } else if (th.arvore === 'selva') {
      x.fillStyle = '#3a2a18'; x.fillRect(29, 44, 7, 30);
      for (const [a, b, r, f] of [[32, 34, 22, .8], [20, 40, 14, .9], [44, 40, 14, .9], [32, 22, 16, 1.1]]) { x.fillStyle = sombraCor(th.copa, f); x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.stroke(); }
      x.fillStyle = sombraCor(th.copa, 1.4); x.beginPath(); x.arc(26, 18, 5, 0, 7); x.fill();
      if (v === 2) { x.fillStyle = '#ff5d8a'; x.beginPath(); x.arc(42, 36, 3, 0, 7); x.fill(); }
    } else {
      x.strokeStyle = '#1e1a18'; x.lineCap = 'round'; x.lineWidth = 6; x.beginPath(); x.moveTo(32, 74); x.lineTo(32, 36); x.stroke(); x.lineWidth = 3;
      for (const [a, b, c2, d] of [[32, 50, 16, 34], [32, 44, 50, 26], [32, 36, 22, 14], [32, 38, 42, 12]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c2) / 2, b - 12, c2 + v, d); x.stroke(); }
      if (v === 1) { x.fillStyle = '#7ff0d8'; x.beginPath(); x.arc(44, 26, 2.5, 0, 7); x.fill(); }
    }
  } else {
    x.fillStyle = th.rocha; x.beginPath(); x.moveTo(12, 72); x.lineTo(16, 54); x.lineTo(28, 46); x.lineTo(40, 48); x.lineTo(50, 58); x.lineTo(52, 72); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = sombraCor(th.rocha, 1.3); x.beginPath(); x.ellipse(26, 54, 7, 3, -.4, 0, 7); x.fill();
  }
  return DI.objs[k] = c;
}

// Minimapa da ilha inteira
function miniIlha(m) {
  if (DI.mini[m.i]) return DI.mini[m.i];
  if (m.autoral) { const f = miniAutoral(m, 3); if (f) return DI.mini[m.i] = f; }
  const c = document.createElement('canvas'); c.width = IW * 3; c.height = IH * 3; const x = c.getContext('2d'), th = m.th;
  const cor = {[B.AGUA]:th.agua2, [B.AREIA]:th.areia, [B.GRAMA]:th.chao, [B.TRILHA]:th.trilha, [B.CAIS]:'#8a5a32', [B.ROCHA]:th.rocha, [B.PORTAO]:'#c9952a', [B.ARVORE]:th.copa, [B.PEDRA]:th.rocha, [B.ARENA]:'#7a2a2a', [B.PENHASCO]:'#7a5a3a', [B.OBJ]:'#8a5a32'};
  for (let y = 0; y < IH; y++) for (let X = 0; X < IW; X++) { x.fillStyle = cor[m.g[y * IW + X]]; x.fillRect(X * 3, y * 3, 3, 3); }
  return DI.mini[m.i] = c;
}
function desenharMini(cv) {
  const S = Motor.S, m = Ilha.m, g = cv.getContext('2d'); if (!m) { g.clearRect(0, 0, cv.width, cv.height); return; }
  g.drawImage(miniIlha(m), 0, 0);
  if (!m.unico) PALICADA_X.forEach((px, k) => { if (!zonaAberta(S, S.ilha, k + 1)) { g.fillStyle = '#ff5d5d'; g.fillRect(px * 3, (m.gy[k] - 1) * 3, 3, 9); } });
  for (const e of Ilha.ents) if (e.vivo) { g.fillStyle = e.chefe ? '#ffc53d' : '#ff5d5d'; g.fillRect(e.x * 3 - 1.5, e.y * 3 - 1.5, e.chefe ? 5 : 3, e.chefe ? 5 : 3); }
  const L = Ilha.lider; if (L) { g.fillStyle = '#fff'; g.fillRect(L.x * 3 - 2.5, L.y * 3 - 2.5, 5, 5); g.strokeStyle = '#000'; g.strokeRect(L.x * 3 - 2.5, L.y * 3 - 2.5, 5, 5); }
}

// Personagem no mapa: retrato redondo sobre um corpinho na cor da roupa.
function desenharMembro(g, t, sx, sy, tm, lider, alvoSel) {
  const p = PID[t.id], im = imgAliado(t.id), bob = Math.sin(t.anda * 3) * 2.5, s = 50, fo = Folhas.de(t.id) || (t.buff > 0 && Folhas.de(t.id, 'forma')) || (Folhas.tocando(t, t.down) && Folhas.fonteHab(t.id, Folhas.tocando(t, t.down), t.buff > 0).f);
  if (fo) { // folha de sprites própria
    g.save(); g.fillStyle = '#0005'; g.beginPath(); g.ellipse(sx, sy + 4, 18, 6, 0, 0, 7); g.fill();
    if (lider && !t.down) { g.strokeStyle = '#ffd166'; g.lineWidth = 2; g.beginPath(); g.ellipse(sx, sy + 4, 22, 8, 0, 0, 7); g.stroke(); } g.restore();
    const h = Folhas.desenhar(g, fo, t, sx, sy, t.down);
    if (!t.down) { const w = 40, hy = sy - h + 10; g.fillStyle = '#000a'; g.fillRect(sx - w / 2, hy, w, 5); g.fillStyle = t.hp / t.max > .35 ? '#5fd08a' : '#ff8a3d'; g.fillRect(sx - w / 2, hy, w * Math.max(0, t.hp / t.max), 5); g.fillStyle = '#ffd166'; g.fillRect(sx - w / 2, hy + 6, w * (1 - Math.max(0, t.sk) / t.skMax), 2); }
    return;
  }
  g.save(); if (t.down) g.globalAlpha = .4;
  g.fillStyle = '#0005'; g.beginPath(); g.ellipse(sx, sy + 4, 16, 6, 0, 0, 7); g.fill();
  if (lider) { g.strokeStyle = '#ffd166'; g.lineWidth = 2; g.beginPath(); g.ellipse(sx, sy + 4, 20, 8, 0, 0, 7); g.stroke(); }
  // corpo
  const roupa = p.visual?.roupa || '#555', pe = Math.sin(t.anda * 6) * 4;
  g.fillStyle = '#2a1a10'; g.fillRect(sx - 8 + pe * .5, sy - 8, 6, 10); g.fillRect(sx + 2 - pe * .5, sy - 8, 6, 10);
  g.fillStyle = roupa; g.beginPath(); g.roundRect(sx - 13, sy - 30 + bob * .3, 26, 26, 8); g.fill();
  // cabeça (retrato)
  const hy = sy - 44 + bob;
  g.save(); g.beginPath(); g.arc(sx, hy, s / 2 - 4, 0, 7); g.closePath(); g.fillStyle = '#0f2233'; g.fill(); g.clip();
  if (im.complete && im.naturalWidth) { g.translate(sx, hy); g.scale(t.dir < 0 ? -1 : 1, 1); g.drawImage(im, -s / 2, -s / 2 + 4, s, s); }
  g.restore();
  g.strokeStyle = RAR[tierDe(p.id)].cor; g.lineWidth = 2.5; g.beginPath(); g.arc(sx, hy, s / 2 - 4, 0, 7); g.stroke();
  // vida
  const w = 40; g.fillStyle = '#000a'; g.fillRect(sx - w / 2, hy - 30, w, 5); g.fillStyle = t.hp / t.max > .35 ? '#5fd08a' : '#ff8a3d'; g.fillRect(sx - w / 2, hy - 30, w * Math.max(0, t.hp / t.max), 5);
  if (!t.down) { g.fillStyle = '#ffd166'; g.fillRect(sx - w / 2, hy - 24, w * (1 - Math.max(0, t.sk) / t.skMax), 2); }
  g.restore();
}
// Inimigo com folha de sprites (FOLHA_INIM): animado, virado pela direção, corpo com a altura cadastrada.
function desenharInimigoFolha(g, e, fo, sx, sy, sel) {
  const F = FOLHA_INIM, C = F.cel, agora = Date.now(), alt = (INIMIGOS[e.tipo].altura || 90) * (e.chefe ? F.chefe : 1), k = alt / fo.corpo, [i, alfa] = Folhas.quadroInimigo(e, agora);
  if (alfa <= 0) return;
  const rx = Math.max(16, alt * .2);
  g.save(); g.globalAlpha = alfa;
  g.fillStyle = '#0005'; g.beginPath(); g.ellipse(sx, sy + 4, rx, rx * .32, 0, 0, 7); g.fill();
  if (sel && e.vivo) { g.strokeStyle = '#ff5d5d'; g.lineWidth = 2.5; g.setLineDash([6, 4]); g.beginPath(); g.ellipse(sx, sy + 4, rx * 1.25, rx * .42, 0, 0, 7); g.stroke(); g.setLineDash([]); }
  if (e._dor > 0) g.filter = 'brightness(1.8)';
  // a folha olha para a direita: espelha quando o inimigo anda/ataca para a esquerda
  g.translate(sx, sy + 5); if (e.dir < 0) g.scale(-1, 1);
  g.drawImage(fo.cv, (i % F.cols) * C, Math.floor(i / F.cols) * C, C, C, -C * k / 2, -(C - 4) * k, C * k, C * k);
  g.restore();
  if (!e.vivo) return;
  const w = e.chefe ? 90 : 48, y = sy - alt - 6;
  g.save(); g.fillStyle = '#000a'; g.fillRect(sx - w / 2, y, w, 5); g.fillStyle = '#ff5d5d'; g.fillRect(sx - w / 2, y, w * Math.max(0, e.hp / e.max), 5);
  if (e.chefe || sel || e.aggro) { g.font = `600 ${e.chefe ? 13 : 12}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#06111b'; const tx = `${INIMIGOS[e.tipo].nome} · nv ${e.nivel}`; g.strokeText(tx, sx, y - 4); g.fillStyle = e.chefe ? '#ffd166' : '#fff'; g.fillText(tx, sx, y - 4); }
  g.restore();
}
function desenharInimigo(g, e, sx, sy, tm, sel) {
  const fo = Folhas.inimigo(e.tipo); if (fo) return desenharInimigoFolha(g, e, fo, sx, sy, sel);
  if (!e.vivo) return;
  const im = imgInimigo(e.tipo), s = e.chefe ? 110 : 60, bob = Math.sin(e.anda * 3 + tm) * 2;
  g.save();
  g.fillStyle = '#0005'; g.beginPath(); g.ellipse(sx, sy + 4, s * .32, s * .1, 0, 0, 7); g.fill();
  if (sel) { g.strokeStyle = '#ff5d5d'; g.lineWidth = 2.5; g.setLineDash([6, 4]); g.beginPath(); g.ellipse(sx, sy + 4, s * .4, s * .14, 0, 0, 7); g.stroke(); g.setLineDash([]); }
  if (e._dor > 0) g.filter = 'brightness(1.8)';
  if (im.complete && im.naturalWidth) { g.translate(sx, sy - s / 2 + 6 + bob); g.scale(e.dir > 0 ? -1 : 1, 1); g.drawImage(im, -s / 2, -s / 2, s, s); }
  g.restore();
  // nome, nível e vida
  const w = e.chefe ? 90 : 48, y = sy - s - 4;
  g.save(); g.fillStyle = '#000a'; g.fillRect(sx - w / 2, y, w, 5); g.fillStyle = '#ff5d5d'; g.fillRect(sx - w / 2, y, w * Math.max(0, e.hp / e.max), 5);
  if (e.chefe || sel || e.aggro) { g.font = `600 ${e.chefe ? 13 : 12}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#06111b'; const tx = `${INIMIGOS[e.tipo].nome} · nv ${e.nivel}`; g.strokeText(tx, sx, y - 4); g.fillStyle = e.chefe ? '#ffd166' : '#fff'; g.fillText(tx, sx, y - 4); }
  g.restore();
}
function desenharBarcoAtracado(g, ox, oy, S) {
  const im = imagemDe('navio:' + JSON.stringify(S.barco), Arte.navio(S.barco, 300)); if (!(im.complete && im.naturalWidth)) return;
  const x = 2.6 * TL - ox, y = 22.9 * TL - oy, w = 150, h = 110, bob = Math.sin(performance.now() / 600) * 3;
  g.save(); g.translate(x, y + bob); g.drawImage(im, -w / 2, -h * .88, w, h); g.restore();
}

// Câmera presa à ilha, seguindo o líder.
const CAM = {x:0, y:0, zoom:1};
function desenharIlha(cv, g, dt) {
  const S = Motor.S, m = Ilha.m, dpr = cv._dpr || 1, vw = cv.width / dpr, vh = cv.height / dpr, tm = performance.now() / 1000;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!m) return;
  const L = Ilha.lider, prende = (c, tot, v) => tot <= v ? (tot - v) / 2 : Math.max(0, Math.min(tot - v, c));
  const alvoX = prende(L.x * TL - vw / 2, IW * TL, vw), alvoY = prende(L.y * TL - vh / 2, IH * TL, vh);
  CAM.x += (alvoX - CAM.x) * Math.min(1, dt * 6); CAM.y += (alvoY - CAM.y) * Math.min(1, dt * 6);
  if (Math.abs(alvoX - CAM.x) > vw) { CAM.x = alvoX; CAM.y = alvoY; }
  const ox = Math.round(CAM.x), oy = Math.round(CAM.y);
  g.fillStyle = m.th.agua2; g.fillRect(0, 0, vw, vh);
  g.drawImage(fundoIlha(m), -ox, -oy);
  // brilho da água (ilhas autorais: água animada com as peças do atlas)
  if (m.autoral && m._fundo) aguaAnimada(g, m, ox, oy, vw, vh, tm);
  else { g.fillStyle = '#ffffff10'; for (let k = 0; k < 14; k++) { const wx = ((k * 173 + tm * 20) % (IW * TL)) - ox, wy = ((k * 97) % (IH * TL)) - oy; if (tipoI(m, Math.floor((wx + ox) / TL), Math.floor((wy + oy) / TL)) === B.AGUA) g.fillRect(wx, wy, 18, 2); } }
  // paliçadas fechadas / abertas (mapa único não tem)
  if (!m.unico) PALICADA_X.forEach((px, k) => { const aberto = zonaAberta(S, S.ilha, k + 1);
    for (let d = -1; d <= 1; d++) { const sx = px * TL - ox, sy = (m.gy[k] + d) * TL - oy;
      if (!aberto) { g.fillStyle = '#6a4220'; for (let j = 0; j < 4; j++) { g.fillRect(sx + j * 10 + 1, sy - 8, 8, TL + 6); g.beginPath(); g.moveTo(sx + j * 10 + 1, sy - 8); g.lineTo(sx + j * 10 + 5, sy - 15); g.lineTo(sx + j * 10 + 9, sy - 8); g.fill(); } g.fillStyle = '#3a2410'; g.fillRect(sx, sy + 8, TL, 4); }
      else { g.fillStyle = '#6a422088'; g.fillRect(sx, sy + TL - 6, TL, 4); } }
    if (!aberto) { const sx = px * TL - ox + TL / 2, sy = (m.gy[k] - 2) * TL - oy; g.font = '600 12px Inter, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#06111b';
      const txt = `${zonasDe(S, S.ilha)[k]}/${EQ.zonaMeta}`; g.strokeText(txt, sx, sy); g.fillStyle = '#ffd166'; g.fillText(txt, sx, sy); } });
  desenharBarcoAtracado(g, ox, oy, S);
  // objetos e personagens em ordem de altura
  const x0 = Math.floor(ox / TL) - 1, y0 = Math.floor(oy / TL) - 1, x1 = x0 + Math.ceil(vw / TL) + 2, y1 = y0 + Math.ceil(vh / TL) + 3, lista = [];
  if (m.autoral && m._fundo) for (const p of pecasVisiveis(m, ox, oy, vw, vh, L)) lista.push({y:p.y, d:() => desenharPeca(g, p.o, ox, oy, p.alfa)});
  for (let y = Math.max(0, y0); y <= Math.min(IH - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(IW - 1, x1); x++) { const t = m.g[y * IW + x]; if (m.autoral && m._fundo && (t === B.ARVORE || t === B.OBJ || t === B.PEDRA)) continue; if (t === B.ARVORE || t === B.PEDRA) { const im = objIlha(t, m.th, Math.floor(hashI(x, y, 5) * 3)); lista.push({y:y + .9, d:() => g.drawImage(im, x * TL - ox - 12, y * TL - oy - 44)}); } }
  for (const e of Ilha.ents) if ((e.vivo || (e.morteT && Date.now() - e.morteT < FOLHA_INIM.morte * 1000 && Folhas.inimigo(e.tipo))) && e.x > x0 - 2 && e.x < x1 + 2 && e.y > y0 - 2 && e.y < y1 + 3) { if (e._dor > 0) e._dor -= dt; lista.push({y:e.y, d:() => desenharInimigo(g, e, e.x * TL - ox, e.y * TL - oy, tm, e === Ilha.alvo)}); }
  if (L && (!L.down || (Ilha.nocaute > 0 && Folhas.de(L.id)))) lista.push({y:L.y, d:() => desenharMembro(g, L, L.x * TL - ox, L.y * TL - oy, tm, true)});
  lista.sort((a, b) => a.y - b.y).forEach(o => o.d());
  // nomes das áreas no chão (mapa único não tem)
  g.font = '700 14px Cinzel, serif'; g.textAlign = 'center';
  if (!m.unico) m.th.zonas.forEach((n, z) => { const cx = (z < 3 ? (ZX[z] + (z < 2 ? ZX[z + 1] : ZX[3])) / 2 : ARENA_POS.x) * TL - ox, cy = 3.2 * TL - oy; if (z === 3) return; g.lineWidth = 4; g.strokeStyle = '#06111bcc'; g.strokeText(`Área ${z + 1} · ${n}`, cx, cy); g.fillStyle = '#f3e7cf'; g.fillText(`Área ${z + 1} · ${n}`, cx, cy); });
  Efeitos.desenhar(g, dt, vw, vh, ox, oy);
  // destino do toque
  if (Ilha.cam.length) { const [tx, ty] = Ilha.cam[Ilha.cam.length - 1]; g.strokeStyle = '#ffd166aa'; g.lineWidth = 2; g.strokeRect(Math.floor(tx) * TL - ox + 6, Math.floor(ty) * TL - oy + 6, TL - 12, TL - 12); }
  if (Ilha.nocaute > 0) { g.fillStyle = Ilha.nocaute > 1.6 ? '#0003' : '#000a'; g.fillRect(0, 0, vw, vh); g.fillStyle = '#ff8a8a'; g.font = '700 26px Cinzel, serif'; g.fillText('A tripulação caiu! Voltando ao cais…', vw / 2, vh / 2); }
}

// Visão geral da ilha (aba Mapa): chão pequeno + árvores em pontos + marcações das áreas.
function visaoIlha(i, S) {
  const m = gerarIlha(i), Z = 12, c = document.createElement('canvas'); c.width = IW * Z; c.height = IH * Z; const x = c.getContext('2d');
  x.drawImage(fundoIlha(m, Z), 0, 0);
  if (!(m.autoral && m._fundo)) for (let y = 0; y < IH; y++) for (let X = 0; X < IW; X++) { const t = m.g[y * IW + X]; if (t === B.ARVORE) { x.fillStyle = sombraCor(m.th.copa, .9); x.beginPath(); x.arc(X * Z + 6, y * Z + 6, 5.5, 0, 7); x.fill(); } else if (t === B.PEDRA) { x.fillStyle = m.th.rocha; x.fillRect(X * Z + 2, y * Z + 3, 8, 7); } }
  // áreas fechadas ficam na neblina
  const atual = i === S.ilha;
  if (m.unico) { if (i > S.liberada) { x.fillStyle = '#06111b99'; x.fillRect(0, 0, IW * Z, IH * Z); } }
  else [0, 1, 2, 3].forEach(z => { if (zonaAberta(S, i, z) && i <= S.liberada) return; const x0 = (z ? PALICADA_X[z - 1] + 1 : ZX[0]) * Z, x1 = (z < 3 ? PALICADA_X[z] : IW) * Z; x.fillStyle = '#06111b99'; x.fillRect(x0, 0, x1 - x0, IH * Z); });
  if (!m.unico) PALICADA_X.forEach((px, k) => { const ab = zonaAberta(S, i, k + 1); x.fillStyle = ab ? '#c9952a' : '#ff5d5d'; x.fillRect(px * Z, (m.gy[k] - 1) * Z, Z, 3 * Z); });
  if (!m.unico) x.font = '700 22px serif', x.textAlign = 'center', x.fillStyle = '#ffd166', x.fillText('☠', ARENA_POS.x * Z, ARENA_POS.y * Z + 8);
  const nav = imagemDe('navio:' + JSON.stringify(S.barco), Arte.navio(S.barco, 300)); if (nav.complete && nav.naturalWidth) x.drawImage(nav, 0, 17 * Z, 75, 55);
  if (atual && Ilha.lider && !S.viagem) { const L = Ilha.lider; x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 2; x.beginPath(); x.arc(L.x * Z, L.y * Z, 6, 0, 7); x.fill(); x.stroke(); }
  return c;
}
