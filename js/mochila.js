// =====================================================================
// VELAS DO ABISMO — INVENTÁRIO (janela "Mochila")
// Uma visão só sobre os dados que o jogo já tem: equipamentos (S.itens), materiais (S.mat)
// e fragmentos de personagem (S.pers[id].frag). Abas, busca, filtros, ordem, paginação,
// capacidade (INVENTARIO em dados.js) e painel de detalhes com as ações que cada item aceita.
// Usa os ícones e textos de itens de js/personagem.js (carregado depois, só usado ao desenhar).
// =====================================================================
const INV = {cat:'todos', busca:'', rar:'', tipo:'', ordem:'raridade', asc:false, pag:0, sel:null, conf:null, sig:''};
const INV_ORDENS = {raridade:'Raridade', nome:'Nome', quantidade:'Quantidade', nivel:'Nível', novos:'Mais novos'};

// Todas as entradas do inventário, montadas a partir do save. cat = aba (CATEG_INV), tipo = TIPOS_INV.
function entradasInv(S) {
  const L = [];
  for (const it of S.itens || []) { const B = ITENS[it.b]; if (!B) continue;
    L.push({id:'i' + it.u, cat:'equipamentos', tipo:B.cat, nome:B.nome, r:it.r, q:1, lv:it.lv, it, dono:donoItem(S, it.u), trava:!!it.trava, ord:it.u}); }
  Object.keys(S.mat || {}).forEach((k, n) => { if (S.mat[k] > 0 && MATERIAIS[k]) L.push({id:'m' + k, cat:'recursos', tipo:'material', nome:MATERIAIS[k].nome, r:0, q:S.mat[k], lv:0, mat:k, ord:-10 + n}); });
  for (const p of PERSONAGENS) { const d = S.pers[p.id]; if (d && d.frag > 0) L.push({id:'f' + p.id, cat:'recursos', tipo:'fragmento', nome:'Fragmento de ' + p.nome, r:d.tier, q:d.frag, lv:0, pid:p.id, ord:-20}); }
  return L;
}
const catDe = k => CATEG_INV.find(c => c.k === k) || CATEG_INV[0];
const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function filtrarInv(L) {
  const b = norm(INV.busca.trim()), f = L.filter(e => (INV.cat === 'todos' || e.cat === INV.cat) && (INV.rar === '' || e.r === +INV.rar) && (!INV.tipo || e.tipo === INV.tipo) && (!b || norm(e.nome).includes(b)));
  const cmp = {raridade:(a, c) => a.r - c.r || a.lv - c.lv, nome:(a, c) => a.nome.localeCompare(c.nome, 'pt-BR'), quantidade:(a, c) => a.q - c.q || a.r - c.r, nivel:(a, c) => a.lv - c.lv || a.r - c.r, novos:(a, c) => a.ord - c.ord}[INV.ordem];
  return f.sort((a, c) => (INV.asc ? 1 : -1) * cmp(a, c) || a.nome.localeCompare(c.nome, 'pt-BR'));
}

// Esqueleto fixo (a busca não perde o foco quando a grade é redesenhada).
function montarInv() {
  const el = $('inv'); if (el.dataset.ok) return; el.dataset.ok = 1;
  el.innerHTML = `<div class="inv-abas" role="tablist" aria-label="Categorias" id="invAbas"></div>
    <div class="inv-filtros">
      <label class="inv-busca">${svgI('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>')}<input id="invBusca" type="search" placeholder="Buscar na mochila…" aria-label="Buscar por nome" autocomplete="off"></label>
      <select id="invRar" aria-label="Filtrar por raridade"></select><select id="invTipo" aria-label="Filtrar por tipo"></select>
      <select id="invOrdem" aria-label="Ordenar por">${Object.entries(INV_ORDENS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select>
      <button class="inv-dir" data-inv="dir" id="invDir" aria-label="Inverter ordem"></button></div>
    <div class="inv-grade-box"><div class="inv-grade" id="invGrade" role="listbox" aria-label="Itens"></div></div>
    <div class="inv-det" id="invDet" aria-live="polite"></div>
    <div class="inv-pe" id="invPe"></div>`;
  $('invBusca').addEventListener('input', e => { INV.busca = e.target.value; INV.pag = 0; desenharMochila(); });
  $('invRar').addEventListener('change', e => { INV.rar = e.target.value; INV.pag = 0; desenharMochila(); });
  $('invTipo').addEventListener('change', e => { INV.tipo = e.target.value; INV.pag = 0; desenharMochila(); });
  $('invOrdem').addEventListener('change', e => { INV.ordem = e.target.value; INV.asc = e.target.value === 'nome'; desenharMochila(); });
  $('invGrade').addEventListener('keydown', e => { // setas andam pela grade
    const bs = [...$('invGrade').querySelectorAll('.inv-cel[data-v]')], i = bs.indexOf(document.activeElement); if (i < 0) return;
    const col = getComputedStyle($('invGrade')).gridTemplateColumns.split(' ').length, d = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-col, ArrowDown:col}[e.key];
    if (d && bs[i + d]) { e.preventDefault(); bs[i + d].focus(); bs[i + d].click(); } });
}

