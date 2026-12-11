// ぶっとびアリーナ：ルールと動き（画面とは切り離してある）
export const STAGE = {
  main: { x1: 300, x2: 980, y: 520, bottom: 640 },
  plats: [
    { x1: 395, x2: 560, y: 395 },
    { x1: 720, x2: 885, y: 395 },
    { x1: 562, x2: 718, y: 275 },
  ],
  blast: { left: -320, right: 1600, top: -300, bottom: 1000 },
  spawns: [420, 860, 560, 720],
};
export const SLOT_COLORS = ['#ff4d4d', '#3d8bff', '#ffc233', '#3fcf6e'];
const G = 0.6;

// cx, cy は足元からの位置（cx は向いている方向がプラス）
const hb = (cx, cy, w, h, dmg, base, growth, angle, from, to, group = 0) => ({ cx, cy, w, h, dmg, base, growth, angle, from, to, group });

const rushHits = [...Array(8)].map((_, k) => hb(66, -58, 104, 58, 1.5, 2.5, 0, 15, 8 + k * 4, 9 + k * 4, k + 1))
  .concat(hb(74, -58, 112, 62, 5, 7, 0.13, 38, 42, 45, 99));

export const CHARS = {
  hayate: {
    name: 'ハヤテ', role: '気弾の格闘家', desc: 'バランス型。必殺ワザを長押しすると大きな気弾になる。',
    look: { style: 'hayate', body: '#14a19c', trim: '#fff4dc', legs: '#0d6f6c', hair: '#2b2233', skin: '#f3c7a1', belt: '#f0b429' },
    w: 42, h: 86, walk: 6.4, air: 5.4, jump: 13.6, djump: 12.6, fall: 11, weight: 100, recover: 17, reach: 72,
    moves: {
      attack: { total: 20, pose: 'punch', hits: [hb(38, -58, 54, 30, 6, 4, 0.11, 40, 5, 8)] },
      up: { total: 26, pose: 'uppercut', hits: [hb(6, -104, 62, 50, 8, 5, 0.15, 88, 6, 11)] },
      low: { total: 24, pose: 'sweep', hits: [hb(42, -12, 72, 26, 7, 4, 0.11, 25, 6, 10)] },
      air: { total: 26, pose: 'kick', air: true, hits: [hb(34, -44, 62, 46, 7, 4, 0.11, 42, 5, 12)] },
      downAir: { total: 30, pose: 'stomp', air: true, hits: [hb(0, 10, 54, 36, 9, 3, 0.12, -80, 9, 13)] },
      upSpecial: { total: 32, pose: 'rise', recover: true, hits: [hb(0, -50, 66, 98, 6, 5, 0.08, 80, 3, 15)] },
      special: { kind: 'beam', maxCharge: 60, pose: 'beam' },
    },
  },
  biyon: {
    name: 'ビヨン', role: 'のびる腕の船乗り', desc: '腕がゴムのようにのびて遠くまで届く。必殺ワザは連続パンチ。',
    look: { style: 'biyon', body: '#2f6fd6', trim: '#ffd34d', legs: '#24417a', hair: '#3a2a1a', skin: '#f1c49b', band: '#e5483f' },
    w: 42, h: 84, walk: 6.0, air: 5.0, jump: 14.2, djump: 13.2, fall: 9.5, weight: 92, recover: 19, reach: 150,
    moves: {
      attack: { total: 28, pose: 'stretch', stretch: 150, hits: [hb(96, -58, 130, 24, 7, 5, 0.11, 35, 8, 12)] },
      up: { total: 30, pose: 'stretchUp', stretch: 130, hits: [hb(0, -150, 34, 120, 8, 5, 0.14, 90, 8, 13)] },
      low: { total: 26, pose: 'sweep', hits: [hb(60, -10, 112, 24, 6, 4, 0.1, 20, 7, 11)] },
      air: { total: 28, pose: 'spin', air: true, hits: [hb(0, -46, 132, 46, 6, 4, 0.11, 40, 6, 14)] },
      downAir: { total: 30, pose: 'stomp', air: true, hits: [hb(0, 10, 54, 36, 8, 3, 0.12, -80, 9, 13)] },
      upSpecial: { total: 34, pose: 'rise', recover: true, hits: [hb(0, -60, 52, 112, 5, 5, 0.07, 80, 3, 14)] },
      special: { kind: 'rush', total: 54, pose: 'rush', hits: rushHits },
    },
  },
  gen: {
    name: 'ゲン', role: 'オーラの拳士', desc: 'パワー型で重く、吹っ飛びにくい。必殺ワザは長押しでためる一撃パンチ。',
    look: { style: 'gen', body: '#e0592a', trim: '#2d2a26', legs: '#3b3531', hair: '#1f1a17', skin: '#e9b48a', glove: '#ffd23f' },
    w: 46, h: 88, walk: 5.6, air: 4.7, jump: 13, djump: 12, fall: 12, weight: 114, recover: 15.5, reach: 76,
    moves: {
      attack: { total: 24, pose: 'punch', hits: [hb(40, -56, 58, 34, 9, 5, 0.13, 38, 7, 10)] },
      up: { total: 30, pose: 'uppercut', hits: [hb(10, -108, 64, 54, 10, 6, 0.16, 85, 8, 13)] },
      low: { total: 28, pose: 'sweep', hits: [hb(44, -12, 78, 28, 9, 5, 0.12, 28, 8, 12)] },
      air: { total: 30, pose: 'kick', air: true, hits: [hb(36, -44, 64, 48, 9, 5, 0.12, 40, 7, 13)] },
      downAir: { total: 34, pose: 'stomp', air: true, hits: [hb(0, 10, 58, 38, 11, 4, 0.13, -80, 11, 15)] },
      upSpecial: { total: 32, pose: 'rise', recover: true, hits: [hb(0, -50, 66, 98, 7, 6, 0.09, 80, 3, 14)] },
      special: { kind: 'charge', maxCharge: 90, pose: 'charge' },
    },
  },
  tsubaki: {
    name: 'ツバキ', role: '二刀流の剣士', desc: 'すばやく、刀で遠くまで届く。必殺ワザは相手を巻き上げるつむじ風。',
    look: { style: 'tsubaki', body: '#7b4bd1', trim: '#f2e9ff', legs: '#3d2670', hair: '#2a1f3d', skin: '#f4cfb0', blade: '#dfe8f2' },
    w: 40, h: 86, walk: 6.9, air: 5.8, jump: 13.8, djump: 12.8, fall: 10.5, weight: 94, recover: 17, reach: 100,
    moves: {
      attack: { total: 22, pose: 'slash', hits: [hb(54, -56, 98, 56, 6, 4, 0.11, 40, 4, 8)] },
      up: { total: 26, pose: 'slashUp', hits: [hb(4, -110, 106, 56, 7, 5, 0.15, 88, 6, 11)] },
      low: { total: 24, pose: 'slashLow', hits: [hb(56, -16, 102, 32, 6, 4, 0.1, 25, 5, 9)] },
      air: { total: 26, pose: 'spinSlash', air: true, hits: [hb(0, -44, 136, 76, 7, 4, 0.11, 45, 5, 13)] },
      downAir: { total: 30, pose: 'stabDown', air: true, hits: [hb(0, 14, 42, 52, 8, 3, 0.12, -80, 8, 13)] },
      upSpecial: { total: 32, pose: 'rise', recover: true, hits: [hb(0, -50, 92, 102, 2, 3, 0.02, 85, 3, 6, 1), hb(0, -50, 92, 102, 2, 3, 0.02, 85, 7, 10, 2), hb(0, -50, 92, 102, 4, 6, 0.09, 80, 11, 14, 3)] },
      special: { kind: 'tornado', total: 34, pose: 'slash' },
    },
  },
};

