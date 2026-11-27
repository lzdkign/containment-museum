// v3 decor & atmosphere: themed cove light, wall washes, hanging banners, kid-friendly posters,
// floor medallions, hazard-stripe door thresholds, plants, benches, blinking status lamps, lobby screen.
// Everything is placed automatically into free space (checks colliders, exhibits and wall graphics).
import * as THREE from 'three';
import { M } from './materials.js';
import { B, bench, WALL_T } from './builders.js';
import { DOORS, DOOR_H } from './layout.js';
import { world } from './world.js';
import { ROOMS } from './data.js';
import { ICON } from './icons.js';
import { model, hasGeo } from './assets.js';
import * as T from './textures.js';

const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const INDUSTRIAL = new Set(['chernobyl', 'meltdowns', 'situations', 'alerts', 'masks']);
const cache = {};
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function drawIcon(g, name, x, y, s, color, done) {
  const svg = ICON[name]; if (!svg) return;
  const src = (svg.includes('xmlns') ? svg : svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')).replace(/currentColor/g, color).replace('<svg ', `<svg width="${s}" height="${s}" `);
  const img = new Image(); img.onload = () => { g.drawImage(img, x, y, s, s); done && done(); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
}
function washTex() {
  if (cache.wash) return cache.wash;
  const c = T.makeCanvas(8, 128), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 8, 128); return (cache.wash = new THREE.CanvasTexture(c));
}
function stripeMat() {
  if (cache.stripe) return cache.stripe;
  const c = T.makeCanvas(256, 64), g = c.getContext('2d'); g.fillStyle = '#f2c21b'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#1d1c1a';
  for (let x = -64; x < 320; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 64); g.lineTo(x + 64, 0); g.lineTo(x + 32, 0); g.closePath(); g.fill(); }
  const t = tex(c); t.wrapS = THREE.RepeatWrapping;
  return (cache.stripe = new THREE.MeshStandardMaterial({ map: t, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
}
function plane(w, h, mat) { return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); }

// ---- posters (kid-safe, simple pictures + a short friendly line) ----
const POSTERS = [
  { title: 'Everything is made of atoms', icon: 'atom', bg: '#2f6f8f' },
  { title: 'The right gear for the job', icon: 'mask', bg: '#b5562f' },
  { title: 'Helpers keep us safe', icon: 'scene', bg: '#3f7a55' },
  { title: 'Look for the warning signs', icon: 'alert', bg: '#c9962a' },
  { title: 'Click, click! Geiger counters listen', icon: 'geiger', bg: '#5b4a8a' },
  { title: 'Wash up after work', icon: 'drop', bg: '#2f7f84' },
  { title: 'Suits keep the bad stuff out', icon: 'hanger', bg: '#8a3f4a' },
  { title: 'Stop, look, and listen', icon: 'siren', bg: '#3c5f9a' },
];
let posterIx = 0;
function posterMesh(w, h) {
  const p = POSTERS[posterIx++ % POSTERS.length], W = 360, H = Math.round(W * h / w), c = T.makeCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = p.bg; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W / 2, H * .38, 10, W / 2, H * .38, W * .7); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, H * .38, W * .3, 0, 6.29); g.stroke();
  g.fillStyle = '#fbf6ec'; g.textAlign = 'center'; g.font = '700 30px Inter, sans-serif';
  const words = p.title.split(' '), lines = []; let cur = '';
  for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (g.measureText(t).width > W * .84) { lines.push(cur); cur = wd; } else cur = t; } lines.push(cur);
  lines.forEach((l, i) => g.fillText(l, W / 2, H * .74 + i * 36));
  g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '600 15px Inter, sans-serif'; g.fillText('CONTAINMENT MUSEUM', W / 2, H - 22);
  const t = tex(c); drawIcon(g, p.icon, W / 2 - W * .22, H * .38 - W * .22, W * .44, '#fbf6ec', () => t.needsUpdate = true);
  const grp = new THREE.Group();
  grp.add(B(w + .06, h + .06, .03, M.blackSatin(), 0, 0, -.015));
  const m = plane(w, h, new THREE.MeshStandardMaterial({ map: t, roughness: .55 })); m.position.z = .002; m.userData.noBatch = true; grp.add(m);
  return grp;
}
function bannerMesh(room, w, h, accent) {
  const R = ROOMS[room.id], W = 256, H = Math.round(W * h / w), c = T.makeCanvas(W, H), g = c.getContext('2d');
  const col = new THREE.Color(accent).lerp(new THREE.Color(0x2a2520), .55);
  g.fillStyle = '#' + col.getHexString(); g.fillRect(0, 0, W, H);
  g.fillStyle = hex(accent); g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.textAlign = 'center'; g.font = '600 20px Inter, sans-serif'; g.fillText((R.short || '').toUpperCase(), W / 2, 64);
  g.font = '500 34px "EB Garamond", serif'; g.fillStyle = '#fbf6ec';
  const words = R.name.split(' '); words.forEach((wd, i) => g.fillText(wd, W / 2, H * .62 + i * 40));
  const t = tex(c); drawIcon(g, R.icon, W / 2 - 60, H * .22, 120, hex(accent), () => t.needsUpdate = true);
  const grp = new THREE.Group();
  const m = plane(w, h, new THREE.MeshStandardMaterial({ map: t, roughness: .9, side: THREE.DoubleSide })); m.userData.noBatch = true; grp.add(m);
  grp.add(B(w + .1, .03, .03, M.darkMetal(), 0, h / 2 + .015, 0));
  return grp;
}
function medallion(room, accent, r = 1.0) {
  const S = 512, c = T.makeCanvas(S, S), g = c.getContext('2d'), R = ROOMS[room.id];
  g.clearRect(0, 0, S, S);
  g.strokeStyle = hex(accent); g.lineWidth = 14; g.globalAlpha = .9; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 12, 0, 6.29); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 40, 0, 6.29); g.stroke();
  g.fillStyle = 'rgba(20,18,16,.55)'; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 44, 0, 6.29); g.fill(); g.globalAlpha = 1;
  g.fillStyle = '#f4ede0'; g.textAlign = 'center'; g.font = '600 40px Inter, sans-serif'; g.fillText((R.short || '').toUpperCase(), S / 2, S * .8);
  const t = tex(c); drawIcon(g, R.icon, S / 2 - 110, S / 2 - 150, 220, hex(accent), () => t.needsUpdate = true);
  const m = plane(r * 2, r * 2, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.userData.noBatch = true; return m;
}

