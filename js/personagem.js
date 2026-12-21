// =====================================================================
// VELAS DO ABISMO — TELA DO PERSONAGEM
// Aberta ao tocar num personagem recrutado na Tripulação. Tudo vem dos dados do
// personagem (dados.js + o que o jogador salvou: nomes, kit, folhas, itens), então
// um personagem novo aparece aqui sem mexer neste arquivo.
// Áreas: palco animado, identidade, atributos, habilidades, equipamentos e evolução.
// A antiga ficha (nomes, kit, fruta, folhas) fica em "Editar personagem", no fim.
// =====================================================================
let palcoAnim = 'parado', oficinaAberta = false, ptModal = null;
const palcoT = {id:null, dir:1, anda:0, movT:0, atkT:0, espT:0, esp2T:0, esp3T:0, buff:0, formaT:0, ori:'lado'};
const modalT = {id:null, dir:1, anda:0, movT:0, atkT:0, espT:0, esp2T:0, esp3T:0, buff:0, formaT:0, ori:'lado', prox:0};

// Cada habilidade: n do motor (kitHab), chave do kit, tecla, campo do nome, folha e marcador de tempo.
const HABS_P = [
  {n:1, h:'q', tecla:'Q', campo:'hab1', folha:'esp',  tm:'espT',  pad:'Habilidade Q'},
  {n:2, h:'e', tecla:'E', campo:'hab2', folha:'esp2', tm:'esp2T', pad:'Habilidade E'},
  {n:4, h:'f', tecla:'F', campo:'hab3', folha:'esp3', tm:'esp3T', pad:'Habilidade F'},
  {n:3, h:'r', tecla:'R', campo:'buff', folha:'forma', tm:'formaT', pad:'Forma'}];
const TIPO_HAB = {alvo:{nome:'Ataque individual', cor:'#ffb35a'}, area:{nome:'Ataque em área', cor:'#ff6b8a'}, linha:{nome:'Ataque em linha', cor:'#5ac8ff'}, buff:{nome:'Fortalecimento', cor:'#6dffb0'}};

// ---------------- ícones (SVG próprios) ----------------
const svgI = (corpo, cor = 'currentColor', vb = 24) => `<svg viewBox="0 0 ${vb} ${vb}" aria-hidden="true" fill="none" stroke="${cor}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${corpo}</svg>`;
const ICP = {
  hp: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  atk: '<path d="M4 20l9-9M14 4l6 6-8 8-6-6z"/><path d="M4 16l4 4"/>',
  def: '<path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z"/>',
  vel: '<path d="M3 12h7M5 8h6M5 16h6"/><path d="M13 5l7 7-7 7"/>',
  crit: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  critDano: '<path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 21 12 17.3 6.5 21 8 13.4 3 9l6.4-.6z"/>',
  alc: '<path d="M4 12h16M16 8l4 4-4 4M8 8l-4 4 4 4"/>',
  alvo: '<path d="M5 19L17 7M14 4h6v6"/><circle cx="8" cy="16" r="1.5"/>',
  area: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  linha: '<path d="M3 7h12M3 12h16M3 17h12M15 4l4 3-4 3M17 9l4 3-4 3M15 14l4 3-4 3"/>',
  buff: '<path d="M6 13l6-6 6 6M6 19l6-6 6 6"/>',
  espada: '<path d="M14.5 3.5L20 3l-.5 5.5L9 19l-4-4z"/><path d="M4 20l3-3M6 13l5 5"/>',
  luva: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v4M10 9V5a1.5 1.5 0 0 1 3 0v4M13 9V6a1.5 1.5 0 0 1 3 0v6M7 11a1.5 1.5 0 0 0-3 0v2c0 4 3 7 7 7h1c3 0 5-2.5 5-6"/>',
  pistola: '<path d="M3 8h15l2 2v2h-9l-1 2H7l-1 5H3l2-7z"/><path d="M18 8V6"/>',
  lanca: '<path d="M4 20L18 6M14 3l7 0 0 7"/><path d="M15 9l-3-3"/>',
  armadura: '<path d="M8 3l4 2 4-2 4 3-2 5v9H6v-9L4 6z"/><path d="M12 5v15"/>',
  acessorio: '<circle cx="12" cy="14" r="6"/><path d="M12 8V3M9 3h6"/>',
  chapeu: '<path d="M3 16c3 2 15 2 18 0"/><path d="M6 15c0-5 2.5-8 6-8s6 3 6 8"/><path d="M6.5 12.5c3 1 8 1 11 0"/>',
  camisa: '<path d="M8 3l4 3 4-3 5 4-3 3-2-1v12H8V9l-2 1-3-3z"/>',
  calca: '<path d="M7 3h10l1 18h-4l-2-11-2 11H6z"/><path d="M7 6h10"/>',
  sapato: '<path d="M4 8v8h16c0-3-3-4-6-4l-3-4z"/><path d="M4 16v2h16v-2"/>',
  escudo: '<path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z"/><path d="M12 7v10M8 11h8"/>',
  bastao: '<path d="M5 19L19 5"/><circle cx="5" cy="19" r="1.5"/><circle cx="19" cy="5" r="1.5"/>',
  bussola: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  ancora: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 11h8M5 15c0 3 3 6 7 6s7-3 7-6"/>',
  fruta: '<path d="M12 7c-4 0-7 3-7 7s3 7 7 7 7-3 7-7-3-7-7-7z"/><path d="M12 7c0-2 1-4 3-4M9 10c1-.8 2-1 3-1"/>',
  estilo: '<path d="M5 19L19 5M5 5l14 14"/>',
  navio: '<path d="M3 16h18l-3 4H6z"/><path d="M12 3v13M12 4l6 9h-6M12 6l-5 7h5"/>',
  moeda: '<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
  cadeado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  ok: '<path d="M5 12l5 5 9-10"/>'
};
const icoItem = it => { const B = ITENS[it.b] || {}; return svgI(ICP[B.cat === 'arma' ? B.tipo : B.cat] || ICP.acessorio, RAR[it.r].cor); };
const NOME_ST = {hp:'Vida', atk:'Ataque', def:'Defesa', crit:'Crítico', critDano:'Dano crítico', vel:'Velocidade'};
const fmtSt = (k, v) => (v > 0 ? '+' : '') + (['crit', 'critDano', 'vel'].includes(k) ? String(v).replace('.', ',') + '%' : fmt(v));
const txtStats = st => Object.entries(st).map(([k, v]) => `${NOME_ST[k]} ${fmtSt(k, v)}`).join(' · ');
const valorItem = it => { const s = statsItem(it); return (s.atk || 0) * 3 + (s.def || 0) * 2 + (s.hp || 0) * .3 + (s.crit || 0) * 2 + (s.critDano || 0) * .6 + (s.vel || 0) * 2.5; };