export const EMPTY_INPUT = Object.freeze({ left: false, right: false, up: false, down: false, downP: false, jumpP: false, attackP: false, specialP: false, specialH: false, guardP: false, guardH: false });
const AI_LEVELS = [
  { react: 22, miss: 0.45, guard: 0.05 },
  { react: 11, miss: 0.18, guard: 0.2 },
  { react: 5, miss: 0.04, guard: 0.4 },
];

function makeFighter(i, p, stocks) {
  const ch = CHARS[p.char];
  const x = STAGE.spawns[i];
  return {
    idx: i, charId: p.char, ch, label: p.label, color: SLOT_COLORS[i],
    cpu: p.cpu ? { level: p.level ?? 1, timer: 20 + i * 3, left: false, right: false, specialHold: 0, guardHold: 0 } : null,
    x, y: STAGE.main.y, vx: 0, vy: 0, facing: x < 640 ? 1 : -1, w: ch.w, h: ch.h,
    onGround: true, platform: 'main', jumps: 1, damage: 0, stocks, out: false, respawn: 0, hover: 0,
    invuln: 0, dodge: 0, canDodge: true, hitstun: 0, lag: 0, stun: 0, guarding: false, shield: 100,
    move: null, freefall: false, fastfall: false, dropTimer: 0, tumble: 0, anim: 0, lastHit: null, kos: 0, place: 0,
  };
}

