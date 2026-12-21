// =====================================================================
// VELAS DO ABISMO — MOCHILA
// Todos os itens (equipados ou não), com filtro por tipo e ordem; ao tocar num item:
// atributos, quem usa, equipar em qualquer personagem, melhorar e vender.
// Embaixo: materiais do barco e fragmentos de cada personagem.
// Usa os ícones e textos de itens de js/personagem.js (carregado depois, só usado ao desenhar).
// =====================================================================
let mochFiltro = 'todos', mochOrdem = 'raridade', mochSel = null, mochVender = null;
const MOCH_FILTROS = [['todos', 'Todos'], ['arma', 'Armas'], ['chapeu', 'Chapéus'], ['camisa', 'Camisas'], ['calca', 'Calças'], ['sapato', 'Sapatos'], ['escudo', 'Escudos']];
const MOCH_ORDENS = {raridade:['Raridade', (a, b) => b.r - a.r || b.lv - a.lv], nivel:['Nível', (a, b) => b.lv - a.lv || b.r - a.r], poder:['Força', (a, b) => valorItem(b) - valorItem(a)], novos:['Mais novos', (a, b) => b.u - a.u]};

function desenharMochila() {
  const S = Motor.S, todos = S.itens || [];
  if (mochSel && !itemDe(S, mochSel)) mochSel = null;
  const lista = todos.filter(it => ITENS[it.b] && (mochFiltro === 'todos' || ITENS[it.b].cat === mochFiltro)).sort(MOCH_ORDENS[mochOrdem][1]);
  const usados = todos.filter(it => donoItem(S, it.u)).length;
  $('mochInfo').textContent = `${todos.length} ite${todos.length === 1 ? 'm' : 'ns'} · ${usados} equipado${usados === 1 ? '' : 's'}. Itens caem dos chefes e, às vezes, de inimigos comuns.`;
  $('mochItens').innerHTML = `<div class="moch-barra"><div class="moch-filtros" role="group" aria-label="Filtrar por tipo">${MOCH_FILTROS.map(([k, t]) => `<button data-mo="filtro" data-v="${k}" aria-pressed="${mochFiltro === k}">${t}<i>${k === 'todos' ? todos.length : todos.filter(it => ITENS[it.b] && ITENS[it.b].cat === k).length}</i></button>`).join('')}</div>
      <label class="moch-ordem">Ordem <select id="mochOrdem">${Object.entries(MOCH_ORDENS).map(([k, [t]]) => `<option value="${k}" ${mochOrdem === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
    ${lista.length ? `<div class="moch-grade">${lista.map(it => { const dn = donoItem(S, it.u);
      return `<button class="moch-it${mochSel === it.u ? ' sel' : ''}" data-mo="item" data-v="${it.u}" style="--ic:${RAR[it.r].cor}" title="${esc(ITENS[it.b].nome)} · ${esc(RAR[it.r].nome)} · nv ${it.lv}">
        <span class="pt-slotico">${icoItem(it)}<i>${it.lv}</i>${dn ? `<b class="moch-dono">${retratoMini(dn.id)}</b>` : ''}</span><small>${esc(ITENS[it.b].nome)}</small></button>`; }).join('')}</div>`
      : `<p class="ds moch-vazio">${todos.length ? 'Nenhum item deste tipo.' : 'A mochila está vazia. Derrote chefes para encontrar itens.'}</p>`}`;
  $('mochDet').innerHTML = detalheItem(S, mochSel && itemDe(S, mochSel));
  const fr = PERSONAGENS.filter(p => S.pers[p.id]);
  $('mochBaixo').innerHTML = `<div class="card"><h2>Materiais</h2><div class="moch-mats">${Object.entries(S.mat).map(([k, q]) => `<div class="moch-mat"><span class="rc ${{madeira:'mad', ferro:'fer', lona:'lon'}[k] || ''}"><i></i></span><b>${fmt(q)}</b><small>${esc(MATERIAIS[k].nome)}</small></div>`).join('')}</div><p class="ds">Usados para melhorar o barco no Estaleiro.</p></div>
    <div class="card"><h2>Fragmentos</h2><div class="moch-frags">${fr.map(p => { const d = S.pers[p.id], e = proximaEvolucao(p.id);
      return `<button class="moch-frag" data-a="ficha" data-v="${p.id}" data-mo="irFicha" style="--rc:${RAR[d.tier].cor}">${retratoP(p, 44)}<span><b>${esc(p.nome)}</b><small>${fmt(d.frag || 0)}${e ? ' / ' + e.q : ''} fragmentos</small><span class="pt-barra"><i style="width:${e ? Math.min(100, (d.frag || 0) / e.q * 100) : 100}%;background:var(--rc)"></i></span></span></button>`; }).join('')}</div></div>`;
  $('mochOrdem').onchange = e => { mochOrdem = e.target.value; desenharMochila(); };
}
const retratoMini = id => { const u = Folhas.retrato(id); return u ? `<img src="${u}" alt="">` : ''; };

function detalheItem(S, it) {
  if (!it) return `<div class="moch-nada">${svgI(ICP.acessorio, '#4b6a85')}<p class="ds">Toque num item para ver os atributos, equipar, melhorar ou vender.</p></div>`;
  const B = ITENS[it.b], dn = donoItem(S, it.u), st = statsItem(it), prox = it.lv < EQUIP_CFG.nivelMax ? statsItem({...it, lv:it.lv + 1}) : null, c = custoItem(it), pv = precoItem(it);
  // onde pode ser equipado: cada personagem recrutado com um espaço compatível
  const alvos = [];
  for (const p of PERSONAGENS) { if (!S.pers[p.id]) continue; const eq = (S.equip || {})[p.id] || {};
    const ks = slotsDe(S, p.id).filter(s => itemServe(S, p.id, s.k, it)); if (!ks.length) continue;
    const livre = ks.find(s => !eq[s.k]) || ks[0]; if (dn && dn.id === p.id && dn.k === livre.k) continue;
    const ocup = eq[livre.k] && itemDe(S, eq[livre.k]); alvos.push({p, k:livre.k, nome:livre.nome, ocup}); }
  return `<div class="moch-cab" style="--ic:${RAR[it.r].cor}"><span class="pt-slotico grande">${icoItem(it)}</span><div><small>${esc(SLOTS_EQUIP.find(s => s.cat === B.cat).nome)}${B.tipo ? ' · ' + esc(TIPOS_ARMA[B.tipo]) : ''}</small><h2>${esc(B.nome)}</h2><b>${esc(RAR[it.r].nome)} · nível ${it.lv}</b></div></div>
    <dl class="pt-mst">${Object.entries(st).map(([k, v]) => `<div><dt>${NOME_ST[k]}</dt><dd>${fmtSt(k, v)}${prox && prox[k] !== v ? ` <em class="moch-prox">→ ${fmtSt(k, prox[k])}</em>` : ''}</dd></div>`).join('')}</dl>
    ${dn ? `<p class="moch-uso">${retratoMini(dn.id)} Usado por <b>${esc(PID[dn.id].nome)}</b> (${esc(SLOTS_EQUIP.find(s => s.k === dn.k).nome)}) <button class="bt sec pq" data-mo="tirar">Desequipar</button></p>` : '<p class="ds">Ninguém está usando.</p>'}
    <div class="acoes"><button class="bt" data-mo="melhorar" ${!prox || S.dob < c ? 'disabled' : ''}>${prox ? `Melhorar · ${fmt(c)} dobrões` : 'Nível máximo'}</button>
      <button class="bt ${mochVender === it.u ? 'perigo' : 'sec'}" data-mo="vender">${mochVender === it.u ? `Confirmar venda · +${fmt(pv)}` : `Vender · ${fmt(pv)} dobrões`}</button></div>
    <h3>Equipar em</h3>
    ${alvos.length ? `<div class="moch-alvos">${alvos.map(a => { const dif = a.ocup ? (() => { const so = statsItem(a.ocup), ks = new Set([...Object.keys(st), ...Object.keys(so)]); return [...ks].map(k => { const dv = +((st[k] || 0) - (so[k] || 0)).toFixed(1); return dv ? `<em class="${dv > 0 ? 'mais' : 'menos'}">${NOME_ST[k]} ${fmtSt(k, dv)}</em>` : ''; }).join(''); })() : '';
      return `<button class="moch-alvo" data-mo="equipar" data-v="${a.p.id}" data-k="${a.k}">${retratoP(a.p, 36)}<span><b>${esc(a.p.nome)}</b><small>${esc(a.nome)}${a.ocup ? ' · troca ' + esc(ITENS[a.ocup.b].nome) : ' · vazio'}</small>${dif ? `<span class="pt-dif">${dif}</span>` : ''}</span></button>`; }).join('')}</div>`
      : `<p class="ds">Nenhum personagem pode usar${B.cat === 'arma' ? ' ' + esc(TIPOS_ARMA[B.tipo]).toLowerCase() : ' este item'} agora.${B.cat === 'arma' ? ' A arma de cada um fica em Editar personagem → Arma que usa.' : ''}</p>`}`;
}

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-mo]'); if (!el) return;
  const a = el.dataset.mo, v = el.dataset.v, S = Motor.S;
  if (a === 'irFicha') { setTimeout(() => { vistaTrip = 'perso'; JAN.abrir('tripulacao'); }, 0); return; } // data-a="ficha" já escolheu o personagem
  if (a === 'filtro') { mochFiltro = v; }
  if (a === 'item') { mochSel = +v; mochVender = null; }
  if (a === 'equipar') { const e = Acoes.equipar(v, el.dataset.k, mochSel); if (e) aviso(e, true); else { aviso(`Equipado em ${PID[v].nome}.`); salvar(); } }
  if (a === 'tirar') { const dn = donoItem(S, mochSel); if (dn) { Acoes.desequipar(dn.id, dn.k); salvar(); } }
  if (a === 'melhorar') { const e = Acoes.melhorarItem(mochSel); if (e) aviso(e, true); else { salvar(); hud(); } }
  if (a === 'vender') { if (mochVender !== mochSel) mochVender = mochSel; else { const it = itemDe(S, mochSel), pv = precoItem(it); Acoes.venderItem(mochSel); aviso(`Vendido por ${fmt(pv)} dobrões.`); mochSel = null; mochVender = null; salvar(); hud(); } }
  if (visivel('mochila')) desenharMochila();
});
