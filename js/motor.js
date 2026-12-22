// =====================================================================
// VELAS DO ABISMO — MOTOR DO JOGO
// Só regras e cálculos: nada aqui toca na página (DOM). Quando o jogo for
// para um servidor, este arquivo roda lá e decide os resultados; a
// interface só mostra o que ele devolve (lista Motor.eventos).
// =====================================================================
const EQ = EQUILIBRIO, RAR = RARIDADES;
const PID = {}; PERSONAGENS.forEach(p => PID[p.id] = p);
// Elenco ativo: escolha do jogador (Configurações) > ELENCO de dados.js > todos.
// Sem escolha salva, fica com os personagens que o jogador já personalizou (nomes ou folhas) neste navegador.
const TODOS = PERSONAGENS.slice(), ELENCO_K = 'velas-do-abismo-v1-elenco';
(function () {
  let ids = null; try { ids = JSON.parse(localStorage.getItem(ELENCO_K) || 'null'); } catch (e) {}
  if (!ids) { try { const ks = Object.keys(localStorage), meus = TODOS.filter(p => ks.some(k => k === 'velas-do-abismo-v1-perso-' + p.id || k.startsWith('velas-do-abismo-v1-folha-' + p.id + '-'))).map(p => p.id);
    if (meus.length) { ids = meus; localStorage.setItem(ELENCO_K, JSON.stringify(ids)); } } catch (e) {} }
  if (!ids || !ids.length) ids = ELENCO.length ? ELENCO : null;
  if (ids) { const v = TODOS.filter(p => ids.includes(p.id)); if (v.length) PERSONAGENS.splice(0, PERSONAGENS.length, ...v); }
})();
const noElenco = id => PERSONAGENS.some(p => p.id === id);
// Tier atual (pode ter subido com fragmentos) e o custo da próxima evolução.
const tierDe = id => { const d = Motor.S && Motor.S.pers[id]; return d && d.tier != null ? d.tier : PID[id].r; };
function proximaEvolucao(id) {
  const d = Motor.S.pers[id]; if (!d) return null; const t = d.tier, b = FRAGMENTOS.base[t];
  if (d.est < 5) return {tipo:'estrela', q:Math.round(b * FRAGMENTOS.estrela[d.est - 1]), tier:t, est:d.est + 1};
  if (t < RAR.length - 1) return {tipo:'tier', q:b * FRAGMENTOS.tier, tier:t + 1, est:1};
  return null;
}
function ganharFragmentos(S, id, q) { const d = S.pers[id]; if (!d || q <= 0) return; d.frag = (d.frag || 0) + q; ev({t:'fragmentos', id, q}); }
const ILHAS = []; MARES.forEach((m, mi) => m.ilhas.forEach((il, ii) => { il.mar = mi; il.ii = ii; il.idx = ILHAS.length; ILHAS.push(il); }));

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => { n = Math.floor(n); if (n < 1e4) return String(n); const u = ['', 'mil', 'mi', 'bi', 'tri', 'qa']; let i = 0; let v = n; while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; } return (v < 100 ? v.toFixed(1).replace('.', ',') : Math.floor(v)) + ' ' + u[i]; };
const pick = (arr, w) => { let t = w.reduce((a, b) => a + b, 0), r = Math.random() * t; for (let i = 0; i < arr.length; i++) { r -= w[i]; if (r < 0) return arr[i]; } return arr[arr.length - 1]; };
const poderDe = p => PODERES[p.fruto ? FRUTOS[p.fruto].poder : ESTILOS[p.estilo].poder];
const poderChave = p => p.fruto ? FRUTOS[p.fruto].poder : ESTILOS[p.estilo].poder;
const nomeDoPoder = p => p.fruto ? FRUTOS[p.fruto].nome : ESTILOS[p.estilo].nome;