const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
const hurtable = (t) => !t.out && t.respawn === 0 && t.invuln === 0 && t.dodge === 0;

export class Game {
  constructor({ players, stocks = 3, random = Math.random }) {
    this.rand = random;
    this.fighters = players.map((p, i) => makeFighter(i, p, stocks));
    this.projectiles = [];
    this.effects = [];
    this.events = [];
    this.hitlag = 0;
    this.shake = 0;
    this.frame = 0;
    this.countdown = 180;
    this.goFrame = -999;
    this.over = false;
    this.overTimer = 0;
  }

  step(inputs = []) {
    this.frame++;
    this.events.length = 0;
    this.effects = this.effects.filter((e) => --e.life > 0);
    this.shake *= 0.86;
    if (this.countdown > 0) {
      this.countdown--;
      if (this.countdown % 60 === 0) this.events.push({ type: this.countdown ? 'count' : 'go' });
      if (this.countdown === 0) this.goFrame = this.frame;
      return;
    }
    if (this.over) this.overTimer++;
    if (this.hitlag > 0) { this.hitlag--; return; }
    for (const f of this.fighters) {
      if (f.out) continue;
      update(this, f, f.cpu ? think(this, f) : inputs[f.idx] ?? EMPTY_INPUT);
    }
    this.updateProjectiles();
    this.checkHits();
    for (const f of this.fighters) {
      const B = STAGE.blast;
      if (!f.out && f.respawn === 0 && (f.x < B.left || f.x > B.right || f.y < B.top || f.y > B.bottom)) this.ko(f);
    }
    const alive = this.fighters.filter((f) => !f.out);
    if (!this.over && alive.length <= 1) {
      this.over = true;
      if (alive[0]) alive[0].place = 1;
      this.events.push({ type: 'end' });
    }
  }

  effect(kind, x, y, extra = {}) {
    this.effects.push({ kind, x, y, life: 20, max: 20, ...extra, ...(extra.life ? { max: extra.life } : {}) });
  }

  updateProjectiles() {
    for (const p of this.projectiles) {
      p.age++;
      p.x += p.vx;
      p.y += p.vy;
      if (p.kind === 'wind') p.vx *= 0.995;
    }
    this.projectiles = this.projectiles.filter((p) => p.age < p.life && !p.dead);
  }

  checkHits() {
    for (const f of this.fighters) {
      if (f.out || f.respawn || !f.move) continue;
      for (const h of activeHits(f)) {
        const bx = f.x + h.cx * f.facing - h.w / 2;
        const by = f.y + h.cy - h.h / 2;
        for (const t of this.fighters) {
          if (t === f || !hurtable(t) || !overlap(bx, by, h.w, h.h, t.x - t.w / 2, t.y - t.h, t.w, t.h)) continue;
          const key = `${h.group}:${t.idx}`;
          if (f.move.hit.has(key)) continue;
          f.move.hit.add(key);
          this.hit(f, t, h, f.facing, (Math.max(bx, t.x - t.w / 2) + Math.min(bx + h.w, t.x + t.w / 2)) / 2, (Math.max(by, t.y - t.h) + Math.min(by + h.h, t.y)) / 2);
          if (!f.move) break;
        }
        if (!f.move) break;
      }
    }
    for (const p of this.projectiles) {
      for (const t of this.fighters) {
        if (t.idx === p.owner || !hurtable(t) || !overlap(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2, t.x - t.w / 2, t.y - t.h, t.w, t.h)) continue;
        const key = p.every ? `${t.idx}:${Math.floor(p.age / p.every)}` : `${t.idx}`;
        if (p.hit.has(key)) continue;
        p.hit.add(key);
        this.hit(this.fighters[p.owner], t, p.hb, Math.sign(p.vx) || 1, p.x, p.y);
        if (!p.every) p.dead = true;
      }
    }
  }

