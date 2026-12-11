// ぶっとびアリーナ：メニュー、操作、音
import { Game, CHARS, SLOT_COLORS, EMPTY_INPUT } from './engine.js';
import { Renderer, drawPortrait } from './render.js';

const $ = (s) => document.querySelector(s);
const ids = Object.keys(CHARS);
const saved = (() => { try { return JSON.parse(localStorage.getItem('arena-settings')) ?? {}; } catch { return {}; } })();
const settings = { mode: 'solo', chars: ['hayate', 'biyon'], cpus: 1, level: 1, stocks: 3, sound: true, ...saved };
const renderer = new Renderer($('#screen'));
let game = null;
let paused = false;
let resultShown = false;

// ---------- メニュー ----------
function buildCards(el, slot) {
  el.innerHTML = '';
  for (const id of ids) {
    const c = CHARS[id];
    const b = document.createElement('button');
    b.className = 'card';
    b.dataset.char = id;
    b.dataset.badge = slot === 0 ? '1P' : '2P';
    b.style.setProperty('--slot', SLOT_COLORS[slot]);
    b.innerHTML = `<canvas></canvas><b>${c.name}</b><small>${c.role}</small><p class="desc">${c.desc}</p>`;
    b.addEventListener('click', () => { settings.chars[slot] = id; syncMenu(); });
    el.append(b);
    requestAnimationFrame(() => drawPortrait(b.querySelector('canvas'), id));
  }
}
function syncMenu() {
  const duo = settings.mode === 'duo';
  document.querySelectorAll('.seg').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === settings.mode)));
  $('#p2-wrap').hidden = !duo;
  for (const slot of [0, 1]) {
    document.querySelectorAll(`#pick-${slot + 1} .card`).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.char === settings.chars[slot])));
  }
  const sel = $('#cpus');
  const range = duo ? [0, 1, 2] : [1, 2, 3];
  settings.cpus = Math.min(Math.max(settings.cpus, range[0]), range.at(-1));
  sel.innerHTML = range.map((n) => `<option ${n === settings.cpus ? 'selected' : ''}>${n}</option>`).join('');
  $('#level').value = String(settings.level);
  $('#stocks').value = String(settings.stocks);
  $('#sound').checked = settings.sound;
  try { localStorage.setItem('arena-settings', JSON.stringify(settings)); } catch {}
}
buildCards($('#pick-1'), 0);
buildCards($('#pick-2'), 1);
document.querySelectorAll('.seg').forEach((b) => b.addEventListener('click', () => { settings.mode = b.dataset.mode; syncMenu(); }));
$('#cpus').addEventListener('change', (e) => { settings.cpus = Number(e.target.value); syncMenu(); });
$('#level').addEventListener('change', (e) => { settings.level = Number(e.target.value); syncMenu(); });
$('#stocks').addEventListener('change', (e) => { settings.stocks = Number(e.target.value); syncMenu(); });
$('#sound').addEventListener('change', (e) => { settings.sound = e.target.checked; syncMenu(); });
syncMenu();

function show(id) {
  for (const s of ['#menu', '#paused', '#result']) $(s).hidden = s !== id;
  const playing = id === null;
  document.body.classList.toggle('playing', playing);
  $('#play-bar').hidden = !playing;
  $('#controls').hidden = !(playing && settings.mode === 'solo' && touchMode);
}

function start() {
  sound.unlock();
  const humans = settings.mode === 'duo' ? 2 : 1;
  const players = [];
  for (let i = 0; i < humans; i++) players.push({ char: settings.chars[i], label: `${i + 1}P` });
  // CPUはなるべく、まだ選ばれていないキャラにする
  const pool = ids.filter((id) => !players.some((p) => p.char === id)).sort(() => Math.random() - 0.5);
  for (let i = 0; i < settings.cpus; i++) players.push({ char: pool[i] ?? ids[Math.floor(Math.random() * ids.length)], cpu: true, level: settings.level, label: 'CPU' });
  game = new Game({ players, stocks: settings.stocks });
  renderer.cam.s = 0;
  paused = false;
  resultShown = false;
  prev = [{}, {}];
  show(null);
}
$('#start').addEventListener('click', start);
$('#again').addEventListener('click', start);
$('#to-menu').addEventListener('click', () => { game = null; show('#menu'); });
$('#pause-btn').addEventListener('click', () => pause(true));
$('#resume').addEventListener('click', () => pause(false));
$('#quit').addEventListener('click', () => { game = null; show('#menu'); });
function pause(on) {
  if (!game || game.over) return;
  paused = on;
  show(on ? '#paused' : null);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });

