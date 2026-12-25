// =====================================================================
// VELAS DO ABISMO — TELAS (tudo que mexe na página)
// =====================================================================
const $ = id => document.getElementById(id);
let tela = '', marVisto = 0, fichaId = null, ultimaRecruta = [], vistaTrip = 'colecao'; // vistaTrip: 'colecao' (grade) ou 'perso' (tela do personagem, js/personagem.js)
const LOG = [];
// O mundo (ilha) fica sempre na tela; as outras abas abrem como janelas por cima (js/janelas.js).
const naIlha = () => !!Motor.S && tela !== 'inicio';
const visivel = k => k === 'ilha' ? naIlha() : typeof JAN !== 'undefined' && JAN.abertas.has(k);

function aviso(txt, ruim) { const a = $('aviso'); a.textContent = txt; a.className = 'on' + (ruim ? ' ruim' : ''); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.className = '', 2600); }
function diario(txt, cls = '') { LOG.unshift({txt, cls}); LOG.length = Math.min(LOG.length, 40); if (naIlha()) desenharLog(); }
function salvar() { if (Motor.S) Salvar.gravar(Motor.S); }
Motor.onSalvar = salvar;
const nomeIlha = i => ILHAS[i].nome;
const imgPers = id => retratoP(PID[id], 64);

// ---------------- topo ----------------
function hud() {
  const S = Motor.S; if (!S) return; $('nAuto').hidden = !S.auto;
  for (const [id, v] of [['rDob', S.dob], ['rPer', S.per], ['rMad', S.mat.madeira], ['rFer', S.mat.ferro], ['rLon', S.mat.lona]]) { const b = $(id), t = fmtRec(v); if (b.textContent !== t) b.textContent = t; const r = b.parentNode, dica = `${r.dataset.nome}: ${Math.floor(v || 0).toLocaleString('pt-BR')}`; if (r.title !== dica) r.title = dica; }
}

// ---------------- início ----------------
function telaInicio() {
  $('lenda').textContent = JOGO.frutoLenda;
  const ini = PERSONAGENS.filter(p => p.inicial);
  $('capitaes').innerHTML = (ini.length ? ini : PERSONAGENS).map(p => `
    <button class="card cap" data-a="capitao" data-v="${p.id}">
      ${retratoP(p, 140)}
      <b>${esc(p.nome)}</b><i>${esc(p.titulo)}</i>
      <span class="tag">${Arte.iconePoder(poderChave(p))} ${esc(nomeDoPoder(p))}</span>
      <small>${esc(p.fruto ? FRUTOS[p.fruto].desc : ESTILOS[p.estilo].desc)}</small>
    </button>`).join('');
}

// ---------------- ilha ----------------
const cv = $('cv'), g = cv.getContext('2d');
const imgs = {};
function imagemDe(chave, svg, src) {
  if (imgs[chave]) return imgs[chave];
  const im = new Image(); im.src = src || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  return imgs[chave] = im;
}
const imgAliado = id => { const p = PID[id], fr = !p.imagem && Folhas.retrato(id); return imagemDe('p:' + id + (fr ? ':f' : ''), p.imagem || fr ? '' : Arte.retrato(p, 120), p.imagem || fr || null); };
// Retrato em HTML: imagem própria, rosto da folha de sprites ou o desenho do jogo.
function retratoP(p, tam) { const fr = !p.imagem && Folhas.retrato(p.id); return fr ? `<img class="retrato-img" src="${fr}" alt="${esc(p.nome)}" width="${tam}" height="${tam}" style="--rc:${RAR[tierDe(p.id)].cor}">` : Arte.retrato(p, tam); }
function aoMudarFolha(id) { sigTime = ''; if (visivel('tripulacao')) desenharTripulacao(); }
// Ícone do inimigo nas janelas: 1º quadro parado da folha, ou o desenho do jogo enquanto não houver folha.
const iconeInimigo = (t, tam) => { const ic = Folhas.iconeInimigo(t); return ic ? `<img class="ico-inim" src="${ic}" alt="" width="${tam}" height="${tam}">` : Arte.inimigo(t, tam); };
function aoMudarFolhaInimigo() { if (typeof visivel === 'function' && visivel('mapa') && typeof desenharMapa === 'function') desenharMapa(); }
const imgInimigo = t => { const e = INIMIGOS[t]; return imagemDe('i:' + t, e.imagem ? '' : Arte.inimigo(t, 120), e.imagem || null); };
function tamanhoCanvas() { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; const w = Math.round(r.width * d), h = Math.round(r.height * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv._dpr = d; } }
addEventListener('resize', tamanhoCanvas);
const px = p => ({x:p.x * TL, y:p.y * TL - 30});

function processarEventos() {
  const S = Motor.S, ve = naIlha() && !document.hidden;
  while (Motor.eventos.length) {
    const e = Motor.eventos.shift();
    if (e.t === 'abate') {
      if (e.chefe) { const m = Object.entries(e.mats).map(([k, q]) => `+${q} ${MATERIAIS[k].nome.toLowerCase()}`).join(', '); diario(`${INIMIGOS[e.tipo].nome} derrotado! +${fmt(e.dob)} dobrões${e.per ? `, +${e.per} pérolas` : ''}${m ? ', ' + m : ''}.`, 'bom'); }
      else if (e.per) diario(`Achou ${e.per} pérola${e.per > 1 ? 's' : ''}!`, 'bom');
      hud(); continue;
    }
    if (e.t === 'abriu') { const n = e.z >= 3 ? 'o covil do chefe' : `a Área ${e.z + 1}`; diario(`A paliçada caiu: ${n} está aberta! +5 pérolas.`, 'bom'); aviso(`Aberta ${n}`); atualizarPainelIlha(); continue; }
    if (e.t === 'derrota') { diario(`A tripulação caiu para ${INIMIGOS[e.por].nome} e voltou ao cais.${e.recuou >= 0 ? ` O automático volta a caçar na ${e.recuou + 1 === 4 ? 'covil' : 'Área ' + (e.recuou + 1)}; treine a tripulação e tente de novo.` : ''}`, 'ruim'); atualizarPainelIlha(); continue; }
    if (e.t === 'liberou') { diario(`Rota aberta para ${nomeIlha(e.ilha)}! Zarpe pela Navegação.`, 'bom'); aviso(`Nova rota: ${nomeIlha(e.ilha)}`); continue; }
    if (e.t === 'fim') { diario('Você venceu o Trono do Abismo. Os mares são seus!', 'bom'); continue; }
    if (e.t === 'zarpou') { diario(`Zarpamos para ${nomeIlha(e.para)} (${Math.ceil(e.dur)} s).`); atualizarPainelIlha(); continue; }
    if (e.t === 'chegou') { diario(`Terra à vista: ${nomeIlha(e.ilha)}. A tripulação desembarcou no cais.`, 'bom'); aviso(`Chegamos em ${nomeIlha(e.ilha)}`); if (visivel('mar')) R.mar(); atualizarPainelIlha(); continue; }
    if (e.t === 'entrou') { atualizarPainelIlha(); continue; }
    if (e.t === 'troca' && e.forcado) diario(`${PID[e.id].nome} entrou em campo no lugar de quem caiu.`);
    if (e.t === 'descanso') { diario('Vida baixa: voltando ao cais para descansar.'); continue; }
    if (e.t === 'descansou') { diario('Descansado. De volta à caça.'); continue; }
    if (e.t === 'fragmentos') { diario(`+${e.q} fragmento${e.q > 1 ? 's' : ''} de ${PID[e.id].nome}.`, 'bom'); continue; }
    if (e.t === 'evoluiu') continue;
    if (e.t === 'nivel') { diario(`${PID[e.id].nome} subiu para o nível ${e.lv}.`, 'bom'); const t = Ilha.trip.find(t => t.id === e.id); if (t && t === Ilha.lider && naIlha()) { const q = px(t); Efeitos.texto(q.x, q.y - 64, 'Nível ' + e.lv + '!', '#ffd166', true); } continue; }
    if (e.t === 'itemCheio') { diario(`Mochila cheia: ${ITENS[e.b].nome} (${RAR[e.r].nome}) foi vendido por ${fmt(e.v)} dobrões.`, 'ruim'); continue; }
    if (e.t === 'item') { diario(`Item encontrado: ${ITENS[e.b].nome} (${RAR[e.r].nome}).`, 'bom'); continue; }
    if (e.t === 'levantou') { diario(`${PID[e.id].nome} se recuperou na reserva.`); continue; }
    if (!ve) continue;
    // quem luta de perto dá só o soco/golpe no ataque normal: um impacto simples, sem a magia do poder
    // habilidade com animação própria (sprite): só a sprite e um impacto no alvo, sem a bola do poder
    const propria = e.t === 'ataque' && e.hab && e.id && Folhas.temHab(e.id, e.hab === 4 ? 'esp3' : e.hab === 2 ? 'esp2' : 'esp', Ilha.lider && Ilha.lider.id === e.id && Ilha.lider.buff > 0);
    if (propria) setTimeout(() => Efeitos.lista.push({poder:'golpe', P:{anim:'impacto', cor:'#ffffff', cor2:'#ffd166'}, a:px(e.de), b:px(e.para), t:0, dur:.35, skill:false, seed:Math.random() * 1000}), (e.atraso || 0) * 1000 - 120);
    else if (e.t === 'ataque' && e.perto && !e.skill) setTimeout(() => Efeitos.lista.push({poder:'golpe', P:{anim:'impacto', cor:'#ffffff', cor2:'#ffd166'}, a:px(e.de), b:px(e.para), t:0, dur:.28, skill:false, leve:true, seed:Math.random() * 1000}), (e.atraso || 0) * 1000 - 80);
    // quem luta de perto não lança nada: a habilidade sem sprite própria vira um impacto grande na cor do poder
    else if (e.t === 'ataque' && e.perto) { const P = PODERES[e.poder], A = px(e.de), Bp = px(e.para); setTimeout(() => Efeitos.lista.push({poder:'golpe', P:{anim:'impacto', cor:P.cor, cor2:P.cor2}, a:A, b:Bp, t:0, dur:.55, skill:true, seed:Math.random() * 1000}), (e.atraso || 0) * 1000 - 150); }
    else if (e.t === 'ataque') Efeitos.novo(e.poder, px(e.de), px(e.para), e.skill);
    // golpe em linha: os projéteis saem do personagem e cruzam o corredor todo
    // (só para quem luta de longe e sem sprite própria da habilidade: de perto, o golpe já está na animação)
    if (e.t === 'ataque' && e.linha && !e.perto && !propria) { const P = PODERES[e.poder], dx = e.para.x - e.de.x, dy = e.para.y - e.de.y, n = Math.hypot(dx, dy) || 1, fim = px({x:e.de.x + dx / n * LINHA.alc, y:e.de.y + dy / n * LINHA.alc}), ini = px(e.de);
      for (let i = 0; i < Math.max(1, e.proj); i++) setTimeout(() => Efeitos.lista.push({poder:'linha', P:{anim:'projetil', cor:'#eef8ff', cor2:P.cor}, a:{x:ini.x, y:ini.y + (i - (e.proj - 1) / 2) * 10}, b:{x:fim.x, y:fim.y + (i - (e.proj - 1) / 2) * 10}, t:0, dur:.45, skill:true, seed:Math.random() * 1000}), 250 + i * 140); }
    if (e.t === 'status') { const p = px(e); Efeitos.texto(p.x, p.y - 44, EFEITOS_HAB[e.ef].nome, e.ef === 'sangra' ? '#ff6b6b' : '#9ec9ff'); }
    if (e.t === 'ataque' && e.hab === 2 && !propria) { const q = px(e.para), P = PODERES[e.poder]; Efeitos.lista.push({poder:'eco', P:{anim:'onda', cor:P.cor, cor2:P.cor2}, a:{x:q.x - 70, y:q.y}, b:{x:q.x + 70, y:q.y}, t:0, dur:.7, skill:true, seed:2}); }
    if (e.t === 'dano') { const p = px(e); setTimeout(() => Efeitos.texto(p.x + (Math.random() - .5) * 24, p.y - 20, (e.crit ? '!' : '') + fmt(e.q), e.lado === 'ini' ? (e.crit ? '#ffd166' : '#fff') : '#ff8a8a', e.crit || e.skill), e.lado === 'ini' ? 0 : 200);
      if (e.lado === 'ini') { const alvo = Ilha.ents.find(o => Math.abs(o.x - e.x) < .01 && Math.abs(o.y - e.y) < .01); if (alvo) { alvo._dor = .15; alvo.dorT = Date.now(); } } }
    if (e.t === 'cura') { const p = px(Ilha.lider); Efeitos.texto(p.x, p.y - 30, '+' + fmt(e.q), '#7dff9a'); }
    if (e.t === 'caiu') { const t = Ilha.trip.find(t => t.id === e.id); if (t) { const p = px(t); Efeitos.texto(p.x, p.y - 30, 'Caiu!', '#ff8a8a', true); } }
    if (e.t === 'ataque' && e.hab && e.id) { const n = {1:PID[e.id].hab1, 2:PID[e.id].hab2, 4:PID[e.id].hab3}[e.hab]; if (n) gritar(n, px(e.de)); }
    if (e.t === 'buff' && PID[e.id].buff) gritar(PID[e.id].buff, px(e));
    if (e.t === 'buff') { const p = px(e); Efeitos.lista.push({poder:'eco', P:{anim:'onda', cor:'#ffffff', cor2:'#ff9a8a'}, a:{x:p.x - 50, y:p.y}, b:{x:p.x + 50, y:p.y}, t:0, dur:.8, skill:true, seed:3}); if (!PID[e.id].buff) Efeitos.texto(p.x, p.y - 70, 'Forma!', '#7dffb0', true); diario(`${PID[e.id].nome} ativou ${PID[e.id].buff || 'a forma'}.`); }
    if (e.t === 'buffFim') diario(`${PID[e.id].nome} voltou ao normal.`);
    if (e.t === 'troca') { const p = px(Ilha.lider); Efeitos.lista.push({poder:'eco', P:{anim:'onda', cor:'#ffd166', cor2:'#fff'}, a:{x:p.x - 30, y:p.y}, b:{x:p.x + 30, y:p.y}, t:0, dur:.5, skill:false, seed:1}); Efeitos.texto(p.x, p.y - 50, PID[e.id].nome, '#ffd166'); }
  }
}