function desenharMochila() {
  const S = Motor.S; if (!S) return; montarInv();
  const L = entradasInv(S), usados = espacosUsados(S), cap = INVENTARIO.capacidade, PP = INVENTARIO.porPagina;
  if (INV.sel && !L.some(e => e.id === INV.sel)) INV.sel = null;
  const vis = filtrarInv(L), semFiltro = INV.cat === 'todos' && !INV.busca && INV.rar === '' && !INV.tipo;
  const pags = Math.max(1, Math.ceil((semFiltro ? Math.max(cap, vis.length) : vis.length) / PP)); INV.pag = Math.max(0, Math.min(INV.pag, pags - 1));
  const pagina = vis.slice(INV.pag * PP, INV.pag * PP + PP);
  // cabeçalho da janela
  const sub = document.querySelector('#t-mochila .jan-sub'); if (sub) sub.textContent = `${usados} / ${cap} espaços`;
  // abas
  $('invAbas').innerHTML = CATEG_INV.map(c => { const n = c.k === 'todos' ? L.length : L.filter(e => e.cat === c.k).length;
    return `<button role="tab" class="inv-aba" data-inv="cat" data-v="${c.k}" aria-selected="${INV.cat === c.k}">${c.nome}<i>${n}</i></button>`; }).join('');
  // filtros (as opções de tipo seguem a aba)
  const tipos = [...new Set(L.filter(e => INV.cat === 'todos' || e.cat === INV.cat).map(e => e.tipo))]; if (INV.tipo && !tipos.includes(INV.tipo)) INV.tipo = '';
  $('invTipo').innerHTML = `<option value="">Todos os tipos</option>${Object.keys(TIPOS_INV).filter(k => tipos.includes(k)).map(k => `<option value="${k}" ${INV.tipo === k ? 'selected' : ''}>${TIPOS_INV[k]}</option>`).join('')}`;
  $('invRar').innerHTML = `<option value="">Todas as raridades</option>${RAR.map((R, i) => `<option value="${i}" ${INV.rar === String(i) ? 'selected' : ''}>${R.nome}</option>`).join('')}`;
  $('invOrdem').value = INV.ordem; $('invDir').innerHTML = svgI(INV.asc ? '<path d="M8 19V5M4 9l4-4 4 4M16 5v14M12 15l4 4 4-4"/>' : '<path d="M8 5v14M4 15l4 4 4-4M16 19V5M12 9l4-4 4 4"/>'); $('invDir').title = INV.asc ? 'Crescente' : 'Decrescente';
  // grade
  if (!vis.length) $('invGrade').innerHTML = `<p class="inv-vazio">${svgI(ICP.acessorio, '#4b6a85')}<span>${INV.busca || INV.rar !== '' || INV.tipo ? 'Nada encontrado com esses filtros.' : esc(catDe(INV.cat).vazio)}</span></p>`;
  else $('invGrade').innerHTML = pagina.map(e => celInv(S, e)).join('') + (pagina.length < PP && (semFiltro || INV.pag > 0 || pags > 1 || pagina.length > 16) ? '<span class="inv-cel vazia"></span>'.repeat(PP - pagina.length) : '');
  $('invGrade').classList.toggle('sem', !vis.length);
  // detalhes
  $('invDet').innerHTML = detalheInv(S, L.find(e => e.id === INV.sel));
  // rodapé: capacidade, páginas, moedas
  const pct = Math.min(100, usados / cap * 100);
  $('invPe').innerHTML = `<div class="inv-cap"><small>Capacidade</small><span class="inv-capbar${pct >= 90 ? ' cheia' : ''}"><i style="width:${pct}%"></i></span></div>
    <b class="inv-capn">${usados} / ${cap}</b>
    <div class="inv-pag"><button data-inv="pag" data-v="-1" ${INV.pag ? '' : 'disabled'} aria-label="Página anterior">${svgI('<path d="M15 5l-7 7 7 7"/>')}</button><span>${INV.pag + 1} / ${pags}</span><button data-inv="pag" data-v="1" ${INV.pag < pags - 1 ? '' : 'disabled'} aria-label="Próxima página">${svgI('<path d="M9 5l7 7-7 7"/>')}</button></div>
    <div class="inv-moedas"><span class="rc dob" title="Dobrões"><i></i><b>${fmt(S.dob)}</b></span><span class="rc per" title="Pérolas"><i></i><b>${fmt(S.per)}</b></span></div>
    <small class="inv-conta">${vis.length} ${vis.length === 1 ? 'item' : 'itens'} · ${pagina.length} nesta página · ${Math.max(0, cap - usados)} livres</small>`;
  INV.sig = sigInv(S);
}
const sigInv = S => [espacosUsados(S), S.dob, S.per, ...(S.itens || []).map(i => i.u + ':' + i.lv + (i.trava ? 't' : '')), ...Object.values(S.mat), ...Object.values(S.pers).map(d => d.frag), JSON.stringify(S.equip || {}).length].join(',');
// Chamado pelo relógio do jogo: redesenha só se algo mudou (drops, materiais, fragmentos).
function atualizarMochila() { if (Motor.S && visivel('mochila') && sigInv(Motor.S) !== INV.sig) desenharMochila(); }

