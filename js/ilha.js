// =====================================================================
// VELAS DO ABISMO — ILHAS (mapa em blocos e simulação da caça em terra)
// Sem DOM: gera o mapa de cada ilha e move a tripulação e os inimigos.
// O barco só atraca no cais; as lutas acontecem na ilha.
// =====================================================================
const IW = 80, IH = 48;
const B = {AGUA:0, AREIA:1, GRAMA:2, TRILHA:3, CAIS:4, ROCHA:5, PORTAO:6, ARVORE:7, PEDRA:8, ARENA:9, PENHASCO:10, OBJ:11}; // PENHASCO e OBJ: só nos mapas autorais (js/mapa-autoral.js)
const ANDA = new Set([B.AREIA, B.GRAMA, B.TRILHA, B.CAIS, B.PORTAO, B.ARENA]);
const ZX = [11, 29, 47, 65];            // onde começa cada área (0, 1, 2, covil)
const PALICADA_X = [28, 46, 64];        // paliçada antes das áreas 1, 2 e covil
const CAIS_POS = {x:7.5, y:24.5}, ARENA_POS = {x:72.5, y:24.5};
const VEL_TRIP = 4.2, VEL_INIM = 2.4, AGGRO = 4.5, COLA = 12;

const hashI = (x, y, s = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
function ruidoI(x, y, e, s) { const fx = x / e, fy = y / e, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sm = t => t * t * (3 - 2 * t);
  const a = hashI(ix, iy, s), b = hashI(ix + 1, iy, s), c = hashI(ix, iy + 1, s), d = hashI(ix + 1, iy + 1, s);
  return a + (b - a) * sm(tx) + (c - a) * sm(ty) + (a - b - c + d) * sm(tx) * sm(ty); }
const zonaX = x => x < ZX[0] ? -1 : x < ZX[1] ? 0 : x < ZX[2] ? 1 : x < ZX[3] ? 2 : 3;
// zona de x no mapa atual: num mapa único tudo fora do cais é a área 0
const zonaI = x => Ilha.m && Ilha.m.unico ? (x < ZX[0] ? -1 : 0) : zonaX(x);

// ---------------- geração ----------------
const _mapas = {};
function gerarIlha(i) {
  if (_mapas[i]) return _mapas[i];
  if (MAPAS_AUTORAIS[i]) return _mapas[i] = gerarAutoral(i); // ilha montada à mão com arte própria
  const th = TEMAS_ILHA[ILHAS[i].mar], sd = i * 13 + 7, g = new Uint8Array(IW * IH);
  const id = (x, y) => y * IW + x, R = k => hashI(i, k, 91);
  for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) {
    const dx = (x - 41) / 38, dy = (y - 24) / 20.5, d = dx * dx + dy * dy + (ruidoI(x, y, 6, sd) - .5) * .45;
    g[id(x, y)] = d > 1 ? B.AGUA : d > .8 ? B.AREIA : B.GRAMA;
  }
  // trilha do cais até o covil, passando por uma abertura em cada paliçada
  const gy = PALICADA_X.map((_, k) => 17 + Math.floor(R(k) * 15));
  const pts = [[CAIS_POS.x, 24], [19, 14 + R(5) * 20], [PALICADA_X[0], gy[0]], [37, 14 + R(6) * 20], [PALICADA_X[1], gy[1]], [55, 14 + R(7) * 20], [PALICADA_X[2], gy[2]], [ARENA_POS.x, 24]];
  const trilha = new Set();
  for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let j = 0; j <= n; j++) { const u = j / n, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 2);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 0; b++) { const xx = x + b, yy = y + a; if (xx > 0 && yy > 0 && xx < IW - 1 && yy < IH - 1) { g[id(xx, yy)] = B.TRILHA; trilha.add(id(xx, yy)); } } } }
  // arena do chefe
  for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) if (Math.hypot(x + .5 - ARENA_POS.x, (y + .5 - ARENA_POS.y) * 1.2) < 5.5) g[id(x, y)] = B.ARENA;
  // cais de madeira entrando no mar, onde o barco atraca
  for (let y = 21; y <= 27; y++) for (let x = 5; x <= 10; x++) if (g[id(x, y)] !== B.TRILHA) g[id(x, y)] = B.AREIA;
  for (let y = 23; y <= 25; y++) for (let x = 1; x <= 4; x++) g[id(x, y)] = B.CAIS;
  // paliçadas: muro de pedra de ponta a ponta da ilha, com um portão na trilha
  PALICADA_X.forEach((px, k) => { for (let y = 0; y < IH; y++) { const t = g[id(px, y)]; if (t === B.AGUA) continue; g[id(px, y)] = Math.abs(y - gy[k]) <= 1 ? B.PORTAO : B.ROCHA; } });
  // árvores e pedras (longe da trilha, do cais e da arena)
  const perto = (x, y, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const t = g[id(Math.max(0, Math.min(IW - 1, x + b)), Math.max(0, Math.min(IH - 1, y + a)))]; if (t === B.TRILHA || t === B.ARENA || t === B.PORTAO || t === B.CAIS) return true; } return false; };
  for (let y = 1; y < IH - 1; y++) for (let x = 1; x < IW - 1; x++) {
    const t = g[id(x, y)]; if (t !== B.GRAMA && t !== B.AREIA) continue; if (x < ZX[0] + 1 || perto(x, y, 1)) continue;
    const h = hashI(x, y, sd), mata = ruidoI(x, y, 7, sd + 3) > .66 ? .12 : 0;
    if (t === B.GRAMA && h < th.densidade + mata) g[id(x, y)] = B.ARVORE;
    else if (h > .975) g[id(x, y)] = B.PEDRA;
  }
  // só vale o que dá para alcançar a pé a partir do cais (com todos os portões abertos)
  const alc = new Uint8Array(IW * IH), fila = [id(Math.floor(CAIS_POS.x), Math.floor(CAIS_POS.y))]; alc[fila[0]] = 1;
  while (fila.length) { const k = fila.pop(), x = k % IW, y = (k / IW) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= IW || ny >= IH) continue; const n = id(nx, ny); if (!alc[n] && ANDA.has(g[n])) { alc[n] = 1; fila.push(n); } } }
  const spawns = [[], [], [], []];
  for (let y = 0; y < IH; y++) for (let x = 0; x < IW; x++) { const k = id(x, y); if (ANDA.has(g[k]) && !alc[k]) g[k] = B.ARVORE;
    if (alc[k] && (g[k] === B.GRAMA || g[k] === B.AREIA || g[k] === B.TRILHA)) { const z = zonaX(x); if (z >= 0 && z < 3 && x !== PALICADA_X[z] && x > ZX[z] + 1) spawns[z].push([x + .5, y + .5]); } }
  return _mapas[i] = {i, g, th, gy, spawns};
}