export function decorate(ctx, activeIds) {
  const stat = (window.__decor = window.__decor || {})[ctx.room.id] = { banners: 0, posters: 0, plants: 0, bench: 0, medallion: 0 };
  const r = ctx.room, h = r.h, acc = r.accent || 0xffd9a0, occ = ctx.occupied;
  const doors = DOORS.filter(d => (d.a === r.id || d.b === r.id) && activeIds.has(d.a) && activeIds.has(d.b));
  const cols = () => world.colliders;
  const hitsBox = (b, pad = .12) => { const e = b.clone().expandByScalar(pad); return occ.some(o => o.intersectsBox(e)); };
  const hits2D = (x0, z0, x1, z1) => cols().some(c => c.x1 > x0 && c.x0 < x1 && c.z1 > z0 && c.z0 < z1);
  const nearDoor = (x, z, m = 1.4) => doors.some(d => d.axis === 'z' ? Math.abs(z - d.at) < m && x > d.from - m * .6 && x < d.to + m * .6 : Math.abs(x - d.at) < m && z > d.from - m * .6 && z < d.to + m * .6);
  const wallFace = WALL_T / 2 + .005;
  const sides = [
    { n: 'N', axis: 'z', at: r.z0 + wallFace, from: r.x0, to: r.x1, ry: 0 }, { n: 'S', axis: 'z', at: r.z1 - wallFace, from: r.x0, to: r.x1, ry: Math.PI },
    { n: 'W', axis: 'x', at: r.x0 + wallFace, from: r.z0, to: r.z1, ry: Math.PI / 2 }, { n: 'E', axis: 'x', at: r.x1 - wallFace, from: r.z0, to: r.z1, ry: -Math.PI / 2 },
  ];
  const place = (o, s, u, y, off = 0) => { // u = coordinate along wall
    const inward = s.n === 'N' ? [0, 1] : s.n === 'S' ? [0, -1] : s.n === 'W' ? [1, 0] : [-1, 0];
    if (s.axis === 'z') o.position.set(u, y, s.at + inward[1] * off); else o.position.set(s.at + inward[0] * off, y, u);
    o.rotation.y = s.ry; return o;
  };

  // 1) cove light strip + soft coloured wash at the top of every wall (one shared material per room)
  const cove = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: acc, emissiveIntensity: 1.4 });
  const washM = new THREE.MeshBasicMaterial({ color: acc, map: washTex(), transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: true });
  ctx.shell = true;
  for (const s of sides) {
    const len = s.to - s.from - .2, mid = (s.from + s.to) / 2;
    const strip = B(len, .035, .03, cove, 0, 0, 0); ctx.add(place(strip, s, mid, h - .26, .03));
    const wh = Math.min(1.8, h - DOOR_H - .1 + 1.2);
    const w = plane(len, wh, washM); ctx.add(place(w, s, mid, h - .28 - wh / 2, .012));
  }
  ctx.shell = false;
  world.tickers.push({ room: r.id, every: .05, acc: 0, fn: (t) => { const k = .5 + .5 * Math.sin(t * .7 + r.x0); cove.emissiveIntensity = 1.15 + .35 * k; washM.opacity = .16 + .07 * k; } });

  // 2) hazard-stripe thresholds at doors in the industrial galleries
  if (INDUSTRIAL.has(r.id)) for (const d of doors) {
    const w = d.to - d.from, sm = stripeMat().clone(); sm.map = sm.map.clone(); sm.map.repeat.set(w / .5, 1); sm.map.needsUpdate = true;
    const inward = d.a === r.id ? (d.axis === 'z' ? (d.at === r.z0 ? 1 : -1) : (d.at === r.x0 ? 1 : -1)) : (d.axis === 'z' ? (d.at === r.z1 ? -1 : 1) : (d.at === r.x1 ? -1 : 1));
    const m = plane(w, .16, sm); m.rotation.x = -Math.PI / 2;
    if (d.axis === 'z') m.position.set((d.from + d.to) / 2, .003, d.at + inward * .45); else { m.rotation.z = Math.PI / 2; m.position.set(d.at + inward * .45, .003, (d.from + d.to) / 2); }
    ctx.add(m);
  }

  // 3) floor medallion near the room centre
  {
    const cands = [[ctx.cx, ctx.cz], [ctx.cx, (r.z0 + ctx.cz) / 2], [ctx.cx, (r.z1 + ctx.cz) / 2], [(r.x0 + ctx.cx) / 2, ctx.cz], [(r.x1 + ctx.cx) / 2, ctx.cz]];
    const rad = Math.min(1.0, (Math.min(r.x1 - r.x0, r.z1 - r.z0)) * .1);
    for (const [x, z] of cands) {
      const b = new THREE.Box3(new THREE.Vector3(x - rad, 0, z - rad), new THREE.Vector3(x + rad, .4, z + rad));
      if (hits2D(x - rad - .3, z - rad - .3, x + rad + .3, z + rad + .3) || hitsBox(b, .2) || nearDoor(x, z, 1.2)) continue;
      const m = medallion(r, acc, rad); m.position.set(x, .004, z); ctx.add(m); stat.medallion++; break;
    }
  }

  // 4) hanging banners (tall galleries only), kept above head height and clear of wall graphics
  if (h >= 4.9) {
    let n = 0; const L = Math.min(2.8, h - .35 - 3.0), W = .95;
    for (const s of sides) {
      const len = s.to - s.from;
      for (let u = s.from + 2.2; u < s.to - 2.2 && n < 4; u += 3.6) {
        const yc = h - .35 - L / 2;
        const o = place(new THREE.Object3D(), s, u, yc, .55); o.updateMatrixWorld();
        const b = new THREE.Box3().setFromCenterAndSize(o.position, new THREE.Vector3(s.axis === 'z' ? W : .3, L, s.axis === 'z' ? .3 : W));
        if (hitsBox(b, .25)) continue;
        // keep away from the wall face too (wall graphics behind)
        const bw = b.clone(); if (s.axis === 'z') { bw.min.z = Math.min(bw.min.z, s.at - .05); bw.max.z = Math.max(bw.max.z, s.at + .05); } else { bw.min.x = Math.min(bw.min.x, s.at - .05); bw.max.x = Math.max(bw.max.x, s.at + .05); }
        if (hitsBox(bw, .05)) continue;
        const bn = bannerMesh(r, W, L, acc); place(bn, s, u, yc, .55); ctx.add(bn); stat.banners++;
        for (const sx of [-W / 2 + .05, W / 2 - .05]) { const wire = B(.006, .35, .006, M.darkMetal(), 0, 0, 0); const p = place(new THREE.Object3D(), s, u, 0, .55); wire.position.copy(p.position); wire.position.y = h - .175; wire.rotation.y = s.ry; wire.translateX(sx); ctx.add(wire); }
        n++; u += 3.6;
      }
    }
  }

  // 5) framed posters on free wall stretches (eye level for kids and adults)
  {
    let n = 0; const maxN = r.id === 'lobby' ? 2 : r.id === 'shop' ? 1 : 3, PW = .62, PH = .88, yc = 1.45;
    for (const s of [...sides].sort(() => 0)) {
      for (let u = s.from + 1.0; u < s.to - 1.0 && n < maxN; u += .5) {
        const o = place(new THREE.Object3D(), s, u, yc, .03);
        const half = new THREE.Vector3(s.axis === 'z' ? PW / 2 : .35, PH / 2 + .25, s.axis === 'z' ? .35 : PW / 2);
        const b = new THREE.Box3(o.position.clone().sub(half), o.position.clone().add(half));
        if (s.axis === 'z') { b.min.z = Math.min(b.min.z, s.at - .02); b.max.z = Math.max(b.max.z, s.at + .02); } else { b.min.x = Math.min(b.min.x, s.at - .02); b.max.x = Math.max(b.max.x, s.at + .02); }
        if (hitsBox(b, .15) || nearDoor(o.position.x, o.position.z, 1.6) || hits2D(b.min.x, b.min.z, b.max.x, b.max.z) && false) continue;
        // keep clear of colliders standing in front of the wall
        const fx0 = Math.min(b.min.x, b.max.x), fz0 = Math.min(b.min.z, b.max.z);
        if (cols().some(c => c.x1 > fx0 - .2 && c.x0 < b.max.x + .2 && c.z1 > fz0 - .2 && c.z0 < b.max.z + .2 && !(c.x1 - c.x0 < WALL_T + .01 || c.z1 - c.z0 < WALL_T + .01))) continue;
        const p = posterMesh(PW, PH); place(p, s, u, yc, .035); ctx.add(p); occ.push(b); n++; u += 2.4; stat.posters++;
      }
    }
  }

  // 6) plants in free corners, a bench where there is room
  {
    let n = 0; const ins = .75;
    const spots = [[r.x0 + ins, r.z0 + ins], [r.x1 - ins, r.z0 + ins], [r.x0 + ins, r.z1 - ins], [r.x1 - ins, r.z1 - ins]];
    for (const [x, z] of spots) {
      if (n >= 2 || r.id === 'lobby') break;
      const b = new THREE.Box3(new THREE.Vector3(x - .4, 0, z - .4), new THREE.Vector3(x + .4, 1.6, z + .4));
      if (hits2D(x - .45, z - .45, x + .45, z + .45) || hitsBox(b, .05) || nearDoor(x, z, 1.5)) continue;
      const pm = model(n % 2 ? 'potted_plant_04' : 'potted_plant_02', { scale: n % 2 ? 1.25 : 1.9 }); pm.position.set(x, 0, z); pm.rotation.y = x * 1.7 + z; ctx.add(pm);
      ctx.collider(x - .4, z - .4, x + .4, z + .4); n++; stat.plants++;
    }
    if (r.id !== 'lobby' && r.id !== 'shop') {
      const along = (r.x1 - r.x0) >= (r.z1 - r.z0);
      for (const [x, z] of [[ctx.cx, ctx.cz + (along ? 1.9 : 0)], [ctx.cx + (along ? 0 : 1.9), ctx.cz], [ctx.cx, ctx.cz - 1.9], [ctx.cx - 1.9, ctx.cz]]) {
        const hw = along ? 1.1 : .35, hd = along ? .35 : 1.1;
        if (hits2D(x - hw - .7, z - hd - .7, x + hw + .7, z + hd + .7) || hitsBox(new THREE.Box3(new THREE.Vector3(x - hw, 0, z - hd), new THREE.Vector3(x + hw, 1, z + hd)), .5) || nearDoor(x, z, 1.8)) continue;
        const bn = bench(2.0); bn.position.set(x, 0, z); bn.rotation.y = along ? 0 : Math.PI / 2; ctx.add(bn); ctx.collider(x - hw, z - hd, x + hw, z + hd); ctx.shadow(x, z, .6, .003, along ? 1.8 : .3); stat.bench++;
        break;
      }
    }
  }

  // 7) status lamps beside each door (slow, calm blink)
  {
    const lampM = new THREE.MeshStandardMaterial({ color: 0x0b1a0f, emissive: r.id === 'alerts' ? 0xffa23a : 0x46ff7a, emissiveIntensity: 1.5 });
    for (const d of doors) {
      const inward = d.axis === 'z' ? (Math.abs(d.at - r.z0) < .01 ? 1 : -1) : (Math.abs(d.at - r.x0) < .01 ? 1 : -1);
      const g = new THREE.Group(); g.add(B(.1, .14, .05, M.darkMetal(), 0, 0, 0));
      const l = new THREE.Mesh(new THREE.SphereGeometry(.03, 14, 10), lampM); l.position.z = .03; g.add(l);
      if (d.axis === 'z') { g.position.set(d.to + .32, 2.35, d.at + inward * (WALL_T / 2 + .03)); g.rotation.y = inward > 0 ? 0 : Math.PI; }
      else { g.position.set(d.at + inward * (WALL_T / 2 + .03), 2.35, d.to + .32); g.rotation.y = inward > 0 ? Math.PI / 2 : -Math.PI / 2; }
      ctx.add(g);
    }
    world.tickers.push({ room: r.id, every: .05, acc: 0, fn: (t) => { const k = (t * .5 + r.z0 * .1) % 1; lampM.emissiveIntensity = k < .12 ? 2.6 : .7; } });
  }
}

