// =====================================================================
// VELAS DO ABISMO — ANIMAÇÕES DE PODER
// Cada tipo de poder (PODERES[k].anim em dados.js) tem um desenho aqui.
// Para trocar por arte sua: em dados.js, ponha em PODERES[k].efeito uma
// folha de sprites horizontal (quadros quadrados lado a lado). Ela é
// tocada sobre o alvo no lugar do desenho.
// =====================================================================
const Efeitos = {lista:[], folhas:{}};
const ease = t => 1 - (1 - t) * (1 - t);
const lerp = (a, b, t) => a + (b - a) * t;

function folhaDe(k) {
  const src = PODERES[k] && PODERES[k].efeito; if (!src) return null;
  if (!Efeitos.folhas[src]) { const im = new Image(); im.src = src; Efeitos.folhas[src] = im; }
  const im = Efeitos.folhas[src]; return im.complete && im.naturalWidth ? im : null;
}

// a, b: {x,y}; dur em segundos; skill = versão grande
Efeitos.novo = function (poder, a, b, skill) {
  const P = PODERES[poder]; if (!P) return;
  Efeitos.lista.push({poder, P, a, b, t:0, dur:(skill ? .85 : .5) * (P.anim === 'corrente' ? 1.2 : 1), skill, seed:Math.random() * 1000});
};
// Balão de fala sobre o personagem (nome do golpe).
Efeitos.fala = function (x, y, txt) { Efeitos.lista = Efeitos.lista.filter(e => !e.fala); Efeitos.lista.push({fala:txt, a:{x, y}, t:0, dur:1.7}); };
function desenharFala(g, e, t) {
  const sobe = Math.min(1, t * 6), al = t > .8 ? (1 - t) / .2 : 1; g.save(); g.globalAlpha = al * sobe; g.font = '700 17px Cinzel, serif';
  const w = g.measureText(e.fala).width + 22, h = 30, x = e.a.x - w / 2, y = e.a.y - 118 - 8 * sobe;
  g.fillStyle = '#fffdf6'; g.strokeStyle = '#1a2633'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, w, h, 12); g.moveTo(e.a.x - 7, y + h); g.lineTo(e.a.x, y + h + 10); g.lineTo(e.a.x + 7, y + h); g.fill(); g.stroke();
  g.fillStyle = '#fffdf6'; g.fillRect(e.a.x - 6, y + h - 3, 12, 4); g.fillStyle = '#16202b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e.fala, e.a.x, y + h / 2 + 1); g.restore();
}
Efeitos.texto = function (x, y, txt, cor, grande) { Efeitos.lista.push({texto:txt, a:{x, y}, cor, grande, t:0, dur:1}); };
Efeitos.flash = function (cor) { Efeitos.lista.push({flash:cor, t:0, dur:.25}); };