const ICO_MAT = {
  madeira: '<rect x="3" y="8" width="16" height="8" rx="4"/><ellipse cx="19" cy="12" rx="2.5" ry="4"/><path d="M7 10.5h6M6 13.5h8"/>',
  ferro: '<path d="M4 16l3-7h10l3 7z"/><path d="M7 9l2-3h6l2 3"/><path d="M4 16h16"/>',
  lona: '<path d="M5 5h11a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h11"/><path d="M5 5v12"/><path d="M19 17v3"/>'
};
function iconeInv(e, grande) {
  if (e.it) return icoItem(e.it);
  if (e.mat) return svgI(ICO_MAT[e.mat] || ICO_MAT.ferro, MATERIAIS[e.mat].cor);
  if (e.pid) return `<span class="inv-frag">${retratoP(PID[e.pid], grande ? 72 : 44)}${svgI('<path d="M12 2l4 7-4 13-4-13z"/><path d="M8 9h8"/>', '#ffe7a0')}</span>`;
  return '';
}
function celInv(S, e) {
  const R0 = RAR[e.r];
  return `<button class="inv-cel${INV.sel === e.id ? ' sel' : ''}${e.dono ? ' eq' : ''}" data-inv="sel" data-v="${e.id}" role="option" aria-selected="${INV.sel === e.id}" style="--ic:${R0.cor}" title="${esc(e.nome)} · ${esc(R0.nome)}${e.it ? ' · nível ' + e.lv : ''}${e.dono ? ' · equipado em ' + esc(PID[e.dono.id].nome) : ''}${e.trava ? ' · bloqueado' : ''}">
    ${iconeInv(e)}${e.r >= 3 ? `<i class="inv-brilho"></i>` : ''}
    ${e.dono ? `<b class="inv-eq" aria-label="Equipado">${retratoMini(e.dono.id) || 'E'}</b>` : ''}${e.trava ? `<b class="inv-trava" aria-label="Bloqueado">${svgI('<rect x="6" y="11" width="12" height="9" rx="1.5"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>')}</b>` : ''}
    ${e.it ? `<em class="inv-lv">+${e.lv}</em>` : `<em class="inv-q">×${fmt(e.q)}</em>`}</button>`;
}
const retratoMini = id => { const u = Folhas.retrato(id); return u ? `<img src="${u}" alt="">` : ''; };

