// ───────── Онлайн через Firebase Realtime Database ─────────
// Надає той самий інтерфейс, що й кімнати claude.ai (room / db / user), щоб логіка гри не змінювалась.
const FB_CONFIG = {
  apiKey: 'AIzaSyD-NPfzbxVlh2UuRYbTlGNLgKduNTJXuu0',
  authDomain: 'analytics-monopoly.firebaseapp.com',
  databaseURL: 'https://analytics-monopoly-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'analytics-monopoly',
  storageBucket: 'analytics-monopoly.firebasestorage.app',
  messagingSenderId: '500565658532',
  appId: '1:500565658532:web:cac18cebbf23b76173cf31',
};
window.FB_SHIM = (() => {
  let ready = null, uid = null, db = null, offset = 0, online = false;
  const connFns = new Set();
  function init() {
    if (ready) return ready;
    ready = (async () => {
      if (!window.firebase) throw new Error('no firebase sdk');
      if (!firebase.apps.length) firebase.initializeApp(FB_CONFIG);
      const auth = firebase.auth();
      // Для тестів у двох вкладках одного браузера: #tab дає кожній вкладці окремого гравця
      if (/tab/.test(location.hash)) await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
      const cred = auth.currentUser || (await auth.signInAnonymously()).user;
      uid = cred.uid;
      db = firebase.database();
      db.ref('.info/serverTimeOffset').on('value', (s) => { offset = s.val() || 0; });
      db.ref('.info/connected').on('value', (s) => { online = !!s.val(); connFns.forEach((f) => f(online)); });
      return true;
    })();
    return ready;
  }
  const now = () => Date.now() + offset;
  const snapOf = (s) => ({ exists: s.exists(), data: () => s.val(), metadata: { fromCache: false } });

  function joinRoom(name) {
    const code = name.replace(/^amono-/, '');
    const base = db.ref('rooms/' + code);
    const meRef = base.child('presence/' + uid);
    let me = {}, peersMap = {}, left = false;
    const handlers = {}, peerFns = new Set(), offs = [];
    const peerList = () => Object.keys(peersMap).map((id) => ({ peer: id, by: id, isMe: id === uid, sameTab: id === uid, kind: 'viewer', guest: false, presence: peersMap[id] || {}, updatedAt: Date.now() }));
    let cached = [];
    const pcb = base.child('presence').on('value', (s) => {
      peersMap = s.val() || {}; cached = peerList();
      peerFns.forEach((f) => f({ peers: cached, joined: [], left: [], updated: [] }));
    });
    offs.push(() => base.child('presence').off('value', pcb));
    // Після обриву зв'язку Firebase прибирає присутність (onDisconnect) – відновлюємо її, щойно зв'язок повернувся
    const reassert = (on) => { if (on && !left && Object.keys(me).length) { meRef.onDisconnect().remove(); meRef.set(me).catch(() => {}); } };
    connFns.add(reassert); offs.push(() => connFns.delete(reassert));
    const evq = base.child('events').orderByChild('t').startAt(now() - 2000);
    const ecb = evq.on('child_added', (s) => {
      const m = s.val() || {};
      const msg = { topic: m.topic, data: m.data, by: m.by, peer: m.by, isMe: m.by === uid, sameTab: m.by === uid && m.tab === TAB, kind: 'viewer', guest: false };
      (handlers[m.topic] || []).forEach((h) => { try { h(msg); } catch (e) { console.error(e); } });
    });
    offs.push(() => evq.off('child_added', ecb));
    // Ведучий прибирає старі події, щоб база не росла
    const sweep = setInterval(() => {
      base.child('events').orderByChild('t').endAt(now() - 120000).limitToFirst(200).once('value', (s) => { const u = {}; s.forEach((c) => { u[c.key] = null; }); if (Object.keys(u).length) base.child('events').update(u).catch(() => {}); });
    }, 60000);
    offs.push(() => clearInterval(sweep));
    return {
      name,
      emit: async (topic, data) => { if (left) return; await base.child('events').push({ topic, data: data === undefined ? null : JSON.parse(JSON.stringify(data)), by: uid, tab: TAB, t: firebase.database.ServerValue.TIMESTAMP }); },
      on: (topic, fn) => { (handlers[topic] = handlers[topic] || []).push(fn); return () => { handlers[topic] = (handlers[topic] || []).filter((x) => x !== fn); }; },
      presence: async (patch) => { me = { ...me, ...patch }; Object.keys(me).forEach((k) => { if (me[k] === null || me[k] === undefined) delete me[k]; }); meRef.onDisconnect().remove(); await meRef.set(me); },
      peers: () => cached,
      onPeers: (fn) => { peerFns.add(fn); setTimeout(() => fn({ peers: cached, joined: cached, left: [], updated: [] }), 0); return () => peerFns.delete(fn); },
      connected: () => online,
      onConnection: (fn) => { connFns.add(fn); setTimeout(() => fn(online), 0); return () => connFns.delete(fn); },
      leave: async () => { left = true; offs.forEach((f) => f()); try { await meRef.onDisconnect().cancel(); await meRef.remove(); } catch (e) {} },
    };
  }
  const TAB = Math.random().toString(36).slice(2, 9);
  const api = {
    room: { join: async (name) => joinRoom(name) },
    db: { doc: (path) => {
      const ref = () => db.ref(path);
      return {
        get: async () => snapOf(await ref().once('value')),
        set: async (d) => ref().set(JSON.parse(JSON.stringify(d))),
        onSnapshot: (fn, onErr) => { const cb = ref().on('value', (s) => fn(snapOf(s)), (e) => onErr && onErr(e)); return () => ref().off('value', cb); },
      };
    } },
    user: { id: async () => uid, me: async () => ({ id: uid, name: '' }) },
  };
  return { use: async (n) => { await init(); return api[n] || null; } };
})();