// ---------------- estado salvo ----------------
// Regras da caça automática (aba Caça auto). Ficam no save.
function autoPadrao() {
  return {alvo:'perto',  // perto | fraco | forte
    raio:12,             // distância de busca, em blocos
    avancar:true,        // passa para a próxima área quando a paliçada cai
    chefe:false,         // entra no covil e enfrenta o chefe sozinho
    trocar:30,           // troca de personagem abaixo desta % de vida (0 = nunca)
    descansar:0,         // volta ao cais para se curar abaixo desta % (0 = nunca)
    recuar:true,         // se a equipe toda cair, volta uma área
    habilidade:true};    // usa a habilidade especial sozinho (desligado: só pelo botão)
}
const AUTO_PERFIS = {
  seguro:     {nome:'Seguro',      desc:'Troca cedo, descansa no cais, recua se cair.', cfg:{alvo:'fraco', raio:10, avancar:true, chefe:false, trocar:45, descansar:35, recuar:true, habilidade:true}},
  equilibrado:{nome:'Equilibrado', desc:'O padrão: caça o mais perto e troca com 30%.', cfg:{alvo:'perto', raio:12, avancar:true, chefe:false, trocar:30, descansar:0, recuar:true, habilidade:true}},
  agressivo:  {nome:'Agressivo',   desc:'Vai atrás dos fortes e do chefe. Mais risco.', cfg:{alvo:'forte', raio:18, avancar:true, chefe:true, trocar:15, descansar:0, recuar:false, habilidade:true}}
};
function novoEstado(capitao) {
  const S = {v:1, capitao, dob:EQ.dobroesInicio, per:EQ.perolasInicio, mat:{madeira:0, ferro:0, lona:0},
    pers:{}, curvaXp:2, time:[capitao], ilha:0, zonas:{}, zonaCaca:0, conc:{}, liberada:0,
    barco:{casco:0, cozinha:0, velas:0, enfermaria:0, porao:0, carranca:0},
    viagem:null, auto:true, autoCfg:autoPadrao(), luta:{}, last:Date.now(), taxa:0, recrutas:0, abates:0, primeiros:{}};
  S.pers[capitao] = {lv:1, est:1, tier:PID[capitao].r, frag:0};
  return S;
}
function migrar(d) {
  if (!d || !d.capitao || !PID[d.capitao]) return null;
  const S = Object.assign(novoEstado(d.capitao), d);
  S.barco = Object.assign(novoEstado(d.capitao).barco, d.barco); delete S.barco.canhoes; delete S.barco.alojamento; S.time = S.time.slice(0, EQUIPE_MAX).filter(noElenco);
  for (const it of S.itens || []) if (ITENS_ANTIGOS[it.b]) it.b = ITENS_ANTIGOS[it.b];
  for (const id in S.equip || {}) { const e = S.equip[id]; for (const k of ['armadura', 'acess1', 'acess2']) if (e[k]) { const it = (S.itens || []).find(x => x.u === e[k]), c = it && ITENS[it.b] && ITENS[it.b].cat; delete e[k]; if (c && !e[c] && c !== 'arma') e[c] = it.u; } }
  // curva de XP 2: converte uma única vez o progresso dentro do nível (mesmo nível, mesma % da barra).
  // Olha o save original (d.curvaXp), não o estado novo, que já nasce com curvaXp 2.
  if (d.curvaXp !== 2) { for (const id in S.pers) { const p = S.pers[id], x = p.xp || 0, lv = p.lv || 1;
    p.xp = Math.min(xpNivel(lv) - 1, Math.floor(Math.min(1, x / xpNivelAntigo(lv)) * xpNivel(lv))); } }
  S.curvaXp = 2;
  for (const id in S.pers) { const d = S.pers[id]; if (!PID[id]) continue; d.xp = d.xp || 0; if (d.tier == null) d.tier = PID[id].r; d.frag = d.frag || 0; d.est = Math.min(5, Math.max(1, d.est || 1)); }
  if (!S.time.length) { const p = PERSONAGENS.find(p => S.pers[p.id]) || PERSONAGENS[0]; if (!S.pers[p.id]) S.pers[p.id] = {lv:1, est:1}; S.time = [p.id]; }
  delete S.etapa; delete S.prog; if (!S.zonas) S.zonas = {};
  S.mat = Object.assign({madeira:0, ferro:0, lona:0}, d.mat);
  S.autoCfg = Object.assign(autoPadrao(), d.autoCfg);
  for (const id in S.pers) if (!PID[id]) delete S.pers[id];
  S.time = S.time.filter(id => S.pers[id]);
  return S;
}

