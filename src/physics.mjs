// Фізика кидка: прораховуємо кидок наперед, записуємо кадри й події (удари, ребро).
import * as CANNON from 'cannon-es';

export const DT = 1 / 120;
export const HALF = 0.5;             // половина ребра кубика
export const TRAY = { x: 3.4, z: 3.4 }; // половина ширини лотка (центр поля)

// Грані: +x 1, -x 6, +y 2, -y 5, +z 3, -z 4 (протилежні дають 7)
export const FACES = [
  { n: [1, 0, 0], v: 1 }, { n: [-1, 0, 0], v: 6 },
  { n: [0, 1, 0], v: 2 }, { n: [0, -1, 0], v: 5 },
  { n: [0, 0, 1], v: 3 }, { n: [0, 0, -1], v: 4 },
];

function rnd(a, b) { return a + Math.random() * (b - a); }

function topFace(q) {
  let best = -2, val = 0;
  for (const f of FACES) {
    const w = q.vmult(new CANNON.Vec3(...f.n));
    if (w.y > best) { best = w.y; val = f.v; }
  }
  return { val, align: best };
}

// Наскільки кубик «плаский»: 1 – лежить на грані, ~0.71 – на ребрі, ~0.58 – на куті
function flatness(q) {
  let m = 0;
  for (const a of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) m = Math.max(m, Math.abs(q.vmult(new CANNON.Vec3(...a)).y));
  return m;
}

export function simulate(prev) {
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -22, 0) });
  world.allowSleep = true;
  world.solver.iterations = 20;
  const mFloor = new CANNON.Material('floor'), mWall = new CANNON.Material('wall'), mDie = new CANNON.Material('die');
  world.addContactMaterial(new CANNON.ContactMaterial(mFloor, mDie, { friction: 0.32, restitution: 0.32 }));
  world.addContactMaterial(new CANNON.ContactMaterial(mWall, mDie, { friction: 0.1, restitution: 0.55 }));
  world.addContactMaterial(new CANNON.ContactMaterial(mDie, mDie, { friction: 0.15, restitution: 0.45 }));

  const floor = new CANNON.Body({ mass: 0, material: mFloor, shape: new CANNON.Plane() });
  floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(floor);
  const walls = [
    [TRAY.x, 0, 0, 0, -Math.PI / 2], [-TRAY.x, 0, 0, 0, Math.PI / 2],
    [0, 0, TRAY.z, 0, Math.PI], [0, 0, -TRAY.z, 0, 0],
  ];
  for (const [x, y, z, rx, ry] of walls) {
    const w = new CANNON.Body({ mass: 0, material: mWall, shape: new CANNON.Plane() });
    w.position.set(x, y, z); w.quaternion.setFromEuler(rx, ry, 0); world.addBody(w);
  }

  // Звідки кидаємо: з випадкової сторони лотка, в бік центру
  const ang = rnd(0, Math.PI * 2);
  const dir = new CANNON.Vec3(-Math.cos(ang), 0, -Math.sin(ang));
  const side = new CANNON.Vec3(-dir.z, 0, dir.x);
  const speed = rnd(7, 11);
  const dice = [0, 1].map((i) => {
    const b = new CANNON.Body({ mass: 1, material: mDie, shape: new CANNON.Box(new CANNON.Vec3(HALF, HALF, HALF)) });
    b.linearDamping = 0.08; b.angularDamping = 0.12;
    b.sleepSpeedLimit = 0.08; b.sleepTimeLimit = 0.25;
    const off = (i ? 1 : -1) * rnd(0.6, 1.1);
    b.position.set(-dir.x * (TRAY.x - 0.8) + side.x * off, rnd(2.5, 4), -dir.z * (TRAY.z - 0.8) + side.z * off);
    b.quaternion.setFromEuler(rnd(0, 6.3), rnd(0, 6.3), rnd(0, 6.3));
    const s = speed * rnd(0.85, 1.1);
    const spread = rnd(-0.35, 0.35);
    b.velocity.set((dir.x + side.x * spread) * s, rnd(-2, 1), (dir.z + side.z * spread) * s);
    b.angularVelocity.set(rnd(-18, 18), rnd(-18, 18), rnd(-18, 18));
    world.addBody(b);
    return b;
  });

  const impacts = [];
  let diceHit = 0;
  dice.forEach((b, i) => b.addEventListener('collide', (e) => {
    const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
    const other = e.body;
    const isDie = dice.includes(other);
    if (isDie && i === 1) return; // удар двох кубиків рахуємо один раз
    if (isDie) diceHit = Math.max(diceHit, v);
    if (v > 0.6) impacts.push({ f: frames.length, v, type: isDie ? 'die' : other === floor ? 'floor' : 'wall' });
  }));

  const frames = [];
  const edgeRun = [0, 0], edgeMax = [0, 0];
  const maxSteps = 8 / DT;
  for (let s = 0; s < maxSteps; s++) {
    world.step(DT);
    frames.push(dice.map((b) => [b.position.x, b.position.y, b.position.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w]));
    dice.forEach((b, i) => {
      const fl = flatness(b.quaternion);
      const onEdge = fl < 0.86 && b.position.y < 0.85 && b.velocity.length() < 0.9;
      edgeRun[i] = onEdge ? edgeRun[i] + 1 : 0;
      edgeMax[i] = Math.max(edgeMax[i], edgeRun[i]);
    });
    if (dice.every((b) => b.sleepState === CANNON.Body.SLEEPING)) break;
  }
  const res = dice.map((b) => topFace(b.quaternion));
  const inside = dice.every((b) => Math.abs(b.position.x) < TRAY.x && Math.abs(b.position.z) < TRAY.z && b.position.y < 0.6);
  return {
    frames, impacts, values: res.map((r) => r.val),
    ok: inside && res.every((r) => r.align > 0.995),
    diceHit, edge: Math.max(...edgeMax) * DT, seconds: frames.length * DT,
  };
}

// Режисер: обираємо сценарій і шукаємо кидок, що йому відповідає
export function directedThrow(force) {
  const r = Math.random();
  const want = force || (r < 0.18 ? 'edge' : r < 0.5 ? 'hit' : 'any');
  let fallback = null;
  for (let i = 0; i < 80; i++) {
    const s = simulate();
    if (!s.ok || s.seconds > 6.5) continue;
    fallback = fallback || s;
    if (want === 'edge' && s.edge >= 0.35 && s.edge < 1.8) return { ...s, want };
    if (want === 'hit' && s.diceHit > 1.5) return { ...s, want };
    if (want === 'any') return { ...s, want };
  }
  return { ...(fallback || simulate()), want: 'fallback' };
}
