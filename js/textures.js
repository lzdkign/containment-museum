// Procedural canvas textures (all generated at load, no image assets).
import * as THREE from 'three';

export const SERIF = '"EB Garamond", Georgia, "Times New Roman", serif';
export const SANS = '"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif';

export function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function rng(seed = 1) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

let maxAniso = 4;
export function setAniso(a) { maxAniso = Math.min(8, a); }

export function tex(c, { srgb = true, repeat = [1, 1], aniso = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (aniso) t.anisotropy = maxAniso;
  return t;
}

// Tileable value noise by upscaling a small random grid with wrapped borders.
function noiseOctave(ctx, w, h, cells, alpha, r, comp = 'source-over') {
  const n = cells + 2, s = makeCanvas(n, n), sc = s.getContext('2d');
  const id = sc.createImageData(n, n), v = new Float32Array(cells * cells);
  for (let i = 0; i < v.length; i++) v[i] = r();
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const val = v[((y - 1 + cells) % cells) * cells + ((x - 1 + cells) % cells)] * 255, o = (y * n + x) * 4;
    id.data[o] = id.data[o + 1] = id.data[o + 2] = val; id.data[o + 3] = 255;
  }
  sc.putImageData(id, 0, 0);
  ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = comp; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  const cw = w / cells, ch = h / cells;
  ctx.drawImage(s, 0.5, 0.5, n - 1, n - 1, -cw * 0.5, -ch * 0.5, w + cw, h + ch);
  ctx.restore();
}

function fbm(ctx, w, h, r, octs) { for (const [cells, a, comp] of octs) noiseOctave(ctx, w, h, cells, a, r, comp || 'overlay'); }

const cache = new Map();
function cached(key, fn) { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); }

// ---------- Floors ----------
export function terrazzo() {
  return cached('terrazzo', () => {
    const S = 1024, c = makeCanvas(S, S), g = c.getContext('2d'), r = rng(7);
    g.fillStyle = '#d9d3c7'; g.fillRect(0, 0, S, S);
    fbm(g, S, S, r, [[6, .25], [24, .15], [128, .12]]);
    const cols = ['#f3f0ea', '#8d877c', '#3c3a37', '#b4aa98', '#a26f56', '#6b6f72', '#ffffff', '#cfc5b3'];
    for (let i = 0; i < 9000; i++) {
      const x = r() * S, y = r() * S, s = 1 + Math.pow(r(), 3) * 9, col = cols[(r() * cols.length) | 0];
      g.fillStyle = col; g.globalAlpha = .85;
      for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) {
        g.beginPath(); const k = 4 + (r() * 3 | 0), a0 = r() * 6.28;
        for (let j = 0; j < k; j++) { const a = a0 + j / k * 6.28, rr = s * (.6 + r() * .5); g.lineTo(x + ox + Math.cos(a) * rr, y + oy + Math.sin(a) * rr); }
        g.fill();
      }
    }
    g.globalAlpha = 1;
    // brass divider strips every tile (1/2 texture)
    g.fillStyle = 'rgba(150,120,70,.55)'; g.fillRect(0, 0, S, 2); g.fillRect(0, 0, 2, S);
    return c;
  });
}

export function concrete(tone = 128, seed = 3) {
  return cached('concrete' + tone + seed, () => {
    const S = 1024, c = makeCanvas(S, S), g = c.getContext('2d'), r = rng(seed);
    g.fillStyle = `rgb(${tone},${tone - 2},${tone - 5})`; g.fillRect(0, 0, S, S);
    fbm(g, S, S, r, [[3, .2], [9, .25], [30, .2], [120, .14], [400, .1]]);
    g.globalAlpha = .62; g.fillStyle = `rgb(${tone},${tone - 2},${tone - 5})`; g.fillRect(0, 0, S, S); g.globalAlpha = 1;
    noiseOctave(g, S, S, 220, .08, r, 'overlay');
    for (let i = 0; i < 2500; i++) { // aggregate pits & speckle
      const x = r() * S, y = r() * S, s = r() * 1.6 + .3; g.fillStyle = r() > .5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.12)';
      g.beginPath(); g.arc(x, y, s, 0, 6.28); g.fill();
    }
    return c;
  });
}

export function roughVariation(seed = 5, base = 140, amt = .5) {
  return cached('rough' + seed + base + amt, () => {
    const S = 512, c = makeCanvas(S, S), g = c.getContext('2d'), r = rng(seed);
    g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, S, S);
    fbm(g, S, S, r, [[4, amt], [16, amt * .6], [64, amt * .4]]);
    return c;
  });
}

export function plaster(seed = 11) {
  return cached('plaster' + seed, () => {
    const S = 512, c = makeCanvas(S, S), g = c.getContext('2d'), r = rng(seed);
    g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, S, S);
    fbm(g, S, S, r, [[8, .25], [40, .18], [180, .14]]);
    // compress contrast: blend heavily toward light grey so walls read as smooth painted plaster
    g.globalAlpha = .82; g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, S, S); g.globalAlpha = 1;
    return c;
  });
}