// ---------------- números ----------------
const vagas = S => EQUIPE_MAX;
// XP para subir do nível lv (curva 2): XP de um monstro do mesmo nível × a × r^(lv−1)
const xpNivel = lv => Math.round(XP_CFG.mob * XP_CFG.mobCresce ** (lv - 1) * XP_CFG.a * XP_CFG.r ** (lv - 1));
const xpNivelAntigo = lv => Math.ceil(XP_ANTIGA.base * XP_ANTIGA.cresce ** (lv - 1) * (1 + lv / 20));
// XP para um personagem; sobe quantos níveis couberem.
function ganharXp(S, id, q) { const d = S.pers[id]; if (!d || q <= 0) return 0; d.xp = (d.xp || 0) + q; let n = 0;
  while (d.xp >= xpNivel(d.lv)) { d.xp -= xpNivel(d.lv); d.lv++; n++; }
  if (n) { ev({t:'nivel', id, lv:d.lv}); if (typeof Ilha !== 'undefined') Ilha.atualizarTripulacao(); } return n; }
const custoNivel = lv => Math.ceil(EQ.nivelCusto * EQ.nivelCustoCresce ** (lv - 1) * (1 + lv / 25));
const custoBarco = (k, lv) => { const B = BARCO[k]; return {dob:Math.ceil(B.base * B.cresce ** lv), mat:B.mat, q:Math.ceil(3 * 1.25 ** lv)}; };
const velocidade = S => 14 * (1 + .25 * S.barco.velas); // unidades do mapa por segundo
const offlineMax = S => (EQ.offlineHoras + S.barco.porao) * 3600;
const saque = S => 1 + .05 * S.barco.porao;

// Atributos: base (tier, estrelas, nível, papel, barco) + equipamentos. semEquip = só a base.
function atributos(S, id, semEquip) {
  const p = PID[id], d = S.pers[id], pa = PAPEIS[p.papel];
  const f = RAR[d.tier != null ? d.tier : p.r].mult * EQ.nivelCresce ** (d.lv - 1) * (1 + EQ.estrelaBonus * (d.est - 1));
  const a = {
    hp: Math.round(90 * f * pa.hp * (1 + .1 * S.barco.casco)),
    atk: Math.round(12 * f * pa.atk * (1 + .06 * S.barco.carranca)),
    def: Math.round(4 * f * pa.def),
    vel: p.papel === 'tanque' ? 1.5 : p.papel === 'suporte' ? 1.3 : 1.1, // segundos entre ataques
    crit: ATRIB_BASE.crit, critDano: ATRIB_BASE.critDano, velB: 0,
    alc: alcanceDe(S, p)  // alcance em blocos
  };
  if (!semEquip) { const b = bonusEquip(S, id); a.hp += b.hp; a.atk += b.atk; a.def += b.def; a.crit += b.crit; a.critDano += b.critDano; a.velB = b.vel; a.vel = +(a.vel / Math.max(.5, 1 + b.vel / 100)).toFixed(2); }
  return a;
}
// Poder de combate: um número só para comparar personagens.
const poderCombate = a => Math.round(a.atk * (1 + a.crit / 100 * (a.critDano / 100 - 1)) / a.vel * 30 + a.hp * 1.5 + a.def * 10);
// ---------------- equipamentos ----------------
function armasDe(S, id) { const p = PID[id], pad = ARMAS_ESTILO[p.fruto ? '_fruto' : p.estilo] || ['luva', 1];
  return {tipo:p.armas || pad[0], n:Math.max(0, Math.min(3, p.nArmas != null && p.nArmas !== '' ? +p.nArmas : pad[1]))}; }
function slotsDe(S, id) { const A = armasDe(S, id); return SLOTS_EQUIP.filter(s => s.cat !== 'arma' || +s.k.slice(-1) <= A.n); }
// Atributos de um item (instância {u, b, r, lv}).
function statsItem(it) { const B = ITENS[it.b], o = {}; if (!B) return o;
  for (const k in B.st) { const v = B.st[k]; o[k] = ['atk', 'def', 'hp'].includes(k) ? Math.round(v * RAR[it.r].mult * 1.08 ** (it.lv - 1)) : +(v * (1 + .25 * it.r) * 1.03 ** (it.lv - 1)).toFixed(1); }
  return o; }
