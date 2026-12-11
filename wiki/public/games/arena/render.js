// ぶっとびアリーナ：描画
import { STAGE, CHARS } from './engine.js';

const INK = '#17121f';
const TAU = Math.PI * 2;

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = w + 5;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
}
// 角度は「真下 = 0、前 = π/2、真上 = π」
const end = (x, y, a, len) => [x + Math.sin(a) * len, y + Math.cos(a) * len];

function poseOf(f, t) {
  const p = { armF: 0.35, armB: -0.4, lenF: 24, lenB: 22, legF: 0.15, legB: -0.15, crouch: 0, rot: 0, blade: 0 };
  const mv = f.move;
  if (f.hitstun > 0) {
    Object.assign(p, { armF: 2.4, armB: -2.4, legF: 0.7, legB: -0.5, rot: f.tumble });
    return p;
  }
  if (f.guarding) return Object.assign(p, { armF: 1.3, armB: 1.0, lenF: 18, lenB: 18, crouch: 6 });
  if (f.stun > 0) return Object.assign(p, { armF: 0.2 + Math.sin(t * 0.3) * 0.3, armB: -0.2, crouch: 4 });
  if (!mv) {
    if (!f.onGround) {
      const up = f.vy < 0;
      return Object.assign(p, { armF: up ? 2.3 : 1.2, armB: up ? -2.2 : -1.0, legF: 0.9, legB: -0.25, lenF: 22 });
    }
    if (Math.abs(f.vx) > 0.8) {
      const s = Math.sin(f.anim * 0.35);
      return Object.assign(p, { armF: s * 0.9, armB: -s * 0.9, legF: s * 0.75, legB: -s * 0.75 });
    }
    const b = Math.sin(t * 0.08) * 0.05;
    return Object.assign(p, { armF: 0.35 + b, armB: -0.4 - b });
  }
  const def = mv.def;
  const hits = def.hits ?? [];
  const from = hits.length ? hits[0].from : 6;
  const to = hits.length ? hits.at(-1).to : 12;
  const k = Math.max(0, Math.min(1, (mv.f - from + 3) / (to - from + 3)));
  const active = mv.f >= from && mv.f <= to;
  switch (def.pose) {
    case 'punch': return Object.assign(p, { armF: 1.6, lenF: active ? 36 : 20, armB: -0.9, legF: 0.4, legB: -0.4 });
    case 'uppercut': return Object.assign(p, { armF: 1.6 + k * 1.5, lenF: 32, armB: -0.6, legF: 0.3 });
    case 'sweep': return Object.assign(p, { crouch: 16, legF: 1.55, legB: -0.4, armF: -0.5, armB: -1.2 });
    case 'kick': return Object.assign(p, { legF: active ? 1.5 : 0.9, legB: -0.3, armF: -0.6, armB: -1.6 });
    case 'stomp': return Object.assign(p, { legF: 0.05, legB: -0.05, armF: 2.6, armB: -2.6 });
    case 'rise': return Object.assign(p, { armF: 2.9, armB: -2.9, lenF: 28, lenB: 28, legF: 0.2, legB: -0.2 });
    case 'beam': return Object.assign(p, { armF: 1.55, armB: 1.75, lenF: 28, lenB: 26, legF: 0.45, legB: -0.45, crouch: 4 });
    case 'charge':
      if (mv.phase === 0) return Object.assign(p, { armF: -1.4, lenF: 22, armB: 1.2, crouch: 8, legF: 0.6, legB: -0.6 });
      return Object.assign(p, { armF: 1.6, lenF: 38, armB: -1.4, legF: 0.9, legB: -0.9 });
    case 'stretch': return Object.assign(p, { armF: 1.6, lenF: active ? def.stretch : 24 + k * 20, armB: -0.8, legF: 0.4, legB: -0.4 });
    case 'stretchUp': return Object.assign(p, { armF: 3.1, lenF: active ? def.stretch : 26, armB: -0.6 });
    case 'spin': return Object.assign(p, { armF: 1.57, armB: -1.57, lenF: active ? 60 : 26, lenB: active ? 60 : 24, rot: active ? k * TAU : 0 });
    case 'rush': return Object.assign(p, { armF: 1.6, armB: 1.6, lenF: 26 + Math.sin(mv.f * 1.7) * 12, lenB: 26 + Math.cos(mv.f * 1.7) * 12, legF: 0.4, legB: -0.4 });
    case 'slash': return Object.assign(p, { armF: 2.6 - k * 2.1, armB: 2.2 - k * 2.2, blade: 1, legF: 0.4, legB: -0.4 });
    case 'slashUp': return Object.assign(p, { armF: 1.0 + k * 2.2, armB: 0.6 + k * 2.4, blade: 1 });
    case 'slashLow': return Object.assign(p, { crouch: 14, armF: 1.9 - k * 0.6, armB: 1.6 - k * 0.6, blade: 1, legF: 0.8, legB: -0.6 });
    case 'spinSlash': return Object.assign(p, { armF: 1.57, armB: -1.57, blade: 1, rot: active ? k * TAU : 0, legF: 0.8 });
    case 'stabDown': return Object.assign(p, { armF: 0.1, armB: -0.1, blade: 1, legF: 0.5, legB: -0.3 });
    default: return p;
  }
}