let mar = 0; // fase das ondas
function desenharViagem(vw, vh, dt) {
  const S = Motor.S; mar += dt;
  const ceu = g.createLinearGradient(0, 0, 0, vh); ceu.addColorStop(0, '#0c1b2b'); ceu.addColorStop(.42, '#24476a'); ceu.addColorStop(.43, MARES[ILHAS[S.viagem.para].mar].cor); ceu.addColorStop(1, '#071420');
  g.fillStyle = ceu; g.fillRect(0, 0, vw, vh); g.fillStyle = 'rgba(255,255,255,.08)';
  for (let k = 0; k < 7; k++) { g.beginPath(); const y = vh * .45 + k * 40; g.moveTo(0, y); for (let x = 0; x <= vw; x += 20) g.lineTo(x, y + Math.sin(x / 40 + mar * 1.5 + k) * 4); g.lineTo(vw, y + 8); g.lineTo(0, y + 8); g.fill(); }
  const u = progressoViagem(S), x = 140 + u * (vw - 280), y = vh * .52 + Math.sin(mar * 2) * 6;
  const im = imagemDe('navio:' + JSON.stringify(S.barco), Arte.navio(S.barco, 300));
  if (im.complete && im.naturalWidth) { g.save(); g.translate(x, y); g.rotate(Math.sin(mar * 1.5) * .03); g.drawImage(im, -130, -110, 260, 190); g.restore(); }
  g.fillStyle = '#fff'; g.font = '700 22px Cinzel, serif'; g.textAlign = 'center';
  g.fillText(`Navegando para ${nomeIlha(S.viagem.para)}`, vw / 2, 50);
  const falta = Math.max(0, Math.ceil((S.viagem.fim - Date.now()) / 1000));
  g.font = '500 16px Inter, sans-serif'; g.fillText(`Chegada em ${falta} s`, vw / 2, 76);
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(vw / 2 - 200, 90, 400, 8); g.fillStyle = '#ffd166'; g.fillRect(vw / 2 - 200, 90, 400 * u, 8);
}
function quadroIlha(dt) {
  tamanhoCanvas(); const S = Motor.S, d = cv._dpr || 1;
  if (S.viagem) { g.setTransform(d, 0, 0, d, 0, 0); desenharViagem(cv.width / d, cv.height / d, dt); }
  else desenharIlha(cv, g, dt);
}
cv.addEventListener('pointerdown', ev => {
  const S = Motor.S; if (!S || S.viagem || !Ilha.m) return;
  const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left + CAM.x) / TL, y = (ev.clientY - r.top + CAM.y) / TL + .4;
  const res = Ilha.tocar(S, x, y); if (res) atualizarZonas();
});

function atualizarPainelIlha() {
  const S = Motor.S; if (!S || !naIlha()) return;
  const il = ILHAS[S.ilha], th = TEMAS_ILHA[il.mar];
  $('bIlha').textContent = S.viagem ? 'Em alto-mar' : il.nome;
  $('bMar').textContent = MARES[il.mar].nome;
  $('bZona').innerHTML = S.viagem ? '' : mapaUnico(S.ilha) ? (S.conc[S.ilha] ? 'Mapa vencido · caça livre' : `Caça livre · ${Math.min(zonasDe(S, S.ilha)[0], EQ.mapaMeta)}/${EQ.mapaMeta} para abrir a rota`) : S.conc[S.ilha] ? 'Chefe vencido' : `Chefe: <b class="chefe">${esc(INIMIGOS[il.chefe].nome)}</b>`;
  $('btAuto').textContent = S.auto ? 'Automático: ligado' : 'Automático: desligado';
  $('btAuto').classList.toggle('on', S.auto);
  const Z = zonasDe(S, S.ilha);
  $('zonas').innerHTML = S.viagem ? '<p class="ds">O barco está no mar. A caça volta quando chegar.</p>' : (mapaUnico(S.ilha) ? th.zonas.slice(0, 1) : th.zonas).map((n, z) => { const ab = zonaAberta(S, S.ilha, z), st = inimigoStats(nivelZona(S.ilha, z), z === 3);
    const prog = z < 3 ? Math.min(Z[z], EQ.zonaMeta) : 0;
    return `<button class="zona${S.zonaCaca === z && S.auto ? ' at' : ''}${z === 3 ? ' boss' : ''}" data-a="zona" data-v="${z}" ${ab ? '' : 'disabled'}>
      <b>${esc(textoArea(S, S.ilha, z))}</b><small>nv ${textoNivel(S.ilha, z)}${ab ? '' : ' · fechada'}</small>
      ${z < 3 ? `<span class="bar ouro"><i style="width:${prog / EQ.zonaMeta * 100}%"></i></span>` : ''}</button>`; }).join('');
}
let sigZonas = ''; function atualizarZonas() { const S = Motor.S, Z = zonasDe(S, S.ilha); const sig = [S.ilha, !!S.viagem, S.auto, S.zonaCaca, !!S.conc[S.ilha], ...[1, 2, 3].map(z => zonaAberta(S, S.ilha, z))].join(); if (sig !== sigZonas) { sigZonas = sig; atualizarPainelIlha(); return; } document.querySelectorAll('#zonas .zona').forEach((b, z) => { const i = b.querySelector('.bar i'); if (i) i.style.width = Math.min(Z[z], EQ.zonaMeta) / EQ.zonaMeta * 100 + '%'; b.classList.toggle('at', S.zonaCaca === z && S.auto); }); $('btAuto').textContent = S.auto ? 'Automático: ligado' : 'Automático: desligado'; $('btAuto').classList.toggle('on', S.auto); }
let sigTime = '';
function desenharTime() {
  const S = Motor.S, cd = Math.ceil(Ilha.trocaT), info = S.time.map((id, k) => { const x = Ilha.trip[k] && Ilha.trip[k].id === id ? Ilha.trip[k] : null; return {id, k, x, ativo:k === Ilha.ativo, caido:!!(x && x.down)}; });
  const sig = [S.viagem ? 1 : 0, cd, ...info.map(o => [o.id, o.ativo, o.caido, S.pers[o.id].lv].join(':'))].join('|');
  if (sig !== sigTime) { sigTime = sig;
    $('bTime').innerHTML = info.map(({id, k, ativo, caido}) => { const p = PID[id];
      return `<button class="mini-p troca${ativo ? ' em-campo' : ''}${caido ? ' caido' : ''}" data-a="trocar" data-v="${k}" ${ativo || caido || S.viagem ? 'disabled' : ''} aria-label="Jogar com ${esc(p.nome)}">
        <span class="tecla">${k + 1}</span><span class="av">${retratoP(p, 40)}</span>
        <div><b>${esc(p.nome)}</b> <small>nv ${S.pers[id].lv}${ativo ? ' · em campo' : caido ? ' · caído' : cd > 0 ? ` · ${cd} s` : ''}</small>
        <span class="bar"><i></i></span></div></button>`; }).join(''); }
  $('bTime').querySelectorAll('.bar i').forEach((b, k) => { const x = info[k] && info[k].x; b.style.width = (x ? Math.max(0, x.hp / x.max) * 100 : 100).toFixed(0) + '%'; });
}
function usarHab(n = 1) { const S = Motor.S; if (!S) return; const e = Ilha.usarHabilidade(S, n); if (e) aviso(e, true); }
const habSig = {};
function botaoHab() { botaoHabN(1); botaoHabN(2); botaoHabN(3); botaoHabN(4); }
// Slot da barra: estado (pronta, recarga, selecionada = pedido, ativa = forma, indisponível), ícone e cor.
// Ícone: o quadro da folha enviada da habilidade; sem folha, o ícone do tipo (o mesmo da ficha, personagem.js).
function botaoHabN(n) {
  const L = Ilha.lider, sx = n > 1 ? '' + n : '', b = $('btHab' + sx); if (!b) return; const S = Motor.S;
  if (!L) { b.hidden = true; return; } b.hidden = false;
  // os ícones e cores por tipo vêm de personagem.js, que carrega depois deste arquivo: com jogo salvo,
  // o primeiro quadro pode chegar antes dele; nesse caso o slot é desenhado no quadro seguinte
  let T; try { T = TIPO_HAB[n === 3 ? 'buff' : kitHab(L.id, n).tipo] || TIPO_HAB.alvo; if (!ICP || !svgI) return; } catch (e) { return; }
  const indisp = !!(S.viagem || L.down), k = kitHab(L.id, n), tipo = n === 3 ? 'buff' : k.tipo;
  const sk = n === 4 ? L.sk4 : n === 3 ? L.sk3 : n === 2 ? L.sk2 : L.sk, max = n === 4 ? L.sk4Max : n === 3 ? L.sk3Max : n === 2 ? L.sk2Max : L.skMax, ped = n === 4 ? Ilha.pedido4 : n === 3 ? 0 : n === 2 ? Ilha.pedido2 : Ilha.pedido, ativa = n === 3 && L.buff > 0;
  // forma ativa: o preenchimento segue a duração real do kit (não a padrão), nunca acima de 100%
  const p = PID[L.id], pronto = sk <= 0, pct = ativa ? Math.min(100, Math.round(L.buff / (k.dura || BUFF.dura) * 100)) : pronto ? 100 : Math.max(0, Math.round((1 - sk / max) * 100)), sig = L.id + ':' + pct + ':' + (ped > 0) + ativa + indisp + tipo;
  const ic = Folhas.icone(L.id, n === 4 ? 'esp3' : n === 3 ? 'forma' : n === 2 ? 'esp2' : 'esp'), icK = L.id + ':' + tipo + ':' + (ic ? ic.length : 0);
  if (b.dataset.ic !== icK) { b.dataset.ic = icK; $('habIc' + sx).innerHTML = ic ? `<img src="${ic}" alt="">` : svgI(ICP[tipo], T.cor); b.classList.toggle('com-img', !!ic); b.style.setProperty('--tc', T.cor); habSig[n] = ''; }
  if (sig === habSig[n]) return; habSig[n] = sig;
  if (b.dataset.id !== L.id) { b.dataset.id = L.id; b.style.setProperty('--hc', n === 2 ? (poderDe(p).cor2 || poderDe(p).cor) : poderDe(p).cor);
    const nome = n === 4 ? (p.hab3 || 'Terceira habilidade') : n === 3 ? (p.buff || 'Forma') : n === 2 ? (p.hab2 || 'Segunda habilidade') : (p.hab1 || 'Habilidade especial'); b.title = nome + ' (tecla ' + 'QERF'[n - 1] + ')'; b.setAttribute('aria-label', 'Usar ' + b.title); }
  b.style.setProperty('--p', pct + '%'); b.classList.toggle('ativa', ativa && !indisp); b.classList.toggle('pronto', pronto && !ativa && !indisp); b.classList.toggle('pedido', ped > 0 && !indisp);
  b.classList.toggle('indisp', indisp); b.setAttribute('aria-disabled', String(indisp));
  $('habTxt' + sx).textContent = indisp ? '' : ativa ? Math.ceil(L.buff) + '' : ped > 0 ? '…' : pronto ? '' : Math.ceil(sk) + '';
}
function desenharLog() { $('log').innerHTML = LOG.slice(0, 12).map(l => `<p class="${l.cls}">${esc(l.txt)}</p>`).join('') || '<p class="ds">A tripulação está pronta.</p>'; }

