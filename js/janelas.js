// =====================================================================
// VELAS DO ABISMO — JANELAS E HUD (estilo MMORPG)
// O mundo (ilha) fica sempre na tela. Tripulação, Mochila, Mapa etc.
// abrem como janelas flutuantes por cima: arrastar pelo cabeçalho,
// minimizar, fechar (Esc fecha a de cima). Posições ficam salvas.
// Carregado ANTES de telas.js (rota() já usa JAN e desenharHud).
// =====================================================================
const svgJ = (corpo, cor = 'currentColor') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="${cor}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${corpo}</svg>`;
const ICJ = {
  personagem: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
  tripulacao: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M12 20c0-3.3 1.8-6 4-6s6 2.7 6 6"/>',
  mochila: '<path d="M6 8h12l1 13H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M9 13h6"/>',
  habilidades: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  equipamentos: '<path d="M14.5 3.5L20 3l-.5 5.5L9 19l-4-4z"/><path d="M4 15l5 5M3 21l3-3"/>',
  mapa: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
  mar: '<path d="M12 3v14M5 10l7-7 7 7"/><path d="M2 19c2 2 4 2 6 0s4-2 6 0 4 2 6 0"/>',
  taverna: '<path d="M6 4h10v16H6z"/><path d="M16 8h2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M9 8v8M12.5 8v8"/>',
  estaleiro: '<path d="M3 15h18l-3 5H6z"/><path d="M12 15V3l6 9h-6"/>',
  auto: '<path d="M12 3a9 9 0 1 0 9 9"/><path d="M21 3v6h-6"/><path d="M12 8v4l3 2"/>',
  config: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  min: '<path d="M6 12h12"/>', max: '<path d="M6 6h12v12H6z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', xp: '<path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 21 12 17.5 6.5 21 8 13.4 3 9l6.4-.6z"/>',
  caveira: '<circle cx="12" cy="10" r="7"/><path d="M9 21v-4M15 21v-4M12 21v-3"/><circle cx="9.5" cy="10" r="1.5"/><circle cx="14.5" cy="10" r="1.5"/>',
  moeda: '<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.6-2.5 2-2.5.9-2.5 2.1 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
  bau: '<path d="M3 10h18v10H3z"/><path d="M3 10a9 5 0 0 1 18 0"/><path d="M11 13h2v3h-2z"/>',
  queda: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 21h16"/>', ritmo: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  hp: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  atk: '<path d="M4 20l9-9M14 4l6 6-8 8-6-6z"/><path d="M4 16l4 4"/>',
  def: '<path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z"/>',
  vel: '<path d="M3 12h7M5 8h6M5 16h6"/><path d="M13 5l7 7-7 7"/>',
  poder: '<path d="M12 2l3 7h7l-5.5 4.5 2 7.5L12 16.5 5.5 21l2-7.5L2 9h7z"/>',
  alvo: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', pino: '<path d="M12 21s-6-6.1-6-11a6 6 0 0 1 12 0c0 4.9-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'
};
// Ícones ilustrados do HUD superior (identidade visual oficial, proposta 3): arquivos SVG próprios em img/ui/icones/.
// Mesmo traço fino escuro, luz do alto à esquerda e paleta da HUD. Menu: <ATALHOS.i>.svg; recursos: rec-<classe>.svg.
const ICONE_TOPO = nome => `<img class="ic-topo" src="img/ui/icones/${nome}.svg" alt="" draggable="false" decoding="async">`;
// Janelas que existem (sections #t-<chave> do index.html): título, ícone, largura padrão e tecla.
const JANELAS = {
  tripulacao: {t:'Tripulação', i:'tripulacao', w:1120, k:'C'},
  mochila:    {t:'Inventário', i:'mochila', w:780, k:'B'},
  mapa:       {t:'Mapa da ilha', i:'mapa', w:1040, k:'M'},
  mar:        {t:'Navegação', i:'mar', w:1040, k:'N'},
  auto:       {t:'Caça automática', i:'auto', w:860, k:'U'},
  taverna:    {t:'Taverna', i:'taverna', w:980, k:'T'},
  estaleiro:  {t:'Estaleiro', i:'estaleiro', w:980, k:'Y'},
  config:     {t:'Configurações', i:'config', w:820, k:'O'}
};
// Atalhos da barra do topo. 'abre' = janela; 'perso' = tela do personagem em campo.
const ATALHOS = [
  {k:'personagem', t:'Personagem', i:'personagem', perso:true, tecla:'C'},
  {k:'tripulacao', t:'Tripulação', i:'tripulacao', tecla:'H'},
  {k:'mochila', t:'Inventário', i:'mochila', tecla:'B'},
  {k:'habilidades', t:'Habilidades', i:'habilidades', perso:true, ancora:'hab'},
  {k:'equipamentos', t:'Equipamentos', i:'equipamentos', perso:true, ancora:'equip'},
  {k:'mapa', t:'Mapa', i:'mapa', tecla:'M'},
  {k:'mar', t:'Navegação', i:'mar', tecla:'N'},
  {k:'auto', t:'Caça automática', i:'auto', tecla:'U'},
  {k:'taverna', t:'Taverna', i:'taverna', tecla:'T'},
  {k:'estaleiro', t:'Estaleiro', i:'estaleiro', tecla:'Y'},
  {k:'config', t:'Configurações', i:'config', tecla:'O'}
];
const CHAVE_JAN = 'velas-do-abismo-v1-janelas', CHAVE_HUD = 'velas-do-abismo-v1-hud';

