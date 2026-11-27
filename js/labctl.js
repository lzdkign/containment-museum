// Play Lab controller: suit-up, airlock, missions, free play, "oops" effects, synthesised SFX.
import * as THREE from 'three';
import { LabWorld as L } from './rooms/lab.js';
import { ICON } from './icons.js';

// ---------- synthesised sound effects (WAV blobs, played through unlocked <audio> elements: iOS-safe) ----------
const SR = 22050;
function wav(f) {
  let pk = 1e-4; for (const v of f) pk = Math.max(pk, Math.abs(v)); const g = .5 / pk;
  const n = f.length, buf = new ArrayBuffer(44 + n * 2), d = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, SR, true); d.setUint32(28, SR * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, f[i] * g)) * 32767, true);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}
const rnd = () => Math.random() * 2 - 1;
const GEN = {
  pop() { const n = SR * 1.1, f = new Float32Array(n); let lp = 0, ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 2 * Math.PI * (55 + 90 * Math.exp(-t * 18)) / SR; const thump = Math.sin(ph) * Math.exp(-t * 7); lp += (rnd() - lp) * .18; const puff = lp * Math.exp(-t * 6) * Math.min(1, t * 400); f[i] = thump * .9 + puff * .8; } return f; },
  chime() { const n = SR * 1.3, f = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; f[i] = Math.sin(2 * Math.PI * 784 * t) * Math.exp(-t * 3) + (t > .14 ? Math.sin(2 * Math.PI * 1175 * (t - .14)) * Math.exp(-(t - .14) * 2.6) : 0); } return f; },
  fizz() { const n = SR * 2, f = new Float32Array(n); let hp = 0, prev = 0; for (let i = 0; i < n; i++) { const t = i / SR, x = rnd(); hp = .9 * (hp + x - prev); prev = x; f[i] = hp * (Math.random() < .25 ? 1 : .3) * Math.min(1, t * 8) * Math.exp(-t * .9) * .6; } return f; },
  whoosh() { const n = SR * 2.6, f = new Float32Array(n); let lp = 0; for (let i = 0; i < n; i++) { const t = i / SR; lp += (rnd() - lp) * (.05 + .1 * Math.sin(Math.PI * t / 2.6)); f[i] = lp * Math.sin(Math.PI * t / 2.6); } return f; },
  ding() { const n = SR * 1.6, f = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; f[i] = (Math.sin(2 * Math.PI * 659 * t) + .5 * Math.sin(2 * Math.PI * 1318 * t)) * Math.exp(-t * 2.4) + (t > .35 ? (Math.sin(2 * Math.PI * 523 * (t - .35)) + .4 * Math.sin(2 * Math.PI * 1046 * (t - .35))) * Math.exp(-(t - .35) * 2.2) : 0); } return f; },
  zip() { const n = SR * .8, f = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR, rate = 40 + t * 140; f[i] = (Math.sin(2 * Math.PI * t * rate) > .92 ? rnd() : rnd() * .08) * Math.sin(Math.PI * t / .8); } return f; },
  clack() { const n = SR * .25, f = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; f[i] = (rnd() * .6 + Math.sin(2 * Math.PI * 320 * t)) * Math.exp(-t * 40); } return f; },
  pour() { const n = SR * 1.0, f = new Float32Array(n); let lp = 0; for (let i = 0; i < n; i++) { const t = i / SR; lp += (rnd() - lp) * .3; f[i] = lp * (.6 + .4 * Math.sin(t * 60)) * Math.sin(Math.PI * t); } return f; },
};
function geigerLoop(rate) { const n = SR * 4, f = new Float32Array(n); let t = 0; while (true) { t += -Math.log(1 - Math.random()) / rate; const i = Math.floor(t * SR); if (i >= n - 300) break; for (let k = 0; k < 220; k++) f[i + k] += (k < 30 ? rnd() : rnd() * Math.exp(-k / 25)) * .9; } return f; }
const urls = {};
const url = (k) => urls[k] || (urls[k] = wav(GEN[k]()));
const GEIGER = [.6, 2.5, 7, 16, 34];
const gUrls = [];

const $ = (s) => document.querySelector(s);
function el(tag, attrs = {}, html = '') { const e = document.createElement(tag); Object.assign(e, attrs); if (html) e.innerHTML = html; return e; }

