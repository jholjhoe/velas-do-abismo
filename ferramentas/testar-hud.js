#!/usr/bin/env node
// =====================================================================
// Testes do HUD superior (menu de atalhos + barra de recursos).
// Uso:  python3 -m http.server 8765   (na pasta do jogo, em outro terminal)
//       node ferramentas/testar-hud.js [porta=8765] [pasta-das-capturas]
// Precisa do Playwright. Sai com código 1 se algum teste falhar.
// =====================================================================
const {chromium} = require('playwright');
const porta = process.argv[2] || 8765, URL = `http://localhost:${porta}/index.html`, capt = process.argv[3] || '';
const res = [], ok = (nome, passou, info) => { res.push({nome, passou: !!passou, info}); console.log((passou ? 'OK   ' : 'FALHA') + ' ' + nome + (info !== undefined ? ' — ' + JSON.stringify(info) : '')); };
const ESPERADO = ['Personagem', 'Tripulação', 'Inventário', 'Habilidades', 'Equipamentos', 'Mapa', 'Navegação', 'Caça automática', 'Taverna', 'Estaleiro', 'Configurações'];

(async () => {
  const b = await chromium.launch(), erros = [];
  const nova = async (w, h) => { const p = await b.newPage({viewport: {width: w, height: h}}); await p.route(/fonts\.(gstatic|googleapis)\.com/, r => r.fulfill({status: 200, contentType: 'text/css', body: ''})); // fontes remotas (só do canvas) podem travar as capturas sem rede estável
    p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().includes('willReadFrequently')) erros.push(m.text()); });
    await p.goto(URL); await p.waitForTimeout(400); await p.click('[data-a="capitao"]');
    await p.waitForFunction(() => Ilha.m && Ilha.m._fundo, null, {timeout: 120000}); await p.waitForTimeout(500); return p; };
  const p = await nova(1600, 900);
  const estado = () => p.evaluate(() => ({abertas: [...JAN.abertas], vista: typeof vistaTrip !== 'undefined' ? vistaTrip : '', on: [...document.querySelectorAll('#atalhos .atalho.on')].map(b => b.dataset.j)}));

  // 1. os 11 botões, na ordem e com os nomes de antes, todos com ícone ilustrado
  const bts = await p.evaluate(() => [...document.querySelectorAll('#atalhos .atalho')].map(b => ({k: b.dataset.j, nome: b.getAttribute('aria-label'), dica: b.title, ic: (i => !!i && i.complete && i.naturalWidth > 0)(b.querySelector('img.ic-topo')), kbd: b.querySelector('kbd')?.textContent || ''})));
  ok('1. 11 botões com os nomes e a ordem atuais, todos com ícone ilustrado', bts.length === 11 && bts.map(x => x.nome).join() === ESPERADO.join() && bts.every(x => x.ic), bts.map(x => x.nome));
  ok('   dicas (tooltip) com nome e tecla preservadas', bts.every(x => x.dica.startsWith(x.nome) && (!x.kbd || x.dica.endsWith(`(${x.kbd})`))), bts.map(x => x.dica));

  // 2. cada botão abre a janela certa (e marca o botão); clicar de novo fecha
  const alvoJ = {personagem: 'tripulacao', tripulacao: 'tripulacao', mochila: 'mochila', habilidades: 'tripulacao', equipamentos: 'tripulacao', mapa: 'mapa', mar: 'mar', auto: 'auto', taverna: 'taverna', estaleiro: 'estaleiro', config: 'config'};
  const abre = {};
  for (const x of bts) {
    await p.evaluate(() => JAN.fecharTodas()); await p.click(`#atalhos [data-j="${x.k}"]`); await p.waitForTimeout(250);
    const e = await estado(), vis = await p.evaluate(j => { const s = document.getElementById('t-' + j); return !!s && s.classList.contains('on') && s.offsetWidth > 0; }, alvoJ[x.k]);
    const perso = ['personagem', 'habilidades', 'equipamentos'].includes(x.k);
    abre[x.k] = vis && e.abertas.includes(alvoJ[x.k]) && (perso ? e.vista === 'perso' : x.k !== 'tripulacao' || e.vista !== 'perso');
    abre[x.k + ':marcado'] = x.k === 'habilidades' || x.k === 'equipamentos' ? e.on.includes('personagem') : e.on.includes(x.k);
    if (!['habilidades', 'equipamentos'].includes(x.k)) { await p.click(`#atalhos [data-j="${x.k}"]`); await p.waitForTimeout(200); abre[x.k + ':fecha'] = !(await estado()).abertas.includes(alvoJ[x.k]); }
  }
  ok('2. cada botão abre a sua janela', bts.every(x => abre[x.k]), abre);
  ok('   o botão da janela aberta fica selecionado (destaque champagne)', bts.every(x => abre[x.k + ':marcado']), Object.fromEntries(Object.entries(abre).filter(([k]) => k.endsWith(':marcado'))));
  ok('   clicar de novo fecha a janela', Object.entries(abre).filter(([k]) => k.endsWith(':fecha')).every(([, v]) => v), Object.fromEntries(Object.entries(abre).filter(([k]) => k.endsWith(':fecha'))));
  await p.evaluate(() => JAN.fecharTodas()); await p.waitForTimeout(150);

  // 3. estados: normal, hover (sobe 1 px, placa mais clara), pressionado (desce 1 px), selecionado (placa clara, borda champagne e brilho)
  const sel = '#atalhos [data-j="mapa"]', est = async () => p.$eval(sel, b => { const c = getComputedStyle(b); return {t: c.transform, bg: c.backgroundImage.slice(0, 60), borda: c.borderTopColor, brilho: c.boxShadow.slice(0, 80)}; });
  await p.mouse.move(5, 500); await p.waitForTimeout(150); const normal = await est();
  const bx = await p.$eval(sel, b => { const r = b.getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2}; });
  await p.mouse.move(bx.x, bx.y); await p.waitForTimeout(200); const hover = await est();
  if (capt) await p.screenshot({path: capt + '/estado-hover.png', clip: {x: bx.x - 160, y: 0, width: 320, height: bx.y + 80}});
  await p.mouse.down(); await p.waitForTimeout(150); const press = await est(); await p.mouse.up(); await p.waitForTimeout(250);
  await p.mouse.move(5, 500); await p.waitForTimeout(200); const selec = await est();
  ok('3. estados diferentes: normal, hover, pressionado e selecionado', normal.bg !== hover.bg && hover.t.includes('-1') && press.t.includes(', 1)') && selec.bg !== normal.bg && selec.borda !== normal.borda && selec.brilho !== normal.brilho, {normal, hover, press, selec});
  if (capt) await p.screenshot({path: capt + '/estado-selecionado.png', clip: {x: 0, y: 0, width: 1600, height: 140}});
  await p.evaluate(() => JAN.fecharTodas());

  // 4. atalhos de teclado
  const teclas = {C: 'tripulacao', H: 'tripulacao', B: 'mochila', M: 'mapa', N: 'mar', U: 'auto', T: 'taverna', Y: 'estaleiro', O: 'config'}, tk = {};
  for (const [t, j] of Object.entries(teclas)) { await p.evaluate(() => JAN.fecharTodas()); await p.keyboard.press(t.toLowerCase()); await p.waitForTimeout(200); const e1 = (await estado()).abertas.includes(j);
    await p.keyboard.press(t.toLowerCase()); await p.waitForTimeout(200); tk[t] = e1 && !(await estado()).abertas.includes(j); }
  ok('4. teclas C H B M N U T Y O abrem e fecham as janelas', Object.values(tk).every(Boolean), tk);
  await p.evaluate(() => JAN.fecharTodas());

  // 5. valores dos recursos = estado do jogo; dica com o valor exato
  const rec = await p.evaluate(() => { const S = Motor.S, L = [['rDob', S.dob], ['rPer', S.per], ['rMad', S.mat.madeira], ['rFer', S.mat.ferro], ['rLon', S.mat.lona]];
    return L.map(([id, v]) => ({id, txt: document.getElementById(id).textContent, esperado: fmtRec(v), dica: document.getElementById(id).parentNode.title, ic: (i => !!i && i.complete && i.naturalWidth > 0)(document.getElementById(id).parentNode.querySelector('i img'))})); });
  ok('5. os 5 recursos mostram os valores do jogo, com ícone próprio e dica exata', rec.every(r => r.txt === r.esperado && r.ic && /: [\d.]+$/.test(r.dica)), rec);
  // 6. atualização em tempo real: abate dá dobrões; valores grandes ficam legíveis
  const vivo = await p.evaluate(async () => { const S = Motor.S, antes = S.dob, e = Ilha.ents.find(o => o.vivo); ferir(S, e, e.hp + 1, Ilha.lider, false, false);
    await new Promise(r => setTimeout(r, 600)); const depois = S.dob, txt = document.getElementById('rDob').textContent;
    const dob0 = S.dob; S.dob = 9547; hud(); const t0 = document.getElementById('rDob').textContent; S.dob = 12345; hud(); const t1 = document.getElementById('rDob').textContent; S.dob = 1234567; hud(); const t2 = document.getElementById('rDob').textContent, d2 = document.getElementById('rDob').parentNode.title;
    S.dob = 987654321; hud(); const t3 = document.getElementById('rDob').textContent; S.dob = dob0; hud(); return {antes, depois, txt, t0, t1, t2, d2, t3}; });
  ok('6. barra atualiza sozinha após um abate (dobrões subiram)', vivo.depois > vivo.antes && vivo.txt === (await p.evaluate(v => fmtRec(v), vivo.depois)), vivo);
  ok('   valores grandes: 9.547 · 12,3 mil · 1,2 mi · 987 mi, com o exato na dica', vivo.t0 === '9.547' && vivo.t1 === '12,3 mil' && vivo.t2 === '1,2 mi' && vivo.d2 === 'Dobrões: 1.234.567' && vivo.t3 === '987 mi', vivo);

  // 8 e 9. não bloqueia cliques fora dos botões; clicar no chão anda
  const passa = await p.evaluate(() => { const bar = document.querySelector('.recursos').getBoundingClientRect(), nav = document.querySelector('#atalhos').getBoundingClientRect(), orn = document.querySelector('.topo-emblema img').getBoundingClientRect();
    const pts = [[bar.left - 12, bar.top + bar.height / 2], [bar.right + 12, bar.top + bar.height / 2], [nav.left + 4, nav.bottom + 14], [orn.left + orn.width / 2, orn.top + 3]];
    return pts.map(([x, y]) => { const e = document.elementFromPoint(x, y); return !e ? '' : e.closest('.topo-emblema,.topo-cap') ? 'ornamento' : e.id || String(e.className); }); });
  ok('8. ao lado da barra de recursos o clique chega no mapa; ornamentos não capturam clique', passa[0] === 'cv' && passa[1] === 'cv' && passa[3] !== 'ornamento', passa);
  const anda = await p.evaluate(async () => { const S = Motor.S; S.auto = false; Ilha.alvo = null; Ilha.cam = []; const L = Ilha.lider, x0 = L.x, y0 = L.y; return {x0, y0}; });
  const cvr = await p.$eval('#cv', c => { const r = c.getBoundingClientRect(); return {x: r.x, y: r.y}; });
  const destino = await p.evaluate(() => { const L = Ilha.lider; for (let dx = 3; dx < 12; dx++) for (const s of [1, -1]) { const x = Math.floor(L.x) + dx * s, y = Math.floor(L.y); if (andavelI(Motor.S, x, y)) return {x: x + .5, y: y + .5, sx: (x + .5) * TL - CAM.x, sy: (y + .5) * TL - CAM.y}; } return null; });
  await p.mouse.click(cvr.x + destino.sx, cvr.y + destino.sy); await p.waitForTimeout(900);
  const pos = await p.evaluate(() => ({x: Ilha.lider.x, y: Ilha.lider.y}));
  ok('9. clicar no chão do mapa move o personagem (câmera e movimento intactos)', Math.hypot(pos.x - anda.x0, pos.y - anda.y0) > .5, {de: anda, para: pos, destino});

  // 7. resoluções: menu dentro da tela, sem cobrir os painéis vizinhos
  const resol = {};
  for (const [w, h] of [[1920, 1080], [1600, 900], [1366, 768], [1280, 720], [1100, 700], [1024, 700], [900, 650], [390, 844]]) {
    const q = w === 1600 ? p : await nova(w, h);
    const r = await q.evaluate(() => { const R = s => { const e = document.querySelector(s); if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom}; };
      const m = R('.hp-atalhos .topo-barra'), nav = document.querySelector('#atalhos'), rola = nav.scrollWidth > nav.clientWidth + 1, rc = R('.hp-atalhos .recursos'), st = R('.hp-status'), lo = R('.hp-local'), cruza = (a, b) => a && b && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
      const dentro = m.l >= 0 && m.r <= innerWidth + .5 && m.t >= 0 && m.b <= innerHeight;
      return {dentro, rola, cobre: [st, lo].some(o => cruza(m, o) || cruza(rc, o)), alt: Math.round(m.b), larg: Math.round(m.r - m.l)}; });
    resol[`${w}x${h}`] = r;
    if (capt && q !== p) await q.screenshot({path: `${capt}/tela-${w}.png`});
    if (q !== p) await q.close();
  }
  ok('7. 8 resoluções: menu inteiro na tela e sem cobrir os painéis vizinhos', Object.values(resol).every(r => r.dentro && !r.cobre), resol);
  if (capt) await p.screenshot({path: capt + '/tela-1600.png'});
  ok('10. sem erros no console', erros.length === 0, erros.slice(0, 5));
  await b.close();
  const f = res.filter(r => !r.passou).length; console.log(`\n${res.length - f}/${res.length} testes passaram`); process.exit(f ? 1 : 0);
})();