function drawHead(ctx, L, t, f) {
  const hx = 0, hy = -80;
  if (L.style === 'tsubaki') {
    // 後ろでゆれるポニーテール
    const sway = Math.sin(t * 0.12) * 0.2 - Math.max(-1, Math.min(1, (f?.vx ?? 0) * 0.08)) * (f?.facing ?? 1);
    limb(ctx, hx - 10, hy - 8, hx - 26 + Math.sin(sway) * 6, hy + 24, 11, L.hair);
  }
  if (L.style === 'hayate') {
    const w = Math.sin(t * 0.25) * 4;
    limb(ctx, hx - 12, hy - 6, hx - 30, hy - 2 + w, 5, L.trim);
    limb(ctx, hx - 12, hy - 6, hx - 28, hy + 6 - w, 5, L.trim);
  }
  if (L.style === 'biyon') {
    limb(ctx, hx - 13, hy - 7, hx - 26, hy - 12, 6, L.band);
    limb(ctx, hx - 13, hy - 7, hx - 24, hy, 6, L.band);
  }
  dot(ctx, hx, hy, 15, L.skin);
  ctx.fillStyle = L.hair;
  ctx.beginPath();
  if (L.style === 'gen') ctx.arc(hx, hy, 15, Math.PI * 1.05, Math.PI * 1.95);
  else if (L.style === 'biyon') { ctx.moveTo(hx - 15, hy + 2); ctx.lineTo(hx - 12, hy + 10); ctx.lineTo(hx - 8, hy + 2); }
  else ctx.arc(hx, hy, 15, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  if (L.style === 'tsubaki') {
    ctx.beginPath(); ctx.moveTo(hx + 2, hy - 15); ctx.lineTo(hx + 15, hy - 4); ctx.lineTo(hx + 4, hy - 6); ctx.fill();
  }
  if (L.style === 'hayate') {
    ctx.fillStyle = L.trim; ctx.fillRect(hx - 15, hy - 8, 30, 5);
    ctx.fillStyle = L.hair;
    ctx.beginPath(); ctx.moveTo(hx - 4, hy - 14); ctx.lineTo(hx + 4, hy - 24); ctx.lineTo(hx + 8, hy - 13); ctx.fill();
  }
  if (L.style === 'biyon') {
    ctx.fillStyle = L.band;
    ctx.beginPath(); ctx.arc(hx, hy - 1, 15.5, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#fff';
    for (const dx of [-7, 2, 10]) { ctx.beginPath(); ctx.arc(hx + dx, hy - 8, 1.8, 0, TAU); ctx.fill(); }
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(hx, hy, 15, 0, TAU); ctx.stroke();
  ctx.fillStyle = INK;
  if (f?.hitstun > 0) {
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx + 4, hy - 4); ctx.lineTo(hx + 10, hy + 2); ctx.moveTo(hx + 10, hy - 4); ctx.lineTo(hx + 4, hy + 2); ctx.stroke();
  } else {
    ctx.fillRect(hx + 6, hy - 4, 3.5, 7);
  }
}

export function drawFighter(ctx, f, t) {
  const L = f.ch.look;
  const p = poseOf(f, t);
  ctx.save();
  ctx.translate(f.x, f.y);
  if ((f.invuln > 0 || f.dodge > 0) && Math.floor(t / 4) % 2) ctx.globalAlpha = 0.45;
  ctx.scale(f.facing, 1);
  if (p.rot) { ctx.translate(0, -44); ctx.rotate(p.rot); ctx.translate(0, 44); }
  const mv = f.move;

  // 気・オーラのため
  if (mv && mv.phase === 0 && (mv.def.kind === 'charge' || mv.def.kind === 'beam')) {
    const c = mv.charge / mv.def.maxCharge;
    ctx.fillStyle = mv.def.kind === 'charge' ? `rgba(255,210,63,${0.15 + c * 0.3})` : `rgba(120,240,255,${0.12 + c * 0.25})`;
    ctx.beginPath(); ctx.ellipse(0, -44, 34 + c * 22 + Math.sin(t * 0.6) * 3, 58 + c * 18, 0, 0, TAU); ctx.fill();
  }

  const hipY = -34 + p.crouch;
  const shY = -62 + p.crouch;
  // 背中の刀
  if (L.style === 'tsubaki' && !p.blade) {
    limb(ctx, -12, shY - 8, 8, hipY + 2, 4, '#8a6a4a');
    limb(ctx, -4, shY - 12, 14, hipY - 4, 4, '#5a4433');
  }
  const leg = (a) => { const [x, y] = end(0, hipY, a, 34 - p.crouch * 0.4); limb(ctx, 0, hipY, x, y, 9, L.legs); dot(ctx, x + 2, y, 5, INK); };
  const arm = (a, len, back) => {
    const [x, y] = end(back ? -3 : 3, shY, a, len);
    if (L.style === 'biyon' && len > 40) {
      ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(3, shY); ctx.lineTo(x, y); ctx.stroke();
      ctx.strokeStyle = L.skin; ctx.lineWidth = 6; ctx.setLineDash([10, 5]); ctx.beginPath(); ctx.moveTo(3, shY); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    } else limb(ctx, back ? -3 : 3, shY, x, y, 8, L.style === 'tsubaki' ? L.body : L.skin);
    const fist = L.style === 'gen' ? 9 : L.style === 'biyon' && len > 40 ? 9 : 6;
    dot(ctx, x, y, fist, L.style === 'gen' ? L.glove : L.skin);
    if (p.blade && L.style === 'tsubaki') {
      const [bx, by] = end(x, y, a + (back ? -0.3 : 0.25), 48);
      limb(ctx, x, y, bx, by, 4, L.blade);
    }
  };
  leg(p.legB);
  arm(p.armB, p.lenB, true);
  // 胴体
  ctx.fillStyle = L.body; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath();
  if (L.style === 'tsubaki') { ctx.moveTo(-12, shY - 4); ctx.lineTo(12, shY - 4); ctx.lineTo(16, hipY + 10); ctx.lineTo(-16, hipY + 10); ctx.closePath(); }
  else ctx.roundRect(-13, shY - 6, 26, hipY - shY + 10, 8);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = L.style === 'hayate' ? L.belt : L.trim;
  ctx.fillRect(-13, hipY - 6, 26, 5);
  if (L.style === 'gen') { ctx.fillStyle = L.trim; ctx.fillRect(-4, shY - 6, 8, 12); }
  ctx.save(); ctx.translate(0, p.crouch); drawHead(ctx, L, t, f); ctx.restore();
  leg(p.legF);
  arm(p.armF, p.lenF, false);

  // ワザのエフェクト
  if (mv?.def.pose === 'beam' && mv.phase === 0) {
    const c = mv.charge / mv.def.maxCharge;
    const r = 7 + c * 14 + Math.sin(t) * 1.5;
    const gr = ctx.createRadialGradient(34, shY + 2, 1, 34, shY + 2, r);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, '#8ff4ff'); gr.addColorStop(1, 'rgba(60,200,255,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(34, shY + 2, r, 0, TAU); ctx.fill();
  }
  if (mv?.def.kind === 'rush' && mv.f >= 8 && mv.f <= 44) {
    for (let i = 0; i < 4; i++) {
      const x = 40 + ((mv.f * 23 + i * 37) % 70);
      const y = shY - 14 + ((mv.f * 17 + i * 29) % 32);
      ctx.globalAlpha = 0.55;
      dot(ctx, x, y, 8, L.skin);
      ctx.globalAlpha = 1;
    }
  }
  if (p.blade && mv && (mv.def.hits ?? []).some((h) => mv.f >= h.from && mv.f <= h.to) && !p.rot) {
    ctx.strokeStyle = 'rgba(230,240,255,0.75)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, shY + 6, 64, -1.2, 1.0); ctx.stroke();
  }
  ctx.restore();

  if (f.guarding) {
    const r = 20 + (f.shield / 100) * 32;
    ctx.fillStyle = 'rgba(120,210,255,0.28)'; ctx.strokeStyle = 'rgba(190,240,255,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(f.x, f.y - f.h / 2, r, 0, TAU); ctx.fill(); ctx.stroke();
  }
  if (f.stun > 0) {
    ctx.fillStyle = '#ffe14d';
    for (let i = 0; i < 3; i++) {
      const a = t * 0.15 + (i * TAU) / 3;
      ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * 20, f.y - f.h - 8 + Math.sin(a) * 6, 4, 0, TAU); ctx.fill();
    }
  }
}

export function drawPortrait(canvas, charId) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth || 120, h = canvas.clientHeight || 120;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const ch = CHARS[charId];
  const s = h / 104;
  ctx.translate(w / 2, h - 4 * s);
  ctx.scale(s, s);
  const fake = { ch, x: 0, y: 0, facing: 1, anim: 0, vx: 0, vy: 0, onGround: true, move: { def: ch.moves.attack, f: 99, hit: new Set() }, hitstun: 0, invuln: 0, dodge: 0, guarding: false, stun: 0, h: ch.h };
  fake.move = null;
  drawFighter(ctx, fake, 0);
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cam = { x: 640, y: 400, s: 0 };
    this.t = 0;
    this.stars = [...Array(60)].map((_, i) => [(i * 97) % 100 / 100, ((i * 57) % 100) / 220, 0.6 + ((i * 13) % 10) / 10]);
    this.resize();
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = this.canvas.getBoundingClientRect();
    this.dpr = dpr;
    this.cssW = r.width;
    this.cssH = r.height;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
  }

  draw(g, opts = {}) {
    const { ctx, canvas } = this;
    const cw = canvas.width, chh = canvas.height;
    this.t++;
    const t = this.t;
    // カメラ：全員とステージが入るように寄ったり引いたりする
    const B = STAGE.blast;
    let minX = STAGE.main.x1 - 150, maxX = STAGE.main.x2 + 150, minY = 180, maxY = STAGE.main.bottom + 50;
    for (const f of g?.fighters ?? []) {
      if (f.out || f.respawn) continue;
      minX = Math.min(minX, f.x - 130); maxX = Math.max(maxX, f.x + 130);
      minY = Math.min(minY, f.y - f.h - 90); maxY = Math.max(maxY, f.y + 70);
    }
    minX = Math.max(minX, B.left); maxX = Math.min(maxX, B.right); minY = Math.max(minY, B.top); maxY = Math.min(maxY, B.bottom - 120);
    const hudSpace = 110 * this.dpr;
    let s = Math.min(cw / (maxX - minX), (chh - hudSpace * 0.6) / (maxY - minY));
    s = Math.min(s, cw / 900, chh / 560);
    const tx = (minX + maxX) / 2, ty = (minY + maxY) / 2 - (hudSpace * 0.3) / s;
    if (!this.cam.s) Object.assign(this.cam, { x: tx, y: ty, s });
    this.cam.x += (tx - this.cam.x) * 0.08;
    this.cam.y += (ty - this.cam.y) * 0.08;
    this.cam.s += (s - this.cam.s) * 0.08;
    const cam = this.cam;
    const shake = g?.shake ?? 0;
    const sx = (Math.random() - 0.5) * shake * this.dpr, sy = (Math.random() - 0.5) * shake * this.dpr;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.background(ctx, cw, chh, cam);
    ctx.setTransform(cam.s, 0, 0, cam.s, cw / 2 - cam.x * cam.s + sx, chh / 2 - cam.y * cam.s + sy);
    this.stage(ctx);
    if (g) {
      for (const p of g.projectiles) this.projectile(ctx, p, t);
      for (const f of g.fighters) if (!f.out && !f.respawn) drawFighter(ctx, f, t);
      for (const f of g.fighters) if (!f.out && !f.respawn) this.tag(ctx, f, cam.s);
      for (const e of g.effects) this.effect(ctx, e);
    }
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (g) {
      this.offscreen(ctx, g, cam);
      this.hud(ctx, g);
      this.banner(ctx, g);
    }
  }

  background(ctx, w, h, cam) {
    const gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#141a3f'); gr.addColorStop(0.55, '#3b2a78'); gr.addColorStop(1, '#ff8a5c');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (const [x, y, r] of this.stars) {
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(this.t * 0.03 + x * 40);
      ctx.beginPath(); ctx.arc(((x * w - (cam.x - 640) * 0.05 * cam.s) % w + w) % w, y * h, r * this.dpr, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const layer = (color, par, base, amp, freq) => {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 20 * this.dpr) {
        const wx = x / this.dpr + (cam.x - 640) * par;
        ctx.lineTo(x, h * base - Math.abs(Math.sin(wx * freq)) * h * amp - Math.sin(wx * freq * 2.7) * h * amp * 0.3);
      }
      ctx.lineTo(w, h); ctx.fill();
    };
    layer('rgba(70,40,110,0.75)', 0.08, 0.78, 0.16, 0.004);
    layer('rgba(40,24,72,0.9)', 0.16, 0.9, 0.12, 0.007);
  }

  stage(ctx) {
    const m = STAGE.main;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse((m.x1 + m.x2) / 2, m.bottom + 150, 300, 22, 0, 0, TAU); ctx.fill();
    const gr = ctx.createLinearGradient(0, m.y, 0, m.bottom + 120);
    gr.addColorStop(0, '#6d5a8a'); gr.addColorStop(1, '#2c2340');
    ctx.fillStyle = gr; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(m.x1, m.y); ctx.lineTo(m.x2, m.y); ctx.lineTo(m.x2, m.bottom);
    ctx.lineTo(m.x2 - 120, m.bottom + 70); ctx.lineTo((m.x1 + m.x2) / 2, m.bottom + 120); ctx.lineTo(m.x1 + 120, m.bottom + 70);
    ctx.lineTo(m.x1, m.bottom); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#58d17a'; ctx.fillRect(m.x1, m.y, m.x2 - m.x1, 12);
    ctx.strokeRect(m.x1, m.y, m.x2 - m.x1, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let x = m.x1 + 40; x < m.x2 - 20; x += 90) ctx.fillRect(x, m.y + 40, 40, 6);
    for (const p of STAGE.plats) {
      ctx.fillStyle = '#ffd88a'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(p.x1, p.y, p.x2 - p.x1, 12, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(p.x1 + 10, p.y + 16, p.x2 - p.x1 - 20, 4);
    }
  }

  projectile(ctx, p, t) {
    if (p.kind === 'ki') {
      for (let i = 3; i >= 0; i--) {
        ctx.globalAlpha = 0.18 * (4 - i);
        ctx.fillStyle = '#7ff0ff';
        ctx.beginPath(); ctx.arc(p.x - p.vx * i * 1.5, p.y, p.r * (1 - i * 0.12), 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      const gr = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#8ff4ff'); gr.addColorStop(1, '#2bb7ff');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(230,215,255,0.85)'; ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 26 - i * 18, p.r * (0.5 + i * 0.18), 7, 0, t * 0.4 + i, t * 0.4 + i + 4.4);
        ctx.stroke();
      }
    }
  }

  tag(ctx, f, s) {
    const y = f.y - f.h - 26;
    ctx.save();
    ctx.translate(f.x, y);
    ctx.scale(1 / Math.max(0.7, s * 1.2), 1 / Math.max(0.7, s * 1.2));
    ctx.fillStyle = f.color;
    ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(6, 4); ctx.lineTo(0, 12); ctx.fill();
    ctx.font = '800 15px "Hiragino Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeText(f.label, 0, 0);
    ctx.fillText(f.label, 0, 0);
    ctx.restore();
  }

  effect(ctx, e) {
    const k = e.life / e.max;
    if (e.kind === 'spark') {
      ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = 4;
      const r = e.size * (1.2 - k * 0.6);
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + e.x;
        ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * r * 0.4, e.y + Math.sin(a) * r * 0.4); ctx.lineTo(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r); ctx.stroke();
      }
      ctx.fillStyle = `rgba(255,255,255,${k})`;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.size * 0.35 * k, 0, TAU); ctx.fill();
    } else if (e.kind === 'ring' || e.kind === 'block') {
      ctx.strokeStyle = e.kind === 'block' ? `rgba(150,220,255,${k})` : e.color ?? '#fff';
      ctx.globalAlpha = k; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(e.x, e.y, (e.size ?? 40) * (1.3 - k), 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (e.kind === 'dust') {
      ctx.fillStyle = `rgba(255,255,255,${k * 0.6})`;
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(e.x + d * (1 - k) * 30, e.y - 4, 8 * k + 3, 0, TAU); ctx.fill(); }
    } else if (e.kind === 'ko') {
      const cx = 640, cy = 360;
      const a = Math.atan2(cy - e.y, cx - e.x);
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(a);
      ctx.globalAlpha = Math.min(1, k * 1.5);
      ctx.fillStyle = e.color;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -120 * k); ctx.lineTo(900, 120 * k); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(900, -50 * k); ctx.lineTo(900, 50 * k); ctx.fill();
      ctx.restore(); ctx.globalAlpha = 1;
    }
  }

  offscreen(ctx, g, cam) {
    const w = this.cssW, h = this.cssH;
    for (const f of g.fighters) {
      if (f.out || f.respawn) continue;
      const x = (w / 2) + (f.x - cam.x) * cam.s / this.dpr;
      const y = (h / 2) + (f.y - f.h / 2 - cam.y) * cam.s / this.dpr;
      if (x > 0 && x < w && y > 0 && y < h) continue;
      const bx = Math.max(34, Math.min(w - 34, x)), by = Math.max(34, Math.min(h - 34, y));
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.strokeStyle = f.color; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(bx, by, 24, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(bx, by, 22, 0, TAU); ctx.clip();
      ctx.translate(bx, by + 56); ctx.scale(0.6, 0.6);
      drawHead(ctx, f.ch.look, this.t, null);
      ctx.restore();
    }
  }

  hud(ctx, g) {
    const n = g.fighters.length;
    const cw = Math.min(190, (this.cssW - 24) / n - 8);
    const x0 = this.cssW / 2 - (n * (cw + 8) - 8) / 2;
    g.fighters.forEach((f, i) => {
      const x = x0 + i * (cw + 8), y = 10;
      ctx.globalAlpha = f.out ? 0.45 : 1;
      ctx.fillStyle = 'rgba(15,10,30,0.72)';
      ctx.beginPath(); ctx.roundRect(x, y, cw, 64, 10); ctx.fill();
      ctx.fillStyle = f.color; ctx.fillRect(x, y + 8, 5, 48);
      ctx.save(); ctx.beginPath(); ctx.roundRect(x + 10, y + 6, 40, 52, 8); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x + 10, y + 6, 40, 52);
      ctx.translate(x + 30, y + 96); ctx.scale(0.75, 0.75); drawHead(ctx, f.ch.look, this.t, null);
      ctx.restore();
      ctx.font = '700 12px "Hiragino Sans", "Noto Sans JP", sans-serif';
      ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
      ctx.fillText(`${f.label} ${f.ch.name}`, x + 58, y + 20);
      const d = Math.round(f.damage);
      const heat = Math.min(1, d / 150);
      ctx.font = '900 28px "Hiragino Sans", "Noto Sans JP", sans-serif';
      ctx.fillStyle = `rgb(255,${Math.round(255 - heat * 190)},${Math.round(255 - heat * 215)})`;
      ctx.lineWidth = 4; ctx.strokeStyle = INK;
      const txt = f.out ? '−' : `${d}%`;
      ctx.strokeText(txt, x + 58, y + 50); ctx.fillText(txt, x + 58, y + 50);
      for (let s = 0; s < f.stocks; s++) {
        ctx.fillStyle = f.color;
        ctx.beginPath(); ctx.arc(x + cw - 12 - s * 12, y + 16, 4.5, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  }

  banner(ctx, g) {
    let text = '';
    if (g.countdown > 0) text = g.countdown > 120 ? '3' : g.countdown > 60 ? '2' : '1';
    else if (g.frame - g.goFrame < 50) text = 'GO!';
    else if (g.over) text = 'そこまで！';
    if (!text) return;
    ctx.save();
    ctx.translate(this.cssW / 2, this.cssH / 2);
    const s = Math.min(1.6, this.cssW / 600);
    ctx.scale(s, s);
    ctx.font = '900 72px "Hiragino Sans", "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 0);
    ctx.fillStyle = text === 'GO!' ? '#ffd23f' : '#fff'; ctx.fillText(text, 0, 0);
    ctx.restore();
  }
}
