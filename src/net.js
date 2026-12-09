
// ───────── Онлайн-гра в claude.ai: кімната, лобі, синхронізація ─────────
// Ведучий (host) – єдине джерело правди: він виконує всі дії й записує стан у db.
// Інші гравці надсилають наміри через кімнату (тема «act»), отримують стан і лише малюють.
const Net = {
  room: null, g: null, db: null, user: null, uid: null,
  status: 'init', // init | unavailable | idle | lobby | play
  role: null, code: null, peers: [], me: { name: '', color: 0 },
  hostUid: null, offset: 0, seq: 0, lastSeq: -1, err: '', unsub: [], pubTimer: 0, writing: false, dirty: false,
  joinT: Date.now(), lastResultKey: '', busy: false,
};
const NET_KEY = 'amono-net', NET_GAME = 'amono-online';
const netLS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const isOnline = () => !!(st && st.online);
const isClient = () => isOnline() && Net.role === 'client';
const isHost = () => isOnline() && Net.role === 'host';

// ── Дії гравця: усі кнопки й клавіші йдуть сюди ──
const ACT = {
  roll: () => roll(), openTask: () => openTask(), sendAnswer: (v) => sendAnswer(v), takeDividend: () => takeDividend(),
  upgradeStreet: () => upgradeStreet(), endTurn: () => endTurn(), nextEvent: () => nextEvent(), afterTrap: () => afterTrap(),
  chooseStreet: (i) => chooseStreet(i), payTax: () => payTax(), playCheat: () => playCheat(),
  exposeOpen: () => exposeOpen(), exposeWho: (i) => exposeWho(i), exposeAnswer: (k) => exposeAnswer(k), exposeClose: () => exposeClose(),
  blitzWho: (i) => blitzWho(i), blitzAnswer: (k) => blitzAnswer(k), bountyAnswer: (v) => bountyAnswer(v), bountyClose: () => bountyClose(),
  next: () => NEXT[st.next] && NEXT[st.next](), invest: (v) => { if (st.phase === 'street') { st.invest = !!v; render(); } },
};
// Кожна кнопка діє лише у своїй фазі гри: подвійний клік чи Enter + клік
// уже не пропустить хід наступного гравця й не запустить зайвий кидок чи рух.
const ACT_PHASES = {
  roll: ['roll'], openTask: ['street'], invest: ['street'], sendAnswer: ['task'], playCheat: ['street', 'task'],
  takeDividend: ['own'], upgradeStreet: ['own'], endTurn: ['result', 'cheat'], next: ['msg'], nextEvent: ['quarter', 'blitz'],
  afterTrap: ['trap'], chooseStreet: ['choose'], payTax: ['tax'], exposeWho: ['expose'],
  exposeAnswer: ['expose'], bountyAnswer: ['bounty'], bountyClose: ['bounty'], exposeClose: ['expose'], blitzWho: ['blitz'], blitzAnswer: ['blitz'],
};
function actOnce(fn, run) {
  if (!st || (ACT_PHASES[fn] && !ACT_PHASES[fn].includes(st.phase)) || st.moving) return;
  run();
}
function act(fn, ...args) {
  if (!ACT[fn] || !st) return;
  if (!isOnline()) return actOnce(fn, () => ACT[fn](...args));
  const me = netMe();
  if (isHost()) { if (netAllowed(me, fn, true)) actOnce(fn, () => netRun(me, fn, args)); return; }
  if (!netAllowed(me, fn, false) || Net.busy) return;
  Net.busy = true; clearTimeout(Net.busyT); Net.busyT = setTimeout(() => { Net.busy = false; }, 1500);
  const a = args.map((x) => (typeof x === 'string' ? x.slice(0, 40) : typeof x === 'number' || typeof x === 'boolean' || x === null ? x : null));
  Net.g && Net.g.emit('act', { fn, args: a }).catch(() => {});
}
function netRun(idx, fn, args) {
  if (fn === 'exposeOpen') { challenge(idx); return; }
  if (fn === 'exposeWho') return; // в онлайні викривач – завжди той, хто натиснув
  ACT[fn](...args);
}
const netMe = () => (st && st.players ? st.players.findIndex((p) => p.uid && p.uid === Net.uid) : -1);
function netPresentUids() {
  const s = new Set();
  for (const p of (Net.g ? Net.g.peers() : [])) { if (p.by) s.add(p.by); else if (p.presence && p.presence.uid) s.add(p.presence.uid); }
  return s;
}
// Хто може зробити дію зараз (на ведучому – ще й перевірка вхідних повідомлень)
function netAllowed(idx, fn, hostSelf) {
  if (!st || idx < 0) return hostSelf && isHost() && netCurAbsent();
  const ch = st.cheat;
  if (fn === 'exposeOpen') return claimOpen() && idx !== st.lastClaim.by && !['over', 'expose', 'bounty', 'rolling', 'moving'].includes(st.phase);
  if (fn === 'bountyAnswer') return st.phase === 'bounty' && st.bounty && st.bounty.k === idx;
  if (fn === 'bountyClose') return st.phase === 'bounty' && st.bounty && (st.bounty.k === idx || (hostSelf && isHost()));
  if (fn === 'exposeAnswer') return st.phase === 'expose' && ch && ch.accuser === idx;
  if (fn === 'exposeClose') return st.phase === 'expose' && ch && (ch.accuser === idx || idx === st.cur || (hostSelf && netCurAbsent()));
  if (fn === 'exposeWho') return false;
  if (idx === st.cur) return true;
  return !!hostSelf && isHost() && netCurAbsent();
}
function netCurAbsent() {
  if (!isHost() || !st || !st.players[st.cur]) return false;
  const u = st.players[st.cur].uid;
  return u !== Net.uid && !netPresentUids().has(u);
}
function netCanInteract() {
  if (!isOnline()) return true;
  const me = netMe();
  if (st.phase === 'over') return isHost();
  if (st.phase === 'expose') return st.cheat && st.cheat.accuser === me;
  if (st.phase === 'bounty') return !!st.bounty && (st.bounty.k === me || (isHost() && !!st.bounty.done));
  return me === st.cur || netCurAbsent();
}

