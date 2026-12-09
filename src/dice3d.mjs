// 3D-кубики: three.js рендер + програвання прорахованого кидка + звук ударів.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { directedThrow, DT, TRAY, HALF } from './physics.mjs';

const PIPS = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.28, .23], [.28, .5], [.28, .77], [.72, .23], [.72, .5], [.72, .77]] };
const ORDER = [1, 6, 2, 5, 3, 4]; // порядок груп BoxGeometry: +x −x +y −y +z −z

let renderer, scene, camera, canvas, dice = [], shadowFloor, host, ro, raf = 0, play = null, audio = null, muted = false, ok = true;
let opts = { body: '#183A5E', pip: '#F1F5F8' };

function faceTexture(v, kind) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  if (kind === 'color') {
    g.fillStyle = opts.body; g.fillRect(0, 0, S, S);
    const vg = g.createRadialGradient(S / 2, S / 2, S * 0.2, S / 2, S / 2, S * 0.75);
    vg.addColorStop(0, 'rgba(255,255,255,0.04)'); vg.addColorStop(1, 'rgba(0,0,0,0.12)');
    g.fillStyle = vg; g.fillRect(0, 0, S, S);
  } else { g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); }
  const r = v === 1 ? S * 0.11 : S * 0.085;
  for (const [x, y] of PIPS[v]) {
    const cx = x * S, cy = y * S;
    if (kind === 'color') {
      const pg = g.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
      pg.addColorStop(0, opts.pip); pg.addColorStop(0.75, opts.pip); pg.addColorStop(1, 'rgba(0,0,0,0.35)');
      g.fillStyle = pg;
    } else {
      const pg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      pg.addColorStop(0, '#000'); pg.addColorStop(0.7, '#222'); pg.addColorStop(1, '#fff');
      g.fillStyle = pg;
    }
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  if (kind === 'color') t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const texCache = {};
function tex(v, kind) { const key = opts.body + opts.pip + kind + v; return texCache[key] || (texCache[key] = faceTexture(v, kind)); }
function relabel(m, vals) {
  if (m.userData.vals && m.userData.vals.join() === vals.join()) return;
  m.userData.vals = vals;
  m.material.forEach((mat, i) => { mat.map = tex(vals[i], 'color'); mat.bumpMap = tex(vals[i], 'bump'); mat.needsUpdate = true; });
}

function makeDie() {
  const geo = new RoundedBoxGeometry(HALF * 2, HALF * 2, HALF * 2, 5, 0.11);
  const mats = ORDER.map((v) => new THREE.MeshPhysicalMaterial({
    map: faceTexture(v, 'color'), bumpMap: faceTexture(v, 'bump'), bumpScale: 2.2,
    roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.6,
  }));
  const m = new THREE.Mesh(geo, mats);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function fitCamera() {
  const w = host.clientWidth || 1, h = host.clientHeight || 1;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // Підбираємо відстань, щоб увесь лоток (з висотою кубика) вліз у кадр
  const dirV = new THREE.Vector3(0, 1, 0.6).normalize();
  const pts = [];
  for (const x of [-TRAY.x, TRAY.x]) for (const z of [-TRAY.z, TRAY.z]) for (const y of [0, 1.1]) pts.push(new THREE.Vector3(x, y, z));
  let d = 8;
  for (let i = 0; i < 40; i++) {
    camera.position.copy(dirV).multiplyScalar(d); camera.lookAt(0, 0, 0.15);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    const m = Math.max(...pts.map((p) => { const q = p.clone().project(camera); return Math.max(Math.abs(q.x) / 0.8, q.y > 0 ? q.y / 0.4 : -q.y / 0.48); }));
    d *= m / 0.94;
  }
  draw();
}

function draw() { if (renderer) renderer.render(scene, camera); }

function init() {
  canvas = document.createElement('canvas');
  canvas.className = 'dice-canvas';
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) { ok = false; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-4, 12, 5); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  scene.add(key, new THREE.HemisphereLight(0xffffff, 0xdfe6e0, 0.5));
  shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.18 }));
  shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);
  dice = [makeDie(), makeDie()];
  dice.forEach((d, i) => { d.position.set(i ? 0.8 : -0.8, HALF, 0.3); d.rotation.set(0, i ? 0.4 : -0.3, 0); scene.add(d); });
  ro = new ResizeObserver(() => host && fitCamera());
}

