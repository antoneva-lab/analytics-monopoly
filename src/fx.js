// ───────── Графіка поля: значки, бейджі, фішки, анімації ─────────
const ICONS = {
  acq: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 6a8 8 0 0 1 0 12"/>',
  act: '<path d="M22 2 11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  mon: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.5-2.5-1.5"/><path d="M12 6.5V8"/><path d="M12 16v1.5"/>',
  ret: '<path d="M6 3v8a6 6 0 0 0 12 0V3h-4v8a2 2 0 0 1-4 0V3z"/><path d="M6 7h4"/><path d="M14 7h4"/>',
  exp: '<path d="M9 3h6"/><path d="M10 3v6L4.5 18.5A1.6 1.6 0 0 0 6 21h12a1.6 1.6 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
  pay: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/><path d="M6.5 15h4"/>',
  fraud: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
  perf: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h.01"/>',
  crm: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  start: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  treasury: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8"/><path d="M9.5 10v8"/><path d="M14.5 10v8"/><path d="M19 10v8"/><path d="M3 21h18"/>',
  audit: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  insight: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  fork: '<path d="M6 3v6a6 6 0 0 0 12 0V3"/><path d="M12 15v6"/><path d="M3 6l3-3 3 3"/><path d="M15 6l3-3 3 3"/>',
  hotfix: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 8.5h.01"/><path d="M15.5 8.5h.01"/><path d="M12 12h.01"/><path d="M8.5 15.5h.01"/><path d="M15.5 15.5h.01"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  chart: '<path d="M4 20V11"/><path d="M10 20V5"/><path d="M16 20v-7"/><path d="M3 20h18"/>',
  tax: '<path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5A3.8 3.8 0 0 1 17.5 18z"/><path d="M12 10.5v5"/><path d="M10 12.5h3a1 1 0 0 1 0 2h-2"/>',
  cheat: '<path d="M3 8c3-1.5 6-1.5 9 0 3-1.5 6-1.5 9 0v2c0 3.5-2.5 6-5 6s-4-1.5-4-3c0 1.5-1.5 3-4 3s-5-2.5-5-6z"/><path d="M7 11h2"/><path d="M15 11h2"/>',
  pit: '<ellipse cx="12" cy="18" rx="8.5" ry="3"/><path d="M12 3v10"/><path d="M8 9.5l4 4 4-4"/>',
};
// Окремий значок для кожної теми вулиці
const TOPIC_ICONS = {
  'CAC': '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M19 4v9"/><path d="M21 6.2c-.4-.8-1.2-1.2-2-1.2-1.1 0-2 .6-2 1.6s.9 1.3 2 1.6 2 .6 2 1.6-.9 1.7-2 1.7c-.9 0-1.7-.4-2.1-1.2"/>',
  'Окупність': '<path d="M6 3h12"/><path d="M6 21h12"/><path d="M7 3c0 4 4 6 5 9-1 3-5 5-5 9"/><path d="M17 3c0 4-4 6-5 9 1 3 5 5 5 9"/><path d="M9.5 18.5h5"/>',
  'Канали': '<circle cx="5" cy="12" r="2.2"/><path d="M7.2 12H11"/><path d="M11 12l5-6h4"/><path d="M11 12h9"/><path d="M11 12l5 6h4"/>',
  'Атрибуція': '<circle cx="5.5" cy="5.5" r="2.2"/><circle cx="18.5" cy="5.5" r="2.2"/><circle cx="12" cy="19" r="2.2"/><path d="M6.6 7.5 11 17"/><path d="M17.4 7.5 13 17"/>',
  'Реферали': '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9.5" r="2.5"/><path d="M2.5 19.5a5.5 5.5 0 0 1 11 0"/><path d="M14.5 19.5a3.8 3.8 0 0 1 7 -1.5"/>',
  'Воронка': '<path d="M3 4h18l-7 8.5v6L10 20.5v-8z"/>',
  'Онбординг': '<path d="M3 20h5v-5h5v-5h5V5h3"/><path d="M3 20v-3"/>',
  'Time to value': '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5"/><path d="M10 2.5h4"/><path d="M12 2.5V6"/><path d="M18.5 6.5l1.5-1.5"/>',
  'Aha-момент': '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/><path d="M19 17.5v3"/><path d="M17.5 19h3"/>',
  'Реєстрація': '<rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="M8 8h8"/><path d="M8 12h8"/><path d="M8 16h4.5"/>',
  'Знижка': '<path d="M18.5 5.5 5.5 18.5"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
  'ARPPU': '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11"/><path d="M15 13.5h2.5"/>',
  'Тарифи': '<path d="M12 3 2.5 7.5 12 12l9.5-4.5z"/><path d="M2.5 12 12 16.5l9.5-4.5"/><path d="M2.5 16.5 12 21l9.5-4.5"/>',
  'Пейвол': '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/><path d="M12 14.5v2.5"/>',
  'Тріал': '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12"/><path d="M12 8v12.5"/><path d="M12 8C10.5 5 7 4.5 7 6.5S10 8 12 8c2 0 5 .5 5-1.5S13.5 5 12 8z"/>',
  'Когорти': '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M3.5 9.5h17"/><path d="M3.5 15h17"/><path d="M9.5 3.5v17"/><path d="M15 3.5v17"/>',
  'Churn': '<path d="M13 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="M9.5 16l-4-4 4-4"/><path d="M5.5 12H15"/>',
  'LTV': '<path d="M7.5 8.5C5.5 8.5 4 10.1 4 12s1.5 3.5 3.5 3.5c3.5 0 5.5-7 9-7 2 0 3.5 1.6 3.5 3.5s-1.5 3.5-3.5 3.5c-3.5 0-5.5-7-9-7z"/>',
  'DAU/MAU': '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17"/><path d="M8 3v4"/><path d="M16 3v4"/><path d="M8 14.5h.01"/><path d="M12 14.5h.01"/><path d="M16 14.5h.01"/>',
  'Мікс каналів': '<path d="M11 4a8 8 0 1 0 9 9h-9z"/><path d="M14 2.5a7.5 7.5 0 0 1 7.5 7.5H14z"/>',
  'Значущість': '<path d="M3 19.5h18"/><path d="M3 18.5c4 0 5-12 9-12s5 12 9 12"/><path d="M16 13v6.5"/>',
  'Вибірка': '<circle cx="6" cy="7" r="2"/><circle cx="12" cy="7" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="6" cy="14" r="2"/><circle cx="12" cy="14" r="2"/><path d="M15 19l2-2 4 4"/><circle cx="17" cy="15" r="2.5"/>',
  'Пастки': '<path d="M12 3.5 21.5 20H2.5z"/><path d="M12 10v4.5"/><path d="M12 17.2h.01"/>',
  'MDE': '<path d="M3 16.5 16.5 3l4.5 4.5L7.5 21z"/><path d="M7 12.5l2 2"/><path d="M10 9.5l2 2"/><path d="M13 6.5l2 2"/>',
  'Новизна': '<path d="M12 2.5l2.4 2 3.1-.3.6 3 2.6 1.8-1.3 2.9 1.3 2.9-2.6 1.8-.6 3-3.1-.3-2.4 2-2.4-2-3.1.3-.6-3-2.6-1.8L4.6 12 3.3 9.1l2.6-1.8.6-3 3.1.3z"/><path d="M12 8.5v4"/><path d="M12 15.3h.01"/>',
  'Approval rate': '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 10"/>',
  'Каскад': '<rect x="3" y="3" width="7.5" height="5" rx="1.5"/><rect x="8.5" y="10" width="7.5" height="5" rx="1.5"/><rect x="14" y="17" width="7" height="4.5" rx="1.5"/><path d="M6.5 8v4.5h2"/><path d="M12 15v4h2"/>',
  '3-D Secure': '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 5.5h3"/><path d="M9.5 12.5l2 2 3-3.5"/>',
  'Ретраї': '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 3.5v5h-5"/>',
  'Комісії': '<path d="M5 3h14v18l-2.3-1.5L14.3 21 12 19.5 9.7 21l-2.4-1.5L5 21z"/><path d="M9 8h6"/><path d="M9 12h6"/><path d="M9 16h3"/>',
  'Chargeback ratio': '<rect x="2.5" y="6" width="19" height="13" rx="2.5"/><path d="M15.5 12.5H9"/><path d="M11.5 10 9 12.5l2.5 2.5"/>',
  'Фрод-правило': '<path d="M4 7h9"/><path d="M18.5 7H20"/><circle cx="15.5" cy="7" r="2.5"/><path d="M4 17h2"/><path d="M11 17h9"/><circle cx="8.5" cy="17" r="2.5"/>',
  'Card testing': '<rect x="2.5" y="5" width="13" height="9" rx="2"/><rect x="8.5" y="10" width="13" height="9" rx="2"/><path d="M8.5 13.5h13"/>',
  'Velocity': '<path d="M3.5 18a8.5 8.5 0 1 1 17 0"/><path d="M12 18l4.5-5.5"/><path d="M6.5 13h.01"/><path d="M8 9h.01"/><path d="M12 7.5h.01"/>',
  'Friendly fraud': '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.2 2.1 1.8 3.5 1.8s2.5-.6 3.5-1.8"/><path d="M9 9.5h.01"/><path d="M14 9.5h2"/>',
  'ROAS': '<path d="M3 17.5l6-6 4 4 8-8"/><path d="M15 7.5h6v6"/>',
  'Креативи': '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="M21 15.5l-5-5-9.5 9.5"/>',
  'Граничний CPI': '<path d="M4.5 20.5v-6"/><path d="M9.5 20.5v-8"/><path d="M14.5 20.5v-5"/><path d="M19.5 20.5v-3"/><path d="M3 7.5h3"/><path d="M8.5 7.5h3"/><path d="M14 7.5h3"/><path d="M19.5 7.5H21"/>',
  'CPM': '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  'Інкрементальність': '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8"/><path d="M8 12h8"/>',
  'Holdout': '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17"/><path d="M15 8.5h3"/><path d="M15 12h3.5"/><path d="M15 15.5h3"/>',
  'Пуші': '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  'Реактивація': '<path d="M3 12h4l2.5-5.5 4 11 2.5-5.5h5"/>',
  'Email': '<circle cx="12" cy="12" r="3.8"/><path d="M15.8 8.5v4.8a2.6 2.6 0 0 0 5.2 0V12a9 9 0 1 0-3.5 7.1"/>',
  'Сегменти': '<circle cx="9" cy="9.5" r="5.5"/><circle cx="15" cy="9.5" r="5.5"/><circle cx="12" cy="14.5" r="5.5"/>',
};
for (const k in TOPIC_ICONS) ICONS['t:' + k] = TOPIC_ICONS[k];
// Тони п'яти слотів поля: основний, темний, тінь символу
const TONES = {
  s0: ['#16365A', '#0A1E33', '#061423'], s1: ['#1F5D8C', '#123E62', '#0B2A44'], s2: ['#4A8DBA', '#2E6D99', '#1D4F74'],
  s3: ['#6FA6C6', '#4E86A8', '#2F6587'], s4: ['#5B6B7A', '#3E4B58', '#2A343E'],
  red: ['#D62839', '#A3121F', '#7A0B15'], ice: ['#EDF4F9', '#D3E3EE', '#B8CFDF'],
};