const JAN = {
  abertas: new Set(), z: 40, pos: {}, cfgHud: {},
  pequena: () => innerWidth < 760,
  init() {
    try { this.pos = JSON.parse(localStorage.getItem(CHAVE_JAN)) || {}; } catch (e) { this.pos = {}; }
    try { this.cfgHud = JSON.parse(localStorage.getItem(CHAVE_HUD)) || {}; } catch (e) { this.cfgHud = {}; }
    for (const k in JANELAS) {
      const s = document.getElementById('t-' + k); if (!s) continue; const J = JANELAS[k];
      const corpo = document.createElement('div'); corpo.className = 'jan-corpo';
      while (s.firstChild) corpo.appendChild(s.firstChild);
      s.classList.add('janela'); s.dataset.jan = k; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', J.t); s.style.setProperty('--jw', J.w + 'px');
      s.innerHTML = `<header class="jan-cab"><span class="jan-ic">${svgJ(ICJ[J.i])}</span><b class="jan-tit">${J.t}</b><span class="jan-sub"></span>
        <span class="jan-bts"><button class="jan-bt" data-jb="min" aria-label="Minimizar" title="Minimizar">${svgJ(ICJ.min)}</button><button class="jan-bt fechar" data-jb="x" aria-label="Fechar (Esc)" title="Fechar (Esc)">${svgJ(ICJ.x)}</button></span></header>`;
      s.appendChild(corpo);
      s.addEventListener('pointerdown', () => this.focar(k), true);
      s.querySelector('.jan-cab').addEventListener('pointerdown', ev => this.arrastar(ev, k));
      s.querySelector('.jan-cab').addEventListener('dblclick', ev => { if (!ev.target.closest('button')) this.minimizar(k); });
    }
    document.addEventListener('click', ev => {
      const b = ev.target.closest('[data-jb]'); if (b) { const k = b.closest('.janela').dataset.jan; if (b.dataset.jb === 'x') this.fechar(k); else this.minimizar(k); return; }
      const a = ev.target.closest('[data-j]'); if (a) { ev.preventDefault(); this.atalho(a.dataset.j, a.dataset.id); return; }
      const h = ev.target.closest('[data-hud]'); if (h) { ev.preventDefault(); acaoHud(h.dataset.hud, h); }
    });
    // links antigos (<a href="#taverna">) também abrem a janela, mesmo se o endereço já for esse
    document.addEventListener('click', ev => { const a = ev.target.closest('a[href^="#"]'); if (!a || !Motor.S) return; const k = a.getAttribute('href').slice(1); if (JANELAS[k] && location.hash === '#' + k) { ev.preventDefault(); this.abrir(k); } });
    addEventListener('resize', () => { for (const k of this.abertas) this.posicionar(k); });
    document.addEventListener('keydown', ev => {
      if (!Motor.S || tela === 'inicio' || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.matches('input,textarea,select')) return;
      const t = ev.key.toUpperCase(), A = ATALHOS.find(a => a.tecla === t); if (A && t.length === 1) { ev.preventDefault(); this.atalho(A.k); }
    });
  },
  el: k => document.getElementById('t-' + k),
  topo() { let m = null, z = -1; for (const k of this.abertas) { const s = this.el(k), zi = +s.style.zIndex || 0; if (zi > z) { z = zi; m = k; } } return m; },
  minimizada(k) { const s = this.el(k); return !!s && s.classList.contains('min'); },
  abrir(k) {
    if (!JANELAS[k] || !Motor.S) return; const s = this.el(k), nova = !this.abertas.has(k);
    this.abertas.add(k); s.classList.add('on'); s.classList.remove('min');
    prepararJanela(k); this.focar(k); if (nova) this.posicionar(k, true);
    this.titulo(k); this.marcarAtalhos();
    if (location.hash !== '#' + k) history.replaceState(null, '', '#' + k);
    setTimeout(() => { const b = s.querySelector('.jan-corpo'); if (b && nova) b.scrollTop = 0; }, 0);
  },
  fechar(k) {
    const s = this.el(k); if (!s) return; this.abertas.delete(k); s.classList.remove('on', 'min');
    if (k === 'tripulacao' && typeof fecharModal === 'function' && typeof ptModal !== 'undefined' && ptModal) fecharModal();
    const t = this.topo(); history.replaceState(null, '', '#' + (t || 'ilha')); this.marcarAtalhos();
  },
  fecharTodas() { for (const k of [...this.abertas]) this.fechar(k); },
  alternar(k) { if (this.abertas.has(k) && this.topo() === k && !this.minimizada(k)) this.fechar(k); else this.abrir(k); },
  minimizar(k) { const s = this.el(k); s.classList.toggle('min'); this.posicionar(k); },
  focar(k) { const s = this.el(k); if (!s || +s.style.zIndex === this.z) return; s.style.zIndex = ++this.z; document.querySelectorAll('.janela.foco').forEach(o => o.classList.remove('foco')); s.classList.add('foco'); if (location.hash !== '#' + k && this.abertas.has(k)) history.replaceState(null, '', '#' + k); },
  titulo(k) {
    if (k !== 'tripulacao') return; const s = this.el(k); if (!s) return;
    const perso = vistaTrip === 'perso' && fichaId && PID[fichaId], t = perso ? 'Personagem' : 'Tripulação', sub = perso ? PID[fichaId].nome : '';
    const tt = s.querySelector('.jan-tit'), ss = s.querySelector('.jan-sub'); if (tt.textContent !== t) { tt.textContent = t; s.querySelector('.jan-ic').innerHTML = svgJ(ICJ[perso ? 'personagem' : 'tripulacao']); } if (ss.textContent !== sub) ss.textContent = sub;
  },
  // Posição: a salva (presa dentro da tela) ou centralizada abaixo da barra de atalhos, em cascata.
  posicionar(k, abrindo) {
    const s = this.el(k); if (!s || !s.classList.contains('on')) return;
    if (this.pequena()) { s.style.left = s.style.top = s.style.maxHeight = ''; return; }
    const w = s.offsetWidth, h = s.offsetHeight, P = this.pos[k];
    let x, y; if (P) { x = P.x; y = P.y; } else { const n = this.abertas.size - 1; x = (innerWidth - w) / 2 + n * 28; const topo = document.querySelector('#hud .hp-atalhos')?.getBoundingClientRect(), y0 = topo && topo.bottom < innerHeight / 3 ? Math.min(170, Math.ceil(topo.bottom) + 8) : 74; y = Math.max(74, y0) + n * 28; }
    x = Math.max(4, Math.min(innerWidth - Math.min(w, 220), x)); y = Math.max(4, Math.min(innerHeight - 40, y));
    if (abrindo && !P) x = Math.max(4, Math.min(innerWidth - w - 4, x));
    s.style.left = Math.round(x) + 'px'; s.style.top = Math.round(y) + 'px'; s.style.maxHeight = Math.max(260, innerHeight - y - 92) + 'px';
  },
  arrastar(ev, k) {
    if (ev.button !== 0 || ev.target.closest('button') || this.pequena()) return;
    const s = this.el(k), r = s.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top; ev.preventDefault(); s.classList.add('arrastando');
    const mv = e => { s.style.left = Math.round(Math.max(-r.width + 120, Math.min(innerWidth - 120, e.clientX - dx))) + 'px'; s.style.top = Math.round(Math.max(0, Math.min(innerHeight - 36, e.clientY - dy))) + 'px'; };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); s.classList.remove('arrastando'); this.pos[k] = {x:parseInt(s.style.left), y:parseInt(s.style.top)}; this.posicionar(k); try { localStorage.setItem(CHAVE_JAN, JSON.stringify(this.pos)); } catch (e) {} };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  },
  resetarPosicoes() { this.pos = {}; try { localStorage.removeItem(CHAVE_JAN); } catch (e) {} for (const k of this.abertas) this.posicionar(k, true); },
  atalho(k, id) {
    const A = ATALHOS.find(a => a.k === k);
    if (A && A.perso || id) {
      const alvo = id || (Ilha.lider ? Ilha.lider.id : Motor.S.time[0]);
      const igual = this.abertas.has('tripulacao') && vistaTrip === 'perso' && fichaId === alvo && this.topo() === 'tripulacao' && !this.minimizada('tripulacao');
      if (igual && !(A && A.ancora)) { this.fechar('tripulacao'); return; }
      fichaId = alvo; vistaTrip = 'perso'; this.abrir('tripulacao');
      if (A && A.ancora) setTimeout(() => { const alvoEl = document.querySelector(A.ancora === 'hab' ? '#pTela .pt-habs, #pTela [data-sec="hab"]' : '#pTela .pt-doll'); if (alvoEl) { alvoEl.scrollIntoView({block:'nearest', behavior:'smooth'}); alvoEl.classList.add('pisca'); setTimeout(() => alvoEl.classList.remove('pisca'), 1200); } }, 60);
      return;
    }
    if (k === 'tripulacao') vistaTrip = 'colecao';
    this.alternar(k);
  },
  marcarAtalhos() {
    const t = this.topo(); document.querySelectorAll('#atalhos [data-j]').forEach(b => { const k = b.dataset.j, A = ATALHOS.find(a => a.k === k);
      const on = A.perso ? this.abertas.has('tripulacao') && vistaTrip === 'perso' && (k === 'personagem') : k === 'tripulacao' ? this.abertas.has(k) && vistaTrip !== 'perso' : this.abertas.has(k);
      b.classList.toggle('on', !!on); b.classList.toggle('topo', !!on && (A.perso ? t === 'tripulacao' : t === k)); });
  }
};