function bonusEquip(S, id) { const b = {hp:0, atk:0, def:0, crit:0, critDano:0, vel:0}, eq = (S.equip || {})[id] || {};
  for (const s of slotsDe(S, id)) { const it = eq[s.k] && itemDe(S, eq[s.k]); if (it) { const st = statsItem(it); for (const k in st) b[k] = +(b[k] + st[k]).toFixed(1); } }
  return b; }
const itemDe = (S, u) => (S.itens || []).find(i => i.u === u);
// Quem está usando o item (id do personagem e slot), se alguém.
function donoItem(S, u) { for (const id in S.equip || {}) for (const k in S.equip[id]) if (S.equip[id][k] === u) return {id, k}; return null; }
function itemServe(S, id, slot, it) { const s = SLOTS_EQUIP.find(x => x.k === slot), B = ITENS[it.b]; if (!s || !B || B.cat !== s.cat) return false; return B.cat !== 'arma' || B.tipo === armasDe(S, id).tipo; }
const precoItem = it => Math.round(EQUIP_CFG.venda * (it.r + 1) ** 2 * (1 + (it.lv - 1) * .5));
const custoItem = it => Math.round(EQUIP_CFG.custo * EQUIP_CFG.custoCresce ** (it.lv - 1) * (it.r + 1));
// Espaços ocupados no inventário: cada equipamento, cada material com quantidade e os fragmentos de cada personagem.
const espacosUsados = S => (S.itens || []).length + Object.values(S.mat || {}).filter(q => q > 0).length + Object.keys(S.pers || {}).filter(id => S.pers[id].frag > 0 && noElenco(id)).length;
function novoItem(S, mar) {
  const ps = EQUIP_CFG.pesos.map((w, i) => w * (1 + mar * .6) ** i), r = pick(ps.map((_, i) => i), ps), bs = Object.keys(ITENS), b = bs[Math.floor(Math.random() * bs.length)];
  S.itens = S.itens || []; S.itemSeq = (S.itemSeq || 0) + 1; const it = {u:S.itemSeq, b, r, lv:1};
  if (espacosUsados(S) >= INVENTARIO.capacidade) { const v = precoItem(it); S.dob += v; Motor.sess.dob += v; ev({t:'itemCheio', b, r, v}); return null; }
  S.itens.push(it); Motor.sess.itens++; ev({t:'item', u:it.u, b, r}); return it;
}
// Corpo a corpo: espadas, punhos, garras. O resto ataca de longe.
const alcance = k => ['corte', 'impacto', 'garra'].includes(PODERES[k].anim) ? 1.5 : 5;
// Distância de luta: escolha na ficha (fica no save) > campo "luta" em dados.js > tipo do poder.
const lutaDe = (S, p) => (S.luta && S.luta[p.id]) || p.luta || (alcance(poderChave(p)) < 2 ? 'perto' : 'longe');
const alcanceDe = (S, p) => lutaDe(S, p) === 'perto' ? 1.5 : 5;
const poderTime = S => S.time.reduce((a, id) => { const t = atributos(S, id); return a + t.atk * 3 + t.hp * .4 + t.def * 2; }, 0);
function inimigoStats(n, chefe) {
  const g = EQ.inimCresce ** n;
  return {hp:Math.round(55 * g * (chefe ? 7 : 1)), atk:Math.round(8 * g * (chefe ? 1.5 : 1)), def:Math.round(3 * g), vel:chefe ? 1.6 : 1.8,
    dob:Math.ceil(5 * 1.08 ** n * (chefe ? 8 : 1))};
}
const dano = (atk, def) => Math.max(1, Math.round(atk * atk / (atk + def) * (.9 + Math.random() * .2)));