  hit(by, t, h, dir, x, y) {
    if (t.guarding) {
      t.shield -= h.dmg * 1.5;
      t.vx = dir * Math.min(7, 1.5 + h.dmg * 0.35);
      this.hitlag = Math.max(this.hitlag, 3);
      this.effect('block', x, y, { life: 14 });
      this.events.push({ type: 'block' });
      if (t.shield <= 0) breakShield(this, t);
      return;
    }
    t.damage = Math.min(999, t.damage + h.dmg);
    const v = (h.base + t.damage * h.growth) * (100 / t.ch.weight);
    const a = (h.angle * Math.PI) / 180;
    t.vx = Math.cos(a) * v * dir;
    t.vy = -Math.sin(a) * v;
    if (t.onGround && t.vy > 0) t.vy = -t.vy * 0.4;
    if (t.vy < -0.5) t.onGround = false;
    t.hitstun = Math.min(80, Math.round(v * 1.7) + 3);
    Object.assign(t, { move: null, guarding: false, lag: 0, fastfall: false, freefall: false, hover: 0, lastHit: by.idx });
    this.hitlag = Math.max(this.hitlag, Math.min(14, Math.round(3 + h.dmg * 0.45)));
    if (v > 18) this.shake = Math.max(this.shake, Math.min(18, v * 0.4));
    this.effect('spark', x, y, { size: 14 + Math.min(40, v * 1.4), life: 14, color: by.color });
    this.events.push({ type: 'hit', power: v });
  }

  ko(f) {
    const B = STAGE.blast;
    f.stocks--;
    if (f.lastHit !== null && f.lastHit !== f.idx) this.fighters[f.lastHit].kos++;
    this.effect('ko', Math.max(B.left + 60, Math.min(B.right - 60, f.x)), Math.max(B.top + 60, Math.min(B.bottom - 60, f.y - f.h / 2)), { life: 50, color: f.color });
    this.shake = 20;
    this.events.push({ type: 'ko' });
    Object.assign(f, { move: null, hitstun: 0, vx: 0, vy: 0 });
    if (f.stocks <= 0) {
      f.out = true;
      f.place = this.fighters.filter((o) => !o.out).length + 1;
    } else {
      f.respawn = 80;
    }
  }
}

function breakShield(g, t) {
  Object.assign(t, { guarding: false, shield: 30, stun: 110, vy: -8, onGround: false });
  g.effect('ring', t.x, t.y - t.h / 2, { size: 80, life: 24, color: '#7fd3ff' });
  g.events.push({ type: 'break' });
}

function respawn(g, f) {
  Object.assign(f, {
    x: 640 + (f.idx - 1.5) * 90, y: 170, vx: 0, vy: 0, damage: 0, invuln: 150, hover: 150, onGround: false,
    jumps: 1, freefall: false, fastfall: false, canDodge: true, shield: 100, lastHit: null, stun: 0, lag: 0, guarding: false,
  });
}

function activeHits(f) {
  const mv = f.move;
  const def = mv.def;
  if (def.kind === 'charge') {
    if (mv.phase !== 1) return [];
    const c = mv.charge / def.maxCharge;
    return [{ cx: 34, cy: -54, w: 66, h: 46, dmg: Math.round(10 + c * 20), base: 6 + c * 5, growth: 0.13 + c * 0.13, angle: 40, group: 0 }];
  }
  return def.hits ? def.hits.filter((h) => mv.f >= h.from && mv.f <= h.to) : [];
}

function startMove(g, f, key, dirX) {
  if (f.onGround && dirX) f.facing = dirX;
  f.move = { key, def: f.ch.moves[key], f: 0, hit: new Set(), charge: 0, phase: 0, t: 0 };
}