// ---------------- HUD ----------------
// Peças decorativas do topo (flâmulas nas pontas, leme central) e ícones dos recursos: desenhadas uma vez.
function desenharOrnamentosTopo() {
  document.querySelectorAll('.topo-cap').forEach(c => { if (!c.firstChild) c.innerHTML = ICONE_TOPO('flamula'); });
  const o = document.querySelector('.topo-emblema'); if (o && !o.firstChild) o.innerHTML = ICONE_TOPO('leme');
  document.querySelectorAll('.recursos .rc').forEach(r => { const k = ['dob', 'per', 'mad', 'fer', 'lon'].find(c => r.classList.contains(c)), i = r.querySelector('i'); if (k && i && !i.firstChild) i.innerHTML = ICONE_TOPO('rec-' + k); });
}
// Número de recurso no topo: completo até 9.999 (com ponto de milhar), depois abreviado como no resto do jogo (12,6 mil, 2,7 mi).
// A dica mostra o valor exato.
const fmtRec = n => { n = Math.floor(n || 0); return n < 1e4 ? n.toLocaleString('pt-BR') : fmt(n); };
const tempoHud = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(ss).padStart(2, '0')}s`; };
let sigHud = '', sigBarra = '', sigFarm = '';
function acaoHud(a, el) {
  if (a === 'log' || a === 'farm' || a === 'equipe' || a === 'local') { JAN.cfgHud[a] = !JAN.cfgHud[a]; try { localStorage.setItem(CHAVE_HUD, JSON.stringify(JAN.cfgHud)); } catch (e) {} aplicarCfgHud(); return; }
  if (a === 'zerar') { Acoes.zerarSessao(); desenharHud(true); aviso('Monitor de farm zerado.'); return; }
  if (a === 'auto') { el.dataset.a = 'auto'; return; }
}
function aplicarCfgHud() {
  for (const k of ['log', 'farm', 'equipe', 'local']) { const p = document.querySelector('.hp-' + k); if (p) p.classList.toggle('recolhido', !!JAN.cfgHud[k]);
    const b = document.querySelector(`[data-hud="${k}"]`); if (b) { b.textContent = JAN.cfgHud[k] ? '+' : '–'; b.setAttribute('aria-expanded', String(!JAN.cfgHud[k])); } }
}
// Desenha o HUD fixo (status do personagem em campo, atalhos, local, monitor de farm, barra rápida).
// forca = refaz tudo; sem forca só atualiza números e barras.
function desenharHud(forca) {
  const S = Motor.S; if (!S || tela === 'inicio') return;
  const at = $('atalhos');
  if (forca || !at.children.length) {
    at.innerHTML = ATALHOS.map(A => `<button class="atalho" data-j="${A.k}" title="${A.t}${A.tecla ? ' (' + A.tecla + ')' : ''}" aria-label="${A.t}">${ICONE_TOPO(A.i)}<small class="at-rot" aria-hidden="true">${A.t}</small><span>${A.t}</span>${A.tecla ? `<kbd>${A.tecla}</kbd>` : ''}</button>`).join('');
    desenharOrnamentosTopo();
    JAN.marcarAtalhos(); aplicarCfgHud();
  }
  const L = Ilha.lider, id = L ? L.id : S.time[0], p = PID[id], d = S.pers[id]; if (!p || !d) return;
  const a = atributos(S, id), tr = d.tier != null ? d.tier : p.r, R0 = RAR[tr], xpMax = xpNivel(d.lv);
  // status
  const sig = [id, d.lv, tr, d.est, a.atk, a.def, a.vel, a.hp].join('|');
  if (forca || sig !== sigHud) { sigHud = sig;
    $('hudStatus').innerHTML = `<button class="st-av" data-j="personagem" title="Abrir personagem (C)" style="--rc:${R0.cor}">${retratoP(p, 64)}<span class="st-lv">${d.lv}</span></button>
      <div class="st-info"><div class="st-nome"><b>${esc(p.nome)}</b><small style="color:${R0.cor}">${esc(R0.nome)} ${'★'.repeat(d.est)}</small></div>
      <div class="st-bar hp" title="Vida"><i id="stHp"></i><span id="stHpT"></span></div>
      <div class="st-bar xp" title="Experiência"><i id="stXp"></i><span id="stXpT"></span></div>
      <div class="st-nums"><span title="Poder de combate">${svgJ(ICJ.poder, '#ffd166')}<b>${fmt(poderCombate(a))}</b></span><span title="Ataque">${svgJ(ICJ.atk, '#ff8a6b')}${fmt(a.atk)}</span><span title="Defesa">${svgJ(ICJ.def, '#7cc4ff')}${fmt(a.def)}</span><span title="Segundos entre ataques">${svgJ(ICJ.vel, '#8affc1')}${String(a.vel).replace('.', ',')} s</span></div></div>`; }
  const hp = L ? Math.max(0, L.hp) : a.hp, mx = L ? L.max : a.hp;
  $('stHp').style.width = (hp / mx * 100).toFixed(1) + '%'; $('stHpT').textContent = `${fmt(hp)} / ${fmt(mx)}${L && L.down ? ' · caído' : ''}`;
  const dx = d.xp || 0;
  $('stXp').style.width = Math.min(100, dx / xpMax * 100).toFixed(1) + '%'; $('stXpT').textContent = `XP ${fmt(dx)} / ${fmt(xpMax)} (${(dx / xpMax * 100).toFixed(1).replace('.', ',')}%)`;
  // local
  const il = ILHAS[S.ilha], th = TEMAS_ILHA[il.mar];
  const area = S.viagem ? 'Em alto-mar' : textoArea(S, S.ilha, S.zonaCaca);
  const dest = S.viagem ? `Rumo a ${ILHAS[S.viagem.para].nome}` : '';
  $('hudLocal').innerHTML = `<span title="Coordenadas de quem está em campo">${svgJ(ICJ.pino)} ${L ? `${Math.round(L.x)}, ${Math.round(L.y)}` : '–'}</span><span title="${S.auto ? 'Caçando em' : 'Área escolhida'}">${svgJ(ICJ.alvo)} ${esc(S.viagem ? dest : area)}</span>`;
  // monitor de farm (dados reais da sessão: Motor.sess)
  const M = Motor.sess, seg = Math.max(1, (Date.now() - M.t0) / 1000), hrs = seg / 3600, au = M.autoSeg || 0;
  const linhas = [
    ['relogio', 'Tempo de farm', tempoHud(seg)],
    ['xp', 'XP acumulado', fmt(M.xp || 0)],
    ['xp', 'XP por hora', fmt((M.xp || 0) / hrs)],
    ['caveira', 'Abates', fmt(M.abates)],
    ['ritmo', 'Abates por minuto', (M.abates / (seg / 60)).toFixed(1).replace('.', ',')],
    ['moeda', 'Dobrões', fmt(M.dob)],
    ['moeda', 'Dobrões por hora', fmt(M.dob / hrs)],
    ['bau', 'Itens obtidos', fmt(M.itens || 0)],
    ['queda', 'Quedas', fmt(M.quedas)],
    ['auto', 'Tempo no automático', `${tempoHud(au)} (${Math.min(100, au / seg * 100).toFixed(0)}%)`]
  ];
  if (M.per) linhas.splice(7, 0, ['moeda', 'Pérolas', fmt(M.per)]);
  const mats = M.mats || {}, nm = (mats.madeira || 0) + (mats.ferro || 0) + (mats.lona || 0); if (nm) linhas.push(['bau', 'Materiais', `${fmt(mats.madeira || 0)} / ${fmt(mats.ferro || 0)} / ${fmt(mats.lona || 0)}`]);
  const sf = linhas.map(l => l[1]).join();
  if (forca || sf !== sigFarm) { sigFarm = sf; $('hudFarm').innerHTML = `<div class="mmo-cab"><b>Monitor de farm</b><span><button class="mmo-x" data-hud="zerar" title="Zerar a sessão">↺</button><button class="mmo-x" data-hud="farm" aria-label="Recolher monitor">–</button></span></div>
    <div class="farm-corpo"><div class="farm-estado ${S.auto ? 'on' : ''}">${S.auto ? 'Caça automática ligada' : 'Caça automática desligada'}</div>
    ${linhas.map(([i, t]) => `<div class="farm-l">${svgJ(ICJ[i])}<span>${t}</span><b></b></div>`).join('')}</div>`; aplicarCfgHud(); }
  const fe = $('hudFarm').querySelector('.farm-estado'); fe.classList.toggle('on', !!S.auto); fe.textContent = S.auto ? 'Caça automática ligada' : 'Caça automática desligada';
  $('hudFarm').querySelectorAll('.farm-l b').forEach((b, k) => { if (b.textContent !== linhas[k][2]) b.textContent = linhas[k][2]; });
  // barra rápida: a equipe (abre a tela de cada um) + botões rápidos
  const sb = [S.time.join(','), S.auto, ...S.time.map(i => S.pers[i].lv)].join('|');
  if (forca || sb !== sigBarra) { sigBarra = sb;
    $('barraRapida').innerHTML = `<div class="br-equipe">${S.time.map((i, k) => `<button class="br-p" data-j="personagem" data-id="${i}" title="${esc(PID[i].nome)} · nível ${S.pers[i].lv}">${retratoP(PID[i], 40)}<kbd>${k + 1}</kbd></button>`).join('')}</div>
      <div class="br-bts"><button class="br-b ${S.auto ? 'on' : ''}" data-a="auto" title="Ligar ou desligar a caça automática">${svgJ(ICJ.auto)}<span>Auto</span></button>
      <button class="br-b" data-j="mochila" title="Mochila (B)">${svgJ(ICJ.mochila)}<span>Mochila</span></button>
      <button class="br-b" data-j="mapa" title="Mapa (M)">${svgJ(ICJ.mapa)}<span>Mapa</span></button></div>`; }
  JAN.titulo('tripulacao');
}
JAN.init();