// ---------------- recompensas (chamadas pela simulação da ilha) ----------------
const Motor = {S:null, eventos:[], janela:[], onSalvar:null, sess:{t0:Date.now(), abates:0, dob:0, per:0, quedas:0, xp:0, itens:0, autoSeg:0, mats:{madeira:0, ferro:0, lona:0}}};
function ev(e) { Motor.eventos.push(e); if (Motor.eventos.length > 300) Motor.eventos.shift(); }
function ganhar(S, dob) { S.dob += dob; Motor.janela.push([Date.now(), dob]); }
const zonasDe = (S, i) => S.zonas[i] || (S.zonas[i] = [0, 0, 0]);
// Mapa único (mapas autorais com unico:true): a ilha inteira é uma só área de caça livre,
// sem chefe; cada monstro sorteia o próprio nível dentro da faixa do mapa (faixaMapa). A dificuldade sobe de mapa para mapa.
const mapaUnico = i => !!(MAPAS_AUTORAIS[i] && MAPAS_AUTORAIS[i].unico);
// área z (0, 1, 2 = caça; 3 = covil do chefe) está aberta?
const zonaAberta = (S, i, z) => mapaUnico(i) ? z === 0 : z <= 0 || !!S.conc[i] || zonasDe(S, i)[z - 1] >= EQ.zonaMeta;
// nome da área de caça para o HUD e as janelas (mapa único: o nome do mapa)
function textoArea(S, i, z) {
  if (mapaUnico(i)) return `${MAPAS_AUTORAIS[i].nome} · caça livre`;
  return z === 3 ? 'Covil do chefe' : `Área ${z + 1} · ${TEMAS_ILHA[ILHAS[i].mar].zonas[z] || ''}`;
}
// Faixa de níveis dos monstros da ilha i e a chance de cada nível (pesos do menor para o maior).
function faixaMapa(i) {
  const c = MAPAS_AUTORAIS[i] || {}, n = c.niveis || [i * NIVEIS_POR_ILHA + 1, (i + 1) * NIVEIS_POR_ILHA], qt = n[1] - n[0] + 1;
  const p = c.pesosNivel && c.pesosNivel.length === qt ? c.pesosNivel : PESOS_NIVEL.length === qt ? PESOS_NIVEL : Array(qt).fill(1);
  return {min:n[0], max:n[1], pesos:p};
}
// Nível de um monstro que nasce agora no mapa único (independe do nível do personagem e do lugar).
function sortearNivel(i) { const F = faixaMapa(i), tot = F.pesos.reduce((a, b) => a + b, 0); let r = Math.random() * tot;
  for (let k = 0; k < F.pesos.length; k++) { r -= F.pesos[k]; if (r < 0) return F.min + k; } return F.max; }
// nivelZona: nível − 1 (base 0) de uma área. Mapa único: o menor nível da faixa (cada monstro sorteia o seu).
// Ilhas antigas (3 áreas + chefe): área 1 = mín, área 2 = mín + 2, área 3 = máx, chefe = máx + 1.
const nivelZona = (i, z) => { const F = faixaMapa(i); return (mapaUnico(i) ? F.min : z >= 3 ? F.max + 1 : z === 2 ? F.max : z === 1 ? F.min + 2 : F.min) - 1; };
// texto do nível de uma área para as telas (mapa único: a faixa inteira)
const textoNivel = (i, z) => { if (mapaUnico(i)) { const F = faixaMapa(i); return `${F.min}–${F.max}`; } return String(nivelZona(i, z) + 1); };
// XP de um monstro do nível L, e o XP médio de um abate no mapa (offline), pela distribuição real de níveis
const xpMob = L => Math.round(XP_CFG.mob * XP_CFG.mobCresce ** (L - 1));
function xpMedioMapa(i, z) { if (!mapaUnico(i)) return xpMob(nivelZona(i, z) + 1); const F = faixaMapa(i), tot = F.pesos.reduce((a, b) => a + b, 0);
  return F.pesos.reduce((s, w, k) => s + w * xpMob(F.min + k), 0) / tot; }