// ---------------- estado da ilha (não é salvo) ----------------
// trip: os até 3 da equipe (cada um com a sua vida); só trip[ativo] está em campo.
const Ilha = {pend:[], m:null, trip:[], ativo:0, descansando:false, pedido:0, pedido2:0, pedido4:0, buffFim:null, ents:[], lider:null, cam:[], alvo:null, nocaute:0, recalc:0, trocaT:0};
const TROCA_CD = 2;
const tipoI = (m, x, y) => x < 0 || y < 0 || x >= IW || y >= IH ? B.AGUA : m.g[y * IW + x];
function portaoAberto(S, x) { const k = PALICADA_X.indexOf(x); return k < 0 || zonaAberta(S, S.ilha, k + 1); }
function andavelI(S, x, y) { const m = Ilha.m, t = tipoI(m, x, y); if (!ANDA.has(t)) return false; return t !== B.PORTAO || portaoAberto(S, x); }

function caminhoI(S, sx, sy, tx, ty, lim = 3000) {
  sx = Math.floor(sx); sy = Math.floor(sy); tx = Math.floor(tx); ty = Math.floor(ty);
  if (!andavelI(S, tx, ty)) return null;
  const k = (x, y) => y * IW + x, ab = [[sx, sy, 0, 0]], gg = new Map([[k(sx, sy), 0]]), de = new Map(); let n = 0;
  while (ab.length && n++ < lim) {
    let bi = 0; for (let j = 1; j < ab.length; j++) if (ab[j][3] < ab[bi][3]) bi = j;
    const [x, y] = ab.splice(bi, 1)[0];
    if (x === tx && y === ty) { const p = []; let c = k(x, y); while (c !== k(sx, sy)) { p.push([c % IW + .5, Math.floor(c / IW) + .5]); c = de.get(c); } return p.reverse(); }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = x + dx, ny = y + dy; if (!andavelI(S, nx, ny)) continue;
      if (dx && dy && (!andavelI(S, x + dx, y) || !andavelI(S, x, y + dy))) continue;
      const ng = gg.get(k(x, y)) + (dx && dy ? 1.414 : 1);
      if (ng < (gg.get(k(nx, ny)) ?? 1e9)) { gg.set(k(nx, ny), ng); de.set(k(nx, ny), k(x, y)); ab.push([nx, ny, ng, ng + Math.hypot(tx - nx, ty - ny)]); }
    }
  }
  return null;
}
function moverI(S, ob, tx, ty, vel, dt) {
  const dx = tx - ob.x, dy = ty - ob.y, d = Math.hypot(dx, dy); if (d < .05) return true;
  const st = Math.min(d, vel * dt), nx = ob.x + dx / d * st, ny = ob.y + dy / d * st;
  if (andavelI(S, Math.floor(nx), Math.floor(ny))) { ob.x = nx; ob.y = ny; }
  else if (andavelI(S, Math.floor(nx), Math.floor(ob.y))) ob.x = nx;
  else if (andavelI(S, Math.floor(ob.x), Math.floor(ny))) ob.y = ny;
  else return true;
  if (Math.abs(dx) > .01) ob.dir = dx > 0 ? 1 : -1; ob.ori = Math.abs(dy) > Math.abs(dx) * 1.2 ? (dy > 0 ? 'frente' : 'costas') : 'lado'; ob.anda += st; ob.movT = Date.now();
  return d <= st + .01;
}

