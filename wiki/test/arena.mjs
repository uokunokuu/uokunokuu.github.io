// CPU同士をたくさん戦わせて、止まったり壊れたりしないか確かめる
import assert from 'node:assert/strict';
import { Game, CHARS, STAGE } from '../public/games/arena/engine.js';

const seeded = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const ids = Object.keys(CHARS);
const used = new Set();
const lengths = [];
for (let seed = 1; seed <= 40; seed++) {
  const rand = seeded(seed);
  const n = 2 + (seed % 3);
  const players = [...Array(n)].map((_, i) => ({ char: ids[(seed + i) % ids.length], cpu: true, level: (seed + i) % 3, label: `CPU${i}` }));
  const g = new Game({ players, stocks: 2, random: rand });
  let frames = 0;
  while (!(g.over && g.overTimer > 60) && frames < 60 * 60 * 8) {
    g.step([]);
    frames++;
    for (const f of g.fighters) {
      for (const k of ['x', 'y', 'vx', 'vy', 'damage']) assert.ok(Number.isFinite(f[k]), `seed ${seed}: ${k} is ${f[k]}`);
      if (f.move) used.add(`${f.charId}.${f.move.key}`);
      if (f.onGround && !f.out && !f.respawn) assert.ok(f.y === STAGE.main.y || STAGE.plats.some((p) => p.y === f.y), 'grounded on a floor');
    }
  }
  assert.ok(g.over, `seed ${seed}: game did not finish in 8 minutes`);
  const places = g.fighters.map((f) => f.place).sort();
  assert.deepEqual(places, [...Array(n)].map((_, i) => i + 1), `seed ${seed}: places ${places}`);
  lengths.push(frames / 60);
}
for (const id of ids) for (const mv of ['attack', 'up', 'special', 'upSpecial']) assert.ok(used.has(`${id}.${mv}`), `${id}.${mv} never used`);
lengths.sort((a, b) => a - b);
console.log(`ok 40 CPU matches finished; length median ${lengths[20].toFixed(0)}s, max ${lengths.at(-1).toFixed(0)}s; moves used: ${used.size}`);

// 人間の入力：ため気弾、ガード、復帰
const g = new Game({ players: [{ char: 'hayate', label: '1P' }, { char: 'gen', label: '2P' }], stocks: 3 });
const run = (n, a = {}, b = {}) => { for (let i = 0; i < n; i++) g.step([{ ...a }, { ...b }]); };
run(181);
run(1, { specialP: true, specialH: true });
run(70, { specialH: true });
run(1, {});
assert.equal(g.projectiles.length, 1);
assert.ok(g.projectiles[0].r > 24, 'charged beam is big');
run(1, {}, { guardH: true });
run(80, {}, { guardH: true });
assert.equal(g.fighters[1].damage, 0, 'guard blocks the beam');
assert.ok(g.fighters[1].shield < 100);
const p1 = g.fighters[0];
Object.assign(p1, { x: STAGE.main.x1 - 160, y: STAGE.main.y + 60, onGround: false, vy: 2, jumps: 1, move: null, lag: 0 });
run(1, { right: true, jumpP: true });
run(20, { right: true });
run(1, { right: true, up: true, specialP: true });
run(60, { right: true });
assert.ok(p1.onGround && p1.x >= STAGE.main.x1, 'recovers to stage with jump + up special');
console.log('ok human inputs: charged beam, guard, recovery');