function recompensa(S, tipo, z, chefe, quem, nivel) {
  const i = S.ilha, L = nivel || nivelZona(i, z) + 1, st = inimigoStats(L - 1, chefe), mar = ILHAS[i].mar + 1, mats = {};
  const dob = Math.ceil(st.dob * saque(S)); ganhar(S, dob); S.abates++;
  for (const [m, ch] of [['madeira', .3], ['ferro', .15], ['lona', .15]]) if (Math.random() < ch * (chefe ? 6 : 1)) { const q = Math.ceil(mar * (1 + Math.random() * 2) * (chefe ? 3 : 1)); mats[m] = q; S.mat[m] += q; }
  let per = Math.random() < .02 ? 1 : 0;
  if (chefe) {
    per += S.conc[i] ? 2 : 25;
    if (!S.conc[i]) {
      S.conc[i] = 1;
      if (i + 1 < ILHAS.length) { S.liberada = Math.max(S.liberada, i + 1); ev({t:'liberou', ilha:i + 1}); } else ev({t:'fim'});
    }
  } else if (mapaUnico(i)) {
    // mapa único: depois de EQ.mapaMeta abates o mapa está vencido e abre a rota para a próxima ilha
    const Z = zonasDe(S, i); Z[0]++;
    if (!S.conc[i] && Z[0] >= EQ.mapaMeta) {
      S.conc[i] = 1; per += 25;
      if (i + 1 < ILHAS.length) { S.liberada = Math.max(S.liberada, i + 1); ev({t:'liberou', ilha:i + 1}); } else ev({t:'fim'});
    }
  } else if (z < 3) {
    const Z = zonasDe(S, i), antes = zonaAberta(S, i, z + 1); Z[z]++;
    if (!antes && zonaAberta(S, i, z + 1)) { per += 5; ev({t:'abriu', z:z + 1}); const A = S.autoCfg; if (S.auto && A.avancar && S.zonaCaca === z && (z + 1 < 3 || A.chefe)) S.zonaCaca = z + 1; }
  }
  S.per += per;
  // fragmentos: chefe dá para alguém da equipe; inimigo comum, raro, para quem está em campo
  const F = FRAGMENTOS, time = S.time.filter(id => S.pers[id]);
  if (chefe && time.length) ganharFragmentos(S, time[Math.floor(Math.random() * time.length)], F.chefe[0] + Math.floor(Math.random() * (F.chefe[1] - F.chefe[0] + 1)) + (per >= 25 ? F.chefePrimeira : 0));
  else if (Math.random() < F.abate && Ilha.lider) ganharFragmentos(S, Ilha.lider.id, 1);
  if (Math.random() < (chefe ? EQUIP_CFG.chefe : EQUIP_CFG.abate)) novoItem(S, ILHAS[i].mar);
  // XP: quem derrotou ganha tudo, o resto da equipe ganha uma parte
  const xp = xpMob(L) * (chefe ? XP_CFG.chefe : 1), mata = quem || S.time[0];
  for (const id of S.time) { const q = id === mata ? xp : Math.ceil(xp * XP_CFG.equipe); ganharXp(S, id, q); Motor.sess.xp += q; }
  const se = Motor.sess; se.abates++; se.dob += dob; se.per += per; for (const k in mats) se.mats[k] += mats[k];
  ev({t:'abate', tipo, dob, per, mats, chefe});
  if ((chefe || per >= 25) && Motor.onSalvar) Motor.onSalvar();
}