function runMove(g, f, inp, dirX) {
  const mv = f.move;
  const def = mv.def;
  const ch = f.ch;
  mv.f++;
  if (f.onGround) f.vx *= 0.8;
  else f.vx += (dirX * ch.air * 0.6 - f.vx) * 0.05;

  if (def.kind === 'beam' || def.kind === 'charge') {
    if (mv.phase === 0) {
      if (inp.specialH && mv.charge < def.maxCharge) {
        mv.charge++;
        if (!f.onGround) f.vy *= 0.85;
      } else if (mv.f >= 6) {
        mv.phase = 1;
        mv.t = 0;
        const c = mv.charge / def.maxCharge;
        if (def.kind === 'beam') {
          g.projectiles.push({
            kind: 'ki', owner: f.idx, x: f.x + f.facing * 40, y: f.y - 58, vx: f.facing * (12 + c * 3), vy: 0,
            r: 9 + c * 16, age: 0, life: 85, every: 0, hit: new Set(), charge: c,
            hb: { dmg: Math.round(4 + c * 14), base: 3 + c * 5, growth: 0.05 + c * 0.1, angle: 30 },
          });
          g.events.push({ type: 'beam', power: c });
        } else {
          g.events.push({ type: 'dash', power: c });
        }
      }
      return;
    }
    mv.t++;
    if (def.kind === 'beam') {
      if (mv.t >= 20) f.move = null;
    } else if (mv.phase === 1) {
      f.vx = f.facing * (10 + mv.charge * 0.05);
      if (!f.onGround) f.vy *= 0.5;
      if (mv.t >= 12) { mv.phase = 2; mv.t = 0; }
    } else {
      f.vx *= 0.8;
      if (mv.t >= 20) f.move = null;
    }
    return;
  }

  if (def.kind === 'tornado' && mv.f === 10 && !g.projectiles.some((p) => p.owner === f.idx && p.kind === 'wind')) {
    g.projectiles.push({
      kind: 'wind', owner: f.idx, x: f.x + f.facing * 50, y: f.y - 46, vx: f.facing * 5.5, vy: 0, r: 34,
      age: 0, life: 80, every: 9, hit: new Set(), hb: { dmg: 2, base: 4, growth: 0.03, angle: 82 },
    });
    g.events.push({ type: 'wind' });
  }
  if (def.kind === 'rush' && mv.f >= 8 && mv.f <= 44 && f.onGround) f.vx = f.facing * 1.6;
  if (def.recover && mv.f === 3) {
    f.vy = -ch.recover;
    f.vx = dirX * 3.5;
    f.onGround = false;
    f.fastfall = false;
    g.effect('ring', f.x, f.y, { size: 50, life: 16, color: '#ffffff' });
    g.events.push({ type: 'jump' });
  }
  if (mv.f >= def.total) {
    f.move = null;
    if (def.recover && !f.onGround) f.freefall = true;
  }
}

function update(g, f, inp) {
  const ch = f.ch;
  f.anim++;
  if (f.respawn > 0) {
    if (--f.respawn === 0) respawn(g, f);
    return;
  }
  if (f.invuln > 0) f.invuln--;
  if (f.dodge > 0) f.dodge--;
  const dirX = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  if (!f.guarding) f.shield = Math.min(100, f.shield + 0.2);

  if (f.hover > 0) {
    f.hover--;
    if (dirX || inp.jumpP || inp.attackP || inp.specialP || inp.downP || inp.guardP) f.hover = 0;
    else { f.vx = 0; f.vy = 0; return; }
  }
  if (f.hitstun > 0) {
    f.hitstun--;
    f.vx *= 0.96;
    f.vy = f.vy * 0.96 + G * 0.8;
    if (Math.hypot(f.vx, f.vy) > 9) f.tumble += 0.25 * (Math.sign(f.vx) || 1);
    move(g, f, false);
    return;
  }
  f.tumble = 0;
  if (f.stun > 0) { f.stun--; f.vx *= 0.85; move(g, f, true); return; }
  if (f.lag > 0) { f.lag--; f.vx *= f.onGround ? 0.8 : 0.98; move(g, f, true); return; }

  if (f.guarding) {
    if (!inp.guardH || !f.onGround) {
      f.guarding = false;
      f.lag = 5;
    } else {
      f.shield -= 0.3;
      if (f.shield <= 0) breakShield(g, f);
      f.vx *= 0.75;
      move(g, f, true);
      return;
    }
  }
  if (f.move) { runMove(g, f, inp, dirX); move(g, f, true); return; }

  if (f.onGround && dirX) f.facing = dirX;
  if (inp.guardH && f.onGround) { f.guarding = true; f.vx *= 0.5; move(g, f, true); return; }
  if (inp.guardP && !f.onGround && f.canDodge) {
    Object.assign(f, { canDodge: false, dodge: 24, lag: 30, vx: dirX * 7, vy: inp.up ? -7 : inp.down ? 7 : f.vy * 0.3, fastfall: false });
    g.events.push({ type: 'dodge' });
    move(g, f, true);
    return;
  }
  if (!f.freefall) {
    if (inp.specialP) {
      startMove(g, f, inp.up ? 'upSpecial' : 'special', dirX);
      move(g, f, true);
      return;
    }
    if (inp.attackP) {
      startMove(g, f, inp.up ? 'up' : f.onGround ? (inp.down ? 'low' : 'attack') : inp.down ? 'downAir' : 'air', dirX);
      move(g, f, true);
      return;
    }
    if (inp.jumpP) {
      if (f.onGround) {
        f.vy = -ch.jump;
        f.vx += dirX * 1.5;
        f.onGround = false;
        g.effect('dust', f.x, f.y, { life: 16 });
        g.events.push({ type: 'jump' });
      } else if (f.jumps > 0) {
        f.jumps--;
        f.vy = -ch.djump;
        f.vx = dirX * ch.air;
        f.fastfall = false;
        g.effect('ring', f.x, f.y, { size: 36, life: 14, color: '#ffffff' });
        g.events.push({ type: 'jump' });
      }
    }
  }
  if (f.onGround) {
    if (dirX) f.vx += (dirX * ch.walk - f.vx) * 0.3;
    else f.vx *= 0.72;
    if (inp.downP && f.platform !== 'main') {
      f.onGround = false;
      f.dropTimer = 10;
      f.y += 1;
    }
  } else {
    const max = ch.air * (f.freefall ? 0.55 : 1);
    if (dirX) f.vx += (dirX * max - f.vx) * 0.1;
    else f.vx *= 0.985;
    if (inp.downP && f.vy > -1) f.fastfall = true;
  }
  move(g, f, true);
}