// ---------------- mapa de navegação ----------------
function desenharCarta() {
  const S = Motor.S, m = MARES[marVisto], base = m.ilhas[0].idx;
  $('mares').innerHTML = MARES.map((M, i) => { const ok = M.ilhas[0].idx <= S.liberada; return `<button class="${i === marVisto ? 'on' : ''}" data-a="verMar" data-v="${i}" ${ok ? '' : 'disabled'}>${ok ? esc(M.nome) : '???'}</button>`; }).join('');
  let rotas = '';
  for (let k = 0; k < m.ilhas.length - 1; k++) { const a = m.ilhas[k], b = m.ilhas[k + 1], ok = b.idx <= S.liberada; rotas += `<path d="M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - 60} ${b.x} ${b.y}" class="rota${ok ? ' ok' : ''}"/>`; }
  const ilhas = m.ilhas.map(il => { const ok = il.idx <= S.liberada, aqui = il.idx === S.ilha && !S.viagem, conc = S.conc[il.idx];
    return `<g class="ilha${ok ? '' : ' fechada'}${aqui ? ' aqui' : ''}" transform="translate(${il.x} ${il.y})" data-a="ilha" data-v="${il.idx}" tabindex="${ok ? 0 : -1}" role="button" aria-label="${esc(il.nome)}">
      <circle r="52" class="alvo"/>${Arte.ilha(il.idx, ok ? '#5c9a4a' : '#3a4a52')}
      ${conc ? '<text y="-30" class="band">⚑</text>' : ''}
      <text y="${48}" class="nome">${ok ? esc(il.nome) : '???'}</text></g>`; }).join('');
  let navio = '';
  const ponto = i => ILHAS[i].mar === marVisto ? ILHAS[i] : null;
  if (S.viagem) { const a = posIlha(S.viagem.de), b = posIlha(S.viagem.para), u = progressoViagem(S), x = a.x + (b.x - a.x) * u - marVisto * 1000, y = a.y + (b.y - a.y) * u;
    if (x > -50 && x < 1050) navio = `<g transform="translate(${x} ${y - 30})"><g transform="scale(.28) translate(-150 -110)">${Arte.navio(S.barco).replace(/<svg[^>]*>|<\/svg>/g, '')}</g></g>`; }
  else if (ponto(S.ilha)) { const p = ponto(S.ilha); navio = `<g transform="translate(${p.x + 40} ${p.y - 34})"><g transform="scale(.24) translate(-150 -110)">${Arte.navio(S.barco).replace(/<svg[^>]*>|<\/svg>/g, '')}</g></g>`; }
  $('carta').innerHTML = `<svg viewBox="0 0 1000 600" class="carta" role="img" aria-label="Carta do ${esc(m.nome)}">
    <defs><pattern id="ondas" width="60" height="30" patternUnits="userSpaceOnUse"><path d="M0 15 Q15 5 30 15 T60 15" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="2"/></pattern>
    <radialGradient id="aguaG" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="${m.cor}"/><stop offset="1" stop-color="#0a1a2a"/></radialGradient></defs>
    <rect width="1000" height="600" fill="url(#aguaG)"/><rect width="1000" height="600" fill="url(#ondas)"/>
    <g class="rosa" transform="translate(920 520)"><circle r="40" fill="none" stroke="#e8d7a8" stroke-opacity=".5"/><path d="M0 -44 L8 0 L0 44 L-8 0Z M-44 0 L0 -8 L44 0 L0 8Z" fill="#e8d7a8" opacity=".55"/><text y="-50" text-anchor="middle">N</text></g>
    ${rotas}${ilhas}${navio}</svg>`;
  desenharInfoIlha(S.viagem ? S.viagem.para : S.ilha);
}
function desenharInfoIlha(i) {
  const S = Motor.S, il = ILHAS[i], ok = i <= S.liberada, aqui = i === S.ilha && !S.viagem;
  const st = inimigoStats(nivelZona(i, 0), false);
  $('ilhaInfo').innerHTML = `<h2>${ok ? esc(il.nome) : 'Ilha desconhecida'}</h2>
    <p class="ds">${esc(MARES[il.mar].nome)} · ${mapaUnico(i) ? (S.conc[i] ? 'Mapa vencido' : ok ? 'Caça livre, sem chefe' : 'Rota fechada') : S.conc[i] ? 'Chefe vencido' : ok ? 'Chefe ainda de pé' : 'Rota fechada'}</p>
    ${ok ? `<div class="inims">${[...new Set(il.inimigos)].map(t => `<span title="${esc(INIMIGOS[t].nome)}">${iconeInimigo(t, 46)}</span>`).join('')}${mapaUnico(i) ? '' : `<span class="boss" title="Chefe: ${esc(INIMIGOS[il.chefe].nome)}">${iconeInimigo(il.chefe, 46)}</span>`}</div>
    ${mapaUnico(i) ? `<p>${esc(MAPAS_AUTORAIS[i].nome)}: mapa inteiro livre para caçar, monstros de nível ${textoNivel(i, 0)} em qualquer parte.</p>` : `<p>Chefe: <b>${esc(INIMIGOS[il.chefe].nome)}</b></p>`}<p class="ds">Vida dos inimigos a partir de ${fmt(st.hp)}. Poder da tripulação: ${fmt(poderTime(S))}.</p>` : `<p class="ds">${mapaUnico(i - 1) ? `Cace ${EQ.mapaMeta} inimigos na ilha anterior` : 'Vença o chefe da ilha anterior'} para descobrir a rota.</p>`}
    ${S.viagem ? `<p><b>Navegando…</b> chegada em ${Math.max(0, Math.ceil((S.viagem.fim - Date.now()) / 1000))} s.</p>` : ok && !aqui ? `<button class="bt" data-a="zarpar" data-v="${i}">Zarpar para cá</button>` : aqui ? `<a class="bt" href="#ilha">Explorar a ilha</a>` : ''}
    <p class="ds">Velocidade do barco: ${velocidade(S).toFixed(1).replace('.', ',')} nós.</p>`;
}

