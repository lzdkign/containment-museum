import * as THREE from 'three';
import { world } from './world.js';

export class Controls {
  constructor(camera, dom, stickEl, knobEl) {
    this.cam = camera; this.dom = dom; this.stick = stickEl; this.knob = knobEl;
    this.pos = new THREE.Vector3(0, 1.6, -3); this.vel = new THREE.Vector2();
    this.yaw = 0; this.pitch = -.03; this.tYaw = 0; this.tPitch = -.03;
    this.move = new THREE.Vector2(); this.keys = {}; this.enabled = true; this.radius = .32;
    this.speed = 1.25; this.minSpeed = .3; this.maxSpeed = 3.4; // analog: gentle stroll … brisk walk this.onTap = null; this.onInteract = null; this.lastInput = performance.now();
    this.stickId = null; this.lookId = null;
    const opt = { passive: false };
    stickEl.addEventListener('pointerdown', e => this.stickDown(e), opt);
    dom.addEventListener('pointerdown', e => this.lookDown(e), opt);
    window.addEventListener('pointermove', e => this.pmove(e), opt);
    window.addEventListener('pointerup', e => this.pup(e), opt);
    window.addEventListener('pointercancel', e => this.pup(e), opt);
    window.addEventListener('keydown', e => { this.keys[e.code] = true; this.lastInput = performance.now(); });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; });
    window.addEventListener('blur', () => { this.keys = {}; });
    ['gesturestart', 'gesturechange', 'touchmove'].forEach(t => document.addEventListener(t, e => { if (!e.target.closest || !e.target.closest('#panel,#menu')) e.preventDefault(); }, opt));
    this.idleTimer();
  }
  idleTimer() {
    setInterval(() => {
      const idle = performance.now() - this.lastInput > 4000 && this.stickId === null;
      this.stick.classList.toggle('idle', idle);
    }, 500);
  }
  stickDown(e) {
    e.preventDefault(); e.stopPropagation(); if (!this.enabled) return;
    this.stickId = e.pointerId; this.stick.classList.add('active'); this.lastInput = performance.now();
    const r = this.stick.getBoundingClientRect(); this.sc = { x: r.left + r.width / 2, y: r.top + r.height / 2, R: r.width / 2 };
    this.stickMove(e);
  }
  stickMove(e) {
    let dx = e.clientX - this.sc.x, dy = e.clientY - this.sc.y; const d = Math.hypot(dx, dy), R = this.sc.R * .8;
    if (d > R) { dx *= R / d; dy *= R / d; }
    this.knob.style.transform = `translate(${dx}px,${dy}px)`;
    const m = Math.min(1, d / R), dead = .1, k = m < dead ? 0 : (m - dead) / (1 - dead);
    // analog speed: small push = slow stroll, full push = brisk walk (eased curve)
    const v = k <= 0 ? 0 : (this.minSpeed + (this.maxSpeed - this.minSpeed) * Math.pow(k, 1.7)) / this.maxSpeed;
    this.stickMag = k;
    const ang = Math.atan2(dy, dx); this.move.set(Math.cos(ang) * v, -Math.sin(ang) * v); // x strafe, y forward (0..1 of maxSpeed)
  }
  lookDown(e) {
    e.preventDefault();
    if (this.lookId !== null && this.lookId !== e.pointerId && performance.now() - this.lp.last < 1500) return; // a different finger is already looking
    this.lookId = e.pointerId; try { this.dom.setPointerCapture(e.pointerId); } catch (err) { } this.lp = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), last: performance.now(), moved: 0 };
    this.lastInput = performance.now();
  }
  pmove(e) {
    if (e.pointerId === this.stickId) { e.preventDefault(); this.stickMove(e); this.lastInput = performance.now(); return; }
    if (e.pointerId === this.lookId) {
      e.preventDefault();
      const now = performance.now(), dtm = Math.max(4, now - this.lp.last);
      const dx = e.clientX - this.lp.x, dy = e.clientY - this.lp.y; this.lp.x = e.clientX; this.lp.y = e.clientY; this.lp.last = now;
      // pointer acceleration: slow drags are precise, faster / longer drags turn further
      const vel = Math.hypot(dx, dy) / dtm; this.lp.v = (this.lp.v || 0) * .6 + vel * .4;
      const dist = Math.hypot(e.clientX - this.lp.sx, e.clientY - this.lp.sy);
      const gain = (.55 + Math.min(2.0, this.lp.v * .9)) * (1 + Math.min(1, dist / 320) * .35);
      this.lp.moved += Math.abs(dx) + Math.abs(dy);
      if (this.lp.moved > 6 && this.enabled) {
        const s = (e.pointerType === 'mouse' ? .0028 : .0042) * gain;
        this.tYaw -= dx * s; this.tPitch = THREE.MathUtils.clamp(this.tPitch - dy * s, -.75, .6);
        if (this.onLook) this.onLook();
      }
      this.lastInput = performance.now();
    }
  }
  pup(e) {
    if (e.pointerId === this.stickId) { this.stickId = null; this.move.set(0, 0); this.knob.style.transform = ''; this.stick.classList.remove('active'); }
    if (e.pointerId === this.lookId) {
      const tap = this.lp.moved < 10 && performance.now() - this.lp.t < 450;
      this.lookId = null;
      if (tap && this.onTap) this.onTap(e.clientX, e.clientY);
    }
  }
  setPose(pos, yaw, pitch) { this.pos.copy(pos); this.yaw = this.tYaw = yaw; this.pitch = this.tPitch = pitch; }
  update(dt) {
    let fx = this.move.y, sx = this.move.x;
    if (this.enabled) {
      const kv = (this.keys.ShiftLeft || this.keys.ShiftRight) ? 1 : this.speed / this.maxSpeed;
      if (this.keys.KeyW || this.keys.ArrowUp) fx += kv; if (this.keys.KeyS || this.keys.ArrowDown) fx -= kv;
      if (this.keys.KeyA) sx -= kv; if (this.keys.KeyD) sx += kv;
      if (this.keys.ArrowLeft) this.tYaw += dt * 1.2; if (this.keys.ArrowRight) this.tYaw -= dt * 1.2;
    } else { fx = sx = 0; }
    const len = Math.hypot(fx, sx); if (len > 1) { fx /= len; sx /= len; }
    const sinY = Math.sin(this.yaw), cosY = Math.cos(this.yaw);
    const wx = (-sinY * fx + cosY * sx) * this.maxSpeed, wz = (-cosY * fx - sinY * sx) * this.maxSpeed;
    const a = 1 - Math.exp(-dt * 3.2); // smooth ease in/out
    this.vel.x += (wx - this.vel.x) * a; this.vel.y += (wz - this.vel.y) * a;
    if (this.enabled && (Math.abs(this.vel.x) + Math.abs(this.vel.y) > 1e-4)) {
      this.pos.x += this.vel.x * dt; this.pos.z += this.vel.y * dt; this.collide();
    }
    const la = 1 - Math.exp(-dt * 10);
    this.yaw += (this.tYaw - this.yaw) * la; this.pitch += (this.tPitch - this.pitch) * la;
    // subtle walking bob (very gentle, not game-like)
    const sp = Math.hypot(this.vel.x, this.vel.y); this.bobT = (this.bobT || 0) + dt * (sp > .05 ? 4.2 + sp * 1.6 : 0);
    const bob = Math.sin(this.bobT) * .012 * Math.min(1.3, sp / this.speed);
    this.cam.position.set(this.pos.x, this.pos.y + bob, this.pos.z);
    this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
  collide() {
    const r = this.radius, p = this.pos;
    for (let it = 0; it < 3; it++) for (const c of world.colliders) {
      if (p.x < c.x0 - r || p.x > c.x1 + r || p.z < c.z0 - r || p.z > c.z1 + r) continue;
      const qx = Math.max(c.x0, Math.min(p.x, c.x1)), qz = Math.max(c.z0, Math.min(p.z, c.z1));
      let dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz);
      if (d < 1e-6) { // inside box: push out along shortest axis
        const ox = Math.min(p.x - c.x0, c.x1 - p.x), oz = Math.min(p.z - c.z0, c.z1 - p.z);
        if (ox < oz) p.x = (p.x - c.x0 < c.x1 - p.x) ? c.x0 - r : c.x1 + r; else p.z = (p.z - c.z0 < c.z1 - p.z) ? c.z0 - r : c.z1 + r;
        continue;
      }
      if (d < r) { p.x = qx + dx / d * r; p.z = qz + dz / d * r; }
    }
  }
}