function novoInimigo(S, z, chefe) {
  const m = Ilha.m, il = ILHAS[S.ilha];
  let p; if (chefe) p = [ARENA_POS.x, ARENA_POS.y];
  else { const L = m.spawns[z]; if (!L.length) return null; p = L[Math.floor(Math.random() * L.length)]; }
  // nível do monstro: no mapa único cada um sorteia o seu pela faixa e pelos pesos do mapa (de novo a cada renascimento)
  const nv = !chefe && m.unico ? sortearNivel(S.ilha) : nivelZona(S.ilha, z) + 1;
  const tipo = chefe ? il.chefe : il.inimigos[Math.floor(Math.random() * il.inimigos.length)], st = inimigoStats(nv - 1, chefe), P = PODERES[INIMIGOS[tipo].poder];
  return {tipo, z, chefe:!!chefe, x:p[0], y:p[1], hx:p[0], hy:p[1], hp:st.hp, max:st.hp, atk:st.atk, def:st.def, vel:st.vel, cd:1, vivo:true, morto:0,
    aggro:null, dest:null, espera:Math.random() * 3, dir:-1, anda:0, poder:INIMIGOS[tipo].poder, alc:['corte', 'impacto', 'garra'].includes(P.anim) ? 1.2 : 3.5, nivel:nv};
}
// Números de cada habilidade: o padrão do jogo, trocado pelo "kit" do personagem (dados.js, pacote ou ficha).
// n = 1 (Q), 2 (E), 4 (F) ou 3 (forma R). Dano em % do ATQ.
function kitHab(id, n) {
  const p = PID[id] || {}, k = p.kit || {}, P = PODERES[poderChave(p)] || {};
  const pad = n === 3 ? {atk:Math.round((BUFF.atk - 1) * 100), crit:0, vel:Math.round((BUFF.vel - 1) * 100), dura:BUFF.dura, recarga:BUFF.recarga, prox:0}
    : n === 2 ? {tipo:'area', dano:HAB2.mult * 100, alvos:0, proj:1, recarga:HAB2.recarga, efeito:'', chance:0, alcance:''}
    : n === 4 ? {tipo:HAB3.raio ? 'area' : 'alvo', dano:HAB3.mult * 100, alvos:0, proj:1, recarga:HAB3.recarga, efeito:'', chance:0, alcance:''}
    : {tipo:P.area ? 'area' : 'alvo', dano:P.area ? 220 : 320, alvos:0, proj:1, recarga:7, efeito:'', chance:0, alcance:''};
  const o = k['_qerf'[n]] || {}, r = {...pad}; for (const c in o) if (o[c] !== '' && o[c] != null) r[c] = typeof pad[c] === 'number' ? +o[c] : o[c];
  return r;
}
function membro(S, id, x, y) { const a = atributos(S, id); return {id, x, y, hp:a.hp, max:a.hp, atk:a.atk, def:a.def, vel:a.vel, alc:a.alc, crit:a.crit, critDano:a.critDano, cd:Math.random(), sk:4 + Math.random() * 3, skMax:kitHab(id, 1).recarga, sk2:8 + Math.random() * 4, sk2Max:kitHab(id, 2).recarga, sk4:12 + Math.random() * 4, sk4Max:kitHab(id, 4).recarga, sk3:0, sk3Max:kitHab(id, 3).recarga, buff:0, poder:poderChave(PID[id]), down:false, dir:1, anda:0, alvo:null}; }