function land(g, f, y, platform) {
  const hard = f.vy > 8;
  Object.assign(f, { y, vy: 0, onGround: true, platform, jumps: 1, freefall: false, fastfall: false, canDodge: true });
  if (f.move && (f.move.def.air || f.move.def.recover)) { f.move = null; f.lag = 6; }
  if (f.hitstun > 0) { f.hitstun = 0; f.lag = 14; f.vx *= 0.4; }
  if (hard) g.effect('dust', f.x, y, { life: 14 });
}

function move(g, f, gravity) {
  if (!f.onGround) {
    f.vy += gravity ? G : 0;
    if (gravity) f.vy = Math.min(f.vy, f.fastfall ? f.ch.fall * 1.6 : f.ch.fall);
  }
  const px = f.x;
  const py = f.y;
  f.x += f.vx;
  f.y += f.vy;
  if (f.dropTimer > 0) f.dropTimer--;
  const m = STAGE.main;
  const half = f.w / 2;

  if (f.onGround) {
    const p = f.platform === 'main' ? m : STAGE.plats[f.platform];
    if (f.x < p.x1 || f.x > p.x2) f.onGround = false;
    else f.y = p.y;
  }
  // 本体の足場（下からも横からも通れない）
  if (!f.onGround && f.x + half > m.x1 && f.x - half < m.x2 && f.y > m.y && f.y - f.h < m.bottom) {
    if (py <= m.y + 0.5 && f.x >= m.x1 && f.x <= m.x2) land(g, f, m.y, 'main');
    else if (py - f.h >= m.bottom - 0.5) { f.y = m.bottom + f.h; f.vy = Math.max(0, f.vy); }
    else if (px <= (m.x1 + m.x2) / 2) { f.x = m.x1 - half; f.vx = f.hitstun ? -Math.abs(f.vx) * 0.5 : Math.min(0, f.vx); }
    else { f.x = m.x2 + half; f.vx = f.hitstun ? Math.abs(f.vx) * 0.5 : Math.max(0, f.vx); }
  }
  // すり抜けられる足場
  if (!f.onGround && f.vy >= 0 && f.dropTimer === 0) {
    STAGE.plats.forEach((p, i) => {
      if (!f.onGround && f.x >= p.x1 && f.x <= p.x2 && py <= p.y && f.y >= p.y) land(g, f, p.y, i);
    });
  }
}

