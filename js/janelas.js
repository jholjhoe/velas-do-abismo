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
// Ícones ilustrados do HUD superior (mesmo traço em todos: contorno escuro, metal claro "a", sombra "b", brilho "h").
// As cores vêm de variáveis CSS (--ic-a/-b/-h/-o), então os estados do botão (normal, hover, selecionado) mudam o tom.
const svgTopo = (corpo, vb = 32, estilo = '') => `<svg class="ic-topo" viewBox="0 0 ${vb} ${vb}" aria-hidden="true"${estilo ? ` style="${estilo}"` : ''}>${corpo}</svg>`;
const ICT = {
  personagem: '<path class="b" d="M6 29c0-5.5 4.5-9 10-9s10 3.5 10 9z"/><circle class="a" cx="16" cy="14.6" r="5.2"/><path class="b" d="M4.5 11.6c3.5 1.4 19.5 1.4 23 0-1.6-1.3-3.4-1.6-5-1.4-.6-3.2-3.4-5.6-6.5-5.6S10.1 6.9 9.5 10.2c-1.6-.2-3.4.1-5 1.4z"/><path class="n" d="M12.6 21.6 16 25.4l3.4-3.8"/>',
  tripulacao: '<circle class="b" cx="8.5" cy="11" r="3.6"/><path class="b" d="M2 25c0-4 3-6.5 6.5-6.5S15 21 15 25z"/><circle class="b" cx="23.5" cy="11" r="3.6"/><path class="b" d="M17 25c0-4 3-6.5 6.5-6.5S30 21 30 25z"/><circle class="a" cx="16" cy="13.4" r="4.4"/><path class="a" d="M8.5 29c0-4.6 3.4-7.6 7.5-7.6s7.5 3 7.5 7.6z"/><path class="b" d="M11.4 11.8h9.2c-.4-1.6-2.3-3.4-4.6-3.4s-4.2 1.8-4.6 3.4z"/>',
  mochila: '<path class="a" d="M9 12c-3 4-3.6 10-2 13.6C8.4 28.4 12 29 16 29s7.6-.6 9-3.4c1.6-3.6 1-9.6-2-13.6z"/><path class="b" d="M11 12.5 9.5 8.5c2-1.6 4.2-2.2 6.5-2.2s4.5.6 6.5 2.2L21 12.5z"/><path class="n" d="M9.5 12.5h13"/><path class="b" d="M12.8 17.6h6.4v5.6h-6.4z"/><path class="h" d="M10.2 15.5c-.9 2-1.2 4.6-.6 6.8" style="fill:none;stroke:var(--ic-h)"/>',
  habilidades: '<path class="b" d="M16 2.6l2.3 4.6 5-1.5-1.5 5 4.6 2.3-4.6 2.3 1.5 5-5-1.5L16 23.4l-2.3-4.6-5 1.5 1.5-5L5.6 13l4.6-2.3-1.5-5 5 1.5z"/><path class="a" d="M18.2 5.5 10.6 17.6h5.3l-1.9 10.6 8.6-13.2h-5.3z"/>',
  equipamentos: '<path class="b" d="M16 6.5c3 1.8 6 2.5 9 2.5v6.5c0 6.2-4 10.6-9 12.5-5-1.9-9-6.3-9-12.5V9c3 0 6-.7 9-2.5z"/><path class="a" d="M24.5 3.5 27.8 3.2l-.3 3.3L14 20l-2.5-2.5z"/><path class="a" d="M9 16.2 10.2 15l6.8 6.8-1.2 1.2z"/><path class="b" d="M11.5 20.5 7 25l1.3 1.3 4.5-4.5z"/><circle class="a" cx="6.6" cy="26.6" r="1.5"/>',
  mapa: '<path class="a" d="M4.5 7.5 11.5 5l9 3 7-2.5v19l-7 2.5-9-3-7 2.5z"/><path class="b" d="M11.5 5v19l9 3V8z"/><path class="n" d="M7.5 20.5c2-1.2 3-3 5.5-3s3.6 2 6.2 1.4" style="stroke-dasharray:1.6 1.6"/><path class="n" d="M21.3 10.6l3.2 3.2m0-3.2-3.2 3.2" style="stroke:#9a2a14;stroke-width:1.9"/>',
  mar: '<path class="n" d="M16 2.8v26.4M2.8 16h26.4M6.7 6.7l18.6 18.6M25.3 6.7 6.7 25.3" style="stroke-width:3.4"/><path class="n" d="M16 2.8v26.4M2.8 16h26.4M6.7 6.7l18.6 18.6M25.3 6.7 6.7 25.3" style="stroke:var(--ic-a);stroke-width:1.6"/><path class="b" fill-rule="evenodd" d="M16 6a10 10 0 1 0 0 20 10 10 0 1 0 0-20zm0 3.2a6.8 6.8 0 1 1 0 13.6 6.8 6.8 0 1 1 0-13.6z"/><circle class="a" cx="16" cy="16" r="3.1"/><g class="a"><circle cx="16" cy="2.9" r="1.7"/><circle cx="16" cy="29.1" r="1.7"/><circle cx="2.9" cy="16" r="1.7"/><circle cx="29.1" cy="16" r="1.7"/><circle cx="6.7" cy="6.7" r="1.7"/><circle cx="25.3" cy="25.3" r="1.7"/><circle cx="25.3" cy="6.7" r="1.7"/><circle cx="6.7" cy="25.3" r="1.7"/></g>',
  auto: '<path class="a" d="M10 6.5h12c0 5-6 7-6 9.5s6 4.5 6 9.5H10c0-5 6-7 6-9.5s-6-4.5-6-9.5z"/><path class="b" d="M12.6 25.5c0-2.2 3.4-3.2 3.4-5 0 1.8 3.4 2.8 3.4 5zM13 10.2h6c-.5 1.6-3 2.6-3 3.6 0-1-2.5-2-3-3.6z"/><path class="b" d="M7.5 3.8h17v2.7h-17zM7.5 25.5h17v2.7h-17z"/>',
  taverna: '<path class="n" d="M21 12.6h3a2.6 2.6 0 0 1 2.6 2.6v4.6a2.6 2.6 0 0 1-2.6 2.6h-3" style="stroke-width:4.2"/><path class="n" d="M21 12.6h3a2.6 2.6 0 0 1 2.6 2.6v4.6a2.6 2.6 0 0 1-2.6 2.6h-3" style="stroke:var(--ic-b);stroke-width:2"/><path class="a" d="M7 10h14v18H7z"/><path class="b" d="M7 14h14v2.2H7zM7 23.2h14v2.2H7z"/><path class="h" d="M5.8 11c-1.6-2.6.5-5.2 3.1-4.6.8-2.1 3.5-2.7 5.1-1.2 1.6-1.5 4.5-1 5.1 1.2 2.6-.5 4.1 2.1 2.7 4.6z"/>',
  estaleiro: '<path class="b" d="M3.5 19.5h25l-3.8 6.8H7.3z"/><path class="n" d="M16 3.2v16.3"/><path class="a" d="M17.2 5c4.6 3 7.2 8.2 7.2 12.8h-7.2z"/><path class="a" d="M14.8 7.8c-3.1 2.6-5.2 6.1-5.2 10h5.2z"/><path class="n" d="M2.5 29c2.2.9 4.4.9 6.6 0s4.4-.9 6.6 0 4.4.9 6.6 0 4.4-.9 6.6 0" style="stroke:var(--ic-a)"/>',
  config: '<path class="b" fill-rule="evenodd" d="M25.8 14.0 L28.9 14.3 L28.9 17.7 L25.8 18.0 L25.2 19.8 L24.3 21.5 L26.3 23.9 L23.9 26.3 L21.5 24.3 L19.8 25.2 L18.0 25.8 L17.7 28.9 L14.3 28.9 L14.0 25.8 L12.2 25.2 L10.5 24.3 L8.1 26.3 L5.7 23.9 L7.7 21.5 L6.8 19.8 L6.2 18.0 L3.1 17.7 L3.1 14.3 L6.2 14.0 L6.8 12.2 L7.7 10.5 L5.7 8.1 L8.1 5.7 L10.5 7.7 L12.2 6.8 L14.0 6.2 L14.3 3.1 L17.7 3.1 L18.0 6.2 L19.8 6.8 L21.5 7.7 L23.9 5.7 L26.3 8.1 L24.3 10.5 L25.2 12.2Z M16 11.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 1 0 0-9.6z"/><circle class="a" cx="16" cy="16" r="7.4" fill-rule="evenodd" style="fill:none;stroke:var(--ic-a);stroke-width:1.4"/>',
  ancora: '<circle class="n" cx="16" cy="6" r="2.6" style="stroke:var(--ic-a);stroke-width:2"/><path class="n" d="M16 8.6v19M10.5 12.5h11" style="stroke:var(--ic-a);stroke-width:2.2"/><path class="n" d="M5.5 18.5c.8 5.5 5.2 9 10.5 9s9.7-3.5 10.5-9" style="stroke:var(--ic-a);stroke-width:2.2"/><path class="a" d="M3.4 20.6 5.5 16.4l2.6 3.8zM28.6 20.6l-2.1-4.2-2.6 3.8z"/>',
  // leme com caveira e ossos cruzados (peça central) e flâmula pirata das pontas: desenhos próprios, genéricos
  leme: '<g class="n" style="stroke:#2a1708;stroke-width:4.4"><path d="M32 2v44M10 24h44M16.4 8.4l31.2 31.2M47.6 8.4 16.4 39.6"/></g><g class="n" style="stroke:#a8753a;stroke-width:2.4"><path d="M32 2v44M10 24h44M16.4 8.4l31.2 31.2M47.6 8.4 16.4 39.6"/></g><g style="fill:#c9944a"><circle cx="32" cy="2.6" r="2.4"/><circle cx="32" cy="45.4" r="2.4"/><circle cx="10.4" cy="24" r="2.4"/><circle cx="53.6" cy="24" r="2.4"/><circle cx="16.6" cy="8.6" r="2.4"/><circle cx="47.4" cy="39.4" r="2.4"/><circle cx="47.4" cy="8.6" r="2.4"/><circle cx="16.6" cy="39.4" r="2.4"/></g><path fill-rule="evenodd" style="fill:#8a5a2a" d="M32 8a16 16 0 1 0 0 32 16 16 0 1 0 0-32zm0 4.2a11.8 11.8 0 1 1 0 23.6 11.8 11.8 0 1 1 0-23.6z"/><path class="n" style="stroke:#e2b45e;stroke-width:1" d="M32 9.6a14.4 14.4 0 1 1 0 28.8 14.4 14.4 0 1 1 0-28.8z"/><circle style="fill:#13243d" cx="32" cy="24" r="11.4"/><path class="n" style="stroke:#f3ead2;stroke-width:2.6" d="M25 30.5l14-9M25 21.5l14 9"/><g style="fill:#f3ead2"><circle cx="24.6" cy="21.2" r="1.6"/><circle cx="39.4" cy="21.2" r="1.6"/><circle cx="24.6" cy="30.8" r="1.6"/><circle cx="39.4" cy="30.8" r="1.6"/></g><path style="fill:#f6efdc" d="M32 15.6c-4.3 0-7 2.9-7 6.4 0 2.2 1.1 3.6 2.6 4.4v2.2h8.8v-2.2c1.5-.8 2.6-2.2 2.6-4.4 0-3.5-2.7-6.4-7-6.4z"/><g style="fill:#1a1208;stroke:none"><ellipse cx="29.3" cy="22.2" rx="1.8" ry="2"/><ellipse cx="34.7" cy="22.2" rx="1.8" ry="2"/><path d="M32 24.4l-1 1.8h2z"/><path d="M29.6 27.2h.9v1.4h-.9zM31.55 27.2h.9v1.4h-.9zM33.5 27.2h.9v1.4h-.9z"/></g>',
  flamula: '<path class="n" style="stroke:#3a2408;stroke-width:3" d="M4 4v42"/><path class="n" style="stroke:#d9ab52;stroke-width:1.6" d="M4 4v42"/><circle style="fill:#f0c766" cx="4" cy="3.2" r="2.4"/><path style="fill:#b3202a" d="M5.4 7h17v26l-8.5-5.4L5.4 33z"/><path class="n" style="stroke:#6e0f16;stroke-width:1.2" d="M5.4 7h17v26l-8.5-5.4L5.4 33z"/><path class="n" style="stroke:#f3ead2;stroke-width:1.5" d="M9.4 22.6l8-5.2M9.4 17.4l8 5.2"/><path style="fill:#f3ead2" d="M13.4 11.2c-2.2 0-3.6 1.5-3.6 3.3 0 1.1.6 1.9 1.3 2.3v1.1h4.6v-1.1c.7-.4 1.3-1.2 1.3-2.3 0-1.8-1.4-3.3-3.6-3.3z"/><g style="fill:#2a0a0c"><circle cx="12.1" cy="14.6" r=".9"/><circle cx="14.7" cy="14.6" r=".9"/></g>',
  cordas: '<path class="n" style="stroke:#5a3c18;stroke-width:4.6" d="M4 20C40 4 86 22 126 10M296 20C260 4 214 22 174 10"/><path class="n" style="stroke:#d8b276;stroke-width:3;stroke-dasharray:2.2 1.4" d="M4 20C40 4 86 22 126 10M296 20C260 4 214 22 174 10"/><g style="fill:#e8c26a;stroke:#3a2408;stroke-width:1"><circle cx="4" cy="20" r="2.6"/><circle cx="296" cy="20" r="2.6"/></g>',
  rosa: '<circle class="b" cx="16" cy="16" r="13.5"/><circle class="n" cx="16" cy="16" r="11" style="stroke:var(--ic-a);stroke-width:.9;stroke-dasharray:1 1.6"/><path class="a" d="M16 3.2 18 14 16 16 14 14zM16 28.8 14 18 16 16 18 18z"/><path class="h" d="M3.2 16 14 14 16 16 14 18zM28.8 16 18 18 16 16 18 14z"/><path class="b" d="M16 3.2 18 14 16 16zM16 28.8 14 18 16 16z" style="fill:var(--ic-b);opacity:.55"/><circle class="a" cx="16" cy="16" r="1.8"/>'
};
// Ícones dos recursos (mesmo traço, cores próprias de cada um).
const ICR = {
  dob: {c:'--ic-a:#ffd75e;--ic-b:#c48a1c;--ic-h:#fff3b8', s:'<circle class="a" cx="12" cy="12" r="9.3"/><circle class="b" cx="12" cy="12" r="6.6"/><path class="n" d="M12 7.6v8.2M9.6 9.8h4.8M8.4 13.4c.6 2.2 1.9 3.2 3.6 3.2s3-1 3.6-3.2" style="stroke:#fff3b8;stroke-width:1.3"/>'},
  per: {c:'--ic-a:#f2f7fb;--ic-b:#e5a0a8;--ic-h:#ffffff', s:'<defs><radialGradient id="gPerola" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#dfeaf2"/><stop offset="1" stop-color="#9fb6c6"/></radialGradient></defs><path class="b" d="M2.8 14.5c1.5 5.8 16.9 5.8 18.4 0-2.4 1.4-4.6 2-9.2 2s-6.8-.6-9.2-2z"/><circle class="a" cx="12" cy="11.4" r="6.6" style="fill:url(#gPerola)"/><ellipse class="h" cx="9.8" cy="9.2" rx="2" ry="1.3" style="stroke:none"/>'},
  mad: {c:'--ic-a:#c98a4a;--ic-b:#e6be86;--ic-h:#f5d9a8', s:'<rect class="a" x="2.5" y="5" width="17" height="6.4" rx="3.2"/><rect class="a" x="4.5" y="12.6" width="17" height="6.4" rx="3.2"/><ellipse class="b" cx="17.2" cy="8.2" rx="2.4" ry="3.2"/><ellipse class="b" cx="19.2" cy="15.8" rx="2.4" ry="3.2"/><path class="n" d="M6 8.2h6M8 15.8h6" style="stroke:#7a4a1e"/>'},
  fer: {c:'--ic-a:#e6edf2;--ic-b:#8796a3;--ic-h:#ffffff', s:'<path class="b" d="M2.5 18.5 5.6 10h12.8l3.1 8.5z"/><path class="a" d="M5.6 10 7.6 5.5h8.8l2 4.5z"/><path class="n" d="M8.2 14.2h7.6" style="stroke:#5a6570"/>'},
  lon: {c:'--ic-a:#f1e5c6;--ic-b:#c7b28a;--ic-h:#fffaf0', s:'<path class="a" d="M3 6h13.2v13H3z"/><ellipse class="b" cx="17.2" cy="12.5" rx="3.6" ry="6.6"/><ellipse class="n" cx="17.2" cy="12.5" rx="1.4" ry="2.6"/><path class="n" d="M5 9.4h8.6M5 12.6h8.6M5 15.8h8.6" style="stroke:#a58d62;stroke-dasharray:1.4 1.2"/>'}
};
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
// Peças decorativas do topo (âncoras nas pontas, rosa dos ventos central) e ícones dos recursos: desenhadas uma vez.
function desenharOrnamentosTopo() {
  document.querySelectorAll('.topo-cap').forEach(c => { if (!c.firstChild) c.innerHTML = `<svg class="ic-topo" viewBox="0 0 26 48" aria-hidden="true">${ICT.flamula}</svg>`; });
  const o = document.querySelector('.topo-emblema'); if (o && !o.firstChild) o.innerHTML = `<svg class="ic-topo cordas" viewBox="0 0 300 24" aria-hidden="true">${ICT.cordas}</svg><svg class="ic-topo leme" viewBox="0 0 64 48" aria-hidden="true">${ICT.leme}</svg>`;
  document.querySelectorAll('.recursos .rc').forEach(r => { const k = [...r.classList].find(c => ICR[c]), i = r.querySelector('i'); if (k && i && !i.firstChild) i.innerHTML = svgTopo(ICR[k].s, 24, ICR[k].c); });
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
    at.innerHTML = ATALHOS.map(A => `<button class="atalho" data-j="${A.k}" title="${A.t}${A.tecla ? ' (' + A.tecla + ')' : ''}" aria-label="${A.t}">${svgTopo(ICT[A.i] || ICJ[A.i])}<small class="at-rot" aria-hidden="true">${A.t}</small><span>${A.t}</span>${A.tecla ? `<kbd>${A.tecla}</kbd>` : ''}</button>`).join('');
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
