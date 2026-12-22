#!/usr/bin/env node
// =====================================================================
// Testes do nível individual dos monstros e da curva de XP 2.
// Uso:  python3 -m http.server 8765   (na pasta do jogo, em outro terminal)
//       node ferramentas/testar-niveis.js [porta=8765]
// Precisa do Playwright. Sai com código 1 se algum teste falhar.
// =====================================================================
const {chromium} = require('playwright');
const porta = process.argv[2] || 8765, URL = `http://localhost:${porta}/index.html`;
const res = [], ok = (nome, passou, info) => { res.push({nome, passou: !!passou, info}); console.log((passou ? 'OK   ' : 'FALHA') + ' ' + nome + (info !== undefined ? ' — ' + JSON.stringify(info) : '')); };

(async () => {
  const b = await chromium.launch(), erros = [];
  const nova = async () => { const p = await b.newPage({viewport: {width: 1600, height: 900}});
    p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().includes('willReadFrequently')) erros.push(m.text()); }); return p; };
  let p = await nova();
  await p.goto(URL); await p.waitForTimeout(500);
  await p.click('[data-a="capitao"]');
  await p.waitForFunction(() => Ilha.m && Ilha.m._fundo, null, {timeout: 120000});

  // 1 e 2. todos os níveis aparecem e as chances seguem os pesos
  const dist = await p.evaluate(() => { const S = Motor.S, c = {}; for (let k = 0; k < 20000; k++) { const e = novoInimigo(S, 0); c[e.nivel] = (c[e.nivel] || 0) + 1; }
    const F = faixaMapa(S.ilha); return {F, c, vivos: [...new Set(Ilha.ents.map(e => e.nivel))].sort()}; });
  ok('1. todos os níveis 1–5 nascem na Vila', [1, 2, 3, 4, 5].every(n => dist.c[n] > 0) && Object.keys(dist.c).every(n => n >= 1 && n <= 5), dist.c);
  const tot = dist.F.pesos.reduce((a, b) => a + b, 0), pct = [1, 2, 3, 4, 5].map(n => +(dist.c[n] / 200).toFixed(1));
  ok('2. chances de nascimento seguem os pesos (±1,5 ponto)', pct.every((v, k) => Math.abs(v - dist.F.pesos[k] / tot * 100) < 1.5), {pesos: dist.F.pesos, medido: pct});

  // nascimento e posição independentes: o nível médio é o mesmo no oeste e no leste do mapa
  const indep = await p.evaluate(() => { const S = Motor.S, s = [[0, 0], [0, 0]]; for (let k = 0; k < 20000; k++) { const e = novoInimigo(S, 0), h = e.x < 45 ? 0 : 1; s[h][0] += e.nivel; s[h][1]++; } return s.map(([a, n]) => +(a / n).toFixed(2)); });
  ok('nível não depende da posição (média oeste x leste)', Math.abs(indep[0] - indep[1]) < .08, indep);
  const resp = await p.evaluate(() => { const S = Motor.S, e = Ilha.ents[0], vis = new Set(); for (let k = 0; k < 200; k++) { Object.assign(e, novoInimigo(S, e.z, e.chefe)); vis.add(e.nivel); } return [...vis].sort(); });
  ok('renascer sorteia outro nível', resp.length === 5, resp);

  // 3. XP e dobrões por nível
  const rec = await p.evaluate(() => { const S = Motor.S, id = S.time[0], out = [];
    for (let L = 1; L <= 5; L++) { const d = S.pers[id], lv0 = d.lv, xp0 = d.xp, dob0 = S.dob; d.lv = 40; d.xp = 0; recompensa(S, 'grumete', 0, false, id, L); out.push({L, xp: d.xp, dob: S.dob - dob0, esperado: Math.ceil(inimigoStats(L - 1).dob * saque(S))}); d.lv = lv0; d.xp = xp0; S.dob = dob0; }
    S.conc[0] = 0; S.zonas[0] = [0, 0, 0]; return out; });
  ok('3a. XP por nível = 10, 12, 14, 17, 21', rec.map(r => r.xp).join() === '10,12,14,17,21', rec.map(r => r.xp));
  ok('3b. dobrões por nível = fórmula (5, 6, 6, 7, 7 × saque)', rec.every(r => r.dob === r.esperado), rec.map(r => r.dob));

  // 4. progressão (opção B)
  const prog = await p.evaluate(() => { const q = [1, 2, 5, 10, 20, 50].map(l => xpNivel(l)), esp = [1, 2, 5, 10, 20, 50].map(l => Math.round(10 * 1.2 ** (l - 1) * 5 * 1.11 ** (l - 1))); const S = Motor.S, id = S.time[0], d = S.pers[id], salvo = {...d};
    d.lv = 1; d.xp = 0; const marcas = {}; let tot = 0;
    for (let k = 1; k <= 200; k++) { const L = sortearNivel(0), x = xpMob(L); tot += x; ganharXp(S, id, x); if ([20, 40, 60, 100, 150, 200].includes(k)) marcas[k] = [d.lv, tot]; }
    Object.assign(d, salvo); return {q, esp, marcas}; });
  ok('4a. XP para subir = 10·1,2^(nv−1) · 5 · 1,11^(nv−1)  (nv 1, 2, 5, 10, 20, 50)', prog.q.join() === prog.esp.join() && prog.q[0] === 50, prog.q);
  const m60 = prog.marcas[60][0], m200 = prog.marcas[200][0];
  ok('4b. nível 6–8 com 60 abates e 10–12 com 200 (opção B)', m60 >= 6 && m60 <= 8 && m200 >= 10 && m200 <= 12, prog.marcas);

  // 6. escolha do alvo com monstros controlados (sem aggro): forte = maior nível, fraco = menor, perto = o mais perto
  const esc = await p.evaluate(() => { const S = Motor.S, L = Ilha.lider, salvo = Ilha.ents, r = {};
    const mk = (nivel, dx, hp) => ({vivo: true, z: 0, nivel, x: L.x + dx, y: L.y, hp, max: hp, aggro: null});
    Ilha.ents = [mk(3, 2, 64), mk(5, 6, 73), mk(1, 9, 30), mk(4, 30, 68), mk(2, 4, 59)];
    for (const a of ['perto', 'forte', 'fraco']) { S.autoCfg.alvo = a; r[a] = escolherAlvo(S).nivel; }
    Ilha.ents = [mk(1, 25, 55), mk(5, 40, 73), mk(2, 30, 59)]; // ninguém no raio: procura no mapa inteiro
    for (const a of ['perto', 'forte', 'fraco']) { S.autoCfg.alvo = a; r[a + 'Longe'] = escolherAlvo(S).nivel; }
    Ilha.ents = salvo; S.autoCfg.alvo = 'perto'; return r; });
  ok('6. escolha do alvo: perto=3, forte=5, fraco=1 (no raio); longe: perto=1, forte=5, fraco=1', esc.perto === 3 && esc.forte === 5 && esc.fraco === 1 && esc.pertoLonge === 1 && esc.forteLonge === 5 && esc.fracoLonge === 1, esc);
  // 6. caça automática ao vivo: mais perto, mais forte, mais fraco (nível médio dos abatidos)
  const modos = {};
  for (const alvo of ['perto', 'forte', 'fraco']) {
    await p.evaluate(a => { const S = Motor.S; S.autoCfg.alvo = a; S.auto = true; window._niv = []; if (!window._rec0) { window._rec0 = recompensa; } recompensa = (S, t, z, c, q, n) => { window._niv.push(n); return window._rec0(S, t, z, c, q, n); }; Ilha.alvo = null; }, alvo);
    let parado = 0; for (let i = 0; i < 75; i++) { await p.waitForTimeout(1000); parado += await p.evaluate(() => (!Ilha.alvo && !Ilha.cam.length && !Ilha.descansando && Ilha.ents.some(e => e.vivo)) ? 1 : 0); }
    modos[alvo] = await p.evaluate(() => ({abates: window._niv.length, media: +(window._niv.reduce((a, b) => a + b, 0) / Math.max(1, window._niv.length)).toFixed(2)}));
    modos[alvo].segundosParado = parado;
  }
  ok('6a. caça automática abate nos três modos', Object.values(modos).every(m => m.abates >= 5), modos);
  ok('6b. ao vivo: mais forte abate nível médio maior que mais fraco', modos.forte.media > modos.fraco.media, modos);
  ok('6c. automático não fica parado sem alvo (≤ 3 s por modo)', Object.values(modos).every(m => m.segundosParado <= 3), Object.values(modos).map(m => m.segundosParado));
  await p.evaluate(() => { recompensa = window._rec0; Motor.S.autoCfg.alvo = 'perto'; });

  // 7. caça offline: 1 hora fora
  const off = await p.evaluate(() => { const S = JSON.parse(JSON.stringify(Motor.S)); S.last = Date.now() - 3600 * 1000; S.viagem = null; const id = S.time[0], d = S.pers[id]; d.lv = 30; d.xp = 0;
    const r = offline(S), k = Math.floor(3600 / 20 * EQ.offlineFator); return {r, k, media: xpMedioMapa(0, 0), esperado: Math.floor(k * xpMedioMapa(0, 0)), lider: d.xp}; });
  ok('7. offline usa o XP médio da distribuição (13,45 por abate)', Math.abs(off.media - 13.45) < .01 && off.r.xp === off.esperado && off.lider === off.esperado, {abates: off.k, xp: off.r.xp, esperado: off.esperado});
  await p.close();

  // 5. saves antigos e novos (pelo caminho real: localStorage + recarregar)
  p = await nova();
  await p.goto(URL); await p.waitForTimeout(300);
  const chave = await p.evaluate(() => CHAVE_SAVE);
  const antigo = await p.evaluate(() => { const S = novoEstado(PERSONAGENS[0].id); delete S.curvaXp; const id = S.time[0]; S.pers[id] = {lv: 10, est: 1, tier: PID[id].r, frag: 0, xp: Math.floor(xpNivelAntigo(10) / 2)}; S.last = Date.now(); return S; });
  await p.evaluate(([k, S]) => localStorage.setItem(k, JSON.stringify(S)), [chave, antigo]);
  await p.reload(); await p.waitForTimeout(1500);
  const s1 = await p.evaluate(() => { const S = Motor.S, d = S.pers[S.time[0]]; salvar(); return {lv: d.lv, xp: d.xp, max: xpNivel(d.lv), curva: S.curvaXp, pctAntes: Math.floor(xpNivelAntigo(10) / 2) / xpNivelAntigo(10)}; });
  await p.reload(); await p.waitForTimeout(1500);
  const s2 = await p.evaluate(() => { const S = Motor.S, d = S.pers[S.time[0]]; return {lv: d.lv, xp: d.xp, curva: S.curvaXp}; });
  ok('5a. save antigo: mesmo nível, barra na mesma %', s1.lv === 10 && Math.abs(s1.xp / s1.max - s1.pctAntes) < .005 && s1.curva === 2, s1);
  ok('5b. recarregar não converte de novo', s2.lv === s1.lv && s2.xp === s1.xp && s2.curva === 2, s2);
  const novoS = await p.evaluate(() => { const S = novoEstado(PERSONAGENS[0].id), id = S.time[0]; S.pers[id].lv = 5; S.pers[id].xp = 100; const M = migrar(JSON.parse(JSON.stringify(S))); return {curva: S.curvaXp, xp: M.pers[id].xp, lv: M.pers[id].lv}; });
  ok('5c. save novo (curva 2) não é convertido', novoS.curva === 2 && novoS.xp === 100 && novoS.lv === 5, novoS);
  await p.evaluate(k => localStorage.removeItem(k), chave);
  await p.close();

  // 8. telas: janelas abrem sem erro
  p = await nova();
  await p.goto(URL); await p.waitForTimeout(300); await p.click('[data-a="capitao"]');
  await p.waitForFunction(() => Ilha.m && Ilha.m._fundo, null, {timeout: 120000});
  for (const h of ['mapa', 'mochila', 'tripulacao', 'auto', 'mar', 'ilha']) { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(700); }
  const txt = await p.evaluate(() => ({local: document.getElementById('hudLocal').innerText, mapa: document.getElementById('mapaAreas') ? document.getElementById('mapaAreas').innerText.slice(0, 300) : ''}));
  ok('8. janelas (mapa, mochila, tripulação, auto, mar) abrem sem erro no console', !erros.length, {erros, txt});
  await b.close();
  const f = res.filter(r => !r.passou); console.log(f.length ? `\n${f.length} FALHA(S)` : '\nTODOS OS TESTES PASSARAM'); process.exit(f.length ? 1 : 0);
})();