// ---------------- ações do jogador ----------------
const Acoes = {
  alternarAuto() { Motor.S.auto = !Motor.S.auto; Ilha.alvo = null; Ilha.descansando = false; },
  autoCfg(k, v) { const A = Motor.S.autoCfg, p = autoPadrao(); if (!(k in p)) return; A[k] = typeof p[k] === 'number' ? +v : typeof p[k] === 'boolean' ? (v === true || v === 'true') : String(v); },
  autoPerfil(id) { const P = AUTO_PERFIS[id]; if (P) Object.assign(Motor.S.autoCfg, P.cfg); },
  luta(id, v) { const S = Motor.S; S.luta = S.luta || {}; if (v === 'perto' || v === 'longe') S.luta[id] = v; else delete S.luta[id]; Ilha.atualizarTripulacao(); },
  zerarSessao() { Motor.sess = {t0:Date.now(), abates:0, dob:0, per:0, quedas:0, xp:0, itens:0, autoSeg:0, mats:{madeira:0, ferro:0, lona:0}}; },
  zonaCaca(z) { const S = Motor.S; if (mapaUnico(S.ilha)) z = 0; if (!zonaAberta(S, S.ilha, z)) return 'Esta área ainda está fechada.'; S.zonaCaca = z; S.auto = true; return null; },
  viajar(destino) {
    const S = Motor.S;
    if (destino === S.ilha && !S.viagem) return 'Você já está aqui.';
    if (destino > S.liberada) return mapaUnico(destino - 1) ? `Cace ${EQ.mapaMeta} inimigos na ilha anterior primeiro.` : 'Vença o chefe da ilha anterior primeiro.';
    if (S.viagem) return 'O barco já está navegando.';
    const a = posIlha(S.ilha), b = posIlha(destino);
    const dist = Math.hypot(b.x - a.x, b.y - a.y) + (ILHAS[destino].mar !== ILHAS[S.ilha].mar ? 600 * Math.abs(ILHAS[destino].mar - ILHAS[S.ilha].mar) : 0);
    const dur = Math.max(3, dist / velocidade(S));
    S.viagem = {de:S.ilha, para:destino, ini:Date.now(), fim:Date.now() + dur * 1000};
    Ilha.sair(); ev({t:'zarpou', para:destino, dur});
    return null;
  },
  evoluir(id) {
    const S = Motor.S, d = S.pers[id], e = proximaEvolucao(id);
    if (!e) return 'Já está no máximo: Mítico 5★.';
    if ((d.frag || 0) < e.q) return `Faltam ${e.q - (d.frag || 0)} fragmentos.`;
    d.frag -= e.q; d.tier = e.tier; d.est = e.est; Ilha.atualizarTripulacao(); ev({t:'evoluiu', id, tier:e.tier, est:e.est, subiuTier:e.tipo === 'tier'}); return null;
  },
  equipar(id, slot, u) {
    const S = Motor.S, it = itemDe(S, u); if (!it) return 'Item não encontrado.';
    if (!slotsDe(S, id).some(s => s.k === slot)) return 'Este personagem não tem esse espaço.';
    if (!itemServe(S, id, slot, it)) return 'Esse item não serve neste espaço ou para o estilo deste personagem.';
    const dono = donoItem(S, u); if (dono) delete S.equip[dono.id][dono.k];
    S.equip = S.equip || {}; (S.equip[id] = S.equip[id] || {})[slot] = u; Ilha.atualizarTripulacao(); return null;
  },
  desequipar(id, slot) { const S = Motor.S; if (S.equip && S.equip[id]) delete S.equip[id][slot]; Ilha.atualizarTripulacao(); },
  venderItem(u) { const S = Motor.S, it = itemDe(S, u); if (!it) return 'Item não encontrado.'; if (it.trava) return 'Item bloqueado: desbloqueie antes de vender.'; const dn = donoItem(S, u); if (dn) delete S.equip[dn.id][dn.k];
    const v = precoItem(it); S.itens = S.itens.filter(i => i.u !== u); S.dob += v; if (dn) Ilha.atualizarTripulacao(); return null; },
  descartarItem(u) { const S = Motor.S, it = itemDe(S, u); if (!it) return 'Item não encontrado.'; if (it.trava) return 'Item bloqueado: desbloqueie antes de descartar.'; const dn = donoItem(S, u); if (dn) delete S.equip[dn.id][dn.k];
    S.itens = S.itens.filter(i => i.u !== u); if (dn) Ilha.atualizarTripulacao(); return null; },
  travarItem(u) { const it = itemDe(Motor.S, u); if (!it) return 'Item não encontrado.'; if (it.trava) delete it.trava; else it.trava = true; return null; },
  melhorarItem(u) { const S = Motor.S, it = itemDe(S, u); if (!it) return 'Item não encontrado.'; if (it.lv >= EQUIP_CFG.nivelMax) return 'Item no nível máximo.';
    const c = custoItem(it); if (S.dob < c) return `Faltam ${fmt(c - S.dob)} dobrões.`; S.dob -= c; it.lv++; Ilha.atualizarTripulacao(); return null; },
  subirNivel(id, vezes = 1) {
    const S = Motor.S, d = S.pers[id]; let n = 0;
    while (n < vezes && S.dob >= custoNivel(d.lv)) { S.dob -= custoNivel(d.lv); d.lv++; n++; }
    if (n) Ilha.atualizarTripulacao();
    return n;
  },
  escalar(id) {
    const S = Motor.S;
    if (!S.pers[id]) return 'Você ainda não recrutou este personagem.';
    const i = S.time.indexOf(id);
    if (i >= 0) { if (S.time.length <= 1) return 'A equipe precisa de pelo menos um pirata.'; S.time.splice(i, 1); }
    else { if (S.time.length >= vagas(S)) return `A equipe já tem ${EQUIPE_MAX}. Tire alguém primeiro.`; S.time.push(id); }
    Ilha.atualizarTripulacao(); return null;
  },
  melhorarBarco(k) {
    const S = Motor.S, lv = S.barco[k];
    if (lv >= BARCO[k].max) return 'Já está no máximo.';
    const c = custoBarco(k, lv);
    if (S.dob < c.dob) return `Faltam ${fmt(c.dob - S.dob)} dobrões.`;
    if (S.mat[c.mat] < c.q) return `Falta ${MATERIAIS[c.mat].nome.toLowerCase()} (${S.mat[c.mat]}/${c.q}).`;
    S.dob -= c.dob; S.mat[c.mat] -= c.q; S.barco[k]++;
    Ilha.atualizarTripulacao(); return null;
  },
  recrutar(q) {
    const S = Motor.S, custo = q >= 10 ? TAVERNA.recrutar10 : TAVERNA.recrutar1 * q;
    if (S.per < custo) return {erro:`Faltam ${custo - S.per} pérolas.`};
    S.per -= custo; S.recrutas += q;
    const res = [];
    for (let k = 0; k < q; k++) {
      let r = pick([0, 1, 2, 3, 4], TAVERNA.pesos);
      if (q >= 10 && k === q - 1 && !res.some(x => PID[x.id].r >= 2)) r = Math.max(r, 2); // garantia no 10x
      let pool = PERSONAGENS.filter(p => p.r === r); if (!pool.length) pool = PERSONAGENS; // elenco pequeno: qualquer um dele
      const p = pool[Math.floor(Math.random() * pool.length)];
      const d = S.pers[p.id];
      if (!d) { S.pers[p.id] = {lv:1, est:1, tier:p.r, frag:0}; res.push({id:p.id, novo:true}); if (S.time.length < vagas(S)) S.time.push(p.id); }
      else { d.frag = (d.frag || 0) + FRAGMENTOS.repetido; res.push({id:p.id, fragmentos:FRAGMENTOS.repetido}); }
    }
    Ilha.atualizarTripulacao(); return {res};
  }
};
// posição da ilha no mapa contínuo (cada mar ocupa 1000 de largura, um ao lado do outro)
const posIlha = i => ({x:ILHAS[i].x + ILHAS[i].mar * 1000, y:ILHAS[i].y});
function chegar() {
  const S = Motor.S, v = S.viagem; S.viagem = null; S.ilha = v.para; S.zonaCaca = 0; S.auto = true;
  ev({t:'chegou', ilha:S.ilha}); Ilha.entrar(S);
  if (Motor.onSalvar) Motor.onSalvar();
}
function progressoViagem(S) { const v = S.viagem; if (!v) return 1; return Math.min(1, (Date.now() - v.ini) / (v.fim - v.ini)); }