function showResult() {
  resultShown = true;
  const list = [...game.fighters].sort((a, b) => a.place - b.place);
  const top = list[0];
  $('#result-title').textContent = top.cpu ? 'CPUの勝ち！' : `${top.label} ${top.ch.name}の勝ち！`;
  // CSPでstyle属性が使えないので、色はCSSOMで入れる
  $('#ranking').replaceChildren(...list.map((f) => {
    const li = document.createElement('li');
    li.style.setProperty('--slot', f.color);
    li.innerHTML = `<span class="place">${f.place}位</span><span><b>${f.label} ${f.ch.name}</b><br><small>吹っ飛ばした数 ${f.kos}</small></span>`;
    return li;
  }));
  show('#result');
  $('#again').focus();
}

// ---------- 入力 ----------
const MAPS = {
  solo: [{ left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], jump: ['Space'], attack: ['KeyJ', 'KeyZ'], special: ['KeyK', 'KeyX'], guard: ['KeyL', 'KeyC', 'ShiftLeft', 'ShiftRight'] }],
  duo: [
    { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], jump: [], attack: ['KeyF'], special: ['KeyG'], guard: ['KeyH'] },
    { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], jump: [], attack: ['KeyM'], special: ['Comma'], guard: ['Period'] },
  ],
};
const held = new Set();
const gameKeys = new Set(Object.values(MAPS).flat().flatMap((m) => Object.values(m).flat()));
addEventListener('keydown', (e) => {
  if (e.code === 'Escape' || e.code === 'KeyP') { if (game && !game.over) pause(!paused); return; }
  if (!game || paused || resultShown) return;
  if (gameKeys.has(e.code)) e.preventDefault();
  held.add(e.code);
});
addEventListener('keyup', (e) => held.delete(e.code));
addEventListener('blur', () => held.clear());

let touchMode = matchMedia('(pointer: coarse)').matches;
addEventListener('touchstart', () => { if (!touchMode) { touchMode = true; if (game && !paused) show(null); } }, { passive: true });
const touch = { left: false, right: false, up: false, down: false, jump: false, attack: false, special: false, guard: false };
const zone = $('#stick-zone'), base = $('#stick-base'), knob = $('#stick-knob');
let stickId = null, origin = null;
zone.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  stickId = e.pointerId;
  zone.setPointerCapture(e.pointerId);
  const r = zone.getBoundingClientRect();
  origin = { x: e.clientX, y: e.clientY };
  base.style.left = `${e.clientX - r.left}px`;
  base.style.top = `${e.clientY - r.top}px`;
});
zone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== stickId) return;
  let dx = e.clientX - origin.x, dy = e.clientY - origin.y;
  const d = Math.hypot(dx, dy), max = 48;
  if (d > max) { dx = (dx / d) * max; dy = (dy / d) * max; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
  Object.assign(touch, { left: dx < -16, right: dx > 16, up: dy < -30, down: dy > 30 });
});
const stickEnd = (e) => {
  if (e.pointerId !== stickId) return;
  stickId = null;
  knob.style.transform = '';
  Object.assign(touch, { left: false, right: false, up: false, down: false });
};
zone.addEventListener('pointerup', stickEnd);
zone.addEventListener('pointercancel', stickEnd);
document.querySelectorAll('.pad').forEach((b) => {
  const set = (on) => (e) => { e.preventDefault(); touch[b.dataset.key] = on; b.classList.toggle('on', on); if (on) b.setPointerCapture(e.pointerId); };
  b.addEventListener('pointerdown', set(true));
  b.addEventListener('pointerup', set(false));
  b.addEventListener('pointercancel', set(false));
  b.addEventListener('contextmenu', (e) => e.preventDefault());
});
document.addEventListener('gesturestart', (e) => e.preventDefault());