Efeitos.desenhar = function (g, dt, W, H, ox = 0, oy = 0) {
  const L = Efeitos.lista;
  for (let i = L.length - 1; i >= 0; i--) {
    const e = L[i]; e.t += dt; const t = Math.min(1, e.t / e.dur);
    if (e.fala) { g.save(); g.translate(-ox, -oy); desenharFala(g, e, t); g.restore(); }
    else if (e.texto) { g.save(); g.translate(-ox, -oy); g.globalAlpha = 1 - t; g.font = `700 ${e.grande ? 30 : 20}px Inter, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#08121c'; g.strokeText(e.texto, e.a.x, e.a.y - 40 * ease(t)); g.fillStyle = e.cor; g.fillText(e.texto, e.a.x, e.a.y - 40 * ease(t)); g.restore(); }
    else if (e.flash) { g.save(); g.globalAlpha = .35 * (1 - t); g.fillStyle = e.flash; g.fillRect(0, 0, W, H); g.restore(); }
    else { g.save(); g.translate(-ox, -oy); const fo = folhaDe(e.poder); if (fo) desenharFolha(g, fo, e, t); else (ANIM[e.P.anim] || ANIM.projetil)(g, e, t); g.restore(); }
    if (e.t >= e.dur) L.splice(i, 1);
  }
};
function desenharFolha(g, im, e, t) {
  const n = Math.max(1, Math.round(im.naturalWidth / im.naturalHeight)), q = Math.min(n - 1, Math.floor(t * n)), s = im.naturalHeight;
  const tam = e.skill ? 220 : 140; g.drawImage(im, q * s, 0, s, s, e.b.x - tam / 2, e.b.y - tam / 2, tam, tam);
}
function brilho(g, x, y, r, cor, a = 1) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, cor); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; }

const ANIM = {
  // bola que voa do atacante ao alvo e explode
  projetil(g, e, t) {
    const {a, b, P} = e, k = e.skill ? 2.2 : 1.4, voo = .6;
    if (t < voo) {
      const u = ease(t / voo), x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u) - Math.sin(u * Math.PI) * 30;
      for (let i = 0; i < 6; i++) { const v = Math.max(0, u - i * .04); brilho(g, lerp(a.x, b.x, v), lerp(a.y, b.y, v) - Math.sin(v * Math.PI) * 30, (10 - i) * k, P.cor2, .5 - i * .07); }
      brilho(g, x, y, 16 * k, P.cor); g.fillStyle = P.cor2; g.beginPath(); g.arc(x, y, 5 * k, 0, 7); g.fill();
    } else {
      const u = (t - voo) / (1 - voo);
      brilho(g, b.x, b.y, 60 * k * ease(u), P.cor, 1 - u);
      g.strokeStyle = P.cor2; g.globalAlpha = 1 - u; g.lineWidth = 3;
      for (let i = 0; i < 10; i++) { const ang = i / 10 * 6.28 + e.seed, r1 = 20 * k * u, r2 = 50 * k * u; g.beginPath(); g.moveTo(b.x + Math.cos(ang) * r1, b.y + Math.sin(ang) * r1); g.lineTo(b.x + Math.cos(ang) * r2, b.y + Math.sin(ang) * r2); g.stroke(); }
    }
  },
  // relâmpago em zigue-zague que cai do céu (ou vai do atacante)
  raio(g, e, t) {
    const {a, b, P} = e, k = e.skill ? 1 : 0, ini = k ? {x:b.x + 20, y:0} : a;
    if (Math.floor(t * 14) % 2 && t > .2) return;
    const dl = Math.hypot(b.x - ini.x, b.y - ini.y) || 1, nx = -(b.y - ini.y) / dl, ny = (b.x - ini.x) / dl;
    g.strokeStyle = P.cor; g.lineWidth = e.skill ? 6 : 3; g.shadowColor = P.cor2; g.shadowBlur = 18; g.lineJoin = 'round';
    for (let r = 0; r < (e.skill ? 3 : 1); r++) {
      g.beginPath(); g.moveTo(ini.x, ini.y); let s = e.seed + r * 17;
      for (let i = 1; i <= 8; i++) { s = (s * 9301 + 49297) % 233280; const f = i / 8; const o = i < 8 ? (s / 233280 - .5) * 50 : 0; g.lineTo(lerp(ini.x, b.x, f) + nx * o, lerp(ini.y, b.y, f) + ny * o); }
      g.stroke();
    }
    g.shadowBlur = 0; brilho(g, b.x, b.y, 50, P.cor2, 1 - t);
  },
  // anéis que se expandem do atacante até o alvo
  onda(g, e, t) {
    const {a, b, P} = e, n = e.skill ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const u = t * 1.3 - i * .12; if (u < 0 || u > 1) continue;
      const x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u), r = 14 + u * (e.skill ? 70 : 40);
      g.globalAlpha = 1 - u; g.strokeStyle = i % 2 ? P.cor2 : P.cor; g.lineWidth = 5 - i * .6;
      g.beginPath(); g.arc(x, y, r, -1.1, 1.1); g.stroke();
    }
    g.globalAlpha = 1; if (t > .6) brilho(g, b.x, b.y, 60, P.cor, (1 - t) * 2);
  },
  // arco de lâmina sobre o alvo (duas lâminas = X)
  corte(g, e, t) {
    const {b, P} = e, r = e.skill ? 80 : 55, cruz = e.poder === 'espada2' || e.skill;
    const draw = (rot, atraso) => { const u = Math.max(0, Math.min(1, (t - atraso) / .5)); if (!u) return; g.save(); g.translate(b.x, b.y); g.rotate(rot); g.globalAlpha = t > .7 ? (1 - t) / .3 : 1;
      const gr = g.createLinearGradient(-r, 0, r, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, P.cor); gr.addColorStop(1, P.cor2);
      g.strokeStyle = gr; g.lineWidth = e.skill ? 9 : 6; g.lineCap = 'round'; g.beginPath(); g.arc(0, r * .6, r, -Math.PI * .85, -Math.PI * .85 + Math.PI * .7 * ease(u)); g.stroke(); g.restore(); };
    draw(-.5, 0); if (cruz) draw(.9, .15);
    if (e.skill && t > .4) brilho(g, b.x, b.y, 70, P.cor2, (1 - t));
  },
  // soco/pancada: estrela de impacto + tremor
  impacto(g, e, t) {
    const {b, P} = e, k = e.skill ? 1.7 : e.leve ? .5 : 1, u = ease(t);
    g.translate(b.x + (Math.random() - .5) * 6 * (1 - t), b.y); g.fillStyle = P.cor; g.globalAlpha = 1 - t;
    g.beginPath(); for (let i = 0; i < 16; i++) { const r = (i % 2 ? 18 : 48) * k * (.4 + u * .6), a = i / 16 * 6.28 + e.seed; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
    g.strokeStyle = P.cor2; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 60 * k * u, 0, 7); g.stroke();
  },
  // lanças/cristais que brotam do chão sob o alvo
  espinhos(g, e, t) {
    const {b, P} = e, n = e.skill ? 9 : 5, base = b.y + 45; let s = e.seed;
    for (let i = 0; i < n; i++) {
      s = (s * 9301 + 49297) % 233280; const off = (i - (n - 1) / 2) * 16, h = (50 + (s / 233280) * 50) * (e.skill ? 1.3 : 1);
      const u = Math.max(0, Math.min(1, (t - i * .03) / .35)), d = t > .75 ? (1 - t) / .25 : 1, x = b.x + off;
      g.globalAlpha = d; const gr = g.createLinearGradient(x, base, x, base - h); gr.addColorStop(0, P.cor2); gr.addColorStop(1, P.cor);
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - 8, base); g.lineTo(x + (i % 2 ? 4 : -4), base - h * ease(u)); g.lineTo(x + 8, base); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; g.stroke();
    }
  },
  // nuvens que envolvem o alvo
  nuvem(g, e, t) {
    const {a, b, P} = e, n = e.skill ? 10 : 6; let s = e.seed;
    for (let i = 0; i < n; i++) {
      s = (s * 9301 + 49297) % 233280; const q = s / 233280, u = Math.max(0, Math.min(1, t * 1.4 - i * .05));
      const x = lerp(a.x, b.x + (q - .5) * 80, ease(u)), y = lerp(a.y, b.y + (q - .5) * 60, ease(u));
      brilho(g, x, y, (26 + q * 20) * (e.skill ? 1.4 : 1), i % 2 ? P.cor : P.cor2, (1 - t) * .9);
    }
  },
  // três riscos de garra (fera)
  garra(g, e, t) {
    const {b, P} = e, n = e.skill ? 2 : 1;
    for (let rep = 0; rep < n; rep++) {
      const u = Math.max(0, Math.min(1, (t - rep * .25) / .35)); if (!u) continue;
      g.save(); g.translate(b.x, b.y); g.rotate(rep ? -.6 : .6); g.globalAlpha = t > .7 ? (1 - t) / .3 : 1;
      g.strokeStyle = P.cor; g.lineWidth = 6; g.lineCap = 'round'; g.shadowColor = P.cor2; g.shadowBlur = 12;
      for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 16, -50); g.lineTo(i * 16 + 6, -50 + 100 * ease(u)); g.stroke(); }
      g.restore();
    }
  },
  // corrente/fio que dispara e puxa o alvo
  corrente(g, e, t) {
    const {a, b, P} = e, ida = Math.min(1, t / .45), u = t < .45 ? ease(ida) : 1 - (t - .45) / .55 * .3;
    const x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u);
    g.strokeStyle = P.cor2; g.lineWidth = 3; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
    g.fillStyle = P.cor; g.save(); g.translate(x, y); g.rotate(Math.atan2(b.y - a.y, b.x - a.x)); g.beginPath(); g.moveTo(14, 0); g.lineTo(-6, -9); g.lineTo(-2, 0); g.lineTo(-6, 9); g.fill(); g.restore();
    if (e.poder === 'ima') { for (let i = 0; i < 6; i++) { const q = (t * 2 + i / 6) % 1; brilho(g, lerp(b.x, a.x, q), lerp(b.y, a.y, q) + Math.sin(q * 9 + i) * 10, 6, i % 2 ? P.cor : P.cor2); } }
    if (t > .4) brilho(g, b.x, b.y, 40, P.cor, 1 - t);
  },
  // esfera escura que cai e esmaga
  esfera(g, e, t) {
    const {b, P} = e, k = e.skill ? 1.6 : 1, cai = Math.min(1, t / .4), y = lerp(b.y - 160, b.y, ease(cai));
    if (t < .4) { brilho(g, b.x, y, 40 * k, P.cor); g.fillStyle = P.cor2; g.beginPath(); g.arc(b.x, y, 22 * k, 0, 7); g.fill(); g.strokeStyle = P.cor; g.lineWidth = 2; g.stroke(); }
    else { const u = (t - .4) / .6; g.globalAlpha = 1 - u; g.strokeStyle = P.cor; g.lineWidth = 6;
      g.beginPath(); g.ellipse(b.x, b.y + 40, 90 * k * ease(u), 18 * k * ease(u), 0, 0, 7); g.stroke();
      brilho(g, b.x, b.y, 70 * k, P.cor2, 1 - u); g.globalAlpha = 1 - u; g.fillStyle = P.cor; g.beginPath(); g.arc(b.x, b.y, 26 * k * (1 - u), 0, 7); g.fill(); }
  }
};