export const LabCtl = {
  suited: false, mission: null, step: 0, done: new Set(), carried: null, pick: [], pending: null, inLab: false, airlockPhase: 0,
  attach(api) { window.__labW = L;
    this.api = api; L.ctl = this;
    this.sfxEl = new Audio(); this.sfxEl.setAttribute('playsinline', ''); this.sfxEl.volume = .75;
    this.gEl = new Audio(); this.gEl.setAttribute('playsinline', ''); this.gEl.loop = true; this.gEl.volume = .55;
    api.Narrator.on((ev, id) => { if ((ev === 'ended' || ev === 'error') && this.pending && this.pending.id === id) { const f = this.pending.then; this.pending = null; f && f(); } });
    this.buildUI();
    setTimeout(() => { for (const k of Object.keys(GEN)) url(k); }, 1500);
    setTimeout(() => { GEIGER.forEach((r, i) => gUrls[i] = wav(geigerLoop(r))); }, 2500);
    this.drawBoard(); this.drawTarget(null);
  },
  unlock() { for (const a of [this.sfxEl, this.gEl]) { a.src = url('clack'); a.muted = true; const p = a.play(); if (p) p.then(() => { a.pause(); a.muted = false; }).catch(() => { a.muted = false; }); } },
  sfx(k) { const a = this.sfxEl; a.muted = false; a.src = url(k); a.currentTime = 0; a.play().catch(() => { }); },
  say(id, then) { this.pending = then ? { id, then, at: performance.now() } : null; this.api.Narrator.play(id); },
  firePending() { const f = this.pending && this.pending.then; this.pending = null; f && f(); },

  // ---------- UI ----------
  buildUI() {
    const body = document.body;
    this.visor = el('div', { id: 'visor' }, `<div class="v-glass"></div><svg class="v-hand l" viewBox="0 0 200 200"><path d="M30 200 C20 150 25 120 45 100 L60 60 C64 48 78 50 78 62 L74 92 L92 40 C96 28 112 30 110 44 L100 90 L116 36 C120 24 136 26 134 40 L122 92 L138 50 C142 38 158 41 155 54 L140 112 C150 100 166 104 160 118 L128 168 L120 200 Z"/></svg><svg class="v-hand r" viewBox="0 0 200 200"><path d="M30 200 C20 150 25 120 45 100 L60 60 C64 48 78 50 78 62 L74 92 L92 40 C96 28 112 30 110 44 L100 90 L116 36 C120 24 136 26 134 40 L122 92 L138 50 C142 38 158 41 155 54 L140 112 C150 100 166 104 160 118 L128 168 L120 200 Z"/></svg>`);
    this.soot = el('canvas', { id: 'soot' }); this.flash = el('div', { id: 'flash' }); this.smoke = el('div', { id: 'smoke' });
    this.wipe = el('button', { id: 'wipebtn', className: 'labbtn big' }, ICON.wipe); this.wipe.setAttribute('aria-label', 'Wipe visor');
    this.hud = el('div', { id: 'labhud' });
    this.hud.innerHTML = `<div class="lh-missions">${[['sort', 'barrel'], ['spill', 'drop'], ['mix', 'flask'], ['geiger', 'geiger'], ['free', 'sparkle'], ['exp', 'lesson']].map(([id, ic]) => `<button class="labbtn m" data-m="${id}" aria-label="${id}">${ICON[ic]}<i class="tick">✓</i></button>`).join('')}<button class="labbtn store" data-m="store" aria-label="Chemical store">${ICON.bag}</button><button class="labbtn exit" data-m="exit" aria-label="Exit lab">${ICON.elevator}</button></div><div class="lh-choices"></div><div class="lh-geiger"><div class="g-dial"><i></i></div></div>`;
    this.suitBtn = el('button', { id: 'suitbtn', className: 'labbtn big' }, ICON.suit); this.suitBtn.setAttribute('aria-label', 'Put on suit');
    for (const e of [this.visor, this.soot, this.flash, this.smoke, this.wipe, this.hud, this.suitBtn]) body.appendChild(e);
    for (const e of [this.wipe, this.hud, this.suitBtn]) e.addEventListener('pointerdown', ev => ev.stopPropagation());
    this.wipe.addEventListener('click', () => this.wipeVisor());
    this.suitBtn.addEventListener('click', () => this.suitUp());
    this.hud.querySelectorAll('.lh-missions button').forEach(b => b.addEventListener('click', () => b.dataset.m === 'exit' ? this.elevatorDown() : b.dataset.m === 'store' ? (this.exp && this.exp.openStore(true)) : this.start(b.dataset.m)));
    this.hud.querySelector('[data-m="exp"]').classList.add('exp');
    addEventListener('resize', () => this.sizeSoot()); this.sizeSoot();
  },
  sizeSoot() { this.soot.width = innerWidth; this.soot.height = innerHeight; },
  choices(list) { // list of {id, color?, icon?, label}
    const box = this.hud.querySelector('.lh-choices'); box.innerHTML = '';
    for (const c of list || []) { const b = el('button', { className: 'labbtn c' }, c.icon ? ICON[c.icon] : `<span class="bottle" style="--c:${c.color}"></span>`); b.setAttribute('aria-label', c.label || c.id); b.addEventListener('click', () => c.fn()); box.appendChild(b); }
    box.classList.toggle('show', !!(list && list.length));
  },
  refreshHUD() {
    const show = this.inLab && this.suited && this.airlockPhase >= 2;
    this.hud.classList.toggle('show', show);
    this.hud.querySelectorAll('.lh-missions .m').forEach(b => { b.classList.toggle('on', b.dataset.m === this.mission); b.classList.toggle('done', this.done.has(b.dataset.m)); });
    this.visor.classList.toggle('show', this.inLab && this.suited);
    this.hud.querySelector('.lh-geiger').classList.toggle('show', this.mission === 'geiger');
  },

  // ---------- room hooks ----------
  onRoom(id, prev) {
    const was = this.inLab; this.inLab = id === 'lab';
    if (this.inLab && !was) this.resetLab();
    if (!this.inLab && was) this.unsuit(true);
    this.suitBtn.classList.remove('show'); this.refreshHUD();
  },
  resetLab() {
    this.suited = false; this.airlockPhase = 0; this.mission = null; this.carried = null; this.pick = [];
    for (const d of [L.outer, L.inner]) { d.target = 0; d.open = 0; if (!this.api.world.colliders.includes(d.col)) this.api.world.colliders.push(d.col); }
    L.lampMat.emissive.setHex(0xff3b2f); this.choices(null); this.resetMission();
    setTimeout(() => { if (this.inLab && !this.suited) this.say('lab_arrive'); }, 900);
  },
  unsuit(silent) { this.exp && this.exp.close(); this.suited = false; this.mission = null; this.gEl.pause(); this.choices(null); this.soot.getContext('2d').clearRect(0, 0, this.soot.width, this.soot.height); this.wipe.classList.remove('show'); this.refreshHUD(); },
  elevatorUp() { this.sfx('ding'); this.api.Narrator.stop(); const st = this.api.world.stops.find(s => s.id === 'lab_intro'); this.api.teleportToStop(st); },
  elevatorDown() { this.sfx('ding'); if (this.suited) this.say('lab_exit'); this.unsuit(); this.api.teleport(new THREE.Vector3(7.4, 1.6, -14.6), Math.PI / 2 * -1 + Math.PI); },
  suitUp() {
    if (this.suited) return; this.suited = true; this.sfx('zip');
    const f = $('#fade'); f.classList.add('on'); setTimeout(() => f.classList.remove('on'), 650);
    this.refreshHUD(); this.say('lab_suited');
    L.outer.target = 1; L.lampMat.emissive.setHex(0xffb02f); this.suitBtn.classList.remove('show');
  },

  // ---------- per-frame ----------
  update(dt, t) {
    if (!L.ready) return;
    if (this.pending) { const el = this.api.Narrator.el; if (performance.now() - this.pending.at > 1800 && (el.paused || el.error) ) this.firePending(); }
    const W = this.api.world, p = this.api.controls.pos;
    for (const d of [L.outer, L.inner]) {
      d.open += (d.target - d.open) * Math.min(1, dt * 2.5);
      for (const lf of d.leaves) lf.g.position.x = lf.x0 + lf.s * d.open * 1.25;
      const i = W.colliders.indexOf(d.col);
      if (d.open > .8 && i >= 0) W.colliders.splice(i, 1); else if (d.target === 0 && d.open < .2 && i < 0) W.colliders.push(d.col);
    }
    if (!this.inLab) return;
    // suit button + "you need a suit" prompt
    const nearRack = p.x < 50.6 && p.z > -5 ; this.suitBtn.classList.toggle('show', !this.suited && p.z > -5);
    if (!this.suited && p.z > -5 && p.z < -3.6 && p.x > 54 && p.x < 58 && (!this._nag || t - this._nag > 9)) { this._nag = t; this.say('lab_needsuit'); }
    // airlock cycle
    if (this.suited && this.airlockPhase === 0 && p.x > 54.6 && p.x < 57.4 && p.z < -5.4 && p.z > -7.4) {
      this.airlockPhase = 1; this.sfx('whoosh'); this.smokeCloud('rgba(230,245,255,.75)', 2.4); this.say('lab_airlock');
      setTimeout(() => { L.inner.target = 1; L.lampMat.emissive.setHex(0x46ff7a); this.airlockPhase = 2; this.refreshHUD(); setTimeout(() => { if (!this.mission) this.say('lab_menu'); }, 400); }, 3200);
    }
    // geiger meter
    if (this.mission === 'geiger') {
      const hot = L.crates[this.hot]; const d = Math.hypot(p.x - hot.x, p.z - hot.z);
      const lvl = d < 1.3 ? 4 : d < 2.2 ? 3 : d < 3.2 ? 2 : d < 5 ? 1 : 0;
      const a = Math.min(1, Math.max(0, 1.15 - d / 5));
      this.hud.querySelector('.g-dial i').style.transform = `rotate(${-60 + a * 120 + Math.sin(t * 23) * 3}deg)`;
      if (lvl !== this._glvl && gUrls[lvl]) { this._glvl = lvl; const at = this.gEl.currentTime; this.gEl.src = gUrls[lvl]; this.gEl.currentTime = 0; this.gEl.play().catch(() => { }); }
    }
    // carried barrel follows in front of the visitor
    if (this.carried) { const b = this.carried, yaw = this.api.controls.yaw; const tgt = new THREE.Vector3(p.x - Math.sin(yaw) * 1.3, .25 + Math.sin(t * 3) * .03, p.z - Math.cos(yaw) * 1.3); b.g.position.lerp(tgt, Math.min(1, dt * 6)); }
    for (const b of L.barrels) if (b.anim) { b.g.position.lerp(b.anim, Math.min(1, dt * 4)); if (b.g.position.distanceTo(b.anim) < .01) b.anim = null; }
    for (const bt of W.buttons) if (bt.dyn) bt.box.setFromObject(bt.dyn.g).expandByScalar(.05);
    // beaker fill + spill shrink + fizz
    if (L.beaker) { const lq = L.beaker.liq, ty = this._fill || .001; lq.scale.y += (ty - lq.scale.y) * Math.min(1, dt * 3); lq.position.y = .01 + lq.scale.y / 2; }
    if (this._spillGone) { const s = L.spill.p.scale.x; if (s > .02) L.spill.p.scale.setScalar(Math.max(.01, s - dt * .5)); else L.spill.p.visible = false; }
    if (this._fizzT && t < this._fizzT) { L.spill.pm.emissiveIntensity = .3 + .3 * Math.sin(t * 20); } 
    if (this._glowT) { L.beaker.liqM.emissiveIntensity = .6 + .4 * Math.sin(t * 4); }
    for (const c of L.crates) c.ring.material.opacity *= .985;
    this.exp && this.exp.update(dt, t);
  },

  // ---------- board + target monitor ----------
  drawBoard() {
    const { c, tex } = L.board, g = c.getContext('2d'), W = c.width, H = c.height;
    g.fillStyle = '#0d1a22'; g.fillRect(0, 0, W, H); g.fillStyle = '#6fd3ff'; g.font = '600 34px Inter, sans-serif'; g.fillText('MISSIONS', 32, 54);
    const items = [['sort', 'barrel', '#f2c21b'], ['spill', 'drop', '#9be36a'], ['mix', 'flask', '#5fb8ff'], ['geiger', 'geiger', '#7dffb8'], ['free', 'sparkle', '#ffb35c'], ['exp', 'lesson', '#f2c21b']];
    items.forEach(([id, ic, col], i) => { const cx = (i + .5) * W / 6, cy = H * .56, r = 56;
      g.fillStyle = this.done.has(id) ? '#1f4a33' : '#16303d'; g.beginPath(); g.arc(cx, cy, r, 0, 6.29); g.fill(); g.strokeStyle = col; g.lineWidth = 5; g.stroke();
      const svg = ICON[ic].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ').replace(/currentColor/g, col); const img = new Image(); img.onload = () => { g.drawImage(img, cx - 42, cy - 42, 84, 84); tex.needsUpdate = true; }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      g.fillStyle = '#cfe9f5'; g.font = '600 26px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(String(i + 1), cx, cy + r + 40); g.textAlign = 'left'; if (this.done.has(id)) { g.fillStyle = '#7dffb8'; g.font = '700 40px Inter, sans-serif'; g.fillText('✓', cx + 34, cy - 40); } });
    tex.needsUpdate = true;
  },
  drawTarget(col) {
    const { c, tex } = L.target, g = c.getContext('2d'), W = c.width, H = c.height;
    g.fillStyle = '#0d1a22'; g.fillRect(0, 0, W, H); g.fillStyle = '#6fd3ff'; g.font = '600 30px Inter, sans-serif'; g.fillText(col ? 'TARGET' : 'MIXING BENCH', 28, 48);
    if (col) { g.fillStyle = col; g.beginPath(); g.arc(W / 2, H * .6, 78, 0, 6.29); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); }
    else { g.fillStyle = '#cfe9f5'; g.font = '500 24px Inter, sans-serif'; g.fillText('Tap two bottles to mix', 28, 150); }
    tex.needsUpdate = true;
  },

  // ---------- missions ----------
  resetMission() {
    this.carried = null; this.pick = []; this._fill = .001; this._glowT = 0; this._spillGone = false; this.gEl.pause(); this._glvl = -1;
    if (L.barrels) L.barrels.forEach(b => { b.placed = false; b.anim = b.home.clone(); });
    if (L.spill) { L.spill.p.visible = true; L.spill.p.scale.setScalar(1); L.spill.cones.forEach(c => c.visible = false); L.spill.pm.color.setHex(0x9be36a); }
    if (L.beaker) { L.beaker.liqM.color.setHex(0xffffff); L.beaker.liqM.emissive.setHex(0); }
    this.drawTarget(null);
  },
  start(id) {
    if (!this.suited || this.airlockPhase < 2) return;
    this.exp && this.exp.close(); this.resetMission(); this.mission = id; this.step = 0; this.choices(null); this.refreshHUD();
    if (id === 'exp') { this.exp && this.exp.open(); return; }
    const stop = { sort: 'lab_sort', spill: 'lab_spill', mix: 'lab_mix', geiger: 'lab_geiger', free: 'lab_mix' }[id];
    const st = this.api.world.stops.find(s => s.id === stop); if (st) this.api.teleportToStop(st);
    if (id === 'sort') this.say('lab_sort_intro');
    if (id === 'spill') { this.say('lab_spill_intro'); this.choices([{ id: 'cones', icon: 'cone', fn: () => this.cart() }]); }
    if (id === 'mix') { const T = [['green', '#3fae4a'], ['purple', '#8a4fc0'], ['orange', '#f08a24']]; const k = T[Math.floor(Math.random() * 3)]; this.target = k[0]; this.drawTarget(k[1]); this.say('lab_mix_' + k[0]); this.mixChoices(['blue', 'yellow', 'red']); }
    if (id === 'free') { this.say('lab_free_intro'); this.mixChoices(['blue', 'yellow', 'red', 'clear', 'white', 'glow']); }
    if (id === 'geiger') { this.hot = Math.floor(Math.random() * 3); this.say('lab_geiger_intro'); this._glvl = -1; }
  },
  complete(id, line) {
    this.done.add(this.mission); this.sfx('chime'); this.drawBoard(); this.choices(null); this.gEl.pause();
    const m = this.mission; this.mission = null; this.refreshHUD();
    this.say(line, () => { if (['sort', 'spill', 'mix', 'geiger'].every(k => this.done.has(k)) && !this._all) { this._all = true; this.say('lab_all'); } });
  },
  oops(color = 'rgba(150,90,200,.8)', line) {
    this.sfx('pop');
    this.flash.classList.remove('on'); void this.flash.offsetWidth; this.flash.classList.add('on');
    const cv = document.querySelector('canvas'); document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake');
    this.smokeCloud(color, 3.2); this.splatSoot();
    const th = this._oopsThen; this._oopsThen = null; setTimeout(() => this.say(line || ['lab_oops1', 'lab_oops2', 'lab_oops3'][Math.floor(Math.random() * 3)], th), 650);
  },
  smokeCloud(color, dur) {
    const s = this.smoke; s.innerHTML = '';
    for (let i = 0; i < 9; i++) { const b = el('i'); b.style.cssText = `left:${10 + Math.random() * 80}%;top:${15 + Math.random() * 70}%;background:radial-gradient(circle, ${color} 0%, rgba(0,0,0,0) 70%);animation-duration:${dur}s;animation-delay:${Math.random() * .3}s`; s.appendChild(b); }
    s.classList.remove('on'); void s.offsetWidth; s.classList.add('on');
  },
  splatSoot() {
    const g = this.soot.getContext('2d'), W = this.soot.width, H = this.soot.height; this.soot.classList.remove('wiping'); this.soot.style.opacity = 1;
    for (let i = 0; i < 26; i++) { const x = Math.random() * W, y = Math.random() * H * .9, r = 8 + Math.random() * Math.min(W, H) * .06; g.fillStyle = `rgba(${25 + Math.random() * 20},${22 + Math.random() * 15},${20},${.55 + Math.random() * .3})`; g.beginPath(); for (let k = 0; k <= 14; k++) { const a = k / 14 * 6.28, rr = r * (.7 + Math.random() * .5); k ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill();
      for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + (Math.random() - .5) * r * 3.5, y + (Math.random() - .5) * r * 3.5, 2 + Math.random() * 5, 0, 6.28); g.fill(); } }
    this.wipe.classList.add('show'); clearTimeout(this._wt); this._wt = setTimeout(() => this.wipeVisor(), 9000);
  },
  wipeVisor() { this.soot.classList.add('wiping'); this.wipe.classList.remove('show'); this.sfx('clack'); setTimeout(() => { this.soot.getContext('2d').clearRect(0, 0, this.soot.width, this.soot.height); this.soot.classList.remove('wiping'); }, 700); },

  // sort
  barrel(i) {
    if (this.mission !== 'sort') return; const b = L.barrels[i]; if (b.placed) return;
    this.carried = b; this.sfx('clack'); this.say('lab_sort_pick');
  },
  zone(type) {
    if (this.mission !== 'sort' || !this.carried) return; const b = this.carried; this.carried = null;
    if (b.type === type) { const zn = L.zones.find(z => z.type === type); b.placed = true; b.anim = zn.slot.clone(); this.sfx('chime');
      if (L.barrels.every(x => x.placed)) this.complete('sort', 'lab_sort_done'); else this.say('lab_sort_good'); }
    else { b.anim = b.home.clone(); this.oops({ toxic: 'rgba(120,140,110,.8)', nuclear: 'rgba(140,255,170,.7)', bio: 'rgba(255,150,160,.75)', general: 'rgba(240,220,140,.75)' }[b.type]); }
  },
  // spill
  cart() {
    if (this.mission !== 'spill') return;
    if (this.step === 0) { this.step = 1; L.spill.cones.forEach(c => c.visible = true); this.sfx('clack'); this.say('lab_spill_s2');
      this.choices([{ id: 'blue', color: '#2f6fd6', fn: () => this.powder('blue') }, { id: 'red', color: '#d8352a', fn: () => this.powder('red') }, { id: 'green', color: '#44b04a', fn: () => this.powder('green') }]); }
    else if (this.step === 2) this.pads();
  },
  spillTap() { if (this.mission === 'spill' && this.step === 2) this.pads(); else if (this.mission === 'spill' && this.step === 0) this.cart(); },
  powder(c) {
    if (this.step !== 1) return;
    if (c === 'blue') { this.step = 2; this.sfx('fizz'); this._fizzT = performance.now() / 1000 + 2.5; L.spill.pm.color.setHex(0xd8f2c4); this.say('lab_spill_s3'); this.choices([{ id: 'pads', icon: 'pads', fn: () => this.pads() }]); }
    else this.oops(c === 'red' ? 'rgba(255,120,90,.75)' : 'rgba(140,220,140,.75)');
  },
  pads() { if (this.step !== 2) return; this.step = 3; this._spillGone = true; this.sfx('clack'); setTimeout(() => this.complete('spill', 'lab_spill_done'), 1200); },
  // mixing (mission + free play)
  mixChoices(ids) { const C = { blue: '#2f6fd6', yellow: '#f2cb1d', red: '#d8352a', clear: '#dfeef2', white: '#f4f4f0', glow: '#7dff9e' }; this.choices(ids.map(id => ({ id, color: C[id], fn: () => this.chem(id) }))); },
  chem(id) {
    if (this.mission !== 'mix' && this.mission !== 'free') return;
    if (this.mission === 'mix' && !['blue', 'yellow', 'red'].includes(id)) return;
    if (this.pick.length >= 2) { this.pick = []; this._fill = .001; this._glowT = 0; L.beaker.liqM.emissive.setHex(0); }
    this.pick.push(id); this.sfx('pour'); const ch = L.chem[id]; ch.g.position.y = 1.02; setTimeout(() => ch.g.position.y = .92, 500);
    if (this.pick.length === 1) { L.beaker.liqM.color.setHex(ch.color); this._fill = .11; if (this.mission === 'mix') this.say('lab_mix_one'); return; }
    this._fill = .22; const key = [...this.pick].sort().join('+');
    const COL = { 'blue+yellow': ['green', 0x3fae4a], 'blue+red': ['purple', 0x8a4fc0], 'red+yellow': ['orange', 0xf08a24] };
    if (this.mission === 'mix') {
      const r = COL[key];
      if (r && r[0] === this.target) { L.beaker.liqM.color.setHex(r[1]); L.beaker.liqM.emissive.setHex(r[1]); L.beaker.liqM.emissiveIntensity = .5; this.complete('mix', 'lab_mix_good'); }
      else { L.beaker.liqM.color.setHex(r ? r[1] : 0x6a5a4a); setTimeout(() => this.oops(r ? `#${new THREE.Color(r[1]).getHexString()}cc` : 'rgba(120,110,100,.8)'), 350); setTimeout(() => { this.pick = []; this._fill = .001; }, 1500); }
      return;
    }
    // free play outcomes
    const FREE = { 'blue+yellow': 'color', 'blue+red': 'color', 'red+yellow': 'color', 'clear+white': 'fizz', 'glow+white': 'glow', 'blue+glow': 'glow', 'clear+glow': 'foam', 'white+yellow': 'foam', 'clear+red': 'pop', 'glow+red': 'pop', 'clear+yellow': 'pop', 'blue+white': 'none', 'red+white': 'none', 'blue+clear': 'none', 'glow+yellow': 'pop' };
    const out = FREE[key] || (this.pick[0] === this.pick[1] ? 'none' : 'none');
    const lm = L.beaker.liqM;
    if (out === 'color') { const r = COL[key]; lm.color.setHex(r[1]); this.sfx('chime'); this.say('lab_free_color'); }
    else if (out === 'fizz') { lm.color.setHex(0xe9f4f6); this.sfx('fizz'); this.smokeCloud('rgba(240,250,255,.45)', 2); this.say('lab_free_fizz'); }
    else if (out === 'glow') { lm.color.setHex(0x7dff9e); lm.emissive.setHex(0x3dff7a); this._glowT = 1; this.sfx('chime'); this.say('lab_free_glow'); }
    else if (out === 'foam') { lm.color.setHex(0xfdfbf2); this._fill = .36; this.sfx('fizz'); this.say('lab_free_foam'); }
    else if (out === 'pop') { lm.color.setHex(0x5a4a3a); setTimeout(() => this.oops('rgba(255,170,90,.75)'), 300); setTimeout(() => { this.pick = []; this._fill = .001; }, 1500); }
    else this.say('lab_free_none');
    if (!this.done.has('free')) { this.done.add('free'); this.drawBoard(); this.refreshHUD(); }
  },
  // geiger
  crate(i) {
    if (this.mission !== 'geiger') return; const c = L.crates[i];
    if (i === this.hot) { c.ring.material.color.setHex(0x46ff7a); c.ring.material.opacity = 1; this.complete('geiger', 'lab_geiger_good'); }
    else { c.ring.material.color.setHex(0xffb02f); c.ring.material.opacity = 1; this.say('lab_geiger_wrong'); }
  },
};
