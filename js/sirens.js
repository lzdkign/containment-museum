// Synthesised warning signals (no recordings): rendered once into short seamless WAV loops and played through an
// <audio> element, which iOS treats like normal media (unlocked on the Enter tap, respects volume, no Web Audio quirks).
const SR = 22050;
const TAU = Math.PI * 2;
function siren(len, fAt, { amp = t => 1, harm = [1, .55, .32, .18, .1], noise = .012 } = {}) {
  const n = Math.round(len * SR), out = new Float32Array(n); let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, f = fAt(t); ph += TAU * f / SR;
    let s = 0; for (let k = 0; k < harm.length; k++) s += harm[k] * Math.sin(ph * (k + 1));
    s += (Math.random() * 2 - 1) * noise; lp += (s - lp) * .35; // soften
    out[i] = lp * amp(t);
  }
  return out;
}
function beeps(len, pattern, f, { square = .35 } = {}) { // pattern: [[start, dur], …]
  const n = Math.round(len * SR), out = new Float32Array(n);
  for (const [s0, d] of pattern) {
    const a = Math.round(s0 * SR), b = Math.min(n, Math.round((s0 + d) * SR));
    for (let i = a; i < b; i++) {
      const t = (i - a) / SR, env = Math.min(1, t / .01, (b - i) / SR / .01);
      const x = Math.sin(TAU * f * i / SR); out[i] += env * (x * (1 - square) + Math.sign(x) * square * .6 + Math.sin(TAU * f * 2 * i / SR) * .2);
    }
  }
  return out;
}
const tri = (t, p) => { const x = (t / p) % 1; return x < .5 ? x * 2 : 2 - x * 2; };
const ease = x => .5 - .5 * Math.cos(Math.PI * x);
const GEN = {
  nuclear: () => siren(12, t => 585 * (1 + .006 * Math.sin(TAU * t / 6)), { amp: t => .55 + .45 * Math.pow(Math.sin(Math.PI * t / 6) ** 2, .7) }),
  alert: () => siren(12, t => 470 * (1 + .004 * Math.sin(TAU * t / 8)), { amp: t => .75 + .25 * Math.sin(TAU * t / 8) ** 2 }),
  attack: () => siren(12, t => 430 + 210 * ease(tri(t, 4)), { amp: t => .7 + .3 * Math.sin(TAU * t / 6) ** 2 }),
  airraid: () => siren(8, t => 170 + 520 * ease(tri(t, 8)), { amp: t => .35 + .65 * ease(tri(t, 8)) }),
  tornado: () => siren(16, t => { const x = t < 6 ? ease(t / 6) : t < 10 ? 1 : ease(1 - (t - 10) / 6); return 230 + 380 * x; }, { amp: t => { const x = t < 6 ? t / 6 : t < 10 ? 1 : 1 - (t - 10) / 6; return .3 + .7 * x; } }),
  fire: () => beeps(4, [[0, .5], [1, .5], [2, .5]], 520),
  chemical: () => { const p = []; for (let t = 0; t < 2; t += .24) p.push([t, .12]); return beeps(2, p, 1800, { square: .15 }); },
  geiger: () => {
    const len = 6, n = len * SR, out = new Float32Array(n);
    let t = 0; while (t < len) { // Poisson clicks, rate climbs from 3/s to 45/s
      const rate = 3 + 42 * Math.min(1, t / 3.2); t += -Math.log(1 - Math.random()) / rate;
      const i0 = Math.round(t * SR); for (let k = 0; k < 90 && i0 + k < n; k++) out[i0 + k] += Math.exp(-k / 9) * (k % 2 ? -1 : 1) * .9;
    }
    const b = beeps(len, [[3.4, .18], [3.9, .18], [4.4, .18], [4.9, .18], [5.4, .18]], 2300, { square: .1 });
    for (let i = 0; i < n; i++) out[i] += b[i] * .55;
    return out;
  },
};
function wav(data) {
  let pk = 0; for (const v of data) pk = Math.max(pk, Math.abs(v));
  const g = .42 / (pk || 1), n = data.length;
  // gentle 12 ms edge fades so loops never click
  const F = Math.round(.012 * SR);
  const buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const e = Math.min(1, i / F, (n - 1 - i) / F); v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i] * g * e)) * 32767, true); }
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}
export const Sirens = {
  el: new Audio(), id: null, urls: {}, data: {}, listeners: new Set(), unlocked: false,
  init() { this.el.loop = true; this.el.setAttribute('playsinline', ''); this.el.volume = .6; this.el.addEventListener('pause', () => this.emit()); this.el.addEventListener('playing', () => this.emit()); },
  unlock() { // call inside the Enter tap
    if (this.unlocked) return; this.unlocked = true;
    this.el.src = this.url('chemical'); this.el.muted = true;
    const p = this.el.play(); if (p) p.then(() => { this.el.pause(); this.el.muted = false; }).catch(() => { this.el.muted = false; }); else this.el.muted = false;
  },
  url(id) { if (!this.urls[id]) { this.data[id] = GEN[id](); this.urls[id] = wav(this.data[id]); } return this.urls[id]; },
  prewarm() { const ids = Object.keys(GEN); const step = () => { const id = ids.shift(); if (!id) return; this.url(id); setTimeout(step, 30); }; setTimeout(step, 500); },
  toggle(id) { if (this.id === id && !this.el.paused) this.stop(); else this.play(id); },
  play(id) { this.id = id; this.el.muted = false; this.el.src = this.url(id); this.el.currentTime = 0; this.el.play().catch(e => console.warn('siren', e && e.message)); this.emit(); },
  stop() { this.el.pause(); this.id = null; this.emit(); },
  playing(id) { return this.id === id && !this.el.paused; },
  level() { // current signal level, for the monitor display
    const d = this.data[this.id]; if (!d || this.el.paused) return 0;
    const i = Math.floor((this.el.currentTime % (d.length / SR)) * SR); let s = 0; for (let k = 0; k < 400; k++) s = Math.max(s, Math.abs(d[(i + k) % d.length] || 0)); return s;
  },
  wave(nPts = 128) { const d = this.data[this.id]; if (!d) return null; const i = Math.floor((this.el.currentTime % (d.length / SR)) * SR); const o = []; for (let k = 0; k < nPts; k++) o.push(d[(i + k * 3) % d.length]); return o; },
  on(f) { this.listeners.add(f); }, emit() { for (const f of this.listeners) f(this.id); },
};