// ---------------- tripulação ----------------
let folhaPrevT = null, folhaTipo = '', folhaFormato = '';
function previaFolha() {
  clearInterval(folhaPrevT); const id = fichaId, C = Folhas.CEL; let k = 0;
  folhaPrevT = setInterval(() => {
    const a = $('folhaPrev'), b = $('espPrev'), b2 = $('esp2Prev'), b3 = $('formaPrev'), b4 = $('esp3Prev'); if (!a && !b && !b2 && !b3 && !b4) { clearInterval(folhaPrevT); return; }
    const e3 = b4 && Folhas.de(id, 'esp3'); if (e3) { const g6 = b4.getContext('2d'), i = Math.min(k % 20, 15); g6.clearRect(0, 0, 160, 160); g6.drawImage(e3, (i & 3) * C, (i >> 2) * C, C, C, 0, 0, 160, 160); }
    const fm = b3 && Folhas.de(id, 'forma'); if (fm) { const g5 = b3.getContext('2d'), lin = Math.floor(k / 8) % Folhas.linhas(fm); g5.clearRect(0, 0, 160, 160); g5.drawImage(fm, (k % Folhas.colunas(fm)) * C, lin * C, C, C, 0, 0, 160, 160); }
    const f = Folhas.de(id), e = Folhas.de(id, 'esp'), e2 = Folhas.de(id, 'esp2');
    if (b2 && e2) { const g4 = b2.getContext('2d'), i = k % 20; g4.clearRect(0, 0, 160, 160); g4.drawImage(e2, (Math.min(i, 15) & 3) * C, (Math.min(i, 15) >> 2) * C, C, C, 0, 0, 160, 160); }
    if (a && f) { const g2 = a.getContext('2d'), lin = Math.floor(k / 8) % Folhas.linhas(f), col = k % Folhas.colunas(f); g2.clearRect(0, 0, 160, 160); g2.drawImage(f, col * C, lin * C, C, C, 0, 0, 160, 160); }
    if (b && e) { const g3 = b.getContext('2d'), i = k % 20; g3.clearRect(0, 0, 160, 160); if (i < 16) g3.drawImage(e, (i & 3) * C, (i >> 2) * C, C, C, 0, 0, 160, 160); else g3.drawImage(e, 3 * C, 3 * C, C, C, 0, 0, 160, 160); }
    k++; }, 1000 / 12);
}
function desenharTripulacao() {
  const S = Motor.S, donos = Object.keys(S.pers).filter(noElenco).length;
  $('tripInfo').textContent = `${donos} de ${PERSONAGENS.length} recrutados · ${S.time.length}/${EQUIPE_MAX} na equipe. Só um joga por vez; troque no painel da ilha.`;
  const ord = [...PERSONAGENS].sort((a, b) => (!!S.pers[b.id] - !!S.pers[a.id]) || b.r - a.r);
  if (!fichaId || !noElenco(fichaId)) fichaId = noElenco(S.capitao) ? S.capitao : S.time[0];
  $('pers').innerHTML = ord.map(p => { const d = S.pers[p.id], at = S.time.includes(p.id);
    return `<button class="pcard${d ? '' : ' nao'}${fichaId === p.id ? ' sel' : ''}" data-a="ficha" data-v="${p.id}" style="--rc:${RAR[tierDe(p.id)].cor}">
      ${d ? retratoP(p, 84) : `<div class="sombra">?</div>`}
      <b>${d ? esc(p.nome) : '???'}</b>
      ${d ? `<small>${RAR[d.tier].nome} ${'★'.repeat(d.est)} · nv ${d.lv}</small>` : `<small>${RAR[p.r].nome}</small>`}${d && proximaEvolucao(p.id) && d.frag >= proximaEvolucao(p.id).q ? '<i class="evo">evoluir!</i>' : ''}
      ${at ? '<i class="ativo">equipe</i>' : ''}${p.id === S.capitao ? '<i class="capi">capitão</i>' : ''}</button>`; }).join('');
  $('tripColecao').hidden = vistaTrip === 'perso'; $('pTela').hidden = vistaTrip !== 'perso';
  if (vistaTrip === 'perso' && S.pers[fichaId]) desenharPersonagem(); else { vistaTrip = 'colecao'; $('tripColecao').hidden = false; $('pTela').hidden = true; $('pTela').innerHTML = ''; }
  desenharFicha(); previaFolha();
}
function desenharFicha() {
  const S = Motor.S, p = PID[fichaId], d = S.pers[fichaId], el = $('ficha');
  if (!el) return;
  if (!d) { el.innerHTML = `<h2>???</h2><p class="ds">${RAR[p.r].nome}. Recrute na Taverna para conhecer este pirata.</p>`; return; }
  const a = atributos(S, p.id), P = poderDe(p), c = custoNivel(d.lv), at = S.time.includes(p.id);
  let c10 = 0, lv = d.lv; for (let k = 0; k < 10; k++) c10 += custoNivel(lv++);
  if (!el) return;
  el.innerHTML = `<div class="poder" style="--pc:${P.cor}">${imgFruta(p, 30)}<div><b>${esc(nomeDoPoder(p))}</b> <small>${p.fruto ? esc(JOGO.frutoNome) + ' · ' + esc(FRUTOS[p.fruto].forma) : 'Estilo de luta'}</small>
      <p>${esc(p.fruto ? FRUTOS[p.fruto].desc : ESTILOS[p.estilo].desc)}</p>
      <p class="ds">Habilidade especial (recarga de 7 s, botão ou tecla Q na ilha): ${P.area ? 'acerta todos os inimigos em volta do alvo' : 'golpe forte num alvo'}${p.papel === 'suporte' ? ' e cura quem está em campo' : ''}.</p></div></div>
    <div class="luta"><span class="ds">Distância de luta</span><div class="seg" role="group">${[['perto', 'De perto'], ['longe', 'De longe'], ['', 'Pelo poder']].map(([v, t]) => `<button data-a="luta" data-v="${v}" aria-pressed="${((S.luta || {})[p.id] || '') === v}">${t}</button>`).join('')}</div>
      <small class="ds">Agora: ${lutaDe(S, p) === 'perto' ? 'corpo a corpo (encosta no inimigo)' : 'à distância (ataca de longe)'}.</small></div>
    <div class="folha-box perso-box"><h3>Personagem salvo</h3>
      <p class="ds">Dê nome ao personagem e às habilidades. <b>Exportar personagem</b> gera um arquivo com tudo (nomes, distância de luta e todas as folhas) para guardar ou levar a outro navegador; <b>Importar</b> carrega de volta neste personagem. Para valer para todos os jogadores, ponha o arquivo no repositório (ex.: <code>personagens/${esc(p.id)}.json</code>) e preencha <code>pacote</code> em dados.js.</p>
      <div class="perso-campos">${[['nome', 'Nome'], ['titulo', 'Título'], ['versao', 'Versão ou temporada'], ['classe', 'Classe ou função'], ['tripulacao', 'Tripulação ou organização'], ['recompensa', 'Recompensa'], ['hab1', 'Habilidade Q'], ['hab2', 'Habilidade E'], ['hab3', 'Habilidade F'], ['buff', 'Forma R']].map(([k, t]) => `<label>${t}<input data-pk="${k}" value="${esc(p[k] || '')}" maxlength="40"></label>`).join('')}
        <label>Arma que usa<select data-pk="armas"><option value="">Padrão (${esc(TIPOS_ARMA[armasDe(Motor.S, p.id).tipo] || '')})</option>${Object.entries(TIPOS_ARMA).map(([k, t]) => `<option value="${k}" ${p.armas === k && (Salvar.persoCarregar(p.id) || {}).armas ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label>Quantas armas (0 a 3)<input type="number" min="0" max="3" data-pk="nArmas" value="${esc((Salvar.persoCarregar(p.id) || {}).nArmas ?? '')}" placeholder="${armasDe(Motor.S, p.id).n}"></label></div>
      <label class="perso-desc">Traços (um por linha, "Rótulo: valor", ex.: "Estilo: três lâminas")<textarea data-pk="tracos" rows="3" maxlength="400">${esc(p.tracos || '')}</textarea></label>
      <div class="acoes"><button class="bt pq" data-a="persoSalvar">Salvar nomes</button><button class="bt sec pq" data-a="persoExportar">Exportar personagem</button><button class="bt sec pq" data-a="persoImportar">Importar personagem</button>${Salvar.persoCarregar(p.id) ? '<button class="bt perigo pq" data-a="persoOriginal">Voltar aos nomes originais</button>' : ''}</div>
      <div class="acoes"><button class="bt sec pq" data-a="folhaEnviar" data-v="retrato">Enviar retrato</button>${Salvar.folhaCarregar(p.id, 'retrato') ? '<button class="bt perigo pq" data-a="folhaTirar" data-v="retrato">Remover retrato</button>' : ''}<span class="ds">Sem retrato enviado, o jogo usa o busto da folha de sprites (em alta, tirado da imagem original).</span></div>
      <textarea id="persoTxt" class="save-txt" hidden aria-label="Pacote do personagem"></textarea></div>
    ${caixaKit(p)}
    ${caixaFruta(p)}
    <div class="folha-box"><h3>Sprite no mapa</h3>
      ${Folhas.de(p.id) ? `<canvas id="folhaPrev" width="160" height="160" class="folha-prev" aria-label="Prévia da folha de sprites"></canvas>` : '<p class="ds">Sem folha de sprites: no mapa aparece o retrato com um corpinho.</p>'}
      <p class="ds">Envie uma folha 4×4 (só de lado, virada para a direita: parado, andando, atacando, caindo) ou uma folha 4×6 de quatro direções (parado de frente, andando de frente, de costas, de lado, atacando, caindo). O jogo reconhece pelo formato. Para as folhas 5×5 (tudo junto) e 5×8 (completa: parado, andando, de costas, golpe, habilidades Q, E e F, ativação da forma), escolha o formato antes de enviar. Ele vale também para a sprite da forma. Na 5×8 dá para enviar a metade de cima (linhas 1–4) e depois a de baixo (5–8): o jogo junta as duas. O fundo branco e a sombra no chão saem sozinhos. Fica salva só neste navegador.</p>
      <div class="acoes"><button class="bt sec pq" data-a="folhaEnviar" data-v="">Enviar folha de sprites</button><label class="fmt-sel">Formato <select id="fmtSel" aria-label="Formato da folha"><option value="">4×4 ou 4×6 (automático)</option><option value="5x5">5×5 tudo junto</option><option value="5x8">5×8 completa</option></select></label>${Salvar.folhaCarregar(p.id) ? '<button class="bt perigo pq" data-a="folhaTirar" data-v="">Remover folha</button>' : ''}</div>
      <h3>Animação da habilidade especial</h3>
      ${Folhas.de(p.id, 'esp') ? `<canvas id="espPrev" width="160" height="160" class="folha-prev" aria-label="Prévia da habilidade especial"></canvas>` : '<p class="ds">Sem animação própria: a habilidade usa o efeito do poder.</p>'}
      <p class="ds">Folha 4×4 com 16 quadros, tocados em ordem (linha por linha) quando ${esc(p.nome)} usa a habilidade especial. O efeito do poder continua por cima, no alvo.</p>
      <div class="acoes"><button class="bt sec pq" data-a="folhaEnviar" data-v="esp">Enviar animação da habilidade</button>${Salvar.folhaCarregar(p.id, 'esp') ? '<button class="bt perigo pq" data-a="folhaTirar" data-v="esp">Remover animação</button>' : ''}</div>
      <h3>Terceira habilidade${p.hab3 ? ': ' + esc(p.hab3) : ''} (tecla F)</h3>
      ${Folhas.de(p.id, 'esp3') ? `<canvas id="esp3Prev" width="160" height="160" class="folha-prev" aria-label="Prévia da terceira habilidade"></canvas>` : '<p class="ds">Sem animação própria: a terceira habilidade usa o efeito do poder.</p>'}
      <p class="ds">Golpe único muito forte, ${HAB3.mult}× o ataque, recarga de ${HAB3.recarga} s. Mesma folha 4×4 de 16 quadros em ordem. O nome fica no campo <code>hab3</code> em dados.js.</p>
      <div class="acoes"><button class="bt sec pq" data-a="folhaEnviar" data-v="esp3">Enviar animação da 3ª habilidade</button>${Salvar.folhaCarregar(p.id, 'esp3') ? '<button class="bt perigo pq" data-a="folhaTirar" data-v="esp3">Remover animação</button>' : ''}</div>
      <h3>Forma / buff${p.buff ? ': ' + esc(p.buff) : ''} (tecla R)</h3>
      ${Folhas.de(p.id, 'forma') ? `<canvas id="formaPrev" width="160" height="160" class="folha-prev" aria-label="Prévia da forma"></canvas>` : '<p class="ds">Sem sprite própria: a forma só muda os números.</p>'}
      <p class="ds">Por ${BUFF.dura} s: ataque ×${BUFF.atk}, ataques ${BUFF.vel}× mais rápidos, anda ${BUFF.anda}× mais rápido. Recarga de ${BUFF.recarga} s. Envie uma folha no mesmo formato da sprite do mapa (4×4 ou 4×6): ela substitui a sprite enquanto a forma dura, e a linha 1 toca como transformação ao ativar. O nome fica no campo <code>buff</code> em dados.js.</p>
      <div class="acoes"><button class="bt sec pq" data-a="folhaEnviar" data-v="forma">Enviar sprite da forma</button>${Salvar.folhaCarregar(p.id, 'forma') ? '<button class="bt perigo pq" data-a="folhaTirar" data-v="forma">Remover sprite da forma</button>' : ''}</div>
      <h3>Segunda habilidade${p.hab2 ? ': ' + esc(p.hab2) : ''} (tecla E)</h3>
      ${Folhas.de(p.id, 'esp2') ? `<canvas id="esp2Prev" width="160" height="160" class="folha-prev" aria-label="Prévia da segunda habilidade"></canvas>` : '<p class="ds">Sem animação própria: a segunda habilidade usa o efeito do poder.</p>'}
      <p class="ds">Golpe em área, ${HAB2.mult}× o ataque, recarga de ${HAB2.recarga} s. Mesma folha 4×4 de 16 quadros em ordem. O nome fica no campo <code>hab2</code> em dados.js.</p>
      <div class="acoes"><button class="bt sec pq" data-a="folhaEnviar" data-v="esp2">Enviar animação da 2ª habilidade</button>${Salvar.folhaCarregar(p.id, 'esp2') ? '<button class="bt perigo pq" data-a="folhaTirar" data-v="esp2">Remover animação</button>' : ''}</div></div>
    <button class="bt sec pq" data-a="demo">Ver animação do poder</button>
    <canvas id="demoCv" width="420" height="160" class="demo"></canvas>`;
}
let demoLoop = null;
function demoPoder() {
  const c = $('demoCv'); if (!c) return; const gg = c.getContext('2d'), p = PID[fichaId], k = poderChave(p);
  const salvo = Efeitos.lista; Efeitos.lista = []; let t = 0, ult = performance.now(), passo = 0;
  cancelAnimationFrame(demoLoop);
  const im = imgAliado(p.id), alvo = imgInimigo('grumete');
  const loop = now => { const dt = Math.min(.05, (now - ult) / 1000); ult = now; t += dt;
    gg.fillStyle = '#0c2233'; gg.fillRect(0, 0, 420, 160);
    if (im.complete) gg.drawImage(im, 30, 40, 80, 80); if (alvo.complete) { gg.save(); gg.translate(350, 80); gg.scale(-1, 1); gg.drawImage(alvo, -45, -45, 90, 90); gg.restore(); }
    if (passo === 0 && t > .1) { Efeitos.novo(k, {x:70, y:80}, {x:350, y:80}, false); passo = 1; }
    if (passo === 1 && t > 1) { Efeitos.novo(k, {x:70, y:80}, {x:350, y:80}, true); passo = 2; }
    Efeitos.desenhar(gg, dt, 420, 160);
    if (t < 2.2 && $('demoCv') === c) demoLoop = requestAnimationFrame(loop); else Efeitos.lista = salvo; };
  Efeitos.lista = []; demoLoop = requestAnimationFrame(loop);
  // a lista global volta ao fim; durante a demo a batalha não desenha efeitos novos (ela não está visível)
}

// ---------------- evolução: tier, estrelas e fragmentos ----------------
function caixaEvolucao(p, d) {
  const e = proximaEvolucao(p.id), S = Motor.S, f = d.frag || 0;
  const forca = (t, s) => RAR[t].mult * (1 + EQ.estrelaBonus * (s - 1)), agora = forca(d.tier, d.est);
  const trilha = RAR.map((r, i) => `<span class="tier-p${i === d.tier ? ' at' : i < d.tier ? ' ok' : ''}" style="--rc:${r.cor}" title="${esc(r.nome)}">${esc(r.nome)}</span>`).join('');
  return `<div class="evo-box"><div class="tier-trilha">${trilha}</div>
    ${e ? `<div class="evo-lin"><span>Fragmentos <b>${f}</b> / ${e.q}</span><span class="barra"><i style="width:${Math.min(100, f / e.q * 100)}%;background:${RAR[e.tier].cor}"></i></span></div>
    <p class="ds">Próximo: <b style="color:${RAR[e.tier].cor}">${RAR[e.tier].nome} ${'★'.repeat(e.est)}</b>${e.tipo === 'tier' ? ' (sobe de tier e volta a 1 estrela)' : ''}: vida, ataque e defesa base +${Math.round((forca(e.tier, e.est) / agora - 1) * 100)}%.</p>
    <div class="acoes"><button class="bt${f >= e.q ? '' : ' sec'}" data-a="evoluir" ${f >= e.q ? '' : 'disabled'}>${e.tipo === 'tier' ? 'Subir para ' + RAR[e.tier].nome : 'Subir estrela'} (${e.q} fragmentos)</button></div>`
    : `<p class="ds"><b>Mítico 5★</b>: no máximo. Fragmentos guardados: ${f}.</p>`}
    <p class="ds">Fragmentos vêm de recrutar de novo na Taverna (+${FRAGMENTOS.repetido}), dos chefes (para alguém da equipe) e, às vezes, de inimigos comuns (para quem está em campo).</p></div>`;
}
// ---------------- taverna ----------------
function desenharTaverna() {
  const S = Motor.S;
  $('tavBotoes').innerHTML = `<p>Você tem <b>${S.per}</b> pérolas.</p>
    <button class="bt" data-a="recrutar" data-v="1" ${S.per < TAVERNA.recrutar1 ? 'disabled' : ''}>Recrutar 1 (${TAVERNA.recrutar1} pérolas)</button>
    <button class="bt" data-a="recrutar" data-v="10" ${S.per < TAVERNA.recrutar10 ? 'disabled' : ''}>Recrutar 10 (${TAVERNA.recrutar10} pérolas)</button>
    <p class="ds">No 10× vem pelo menos um Raro. Quem você já tem vira ${FRAGMENTOS.repetido} fragmentos dele, para evoluir estrelas e tier na Tripulação. Pérolas vêm dos chefes, das paliçadas abertas e, às vezes, dos inimigos.</p>`;
  const tot = TAVERNA.pesos.reduce((a, b) => a + b, 0);
  $('chances').innerHTML = RAR.slice(0, TAVERNA.pesos.length).map((r, i) => `<p><span class="rar" style="color:${r.cor}">${r.nome}</span> ${(TAVERNA.pesos[i] / tot * 100).toFixed(0)}% <small class="ds">(${PERSONAGENS.filter(p => p.r === i).length} piratas)</small></p>`).join('');
  $('cartas').innerHTML = ultimaRecruta.map((x, i) => { const p = PID[x.id];
    return `<div class="carta-r" style="--rc:${RAR[p.r].cor};--d:${i * .12}s"><div class="frente">${retratoP(p, 96)}<b>${esc(p.nome)}</b><small>${x.novo ? 'Novo!' : x.fragmentos ? '+' + x.fragmentos + ' fragmentos' : x.estrela ? '★ ' + x.estrela : '+' + x.perolas + ' pérolas'}</small></div></div>`; }).join('');
}

// ---------------- estaleiro ----------------
function desenharEstaleiro() {
  const S = Motor.S;
  $('navio').innerHTML = Arte.navio(S.barco, 420) + `<p class="ds">Offline: até ${offlineMax(S) / 3600} h · Saque +${S.barco.porao * 5}%</p>`;
  $('melhorias').innerHTML = Object.entries(BARCO).map(([k, B]) => { const lv = S.barco[k], max = lv >= B.max, c = custoBarco(k, lv), pode = !max && S.dob >= c.dob && S.mat[c.mat] >= c.q;
    return `<div class="card melh"><div class="linha"><h3>${esc(B.nome)}</h3><span class="nv">${lv}/${B.max}</span></div><p class="ds">${esc(B.desc)}</p>
      ${max ? '<p><b>No máximo.</b></p>' : `<button class="bt" data-a="barco" data-v="${k}" ${pode ? '' : 'disabled'}>Melhorar: ${fmt(c.dob)} dobrões + ${c.q} ${MATERIAIS[c.mat].nome.toLowerCase()}</button>`}</div>`; }).join('');
}

// ---------------- caça automática ----------------
const ICO = {
  alvo:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  vida:'<svg viewBox="0 0 24 24"><path d="M12 21C5 16 2 12 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-3 8-10 13z" fill="#ff6b8a"/></svg>',
  mapa:'<svg viewBox="0 0 24 24"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z" fill="#ffe7a0" stroke="#3a2a10" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  relogio:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#5fd0c1"/><path d="M12 7v5l3 2" stroke="#06111b" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'
};
const segA = (k, ops) => { const A = Motor.S.autoCfg; return `<div class="seg" role="group">${ops.map(([v, t]) => `<button data-a="autoCfg" data-v="${k}" data-w="${v}" aria-pressed="${String(A[k]) === String(v)}">${t}</button>`).join('')}</div>`; };
function rotuloA(k, v) { v = +v; if (k === 'raio') return `${v} blocos`; return v ? `abaixo de ${v}% de vida` : 'nunca'; }
const deslA = (k, min, max, step, txt) => { const A = Motor.S.autoCfg; return `<label class="desl"><span>${txt}</span><b id="dv-${k}">${rotuloA(k, A[k])}</b><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${A[k]}"></label>`; };
const interA = (k, txt, sub) => `<label class="interr"><input type="checkbox" data-k="${k}" ${Motor.S.autoCfg[k] ? 'checked' : ''}><i></i><span>${txt}${sub ? `<small>${sub}</small>` : ''}</span></label>`;
function estadoAuto() {
  const S = Motor.S, L = Ilha.lider;
  if (S.viagem) return 'Navegando';
  if (Ilha.nocaute > 0) return 'A equipe caiu. Voltando ao cais';
  if (Ilha.descansando) return 'Descansando no cais';
  if (Ilha.alvo) return `Lutando com ${INIMIGOS[Ilha.alvo.tipo].nome}`;
  return S.auto ? 'Procurando inimigos' : 'Parado';
}
function desenharAuto() {
  const S = Motor.S, A = S.autoCfg, se = Motor.sess, h = Math.max(1 / 60, (Date.now() - se.t0) / 3600000), il = ILHAS[S.ilha], th = TEMAS_ILHA[il.mar];
  const area = textoArea(S, S.ilha, S.zonaCaca);
  ($('t-auto').querySelector('.jan-corpo') || $('t-auto')).innerHTML = `<div class="cab"><div><h1>Caça automática</h1><p>Monte as regras uma vez e o seu pirata caça sozinho, inclusive com o jogo fechado.</p></div></div>
  <div class="auto-topo ${S.auto ? 'on' : ''}">
    <button class="auto-liga" data-a="auto" aria-pressed="${S.auto}"><span class="auto-anel">${ICO.alvo}</span><b>${S.auto ? 'Caçando' : 'Desligada'}</b><small>${S.auto ? 'toque para parar' : 'toque para ligar'} · Espaço</small></button>
    <div class="auto-estado"><div class="ds">Agora</div><b id="auEstado">${esc(estadoAuto())}</b><div class="ds">${esc(il.nome)} · ${esc(area)}</div><div class="ds">Em campo: <b>${esc(PID[Ilha.lider ? Ilha.lider.id : S.time[0]].nome)}</b></div></div>
    <div class="auto-num"><div><span class="ds">Abates/h</span><b>${fmt(se.abates / h)}</b></div><div><span class="ds">Dobrões/h</span><b>${fmt(se.dob / h)}</b></div><div><span class="ds">Pérolas</span><b>${fmt(se.per)}</b></div><div><span class="ds">Quedas</span><b>${se.quedas}</b></div></div>
  </div>
  <h2 class="sub">Perfis prontos</h2>
  <div class="perfis">${Object.entries(AUTO_PERFIS).map(([id, p]) => { const on = Object.entries(p.cfg).every(([k, v]) => A[k] === v); return `<button class="perfil ${on ? 'on' : ''}" data-a="autoPerfil" data-v="${id}"><b>${p.nome}</b><span>${p.desc}</span>${on ? '<i>em uso</i>' : ''}</button>`; }).join('')}</div>
  <div class="auto-grid">
    <div class="card acard"><h2>${ICO.alvo}Alvos</h2>
      <div class="ds">Quem atacar primeiro</div>
      ${segA('alvo', [['perto', 'Mais perto'], ['fraco', 'Mais fraco'], ['forte', 'Mais forte']])}
      ${deslA('raio', 6, 24, 1, 'Distância de busca')}
      ${interA('avancar', 'Avançar de área sozinho', 'Quando a paliçada da próxima área cair')}
      ${interA('chefe', 'Entrar no covil e enfrentar o chefe', 'Com o avanço ligado, vai ao covil depois da Área 3')}
    </div>
    <div class="card acard"><h2>${ICO.vida}Vida e equipe</h2>
      ${deslA('trocar', 0, 70, 5, 'Trocar de personagem')}
      <p class="ds" style="margin:-4px 0 8px">Entra quem da reserva estiver com mais vida (acima de 60%). Quem sai se cura na reserva.</p>
      ${deslA('descansar', 0, 70, 5, 'Voltar ao cais para descansar')}
      ${interA('recuar', 'Recuar uma área se a equipe toda cair', 'Evita ficar caindo sem parar no mesmo lugar')}
      ${interA('habilidade', 'Usar as habilidades sozinho', 'Desligado: só saem pelos botões de habilidade ou pelas teclas Q, E, F e R')}
    </div>
    <div class="card acard"><h2>${ICO.mapa}Onde caçar</h2>
      <p>Agora: <b>${esc(il.nome)}</b><br><span class="ds">${esc(area)} · nível ${textoNivel(S.ilha, S.zonaCaca)}</span></p>
      <div class="acts"><a class="bt" href="#mapa">${mapaUnico(S.ilha) ? 'Ver no mapa' : 'Escolher área no mapa'}</a><a class="bt sec" href="#ilha">Ver a ilha</a></div>
    </div>
    <div class="card acard"><h2>${ICO.relogio}Com o jogo fechado</h2>
      <p class="ds">A equipe continua caçando em <b>${esc(il.nome)}</b> por até ${offlineMax(S) / 3600} horas (melhore o Porão para mais), rendendo cerca de ${fmt(S.taxa * 3600 * EQ.offlineFator)} dobrões por hora no ritmo atual.</p>
      <p class="ds">Sessão: ${fmt(se.abates)} abates · ${fmt(se.dob)} dobrões · ${Object.entries(se.mats).map(([k, q]) => q + ' ' + MATERIAIS[k].nome.toLowerCase()).join(', ')} · <button class="lnk" data-a="sessao">zerar contagem</button></p>
    </div>
  </div>`;
}

// ---------------- mapa das ilhas ----------------
let mapaMar = 0, mapaIlha = 0;
function desenharMapa() {
  const S = Motor.S;
  $('mapaMares').innerHTML = MARES.map((M, i) => { const ok = M.ilhas[0].idx <= S.liberada; return `<button class="${i === mapaMar ? 'on' : ''}" data-a="mapaMar" data-v="${i}" ${ok ? '' : 'disabled'}>${ok ? esc(M.nome) : '???'}</button>`; }).join('');
  $('mapaIlhas').innerHTML = MARES[mapaMar].ilhas.map(il => { const ok = il.idx <= S.liberada, aqui = il.idx === S.ilha && !S.viagem;
    return `<button class="ilha-it${il.idx === mapaIlha ? ' on' : ''}" data-a="mapaIlha" data-v="${il.idx}" ${ok ? '' : 'disabled'}>
      <b>${ok ? esc(il.nome) : '???'}</b><small>nv ${mapaUnico(il.idx) ? textoNivel(il.idx, 0) : (nivelZona(il.idx, 0) + 1) + '–' + (nivelZona(il.idx, 3) + 1)}${aqui ? ' · você está aqui' : ''}${S.conc[il.idx] ? ' · ⚑' : ''}</small></button>`; }).join('');
  const i = mapaIlha, il = ILHAS[i], th = TEMAS_ILHA[il.mar], aqui = i === S.ilha && !S.viagem, Z = zonasDe(S, i);
  const cv = visaoIlha(i, S); cv.className = 'visao'; cv.setAttribute('aria-label', 'Mapa de ' + il.nome);
  $('mapaVisao').replaceChildren(cv);
  $('mapaAreas').innerHTML = `<div class="linha"><h2>${esc(il.nome)}</h2>${aqui ? '<a class="bt pq" href="#ilha">Ver na ilha</a>' : S.viagem ? '' : `<button class="bt pq" data-a="zarpar" data-v="${i}">Zarpar para cá</button>`}</div>` +
    (mapaUnico(i) ? th.zonas.slice(0, 1) : th.zonas).map((n, z) => { const ab = zonaAberta(S, i, z), st = inimigoStats(nivelZona(i, z), z === 3), tipos = z === 3 ? [il.chefe] : il.inimigos;
      const cacando = aqui && S.zonaCaca === z;
      return `<div class="card area${z === 3 ? ' boss' : ''}${cacando ? ' at' : ''}">
        <div class="linha"><b>${esc(textoArea(S, i, z))}</b><span class="nv">nv ${textoNivel(i, z)}</span></div>
        <div class="inims">${tipos.map(t => `<span title="${esc(INIMIGOS[t].nome)}">${iconeInimigo(t, 44)}</span>`).join('')}</div>
        <p class="ds">${tipos.map(t => esc(INIMIGOS[t].nome)).join(', ')} · ${mapaUnico(i) ? (() => { const F = faixaMapa(i), b = inimigoStats(F.max - 1); return `vida ${fmt(st.hp)}–${fmt(b.hp)} · ${fmt(st.dob)}–${fmt(b.dob)} dobrões · ${fmt(xpMob(F.min))}–${fmt(xpMob(F.max))} XP cada`; })() : `vida ${fmt(st.hp)} · ${fmt(st.dob)} dobrões cada`}</p>
        ${mapaUnico(i) ? `<p class="ds">Mapa inteiro livre para caçar: cada monstro tem o próprio nível (${textoNivel(i, 0)}), em qualquer parte do mapa, e não há chefe.</p><span class="bar ouro"><i style="width:${Math.min(Z[0], EQ.mapaMeta) / EQ.mapaMeta * 100}%"></i></span><small class="ds">${S.conc[i] ? 'Mapa vencido: a rota para a próxima ilha está aberta.' : `${Math.min(Z[0], EQ.mapaMeta)}/${EQ.mapaMeta} abates para abrir a rota da próxima ilha`}</small>`
        : z < 3 ? `<span class="bar ouro"><i style="width:${Math.min(Z[z], EQ.zonaMeta) / EQ.zonaMeta * 100}%"></i></span><small class="ds">${Math.min(Z[z], EQ.zonaMeta)}/${EQ.zonaMeta} para abrir a próxima</small>` : `<small class="ds">${S.conc[i] ? 'Já derrotado. Volta a cada ' + EQ.chefeRenasce + ' s.' : 'Vencer abre a rota para a próxima ilha.'}</small>`}
        <div>${!ab ? '<span class="tag">fechada</span>' : aqui ? (cacando && S.auto ? '<span class="tag on">caçando aqui</span>' : `<button class="bt pq" data-a="cacarZona" data-v="${z}">Caçar aqui</button>`) : ''}</div></div>`; }).join('');
}

// ---------------- configurações ----------------
function desenharConfig() {
  $('cfg').innerHTML = `<h2>Progresso</h2><p class="ds">O jogo salva sozinho neste navegador. Para levar o progresso a outro aparelho, copie o save (vira um texto) e carregue lá colando o texto ou escolhendo um arquivo .json.</p>
    <div class="acoes"><button class="bt" data-a="exportar">Copiar save</button><button class="bt sec" data-a="importar">Abrir arquivo</button><button class="bt sec" data-a="colar">Carregar texto</button><button class="bt perigo" data-a="apagar">Apagar e recomeçar</button></div>
    <textarea id="saveTxt" class="save-txt" rows="4" hidden aria-label="Texto do save"></textarea>
    ${MODO_TESTE ? `<h2>Modo de teste</h2><p class="ds">Some quando MODO_TESTE for false em dados.js.</p><div class="acoes"><button class="bt sec" data-a="teste">+500 pérolas, +100 mil dobrões, materiais, 8 itens e +100 fragmentos de cada</button></div>` : ''}
    <h2>Personagens no jogo</h2><p class="ds">Marque quem aparece na taverna, na tripulação e na escolha de capitão. Quem fica de fora some do jogo neste navegador, mas o que você salvou dele (nomes, folhas, nível) fica guardado e volta se marcar de novo.</p>
    <div class="elenco">${TODOS.map(p => `<label class="chk"><input type="checkbox" data-el="${p.id}" ${noElenco(p.id) ? 'checked' : ''}> ${esc(p.nome)} <small class="ds">${esc(RAR[p.r].nome)}</small></label>`).join('')}</div>
    <div class="acoes"><button class="bt sec" data-a="elenco">Salvar e recarregar</button><button class="bt sec" data-a="elencoTodos">Todos</button></div>
    <h2>Voz</h2><p class="ds">Quando um golpe tem nome (ficha do personagem → Personagem salvo), ele aparece num balão. Com a voz ligada, o navegador também fala o nome.</p>
    <div class="acoes"><button class="bt sec" data-a="voz">${vozLigada() ? 'Voz: ligada' : 'Voz: desligada'}</button></div>
    <h2>Arte própria</h2><p class="ds">Personagens, inimigos e animações aceitam imagens suas: preencha os campos <code>imagem</code> e <code>efeito</code> em <code>js/dados.js</code>. Veja o LEIA-ME e o PROMPTS-GEMINI.md.</p>`;
}

// ---------------- rotas ----------------
const R = {
  auto: desenharAuto, mapa: desenharMapa,
  ilha() { tamanhoCanvas(); atualizarPainelIlha(); desenharTime(); desenharLog(); },
  mar() { desenharCarta(); }, tripulacao: desenharTripulacao, mochila: desenharMochila, taverna: desenharTaverna, estaleiro: desenharEstaleiro, config: desenharConfig,
  inicio: telaInicio
};
// Rotas: #ilha (só o mundo) ou o nome de uma janela (#mochila, #tripulacao...), que abre por cima do mundo.
function rota() {
  let h = location.hash.slice(1) || 'ilha'; if (h === 'batalha') h = 'ilha';
  if (!Motor.S) h = 'inicio'; else if (h === 'inicio' || !R[h]) h = 'ilha';
  const inicio = h === 'inicio'; document.body.classList.toggle('na-ilha', !inicio); document.body.classList.toggle('no-inicio', inicio);
  $('t-inicio').classList.toggle('on', inicio); $('t-ilha').classList.toggle('on', !inicio);
  if (inicio) { tela = 'inicio'; JAN.fecharTodas(); telaInicio(); return; }
  if (tela === 'inicio' || !tela) tela = 'ilha';
  setTimeout(tamanhoCanvas, 0); R.ilha(); desenharHud(true);
  if (h !== 'ilha') setTimeout(() => JAN.abrir(h), 0); else JAN.fecharTodas(); hud(); // espera os scripts seguintes (personagem.js) carregarem
}
// Desenha o conteúdo de uma janela aberta.
function prepararJanela(h) {
  if (h === 'mapa') { mapaIlha = Motor.S.viagem ? Motor.S.viagem.para : Motor.S.ilha; mapaMar = ILHAS[mapaIlha].mar; }
  if (h === 'mar') marVisto = ILHAS[Motor.S.viagem ? Motor.S.viagem.para : Motor.S.ilha].mar;
  R[h]();
}
addEventListener('hashchange', rota);

// ---------------- cliques ----------------
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, v = el.dataset.v, S = Motor.S;
  if (a === 'capitao') { Motor.S = novoEstado(v); Ilha.sair(); salvar(); diario(`${PID[v].nome} levanta âncora em ${nomeIlha(0)}.`, 'bom'); location.hash = 'ilha'; rota(); return; }
  if (a === 'auto') { Acoes.alternarAuto(); atualizarPainelIlha(); if (visivel('auto')) desenharAuto(); }
  if (a === 'autoCfg') { Acoes.autoCfg(v, el.dataset.w); salvar(); desenharAuto(); }
  if (a === 'autoPerfil') { Acoes.autoPerfil(v); salvar(); desenharAuto(); aviso(`Perfil ${AUTO_PERFIS[v].nome} em uso.`); }
  if (a === 'sessao') { Acoes.zerarSessao(); desenharAuto(); }
  if (a === 'mapaMar') { mapaMar = +v; mapaIlha = Math.min(MARES[mapaMar].ilhas.at(-1).idx, Math.max(MARES[mapaMar].ilhas[0].idx, S.liberada)); desenharMapa(); }
  if (a === 'mapaIlha') { mapaIlha = +v; desenharMapa(); }
  if (a === 'cacarZona') { const e = Acoes.zonaCaca(+v); if (e) aviso(e, true); else { Ilha.alvo = null; Ilha.cam = []; Ilha.descansando = false; location.hash = 'ilha'; } }
  if (a === 'trocar') { const e = Ilha.trocar(S, +v); if (e) aviso(e, true); desenharTime(); }
  if (a === 'zona') { const e = Acoes.zonaCaca(+v); if (e) aviso(e, true); else { Ilha.alvo = null; Ilha.cam = []; } atualizarPainelIlha(); }
  if (a === 'verMar') { marVisto = +v; desenharCarta(); }
  if (a === 'ilha') desenharInfoIlha(+v);
  if (a === 'zarpar') { const e = Acoes.viajar(+v); if (e) aviso(e, true); else { salvar(); if (visivel('mar')) desenharCarta(); else location.hash = 'ilha'; } }
  if (a === 'ficha') { fichaId = v; vistaTrip = S.pers[v] ? 'perso' : 'colecao'; desenharTripulacao(); if (vistaTrip === 'perso') scrollTo({top:0, behavior:'smooth'}); }
  if (a === 'evoluir') { const e = Acoes.evoluir(fichaId); if (e) aviso(e, true); else { const d = S.pers[fichaId]; aviso(`${PID[fichaId].nome} agora é ${RAR[d.tier].nome} ${'★'.repeat(d.est)}.`); } salvar(); desenharTripulacao(); }
  if (a === 'nivel') { const n = Acoes.subirNivel(fichaId, +v); if (n) aviso(`${PID[fichaId].nome} subiu ${n} nível${n > 1 ? 'is' : ''}.`); desenharTripulacao(); salvar(); }
  if (a === 'escalar') { const e = Acoes.escalar(fichaId); if (e) aviso(e, true); desenharTripulacao(); salvar(); }
  if (a === 'demo') demoPoder();
  if (a === 'luta') { const o = Salvar.persoCarregar(fichaId) || {}; if (v) o.luta = v; else delete o.luta; Salvar.persoGravar(fichaId, Object.keys(o).length ? o : null); aplicarPerso(fichaId); Acoes.luta(fichaId, v); salvar(); desenharFicha(); previaFolha(); }
  if (a === 'hab') usarHab(+v || 1);
  if (a === 'persoSalvar') { const o = {}; const ant = Salvar.persoCarregar(fichaId) || {}; if (ant.fruto) o.fruto = ant.fruto; if (ant.kit) o.kit = ant.kit; if (ant.luta) o.luta = ant.luta; document.querySelectorAll('[data-pk]').forEach(i => { if (i.value.trim()) o[i.dataset.pk] = i.value.trim(); }); Salvar.persoGravar(fichaId, o); aplicarPerso(fichaId); aviso('Nomes salvos.'); desenharTripulacao(); }
  if (a === 'persoOriginal') { Salvar.persoGravar(fichaId, null); aplicarPerso(fichaId); aviso('Nomes originais de volta.'); desenharTripulacao(); }
  if (a === 'voz') { try { localStorage.setItem(VOZ_K, vozLigada() ? '0' : '1'); } catch (e) {} desenharConfig(); }
  if (a === 'elenco') { const ids = [...document.querySelectorAll('[data-el]')].filter(i => i.checked).map(i => i.dataset.el); if (!ids.length) { aviso('Marque pelo menos um personagem.', true); return; } try { localStorage.setItem(ELENCO_K, JSON.stringify(ids)); } catch (e) {} salvar(); location.reload(); }
  if (a === 'elencoTodos') document.querySelectorAll('[data-el]').forEach(i => i.checked = true);
  if (a === 'persoExportar') exportarPerso(fichaId);
  if (a === 'frutaSalvar') { const f = {}; document.querySelectorAll('[data-fk]').forEach(i => { f[i.dataset.fk] = i.type === 'checkbox' ? i.checked : i.value.trim(); });
    const o = Salvar.persoCarregar(fichaId) || {}; o.fruto = f; Salvar.persoGravar(fichaId, o); aplicarPerso(fichaId); Folhas.esquecer(fichaId, 'esp'); aviso(`${f.nome || 'Fruta'} salva.`); salvar(); desenharTripulacao(); }
  if (a === 'kitSalvar') { const k = {}; document.querySelectorAll('[data-kk]').forEach(i => { const [h, c] = i.dataset.kk.split('.'), v = i.value.trim(); if (v !== '') (k[h] = k[h] || {})[c] = i.type === 'number' ? +v : v; });
    const o = Salvar.persoCarregar(fichaId) || {}; o.kit = k; Salvar.persoGravar(fichaId, o); aplicarPerso(fichaId); aviso('Kit salvo.'); desenharTripulacao(); }
  if (a === 'kitLer') { const r = lerFicha($('kitTxt').value); if (!r) { aviso('Não achei habilidades no texto. Numere cada uma (1., 2., 3.…) com o nome na mesma linha.', true); return; }
    const o = Salvar.persoCarregar(fichaId) || {}; Object.assign(o, r.nomes); o.kit = r.kit; Salvar.persoGravar(fichaId, o); aplicarPerso(fichaId); aviso(r.resumo); desenharTripulacao(); }
  if (a === 'kitTirar') { const o = Salvar.persoCarregar(fichaId) || {}; delete o.kit; Salvar.persoGravar(fichaId, Object.keys(o).length ? o : null); aplicarPerso(fichaId); aviso('Kit de volta ao padrão.'); desenharTripulacao(); }
  if (a === 'frutaTirar') { const o = Salvar.persoCarregar(fichaId) || {}; delete o.fruto; Salvar.persoGravar(fichaId, Object.keys(o).length ? o : null); aplicarPerso(fichaId); aviso('Fruta própria removida.'); desenharTripulacao(); }
  if (a === 'persoImportar') $('persoArq').click();
  if (a === 'folhaEnviar') { folhaTipo = v || ''; folhaFormato = /^(|forma)$/.test(folhaTipo) && $('fmtSel') ? $('fmtSel').value : ''; $('folhaArq').click(); }
  if (a === 'folhaTirar') { Salvar.folhaGravar(fichaId, null, v || ''); Salvar.folhaFmt(fichaId, v || '', ''); Folhas.esquecer(fichaId, v || ''); aoMudarFolha(fichaId); aviso(v ? 'Animação removida.' : 'Folha removida.'); }
  if (a === 'recrutar') { const r = Acoes.recrutar(+v); if (r.erro) aviso(r.erro, true); else { ultimaRecruta = r.res; const novos = r.res.filter(x => x.novo).length; if (novos) aviso(`${novos} novo${novos > 1 ? "s" : ""} pirata${novos > 1 ? "s" : ""} recrutado${novos > 1 ? "s" : ""}!`); salvar(); } desenharTaverna(); }
  if (a === 'barco') { const e = Acoes.melhorarBarco(v); if (e) aviso(e, true); else aviso(`${BARCO[v].nome} melhorado!`); salvar(); desenharEstaleiro(); }
  if (a === 'exportar') { const t = $('saveTxt'); t.value = JSON.stringify(S); t.hidden = false; t.select(); navigator.clipboard?.writeText(t.value).then(() => aviso('Save copiado. Guarde o texto num arquivo.'), () => aviso('Copie o texto do quadro abaixo.')); }
  if (a === 'importar') $('arqSave').click();
  if (a === 'colar') { const t = $('saveTxt'); if (t.hidden || !t.value.trim()) { t.hidden = false; t.value = ''; t.focus(); aviso('Cole o save no quadro e toque em "Carregar texto" de novo.'); } else carregarSaveTexto(t.value); }
  if (a === 'apagar') { if (el.dataset.ok !== '1') { el.dataset.ok = '1'; el.textContent = 'Toque de novo para apagar tudo'; setTimeout(() => { if (el.isConnected) { el.dataset.ok = ''; el.textContent = 'Apagar e recomeçar'; } }, 4000); return; }
    Salvar.apagar(); Motor.S = null; Ilha.sair(); LOG.length = 0; location.hash = 'inicio'; rota(); return; }
  if (a === 'teste') { for (let k = 0; k < 8; k++) novoItem(S, 2); for (const id in S.pers) if (noElenco(id)) S.pers[id].frag = (S.pers[id].frag || 0) + 100; S.per += 500; S.dob += 1e5; for (const k in S.mat) S.mat[k] += 300; aviso('Recursos de teste adicionados.'); }
  hud();
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && JAN.topo() && !ev.target.matches('input,textarea,select')) { JAN.fechar(JAN.topo()); return; } if (/^[qerf]$/i.test(ev.key) && naIlha() && Motor.S && !ev.target.matches('input,textarea,select')) { usarHab('qerf'.indexOf(ev.key.toLowerCase()) + 1); return; } if (ev.key === ' ' && (naIlha() || visivel('auto')) && Motor.S && !ev.target.matches('input,textarea,button')) { ev.preventDefault(); Acoes.alternarAuto(); atualizarPainelIlha(); if (visivel('auto')) desenharAuto(); return; } if (naIlha() && Motor.S && !Motor.S.viagem && /^[1-3]$/.test(ev.key) && !ev.target.matches('input,textarea')) { const e = Ilha.trocar(Motor.S, +ev.key - 1); if (e) aviso(e, true); desenharTime(); return; } if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('g[data-a]')) { ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent('click', {bubbles:true})); } });
function carregarSaveTexto(txt) {
  try { const d = migrar(JSON.parse(txt)); if (!d) throw 0; Motor.S = d; Ilha.sair(); salvar(); aviso('Save carregado.'); rota(); } catch (e) { aviso('Save inválido.', true); }
}
document.addEventListener('input', ev => { const k = ev.target.dataset.k; if (!k || !Motor.S) return; const v = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value; Acoes.autoCfg(k, v); const b = $('dv-' + k); if (b) b.textContent = rotuloA(k, v); });
document.addEventListener('change', ev => { if (ev.target.dataset.k && Motor.S) { salvar(); if (ev.target.type === 'checkbox' || visivel('auto')) desenharAuto(); } });
$('folhaArq').addEventListener('change', ev => {
  const f = ev.target.files[0], id = fichaId, tipo = folhaTipo, fmtEsc = folhaFormato; ev.target.value = ''; if (!f) return;
  const im = new Image(); im.onload = () => {
    // 5×8 em duas metades (5×4 cada, mais larga que alta): guarda a de cima e espera a de baixo
    if (fmtEsc === '5x8' && im.naturalWidth / im.naturalHeight > 1.05) {
      const ch = id + ':' + tipo;
      if (!metade || metade.ch !== ch) { metade = {ch, im}; aviso('Metade de cima recebida. Agora envie a metade de baixo (linhas 5 a 8).'); return; }
      const a = metade.im, W = a.naturalWidth, h1 = a.naturalHeight, h2 = Math.round(im.naturalHeight * W / im.naturalWidth), cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = h1 + h2;
      const g2 = cv2.getContext('2d'); g2.fillStyle = '#fff'; g2.fillRect(0, 0, W, h1 + h2); g2.drawImage(a, 0, 0); g2.drawImage(im, 0, h1, W, h2); metade = null;
      const junta = new Image(); junta.onload = () => usarFolha(junta, id, tipo, fmtEsc); junta.src = cv2.toDataURL('image/png'); return;
    }
    usarFolha(im, id, tipo, fmtEsc); };
  im.onerror = () => aviso('Não consegui ler essa imagem.', true); im.src = URL.createObjectURL(f);
});
let metade = null;
// O personagem grita o nome do golpe: balão sobre ele e, se ligado em Configurações, a voz do navegador.
const VOZ_K = CHAVE_SAVE + '-voz', vozLigada = () => { try { return localStorage.getItem(VOZ_K) !== '0'; } catch (e) { return true; } };
function gritar(nome, p) {
  Efeitos.fala(p.x, p.y, nome);
  if (!vozLigada() || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(nome); u.lang = 'pt-BR'; u.rate = 1.15; u.pitch = 1.15; u.volume = .9;
    const v = speechSynthesis.getVoices().find(v => /pt[-_]BR/i.test(v.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {}
}
const imgFruta = (p, tam) => { const u = Salvar.folhaCarregar(p.id, 'fruta') || (Folhas.extra[p.id + ':fruta'] || {}).url; return u ? `<img class="fruta-img" src="${u}" alt="" width="${tam * 1.6}" height="${tam * 1.6}">` : Arte.iconePoder(poderChave(p), tam); };
const ANIMS = [['projetil', 'Projétil'], ['raio', 'Raio'], ['onda', 'Onda'], ['corte', 'Corte'], ['impacto', 'Impacto (soco)'], ['espinhos', 'Espinhos do chão'], ['nuvem', 'Nuvem'], ['garra', 'Garra'], ['corrente', 'Corrente'], ['esfera', 'Esfera']];
// Editor da fruta criada pelo jogador.
function caixaFruta(p) {
  const f = (Salvar.persoCarregar(p.id) || {}).fruto || (p._pacote || {}).fruto || {}, P = poderDe(p), tem = !!f.nome;
  const campo = (k, t, v, extra = '') => `<label>${t}<input data-fk="${k}" value="${esc(v || '')}" maxlength="60" ${extra}></label>`;
  return `<div class="folha-box perso-box"><h3>Fruta própria</h3>
    <p class="ds">Crie a fruta deste personagem: nome, tipo, descrição, o poder e como ele aparece. Ela substitui o fruto ou estilo atual e vai junto ao exportar o personagem.</p>
    <div class="perso-campos">${campo('nome', 'Nome da fruta', f.nome)}${campo('forma', 'Tipo (ex.: Corpo, Elemento, Fera)', f.forma)}${campo('poder', 'Nome do poder', f.poder)}
      <label>Animação do golpe<select data-fk="anim">${ANIMS.map(([k, t]) => `<option value="${k}" ${(f.anim || P.anim) === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Cor principal<input type="color" data-fk="cor" value="${f.cor || P.cor}"></label><label>Cor do brilho<input type="color" data-fk="cor2" value="${f.cor2 || P.cor2 || '#ffffff'}"></label>
      <label class="chk"><input type="checkbox" data-fk="area" ${(f.nome ? f.area : P.area) ? 'checked' : ''}> Habilidade Q acerta em área</label></div>
    <label class="perso-desc">Descrição<textarea data-fk="desc" rows="2" maxlength="300">${esc(f.desc || '')}</textarea></label>
    <div class="acoes"><button class="bt pq" data-a="frutaSalvar">Salvar fruta</button><button class="bt sec pq" data-a="folhaEnviar" data-v="fruta">Enviar imagem da fruta</button>${Salvar.folhaCarregar(p.id, 'fruta') ? '<button class="bt perigo pq" data-a="folhaTirar" data-v="fruta">Remover imagem</button>' : ''}${tem ? '<button class="bt perigo pq" data-a="frutaTirar">Voltar ao fruto original</button>' : ''}</div></div>`;
}
// Kit: números de cada habilidade (Q, E, F) e da forma (R). Vazio = padrão do jogo.
function caixaKit(p) {
  const loc = (Salvar.persoCarregar(p.id) || {}).kit, k = p.kit || {}, num = (h, c, t, n, min, max) => { const pad = kitHab(p.id, n)[c], v = (k[h] || {})[c];
    return `<label>${t}<input type="number" data-kk="${h}.${c}" min="${min}" max="${max}" step="any" value="${v ?? ''}" placeholder="${typeof pad === 'number' ? Math.round(pad * 100) / 100 : pad}"></label>`; };
  const golpeL = (h, n, nome) => { const v = k[h] || {}, pad = kitHab(p.id, n);
    return `<div class="kit-hab"><h4>${'QEF'['qef'.indexOf(h)]} · ${esc(nome)}</h4><div class="perso-campos">
      <label>Tipo<select data-kk="${h}.tipo">${[['', 'Padrão (' + {alvo:'um alvo', area:'área', linha:'linha'}[pad.tipo] + ')'], ['alvo', 'Um alvo'], ['area', 'Área em volta do alvo'], ['linha', 'Linha (projéteis que atravessam)']].map(([x, t]) => `<option value="${x}" ${(v.tipo || '') === x ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${num(h, 'dano', 'Dano (% do ATQ)', n, 1, 5000)}${num(h, 'alvos', 'Alvos no máximo (0 = todos)', n, 0, 50)}${num(h, 'proj', 'Golpes/projéteis por alvo', n, 1, 10)}${num(h, 'recarga', 'Recarga (s)', n, 1, 300)}
      <label>Efeito<select data-kk="${h}.efeito">${[['', 'Nenhum'], ['sangra', 'Sangramento'], ['quebra', 'Reduz a defesa']].map(([x, t]) => `<option value="${x}" ${(v.efeito || '') === x ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${num(h, 'chance', 'Chance do efeito (%)', n, 0, 100)}
      <label>Distância<select data-kk="${h}.alcance">${[['', 'Igual ao personagem'], ['perto', 'De perto'], ['longe', 'De longe']].map(([x, t]) => `<option value="${x}" ${(v.alcance || '') === x ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <label class="perso-desc">Descrição<textarea data-kk="${h}.desc" rows="2" maxlength="300">${esc(v.desc || '')}</textarea></label></div>`; };
  return `<div class="folha-box perso-box"><h3>Kit de habilidades</h3>
    <p class="ds">Os números de cada habilidade deste personagem. Campo vazio usa o padrão (o número cinza). Sangramento tira ${EFEITOS_HAB.sangra.porSeg * 100}% do ATQ por segundo por ${EFEITOS_HAB.sangra.dura} s; reduzir a defesa tira ${Math.round((1 - EFEITOS_HAB.quebra.def) * 100)}% da defesa por ${EFEITOS_HAB.quebra.dura} s. A linha alcança ${LINHA.alc} blocos. O kit vai junto ao exportar o personagem.</p>
    ${golpeL('q', 1, p.hab1 || 'Habilidade Q')}${golpeL('e', 2, p.hab2 || 'Habilidade E')}${golpeL('f', 4, p.hab3 || 'Habilidade F')}
    <div class="kit-hab"><h4>R · ${esc(p.buff || 'Forma')}</h4><div class="perso-campos">
      ${num('r', 'atk', 'ATQ a mais (%)', 3, 0, 1000)}${num('r', 'crit', 'Dano crítico a mais (%)', 3, 0, 1000)}${num('r', 'vel', 'Golpes mais rápidos (%)', 3, 0, 300)}${num('r', 'dura', 'Duração (s)', 3, 1, 300)}${num('r', 'recarga', 'Recarga (s)', 3, 1, 600)}${num('r', 'prox', 'Próximo golpe a mais (%)', 3, 0, 1000)}</div>
      <label class="perso-desc">Descrição<textarea data-kk="r.desc" rows="2" maxlength="300">${esc((k.r || {}).desc || '')}</textarea></label></div>
    <details class="kit-colar"><summary>Colar ficha em texto</summary>
      <p class="ds">Cole a ficha escrita (como num documento): habilidades numeradas, cada uma com o nome na primeira linha e os detalhes embaixo, como "Dano: 250% do ATQ", "Atinge até 5 inimigos", "três projéteis", "Chance de causar sangramento", "Duração: 8 segundos". As de ataque viram Q, E e F, na ordem; a marcada como BUFF vira a forma R. O jogo preenche nomes e números e salva.</p>
      <textarea id="kitTxt" class="save-txt" rows="8" aria-label="Ficha em texto"></textarea>
      <div class="acoes"><button class="bt pq" data-a="kitLer">Ler ficha</button></div></details>
    <div class="acoes"><button class="bt pq" data-a="kitSalvar">Salvar kit</button>${loc ? '<button class="bt perigo pq" data-a="kitTirar">Voltar ao padrão</button>' : ''}</div></div>`;
}
// Lê uma ficha escrita à mão: "1. Nome — subtítulo" seguido de linhas com os números.
function lerFicha(txt) {
  const NUM = {um:1, uma:1, dois:2, duas:2, 'três':3, tres:3, quatro:4, cinco:5, seis:6, sete:7, oito:8, nove:9, dez:10};
  const blocos = []; let cur = null;
  for (const l0 of txt.split(/\r?\n/)) { const l = l0.trim(); if (!l) continue;
    const m = l.match(/^(\d+)\s*[.)\-:]\s*(.+)$/); if (m && !/%/.test(l)) { cur = {nome:m[2], linhas:[], desc:[]}; blocos.push(cur); } else if (cur) { const bala = /^[*•\-]\s*/.test(l); cur.linhas.push(l.replace(/^[*•\-]\s*/, '')); if (!bala && !/^\(.*\)$/.test(l)) cur.desc.push(l); } }
  if (!blocos.length) return null;
  const pct = (t, re) => { const m = t.match(re); return m ? +m[1].replace(',', '.') : undefined; };
  const qtd = (t, re) => { const m = t.match(re); if (!m) return undefined; return /^\d+$/.test(m[1]) ? +m[1] : NUM[m[1].toLowerCase()]; };
  const nomes = {}, kit = {}, ataques = [], resumo = [];
  for (const b of blocos) {
    const nome = b.nome.split(/\s+[—–-]\s+/)[0].trim().slice(0, 40), t = b.linhas.join('\n'), tl = t.toLowerCase();
    const tempo = re => { const m = tl.match(re); return m ? +m[1].replace(',', '.') : undefined; };
    if (/\bbuff\b|fortalec|transforma/.test(tl) && !/dano:\s*\d/.test(tl)) {
      kit.r = {atk:pct(tl, /atq[^\n%]*?(\d+(?:[.,]\d+)?)\s*%/), crit:pct(tl, /cr[ií]tic[^\n%]*?(\d+(?:[.,]\d+)?)\s*%/), vel:pct(tl, /velocidade[^\n%]*?(\d+(?:[.,]\d+)?)\s*%/) ?? 0, dura:tempo(/dura[çc][ãa]o[^\d\n]*(\d+(?:[.,]\d+)?)/), recarga:tempo(/recarga[^\d\n]*(\d+(?:[.,]\d+)?)/), prox:pct(tl, /pr[óo]xim[oa][^\n%]*?(\d+(?:[.,]\d+)?)\s*%/)};
      for (const c in kit.r) if (kit.r[c] === undefined) delete kit.r[c]; if (b.desc.length) kit.r.desc = b.desc.join(' ').slice(0, 300);
      nomes.buff = nome; resumo.push(`R: ${nome}`); continue; }
    const h = {}, dano = pct(tl, /dano[^\n%]*?(\d+(?:[.,]\d+)?)\s*%/); if (dano) h.dano = dano;
    h.tipo = /proj[ée]til|proj[ée]teis|atravessa|longo alcance|linha|alinhad/.test(tl) ? 'linha' : /aoe|[áa]rea|todos os inimigos|inimigos pr[óo]ximos|atinge at[ée]/.test(tl) ? 'area' : 'alvo';
    const alv = qtd(tl, /at[ée]\s+(\d+|\p{L}+)\s+inimigos/u); if (alv) h.alvos = alv;
    const pj = qtd(tl, /(\d+|\p{L}+)\s+(?:proj[ée]teis|cortes|golpes|socos|tiros|disparos)/u); if (pj && pj > 1 && h.tipo === 'linha') h.proj = pj;
    if (/sangr/.test(tl)) h.efeito = 'sangra'; else if (/defesa/.test(tl)) h.efeito = 'quebra';
    if (/longo alcance|[àa] dist[âa]ncia|de longe|proj[ée]t/.test(tl)) h.alcance = 'longe';
    if (h.efeito) h.chance = pct(tl, /chance[^\n%]*?(\d+(?:[.,]\d+)?)\s*%/) ?? 30;
    const rc = tempo(/recarga[^\d\n]*(\d+(?:[.,]\d+)?)/); if (rc) h.recarga = rc; if (b.desc.length) h.desc = b.desc.join(' ').slice(0, 300);
    ataques.push([nome, h]);
  }
  ataques.slice(0, 3).forEach(([nome, h], i) => { kit['qef'[i]] = h; nomes['hab' + (i + 1)] = nome; resumo.push(`${'QEF'[i]}: ${nome}`); });
  return {nomes, kit, resumo:'Ficha lida e salva. ' + resumo.join(' · ')};
}
// ---------------- personagem salvo (pacote) ----------------
const CAMPOS_PERSO = ['nome', 'titulo', 'hab1', 'hab2', 'hab3', 'buff', 'versao', 'classe', 'tripulacao', 'recompensa', 'tracos', 'armas', 'nArmas'], TIPOS_FOLHA = ['', 'esp', 'esp2', 'esp3', 'forma', 'retrato', 'rosto', 'fruta'];
// Aplica nomes: os originais de dados.js, depois os do pacote do repositório, depois os salvos neste navegador.
function aplicarPerso(id) {
  const p = PID[id]; if (!p._orig) { p._orig = {fruto:p.fruto, estilo:p.estilo, kit:p.kit, luta:p.luta}; CAMPOS_PERSO.forEach(k => p._orig[k] = p[k] || ''); }
  const loc = Salvar.persoCarregar(id) || {}, pac = p._pacote || {}, so = o => { const r = {}; CAMPOS_PERSO.forEach(k => { if (o[k]) r[k] = o[k]; }); return r; };
  Object.assign(p, p._orig, so(pac), so(loc)); p.kit = loc.kit || pac.kit || p._orig.kit; p.luta = loc.luta || pac.luta || p._orig.luta || '';
  // fruta criada pelo jogador: vira um fruto e um poder próprios deste personagem
  const fr = loc.fruto || pac.fruto, k = 'meu_' + id;
  if (fr) { PODERES[k] = {nome:fr.poder || fr.nome || 'Poder', anim:fr.anim || 'projetil', cor:fr.cor || '#ffd166', cor2:fr.cor2 || '#ffffff', area:!!fr.area, efeito:''};
    FRUTOS[k] = {nome:fr.nome || 'Fruto', poder:k, forma:fr.forma || '', desc:fr.desc || ''}; p.fruto = k; }
  if (Motor.S && Ilha.trip && Ilha.trip.length) Ilha.atualizarTripulacao(Motor.S);
  ['btHab', 'btHab2', 'btHab3', 'btHab4'].forEach(b => { const e = $(b); if (e) e.dataset.id = ''; }); sigTime = '';
}
function pacoteDe(id) {
  const p = PID[id], o = {tipo:'velas-do-abismo-personagem', v:1, base:id, luta:(Motor.S && Motor.S.luta || {})[id] || p.luta || '', folhas:{}};
  CAMPOS_PERSO.forEach(k => { if (p[k]) o[k] = p[k]; }); const fr = (Salvar.persoCarregar(id) || {}).fruto || (p._pacote || {}).fruto; if (fr) o.fruto = fr; if (p.kit) o.kit = p.kit;
  for (const t of TIPOS_FOLHA) { const url = Salvar.folhaCarregar(id, t) || (Folhas.extra[id + ':' + t] || {}).url; if (url) o.folhas[t || 'mapa'] = {url, fmt:Salvar.folhaCarregar(id, t) ? Salvar.folhaFmt(id, t) : (Folhas.extra[id + ':' + t] || {}).fmt || ''}; }
  return o;
}
function exportarPerso(id) {
  const txt = JSON.stringify(pacoteDe(id)), nome = id + '.json';
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], {type:'application/json'})); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } catch (e) {}
  const t = $('persoTxt'); if (t) { t.value = txt; t.hidden = false; }
  navigator.clipboard?.writeText(txt).then(() => aviso(`Arquivo ${nome} gerado e texto copiado. Se o download não abrir, cole o texto num arquivo ${nome}.`), () => aviso(`Arquivo ${nome} gerado. Se o download não abrir, copie o texto do quadro.`));
}
function importarPerso(id, o, local = true) {
  if (!o || o.tipo !== 'velas-do-abismo-personagem') throw 0;
  const nomes = {}; CAMPOS_PERSO.forEach(k => { if (o[k]) nomes[k] = o[k]; }); if (o.fruto) nomes.fruto = o.fruto; if (o.kit) nomes.kit = o.kit; if (o.luta) nomes.luta = o.luta;
  if (local) { Salvar.persoGravar(id, nomes);
    for (const t of TIPOS_FOLHA) { const f = o.folhas && o.folhas[t || 'mapa']; Salvar.folhaGravar(id, f ? f.url : null, t); Salvar.folhaFmt(id, t, f ? f.fmt : ''); Folhas.esquecer(id, t); }
    if (o.luta && Motor.S) Acoes.luta(id, o.luta); }
  else { PID[id]._pacote = nomes; if (o.luta && !PID[id].luta) PID[id].luta = o.luta;
    for (const t of TIPOS_FOLHA) { const f = o.folhas && o.folhas[t || 'mapa']; if (f) { Folhas.extra[id + ':' + t] = f; Folhas.esquecer(id, t); } } }
  aplicarPerso(id); aoMudarFolha(id);
}
$('persoArq').addEventListener('change', async ev => { const f = ev.target.files[0], id = fichaId; ev.target.value = ''; if (!f) return;
  try { importarPerso(id, JSON.parse(await f.text())); salvar(); aviso(`${PID[id].nome} importado.`); desenharTripulacao(); } catch (e) { aviso('Esse arquivo não é um personagem exportado, ou não coube no navegador.', true); } });
// pacotes do repositório (campo "pacote" em dados.js)
TODOS.forEach(p => { aplicarPerso(p.id); if (p.pacote) fetch(p.pacote).then(r => r.json()).then(o => importarPerso(p.id, o, false)).catch(() => {}); });
function usarFolha(im, id, tipo, fmtEsc) {
  if (tipo === 'retrato' || tipo === 'fruta') { const url = Folhas.retratoDe(im); if (!url || !Salvar.folhaGravar(id, url, tipo)) { aviso('Não consegui usar essa imagem.', true); return; } Folhas.esquecer(id, tipo); aoMudarFolha(id); aviso(tipo === 'fruta' ? 'Imagem da fruta salva.' : 'Retrato salvo.'); return; }
  if (!tipo) { const r = Folhas.rostoDe(im, fmtEsc || (im.naturalHeight / im.naturalWidth > 1.25 ? '4x6' : '4x4')); if (r) { Salvar.folhaGravar(id, r, 'rosto'); Folhas.esquecer(id, 'rosto'); } }
  { const c = Folhas.processar(im, tipo, fmtEsc); let url = c.toDataURL('image/png'); if (url.length > 2e6) url = c.toDataURL('image/webp', .9);
    if (!Salvar.folhaGravar(id, url, tipo)) { aviso('Não coube no navegador. Tente uma imagem menor.', true); return; }
    Salvar.folhaFmt(id, tipo, c.fmt); Folhas.esquecer(id, tipo); Folhas.cache[id + ':' + tipo] = c; aoMudarFolha(id); aviso(tipo === 'forma' ? `Forma de ${PID[id].nome} pronta!` : tipo ? `${tipo === 'esp3' ? 'Terceira habilidade' : tipo === 'esp2' ? 'Segunda habilidade' : 'Habilidade'} de ${PID[id].nome} animada!` : `Folha de ${PID[id].nome} pronta!`); } }
$('arqSave').addEventListener('change', async ev => { const f = ev.target.files[0]; if (f) carregarSaveTexto(await f.text()); ev.target.value = ''; });
window.claude?.hot?.snapshot?.(() => Motor.S);

// ---------------- laço principal ----------------
let ultimo = performance.now(), acum = 0, acum2 = 0;
function quadro(agora) {
  const dt = Math.min(.1, (agora - ultimo) / 1000); ultimo = agora;
  if (Motor.S) {
    passo(dt); processarEventos();
    if (naIlha()) { if (Motor.S.auto) Motor.sess.autoSeg = (Motor.sess.autoSeg || 0) + dt; quadroIlha(dt); botaoHab(); acum += dt; if (acum > .3) { acum = 0; desenharTime(); desenharMini($('mm')); desenharHud(); if (++acum2 % 3 === 0) atualizarZonas(); } }
  }
  requestAnimationFrame(quadro);
}
// quando a aba fica escondida o requestAnimationFrame para; este relógio mantém a luta andando
setInterval(() => { if (document.hidden && Motor.S) { for (let i = 0; i < 10; i++) passo(.1); processarEventos(); } }, 1000);
setInterval(() => { if (Motor.S && visivel('auto') && !(document.activeElement && document.activeElement.matches('input'))) desenharAuto(); if (Motor.S && visivel('mapa') && !document.activeElement?.closest?.('#t-mapa button')) { const w = $('mapaVisao'); if (w.firstChild) w.replaceChildren(Object.assign(visaoIlha(mapaIlha, Motor.S), {className:'visao'})); } }, 2000);
setInterval(() => { if (Motor.S) { atualizarTaxa(); salvar(); if (visivel('mar') && Motor.S.viagem) desenharCarta(); if (visivel('estaleiro') || visivel('taverna')) hud(); } }, 5000);
setInterval(atualizarMochila, 1500);
addEventListener('beforeunload', salvar);

// ---------------- início ----------------
(function iniciar() {
  const d = migrar(Salvar.carregar());
  if (d) {
    Motor.S = d;
    const off = offline(d);
    if (off) { const h = Math.floor(off.seg / 3600), m = Math.floor(off.seg % 3600 / 60); diario(`Enquanto você esteve fora (${h ? h + ' h ' : ''}${m} min) a tripulação juntou ${fmt(off.dob)} dobrões${off.xp ? ', ' + fmt(off.xp) + ' de XP' : ''}${Object.keys(off.mats).length ? ' e ' + Object.entries(off.mats).map(([k, q]) => q + ' de ' + MATERIAIS[k].nome.toLowerCase()).join(', ') : ''}.`, 'bom'); }
  }
  rota(); requestAnimationFrame(quadro);
  // imagens dos personagens vêm do IndexedDB: quando chegam, redesenha
  Salvar.abrirFolhas().then(() => { for (const o of [Folhas.cache, Folhas.retratos, Folhas.icones]) for (const k in o) delete o[k]; for (const k in imgs) if (k.startsWith('p:')) delete imgs[k]; sigTime = ''; ['btHab', 'btHab2', 'btHab3', 'btHab4'].forEach(b => { const e = $(b); if (e) { e.dataset.id = ''; e.dataset.ic = ''; } }); rota(); });
})();