// ── Підключення ──
async function netInit() {
  Net.status = 'init'; Net.diag = ''; netRefresh();
  // window.claude може з'явитися трохи пізніше за наш скрипт – чекаємо до 8 с
  const backend = () => window.FB_SHIM || (window.claude && typeof window.claude.use === 'function' ? window.claude : null);
  let t0 = Date.now();
  while (!backend() && Date.now() - t0 < 8000) await new Promise((r) => setTimeout(r, 200));
  if (!backend()) { Net.status = 'unavailable'; Net.diag = 'сервер гри не відповідає'; return netRefresh(); }
  const use = (n) => backend().use(n);
  try {
    const [room, db, user] = await Promise.all([use('room'), use('db'), use('user')]);
    if (!room || !db || !user) {
      Net.status = 'unavailable';
      Net.diag = `кімната – ${room ? 'так' : 'ні'}, дані – ${db ? 'так' : 'ні'}, акаунт – ${user ? 'так' : 'ні'}`;
      return netRefresh();
    }
    Net.room = room; Net.db = db; Net.user = user;
    Net.uid = await user.id();
    try { const me = await user.me(); const n = me && me.name ? String(me.name).split(' ')[0] : ''; if (n) Net.me.name = n; } catch (e) {}
    const saved = netLS.get('amono-net-me'); if (saved) Net.me = { ...Net.me, ...saved };
    Net.status = 'idle';
  } catch (e) { Net.status = 'unavailable'; Net.diag = 'помилка: ' + String(e && e.message || e).slice(0, 80); }
  netRefresh();
}
function netRefresh() { if (!st || st.phase === 'setup') render(); }
const netCode = () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; for (let i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)]; return s; };
const netDoc = (code) => Net.db.doc('games/' + code);