// Animated lobby screen (soft looping motion graphic: atom + gallery icons)
export function lobbyScreen(ctx, x, y, z, ry, w = 2.2) {
  const hgt = w * 9 / 16, c = T.makeCanvas(640, 360), t = tex(c);
  const g = new THREE.Group(); g.add(B(w + .08, hgt + .08, .06, M.blackSatin(), 0, 0, -.03));
  const m = plane(w, hgt, new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.z = .002; m.userData.noBatch = true; g.add(m);
  g.position.set(x, y, z); g.rotation.y = ry; ctx.add(g);
  const msgs = ['Welcome to Containment', '8 galleries to explore', 'Tap the speaker to listen', 'Use the map to jump anywhere'];
  world.tickers.push({ room: ctx.room.id, every: .066, acc: 0, fn: (tm) => {
    const G = c.getContext('2d'), W = 640, H = 360;
    const gr = G.createLinearGradient(0, 0, W, H); const hue = (tm * 6) % 360; gr.addColorStop(0, `hsl(${hue},45%,22%)`); gr.addColorStop(1, `hsl(${(hue + 60) % 360},45%,12%)`); G.fillStyle = gr; G.fillRect(0, 0, W, H);
    const cx = W * .3, cy = H * .5; G.strokeStyle = 'rgba(255,230,190,.55)'; G.lineWidth = 3;
    for (let i = 0; i < 3; i++) { G.save(); G.translate(cx, cy); G.rotate(i * Math.PI / 3 + tm * .15); G.beginPath(); G.ellipse(0, 0, 110, 36, 0, 0, 6.29); G.stroke(); const a = tm * (1.2 + i * .3); G.fillStyle = '#ffd9a0'; G.beginPath(); G.arc(Math.cos(a) * 110, Math.sin(a) * 36, 8, 0, 6.29); G.fill(); G.restore(); }
    G.fillStyle = '#ffe9c8'; G.beginPath(); G.arc(cx, cy, 16, 0, 6.29); G.fill();
    const i = Math.floor(tm / 4) % msgs.length, f = (tm % 4) / 4, al = Math.min(1, f * 5, (1 - f) * 5);
    G.globalAlpha = al; G.fillStyle = '#fbf6ec'; G.font = '600 34px Inter, sans-serif'; G.textAlign = 'left';
    const words = msgs[i].split(' '); let line = '', yy = H * .44; for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (G.measureText(tt).width > W * .4) { G.fillText(line, W * .55, yy); yy += 42; line = wd; } else line = tt; } G.fillText(line, W * .55, yy);
    G.globalAlpha = 1; t.needsUpdate = true;
  } });
}