function padState(i) {
  const p = navigator.getGamepads?.()[i];
  if (!p) return null;
  const btn = (n) => !!p.buttons[n]?.pressed;
  const ax = p.axes[0] ?? 0, ay = p.axes[1] ?? 0;
  return { left: ax < -0.4 || btn(14), right: ax > 0.4 || btn(15), up: ay < -0.6 || btn(12), down: ay > 0.6 || btn(13), jump: btn(0) || btn(3), attack: btn(2), special: btn(1), guard: btn(4) || btn(5) || btn(6) || btn(7) };
}

let prev = [{}, {}];
function readInputs() {
  const maps = MAPS[settings.mode];
  return maps.map((map, i) => {
    const raw = {};
    for (const k of Object.keys(map)) raw[k] = map[k].some((c) => held.has(c));
    const extra = [i === 0 && settings.mode === 'solo' ? touch : null, padState(i)];
    for (const x of extra) if (x) for (const k of Object.keys(x)) raw[k] ||= x[k];
    const p = prev[i];
    prev[i] = raw;
    return {
      ...EMPTY_INPUT,
      left: raw.left, right: raw.right, up: raw.up, down: raw.down,
      downP: raw.down && !p.down,
      jumpP: (raw.jump && !p.jump) || (raw.up && !p.up),
      attackP: raw.attack && !p.attack,
      specialP: raw.special && !p.special,
      specialH: raw.special,
      guardP: raw.guard && !p.guard,
      guardH: raw.guard,
    };
  });
}

// ---------- 音（ファイルを使わず、その場で作る） ----------
const sound = {
  ctx: null,
  unlock() {
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ctx = new AC(); }
    this.ctx?.resume?.();
  },
  tone(freq, to, dur, type = 'square', vol = 0.08) {
    const c = this.ctx; if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur);
  },
  noise(dur, vol = 0.15, freq = 1200) {
    const c = this.ctx; if (!c) return;
    const b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start();
  },
  play(e) {
    if (!settings.sound || !this.ctx) return;
    switch (e.type) {
      case 'hit': this.noise(0.12 + Math.min(0.2, e.power / 120), Math.min(0.35, 0.1 + e.power / 80), 900 + e.power * 60); this.tone(220, 90, 0.12, 'square', 0.05); break;
      case 'block': this.tone(900, 600, 0.06, 'triangle', 0.06); break;
      case 'ko': this.noise(0.6, 0.35, 500); this.tone(160, 40, 0.6, 'sawtooth', 0.08); break;
      case 'jump': this.tone(300, 620, 0.09, 'triangle', 0.05); break;
      case 'beam': this.tone(500, 1400, 0.25, 'sawtooth', 0.05); break;
      case 'dash': this.noise(0.25, 0.2, 2500); break;
      case 'wind': this.noise(0.4, 0.12, 1800); break;
      case 'break': this.tone(600, 100, 0.5, 'square', 0.08); break;
      case 'dodge': this.tone(800, 1200, 0.08, 'sine', 0.05); break;
      case 'count': this.tone(660, 660, 0.15, 'square', 0.06); break;
      case 'go': this.tone(990, 990, 0.35, 'square', 0.07); break;
      case 'end': this.tone(523, 1046, 0.5, 'triangle', 0.08); break;
    }
  },
};

// ---------- ループ ----------
const STEP = 1000 / 60;
let last = 0, acc = 0;
function frame(now) {
  acc += Math.min(100, now - (last || now));
  last = now;
  while (acc >= STEP) {
    acc -= STEP;
    if (game && !paused) {
      game.step(readInputs());
      for (const e of game.events) sound.play(e);
      if (game.over && game.overTimer > 110 && !resultShown) showResult();
    }
  }
  renderer.draw(game);
  requestAnimationFrame(frame);
}
addEventListener('resize', () => renderer.resize());
requestAnimationFrame(frame);
show('#menu');