function boardDefs() {
  let g = '';
  for (const [k, [m, d]] of Object.entries(TONES)) g += `<linearGradient id="bg-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m}"/><stop offset="1" stop-color="${d}" stop-opacity="0.92"/></linearGradient>`;
  g += '<linearGradient id="gl-w" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="24"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EEF3F7"/></linearGradient>';
  g += '<linearGradient id="gl-b" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="24"><stop offset="0" stop-color="#2D72A8"/><stop offset="1" stop-color="#14456E"/></linearGradient>';
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${g}</defs></svg>`;
}

function badge(icon, tone, cls = '') {
  const [, d, s] = TONES[tone];
  const light = tone !== 'ice';
  const paths = ICONS[icon];
  return `<svg class="badge ${cls}" viewBox="0 0 48 48" aria-hidden="true">`
    + `<ellipse cx="24" cy="44.5" rx="17" ry="3.2" fill="${d}" opacity="0.25"/>`
    + `<rect x="3" y="4.5" width="42" height="40" rx="13" fill="${d}"/>`
    + `<rect x="3" y="2" width="42" height="40" rx="13" fill="url(#bg-${tone})"/>`
    + `<g transform="translate(12 11.6)" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6">`
    + `<g stroke="${light ? s : '#B8CFDF'}" stroke-opacity="0.6" transform="translate(0 1.2)">${paths}</g>`
    + `<g stroke="url(#${light ? 'gl-w' : 'gl-b'})">${paths}</g></g></svg>`;
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map((c) => c.toString(16).padStart(2, '0')).join('');
}