function think(g, f) {
  const ai = f.cpu;
  const L = AI_LEVELS[ai.level] ?? AI_LEVELS[1];
  const ch = f.ch;
  const m = STAGE.main;
  const r = g.rand;
  if (ai.specialHold > 0) ai.specialHold--;
  if (ai.guardHold > 0) ai.guardHold--;
  const inp = { ...EMPTY_INPUT, left: ai.left, right: ai.right, specialH: ai.specialHold > 0, guardH: ai.guardHold > 0 };
  if (--ai.timer > 0) return inp;
  ai.timer = L.react + Math.floor(r() * 4);
  ai.left = ai.right = false;

  // 場外からの復帰
  if (!f.onGround && (f.x < m.x1 || f.x > m.x2 || f.y > m.y + 4)) {
    ai.timer = 3;
    const under = f.x + f.w / 2 > m.x1 && f.x - f.w / 2 < m.x2 && f.y - f.h > m.y;
    const edge = f.x < 640 ? m.x1 : m.x2;
    // 足場の真下なら、まず外へ出る。外にいるなら端へ向かう
    const goal = under ? edge + (f.x < 640 ? -60 : 60) : edge + (f.x < 640 ? 30 : -30);
    ai.left = goal < f.x - 4;
    ai.right = goal > f.x + 4;
    Object.assign(inp, { left: ai.left, right: ai.right });
    const clear = !under && Math.abs(f.x - edge) < f.ch.recover * 9;
    if (f.vy > -1 && f.jumps > 0 && f.y > m.y - 140 && (!under || f.y - f.h > m.bottom + 40)) inp.jumpP = true;
    else if (f.jumps === 0 && !f.freefall && !f.move && f.vy > 0 && f.y > m.y - 90 && clear) Object.assign(inp, { up: true, specialP: true });
    return inp;
  }
  if (f.hover > 0) { inp.down = true; inp.downP = true; return inp; }
  const foes = g.fighters.filter((o) => o !== f && !o.out && o.respawn === 0);
  if (!foes.length || r() < L.miss) return inp;
  const dist = (o) => Math.hypot(o.x - f.x, o.y - f.y);
  const t = foes.reduce((a, b) => (dist(a) <= dist(b) ? a : b));
  const dx = t.x - f.x;
  const dy = t.y - t.h / 2 - (f.y - f.h / 2);
  const adx = Math.abs(dx);
  const face = Math.sign(dx) || f.facing;
  const kind = ch.moves.special.kind;
  const targetOff = t.x < m.x1 + 20 || t.x > m.x2 - 20 || t.y > m.y + 10;

  if (t.move && adx < 170 && Math.abs(dy) < 90 && f.onGround && r() < L.guard) {
    ai.guardHold = 14;
    inp.guardH = true;
    return inp;
  }
  // 高さが違う相手は、足場を上り下りして追いかける
  if (f.onGround && dy < -110 && adx < 260) {
    Object.assign(inp, { left: dx < -10, right: dx > 10, jumpP: true });
    return inp;
  }
  if (f.onGround && f.platform !== 'main' && dy > 60) {
    Object.assign(inp, { down: true, downP: true });
    return inp;
  }
  if (adx > ch.reach) {
    const atEdge = (dx < 0 && f.x < m.x1 + 60) || (dx > 0 && f.x > m.x2 - 60);
    if (!(targetOff && f.onGround && atEdge)) { ai.left = dx < 0; ai.right = dx > 0; }
    if (dy < -100 && f.onGround && r() < 0.5) inp.jumpP = true;
    const ranged = (kind === 'beam' && adx > 260 && Math.abs(dy) < 70 && r() < 0.3) || (kind === 'tornado' && adx < 360 && Math.abs(dy) < 70 && r() < 0.2);
    if (ranged) {
      ai.left = face < 0;
      ai.right = face > 0;
      inp.specialP = inp.specialH = true;
      ai.specialHold = 10 + Math.floor(r() * 50);
    }
    Object.assign(inp, { left: ai.left, right: ai.right });
    return inp;
  }
  inp.left = face < 0;
  inp.right = face > 0;
  if (dy < -60 && dy > -170) Object.assign(inp, { up: true, attackP: true });
  else if (!f.onGround && dy > 40) Object.assign(inp, { down: true, attackP: true });
  else {
    const k = r();
    if (k < 0.6) inp.attackP = true;
    else if (k < 0.85) {
      inp.specialP = inp.specialH = true;
      ai.specialHold = kind === 'charge' ? 20 + Math.floor(r() * 60) : 20;
    } else Object.assign(inp, { down: f.onGround, attackP: true });
  }
  return inp;
}
