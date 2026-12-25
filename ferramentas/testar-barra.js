#!/usr/bin/env node
// =====================================================================
// Testes da barra de habilidades (Q, E, F e a forma R).
// Uso:  python3 -m http.server 8765   (na pasta do jogo, em outro terminal)
//       node ferramentas/testar-barra.js [porta=8765] [pasta-das-capturas]
// Confere teclas e cliques, recargas, estados, ícones (tipo e folha enviada),
// a forma R, sobreposição com os painéis em 4 resoluções e o console.
// Não muda nenhuma regra: só lê o motor e simula situações no navegador de teste.
// Precisa do Playwright. Sai com código 1 se algum teste falhar.
// =====================================================================
const {chromium} = require('playwright');
const porta = process.argv[2] || 8765, URL = `http://localhost:${porta}/index.html`, capt = process.argv[3] || '';
const res = [], ok = (nome, passou, info) => { res.push({nome, passou: !!passou, info}); console.log((passou ? 'OK   ' : 'FALHA') + ' ' + nome + (info !== undefined ? ' — ' + JSON.stringify(info) : '')); };
const SLOT = {Q: 1, E: 2, F: 4, R: 3}, sel = v => `.bt-hab[data-v="${v}"]`;

(async () => {
  const b = await chromium.launch(), erros = [];
  const nova = async (w, h) => { const p = await b.newPage({viewport: {width: w, height: h}});
    p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().includes('willReadFrequently')) erros.push(m.text()); });
    await p.goto(URL); await p.waitForTimeout(400); await p.click('[data-a="capitao"]');
    await p.waitForFunction(() => Ilha.m && Ilha.m._fundo && Ilha.lider, null, {timeout: 120000}); await p.waitForTimeout(500); return p; };
  // controle manual: sem caça automática; o líder fica ao lado de um inimigo, na área de caça
  const preparar = p => p.evaluate(() => { const S = Motor.S; S.auto = false; S.autoCfg.habilidade = false; Ilha.descansando = false;
    const L = Ilha.lider, e = Ilha.ents.find(o => o.vivo && !o.chefe && o.x >= ZX[0] + 2); L.x = e.x - 1; L.y = e.y; L.hp = L.max; Ilha.cam = []; Ilha.alvo = null;
    e.hp = e.max = 1e9; return true; });
  const p = await nova(1600, 900); await preparar(p);

  // 1. quatro slots, ordem visual Q E F R, teclas visíveis
  const ordem = await p.evaluate(() => [...document.querySelectorAll('.barra-hab .bt-hab')].map(b => ({v: b.dataset.v, k: b.querySelector('kbd') && b.querySelector('kbd').textContent.trim(), vis: b.getBoundingClientRect().width > 0})));
  ok('1. quatro slots na ordem Q, E, F, R com a tecla visível', ordem.map(o => o.k).join('') === 'QEFR' && ordem.map(o => o.v).join('') === '1243' && ordem.every(o => o.vis), ordem.map(o => o.k + o.v).join(' '));

  // 2. teclas e cliques chamam a mesma habilidade (n do motor), sem mexer nos números
  const usar = async (como, letra) => { const n = SLOT[letra];
    await p.evaluate(n => { const L = Ilha.lider; L.sk = L.sk2 = L.sk4 = 99; L.sk3 = 99; L.buff = 0; L.travado = 0; L[{1: 'sk', 2: 'sk2', 4: 'sk4', 3: 'sk3'}[n]] = 0; Ilha.pedido = Ilha.pedido2 = Ilha.pedido4 = 0; }, n);
    if (como === 'tecla') await p.keyboard.press(letra.toLowerCase()); else await p.click(sel(n));
    await p.waitForTimeout(250);
    return p.evaluate(n => { const L = Ilha.lider; return n === 3 ? {buff: +L.buff.toFixed(1), sk3: +L.sk3.toFixed(1), max: L.sk3Max} : {sk: +L[{1: 'sk', 2: 'sk2', 4: 'sk4'}[n]].toFixed(1), max: L[{1: 'skMax', 2: 'sk2Max', 4: 'sk4Max'}[n]]}; }, n); };
  const disp = {};
  for (const como of ['tecla', 'clique']) for (const l of 'QEF') { const r = await usar(como, l); disp[como + l] = r.sk >= r.max - 1; }
  for (const como of ['tecla', 'clique']) { const r = await usar(como, 'R'); disp[como + 'R'] = r.buff > 0 && r.sk3 >= r.max - 1; await p.evaluate(() => { Ilha.lider.buff = 0; }); }
  ok('2. teclas Q, E, F, R e cliques nos slots disparam a habilidade certa', Object.values(disp).every(Boolean), disp);
  const recusa = await p.evaluate(() => { const L = Ilha.lider; L.sk = 9.2; return true; }).then(async () => { await p.keyboard.press('q'); await p.waitForTimeout(150); return p.evaluate(() => [...document.querySelectorAll('#avisos *, .aviso, #aviso')].map(e => e.textContent).join(' | ')); });
  ok('   em recarga, a tecla só avisa (não dispara)', await p.evaluate(() => Ilha.lider.sk > 8 && Ilha.pedido === 0), recusa.slice(0, 80));

  // 3. recarga mostrada = recarga do motor (±1 s), para os quatro
  await p.evaluate(() => { const L = Ilha.lider; L.sk = 5.4; L.sk2 = 11.2; L.sk4 = 19.7; L.sk3 = 33.1; L.buff = 0; });
  await p.waitForTimeout(250);
  const rc = await p.evaluate(() => { const L = Ilha.lider, m = {1: L.sk, 2: L.sk2, 4: L.sk4, 3: L.sk3}; return [1, 2, 4, 3].map(v => ({v, motor: Math.ceil(m[v]), barra: +document.querySelector(`.bt-hab[data-v="${v}"] b`).textContent})); });
  ok('3. contador da barra igual à recarga do motor (±1 s)', rc.every(x => Math.abs(x.motor - x.barra) <= 1), rc);
  const pctOk = await p.evaluate(() => { const L = Ilha.lider, b = document.querySelector('.bt-hab[data-v="4"]'), pv = parseFloat(b.style.getPropertyValue('--p')); return {pv, esperado: Math.round((1 - L.sk4 / L.sk4Max) * 100)}; });
  ok('   varredura da recarga proporcional ao tempo', Math.abs(pctOk.pv - pctOk.esperado) <= 3, pctOk);

  // 4. estados: pronta, selecionada (pedido), ativa (forma) e indisponível
  const cls = v => p.evaluate(v => { const b = document.querySelector(`.bt-hab[data-v="${v}"]`); return {c: b.className, vis: !b.hidden && b.getBoundingClientRect().width > 0}; }, v);
  await p.evaluate(() => { const L = Ilha.lider; L.sk = 0; L.sk2 = 6; L.sk4 = 6; L.sk3 = 6; L.buff = 0; Ilha.pedido = Ilha.pedido2 = Ilha.pedido4 = 0; }); await p.waitForTimeout(200);
  const pronta = await cls(1), recar = await cls(2);
  ok('4. pronta: classe .pronto só em quem está pronto', pronta.c.includes('pronto') && !recar.c.includes('pronto'), [pronta.c, recar.c]);
  const anim = await p.evaluate(() => { const s = getComputedStyle(document.querySelector('.bt-hab.pronto')); return s.animationName === 'none' || s.animationIterationCount !== 'infinite'; });
  ok('   sem pulso infinito no slot pronto', anim);
  // pedido: inimigos longe (> alcance) → a habilidade espera, o slot fica selecionado
  await p.evaluate(() => { const L = Ilha.lider; Ilha.ents.forEach(e => { if (e.vivo && Math.hypot(e.x - L.x, e.y - L.y) < 4) { e.x = L.x + 5.6; e.y = L.y; e.aggro = null; } }); L.sk2 = 0; Ilha.alvo = null; Ilha.cam = []; L.travado = 9; Ilha.ents.forEach(e => { e.aggro = null; e.cd = 99; }); });
  await p.evaluate(() => { const L = Ilha.lider; L.sk2 = .9; Ilha.pedido2 = 3; }); await p.waitForTimeout(150);
  const ped = await cls(2);
  ok('   selecionada: classe .pedido enquanto a habilidade espera o alvo', ped.c.includes('pedido'), ped.c);
  await p.evaluate(() => { Ilha.pedido2 = 0; Ilha.lider.travado = 0; Ilha.lider.sk3 = 0; }); await p.click(sel(3)); await p.waitForTimeout(200);
  const at = await cls(3), atTxt = await p.evaluate(() => [document.querySelector('.bt-hab[data-v="3"] b').textContent, Math.ceil(Ilha.lider.buff)]);
  ok('   ativa: forma R com .ativa e os segundos restantes', at.c.includes('ativa') && Math.abs(+atTxt[0] - atTxt[1]) <= 1, [at.c, atTxt]);
  await p.evaluate(() => { Ilha.lider.down = true; }); await p.waitForTimeout(200);
  const ind = await Promise.all([1, 2, 4, 3].map(cls)), indMsg = await p.evaluate(() => Ilha.usarHabilidade(Motor.S, 1));
  ok('   indisponível: ninguém em campo → slots visíveis e esmaecidos (.indisp)', ind.every(x => x.vis && x.c.includes('indisp')) && /Ninguém/.test(indMsg), ind.map(x => x.c));
  await p.evaluate(() => { Ilha.lider.down = false; Ilha.lider.buff = 0; }); await p.waitForTimeout(200);
  ok('   ao voltar, o estado indisponível some', (await Promise.all([1, 2, 4, 3].map(cls))).every(x => !x.c.includes('indisp')));

  // 5. ícones: sem folha, o ícone do tipo (o mesmo da ficha); com folha enviada, o quadro da folha
  const ics = await p.evaluate(() => { const L = Ilha.lider; return [1, 2, 4, 3].map(n => { const tipo = n === 3 ? 'buff' : kitHab(L.id, n).tipo, el = document.querySelector(`.bt-hab[data-v="${n}"] .hab-ic`);
    return {n, tipo, igualFicha: (t => (t.innerHTML = svgI(ICP[tipo], TIPO_HAB[tipo].cor), t.innerHTML === el.innerHTML))(document.createElement('div')), img: !!el.querySelector('img')}; }); });
  ok('5. sem folha: cada slot mostra o ícone do tipo, igual ao da ficha', ics.every(x => x.igualFicha && !x.img), ics.map(x => x.n + ':' + x.tipo));
  const folha = await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = c.height = 8; c.getContext('2d').fillRect(0, 0, 8, 8); const url = c.toDataURL();
    const orig = Folhas.icone; Folhas.icone = (id, tipo) => tipo === 'esp3' ? url : orig(id, tipo); await new Promise(r => setTimeout(r, 200));
    const el = document.querySelector('.bt-hab[data-v="4"]'), r = {img: !!el.querySelector('.hab-ic img[src^="data:"]'), comImg: el.classList.contains('com-img'), outrosSemImg: !document.querySelector('.bt-hab[data-v="1"] .hab-ic img')};
    Folhas.icone = orig; await new Promise(r => setTimeout(r, 200)); r.volta = !el.querySelector('.hab-ic img'); return r; });
  ok('   com folha enviada: o slot usa o quadro da folha (e só ele)', folha.img && folha.comImg && folha.outrosSemImg && folha.volta, folha);
  const leg = await p.evaluate(() => { const L = Ilha.lider, el = document.querySelector('.bt-hab[data-v="4"]'); L.sk4 = 12; return new Promise(r => setTimeout(() => { const i = getComputedStyle(el.querySelector('.hab-ic')), cd = el.querySelector('.hab-cd'); r({icOp: +i.opacity, cdZ: +getComputedStyle(cd).zIndex || 0, icZ: +i.zIndex || 0, bg: getComputedStyle(cd).backgroundImage.slice(0, 60)}); }, 200)); });
  ok('   ícone legível durante a recarga (não some atrás da varredura)', leg.icOp >= .5, leg);

  // 6. forma R: varredura pela duração real do kit (antes passava de 100% com forma longa)
  const forma = await p.evaluate(async () => { const L = Ilha.lider, P = PID[L.id], antes = P.kit; P.kit = {...(antes || {}), r: {...((antes || {}).r || {}), dura: 30}};
    L.buff = 0; L.sk3 = 0; L.travado = 0; Ilha.usarHabilidade(Motor.S, 3); await new Promise(r => setTimeout(r, 250));
    const b = document.querySelector('.bt-hab[data-v="3"]'), pv = parseFloat(b.style.getPropertyValue('--p')), r = {dura: kitHab(L.id, 3).dura, buff: +L.buff.toFixed(1), pv, esperado: Math.round(L.buff / 30 * 100)};
    P.kit = antes; L.buff = 0; return r; });
  ok('6. forma R: preenchimento usa a duração do kit (nunca passa de 100%)', forma.pv <= 100 && Math.abs(forma.pv - forma.esperado) <= 3, forma);

  // 7. regras intactas: números do kit e prioridade do automático
  const regras = await p.evaluate(() => { const id = Ilha.lider.id; return {q: kitHab(id, 1), e: kitHab(id, 2), f: kitHab(id, 4), r: kitHab(id, 3), HAB2, HAB3, BUFF}; });
  ok('7. números das habilidades iguais ao padrão do jogo', regras.e.dano === 400 && regras.e.recarga === 15 && regras.f.dano === 600 && regras.f.recarga === 25 && regras.r.dura === 20 && regras.r.recarga === 45 && regras.q.recarga === 7, {q: regras.q.dano + '/' + regras.q.recarga, e: regras.e.dano + '/' + regras.e.recarga, f: regras.f.dano + '/' + regras.f.recarga, r: regras.r.dura + '/' + regras.r.recarga});
  const auto = await p.evaluate(async () => { const S = Motor.S, L = Ilha.lider; S.auto = true; S.autoCfg.habilidade = true; L.sk = L.sk2 = L.sk4 = 0; L.sk3 = 0; L.buff = 0; L.travado = 0;
    const e = Ilha.ents.find(o => o.vivo && !o.chefe && o.x >= ZX[0] + 2); L.x = e.x - 1; L.y = e.y; Ilha.alvo = e; Ilha.cam = [];
    const seq = []; const t0 = Date.now(); while (Date.now() - t0 < 5000 && seq.length < 4) { await new Promise(r => setTimeout(r, 40)); L.travado = 0;
      if (L.buff > 0 && !seq.includes('R')) seq.push('R'); if (L.sk4 > 1 && !seq.includes('F')) seq.push('F'); if (L.sk2 > 1 && !seq.includes('E')) seq.push('E'); if (L.sk > 1 && !seq.includes('Q')) seq.push('Q'); }
    const barra = [1, 2, 4].map(n => document.querySelector(`.bt-hab[data-v="${n}"]`).classList.contains('pronto')); S.autoCfg.habilidade = false; S.auto = false; return {seq: seq.join(''), barraEmRecarga: barra.every(x => !x)}; });
  ok('   automático: prioridade R, F, E, Q e a barra acompanha', auto.seq === 'RFEQ' && auto.barraEmRecarga, auto);

  // 8. troca de personagem atualiza a barra
  await p.evaluate(async () => { const clicar = (a, v) => { const x = document.createElement('button'); x.dataset.a = a; if (v != null) x.dataset.v = v; x.style.display = 'none'; document.body.appendChild(x); x.click(); x.remove(); };
    for (let i = 0; i < 30 && Motor.S.time.length < 2; i++) { if (Motor.S.per < 10) clicar('teste'); clicar('recrutar', '1'); await new Promise(r => setTimeout(r, 80)); } Ilha.atualizarTripulacao(); JAN.fechar && [...JAN.abertas].forEach(k => JAN.fechar(k)); });
  const troca = await p.evaluate(async () => { if (Ilha.trip.length < 2) return {pulado: true}; Ilha.trocaT = 0; const a = document.querySelector('.bt-hab[data-v="1"]').dataset.id; Ilha.trocar(Motor.S, Ilha.ativo ? 0 : 1, true);
    await new Promise(r => setTimeout(r, 250)); const bt = document.querySelector('.bt-hab[data-v="1"]'); return {antes: a, depois: bt.dataset.id, lider: Ilha.lider.id}; });
  ok('8. trocar o personagem em campo atualiza ícones e recargas', troca.pulado || (troca.depois === troca.lider && troca.antes !== troca.depois), troca);

  // 9. DOM só muda quando o estado muda
  const muta = await p.evaluate(() => new Promise(r => { const L = Ilha.lider; L.sk = L.sk2 = L.sk4 = L.sk3 = 0; L.buff = 0; Ilha.pedido = Ilha.pedido2 = Ilha.pedido4 = 0; setTimeout(() => { let n = 0; const o = new MutationObserver(m => n += m.length); o.observe(document.querySelector('.barra-hab'), {subtree: true, attributes: true, childList: true, characterData: true}); setTimeout(() => { o.disconnect(); r(n); }, 1000); }, 300); }));
  ok('9. barra parada (tudo pronto) não mexe no DOM', muta < 10, muta);
  await p.close();

  // 10. resoluções: sem sobreposição com os painéis, sem texto cortado
  for (const [w, h] of [[1920, 1080], [1600, 900], [1366, 768], [1280, 720]]) {
    const q = await nova(w, h); await q.waitForTimeout(800);
    const g = await q.evaluate(() => { const R = s => { const e = document.querySelector(s); if (!e || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return r.width ? r : null; };
      const barra = R('.hp-barra'), outros = {diario: R('.hp-log'), farm: R('.hp-farm'), local: R('.hp-local'), status: R('.hp-status'), equipe: R('.hp-equipe'), menu: R('.hp-atalhos')}, sob = [];
      for (const [k, B] of Object.entries(outros)) if (B && Math.min(barra.right, B.right) - Math.max(barra.left, B.left) > 0 && Math.min(barra.bottom, B.bottom) - Math.max(barra.top, B.top) > 0) sob.push(k);
      const dentro = barra.left >= 0 && barra.right <= innerWidth && barra.bottom <= innerHeight, slots = [...document.querySelectorAll('.barra-hab .bt-hab')].map(b => Math.round(b.getBoundingClientRect().width));
      return {barra: [Math.round(barra.left), Math.round(barra.top), Math.round(barra.width), Math.round(barra.height)], sob, dentro, slots, folgaDiario: outros.diario ? Math.round(barra.left - outros.diario.right) : null}; });
    ok(`10. ${w}×${h}: barra sem sobreposição e dentro da tela`, !g.sob.length && g.dentro, g);
    if (capt) { const B = g.barra; await q.screenshot({path: `${capt}/barra-${w}.png`, clip: {x: Math.max(0, B[0] - 24), y: B[1] - 24, width: Math.min(w, B[2] + 48), height: h - B[1] + 24}}); }
    await q.close();
  }

  ok('11. sem erros no console', erros.length === 0, erros.slice(0, 5));
  await b.close();
  const f = res.filter(r => !r.passou).length; console.log(`\n${res.length - f}/${res.length} testes passaram`); process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