Ilha.entrar = function (S) {
  Ilha.m = gerarIlha(S.ilha); Ilha.ents = []; Ilha.alvo = null; Ilha.cam = []; Ilha.nocaute = 0;
  if (Ilha.m.unico) { S.zonaCaca = 0; for (let k = 0; k < EQ.porZona * 3; k++) { const e = novoInimigo(S, 0); if (e) Ilha.ents.push(e); } } // mapa único: sem chefe
  else { for (let z = 0; z < 3; z++) for (let k = 0; k < EQ.porZona; k++) { const e = novoInimigo(S, z); if (e) Ilha.ents.push(e); }
    Ilha.ents.push(novoInimigo(S, 3, true)); }
  Ilha.posicionar(S, CAIS_POS.x, CAIS_POS.y);
  ev({t:'entrou', ilha:S.ilha});
};
Ilha.sair = function () { Ilha.pend = []; Ilha.m = null; Ilha.ents = []; Ilha.trip = []; Ilha.ativo = 0; };
Ilha.posicionar = function (S, x, y) {
  Ilha.trip = S.time.map(id => membro(S, id, x, y));
  Ilha.ativo = 0; Ilha.lider = Ilha.trip[0]; Ilha.cam = []; Ilha.alvo = null;
};
// mantém vida e posição, mas aplica novos atributos e mudanças na equipe
Ilha.atualizarTripulacao = function () {
  const S = Motor.S; if (!Ilha.m || !S) return;
  const L = Ilha.lider || {x:CAIS_POS.x, y:CAIS_POS.y, id:null}, antigos = Object.fromEntries(Ilha.trip.map(t => [t.id, t]));
  Ilha.trip = S.time.map(id => { const o = antigos[id], n = membro(S, id, L.x, L.y);
    if (o) { n.hp = Math.round(n.max * o.hp / o.max); n.down = o.down; n.cd = o.cd; n.sk = o.sk; n.sk2 = o.sk2; n.sk4 = o.sk4; n.sk3 = o.sk3; n.buff = o.buff; n.formaT = o.formaT; n.dir = o.dir; } return n; });
  const k = Ilha.trip.findIndex(t => t.id === L.id);
  Ilha.ativo = k >= 0 ? k : Math.max(0, Ilha.trip.findIndex(t => !t.down));
  Ilha.lider = Ilha.trip[Ilha.ativo];
};
// Troca quem está em campo. O novo entra no lugar do anterior.
Ilha.trocar = function (S, k, forcado) {
  const t = Ilha.trip[k], L = Ilha.lider;
  if (!t || k === Ilha.ativo) return null;
  if (t.down) return `${PID[t.id].nome} está caído. Espere se recuperar.`;
  if (!forcado && Ilha.trocaT > 0) return `Aguarde ${Math.ceil(Ilha.trocaT)} s para trocar de novo.`;
  t.x = L.x; t.y = L.y; t.dir = L.dir; t.cd = Math.min(t.cd, .4);
  Ilha.ativo = k; Ilha.lider = t; Ilha.trocaT = TROCA_CD;
  Ilha.ents.forEach(e => { if (e.aggro === L) e.aggro = t; });
  ev({t:'troca', id:t.id, forcado:!!forcado}); return null;
};
const vivoT = t => !t.down;
const naoNoCais = (x) => x >= ZX[0];
Ilha.ir = function (S, tx, ty) { const L = Ilha.lider; if (!L) return false; const p = caminhoI(S, L.x, L.y, tx, ty); if (p) { Ilha.cam = p; return true; } return false; };
Ilha.tocar = function (S, tx, ty) {
  const e = Ilha.ents.filter(e => e.vivo).sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty))[0];
  if (e && Math.hypot(e.x - tx, e.y - ty) < 1.2) { Ilha.alvo = e; Ilha.cam = []; return 'alvo'; }
  S.auto = false; Ilha.descansando = false; Ilha.alvo = null; return Ilha.ir(S, tx, ty) ? 'andar' : null;
};
// Botão de habilidade: pede o golpe especial; ele sai assim que houver um inimigo ao alcance.
// n = 1 (tecla Q), 2 (tecla E) ou 3 (forma/buff, tecla R).
Ilha.usarHabilidade = function (S, n = 1) {
  const L = Ilha.lider; if (!L || L.down || S.viagem) return 'Ninguém em campo.';
  if (n === 3) { if (L.buff > 0) return `A forma já está ativa: ${Math.ceil(L.buff)} s.`; if (L.sk3 > 0) return `Forma recarregando: ${Math.ceil(L.sk3)} s.`; ativarForma(L); return null; }
  const sk = n === 4 ? L.sk4 : n === 2 ? L.sk2 : L.sk; if (sk > 0) return `Habilidade recarregando: ${Math.ceil(sk)} s.`;
  if (!Ilha.ents.some(e => e.vivo && Math.hypot(e.x - L.x, e.y - L.y) < 6) || !naoNoCais(L.x)) return 'Nenhum inimigo por perto.';
  if (n === 4) Ilha.pedido4 = 3; else if (n === 2) Ilha.pedido2 = 3; else Ilha.pedido = 3; return null;
};
Ilha.irZona = function (S, z) { const m = Ilha.m; if (!m) return; const L = m.spawns[Math.min(z, 2)]; if (z >= 3) Ilha.ir(S, ARENA_POS.x - 4, ARENA_POS.y); else if (L.length) { const p = L[Math.floor(L.length / 2)]; Ilha.ir(S, p[0], p[1]); } };