// Painel de detalhes: só as ações que o item aceita.
function detalheInv(S, e) {
  if (!e) return `<p class="inv-nada">Selecione um item da grade para ver os detalhes.</p>`;
  const R0 = RAR[e.r], conf = k => INV.conf === k + ':' + e.id, ac = [];
  let cat = '', desc = '', attrs = '', req = '', extra = '';
  if (e.it) {
    const it = e.it, B = ITENS[it.b], st = statsItem(it), prox = it.lv < EQUIP_CFG.nivelMax ? statsItem({...it, lv:it.lv + 1}) : null, c = custoItem(it), pv = precoItem(it), slot = SLOTS_EQUIP.find(s => s.cat === B.cat);
    cat = `Equipamento · ${esc(slot.nome.replace(/ \d$/, ''))}${B.tipo ? ' · ' + esc(TIPOS_ARMA[B.tipo]) : ''}`;
    desc = `${B.cat === 'arma' ? 'Arma' : 'Peça de equipamento'} de nível ${it.lv} (máximo ${EQUIP_CFG.nivelMax}). Sobe de nível com dobrões; o tier define o quanto cada nível rende.`;
    attrs = `<dl class="inv-st">${Object.entries(st).map(([k, v]) => `<div><dt>${NOME_ST[k]}</dt><dd>${fmtSt(k, v)}${prox && prox[k] !== v ? ` <em>→ ${fmtSt(k, prox[k])}</em>` : ''}</dd></div>`).join('')}</dl>`;
    req = B.cat === 'arma' ? `Personagem que luta com ${esc(TIPOS_ARMA[B.tipo]).toLowerCase()}` : `Espaço de ${esc(slot.nome.toLowerCase())}`;
    if (e.dono) extra = `<p class="inv-uso">${retratoMini(e.dono.id)} Equipado em <b>${esc(PID[e.dono.id].nome)}</b> (${esc(SLOTS_EQUIP.find(s => s.k === e.dono.k).nome)})</p>`;
    // onde dá para equipar: cada personagem recrutado com um espaço compatível
    const alvos = [];
    for (const p of PERSONAGENS) { if (!S.pers[p.id]) continue; const eq = (S.equip || {})[p.id] || {};
      const ks = slotsDe(S, p.id).filter(s => itemServe(S, p.id, s.k, it)); if (!ks.length) continue;
      const livre = ks.find(s => !eq[s.k]) || ks[0]; if (e.dono && e.dono.id === p.id && e.dono.k === livre.k) continue;
      const ocup = eq[livre.k] && itemDe(S, eq[livre.k]), dif = ocup ? (() => { const so = statsItem(ocup); return [...new Set([...Object.keys(st), ...Object.keys(so)])].map(k => { const dv = +((st[k] || 0) - (so[k] || 0)).toFixed(1); return dv ? `<em class="${dv > 0 ? 'mais' : 'menos'}">${NOME_ST[k]} ${fmtSt(k, dv)}</em>` : ''; }).join(''); })() : '';
      alvos.push(`<button class="inv-alvo" data-inv="equipar" data-v="${p.id}" data-k="${livre.k}" title="${ocup ? 'Troca ' + esc(ITENS[ocup.b].nome) : 'Espaço vazio'}">${retratoP(p, 28)}<span><b>${esc(p.nome)}</b>${dif ? `<span class="pt-dif">${dif}</span>` : `<small>${ocup ? 'troca' : 'vazio'}</small>`}</span></button>`); }
    if (alvos.length) extra += `<div class="inv-alvos"><small>Equipar em</small>${alvos.join('')}</div>`;
    else if (!e.dono) extra += `<p class="ds inv-uso">Nenhum personagem pode usar agora.</p>`;
    if (e.dono) ac.push(`<button class="mmo-bt" data-inv="tirar">Desequipar</button>`);
    ac.push(`<button class="mmo-bt" data-inv="melhorar" ${!prox || S.dob < c ? 'disabled' : ''}>${prox ? `Melhorar · ${fmt(c)}` : 'Nível máximo'}</button>`);
    if (!it.trava) { ac.push(`<button class="mmo-bt ${conf('vender') ? 'perigo' : ''}" data-inv="vender">${conf('vender') ? `Confirmar · +${fmt(pv)}` : `Vender · ${fmt(pv)}`}</button>`);
      ac.push(`<button class="mmo-bt ${conf('descartar') ? 'perigo' : ''}" data-inv="descartar">${conf('descartar') ? 'Confirmar descarte' : 'Descartar'}</button>`); }
    ac.push(`<button class="mmo-bt" data-inv="travar">${it.trava ? 'Desbloquear' : 'Bloquear'}</button>`);
    if (e.dono) ac.push(`<button class="mmo-bt" data-inv="ver" data-v="${e.dono.id}">Ver no personagem</button>`);
  } else if (e.mat) {
    cat = 'Recurso · Material'; desc = 'Material do barco. Cai dos inimigos e é gasto nas melhorias do Estaleiro.'; req = '';
    ac.push(`<button class="mmo-bt" data-inv="estaleiro">Usar no Estaleiro</button>`);
  } else if (e.pid) {
    const p = PID[e.pid], d = S.pers[e.pid], ev = proximaEvolucao(e.pid);
    cat = 'Recurso · Fragmento de personagem'; desc = `Junte fragmentos de ${esc(p.nome)} para subir estrelas e tier. Vêm de chefes, de repetidos na taverna e, raramente, de inimigos comuns.`;
    req = ev ? `${ev.q} fragmentos para ${ev.tipo === 'tier' ? 'subir para ' + esc(RAR[ev.tier].nome) : esc(RAR[ev.tier].nome) + ' ' + ev.est + '★'}` : 'Já está no máximo';
    if (ev) extra = `<div class="inv-prog"><span class="pt-barra"><i style="width:${Math.min(100, d.frag / ev.q * 100)}%;background:${R0.cor}"></i></span><small>${fmt(d.frag)} / ${ev.q}</small></div>`;
    if (ev && d.frag >= ev.q) ac.push(`<button class="mmo-bt dourado" data-inv="evoluir" data-v="${e.pid}">Utilizar · evoluir</button>`);
    ac.push(`<button class="mmo-bt" data-inv="ver" data-v="${e.pid}">Ver personagem</button>`);
  }
  return `<div class="inv-dicone" style="--ic:${R0.cor}">${iconeInv(e, true)}</div>
    <div class="inv-dtx"><h3 style="color:${R0.cor}">${esc(e.nome)}</h3>
      <p class="inv-meta"><span>${cat}</span><span style="color:${R0.cor}">${esc(R0.nome)}</span><span>Quantidade: <b>${fmt(e.q)}</b></span>${e.trava ? '<span class="inv-travado">Bloqueado</span>' : ''}</p>
      <p class="inv-desc">${desc}</p>${attrs}${req ? `<p class="inv-req"><small>Requisito</small> ${req}</p>` : ''}${extra}</div>
    <div class="inv-acoes">${ac.join('')}</div>`;
}

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-inv]'); if (!el) return;
  const a = el.dataset.inv, v = el.dataset.v, S = Motor.S, e = INV.sel && entradasInv(S).find(x => x.id === INV.sel), u = e && e.it && e.it.u;
  if (a !== 'vender' && a !== 'descartar') INV.conf = null;
  if (a === 'cat') { INV.cat = v; INV.pag = 0; }
  if (a === 'dir') INV.asc = !INV.asc;
  if (a === 'pag') INV.pag += +v;
  if (a === 'sel') { INV.sel = INV.sel === v ? null : v; }
  if (a === 'equipar') { const r = Acoes.equipar(v, el.dataset.k, u); if (r) aviso(r, true); else { aviso(`Equipado em ${PID[v].nome}.`); salvar(); } }
  if (a === 'tirar' && e && e.dono) { Acoes.desequipar(e.dono.id, e.dono.k); aviso('Item guardado na mochila.'); salvar(); }
  if (a === 'melhorar') { const r = Acoes.melhorarItem(u); if (r) aviso(r, true); else { aviso(`${e.nome} subiu para o nível ${e.it.lv}.`); salvar(); hud(); } }
  if (a === 'travar') { Acoes.travarItem(u); aviso(e.it.trava ? 'Item bloqueado: não pode ser vendido nem descartado.' : 'Item desbloqueado.'); salvar(); }
  if (a === 'vender' || a === 'descartar') {
    const k = a + ':' + INV.sel; if (INV.conf !== k) INV.conf = k;
    else { const pv = precoItem(e.it), r = a === 'vender' ? Acoes.venderItem(u) : Acoes.descartarItem(u); INV.conf = null;
      if (r) aviso(r, true); else { aviso(a === 'vender' ? `Vendido por ${fmt(pv)} dobrões.` : `${e.nome} descartado.`); INV.sel = null; salvar(); hud(); } } }
  if (a === 'evoluir') { const r = Acoes.evoluir(v); if (r) aviso(r, true); else { const d = S.pers[v]; aviso(`${PID[v].nome} agora é ${RAR[d.tier].nome} ${d.est}★!`); salvar(); } }
  if (a === 'ver') { setTimeout(() => { fichaId = v; vistaTrip = 'perso'; JAN.abrir('tripulacao'); }, 0); return; }
  if (a === 'estaleiro') { setTimeout(() => JAN.abrir('estaleiro'), 0); return; }
  if (visivel('mochila')) desenharMochila();
  if (a === 'sel' || a === 'pag' || a === 'cat') { const s = INV.sel && document.querySelector(`.inv-cel[data-v="${INV.sel}"]`); if (s && a === 'sel') s.focus({preventScroll:true}); }
});