// Пішак: матове тіло з м'яким об'ємом
function pawnSVG(color, k) {
  const id = 'pw' + k, hl = shade(color, 0.28), dk = shade(color, -0.35), dd = shade(color, -0.55);
  return `<svg viewBox="0 0 40 54" aria-hidden="true">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${hl}"/><stop offset="0.45" stop-color="${color}"/><stop offset="1" stop-color="${dk}"/></linearGradient>
<radialGradient id="${id}h" cx="0.38" cy="0.34" r="0.7"><stop offset="0" stop-color="${hl}"/><stop offset="0.55" stop-color="${color}"/><stop offset="1" stop-color="${dk}"/></radialGradient></defs>
<ellipse cx="20" cy="47.5" rx="15" ry="5" fill="${dd}"/>
<path d="M5 46.5c0-3.4 6.7-6 15-6s15 2.6 15 6c0 .6-.2 1-.5 1.5H5.5C5.2 47.5 5 47 5 46.5z" fill="url(#${id})"/>
<path d="M12.5 41.5c1.2-6.5 3.6-10.5 4.6-14.2h5.8c1 3.7 3.4 7.7 4.6 14.2z" fill="url(#${id})"/>
<ellipse cx="20" cy="27.3" rx="7.4" ry="2.4" fill="url(#${id})"/>
<ellipse cx="20" cy="26.6" rx="7.4" ry="2.1" fill="${hl}" opacity="0.5"/>
<circle cx="20" cy="15.5" r="9" fill="url(#${id}h)"/>
</svg>`;
}

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const Tokens = (() => {
  let layer = null, board = null, busy = 0;
  const pawns = [];
  let onResize = null;

  function cellEl(i) { return board && board.querySelector(`[data-i="${i}"]`); }
  function size() { const c = cellEl(1); return c ? Math.max(14, Math.min(44, c.offsetWidth * 0.38)) : 24; }
  const OFF = { 1: [[0, 0]], 2: [[-0.5, 0], [0.5, 0]], 3: [[-0.8, 0], [0.8, 0], [0, -0.22]], 4: [[-0.55, 0], [0.55, 0], [-0.9, -0.3], [0.9, -0.3]], 5: [[-0.8, 0], [0, 0], [0.8, 0], [-0.4, -0.3], [0.4, -0.3]], 6: [[-0.8, 0], [0, 0], [0.8, 0], [-0.8, -0.3], [0, -0.3], [0.8, -0.3]] };
  // Дорога: жолоб між клітинками й центром. Фішка стоїть на «зупинці» навпроти своєї клітинки.
  function road() {
    const ce = board && board.querySelector('.center'), t = cellEl(19), bt = cellEl(1), l = cellEl(10), r = cellEl(28);
    if (!ce || !t || !bt || !l || !r) return null;
    const top = (t.offsetTop + t.offsetHeight + ce.offsetTop) / 2, bottom = (bt.offsetTop + ce.offsetTop + ce.offsetHeight) / 2;
    const left = (l.offsetLeft + l.offsetWidth + ce.offsetLeft) / 2, right = (r.offsetLeft + ce.offsetLeft + ce.offsetWidth) / 2;
    return { top, bottom, left, right, w: ce.offsetTop - (t.offsetTop + t.offsetHeight) };
  }
  // Фішка стоїть посередині своєї картки; кілька фішок – рядком
  function anchor(cell) {
    const c = cellEl(cell); if (!c) return { x: 0, y: 0, ax: 'x' };
    // У кутах фішка стоїть над назвою клітинки, щоб не закривати її
    const corner = c.classList.contains('corner');
    return { x: c.offsetLeft + c.offsetWidth / 2, y: corner ? c.offsetTop + c.offsetHeight * 0.58 : c.offsetTop + c.offsetHeight / 2 + size() * 1.35 * 0.5, ax: 'x' };
  }
  function drawRoad() {
    const R = road(); if (!R || !board) return;
    let svg = board.querySelector('.road');
    if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'road'); svg.setAttribute('aria-hidden', 'true'); board.insertBefore(svg, layer); }
    const W = board.clientWidth, H = board.clientHeight, cw = R.w, rx = cw * 0.9;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const rect = (o, sw, col, op) => `<rect x="${R.left}" y="${R.top + o}" width="${R.right - R.left}" height="${R.bottom - R.top}" rx="${rx}" fill="none" stroke="${col}" stroke-width="${sw}" opacity="${op}"/>`;
    let pads = '';
    for (let i = 0; i < CELLS; i++) {
      const a = anchor(i), s = st.streets[i], corner = CORNERS.includes(i);
      const prx = cw * (corner ? 0.52 : 0.42), pry = cw * (corner ? 0.4 : 0.32);
      const ring = s ? TONES['s' + s.slot][0] : corner ? (i === 0 || i === AUDIT_POS ? '#D62839' : '#1F5D8C') : '#B8CFDF';
      pads += `<ellipse cx="${a.x}" cy="${a.y + pry * 0.35}" rx="${prx * 1.02}" ry="${pry}" fill="#9FB4C4" opacity="0.55"/>`
        + `<ellipse cx="${a.x}" cy="${a.y + pry * 0.16}" rx="${prx}" ry="${pry}" fill="#D7E2EB"/>`
        + `<ellipse cx="${a.x}" cy="${a.y}" rx="${prx}" ry="${pry}" fill="url(#pad)"/>`
        + `<ellipse cx="${a.x}" cy="${a.y}" rx="${prx * 0.78}" ry="${pry * 0.72}" fill="none" stroke="${ring}" stroke-width="${Math.max(1.5, cw * 0.07)}" stroke-opacity="0.85"/>`;
    }
    svg.innerHTML = `<defs><radialGradient id="pad" cx="0.5" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.7" stop-color="#F7FAFC"/><stop offset="1" stop-color="#E9F0F5"/></radialGradient></defs>`
      + rect(0, cw * 0.9, '#BFCFDC', 1) + rect(2, cw * 0.9 - 4, '#D6E1EA', 1) + rect(3, cw * 0.9 - 10, '#E1E9F0', 1) + pads;
  }
  function point(cell, k, ids) {
    const a = anchor(cell);
    const n = ids.length, j = ids.indexOf(k), w = size();
    const [ox, oy] = (OFF[Math.min(n, 6)] || OFF[1])[Math.max(0, j)] || [0, 0];
    return a.ax === 'x' ? [a.x + ox * w, a.y + oy * w] : [a.x - oy * w, a.y + ox * w * 0.9];
  }
  function at(cell, k, ignoreBusy) {
    const ids = st.players.map((p, i) => i).filter((i) => (i === k ? true : st.players[i].pos === cell && !(pawns[i] && pawns[i].flying && !ignoreBusy)));
    return point(cell, k, ids);
  }
  function place(k, x, y) {
    const p = pawns[k];
    p.x = x; p.y = y;
    p.el.style.transform = `translate(${x}px, ${y}px)`;
    p.el.style.zIndex = 10 + Math.round(y);
  }
  // Рука ведучого: з'являється згори, бере фішку, переставляє й іде вгору
  let hand = null;
  const HAND_SRC = 'data:image/webp;base64,__HAND__';
  // Точка хвату на картинці (між великим і вказівним пальцями), у частках розміру
  const GRIP = { x: 0.25, y: 0.955 };
  function ensureHand() {
    if (!hand) { hand = document.createElement('div'); hand.className = 'hand'; hand.innerHTML = `<img src="${HAND_SRC}" alt="" draggable="false">`; hand.img = hand.firstChild; }
    if (hand.parentNode !== layer) layer.appendChild(hand);
    const w = size() * 2.3, h = w * 1196 / 413;
    hand.style.width = w + 'px'; hand.style.height = h + 'px';
    hand.style.marginLeft = -w * GRIP.x + 'px'; hand.style.marginTop = -h * GRIP.y + 'px';
    return hand;
  }
  const handOn = () => true;

  function build() {
    while (pawns.length > st.players.length) pawns.pop().el.remove();
    st.players.forEach((pl, k) => {
      if (pawns[k] && pawns[k].color === pl.color) return;
      if (pawns[k]) pawns[k].el.remove();
      const el = document.createElement('div');
      el.className = 'pawn';
      el.innerHTML = `<div class="pring" style="--pc:${pl.color}"></div><div class="pshadow"></div><div class="pbody">${pawnSVG(pl.color, k)}</div>`;
      layer.appendChild(el);
      pawns[k] = { el, color: pl.color, body: el.querySelector('.pbody'), shadow: el.querySelector('.pshadow'), x: 0, y: 0, flying: false };
    });
  }
  function sync() {
    if (!layer || !st) return;
    const w = size();
    layer.style.setProperty('--pw', w + 'px');
    st.players.forEach((pl, k) => {
      const p = pawns[k]; if (!p) return;
      p.el.classList.toggle('cur', k === st.cur && st.phase !== 'over');
      if (p.flying) return;
      const ov = window.netPosOverride && window.netPosOverride[k];
      const [x, y] = at(ov != null ? ov : pl.pos, k);
      place(k, x, y);
    });
  }
  function attach(b) {
    board = b;
    if (!layer) { layer = document.createElement('div'); layer.className = 'tokens'; }
    if (layer.parentNode !== b) b.appendChild(layer);
    build(); sync();
    if (!onResize) { onResize = () => sync(); addEventListener('resize', onResize); }
  }

  function sfx(v) { try { window.D3 && D3.Dice3D.sfx && D3.Dice3D.sfx('hop', v); } catch (e) {} }

  async function arc(k, x1, y1, h, dur, squash, carried) {
    const p = pawns[k], x0 = p.x, y0 = p.y, lift = carried ? carried : 0;
    const fr = [0, 0.25, 0.5, 0.75, 1].map((t) => ({ offset: t, transform: `translate(${x0 + (x1 - x0) * t}px, ${y0 + (y1 - y0) * t - h * 4 * t * (1 - t)}px)` }));
    p.el.style.zIndex = 900;
    const a = p.el.animate(fr, { duration: dur, easing: 'linear' });
    if (carried && hand) {
      const ph = size() * 1.35;
      hand.animate(fr.map((k2) => ({ offset: k2.offset, transform: k2.transform + ` translateY(${-ph * 0.7}px)` })), { duration: dur, easing: 'linear' });
      hand.style.transform = `translate(${x1}px, ${y1 - ph * 0.7}px)`;
      const sw = x1 > x0 ? -1 : x1 < x0 ? 1 : 0, sv = y1 > y0 ? 1 : y1 < y0 ? -1 : 0;
      hand.img.animate([{ transform: 'rotate(-1deg)' }, { offset: 0.45, transform: `rotate(${-1 + sw * 3.5}deg) translateY(${-sv * 2}px)` }, { transform: 'rotate(-1deg)' }], { duration: dur, easing: 'ease-in-out' });
    }
    p.body.animate([{ transform: 'scale(1,1)' }, { offset: 0.45, transform: 'scale(0.94,1.07)' }, { offset: 0.86, transform: `scale(${1 + squash},${1 - squash})` }, { transform: 'scale(1,1)' }], { duration: dur + 90, easing: 'ease-out' });
    p.shadow.animate([{ transform: 'translateX(-50%) scale(1)', opacity: 1 }, { offset: 0.5, transform: 'translateX(-50%) scale(0.55)', opacity: 0.45 }, { transform: 'translateX(-50%) scale(1)', opacity: 1 }], { duration: dur });
    await a.finished.catch(() => {});
    place(k, x1, y1);
  }

  async function handIn(k) {
    const p = pawns[k], hd = ensureHand(), ph = size() * 1.35, top = -board.getBoundingClientRect().top - hd.offsetHeight - 40;
    const gy = p.y - ph * 0.7, grip = `translate(${p.x}px, ${gy}px)`;
    hd.style.opacity = 1;
    hd.img.style.transform = 'rotate(4deg)';
    await hd.animate([{ transform: `translate(${p.x + 50}px, ${top}px)` }, { offset: 0.78, transform: `translate(${p.x + 3}px, ${gy - 10}px)` }, { transform: grip }], { duration: 560, easing: 'cubic-bezier(.22,.8,.3,1)' }).finished.catch(() => {});
    hd.style.transform = grip;
    // «Хват»: кисть трохи стискається й підбирає фішку
    await hd.img.animate([{ transform: 'rotate(4deg) scale(1)' }, { offset: 0.6, transform: 'rotate(-2deg) scale(0.97, 0.985)' }, { transform: 'rotate(-1deg) scale(1)' }], { duration: 220, easing: 'ease-out' }).finished.catch(() => {});
    hd.img.style.transform = 'rotate(-1deg)';
  }
  async function handOut(k) {
    const p = pawns[k], ph = size() * 1.35, top = -board.getBoundingClientRect().top - hand.offsetHeight - 40, gy = p.y - ph * 0.7;
    // Відпускає: пальці «розкриваються», кисть відходить угору
    await hand.img.animate([{ transform: 'rotate(-1deg)' }, { transform: 'rotate(5deg) translateY(-6px)' }], { duration: 160, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
    await hand.animate([{ transform: `translate(${p.x}px, ${gy}px)` }, { transform: `translate(${p.x - 40}px, ${top}px)` }], { duration: 500, easing: 'cubic-bezier(.55,0,.8,.35)' }).finished.catch(() => {});
    hand.style.opacity = 0;
    hand.img.getAnimations().forEach((a) => a.cancel());
  }

  // Хід клітинка за клітинкою: рука переставляє фішку із зупинки на зупинку
  async function hop(k, path, onStep) {
    if (!layer || !pawns[k] || reduceMotion()) { if (onStep) path.forEach(onStep); return; }
    busy++; const p = pawns[k]; p.flying = true;
    const w = size(), withHand = handOn();
    if (withHand) await handIn(k);
    for (let n = 0; n < path.length; n++) {
      const cell = path[n], last = n === path.length - 1;
      const [x, y] = last ? at(cell, k, true) : point(cell, k, [k]);
      await arc(k, x, y, w * (last ? 1.0 : 0.6), last ? 300 : 230, last ? 0.16 : 0.08, withHand);
      sfx(last ? 5 : 2.5);
      if (onStep) onStep(cell);
      if (!last) await wait(withHand ? 45 : 25);
    }
    ripple(path[path.length - 1], st.players[k].color);
    if (withHand) await handOut(k);
    p.flying = false; busy--;
  }

  // Перенесення одним стрибком (хотфікс, розвилка, аудит)
  async function glide(k, cell) {
    if (!layer || !pawns[k] || reduceMotion()) return;
    busy++; const p = pawns[k]; p.flying = true;
    const [x, y] = at(cell, k, true);
    const dist = Math.hypot(x - p.x, y - p.y), withHand = handOn();
    if (withHand) await handIn(k);
    await arc(k, x, y, Math.max(50, dist * 0.35), Math.min(900, 380 + dist * 0.8), 0.2, withHand);
    sfx(6); ripple(cell, st.players[k].color);
    if (withHand) await handOut(k);
    p.flying = false; busy--;
  }

  function ripple(cell, color) {
    const c = cellEl(cell); if (!c || reduceMotion()) return;
    const r = document.createElement('div');
    r.className = 'ripple'; r.style.setProperty('--rc', color);
    const an = anchor(cell); r.style.left = an.x + 'px'; r.style.top = an.y + 'px';
    layer.appendChild(r);
    r.animate([{ transform: 'translate(-50%,-50%) scale(0.2)', opacity: 0.55 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => r.remove());
  }

  function float(cell, text, color) {
    const c = cellEl(cell); if (!c || !layer) return;
    const f = document.createElement('div');
    f.className = 'floater'; f.textContent = text; if (color) f.style.color = color;
    f.style.left = c.offsetLeft + c.offsetWidth / 2 + 'px'; f.style.top = c.offsetTop + 8 + 'px';
    layer.appendChild(f);
    f.animate([{ transform: 'translate(-50%, 0)', opacity: 0 }, { offset: 0.2, transform: 'translate(-50%, -10px)', opacity: 1 }, { offset: 0.7, opacity: 1 }, { transform: 'translate(-50%, -38px)', opacity: 0 }], { duration: 1500, easing: 'ease-out' }).finished.then(() => f.remove());
  }

  return { attach, sync, hop, glide, ripple, float, get busy() { return busy > 0; }, cellEl };
})();

// ───────── Святкування правильної відповіді ─────────
const Fx = (() => {
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  function countUp(el, from, to, dur, fmt) {
    if (!el) return Promise.resolve();
    return new Promise((res) => {
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - t0) / dur);
        el.textContent = fmt(Math.round((from + (to - from) * ease(t)) / 100) * 100);
        if (t < 1) requestAnimationFrame(step); else { el.textContent = fmt(to); res(); }
      };
      requestAnimationFrame(step);
    });
  }
  function coins(fromEl, toEl, n) {
    if (!fromEl || !toEl) return Promise.resolve();
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    const all = [];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div');
      c.className = 'coin';
      document.body.appendChild(c);
      const sx = x0 + (Math.random() - 0.5) * 120, sy = y0 + (Math.random() - 0.5) * 30;
      const cx = (sx + x1) / 2 + (Math.random() - 0.5) * 160, cy = Math.min(sy, y1) - 80 - Math.random() * 80;
      const pts = [0, 0.25, 0.5, 0.75, 1].map((t) => {
        const x = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * y1;
        return { offset: t, transform: `translate(${x}px, ${y}px) translate(-50%,-50%) rotateY(${t * 540}deg) scale(${t < 0.1 ? 0.4 : t > 0.9 ? 0.6 : 1})`, opacity: t > 0.95 ? 0 : 1 };
      });
      const an = c.animate([{ transform: `translate(${x0}px, ${y0}px) translate(-50%,-50%) scale(0.2)`, opacity: 0 }, ...pts.slice(1)], { duration: 820 + Math.random() * 260, delay: i * 45, easing: 'cubic-bezier(.4,.1,.6,1)', fill: 'both' });
      all.push(an.finished.then(() => c.remove()));
    }
    return Promise.all(all);
  }
  function confetti(box) {
    if (!box) return;
    const r = box.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const colors = ['#D62839', '#1F5D8C', '#6FA6C6', '#0E2233', '#FFFFFF', '#EDF4F9'];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.background = colors[i % colors.length];
      if (i % 3 === 0) c.style.borderRadius = '50%';
      document.body.appendChild(c);
      const ang = Math.random() * Math.PI * 2, sp = 140 + Math.random() * 260;
      const dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp - 120;
      c.animate([
        { transform: `translate(${cx}px, ${cy}px) rotate(0deg)`, opacity: 1 },
        { offset: 0.35, transform: `translate(${cx + dx * 0.8}px, ${cy + dy * 0.8}px) rotate(${Math.random() * 360}deg)`, opacity: 1 },
        { transform: `translate(${cx + dx}px, ${cy + dy + 260}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ], { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' }).finished.then(() => c.remove());
    }
  }

  async function result(r, k) {
    if (reduceMotion()) return;
    const amt = document.getElementById('amt'), cash = document.getElementById('cash-' + k);
    const p = st.players[k];
    if (!r.ok || r.gain <= 0) return;
    const fmt = (v) => '+' + USD(v);
    if (cash) cash.textContent = USD(p.cash - r.gain);
    await countUp(amt, 0, r.gain, 800, fmt);
    if (r.claim != null) {
      const c = Tokens.cellEl(r.claim);
      if (c) { c.classList.remove('claim'); void c.offsetWidth; c.classList.add('claim'); }
      Tokens.ripple(r.claim, p.color);
    }
    if (r.mono) confetti(document.querySelector('.center'));
    await coins(amt, cash, Math.min(16, 6 + Math.round(r.gain / 1500)));
    if (cash) {
      cash.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)', color: '#2B8A3E' }, { transform: 'scale(1)' }], { duration: 450, easing: 'ease-out' });
      countUp(cash, p.cash - r.gain, p.cash, 500, USD);
    }
  }
  // Зміна грошей без екрана результату (перевірка відповіді): цифра вилітає над рахунком, рядок гравця блимає
  function cash(items) {
    for (const { k, v } of items) {
      const el = document.getElementById('cash-' + k), p = st.players[k]; if (!el || !p) continue;
      const row = el.closest('.pl'), good = v > 0, col = good ? '#2B8A3E' : '#D62839';
      const b = el.getBoundingClientRect();
      const f = document.createElement('div'); f.className = 'cashfloat'; f.textContent = (good ? '+' : '–') + USD(Math.abs(v)); f.style.color = col;
      f.style.left = b.left + b.width / 2 - 10 + 'px'; f.style.top = b.top - 16 + 'px';
      document.body.appendChild(f);
      f.animate([{ transform: 'translate(-50%, 0) scale(.6)', opacity: 0 }, { offset: 0.15, transform: 'translate(-50%, -18px) scale(1.15)', opacity: 1 }, { offset: 0.75, transform: 'translate(-50%, -30px) scale(1)', opacity: 1 }, { transform: 'translate(-50%, -48px)', opacity: 0 }], { duration: 2200, easing: 'ease-out' }).finished.then(() => f.remove());
      if (row) row.animate(good ? [{ background: 'rgba(43,138,62,.18)' }, { background: 'transparent' }] : [{ background: 'rgba(214,40,57,.2)', transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { background: 'transparent', transform: 'translateX(0)' }], { duration: 900, easing: 'ease-out' });
      el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)', color: col }, { transform: 'scale(1)' }], { duration: 600, easing: 'ease-out' });
      if (!reduceMotion()) countUp(el, p.cash - v, p.cash, 700, USD);
    }
  }
  return { result, confetti, countUp, cash };
})();