// ---------------- tela ----------------
function desenharPersonagem() {
  const S = Motor.S, p = PID[fichaId], d = S.pers[fichaId], el = $('pTela'); if (!p || !d) return;
  const lista = PERSONAGENS.filter(q => S.pers[q.id]).sort((a, b) => tierDe(b.id) - tierDe(a.id) || S.pers[b.id].lv - S.pers[a.id].lv), i = lista.findIndex(q => q.id === p.id);
  const a = atributos(S, p.id), b0 = atributos(S, p.id, true), T = d.tier, R = RAR[T], P = poderDe(p), pc = poderCombate(a);
  const at = S.time.includes(p.id), cap = p.id === S.capitao;
  const tracos = String(p.tracos || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => { const [k, ...r] = l.split(':'); return r.length ? `<span class="pt-traco"><i>${esc(k.trim())}</i> ${esc(r.join(':').trim())}</span>` : `<span class="pt-traco">${esc(l)}</span>`; }).join('');
  el.style.setProperty('--rc', R.cor); el.style.setProperty('--brilho', R.brilho ?? .3); el.className = 'pt tier-' + T;
  el.innerHTML = `<div class="pt-nav">
      <button class="pt-voltar" data-pa="colecao">${svgI('<path d="M15 5l-7 7 7 7"/>')} Coleção</button>
      <div class="pt-setas"><button data-pa="ant" aria-label="Personagem anterior" ${lista.length < 2 ? 'disabled' : ''}>${svgI('<path d="M15 5l-7 7 7 7"/>')}</button><span>${i + 1} / ${lista.length}</span><button data-pa="prox" aria-label="Próximo personagem" ${lista.length < 2 ? 'disabled' : ''}>${svgI('<path d="M9 5l7 7-7 7"/>')}</button></div></div>
    <div class="pt-grid">
      <section class="pt-heroi" aria-label="Personagem">
        <div class="pt-doll">${colunaEquip(S, p, ['chapeu', 'camisa', 'calca', 'sapato'])}
          <div class="pt-palco">${rosaDosVentos()}<canvas id="palcoCv" aria-label="Animação de ${esc(p.nome)}"></canvas>
            <div class="pt-poder"><small>Poder de combate</small><b>${pc.toLocaleString('pt-BR')}</b></div></div>
          ${colunaEquip(S, p, ['arma1', 'arma2', 'arma3', 'escudo'])}</div>
        <p class="ds pt-equipinfo">${svgI(ICP.espada)} Usa ${armasDe(S, p.id).n ? armasDe(S, p.id).n + ' × ' + esc(TIPOS_ARMA[armasDe(S, p.id).tipo]) : 'nenhuma arma'} · ${(S.itens || []).filter(it => !donoItem(S, it.u)).length} itens sem dono na bolsa · toque num espaço para equipar</p>
        ${Folhas.de(p.id) ? `<div class="pt-anims" role="group" aria-label="Prévia das animações">${[['parado', 'Parado'], ['andar', 'Andar'], ['golpe', 'Golpe'], ...HABS_P.filter(h => Folhas.temHab(p.id, h.folha)).map(h => [h.folha, h.tecla + ' · ' + (p[h.campo] || h.pad)])].map(([k, t]) => `<button data-pa="anim" data-v="${k}" aria-pressed="${palcoAnim === k}">${esc(t)}</button>`).join('')}</div>` : `<p class="ds pt-semfolha">Sem folha de sprites ainda: envie em <b>Editar personagem</b> para ver ${esc(p.nome)} animado aqui.</p>`}
      </section>
      <section class="pt-id">
        <div class="pt-chips">${p.versao ? `<span class="pt-chip">${esc(p.versao)}</span>` : ''}<span class="pt-chip tier">${esc(R.nome)}</span>${cap ? '<span class="pt-chip ouro">Capitão</span>' : ''}${at ? '<span class="pt-chip">Na equipe</span>' : ''}</div>
        <h1 class="pt-nome">${esc(p.nome)}</h1>
        ${p.titulo ? `<p class="pt-titulo">${esc(p.titulo)}</p>` : ''}
        <div class="pt-estrelas" aria-label="${d.est} de 5 estrelas">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= d.est ? 'on' : ''}">★</i>`).join('')}</div>
        <dl class="pt-dados">
          <div><dt>Classe</dt><dd>${esc(p.classe || PAPEIS[p.papel].nome)}</dd></div>
          <div><dt>Função</dt><dd>${esc(PAPEIS[p.papel].nome)} · ${lutaDe(S, p) === 'perto' ? 'corpo a corpo' : 'à distância'}</dd></div>
          ${p.tripulacao ? `<div><dt>${svgI(ICP.navio)} Tripulação</dt><dd>${esc(p.tripulacao)}</dd></div>` : ''}
          ${p.recompensa ? `<div><dt>${svgI(ICP.moeda)} Recompensa</dt><dd class="ouro">${esc(p.recompensa)}</dd></div>` : ''}
        </dl>
        <div class="pt-nivel"><span>Nível <b>${d.lv}</b></span><span class="pt-barra xp" title="Experiência"><i style="width:${Math.min(100, (d.xp || 0) / xpNivel(d.lv) * 100)}%"></i></span><small>${fmt(d.xp || 0)} / ${fmt(xpNivel(d.lv))} XP</small></div>
        <div class="pt-poderbox" style="--pc:${P.cor}">${imgFruta(p, 34)}<div><small>${p.fruto ? svgI(ICP.fruta) + ' ' + esc(JOGO.frutoNome) + (FRUTOS[p.fruto].forma ? ' · ' + esc(FRUTOS[p.fruto].forma) : '') : svgI(ICP.estilo) + ' Estilo de luta'}</small><b>${esc(nomeDoPoder(p))}</b><p>${esc(p.fruto ? FRUTOS[p.fruto].desc : ESTILOS[p.estilo].desc)}</p></div></div>
        ${tracos ? `<div class="pt-tracos">${tracos}</div>` : ''}
      </section>
      <section class="pt-painel pt-atr"><h2>Atributos</h2>${painelAtributos(a, b0)}</section>
      <section class="pt-painel pt-habs"><h2>Habilidades</h2><div class="pt-habgrade">${HABS_P.map(h => cartaHab(p, h)).join('')}</div></section>
      <section class="pt-painel pt-evo"><h2>Evolução</h2>${painelEvolucao(S, p, d)}</section>
    </div>
    <details class="pt-oficina" ${oficinaAberta ? 'open' : ''}><summary>Editar personagem <small>nomes, identidade, kit, fruta, folhas de sprites, exportar</small></summary><div class="card ficha" id="ficha"></div></details>
    <div class="pt-modal" id="ptModal" hidden></div>`;
  if (palcoT.id !== p.id) { Object.assign(palcoT, {id:p.id, anda:0, movT:0, atkT:0, espT:0, esp2T:0, esp3T:0, buff:0, formaT:0}); palcoAnim = 'parado'; }
  el.querySelector('.pt-oficina').addEventListener('toggle', e => { oficinaAberta = e.target.open; });
  iniciarPalco();
  if (ptModal) abrirModal(ptModal.tipo, ptModal.v, true);
}
const rosaDosVentos = () => `<svg class="pt-rosa" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="100" cy="100" r="92" stroke-width=".8"/><circle cx="100" cy="100" r="70" stroke-width=".5" stroke-dasharray="2 4"/><circle cx="100" cy="100" r="30" stroke-width=".6"/>
  ${Array.from({length:32}, (_, k) => { const a = k / 32 * Math.PI * 2, r1 = k % 4 ? 86 : 78; return `<line x1="${100 + Math.cos(a) * r1}" y1="${100 + Math.sin(a) * r1}" x2="${100 + Math.cos(a) * 92}" y2="${100 + Math.sin(a) * 92}" stroke-width=".6"/>`; }).join('')}</g>
  <g fill="currentColor" opacity=".55"><path d="M100 14 L108 100 L100 92 L92 100Z"/><path d="M100 186 L108 100 L100 108 L92 100Z" opacity=".5"/><path d="M14 100 L100 92 L92 100 L100 108Z" opacity=".5"/><path d="M186 100 L100 92 L108 100 L100 108Z" opacity=".5"/></g></svg>`;

function painelAtributos(a, b) {
  const linhas = [
    ['hp', 'Vida', a.hp, b.hp, fmt(a.hp)], ['atk', 'Ataque', a.atk, b.atk, fmt(a.atk)], ['def', 'Defesa', a.def, b.def, fmt(a.def)],
    ['vel', 'Golpe a cada', 1 / a.vel, 1 / b.vel, String(a.vel).replace('.', ',') + ' s', a.velB ? fmtSt('vel', a.velB) + ' velocidade' : ''],
    ['crit', 'Chance de crítico', a.crit, b.crit, String(+a.crit.toFixed(1)).replace('.', ',') + '%'], ['critDano', 'Dano crítico', a.critDano, b.critDano, String(+a.critDano.toFixed(1)).replace('.', ',') + '%']];
  return `<div class="pt-atrs">${linhas.map(([k, t, v, v0, txt, extra]) => { const eq = v - v0, pb = v > 0 ? Math.max(0, Math.min(100, v0 / v * 100)) : 100;
    return `<div class="pt-at"><span class="pt-atico">${svgI(ICP[k])}</span><div><div class="pt-atl"><span>${t}</span><b>${txt}</b>${eq > 0.001 ? `<em title="Vindo dos equipamentos">${extra || (k === 'vel' ? '' : fmtSt(k, k === 'crit' || k === 'critDano' ? +(v - v0).toFixed(1) : Math.round(v - v0)))}</em>` : ''}</div>
      <span class="pt-atbar"><i style="width:${pb}%"></i><u style="width:${100 - pb}%"></u></span></div></div>`; }).join('')}
    <div class="pt-at"><span class="pt-atico">${svgI(ICP.alc)}</span><div><div class="pt-atl"><span>Alcance</span><b>${a.alc < 2 ? 'Corpo a corpo' : 'À distância'}</b></div></div></div></div>
    <p class="ds pt-leg"><i class="base"></i> base (tier, estrelas, nível e barco) <i class="eq"></i> equipamentos</p>`;
}

function cartaHab(p, h) {
  const k = kitHab(p.id, h.n), tipo = h.n === 3 ? 'buff' : k.tipo, Ti = TIPO_HAB[tipo], ic = Folhas.icone(p.id, h.folha), nome = p[h.campo] || h.pad;
  const nums = h.n === 3 ? [k.atk && `ATQ +${k.atk}%`, k.crit && `Crítico +${k.crit}%`, k.vel && `Velocidade +${k.vel}%`, k.prox && `Próximo golpe +${k.prox}%`, `${k.dura} s`].filter(Boolean)
    : [`${k.dano}% do ATQ`, k.alvos ? `até ${k.alvos} alvos` : tipo === 'alvo' ? '1 alvo' : 'todos no alcance', k.proj > 1 ? `${k.proj}× por alvo` : '', k.efeito && EFEITOS_HAB[k.efeito] ? `${EFEITOS_HAB[k.efeito].nome.split(' ')[0]} ${k.chance}%` : '', k.alcance === 'longe' ? 'à distância' : k.alcance === 'perto' ? 'de perto' : ''].filter(Boolean);
  return `<button class="pt-hab" data-pa="hab" data-v="${h.n}" style="--hc:${Ti.cor}">
    <span class="pt-habico">${ic ? `<img src="${ic}" alt="">` : svgI(ICP[tipo], Ti.cor)}<i>${h.tecla}</i></span>
    <span class="pt-habtx"><small>${Ti.nome}</small><b>${esc(nome)}</b><span class="pt-habnums">${nums.map(x => `<em>${esc(x)}</em>`).join('')}</span><span class="pt-habrc">${svgI('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>')} ${k.recarga} s</span></span></button>`;
}

// Coluna de espaços ao lado do palco (boneco de equipamentos). Só mostra os espaços que o personagem tem.
function colunaEquip(S, p, ks) {
  const eq = (S.equip || {})[p.id] || {}, A = armasDe(S, p.id), tem = slotsDe(S, p.id).map(s => s.k);
  return `<div class="pt-col">${ks.filter(k => tem.includes(k)).map(k => { const s = SLOTS_EQUIP.find(x => x.k === k), it = eq[k] && itemDe(S, eq[k]), B = it && ITENS[it.b];
    return `<button class="pt-eq${it ? ' cheio' : ''}" data-pa="slot" data-v="${k}" style="--ic:${it ? RAR[it.r].cor : '#3a5670'}" title="${esc(s.nome)}${it ? ': ' + esc(B.nome) + ' · ' + esc(txtStats(statsItem(it))) : ' (vazio)'}">
      <span class="pt-slotico">${it ? icoItem(it) : svgI(ICP[s.cat === 'arma' ? A.tipo : s.cat], '#4b6a85')}${it ? `<i>${it.lv}</i>` : ''}</span><small>${esc(it ? B.nome : s.nome)}</small></button>`; }).join('')}</div>`;
}

function painelEvolucao(S, p, d) {
  const a0 = atributos(S, p.id, true); d.lv++; const a1 = atributos(S, p.id, true); d.lv--;
  const e = proximaEvolucao(p.id), f = d.frag || 0;
  const passos = []; for (let t = 0; t < RAR.length; t++) for (let s = 1; s <= 5; s++) passos.push([t, s]);
  const atual = passos.findIndex(([t, s]) => t === d.tier && s === d.est);
  return `<div class="pt-evo-bloco"><h3>Nível ${d.lv} <span>→ ${d.lv + 1}</span></h3>
      <div class="pt-frag"><span>XP <b>${fmt(d.xp || 0)}</b> / ${fmt(xpNivel(d.lv))}</span><span class="pt-barra xp"><i style="width:${Math.min(100, (d.xp || 0) / xpNivel(d.lv) * 100)}%"></i></span></div>
      <p class="pt-ganho">No próximo nível: Vida +${fmt(a1.hp - a0.hp)} · Ataque +${fmt(a1.atk - a0.atk)} · Defesa +${fmt(a1.def - a0.def)}</p>
      <p class="ds">XP vem de derrotar inimigos: quem derrota ganha tudo, e o resto da equipe (em campo ou na reserva) ganha ${Math.round(XP_CFG.equipe * 100)}%.</p></div>
    <div class="pt-evo-bloco"><h3>Estrelas e tier</h3>
      <div class="pt-trilha" aria-label="Trilha de evolução">${RAR.map((r, t) => `<div class="pt-tr${t < d.tier ? ' feito' : t === d.tier ? ' atual' : ' bloq'}" style="--tc:${r.cor}"><span>${t > d.tier ? svgI(ICP.cadeado) : t < d.tier ? svgI(ICP.ok) : ''}${esc(r.nome)}</span><div>${[1, 2, 3, 4, 5].map(s => { const k = t * 5 + s - 1; return `<i class="${k < atual ? 'f' : k === atual ? 'a' : ''}"></i>`; }).join('')}</div></div>`).join('')}</div>
      ${e ? `<div class="pt-frag"><span>Fragmentos <b>${f}</b> / ${e.q}</span><span class="pt-barra"><i style="width:${Math.min(100, f / e.q * 100)}%;background:${RAR[e.tier].cor}"></i></span></div>
        <p class="ds">Próximo: <b style="color:${RAR[e.tier].cor}">${RAR[e.tier].nome} ${'★'.repeat(e.est)}</b>${e.tipo === 'tier' ? ', sobe de tier e volta a 1 estrela' : ''}. Vida, ataque e defesa base +${Math.round((RAR[e.tier].mult * (1 + EQ.estrelaBonus * (e.est - 1)) / (RAR[d.tier].mult * (1 + EQ.estrelaBonus * (d.est - 1))) - 1) * 100)}%.</p>
        <div class="acoes"><button class="bt${f >= e.q ? ' brilha' : ' sec'}" data-a="evoluir" ${f >= e.q ? '' : 'disabled'}>${f >= e.q ? '' : svgI(ICP.cadeado) + ' '}${e.tipo === 'tier' ? 'Subir para ' + RAR[e.tier].nome : 'Subir estrela'} · ${e.q} fragmentos</button></div>`
      : `<p class="pt-max">${svgI(ICP.ok)} ${RAR.at(-1).nome} 5★: evolução completa.</p>`}
      <p class="ds">Fragmentos vêm de recrutar de novo na Taverna, dos chefes e, às vezes, de inimigos comuns.</p></div>
    <div class="acoes"><button class="bt sec" data-a="escalar">${S.time.includes(p.id) ? 'Tirar da equipe' : 'Pôr na equipe'}</button></div>`;
}

// ---------------- janelas (habilidade e equipamento) ----------------
function abrirModal(tipo, v, recriar) {
  const S = Motor.S, p = PID[fichaId], m = $('ptModal'); if (!m) return; ptModal = {tipo, v};
  let html = '';
  if (tipo === 'hab') {
    const h = HABS_P.find(x => x.n === +v), k = kitHab(p.id, h.n), t = h.n === 3 ? 'buff' : k.tipo, Ti = TIPO_HAB[t], tem = Folhas.temHab(p.id, h.folha);
    const linha = (r, val) => val === '' || val == null ? '' : `<div><dt>${r}</dt><dd>${val}</dd></div>`;
    const st = h.n === 3 ? [linha('Ataque a mais', `+${k.atk}%`), linha('Dano crítico a mais', `+${k.crit}%`), linha('Golpes mais rápidos', `+${k.vel}%`), linha('Duração', `${k.dura} s`), linha('Recarga', `${k.recarga} s`), linha('Próximo golpe', k.prox ? `+${k.prox}% de dano` : 'normal')]
      : [linha('Dano', `${k.dano}% do ATQ`), linha('Alvos', k.alvos ? `até ${k.alvos}` : t === 'alvo' ? '1' : 'todos no alcance'), linha(t === 'linha' ? 'Projéteis por alvo' : 'Golpes por alvo', k.proj || 1), linha('Recarga', `${k.recarga} s`), linha('Distância', k.alcance === 'longe' ? 'de longe' : k.alcance === 'perto' ? 'de perto' : 'igual ao personagem'),
        linha('Efeito', k.efeito && EFEITOS_HAB[k.efeito] ? EFEITOS_HAB[k.efeito].nome : 'nenhum'), k.efeito ? linha('Chance do efeito', `${k.chance}%`) : '', t === 'linha' ? linha('Alcance da linha', `${LINHA.alc} blocos`) : '', t === 'area' ? linha('Raio', '3 blocos em volta do alvo') : ''];
    html = `<div class="pt-mcab" style="--hc:${Ti.cor}"><span class="pt-habico grande">${Folhas.icone(p.id, h.folha) ? `<img src="${Folhas.icone(p.id, h.folha)}" alt="">` : svgI(ICP[t], Ti.cor)}<i>${h.tecla}</i></span><div><small>${Ti.nome}</small><h2>${esc(p[h.campo] || h.pad)}</h2></div></div>
      ${tem ? `<canvas id="modalCv" class="pt-mcv" aria-label="Prévia da habilidade"></canvas>` : '<p class="ds pt-mvazio">Sem animação própria ainda. Envie a folha em Editar personagem.</p>'}
      ${k.desc ? `<p class="pt-mdesc">${esc(k.desc)}</p>` : '<p class="ds">Sem descrição. Escreva uma em Editar personagem → Kit de habilidades.</p>'}
      <dl class="pt-mst">${st.join('')}</dl>
      ${p.papel === 'suporte' && h.n !== 3 ? '<p class="ds">Como suporte, também cura quem está em campo ao usar a habilidade.</p>' : ''}`;
    Object.assign(modalT, {id:p.id, dir:1, buff:0, espT:0, esp2T:0, esp3T:0, formaT:0, atkT:0, movT:0, prox:0, hab:h});
  } else if (tipo === 'slot') {
    const s = SLOTS_EQUIP.find(x => x.k === v), u = ((S.equip || {})[p.id] || {})[v], at = u && itemDe(S, u), sa = at ? statsItem(at) : {};
    const ops = (S.itens || []).filter(it => it.u !== u && itemServe(S, p.id, v, it)).sort((a, b) => valorItem(b) - valorItem(a));
    const dif = it => { const sb = statsItem(it), ks = new Set([...Object.keys(sb), ...Object.keys(sa)]); return [...ks].map(k => { const dv = +((sb[k] || 0) - (sa[k] || 0)).toFixed(1); return dv ? `<em class="${dv > 0 ? 'mais' : 'menos'}">${NOME_ST[k]} ${fmtSt(k, dv)}</em>` : ''; }).join(''); };
    html = `<div class="pt-mcab"><span class="pt-slotico grande">${at ? icoItem(at) : svgI(ICP[s.cat === 'arma' ? armasDe(S, p.id).tipo : s.cat], '#4b6a85')}</span><div><small>${esc(s.nome)}</small><h2>${at ? esc(ITENS[at.b].nome) : 'Vazio'}</h2></div></div>
      ${at ? `<div class="pt-item atual" style="--ic:${RAR[at.r].cor}"><div><b>${esc(RAR[at.r].nome)} · nível ${at.lv}</b><span>${esc(txtStats(sa))}</span></div>
        <div class="acoes"><button class="bt" data-pa="melhorar" data-v="${at.u}" ${at.lv >= EQUIP_CFG.nivelMax || S.dob < custoItem(at) ? 'disabled' : ''}>${at.lv >= EQUIP_CFG.nivelMax ? 'Nível máximo' : `Melhorar · ${fmt(custoItem(at))} dobrões`}</button><button class="bt sec" data-pa="tirar" data-v="${v}">Remover</button></div></div>` : ''}
      <h3>${ops.length ? 'Itens que servem aqui' : at ? 'Nenhum outro item que sirva aqui' : 'Nenhum item que sirva aqui'}</h3>
      ${ops.length ? `<div class="pt-itens">${ops.map(it => { const dn = donoItem(S, it.u);
        return `<div class="pt-item" style="--ic:${RAR[it.r].cor}"><span class="pt-slotico">${icoItem(it)}</span><div><b>${esc(ITENS[it.b].nome)}</b><small>${esc(RAR[it.r].nome)} · nv ${it.lv}${dn ? ' · com ' + esc(PID[dn.id].nome) : ''}</small><span>${esc(txtStats(statsItem(it)))}</span>${at ? `<span class="pt-dif">${dif(it) || '<em>igual</em>'}</span>` : ''}</div>
          <button class="bt pq" data-pa="equipar" data-v="${it.u}">Equipar</button></div>`; }).join('')}</div>`
        : `<p class="ds">${s.cat === 'arma' ? `Este personagem usa ${esc(TIPOS_ARMA[armasDe(S, p.id).tipo])}.` : ''} Itens caem dos chefes e, às vezes, de inimigos comuns.</p>`}`;
  }
  m.innerHTML = `<div class="pt-mfundo" data-pa="fechar"></div><div class="pt-mjan" role="dialog" aria-modal="true"><button class="pt-mfechar" data-pa="fechar" aria-label="Fechar">${svgI('<path d="M6 6l12 12M18 6L6 18"/>')}</button>${html}</div>`;
  m.hidden = false; if (!recriar) m.querySelector('.pt-mjan').focus?.();
}
function fecharModal() { ptModal = null; const m = $('ptModal'); if (m) { m.hidden = true; m.innerHTML = ''; } }

// ---------------- palco: o personagem animado ----------------
let palcoRAF = 0, palcoUlt = 0;
function iniciarPalco() { cancelAnimationFrame(palcoRAF); palcoUlt = performance.now(); palcoRAF = requestAnimationFrame(passoPalco); }
function desenharBoneco(cv, t, sombra) {
  const r = cv.getBoundingClientRect(); if (!r.width) return; const dp = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * dp), h = Math.round(r.height * dp);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext('2d'); g.clearRect(0, 0, w, h);
  const p = PID[t.id], f = Folhas.de(t.id), T = tierDe(t.id), cor = RAR[T].cor, br = RAR[T].brilho ?? .3, base = h * .9;
  if (sombra) { const pul = T >= 5 ? .75 + .25 * Math.sin(performance.now() / 380) : 1, gr = g.createRadialGradient(w / 2, base, 4, w / 2, base, w * .42);
    gr.addColorStop(0, cor + Math.round((.25 + .5 * br) * pul * 255).toString(16).padStart(2, '0')); gr.addColorStop(1, cor + '00'); g.fillStyle = gr; g.beginPath(); g.ellipse(w / 2, base, w * .42, h * .09, 0, 0, 7); g.fill(); }
  if (f) { const hh = FOLHA.altura * 1.25, k = h * .82 / hh; g.save(); g.translate(w / 2, base - 8 * k); g.scale(k, k); g.imageSmoothingQuality = 'high'; Folhas.desenhar(g, f, t, 0, 0, false); g.restore(); }
  else { const im = imgAliado(t.id); if (im.complete && im.naturalWidth) { const s = Math.min(w, h) * .7; g.drawImage(im, w / 2 - s / 2, base - s - h * .04, s, s); } }
}
function passoPalco(now) {
  const cv = $('palcoCv'); if (!cv || !visivel('tripulacao') || JAN.minimizada('tripulacao')) return; const dt = Math.min(.05, (now - palcoUlt) / 1000); palcoUlt = now;
  const t = palcoT, ag = Date.now();
  if (palcoAnim === 'andar') { t.movT = ag; t.anda += dt * 4; } else t.movT = 0;
  if (t.buff > 0) { t.buff -= dt; if (t.buff <= 0) { t.buff = 0; if (palcoAnim === 'forma') marcarAnim('parado'); } }
  desenharBoneco(cv, t, true);
  const mc = $('modalCv');
  if (mc && ptModal && ptModal.tipo === 'hab') { const m = modalT, h = m.hab, per = h.n === 3 ? 4200 : 2200;
    if (ag - (m._ciclo || 0) > per) { m._ciclo = ag; if (h.n === 3) { m.buff = BUFF.transforma + 2.6; m.formaT = ag; } else m[h.tm] = ag; }
    if (m.buff > 0) m.buff -= dt; desenharBoneco(mc, m, true); }
  palcoRAF = requestAnimationFrame(passoPalco);
}
function marcarAnim(k) { palcoAnim = k; document.querySelectorAll('.pt-anims [data-pa="anim"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === k)); }
function tocarAnim(k) {
  const t = palcoT, ag = Date.now(); marcarAnim(k);
  if (k === 'golpe') t.atkT = ag;
  else if (k === 'esp' || k === 'esp2' || k === 'esp3') t[{esp:'espT', esp2:'esp2T', esp3:'esp3T'}[k]] = ag;
  else if (k === 'forma') { t.buff = BUFF.transforma + 4; t.formaT = ag; }
  if (k !== 'andar' && k !== 'parado' && k !== 'forma') setTimeout(() => { if (palcoAnim === k) marcarAnim('parado'); }, 1600);
}

// ---------------- cliques da tela ----------------
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-pa]'); if (!el) return;
  const a = el.dataset.pa, v = el.dataset.v, S = Motor.S;
  const lista = PERSONAGENS.filter(q => S.pers[q.id]).sort((x, y) => tierDe(y.id) - tierDe(x.id) || S.pers[y.id].lv - S.pers[x.id].lv);
  if (a === 'colecao') { vistaTrip = 'colecao'; fecharModal(); desenharTripulacao(); }
  if (a === 'ant' || a === 'prox') { const i = lista.findIndex(q => q.id === fichaId), n = lista.length; fichaId = lista[(i + (a === 'prox' ? 1 : -1) + n) % n].id; fecharModal(); desenharTripulacao(); }
  if (a === 'anim') tocarAnim(v);
  if (a === 'hab' || a === 'slot') abrirModal(a, v);
  if (a === 'fechar') fecharModal();
  if (a === 'equipar') { const e = Acoes.equipar(fichaId, ptModal.v, +v); if (e) aviso(e, true); else { aviso('Equipado.'); salvar(); fecharModal(); desenharTripulacao(); } }
  if (a === 'tirar') { Acoes.desequipar(fichaId, v); salvar(); fecharModal(); desenharTripulacao(); }
  if (a === 'melhorar') { const e = Acoes.melhorarItem(+v); if (e) aviso(e, true); else { salvar(); hud(); desenharTripulacao(); } }
});
document.addEventListener('keydown', e => {
  if (!visivel('tripulacao') || vistaTrip !== 'perso' || JAN.topo() !== 'tripulacao') return;
  if (e.key === 'Escape' && ptModal) { fecharModal(); e.stopImmediatePropagation(); return; }
  if (/input|textarea|select/i.test(document.activeElement?.tagName || '') || ptModal) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const b = document.querySelector(`[data-pa="${e.key === 'ArrowLeft' ? 'ant' : 'prox'}"]`); if (b && !b.disabled) b.click(); }
}, true);