// Звук: короткий шум через смуговий фільтр – «клац» кубика
function knock(type, v) {
  if (muted || !audio) return;
  const t = audio.currentTime, dur = type === 'die' ? 0.05 : 0.08;
  const buf = audio.createBuffer(1, Math.ceil(audio.sampleRate * dur), audio.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 4);
  const src = audio.createBufferSource(); src.buffer = buf;
  const f = audio.createBiquadFilter(); f.type = 'bandpass';
  f.frequency.value = type === 'die' ? 2600 + Math.random() * 600 : type === 'wall' ? 700 : 1100 + Math.random() * 300;
  f.Q.value = type === 'die' ? 6 : 2.5;
  const g = audio.createGain(); g.gain.value = Math.min(1, v / 9) * (type === 'die' ? 0.9 : 0.55);
  src.connect(f).connect(g).connect(audio.destination); src.start(t);
}

function frameAt(i) {
  const fr = play.sim.frames, a = fr[Math.min(i | 0, fr.length - 1)], b = fr[Math.min((i | 0) + 1, fr.length - 1)], k = i - (i | 0);
  dice.forEach((d, j) => {
    const A = a[j], B = b[j];
    d.position.set(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k);
    d.quaternion.set(A[3], A[4], A[5], A[6]).slerp(new THREE.Quaternion(B[3], B[4], B[5], B[6]), k);
  });
}

function loop() {
  const p = play, now = performance.now();
  const fi = (now - p.t0) / 1000 / DT;
  while (p.next < p.sim.impacts.length && p.sim.impacts[p.next].f <= fi) { const im = p.sim.impacts[p.next++]; if (now - p.lastSound > 18 || im.type === 'die') { knock(im.type, im.v); p.lastSound = now; } }
  const scale = Math.min(1, (now - p.t0) / 90);
  dice.forEach((d) => d.scale.setScalar(0.6 + 0.4 * scale));
  frameAt(fi);
  draw();
  if (fi >= p.sim.frames.length - 1) { raf = 0; const res = p.sim.values; play = null; p.resolve(res); return; }
  raf = requestAnimationFrame(loop);
}

export const Dice3D = {
  get ok() { return ok; },
  setColors(body, pip) { opts = { body, pip }; if (dice.length) dice.forEach((d) => d.material.forEach((m, k) => { m.map = faceTexture(ORDER[k], 'color'); m.needsUpdate = true; })); draw(); },
  setMuted(m) { muted = m; },
  get muted() { return muted; },
  attach(el) {
    if (!renderer && ok) init();
    if (!ok || !el) return false;
    if (host !== el) { if (host) ro.unobserve(host); host = el; ro.observe(el); }
    if (canvas.parentNode !== el) el.prepend(canvas);
    fitCamera();
    return true;
  },
  // Кидок: повертає Promise<[a, b]>, що виконується, коли кубики зупинились
  // want = [a, b]: грані перепозначаються так, щоб кубики зупинились саме на цих значеннях
  // (протилежні грані й далі дають у сумі 7). Без want – значення з фізики.
  throw(force, want) {
    if (!ok) return null;
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { audio = null; }
    const sim = directedThrow(force);
    dice.forEach((m, k) => {
      const vals = ORDER.slice(), top = sim.values[k], w = want && want[k];
      if (w && w !== top) {
        const sw = (x, y) => { const i = vals.indexOf(x), j = vals.indexOf(y); vals[i] = y; vals[j] = x; };
        if (w === 7 - top) sw(top, w); else { sw(top, w); sw(7 - top, 7 - w); }
      }
      relabel(m, vals);
    });
    if (want) sim.values = want.slice();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    return new Promise((resolve) => {
      play = { sim, t0: performance.now(), next: 0, lastSound: 0, resolve };
      if (reduce) { play.t0 -= sim.frames.length * DT * 1000; }
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    });
  },
  get rolling() { return !!play; },
  sfx(type, v) {
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    knock(type === 'hop' ? 'wall' : type, v);
  },
};