export function oak(seed = 21) {
  return cached('oak' + seed, () => {
    const W = 512, H = 1024, c = makeCanvas(W, H), g = c.getContext('2d'), r = rng(seed);
    g.fillStyle = '#b38b5d'; g.fillRect(0, 0, W, H);
    const planks = 4, pw = W / planks;
    for (let p = 0; p < planks; p++) {
      const tint = (r() - .5) * 30; g.fillStyle = `rgba(${tint > 0 ? 255 : 0},${tint > 0 ? 220 : 0},${tint > 0 ? 170 : 0},${Math.abs(tint) / 160})`;
      g.fillRect(p * pw, 0, pw, H);
      for (let i = 0; i < 70; i++) {
        const x = p * pw + r() * pw, w = .5 + r() * 2.2; g.strokeStyle = `rgba(80,48,20,${.08 + r() * .22})`; g.lineWidth = w;
        g.beginPath(); g.moveTo(x, 0);
        for (let y = 0; y <= H; y += 32) g.lineTo(x + Math.sin(y * .006 + i) * 4 + Math.sin(y * .02 + p) * 1.5, y);
        g.stroke();
      }
      g.fillStyle = 'rgba(60,35,15,.5)'; g.fillRect(p * pw, 0, 1.5, H);
    }
    noiseOctave(g, W, H, 64, .12, r, 'overlay');
    return c;
  });
}

export function weave(seed = 31, density = 256) {
  return cached('weave' + seed + density, () => {
    const S = 512, c = makeCanvas(S, S), g = c.getContext('2d'), r = rng(seed);
    g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
    const step = S / density;
    for (let i = 0; i < density; i++) {
      g.fillStyle = `rgba(255,255,255,${.12 + r() * .08})`; g.fillRect(i * step, 0, step * .5, S);
      g.fillStyle = `rgba(0,0,0,${.1 + r() * .08})`; g.fillRect(0, i * step, S, step * .5);
    }
    fbm(g, S, S, r, [[6, .2], [32, .15]]);
    return c;
  });
}

export function rubberNoise(seed = 41) {
  return cached('rubber' + seed, () => {
    const S = 256, c = makeCanvas(S, S), g = c.getContext('2d'), r = rng(seed);
    g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
    fbm(g, S, S, r, [[32, .3], [128, .35]]);
    return c;
  });
}

export function brushed(seed = 51) {
  return cached('brushed' + seed, () => {
    const S = 512, c = makeCanvas(S, S), g = c.getContext('2d'), r = rng(seed);
    g.fillStyle = '#909090'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 1800; i++) { const y = r() * S; g.fillStyle = `rgba(${r() > .5 ? 255 : 0},${r() > .5 ? 255 : 0},${r() > .5 ? 255 : 0},${r() * .06})`; g.fillRect(0, y, S, .5 + r() * 1.5); }
    return c;
  });
}

export function lattice() { // NSC / structural lattice alpha-ish map
  return cached('lattice', () => {
    const S = 512, c = makeCanvas(S, S), g = c.getContext('2d');
    g.fillStyle = '#c9ccce'; g.fillRect(0, 0, S, S);
    g.strokeStyle = '#8e9396'; g.lineWidth = 6;
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, S); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(S, i * 64); g.stroke(); }
    g.lineWidth = 2.5;
    for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + S, S); g.stroke(); }
    return c;
  });
}

// Radial soft light pool for floors (fake bounce from spots)
export function lightPool() {
  return cached('pool', () => {
    const S = 256, c = makeCanvas(S, S), g = c.getContext('2d');
    const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0, 'rgba(255,240,215,1)'); gr.addColorStop(.35, 'rgba(255,236,205,.55)'); gr.addColorStop(.7, 'rgba(255,230,200,.15)'); gr.addColorStop(1, 'rgba(255,230,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    return c;
  });
}
export function contactShadow() {
  return cached('cshadow', () => {
    const S = 128, c = makeCanvas(S, S), g = c.getContext('2d');
    const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0, 'rgba(0,0,0,.65)'); gr.addColorStop(.55, 'rgba(0,0,0,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    return c;
  });
}

// ---------- Text helpers ----------
export function wrapText(g, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    const words = para.split(' '); let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}
export function spaced(g, px) { try { g.letterSpacing = px + 'px'; } catch (e) { } }

// Zip teeth strip (tiles along v)
export function zipTeeth() {
  const c = document.createElement('canvas'); c.width = 16; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#1b1b1b'; g.fillRect(0, 0, 16, 64);
  for (let y = 0; y < 64; y += 8) { g.fillStyle = '#8b8b88'; g.fillRect(3, y, 5, 4); g.fillRect(8, y + 4, 5, 4); }
  return c;
}