function escolherAlvo(S) {
  const L = Ilha.lider, z = S.zonaCaca, A = S.autoCfg; let best = null, bs = 1e9;
  const longe = zonaI(L.x) !== z; // ainda a caminho da área: aceita qualquer um dela
  for (const e of Ilha.ents) { if (!e.vivo) continue; if (e.z !== z && !e.aggro) continue;
    const d = Math.hypot(e.x - L.x, e.y - L.y); if (!e.aggro && !longe && d > A.raio) continue;
    // mais forte / mais fraco: pelo nível do monstro primeiro, depois pela vida (máxima / atual) e por fim pela distância
    const sc = e.aggro ? d - 1e9 : A.alvo === 'fraco' ? e.nivel * 1e6 + e.hp + d * .01 : A.alvo === 'forte' ? -e.nivel * 1e6 - e.max + d * .01 : d;
    if (sc < bs) { bs = sc; best = e; } }
  // mapa único: ninguém no raio de busca → procura no mapa inteiro com a mesma regra (mais perto / mais forte / mais fraco);
  // o mapa é grande e, sem isso, o automático fica parado
  if (!best && Ilha.m && Ilha.m.unico) for (const e of Ilha.ents) { if (!e.vivo || e.z !== z) continue; const d = Math.hypot(e.x - L.x, e.y - L.y);
    const sc = A.alvo === 'fraco' ? e.nivel * 1e6 + e.hp + d * .01 : A.alvo === 'forte' ? -e.nivel * 1e6 - e.max + d * .01 : d; if (sc < bs) { bs = sc; best = e; } }
  return best;
}
// Regras de vida do automático: trocar de personagem e descansar no cais.
function cuidarVida(S) {
  const A = S.autoCfg, L = Ilha.lider, T = Ilha.trip; if (!S.auto || L.down) return;
  const pct = L.hp / L.max * 100;
  if (A.trocar > 0 && pct < A.trocar && Ilha.trocaT <= 0) {
    let k = -1, mel = .6; T.forEach((t, i) => { if (i !== Ilha.ativo && !t.down && t.hp / t.max > mel) { mel = t.hp / t.max; k = i; } });
    if (k >= 0) { Ilha.trocar(S, k, false); return; }
  }
  if (A.descansar > 0 && pct < A.descansar && naoNoCais(L.x) && !Ilha.descansando) { Ilha.descansando = true; Ilha.alvo = null; Ilha.ir(S, CAIS_POS.x, CAIS_POS.y); ev({t:'descanso'}); }
  if (Ilha.descansando && !naoNoCais(L.x) && pct >= 95) { Ilha.descansando = false; ev({t:'descansou'}); }
}
function ativarForma(L) {
  const k = kitHab(L.id, 3); L.buff = k.dura; L.sk3 = L.sk3Max; L.formaT = Date.now(); L.travado = BUFF.transforma; Ilha.cam = []; L.prox = k.prox > 0 ? 1 + k.prox / 100 : 0;
  ev({t:'buff', id:L.id, x:L.x, y:L.y});
}
// Ferida num inimigo: número na tela e, se zerar a vida, morte e recompensa.
function ferir(S, a, d, quem, crit, skill) {
  a.hp -= d; if (quem) a.aggro = a.aggro || quem; ev({t:'dano', x:a.x, y:a.y, q:d, crit, skill:!!skill, lado:'ini'});
  if (a.hp <= 0) { a.vivo = false; a.morteT = Date.now(); a.morto = a.chefe ? EQ.chefeRenasce : EQ.renasce; a.aggro = null; a.sangra = null; a.quebraT = 0; if (Ilha.alvo === a) Ilha.alvo = null; recompensa(S, a.tipo, a.z, a.chefe, quem ? quem.id : Ilha.lider && Ilha.lider.id, a.nivel); ev({t:'morte', x:a.x, y:a.y, chefe:a.chefe}); }
}
// Quem a habilidade acerta: um alvo, todos em volta do alvo (área) ou todos num corredor reto (linha).
function alvosHab(quem, e, k) {
  let L;
  if (k.tipo === 'linha') { const dx = e.x - quem.x, dy = e.y - quem.y, n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
    L = Ilha.ents.filter(o => { if (!o.vivo) return false; const px = o.x - quem.x, py = o.y - quem.y, t = px * ux + py * uy; return t > -.3 && t < LINHA.alc && Math.abs(px * uy - py * ux) < LINHA.larg; })
      .sort((a, b) => Math.hypot(a.x - quem.x, a.y - quem.y) - Math.hypot(b.x - quem.x, b.y - quem.y));
    if (!L.includes(e)) L.unshift(e); }
  else if (k.tipo === 'area') L = Ilha.ents.filter(o => o.vivo && Math.hypot(o.x - e.x, o.y - e.y) < 3).sort((a, b) => (a === e ? -1 : b === e ? 1 : Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)));
  else L = [e];
  return k.alvos > 0 ? L.slice(0, k.alvos) : L;
}
// skill: false = ataque normal, 1 = Q, 2 = E, 4 = F.
function golpe(S, quem, e, skill) {
  const k = skill ? kitHab(quem.id, skill) : null, alvos = k ? alvosHab(quem, e, k) : [e], fb = quem.buff > 0 ? kitHab(quem.id, 3) : null;
  if (skill && PID[quem.id].papel === 'suporte') { const c = Math.round(quem.atk * 2.5); quem.hp = Math.min(quem.max, quem.hp + c); ev({t:'cura', q:c}); }
  if (skill) quem.travado = 16 / FOLHA.fps.especial; // fica parado enquanto a habilidade toca
  quem.atkT = Date.now(); if (skill === 2) quem.esp2T = quem.atkT; else if (skill === 4) quem.esp3T = quem.atkT; else if (skill) quem.espT = quem.atkT; const atraso = skill ? IMPACTO.hab : IMPACTO.golpe;
  ev({t:'ataque', de:{x:quem.x, y:quem.y}, para:{x:e.x, y:e.y}, poder:quem.poder, skill:!!skill, hab:skill || 0, perto:k && k.alcance ? k.alcance === 'perto' : quem.alc < 2, linha:k && k.tipo === 'linha', proj:k ? k.proj : 1, atraso, id:quem.id, lado:'trip'});
  const prox = quem.prox || 1; quem.prox = 0; // bônus do próximo golpe depois da forma
  const atk = quem.atk * (fb ? 1 + fb.atk / 100 : 1) * (k ? k.dano / 100 : 1) * prox, critM = (quem.critDano || 180) / 100 * (fb ? 1 + fb.crit / 100 : 1);
  for (const a of alvos) for (let i = 0; i < (k ? Math.max(1, k.proj) : 1); i++) Ilha.pend.push({t:atraso + i * IMPACTO.entre, f:() => {
    if (!a.vivo) return;
    const crit = Math.random() * 100 < (quem.crit || 10), d = Math.round(dano(atk, a.def * (a.quebraT > 0 ? EFEITOS_HAB.quebra.def : 1)) * (crit ? critM : 1));
    ferir(S, a, d, quem, crit, skill);
    if (a.vivo && k && EFEITOS_HAB[k.efeito] && i === 0 && Math.random() * 100 < k.chance) {
      if (k.efeito === 'sangra') a.sangra = {t:EFEITOS_HAB.sangra.dura, q:Math.max(1, Math.round(quem.atk * EFEITOS_HAB.sangra.porSeg)), tick:1, de:quem};
      else a.quebraT = EFEITOS_HAB.quebra.dura;
      ev({t:'status', x:a.x, y:a.y, ef:k.efeito});
    }
  }});
}