// ritmo de dobrões por segundo nos últimos 2 minutos (base do ganho offline)
function atualizarTaxa() {
  const S = Motor.S, agora = Date.now();
  Motor.janela = Motor.janela.filter(x => agora - x[0] < 120000);
  if (Motor.janela.length >= 3) { const soma = Motor.janela.reduce((a, x) => a + x[1], 0); const t = Math.max(30, (agora - Motor.janela[0][0]) / 1000); S.taxa = soma / t; }
}
function offline(S) {
  const seg = Math.min(offlineMax(S), Math.max(0, (Date.now() - (S.last || Date.now())) / 1000));
  if (seg < 60) return null;
  if (S.viagem && Date.now() >= S.viagem.fim) { S.ilha = S.viagem.para; S.viagem = null; S.zonaCaca = 0; }
  const dob = Math.floor((S.taxa || 0) * seg * EQ.offlineFator);
  const mats = {};
  const k = Math.floor(seg / 20 * EQ.offlineFator);
  for (const [m, ch] of [['madeira', .35], ['ferro', .18], ['lona', .18]]) { const q = Math.floor(k * ch * (ILHAS[S.ilha].mar + 1) * 2); if (q) { mats[m] = q; S.mat[m] += q; } }
  S.dob += dob;
  // XP de quem ficou caçando: o capitão da equipe como "quem derrota", o resto com a parte da equipe
  const xp = Math.floor(k * xpMedioMapa(S.ilha, S.zonaCaca || 0)); // média pela distribuição real de níveis do mapa
  if (xp > 0) S.time.forEach((id, j) => ganharXp(S, id, j === 0 ? xp : Math.ceil(xp * XP_CFG.equipe)));
  return {seg, dob, mats, xp};
}
