#!/usr/bin/env node
// =====================================================================
// Validação automática de um mapa autoral (padrão definido na revisão da Vila do Moinho).
// Uso:  python3 -m http.server 8765   (na pasta do jogo, em outro terminal)
//       node ferramentas/validar-mapa.js [porta=8765] [ilha=0]
// Precisa do Playwright (npm i playwright). Sai com código 1 se algum critério obrigatório falhar.
// Critérios: docs/PADRAO-MAPAS.md (seção "Validação").
// =====================================================================
const {chromium} = require('playwright');
const porta = process.argv[2] || 8765, ilha = +(process.argv[3] || 0);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1600, height: 900}}), erros = [];
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !m.text().includes('willReadFrequently')) erros.push(m.text()); });  // o aviso de leitura vem das medições deste script
  await p.goto(`http://localhost:${porta}/index.html`); await p.waitForTimeout(500);
  await p.click('[data-a="capitao"]');
  await p.evaluate(i => { Motor.S.ilha = i; Motor.S.liberada = Math.max(Motor.S.liberada, i); }, ilha);
  await p.waitForFunction(() => Ilha.m && Ilha.m.autoral && Ilha.m._fundo, null, {timeout: 120000});
  const r = await p.evaluate(() => {
    const m = Ilha.m, g = m.g, ch = m.chao, id = (x, y) => y * IW + x, o = {};
    // chão sem buracos transparentes
    const d = m._fundo.getContext('2d').getImageData(0, 0, m._fundo.width, m._fundo.height).data; let tr = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) tr++; o.chaoTransparente = tr;
    // quem bloqueia cada bloco
    const dono = {}; for (const ob of m.objs) { if (ob.S.plano || ob.S.passa || !ob.S.pe) continue; for (let y = ob.y; y < ob.y + ob.h; y++) for (let x = ob.x; x < ob.x + ob.w; x++) (dono[id(x, y)] = dono[id(x, y)] || []).push(ob.s + '@' + ob.x + ',' + ob.y); }
    o.trilhaBloqueada = []; for (let k = 0; k < IW * IH; k++) if (':='.includes(ch[k]) && !ANDA.has(g[k])) o.trilhaBloqueada.push((k % IW) + ',' + ((k / IW) | 0) + ' ' + (dono[k] || ['terreno']).join('/'));
    o.basesSobrepostas = [...new Set(Object.values(dono).filter(v => v.length > 1).map(v => v.join(' x ')))];
    const naTrilha = ob => { for (let y = ob.y; y < ob.y + ob.h; y++) for (let x = ob.x; x < ob.x + ob.w; x++) if (':='.includes(ch[id(x, y)])) return true; return false; };
    o.enfeiteNaTrilha = m.objs.filter(ob => (ob.S.plano || ob.S.passa) && !/doca|barco|plantacao/.test(ob.s) && naTrilha(ob)).map(ob => ob.s + '@' + ob.x + ',' + ob.y);
    // colisão invisível: bloco sólido sem nenhuma peça desenhada por cima
    const vis = new Uint8Array(IW * IH); for (const ob of m.objs) { if (ob.S.plano) continue; const q = retPeca(ob); for (let y = Math.floor(q.y / TL); y <= Math.floor((q.y + q.h) / TL); y++) for (let x = Math.floor(q.x / TL); x <= Math.floor((q.x + q.w) / TL); x++) if (x >= 0 && y >= 0 && x < IW && y < IH) vis[id(x, y)] = 1; }
    o.colisaoInvisivel = []; for (let k = 0; k < IW * IH; k++) if ([B.ARVORE, B.OBJ, B.PEDRA].includes(g[k]) && !vis[k]) o.colisaoInvisivel.push((k % IW) + ',' + ((k / IW) | 0));
    // alcance a pé a partir do cais (portões abertos): bolsões sem saída
    const alc = new Uint8Array(IW * IH), f = [id(Math.floor(CAIS_POS.x), Math.floor(CAIS_POS.y))]; alc[f[0]] = 1;
    while (f.length) { const k = f.pop(), x = k % IW, y = (k / IW) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= IW || ny >= IH) continue; const n = id(nx, ny); if (!alc[n] && ANDA.has(g[n])) { alc[n] = 1; f.push(n); } } }
    o.bolsoes = []; for (let k = 0; k < IW * IH; k++) if (ANDA.has(g[k]) && g[k] !== B.CAIS && !alc[k]) o.bolsoes.push((k % IW) + ',' + ((k / IW) | 0));
    o.penhascoAndavel = [...Array(IW * IH).keys()].filter(k => ch[k] === '^' && ANDA.has(g[k])).length;
    o.unico = !!m.unico; o.muroOuPortao = m.unico ? m.g.filter(t => t === B.ROCHA || t === B.PORTAO).length : 0;
    o.niveis = [...new Set(Ilha.ents.map(e => e.nivel))].sort((a, b) => a - b); o.faixa = faixaMapa(m.i); o.chefes = Ilha.ents.filter(e => e.chefe).length;
    o.spawnsPorArea = m.spawns.map(s => s.length); o.spawnInvalido = m.spawns.flat().filter(([x, y]) => !ANDA.has(g[id(Math.floor(x), Math.floor(y))]) || !alc[id(Math.floor(x), Math.floor(y))]).length;
    o.imagensFalhas = Object.entries(MAPA_IMG).filter(([k, v]) => v instanceof HTMLImageElement && !(v.complete && v.naturalWidth > 0)).map(([k]) => k);
    o.pecasDesconhecidas = m.autoral.objetos.filter(ob => !MAPA_SPRITES[ob.s]).map(ob => ob.s);
    o.objetos = m.objs.length; o.imagens = Object.values(MAPA_IMG).filter(v => v instanceof HTMLImageElement).length;
    return o;
  });
  // desempenho: tempo de desenho por quadro em 3 pontos (mediana)
  r.msPorQuadro = [];
  for (const [x, y] of [[16, 22], [36, 24], [60, 12]]) {
    await p.evaluate(([x, y]) => Ilha.posicionar(Motor.S, x, y), [x, y]); await p.waitForTimeout(800);
    r.msPorQuadro.push(await p.evaluate(() => { const cv = document.querySelector('canvas'), g = cv.getContext('2d'), t = []; for (let i = 0; i < 30; i++) { const a = performance.now(); desenharIlha(cv, g, 1 / 60); g.getImageData(0, 0, 1, 1); t.push(performance.now() - a); } t.sort((a, b) => a - b); return +t[15].toFixed(1); }));
  }
  // caça automática em cada área: nenhum passo em bloco proibido
  r.caca = [];
  // mapa único: uma só área, caçada por mais tempo
  for (const z of r.unico ? [0] : [0, 1, 2]) {
    await p.evaluate(z => { const S = Motor.S; if (!Ilha.m.unico) S.zonas[S.ilha] = [99, 99, 0]; Motor.sess.abates = 0; Acoes.zonaCaca(z); }, z);
    let ruim = 0; for (let i = 0; i < (r.unico ? 60 : 30); i++) { await p.waitForTimeout(500); ruim += await p.evaluate(() => { const L = Ilha.lider; return ANDA.has(tipoI(Ilha.m, Math.floor(L.x), Math.floor(L.y))) ? 0 : 1; }); }
    r.caca.push({area: z + 1, passosProibidos: ruim, abates: await p.evaluate(() => Motor.sess.abates)});
  }
  r.errosNoConsole = erros;
  console.log(JSON.stringify(r, null, 1));
  // obrigatórios (o resto é informativo: trilha que termina na porta, bolsão dentro de horta cercada)
  const falhas = [];
  if (r.chaoTransparente) falhas.push('chão com buracos');
  if (r.basesSobrepostas.length) falhas.push('bases sobrepostas');
  if (r.enfeiteNaTrilha.length) falhas.push('enfeite no caminho');
  if (r.colisaoInvisivel.length) falhas.push('colisão invisível');
  if (r.penhascoAndavel) falhas.push('penhasco andável');
  if (r.spawnInvalido || (r.unico ? r.spawnsPorArea[0] < 90 : r.spawnsPorArea.slice(0, 3).some(n => n < 30))) falhas.push('pontos de nascimento');
  if (r.imagensFalhas.length || r.pecasDesconhecidas.length) falhas.push('imagens/peças');
  if (r.caca.some(c => c.passosProibidos || !c.abates)) falhas.push('caça automática');
  if (r.unico && (r.muroOuPortao || r.chefes || r.niveis.some(n => n < r.faixa.min || n > r.faixa.max))) falhas.push('mapa único com muro, chefe ou monstro fora da faixa de níveis');
  if (r.errosNoConsole.length) falhas.push('erros no console');
  console.log(falhas.length ? 'REPROVADO: ' + falhas.join(', ') : 'APROVADO');
  await b.close(); process.exit(falhas.length ? 1 : 0);
})();