async function netCreate() {
  if (Net.status !== 'idle') return;
  Net.err = ''; Net.status = 'connecting'; render();
  try {
    const code = netCode();
    await netDoc(code).set({ status: 'lobby', host: Net.uid, created: Date.now(), seq: 0, state: '' });
    await netEnter(code, 'host');
  } catch (e) { Net.status = 'idle'; Net.err = 'Не вдалося створити кімнату. Спробуй ще раз.'; render(); }
}
async function netJoin(raw) {
  const code = String(raw || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
  if (!code) { Net.err = 'Введи код кімнати.'; return render(); }
  Net.err = ''; Net.status = 'connecting'; render();
  try {
    const snap = await netDoc(code).get();
    if (!snap.exists) { Net.status = 'idle'; Net.err = 'Кімнату з таким кодом не знайдено.'; return render(); }
    const d = snap.data();
    if (d.status === 'ended') { Net.status = 'idle'; Net.err = 'Ця гра вже завершилась.'; return render(); }
    await netEnter(code, d.host === Net.uid ? 'host' : 'client');
  } catch (e) { Net.status = 'idle'; Net.err = 'Не вдалося під\'єднатися. Перевір код і спробуй ще раз.'; render(); }
}
async function netEnter(code, role) {
  Net.code = code; Net.role = role; Net.lastSeq = -1;
  Net.g = await Net.room.join('amono-' + code);
  Net.unsub.forEach((u) => u()); Net.unsub = [];
  Net.joinT = Date.now();
  await Net.g.presence({ uid: Net.uid, name: Net.me.name || 'Гравець', color: Net.me.color, t: Net.joinT });
  Net.unsub.push(Net.g.onPeers((ch) => {
    Net.peers = ch.peers;
    // Колір уже зайнятий кимось, хто прийшов раніше, – беремо перший вільний
    if (Net.status === 'lobby') {
      const taken = new Set(ch.peers.filter((p) => !p.isMe && p.presence && +p.presence.t < Net.joinT).map((p) => p.presence.color));
      if (taken.has(Net.me.color)) netSetMe({ color: PALETTE.findIndex((_, j) => !taken.has(j)) });
    }
    if (!st || st.phase === 'setup') render(); else netBanner();
  }));
  if (role === 'host') Net.unsub.push(Net.g.on('act', netOnAct));
  Net.unsub.push(netDoc(code).onSnapshot((snap) => netOnDoc(snap), () => {}));
  netLS.set(NET_KEY, { code, role });
  if (role === 'host') {
    const saved = netLS.get(NET_GAME);
    if (saved && saved.online && saved.online.code === code && saved.phase !== 'over') { st = saved; if (['rolling', 'moving'].includes(st.phase)) st.phase = 'roll'; st.moving = false; Net.status = 'play'; netPublish(true); return render(); }
  }
  Net.status = 'lobby'; render();
}
function netOnDoc(snap) {
  if (!snap.exists) return;
  const d = snap.data();
  Net.hostUid = d.host;
  if (d.status === 'ended') { if (Net.role === 'client') { netLeave(); Net.err = 'Ведучий завершив гру.'; render(); } return; }
  if (Net.role === 'host' && d.host && d.host !== Net.uid) { Net.role = 'client'; Net.lastSeq = -1; netLS.set(NET_KEY, { code: Net.code, role: 'client' }); netLS.del(NET_GAME); }
  if (Net.role !== 'client') return;
  if (d.status === 'lobby') { if (st) { st = null; Net.status = 'lobby'; if (Net.g) Net.g.presence({ uid: Net.uid, name: Net.me.name || 'Гравець', color: Net.me.color, t: Net.joinT }).catch(() => {}); render(); } return; }
  if (d.status === 'play' && d.state && d.seq > Net.lastSeq) {
    Net.lastSeq = d.seq; Net.busy = false;
    // Той самий стан ще раз – не перемальовуємо, інакше кнопка під пальцем зникає й клік губиться
    if (st && d.state === Net.lastState) return;
    Net.lastState = d.state;
    let s; try { s = JSON.parse(d.state); } catch (e) { return; }
    Net.offset = Date.now() - (d.hostNow || Date.now());
    if (s.task && s.task.deadline) s.task.deadline += Net.offset;
    if (s.blitz && s.blitz.deadline) s.blitz.deadline += Net.offset;
    if (s.lastClaim && s.lastClaim.t) { s.lastClaim.t += Net.offset; s.lastClaim.until += Net.offset; }
    if (s.flash && s.flash.until) s.flash.until += Net.offset;
    if (s.cashFx && s.cashFx.at) s.cashFx.at += Net.offset;
    if (s.bounty) { s.bounty.deadline += Net.offset; s.bounty.at += Net.offset; }
    const prevPhase = st && st.phase, first = !st;
    st = s; Net.status = 'play';
    netAnimate(first);
    const rk = st.phase === 'result' && st.result ? st.round + ':' + st.cur + ':' + (st.task ? st.task.q : '') : '';
    render();
    if (rk && rk !== Net.lastResultKey && prevPhase !== 'result') { const r = st.result, k = st.cur; requestAnimationFrame(() => Fx.result(r, k)); }
    Net.lastResultKey = rk || Net.lastResultKey;
  }
}
function netOnAct(m) {
  if (!isHost() || !st || !m.data) return;
  const uid = m.by || (m.presence && m.presence.uid);
  const idx = st.players.findIndex((p) => p.uid && p.uid === uid);
  const fn = m.data.fn, args = Array.isArray(m.data.args) ? m.data.args : [];
  if (!ACT[fn] || idx < 0 || !netAllowed(idx, fn, false)) return;
  actOnce(fn, () => netRun(idx, fn, args.slice(0, 2)));
}
// Ведучий записує стан після кожної зміни (з невеликою затримкою, один запис за раз)
function netPublish(now) {
  if (!isHost()) return;
  clearTimeout(Net.pubTimer);
  Net.pubTimer = setTimeout(async () => {
    if (Net.writing) { Net.dirty = true; return; }
    Net.writing = true;
    try {
      netLS.set(NET_GAME, st);
      await netDoc(Net.code).set({ status: st ? 'play' : 'lobby', host: Net.uid, hostNow: Date.now(), seq: (Net.seq = Math.max(Net.seq + 1, Date.now())), state: st ? JSON.stringify(st) : '' });
    } catch (e) {}
    Net.writing = false;
    if (Net.dirty) { Net.dirty = false; netPublish(true); }
  }, now ? 0 : 120);
}
function netStart() {
  if (Net.role !== 'host' || Net.status !== 'lobby') return;
  const list = netLobby().slice(0, 6);
  if (list.length < 2) return;
  const keep = { players: setup.players, colors: setup.colors };
  setup.players = list.map((p) => p.name);
  setup.colors = list.map((p) => p.color);
  newGame({ code: Net.code, host: Net.uid });
  setup.players = keep.players; setup.colors = keep.colors; saveSetup();
  st.players.forEach((p, i) => { p.uid = list[i].uid; });
  Net.status = 'play'; Net.seq = Math.max(Net.seq, 1);
  save(); render();
}
// Учасники лобі: по одному на людину, ведучий першим, далі за часом входу
function netLobby() {
  const by = new Map();
  for (const p of Net.peers) {
    const pr = p.presence || {}; const uid = p.by || pr.uid; if (!uid || p.kind !== 'viewer') continue;
    const e = { uid, name: String(pr.name || 'Гравець').slice(0, 18), color: Number.isInteger(pr.color) ? pr.color : 0, t: +pr.t || 0, me: !!p.isMe };
    if (!by.has(uid) || by.get(uid).t > e.t) by.set(uid, e);
  }
  // Себе показуємо завжди, навіть якщо присутність ще не дійшла
  if (Net.uid && !by.has(Net.uid) && Net.g) by.set(Net.uid, { uid: Net.uid, name: String(Net.me.name || 'Гравець').slice(0, 18), color: Net.me.color | 0, t: Net.joinT, me: true });
  const arr = [...by.values()].sort((a, b) => (b.uid === Net.hostUid) - (a.uid === Net.hostUid) || a.t - b.t);
  const used = new Set();
  arr.forEach((e) => { if (used.has(e.color)) e.color = PALETTE.findIndex((_, j) => !used.has(j)); used.add(e.color); });
  return arr;
}
function netSetMe(patch) {
  Net.me = { ...Net.me, ...patch }; netLS.set('amono-net-me', Net.me);
  if (Net.g) Net.g.presence({ name: Net.me.name || 'Гравець', color: Net.me.color }).catch(() => {});
}
async function netLeave() {
  Net.unsub.forEach((u) => u()); Net.unsub = [];
  try { if (Net.g) await Net.g.leave(); } catch (e) {}
  Net.g = null; Net.code = null; Net.role = null; Net.status = Net.room ? 'idle' : 'unavailable'; Net.peers = [];
  netLS.del(NET_KEY);
  if (st && st.online) st = null;
}
async function netEnd() {
  if (isHost() || Net.role === 'host') { try { await netDoc(Net.code).set({ status: 'ended', host: Net.uid, seq: (Net.seq = Math.max(Net.seq + 1, Date.now())), state: '' }); } catch (e) {} netLS.del(NET_GAME); }
  await netLeave(); render();
}
// Нова партія тією ж компанією: назад у лобі
async function netAgain() {
  if (Net.role !== 'host') return;
  st = null; netLS.del(NET_GAME); Net.status = 'lobby';
  if (Net.g) Net.g.presence({ uid: Net.uid, name: Net.me.name || 'Гравець', color: Net.me.color, t: Net.joinT }).catch(() => {});
  try { await netDoc(Net.code).set({ status: 'lobby', host: Net.uid, seq: (Net.seq = Math.max(Net.seq + 1, Date.now())), state: '' }); } catch (e) {}
  render();
}

// Анімації кубиків і фішок ідуть через стан гри (з номером), а не окремими подіями:
// так їх ніколи не програє вдруге й не застосує не до тієї фішки.
const netTok = { hop: Tokens.hop, glide: Tokens.glide };
window.netPosOverride = {};
Tokens.hop = (k, path, onStep) => { if (isHost()) { st.anim = { id: ((st.anim && st.anim.id) || 0) + 1, k, path: path.slice() }; netPublish(true); } return netTok.hop(k, path, onStep); };
Tokens.glide = (k, cell) => { if (isHost()) { st.anim = { id: ((st.anim && st.anim.id) || 0) + 1, k, cell }; netPublish(true); } return netTok.glide(k, cell); };
function netDice(a, b) { if (isHost()) { st.diceAnim = { id: ((st.diceAnim && st.diceAnim.id) || 0) + 1, a, b }; netPublish(true); } }
function netAnimate(first) {
  const d = st.diceAnim, m = st.anim;
  if (first) { Net.lastDice = d ? d.id : 0; Net.lastAnim = m ? m.id : 0; window.netPosOverride = {}; return; }
  if (d && d.id > (Net.lastDice || 0)) { Net.lastDice = d.id; if (window.D3 && D3.Dice3D.ok && d.a >= 1 && d.a <= 6 && d.b >= 1 && d.b <= 6) D3.Dice3D.throw(null, [d.a, d.b]); }
  if (m && m.id > (Net.lastAnim || 0)) {
    Net.lastAnim = m.id;
    const k = m.k | 0;
    if (st.players[k]) {
      if (Array.isArray(m.path) && m.path.length && m.path.length <= 13) { const to = m.path[m.path.length - 1] | 0; window.netPosOverride[k] = to; netTok.hop(k, m.path.map((x) => x | 0), () => {}); }
      else if (Number.isInteger(m.cell)) { window.netPosOverride[k] = m.cell; netTok.glide(k, m.cell); }
    }
  }
  // Підміна позиції діє, доки ведучий не підтвердить, що фішка вже там
  for (const k of Object.keys(window.netPosOverride)) { const p = st.players[k]; if (!p || p.pos === window.netPosOverride[k]) delete window.netPosOverride[k]; }
}

// ── Інтерфейс ──
function netSetupHTML() {
  const nameRow = () => `<div class="prow"><button class="pawnpick" aria-label="Колір фішки" onclick="setup.picker=setup.picker==='net'?null:'net';render()">${pawnSVG(PALETTE[Net.me.color].c, 'pvn')}</button><input value="${esc(Net.me.name)}" placeholder="Твоє ім'я" maxlength="18" aria-label="Твоє ім'я" oninput="netSetMe({name:this.value})"></div>
    ${setup.picker === 'net' ? `<div class="palette" role="group" aria-label="Колір фішки">${PALETTE.map((p, ci) => `<button class="sw${ci === Net.me.color ? ' on' : ''}" style="--sc:${p.c}" aria-label="${p.n}" onclick="netSetMe({color:${ci}});setup.picker=null;render()"></button>`).join('')}</div>` : ''}`;
  if (Net.status === 'init') return `<div class="netbox"><p class="muted">Підключаюся до claude.ai…</p></div>`;
  if (Net.status === 'unavailable') return `<div class="netbox"><h3>Не вдалося підключитися</h3><p class="muted">Онлайн-гра зараз недоступна. Перевір інтернет і спробуй ще раз. Гра на одному пристрої працює й без зв'язку.</p>${Net.diag ? `<p class="muted small">Діагностика: ${esc(Net.diag)}</p>` : ''}<button class="btn" onclick="netInit()">Перевірити ще раз</button></div>`;
  if (Net.status === 'idle' || Net.status === 'connecting') {
    const saved = netLS.get(NET_KEY);
    return `<div class="netbox">
      <h3>Твоє ім'я і фішка</h3>${nameRow()}
      ${saved && saved.code ? `<div class="note resume"><span>Ти був у кімнаті <b class="code">${esc(saved.code.toUpperCase())}</b>.</span><button class="btn small" onclick="netJoin('${esc(saved.code)}')">Повернутися</button></div>` : ''}
      <div class="netgrid">
        <div class="netcard"><b>Створити кімнату</b><p class="muted">Ти – ведучий: обираєш домени й тривалість і починаєш гру.</p><button class="btn primary" onclick="netCreate()" ${Net.status === 'connecting' ? 'disabled' : ''}>Створити</button></div>
        <form class="netcard" onsubmit="event.preventDefault();netJoin(this.c.value)"><b>Приєднатися</b><p class="muted">Введи код, який назвав ведучий.</p><div class="joinrow"><input name="c" placeholder="Код" maxlength="8" autocomplete="off" autocapitalize="characters" aria-label="Код кімнати"><button class="btn" ${Net.status === 'connecting' ? 'disabled' : ''}>Увійти</button></div></form>
      </div>
      ${Net.err ? `<p class="neterr">${esc(Net.err)}</p>` : ''}
      <p class="muted small">Кожен грає на своєму пристрої: відкрий гру за тим самим посиланням і введи код кімнати.</p>
    </div>`;
  }
  // Лобі
  const list = netLobby(), host = Net.role === 'host';
  return `<div class="netbox">
    <div class="roomcode"><span>Код кімнати</span><b class="code">${esc(Net.code.toUpperCase())}</b><small class="muted">Назви його іншим гравцям</small></div>
    <h3>Твоє ім'я і фішка</h3>${nameRow()}
    <h3>У кімнаті · ${list.length} з 6</h3>
    <ul class="lobby">${list.map((p) => `<li><span class="dot" style="background:${PALETTE[p.color].c}"></span><span>${esc(p.name)}</span>${p.uid === Net.hostUid ? '<em class="tag">ведучий</em>' : ''}${p.me ? '<small class="muted">ти</small>' : ''}</li>`).join('')}</ul>
    ${list.length > 6 ? '<p class="muted small">Грають перші шестеро, інші можуть стежити.</p>' : ''}
  </div>`;
}
function netFootHTML(custom) {
  const list = netLobby();
  if (Net.role === 'host') return `<div class="foot"><button class="link" onclick="netEnd()">Закрити кімнату</button><button class="btn primary accent big" ${list.length < 2 || (custom && setup.custom.length !== 5) ? 'disabled' : ''} onclick="netStart()">${list.length < 2 ? 'Чекаємо гравців…' : 'Почати гру'}</button></div>`;
  return `<div class="foot"><button class="link" onclick="netLeave().then(render)">Вийти з кімнати</button><span class="muted">Чекаємо, поки ведучий почне гру…</span></div>`;
}
// Після кожного малювання: позначка онлайну, режим «стежу за грою»
function netAfterRender() {
  if (!isOnline()) return;
  if (isHost()) netPublish();
  netBanner();
  const a = document.querySelector('.action');
  if (!a) return;
  const can = netCanInteract();
  a.classList.toggle('watching', !can);
  const me = netMe();
  a.querySelectorAll('.suspect, .chk').forEach((x) => x.classList.toggle('live', !!(claimOpen() && me >= 0 && me !== st.lastClaim.by)));
  if (st.phase === 'expose') a.querySelectorAll('.chips.who').forEach((x) => x.remove());
  if (!can && st.phase !== 'over') {
    const cur = st.phase === 'bounty' && st.bounty ? st.players[st.bounty.k] : st.phase === 'expose' && st.cheat && st.cheat.accuser != null ? st.players[st.cheat.accuser] : st.players[st.cur];
    const w = document.createElement('div'); w.className = 'waitbar';
    w.innerHTML = `<span class="dot" style="background:${cur.color}"></span><span>Зараз ходить <b></b>. Стеж за грою.</span>`;
    w.querySelector('b').textContent = cur.name;
    a.prepend(w);
    netWaitText();
  }
  if (st.phase === 'over' && !isHost()) a.querySelectorAll('button').forEach((b) => { if (/Зіграти ще раз|Змінити налаштування/.test(b.textContent)) b.remove(); });
}
function netBanner() {
  if (!isOnline()) return;
  const panel = document.querySelector('.panel'); if (!panel) return;
  let b = panel.querySelector('.netbar');
  if (!b) { b = document.createElement('div'); b.className = 'netbar'; const head = panel.querySelector('.panel-head'); head ? head.after(b) : panel.prepend(b); }
  const present = netPresentUids(), hostHere = st.online.host === Net.uid || present.has(st.online.host);
  const me = netMe();
  const off = st.players.filter((p) => p.uid !== Net.uid && !present.has(p.uid)).map((p) => p.name);
  b.innerHTML = `<i class="ndot${Net.g && Net.g.connected() ? ' on' : ''}"></i><span>Онлайн · <b class="code"></b>${me >= 0 ? ' · ти – <b class="nm"></b>' : ' · ти стежиш'}</span>${!hostHere ? '<span class="warn">Ведучий не на зв\'язку</span>' : off.length ? `<span class="muted small">Не на зв'язку: <span class="offl"></span></span>` : ''}`;
  b.querySelector('.code').textContent = st.online.code.toUpperCase();
  if (me >= 0) b.querySelector('.nm').textContent = st.players[me].name;
  const o = b.querySelector('.offl'); if (o) o.textContent = off.join(', ');
}

function netQuit() {
  const host = Net.role === 'host';
  const d = document.createElement('div');
  d.className = 'overlay';
  const opt = (id, icon, cls, t, sub) => `<button class="qopt ${cls}" id="${id}"><span class="qic">${icon}</span><span class="qtx"><b>${t}</b><small>${sub}</small></span><svg class="qarr" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`;
  const icLeave = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/></svg>';
  const icEnd = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>';
  const code = Net.code ? Net.code.toUpperCase() : '';
  d.innerHTML = `<div class="dialog qdialog" role="dialog" aria-modal="true" aria-labelledby="qt">
    <h2 id="qt">${host ? 'Вийти з гри?' : 'Вийти з онлайн-гри?'}</h2>
    <p class="muted">${host ? 'Ти ведучий цієї кімнати.' : `Повернутися можна з меню за кодом <b>${code}</b>, поки гра триває.`}</p>
    <div class="qopts">
      ${host ? opt('qleave', icLeave, '', 'Вийти, гра триває', `Ведучим стане інший гравець. Повернутися можна за кодом <b>${code}</b>.`) : ''}
      ${host ? opt('qyes', icEnd, 'danger', 'Завершити для всіх', 'Гра закінчиться в усіх гравців, кімната закриється.') : opt('qyes', icLeave, 'danger', 'Вийти', 'Твої ходи пропускатимуться, поки не повернешся.')}
    </div>
    <button class="btn qstay" id="qno">Лишитися в грі</button></div>`;
  const close = () => d.remove();
  d.onclick = (e) => { if (e.target === d) close(); };
  document.body.appendChild(d);
  d.querySelector('#qno').onclick = close;
  const ql = d.querySelector('#qleave');
  if (ql) ql.onclick = () => { close(); const c = Net.code; netLS.del(NET_GAME); netLeave().then(() => { netLS.set(NET_KEY, { code: c, role: 'client' }); render(); }); };
  d.querySelector('#qyes').onclick = () => { close(); if (host) netEnd(); else { const c = Net.code; netLeave().then(() => { netLS.set(NET_KEY, { code: c, role: 'client' }); render(); }); } };
  d.querySelector('#qno').focus();
}

// ───────── Гравець або ведучий не на зв'язку ─────────
// Ведучий через 20 с сам доводить хід відсутнього гравця до кінця (пропускає).
// Якщо зник ведучий – через 15 с ведучим стає перший гравець, який на зв'язку.
const NET_SKIP_S = 20, NET_HOST_S = 15;
const netGone = {}; // uid → коли зник
let netLastAuto = 0;
function netAbsentFor(uid) {
  if (!uid || uid === Net.uid) return 0;
  if (netPresentUids().has(uid)) { delete netGone[uid]; return 0; }
  if (!netGone[uid]) netGone[uid] = Date.now();
  return (Date.now() - netGone[uid]) / 1000;
}
function netAutoAct() {
  const p = st.players[st.cur], ph = st.phase;
  if (st.moving || ['rolling', 'moving', 'over'].includes(ph) || Date.now() - netLastAuto < 1500) return;
  netLastAuto = Date.now();
  if (ph === 'roll') {
    log(`${p.name} не на зв'язку – хід пропущено.`);
    st.pendingExtra = false;
    return endTurn();
  }
  const run = { street: 'endTurn', own: 'takeDividend', task: 'sendAnswer', result: 'endTurn', cheat: 'endTurn', msg: 'next', trap: 'afterTrap', tax: 'payTax', choose: 'chooseStreet', quarter: 'nextEvent', blitz: 'nextEvent' }[ph];
  if (!run) return;
  if (ph === 'street') { st.phase = 'result'; st.result = null; return endTurn(); }
  if (ph === 'task') { clearInterval(timerId); return sendAnswer(null); }
  if (ph === 'choose') return chooseStreet(st.choose[0]);
  actOnce(run, () => ACT[run]());
}
async function netTakeover() {
  const old = st ? st.online.host : Net.hostUid;
  Net.role = 'host'; Net.hostUid = Net.uid; netLS.set(NET_KEY, { code: Net.code, role: 'host' });
  Net.unsub.push(Net.g.on('act', netOnAct));
  if (Net.status === 'lobby' || !st) {
    try { await netDoc(Net.code).set({ status: 'lobby', host: Net.uid, seq: (Net.seq = Math.max(Net.seq + 1, Date.now())), state: '' }); } catch (e) {}
    return render();
  }
  st.online.host = Net.uid;
  if (['rolling', 'moving'].includes(st.phase)) st.phase = 'roll';
  st.moving = false;
  const me = st.players[netMe()], was = st.players.find((p) => p.uid === old);
  log(`${was ? was.name : 'Ведучий'} не на зв'язку – тепер ведучий ${me ? me.name : ''}.`);
  Net.seq = Math.max(Net.seq, Net.lastSeq);
  netPublish(true); render();
}
// Хто стане ведучим: перший за порядком гравець на зв'язку (у лобі – хто раніше зайшов)
function netHeir() {
  const present = netPresentUids(); present.add(Net.uid);
  if (st && st.players) { const p = st.players.find((x) => x.uid && x.uid !== Net.hostUid && present.has(x.uid)); return p ? p.uid : null; }
  const l = netLobby().filter((x) => x.uid !== Net.hostUid); return l.length ? l[0].uid : null;
}
function netWatch() {
  if (!Net.g || !Net.code || !['lobby', 'play'].includes(Net.status)) return;
  if (Net.role === 'client') {
    const host = (st && st.online && st.online.host) || Net.hostUid;
    const a = netAbsentFor(host);
    if (a >= NET_HOST_S && netHeir() === Net.uid && Net.g.connected()) netTakeover();
  } else if (isHost() && st.players[st.cur] && st.phase !== 'over') {
    if (netAbsentFor(st.players[st.cur].uid) >= NET_SKIP_S) netAutoAct();
  }
  if (st && st.online) { netBanner(); netWaitText(); netClaimTick(); }
}
// Текст «Зараз ходить …» з поясненням, що гравця немає
function netWaitText() {
  const w = document.querySelector('.waitbar span:last-child'); if (!w || !st.players[st.cur]) return;
  const cur = st.phase === 'bounty' && st.bounty ? st.players[st.bounty.k] : st.players[st.cur], a = netAbsentFor(cur.uid);
  const host = st.online.host, ha = netAbsentFor(host);
  let t;
  if (ha > 0) t = `Ведучий не на зв'язку. ${ha < NET_HOST_S ? `Через ${Math.ceil(NET_HOST_S - ha)} с гру поведе інший гравець.` : 'Передаємо гру іншому гравцю…'}`;
  else if (a > 0) t = `<b></b> не на зв'язку. ${a < NET_SKIP_S ? `Хід пропуститься через ${Math.ceil(NET_SKIP_S - a)} с.` : 'Пропускаємо хід…'}`;
  else t = st.phase === 'bounty' ? '<b></b> розв\'язує задачу після викриття.' : 'Зараз ходить <b></b>. Стеж за грою.';
  if (w.dataset.t === t) return;
  w.dataset.t = t; w.innerHTML = t; const b = w.querySelector('b'); if (b) b.textContent = cur.name;
}
setInterval(netWatch, 1000);

// Щосекунди: зникання кнопки «Перевірити» й підсумку перевірки, коли їхній час минув
function netClaimTick() {
  if (!claimOpen()) document.querySelectorAll('.chk').forEach((x) => x.remove());
  // Таймер задачі після викриття: відлік у всіх, по завершенні ведучий фіксує «час вийшов»
  if (st.phase === 'bounty' && st.bounty && !st.bounty.done) {
    const left = Math.max(0, st.bounty.deadline - Date.now()), s = Math.ceil(left / 1000), el = document.getElementById('btimer');
    if (el) { el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; el.classList.toggle('low', s <= 15); }
    if (left <= 0 && isHost()) bountyAnswer(null);
  }
  // Хто розв'язує пішов – закриваємо задачу
  if (isHost() && st.phase === 'bounty' && st.bounty && netAbsentFor(st.players[st.bounty.k].uid) >= NET_SKIP_S) { if (!st.bounty.done) bountyAnswer(null); else bountyClose(); }
  if (st.flash && Date.now() >= st.flash.until) document.querySelectorAll('.flash').forEach((x) => x.remove());
}
