#!/usr/bin/env node
// =====================================================================
// Testes das folhas de sprites dos inimigos (padrão FOLHA_INIM, referência: Grumete rival).
// Uso:  python3 -m http.server 8765   (na pasta do jogo, em outro terminal)
//       node ferramentas/testar-inimigos.js [porta=8765] [pasta-das-capturas]
// Testa todo inimigo que tem "folha" no cadastro. Precisa do Playwright. Sai com código 1 se algum teste falhar.
// =====================================================================
const {chromium} = require('playwright');
const porta = process.argv[2] || 8765, URL = `http://localhost:${porta}/index.html`, capt = process.argv[3] || '';
const res = [], ok = (nome, passou, info) => { res.push({nome, passou: !!passou, info}); console.log((passou ? 'OK   ' : 'FALHA') + ' ' + nome + (info !== undefined ? ' — ' + JSON.stringify(info) : '')); };

(async () => {
  const b = await chromium.launch(), erros = [];
  const p = await b.newPage({viewport: {width: 1600, height: 900}});
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !m.text().includes('willReadFrequently')) erros.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(500);
  await p.click('[data-a="capitao"]');
  await p.waitForFunction(() => Ilha.m && Ilha.m._fundo, null, {timeout: 120000});
  const tipos = await p.evaluate(() => Object.keys(INIMIGOS).filter(t => INIMIGOS[t].folha));
  await p.waitForFunction(ts => ts.every(t => Folhas.inim[t]), tipos, {timeout: 20000}).catch(() => {});

  for (const t of tipos) {
    const r = await p.evaluate(t => {
      const F = FOLHA_INIM, C = F.cel, fo = Folhas.inim[t], E = INIMIGOS[t]; if (!fo) return {carregou: false};
      const g = fo.cv.getContext('2d', {willReadFrequently: true}), d = g.getImageData(0, 0, fo.cv.width, fo.cv.height).data, W = fo.cv.width;
      // pés: linha mais baixa de cada quadro; verde que sobrou; desenho encostado na borda da célula (resto de linha de grade)
      const pes = [], borda = []; let verde = 0, opacos = 0;
      for (let q = 0; q < F.cols * F.linhas; q++) { const ox = (q % F.cols) * C, oy = Math.floor(q / F.cols) * C; let maxY = -1; const lado = [new Set(), new Set(), new Set()];
        for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const i = ((oy + y) * W + ox + x) * 4; if (d[i + 3] <= 40) continue; opacos++; if (y > maxY) maxY = y;
          if (d[i + 3] > 200 && d[i + 1] > d[i] + 60 && d[i + 1] > d[i + 2] + 60) verde++; if (x < 2) lado[0].add(y); if (x > C - 3) lado[1].add(y); if (y < 2) lado[2].add(x); }
        pes.push(maxY); borda.push(+(Math.max(...lado.map(l => l.size)) / C).toFixed(2)); }
      // altura e pés na tela: desenha o inimigo sozinho e mede
      const medir = (e, sx = 200, sy = 300) => { const c = document.createElement('canvas'); c.width = 400; c.height = 400; const x = c.getContext('2d', {willReadFrequently: true});
        desenharInimigoFolha(x, e, fo, sx, sy, false); const dd = x.getImageData(0, 0, 400, 400).data; let y0 = 400, y1 = -1, x0 = 400, x1 = -1, sxm = 0, n = 0;
        for (let y = 0; y < 400; y++) for (let xx = 0; xx < 400; xx++) { const i = (y * 400 + xx) * 4; if (dd[i + 3] > 100 && !(dd[i] < 10 && dd[i + 1] < 10 && dd[i + 2] < 10)) { if (y < y0) y0 = y; if (y > y1) y1 = y; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; sxm += xx; n++; } }
        return {y0, y1, x0, x1, cx: n ? sxm / n : 0}; };
      const agora = Date.now(), dn = Date.now; Date.now = () => agora; // relógio parado: o mesmo quadro em todas as medidas
      const base = {tipo: t, vivo: true, chefe: false, hp: 0, max: 10, nivel: 1, dir: 1, anda: 0, hx: 0, movT: 0, atkT: 0, dorT: 0};
      const parado = medir({...base, hx: 0}), dir = medir({...base}), esq = medir({...base, dir: -1}); Date.now = dn;
      const Q = (e) => Folhas.quadroInimigo({...base, ...e}, agora)[0];
      const linha = i => Math.floor(i / F.cols);
      const anim = {parado: linha(Q({})), anda: linha(Q({movT: agora, anda: 1})), ataque: linha(Q({atkT: agora - 100})), dor: linha(Q({dorT: agora - 100})), queda: linha(Q({vivo: false, morteT: agora - 100})),
        ataqueSeq: [0, 90, 170, 250].map(ms => Q({atkT: agora - ms}) % F.cols), quedaSeq: [0, 130, 260, 390, 700].map(ms => Q({vivo: false, morteT: agora - ms}) % F.cols), quedaEsp: [0, 130, 260, 390, 700].map(ms => { const q = Folhas.quadrosInimigo(t).derrota; return q[Math.min(q.length - 1, Math.floor(ms / 1000 * F.fps.derrota))] % F.cols; }), nQueda: Folhas.quadrosInimigo(t).derrota.length,
        quedaAlfa: [0, 600, 790, 900].map(ms => +Folhas.quadroInimigo({...base, vivo: false, morteT: agora - ms}, agora)[1].toFixed(2)), ataqueSobreDor: linha(Q({atkT: agora - 50, dorT: agora - 50}))};
      const P = PODERES[E.poder];
      return {carregou: true, tam: [fo.cv.width, fo.cv.height], corpo: fo.corpo, altura: E.altura, pes, borda, verde, opacos, parado, dir, esq, anim, icone: !!fo.icone,
        poder: P && P.nome, anim2: P && P.anim, alc: ['corte', 'impacto', 'garra'].includes(P && P.anim) ? 1.2 : 3.5};
    }, t);
    const n = t;
    ok(`[${n}] folha carregada e processada em 1024 × 1280`, r.carregou && r.tam[0] === 1024 && r.tam[1] === 1280, r.tam);
    if (!r.carregou) continue;
    ok(`[${n}] pés de todos os 20 quadros na mesma linha (y = 252)`, r.pes.every(y => y === 252), r.pes);
    ok(`[${n}] fundo verde removido (pixels verdes que sobraram < 0,05%)`, r.verde / r.opacos < .0005, {verde: r.verde, opacos: r.opacos});
    // linha de grade = faixa contínua ao longo da borda; a ponta de uma pinça ou porrete encostando na borda é aceita
    ok(`[${n}] sem resto de linha de grade nas bordas das células (cobertura de cada borda < 30%)`, r.borda.every(v => v < .3), r.borda);
    const alt = r.parado.y1 - r.parado.y0 + 1;
    ok(`[${n}] altura do corpo na tela = ${r.altura} px (±4) no quadro parado`, Math.abs(alt - r.altura) <= 4, {medido: alt, corpoNaCelula: r.corpo});
    ok(`[${n}] pés encostam no chão (y da tela + 5, ±2)`, Math.abs(r.parado.y1 - 305) <= 2, r.parado.y1);
    ok(`[${n}] espelho: para a esquerda é o reflexo exato de para a direita`, Math.abs((r.dir.cx - 200) + (r.esq.cx - 200)) < 2 && Math.abs(r.dir.x0 - 200 + (r.esq.x1 - 200)) <= 2, {dir: r.dir, esq: r.esq});
    const A = r.anim;
    ok(`[${n}] cada estado usa sua linha (parado 0, anda 1, ataque 2, dor 3, queda 4)`, A.parado === 0 && A.anda === 1 && A.ataque === 2 && A.dor === 3 && A.queda === 4, A);
    ok(`[${n}] ataque toca os 4 quadros em ordem; ataque tem prioridade sobre dor`, A.ataqueSeq.join() === '0,1,2,3' && A.ataqueSobreDor === 2, A.ataqueSeq);
    ok(`[${n}] queda toca os ${A.nQueda} quadros do cadastro, fica no último e some até 0,8 s`, A.quedaSeq.join() === A.quedaEsp.join() && A.quedaSeq[4] === A.nQueda - 1 && A.quedaAlfa[0] === 1 && A.quedaAlfa[1] > .5 && A.quedaAlfa[3] === 0, {seq: A.quedaSeq, alfa: A.quedaAlfa});
    if (t === 'grumete') ok(`[${n}] padrão de queda intacto (4 quadros)`, A.nQueda === 4 && A.quedaSeq.join() === '0,1,2,3,3', A.quedaSeq);
    ok(`[${n}] ícone gerado do 1º quadro parado`, r.icone);
    console.log(`      poder: ${r.poder} (${r.anim2}), alcance ${r.alc}`);
  }
  // Grumete: poder Porretada, impacto, corpo a corpo
  const gp = await p.evaluate(() => { const P = PODERES[INIMIGOS.grumete.poder], S = Motor.S; let e; for (let k = 0; k < 200 && (!e || e.tipo !== 'grumete'); k++) e = novoInimigo(S, 0); return {nome: P.nome, anim: P.anim, alc: e.alc, punho: PODERES.punho.nome}; });
  ok('Grumete: poder "Porretada", animação de impacto, alcance corpo a corpo 1,2; Punhos dos personagens intacto', gp.nome === 'Porretada' && gp.anim === 'impacto' && gp.alc === 1.2 && gp.punho === 'Punhos', gp);

  // Ao vivo: morte aparece por 0,8 s e some; depois renasce (outro nível, outro lugar, vivo de novo)
  for (const t of tipos) {
  const vivo = await p.evaluate(async t => { const S = Motor.S, e = Ilha.ents.find(o => o.tipo === t && o.vivo) || Object.assign(Ilha.ents[0], novoInimigo(S, 0), {tipo: t});
    const naLista = () => { const fo = Folhas.inimigo(e.tipo); return e.vivo || (e.morteT && Date.now() - e.morteT < FOLHA_INIM.morte * 1000 && !!fo); };
    ferir(S, e, e.hp + 1, null, false, false); const a = naLista(); await new Promise(r => setTimeout(r, 900)); const b2 = naLista(), renasceEm = +e.morto.toFixed(1);
    e.morto = .05; await new Promise(r => setTimeout(r, 400)); return {logoDepois: a, depois900ms: b2, renasceEm, renasceu: e.vivo && e.hp === e.max && e.nivel >= 1 && e.nivel <= 5}; }, t);
  ok(`[${t}] morte: o corpo fica 0,8 s, some, e o inimigo renasce no tempo normal`, vivo.logoDepois && !vivo.depois900ms && vivo.renasceEm > 6 && vivo.renasceu, vivo);
  }

  const cp = await p.evaluate(() => { const P = PODERES[INIMIGOS.caranguejo.poder], S = Motor.S; let e; for (let k = 0; k < 200 && (!e || e.tipo !== 'caranguejo'); k++) e = novoInimigo(S, 0); return {nome: P.nome, anim: P.anim, alc: e.alc, chefe: !!INIMIGOS.cascalho.folha}; });
  ok('Caranguejo: poder "Pinça", impacto, corpo a corpo 1,2; chefe Barão Cascalho sem folha (inalterado)', cp.nome === 'Pinça' && cp.anim === 'impacto' && cp.alc === 1.2 && !cp.chefe, cp);
  const jv = await p.evaluate(() => { const P = PODERES[INIMIGOS.javali.poder], S = Motor.S; let e; for (let k = 0; k < 400 && (!e || e.tipo !== 'javali'); k++) e = novoInimigo(S, 0); return {nome: P.nome, anim: P.anim, alc: e.alc, queda: Folhas.quadrosInimigo('javali').derrota.length}; });
  ok('Javali: poder "Investida", impacto, corpo a corpo 1,2; queda com 4 quadros', jv.nome === 'Investida' && jv.anim === 'impacto' && jv.alc === 1.2 && jv.queda === 4, jv);
  // Vila: todos os tipos da lista nascem com a mesma chance (1/n), em qualquer nível 1–5
  const dist = await p.evaluate(() => { const S = Motor.S, L = ILHAS[S.ilha].inimigos, c = {}, nv = {}; for (let k = 0; k < 30000; k++) { const e = novoInimigo(S, 0); c[e.tipo] = (c[e.tipo] || 0) + 1; nv[e.tipo] = nv[e.tipo] || new Set(); nv[e.tipo].add(e.nivel); }
    return {lista: L, pct: Object.fromEntries(Object.entries(c).map(([t, n]) => [t, +(n / 300).toFixed(1)])), niveis: Object.fromEntries(Object.entries(nv).map(([t, s]) => [t, [...s].sort().join('')]))}; });
  const alvo = 100 / dist.lista.length;
  ok(`Vila: ${dist.lista.length} tipos com chance igual (${alvo.toFixed(1)}% cada, ±1,5) e níveis 1–5 em todos`, Object.keys(dist.pct).length === dist.lista.length && Object.values(dist.pct).every(v => Math.abs(v - alvo) < 1.5) && Object.values(dist.niveis).every(v => v === '12345'), dist);
  // Ícones nas janelas: Mapa
  await p.evaluate(() => { location.hash = '#mapa'; }); await p.waitForTimeout(800);
  const ic = await p.evaluate(() => [...document.querySelectorAll('.inims span')].map(s => ({nome: s.title, img: !!s.querySelector('img.ico-inim'), svg: !!s.querySelector('svg')})));
  const comFolha = await p.evaluate(() => Object.values(INIMIGOS).filter(e => e.folha).map(e => e.nome));
  ok('janela Mapa: inimigos com folha mostram o ícone dela; os sem folha seguem com o desenho', ic.length && ic.every(x => comFolha.includes(x.nome) ? x.img : x.svg), ic);
  if (capt) await p.screenshot({path: capt + '/janela-mapa.png'});
  ok('sem erros na página', erros.length === 0, erros.slice(0, 5));
  await b.close();
  const f = res.filter(r => !r.passou).length; console.log(`\n${res.length - f}/${res.length} testes passaram`); process.exit(f ? 1 : 0);
})();