Ilha.passo = function (S, dt) {
  // golpes já lançados: o dano cai no momento do impacto da animação
  if (Ilha.pend.length) { const pr = []; for (const g of Ilha.pend) { g.t -= dt; if (g.t <= 0) pr.push(g); } if (pr.length) { Ilha.pend = Ilha.pend.filter(g => g.t > 0); pr.forEach(g => g.f()); } }
  const m = Ilha.m; if (!m || !Ilha.trip.length) return;
  const T = Ilha.trip, regen = .04 + .01 * S.barco.cozinha, regenReserva = .02 + .02 * (S.barco.enfermaria || 0);
  Ilha.trocaT = Math.max(0, Ilha.trocaT - dt);
  // todos caídos: volta ao cais
  if (Ilha.nocaute > 0) { Ilha.nocaute -= dt; if (Ilha.nocaute <= 0) { Ilha.posicionar(S, CAIS_POS.x, CAIS_POS.y); Ilha.ents.forEach(e => e.aggro = null); ev({t:'volta'}); } return; }
  let L = Ilha.lider;
  const emLuta = Ilha.ents.some(e => e.vivo && e.aggro);
  // vida: quem está em campo cura fora de luta (muito no cais); a reserva cura sempre, devagar
  T.forEach((t, k) => {
    if (k !== Ilha.ativo) { if (t.buff > 0) t.buff = Math.max(0, t.buff - dt); if (t.sk3 > 0) t.sk3 = Math.max(0, t.sk3 - dt); t.hp = Math.min(t.max, t.hp + t.max * regenReserva * dt); if (t.down && t.hp >= t.max * .5) { t.down = false; ev({t:'levantou', id:t.id}); } return; }
    if (!t.down) t.hp = Math.min(t.max, t.hp + t.max * (naoNoCais(t.x) ? (emLuta ? 0 : regen) : .25) * dt);
  });
  // alvo e caminho
  if (Ilha.alvo && !Ilha.alvo.vivo) Ilha.alvo = null;
  cuidarVida(S); L = Ilha.lider;
  if (Ilha.descansando && naoNoCais(L.x) && !Ilha.cam.length) Ilha.ir(S, CAIS_POS.x, CAIS_POS.y);
  if (!Ilha.alvo && !Ilha.descansando) { let best = null, bs = 4; for (const e of Ilha.ents) if (e.vivo && e.aggro) { const d = Math.hypot(e.x - L.x, e.y - L.y); if (d < bs) { bs = d; best = e; } } Ilha.alvo = best; }
  if (S.auto && !Ilha.alvo && !Ilha.descansando) { Ilha.alvo = escolherAlvo(S); if (!Ilha.alvo && !Ilha.cam.length && zonaI(L.x) !== S.zonaCaca) Ilha.irZona(S, S.zonaCaca); }
  const a = Ilha.alvo, d = a ? Math.hypot(a.x - L.x, a.y - L.y) : 99;
  if (a) { if (d > L.alc - .2) { Ilha.recalc -= dt; if (!Ilha.cam.length || Ilha.recalc <= 0) { Ilha.recalc = .5; if (!Ilha.ir(S, a.x, a.y)) Ilha.alvo = null; } } else Ilha.cam = []; }
  L.travado = Math.max(0, (L.travado || 0) - dt);
  if (Ilha.cam.length && !L.travado) { const [tx, ty] = Ilha.cam[0]; if (moverI(S, L, tx, ty, VEL_TRIP * (L.buff > 0 ? BUFF.anda : 1), dt)) Ilha.cam.shift(); }
  // ataque e habilidade especial
  L.cd -= dt; L.sk -= dt; L.sk2 -= dt; L.sk4 -= dt; L.sk3 = Math.max(0, (L.sk3 || 0) - dt);
  if (L.buff > 0) { L.buff -= dt; if (L.buff <= 0) { L.buff = 0; ev({t:'buffFim', id:L.id}); } } Ilha.pedido = Math.max(0, Ilha.pedido - dt); Ilha.pedido2 = Math.max(0, Ilha.pedido2 - dt); Ilha.pedido4 = Math.max(0, Ilha.pedido4 - dt);
  const habAuto = S.auto && S.autoCfg.habilidade;
  if (habAuto && L.sk3 <= 0 && !L.buff && !L.travado && a && d < 5) ativarForma(L);
  // botão de habilidade sem alvo: procura o inimigo mais perto
  if (((Ilha.pedido > 0 && L.sk <= 0) || (Ilha.pedido2 > 0 && L.sk2 <= 0) || (Ilha.pedido4 > 0 && L.sk4 <= 0)) && !a) { let b = null, bd = 6; for (const e of Ilha.ents) if (e.vivo && naoNoCais(L.x)) { const dd = Math.hypot(e.x - L.x, e.y - L.y); if (dd < bd) { bd = dd; b = e; } } if (b) Ilha.alvo = b; }
  const alcH = n => { const k = kitHab(L.id, n), longe = k.alcance ? k.alcance === 'longe' : L.alc >= 2; // distância da habilidade: a do kit ou a do personagem
    return !longe ? Math.min(L.alc, 1.5) : k.tipo === 'linha' ? Math.max(5, LINHA.alc - 1) : 5; }, perto = d <= L.alc + .3;
  if (a && d <= Math.max(alcH(1), alcH(2), alcH(4)) + .3) { L.dir = a.x > L.x ? 1 : -1;
    if (L.sk4 <= 0 && (habAuto || Ilha.pedido4 > 0) && d <= alcH(4) + .3) { L.sk4 = L.sk4Max; L.cd = L.vel; Ilha.pedido4 = 0; golpe(S, L, a, 4); }
    else if (L.sk2 <= 0 && (habAuto || Ilha.pedido2 > 0) && d <= alcH(2) + .3) { L.sk2 = L.sk2Max; L.cd = L.vel; Ilha.pedido2 = 0; golpe(S, L, a, 2); }
    else if (L.sk <= 0 && (habAuto || Ilha.pedido > 0) && d <= alcH(1) + .3) { L.sk = L.skMax; L.cd = L.vel; Ilha.pedido = 0; golpe(S, L, a, 1); }
    else if (L.cd <= 0 && !L.travado && perto) { L.cd = L.vel / (L.buff > 0 ? 1 + kitHab(L.id, 3).vel / 100 : 1); golpe(S, L, a, false); } }
  else { L.cd = Math.max(L.cd, 0); L.sk = Math.max(L.sk, 0); L.sk2 = Math.max(L.sk2, 0); L.sk4 = Math.max(L.sk4, 0); }
  // inimigos: só enxergam quem está em campo
  for (const e of Ilha.ents) {
    if (!e.vivo) { e.morto -= dt; if (e.morto <= 0) Object.assign(e, novoInimigo(S, e.z, e.chefe), {sangra:null, quebraT:0}); continue; }
    if (e.quebraT > 0) e.quebraT -= dt;
    if (e.sangra) { const g = e.sangra; g.t -= dt; g.tick -= dt; if (g.tick <= 0) { g.tick += 1; ferir(S, e, g.q, null, false, false); } if (g.t <= 0) e.sangra = null; if (!e.vivo) continue; }
    L = Ilha.lider; const dp = Math.hypot(L.x - e.x, L.y - e.y), pode = !L.down && naoNoCais(L.x);
    if (!e.aggro && pode && dp < AGGRO && zonaI(L.x) === e.z) e.aggro = L;
    if (e.aggro && (e.aggro !== L || !pode)) e.aggro = pode && dp < AGGRO ? L : null;
    if (e.aggro && Math.hypot(e.x - e.hx, e.y - e.hy) > COLA) { e.aggro = null; e.dest = [e.hx, e.hy]; }
    if (e.aggro) {
      if (dp > e.alc) moverI(S, e, L.x, L.y, VEL_INIM, dt);
      e.cd -= dt;
      if (dp <= e.alc + .3 && e.cd <= 0) {
        e.cd = e.vel; e.dir = L.x > e.x ? 1 : -1; e.atkT = Date.now();
        const skill = e.chefe && Math.random() < .25, dd = dano(e.atk * (skill ? 2 : 1), L.def);
        ev({t:'ataque', de:{x:e.x, y:e.y}, para:{x:L.x, y:L.y}, poder:e.poder, skill, lado:'ini'});
        L.hp -= dd; L.dorT = Date.now(); ev({t:'dano', x:L.x, y:L.y, q:dd, lado:'trip'});
        if (L.hp <= 0) {
          L.hp = 0; L.down = true; L.downT = Date.now(); Ilha.cam = []; ev({t:'caiu', id:L.id});
          const prox = T.findIndex(t => !t.down);
          if (prox >= 0) Ilha.trocar(S, prox, true);
          else { Ilha.nocaute = 3; Ilha.alvo = null; const z0 = S.zonaCaca; if (S.auto && S.autoCfg.recuar && z0 > 0) S.zonaCaca = z0 - 1; Motor.sess.quedas++; Ilha.descansando = false; ev({t:'derrota', por:e.tipo, recuou:S.zonaCaca !== z0 ? S.zonaCaca : -1}); }
        }
      }
    } else {
      e.espera -= dt;
      if (e.dest) { if (moverI(S, e, e.dest[0], e.dest[1], 1.1, dt)) e.dest = null; }
      else if (e.espera <= 0) { e.espera = 2 + Math.random() * 3; const an = Math.random() * 7, r = 1 + Math.random() * 2.5, x = e.hx + Math.cos(an) * r, y = e.hy + Math.sin(an) * r;
        if (andavelI(S, Math.floor(x), Math.floor(y)) && zonaI(x) === e.z && tipoI(m, Math.floor(x), Math.floor(y)) !== B.PORTAO) e.dest = [x, y]; }
      if (e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * .1 * dt);
    }
  }
};

// laço de regras: chegada do barco e a caça na ilha
function passo(dt) {
  const S = Motor.S; if (!S) return;
  if (S.viagem) { if (Date.now() >= S.viagem.fim) chegar(); return; }
  if (!Ilha.m || Ilha.m.i !== S.ilha) Ilha.entrar(S);
  Ilha.passo(S, dt);
}
