// =====================================================================
// VELAS DO ABISMO — ARTE DO JOGO (desenhos em SVG, todos originais)
// Se um personagem/inimigo tiver "imagem" em dados.js, ela é usada no
// lugar do desenho daqui.
// =====================================================================
const Arte = {};
let _uid = 0;
const uid = p => p + (++_uid);
function escurecer(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; r = Math.round(r * f); g = Math.round(g * f); b = Math.round(b * f); const c = v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'); return '#' + c(r) + c(g) + c(b); }

// Retrato de personagem (busto). Fundo com aura na cor do poder.
Arte.retrato = function (p, tam = 120) {
  if (p.imagem) return `<img class="retrato-img" src="${esc(p.imagem)}" alt="${esc(p.nome)}" width="${tam}" height="${tam}">`;
  const v = p.visual, P = poderDe(p), g = uid('g'), cl = uid('c');
  const pele = v.pele, cab = v.cabelo, roupa = v.roupa, ps = escurecer(pele, .82), cs = escurecer(cab, .7);
  const cabelos = [
    `<path d="M34 52 Q32 22 60 20 Q88 22 86 52 Q80 34 60 34 Q40 34 34 52Z" fill="${cab}"/>`,
    `<path d="M32 58 Q28 18 60 18 Q92 18 88 58 L84 44 L78 52 L72 38 L64 48 L58 36 L50 48 L44 38 L38 52Z" fill="${cab}"/>`,
    `<path d="M30 80 Q24 20 60 18 Q96 20 90 80 L84 60 Q84 34 60 32 Q36 34 36 60Z" fill="${cab}"/>`,
    `<path d="M36 46 Q38 26 60 25 Q82 26 84 46 Q72 38 60 38 Q48 38 36 46Z" fill="${cab}"/>`
  ][v.cab || 0];
  const chapeus = {
    tricorne: `<path d="M22 40 Q60 6 98 40 Q84 32 60 36 Q36 32 22 40Z" fill="#1d1712"/><path d="M38 34 Q60 8 82 34Z" fill="#2a211a"/><path d="M28 38 Q60 26 92 38" stroke="#c9a24a" stroke-width="2" fill="none"/><circle cx="60" cy="24" r="4" fill="${P.cor}"/>`,
    bandana: `<path d="M33 42 Q60 22 87 42 L87 36 Q60 14 33 36Z" fill="${P.cor2 === '#ffffff' ? '#b8322a' : escurecer(roupa, 1.2)}"/><path d="M86 40 L98 50 L92 36Z" fill="${escurecer(roupa, 1.1)}"/>`,
    chapeu: `<ellipse cx="60" cy="36" rx="38" ry="8" fill="#6b4a2a"/><path d="M42 36 Q44 12 60 12 Q76 12 78 36Z" fill="#7d5732"/><rect x="42" y="28" width="36" height="5" fill="${P.cor}"/>`,
    nenhum: ''
  };
  return `<svg class="retrato" viewBox="0 0 120 120" width="${tam}" height="${tam}" role="img" aria-label="${esc(p.nome)}">
  <defs><radialGradient id="${g}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="${P.cor}" stop-opacity=".75"/><stop offset=".6" stop-color="${P.cor2}" stop-opacity=".18"/><stop offset="1" stop-color="#0b1622" stop-opacity="0"/></radialGradient>
  <clipPath id="${cl}"><rect width="120" height="120" rx="14"/></clipPath></defs>
  <g clip-path="url(#${cl})">
  <rect width="120" height="120" fill="#0f2233"/><rect width="120" height="120" fill="url(#${g})"/>
  ${p.fruto ? `<g opacity=".35" fill="${P.cor}">${[0,1,2,3,4,5].map(i => `<circle cx="${60 + 46 * Math.cos(i)}" cy="${55 + 40 * Math.sin(i * 1.3)}" r="${2 + i % 3}"/>`).join('')}</g>` : ''}
  <path d="M14 120 Q18 86 60 82 Q102 86 106 120Z" fill="${roupa}"/>
  <path d="M46 84 L60 104 L74 84" fill="${escurecer(roupa, .7)}"/>
  <path d="M50 84 L60 96 L70 84" fill="${pele}"/>
  <rect x="52" y="66" width="16" height="20" rx="6" fill="${ps}"/>
  ${(v.cab === 2) ? `<path d="M30 80 Q26 50 36 40 L40 90Z M90 80 Q94 50 84 40 L80 90Z" fill="${cs}"/>` : ''}
  <ellipse cx="60" cy="50" rx="23" ry="26" fill="${pele}"/>
  <ellipse cx="37" cy="52" rx="4" ry="6" fill="${ps}"/><ellipse cx="83" cy="52" rx="4" ry="6" fill="${ps}"/>
  <ellipse cx="51" cy="52" rx="3.2" ry="3.8" fill="#18120e"/><ellipse cx="69" cy="52" rx="3.2" ry="3.8" fill="#18120e"/>
  <circle cx="52" cy="51" r="1" fill="#fff"/><circle cx="70" cy="51" r="1" fill="#fff"/>
  <path d="M46 45 L56 46 M64 46 L74 45" stroke="${cs}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M60 54 L58 61 L62 61" stroke="${ps}" stroke-width="1.6" fill="none"/>
  <path d="M53 67 Q60 ${p.papel === 'atacante' ? 71 : 69} 67 67" stroke="#6a2f25" stroke-width="2" fill="none" stroke-linecap="round"/>
  ${p.estilo === 'espada' || p.estilo === 'espada2' ? `<path d="M72 40 L80 62" stroke="#c94a3a" stroke-width="1.6"/>` : ''}
  ${cabelos}${chapeus[v.chapeu] || ''}
  ${p.estilo ? Arte.armaMini(p.estilo) : ''}
  </g><rect x="1" y="1" width="118" height="118" rx="14" fill="none" stroke="${RAR[tierDe(p.id)].cor}" stroke-width="3"/></svg>`;
};
Arte.armaMini = function (e) {
  if (e === 'espada' || e === 'espada2') return `<g transform="translate(92 60) rotate(-30)"><rect x="-2" y="-30" width="4" height="50" fill="#dfe7ef"/><rect x="-8" y="18" width="16" height="4" fill="#c9a24a"/><rect x="-2" y="22" width="4" height="12" fill="#5a3a22"/></g>${e === 'espada2' ? `<g transform="translate(26 60) rotate(30)"><rect x="-2" y="-30" width="4" height="50" fill="#dfe7ef"/><rect x="-8" y="18" width="16" height="4" fill="#c9a24a"/><rect x="-2" y="22" width="4" height="12" fill="#5a3a22"/></g>` : ''}`;
  if (e === 'tiro') return `<g transform="translate(90 96) rotate(-20)"><rect x="-14" y="-4" width="26" height="7" rx="2" fill="#4a4a52"/><path d="M-14 0 L-22 12 L-14 12 L-8 2Z" fill="#6b4a2a"/></g>`;
  if (e === 'arpao') return `<g transform="translate(96 70) rotate(-15)"><rect x="-1.5" y="-40" width="3" height="80" fill="#7a5a3a"/><path d="M0 -50 L6 -38 L0 -40 L-6 -38Z" fill="#c7d2db"/></g>`;
  if (e === 'punho') return `<g transform="translate(96 100)"><circle r="10" fill="#c98a5a"/><path d="M-8 -3 H8 M-8 3 H8" stroke="#7a4a2a" stroke-width="1.5"/><rect x="-10" y="-11" width="20" height="5" rx="2" fill="#8a2a2a"/></g>`;
  return '';
};

// Inimigos
Arte.inimigo = function (tipo, tam = 120) {
  const E = INIMIGOS[tipo]; if (E.imagem) return `<img src="${esc(E.imagem)}" alt="${esc(E.nome)}" width="${tam}" height="${tam}">`;
  const c = E.cor, s = escurecer(c, .65), o = E.chefe ? `<path d="M40 16 L48 28 L60 12 L72 28 L80 16 L78 34 H42Z" fill="#ffc53d" stroke="#7a5a10" stroke-width="1.5"/>` : '';
  const corpos = {
    pirata: `<path d="M22 118 Q26 80 60 76 Q94 80 98 118Z" fill="${c}"/><ellipse cx="60" cy="52" rx="22" ry="25" fill="#c99a74"/><path d="M38 40 Q60 10 82 40 Q70 32 60 34 Q50 32 38 40Z" fill="${s}"/><rect x="44" y="47" width="12" height="8" rx="3" fill="#111"/><path d="M40 47 L80 44" stroke="#111" stroke-width="2"/><circle cx="69" cy="52" r="3" fill="#111"/><path d="M50 66 Q60 62 70 66" stroke="#4a2a1a" stroke-width="2.4" fill="none"/><path d="M44 62 Q60 86 76 62 Q70 74 60 74 Q50 74 44 62Z" fill="${s}"/>`,
    caranguejo: `<ellipse cx="60" cy="74" rx="36" ry="24" fill="${c}"/><ellipse cx="60" cy="68" rx="28" ry="14" fill="${escurecer(c, 1.15)}"/><path d="M26 70 Q8 50 16 34 Q26 42 22 52 Q32 46 30 36 Q40 50 30 64Z" fill="${c}"/><path d="M94 70 Q112 50 104 34 Q94 42 98 52 Q88 46 90 36 Q80 50 90 64Z" fill="${c}"/><g stroke="${s}" stroke-width="4" stroke-linecap="round"><path d="M32 88 L18 104 M40 94 L30 110 M88 88 L102 104 M80 94 L90 110"/></g><circle cx="50" cy="54" r="5" fill="#fff"/><circle cx="70" cy="54" r="5" fill="#fff"/><circle cx="50" cy="54" r="2.4" fill="#111"/><circle cx="70" cy="54" r="2.4" fill="#111"/>`,
    enguia: `<path d="M20 110 Q10 70 40 70 Q70 70 60 44 Q52 22 80 20 Q102 20 98 42 Q94 58 78 52" fill="none" stroke="${c}" stroke-width="18" stroke-linecap="round"/><path d="M20 110 Q10 70 40 70 Q70 70 60 44" fill="none" stroke="${escurecer(c, 1.3)}" stroke-width="4" stroke-dasharray="2 8"/><circle cx="88" cy="30" r="3.5" fill="#fff36b"/><path d="M96 40 L104 46 L94 46Z" fill="#fff"/>`,
    polvo: `<ellipse cx="60" cy="46" rx="30" ry="30" fill="${c}"/>${[0,1,2,3,4,5].map(i => `<path d="M${36 + i * 10} 66 Q${28 + i * 12} 96 ${22 + i * 15} 114" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="48" cy="50" r="7" fill="#ffe46b"/><circle cx="72" cy="50" r="7" fill="#ffe46b"/><rect x="46" y="46" width="4" height="9" fill="#111"/><rect x="70" y="46" width="4" height="9" fill="#111"/><g fill="${s}"><circle cx="50" cy="30" r="4"/><circle cx="68" cy="26" r="3"/></g>`,
    tubarao: `<path d="M8 76 Q40 40 92 56 L116 42 L108 70 L116 96 L92 82 Q40 104 8 76Z" fill="${c}"/><path d="M8 76 Q40 92 92 82 Q50 96 8 76Z" fill="#dfe8ec"/><path d="M52 50 L60 24 L74 52Z" fill="${s}"/><circle cx="26" cy="68" r="3" fill="#111"/><path d="M14 80 L18 76 L22 82 L26 77 L30 83 L34 78" stroke="#fff" stroke-width="2" fill="none"/>`,
    esqueleto: `<path d="M30 118 L36 84 Q60 76 84 84 L90 118Z" fill="#3a4a4a"/><g stroke="${c}" stroke-width="3"><path d="M44 92 H76 M44 100 H76 M46 108 H74"/></g><path d="M38 52 Q38 22 60 22 Q82 22 82 52 Q82 66 72 70 L70 78 H50 L48 70 Q38 66 38 52Z" fill="${c}"/><circle cx="50" cy="50" r="7" fill="#0d1a1a"/><circle cx="70" cy="50" r="7" fill="#0d1a1a"/><circle cx="50" cy="50" r="2" fill="#7ff0d8"/><circle cx="70" cy="50" r="2" fill="#7ff0d8"/><path d="M57 62 L60 56 L63 62Z" fill="#0d1a1a"/><path d="M52 72 V78 M56 72 V78 M60 72 V78 M64 72 V78 M68 72 V78" stroke="#0d1a1a" stroke-width="1.4"/><path d="M34 34 Q60 6 86 34 L80 30 Q60 18 40 30Z" fill="#1a1a1a"/>`
  };
  return `<svg class="inim" viewBox="0 0 120 120" width="${tam}" height="${tam}" role="img" aria-label="${esc(E.nome)}">${corpos[E.corpo]}${o}</svg>`;
};

// Barco: muda conforme as melhorias (velas, canhões, casco, carranca).
Arte.navio = function (b, tam = 300) {
  const casco = ['#6b4423', '#7a4e2a', '#5a3a26', '#3d2a1e'][Math.min(3, Math.floor(b.casco / 8))];
  const faixa = b.casco >= 10 ? '#c9a24a' : '#8a6a40';
  const mastros = b.velas >= 10 ? 3 : b.velas >= 4 ? 2 : 1;
  const vela = b.velas >= 12 ? '#f6e6c8' : '#e8dcc0';
  const xs = [150, 95, 205].slice(0, mastros);
  const velas = xs.map((x, i) => { const h = i ? 70 : 95; return `<rect x="${x - 2}" y="${150 - h - 30}" width="4" height="${h + 34}" fill="#3a2a1a"/><path d="M${x - 34 + i * 6} ${150 - h - 18} Q${x} ${150 - h - 30} ${x + 34 - i * 6} ${150 - h - 18} Q${x + 42 - i * 6} ${150 - h / 2 - 16} ${x + 34 - i * 6} ${132} Q${x} ${126} ${x - 34 + i * 6} ${132} Q${x - 28 + i * 6} ${150 - h / 2 - 16} ${x - 34 + i * 6} ${150 - h - 18}Z" fill="${vela}" stroke="#b8a888"/>${!i ? `<circle cx="${x}" cy="${150 - h / 2 - 20}" r="13" fill="#1d2a3a"/><path d="M${x - 7} ${150 - h / 2 - 22} L${x} ${150 - h / 2 - 30} L${x + 7} ${150 - h / 2 - 22} L${x} ${150 - h / 2 - 12}Z" fill="#ffc53d"/>` : ''}`; }).join('');
  const canhoes = Array.from({length:3 + Math.min(3, Math.floor(b.casco / 10))}, (_, i) => `<circle cx="${92 + i * 24}" cy="163" r="4" fill="#2a1a10" stroke="#8a6a40"/>`).join('') + (b.cozinha > 0 ? `<rect x="222" y="124" width="9" height="26" fill="#3a3a3a"/><circle cx="228" cy="114" r="6" fill="#ffffff55"/><circle cx="236" cy="104" r="8" fill="#ffffff33"/>` : '');
  const carr = b.carranca > 0 ? `<path d="M262 146 Q284 140 282 122 Q276 130 266 128Z" fill="${b.carranca >= 10 ? '#ffc53d' : '#c9a24a'}"/>` : '';
  return `<svg class="navio" viewBox="0 0 300 220" width="${tam}" role="img" aria-label="Seu barco">
  <path d="M40 150 H262 Q258 188 224 194 H78 Q46 188 40 150Z" fill="${casco}" stroke="#2a1a10" stroke-width="2"/>
  <path d="M44 158 H258" stroke="${faixa}" stroke-width="4"/>${canhoes}
  <path d="M40 150 L30 132 H70 L66 150Z" fill="${escurecer(casco, 1.15)}"/>
  ${b.porao > 0 ? `<rect x="40" y="120" width="30" height="12" fill="${escurecer(casco, 1.25)}"/>` : ''}
  ${velas}${carr}
  <path d="M0 200 Q25 190 50 200 T100 200 T150 200 T200 200 T250 200 T300 200 V220 H0Z" fill="#1d6fa0" opacity=".9"/>
  </svg>`;
};

// Ilha no mapa (forma gerada a partir do índice, sempre igual).
Arte.ilha = function (i, cor, raio = 34) {
  let s = i * 9301 + 49297; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const pts = Array.from({length:10}, (_, k) => { const a = k / 10 * Math.PI * 2, d = raio * (.7 + r() * .45); return [Math.cos(a) * d, Math.sin(a) * d * .72]; });
  const path = 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') + 'Z';
  const arv = Array.from({length:3}, () => `<circle cx="${(r() - .5) * raio}" cy="${(r() - .6) * raio * .5}" r="${4 + r() * 4}" fill="#2f7a3a"/>`).join('');
  return `<path d="${path}" fill="#e9d29a" transform="scale(1.18)" opacity=".85"/><path d="${path}" fill="${cor}"/>${arv}`;
};

// Ícone do poder (pequeno, para cartas e listas)
Arte.iconePoder = function (k, tam = 22) {
  const P = PODERES[k];
  const formas = {
    projetil:`<circle cx="12" cy="12" r="6" fill="${P.cor}"/><path d="M2 14 Q6 12 8 12" stroke="${P.cor2}" stroke-width="2"/>`,
    raio:`<path d="M13 2 L6 13 H11 L9 22 L18 9 H13Z" fill="${P.cor}"/>`,
    onda:`<circle cx="12" cy="12" r="3" fill="${P.cor}"/><circle cx="12" cy="12" r="7" fill="none" stroke="${P.cor}" stroke-width="1.6"/><circle cx="12" cy="12" r="10.5" fill="none" stroke="${P.cor2}" stroke-width="1.2"/>`,
    corte:`<path d="M3 20 Q12 4 21 3 Q14 12 3 20Z" fill="${P.cor}"/>`,
    impacto:`<path d="M12 2 L14 9 L21 8 L16 13 L20 20 L12 16 L4 20 L8 13 L3 8 L10 9Z" fill="${P.cor}"/>`,
    espinhos:`<path d="M2 21 L6 8 L9 21 L12 3 L15 21 L18 10 L22 21Z" fill="${P.cor}"/>`,
    nuvem:`<circle cx="8" cy="13" r="5" fill="${P.cor}"/><circle cx="14" cy="10" r="6" fill="${P.cor}"/><circle cx="17" cy="15" r="4" fill="${P.cor2}"/>`,
    garra:`<path d="M5 3 Q9 12 6 21 M11 3 Q15 12 12 21 M17 3 Q21 12 18 21" stroke="${P.cor}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    corrente:`<path d="M3 21 L18 6" stroke="${P.cor2}" stroke-width="2"/><path d="M15 3 L21 3 L21 9Z" fill="${P.cor}"/>`,
    esfera:`<circle cx="12" cy="12" r="9" fill="${P.cor2}"/><circle cx="12" cy="12" r="6" fill="${P.cor}"/>`
  };
  return `<svg class="icp" viewBox="0 0 24 24" width="${tam}" height="${tam}" aria-hidden="true">${formas[P.anim]}</svg>`;
};
