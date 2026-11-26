// Gallery 6 · Alerts & Warnings: interactive symbol wall + emergency monitoring station (synthesised sirens).
import * as THREE from 'three';
import { lectern, roomTitle, B, RB, M, T, canvasPanel, wallText, plinth, prop } from '../common.js';
import { world } from '../world.js';
import { SYMBOLS, SIRENS } from '../data.js';
import { drawSymbol } from '../symbols.js';
import { ICON } from '../icons.js';
import { Sirens } from '../sirens.js';

function iconCanvas(svg, size, color) { // rasterise an inline SVG icon into a canvas (async-safe: draws when loaded)
  const c = T.makeCanvas(size, size), g = c.getContext('2d'), img = new Image();
  img.onload = () => { g.drawImage(img, size * .12, size * .12, size * .76, size * .76); if (c.__tex) c.__tex.needsUpdate = true; };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent((svg.includes('xmlns') ? svg : svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')).replace(/currentColor/g, color).replace('<svg ', `<svg width="${size}" height="${size}" `));
  return c;
}

export default function build(ctx) {
  const h = ctx.room.h, X0 = ctx.room.x0, X1 = ctx.room.x1, zc = -22;
  roomTitle(ctx, X1 - .16, 3.2, zc + 2.6, -Math.PI / 2, 'Alerts & Warnings', 'Gallery 6', { width: 3.2, size: .3, dark: false });

  // ---- Symbol wall (west wall) ----
  const S = .68, gap = .26, cols = 5, x = X0 + .13;
  SYMBOLS.forEach((s, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const z = zc + (col - (cols - 1) / 2) * (S + gap), y = 3.05 - row * (S + gap + .02);
    const p = canvasPanel(S, S, (g, W) => drawSymbol(s.kind, g, W), { ppm: 640, frame: false, rough: .45 });
    const frame = new THREE.Group(); frame.add(B(S + .06, S + .06, .03, M.blackSatin(), 0, 0, -.016)); p.position.z = .002; frame.add(p);
    frame.position.set(x + .03, y, z); frame.rotation.y = Math.PI / 2; ctx.add(frame);
    frame.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(frame).expandByScalar(.04);
    world.exhibits.push({ id: s.id, room: ctx.room.id, box, center: box.getCenter(new THREE.Vector3()) });
  });
  ctx.light({ pos: [X0 + 2.4, h - .4, zc - 1.6], target: [X0 + .1, 2.1, zc - 1.2], angle: .55, intensity: 1.0 });
  ctx.light({ pos: [X0 + 2.4, h - .4, zc + 1.6], target: [X0 + .1, 2.1, zc + 1.2], angle: .55, intensity: 1.0 });
  ctx.exhibitBox('al_symbols', new THREE.Box3(new THREE.Vector3(X0, 3.6, zc - 2.4), new THREE.Vector3(X0 + .2, 3.75, zc + 2.4)));
  ctx.stop('al_symbols', X0 + 3.6, zc, X0, 2.1, zc);
  lectern(ctx, 'al_symbols', X0 + 1.5, zc + 2.95, Math.PI / 2 + .35, { number: 1 });

  // ---- Emergency Monitoring Station (east wall, facing west) ----
  const st = new THREE.Group(), dx = X1 - .75;
  const desk = M.paint(0x2e3134, .5, .2), top = M.paint(0x1d1f21, .35, .1), steel = M.steel();
  st.add(B(.8, .74, 3.4, desk, 0, .37, 0));
  st.add(B(.86, .04, 3.5, top, 0, .76, 0));
  // sloped button console
  const con = new THREE.Group(); con.position.set(-.18, .78, 0); con.rotation.z = .32;
  con.add(B(.36, .07, 3.2, M.paint(0x3a3e42, .45, .3), 0, .035, 0)); st.add(con);
  // monitors on arms
  const screens = [];
  for (const [zz, w] of [[-1.05, .62], [0, .82], [1.05, .62]]) {
    const hgt = w * .58, mon = new THREE.Group(); mon.position.set(.18, 1.32 + (w > .7 ? .06 : 0), zz); mon.rotation.y = -Math.PI / 2 + (zz ? -Math.sign(zz) * .22 : 0);
    mon.add(RB(w + .04, hgt + .04, .045, .01, M.paint(0x141516, .4, .2), 0, 0, -.025));
    const c = T.makeCanvas(512, Math.round(512 * hgt / w)), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.userData.noBatch = true; scr.position.z = .0; mon.add(scr);
    mon.add(B(.05, .3, .05, steel, 0, -hgt / 2 - .14, -.06));
    st.add(mon); screens.push({ c, tex, w, hgt });
  }
  st.add(B(.3, .02, .2, steel, .12, .79, 0)); // monitor base plate
  // keyboard, phone, binder (CC0 props where available)
  st.add(B(.16, .02, .45, M.paint(0x202224, .5), -.26, .785, -.55));
  st.add(prop('vintage_radio_transceiver', .14, .78, 1.45, -Math.PI / 2, .55));
  st.position.set(dx, 0, zc);
  ctx.collider(dx - .45, zc - 1.75, X1, zc + 1.75);
  ctx.exhibitBox('al_station', new THREE.Box3(new THREE.Vector3(dx + .05, 1.0, zc - 1.5), new THREE.Vector3(dx + .3, 1.8, zc + 1.5)));
  ctx.stop('al_station', dx - 1.9, zc, dx, 1.05, zc);
  ctx.light({ pos: [dx - 1.6, h - .4, zc], target: [dx, .9, zc], angle: .6, intensity: 1.1 });
  lectern(ctx, 'al_station', dx - .3, zc - 2.3, -Math.PI / 2 - .3, { number: 2 });

  // big illuminated push buttons, one per signal, each with an icon tile
  const n = SIRENS.length, span = 2.9, btns = [];
  SIRENS.forEach((s, i) => {
    const zz = -span / 2 + (i + .5) * span / n;
    const holder = new THREE.Group(); holder.position.set(-.18, .78, zz); holder.rotation.z = .32;
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(.062, .066, .02, 32), steel); bezel.position.y = .075; holder.add(bezel);
    const mat = new THREE.MeshStandardMaterial({ color: 0x8a2c22, emissive: 0xff5a3c, emissiveIntensity: .05, roughness: .3 });
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.05, .052, .035, 32), mat); cap.position.y = .095; cap.userData.noBatch = true; holder.add(cap);
    const ic = iconCanvas(ICON[s.icon], 128, '#efe9dc'), itex = new THREE.CanvasTexture(ic); ic.__tex = itex; itex.colorSpace = THREE.SRGBColorSpace;
    const tile = new THREE.Mesh(new THREE.PlaneGeometry(.15, .15), new THREE.MeshBasicMaterial({ map: itex, transparent: true, toneMapped: false }));
    tile.rotation.set(-Math.PI / 2, 0, Math.PI / 2); tile.position.set(-.125, .074, 0); tile.userData.noBatch = true; holder.add(tile);
    st.add(holder); holder.updateMatrixWorld(true);
    btns.push({ s, mat, cap });
  });
  // register buttons (world space) after placing the station
  ctx.add(st); st.updateMatrixWorld(true);
  btns.forEach(b => {
    const box = new THREE.Box3().setFromObject(b.cap).expandByScalar(.06);
    world.buttons.push({ room: ctx.room.id, box, kind: 'siren', id: b.s.id, action: () => Sirens.toggle(b.s.id) });
  });
  // live monitors
  const draw = (t) => {
    const on = Sirens.id && !Sirens.el.paused ? SIRENS.find(s => s.id === Sirens.id) : null;
    btns.forEach(b => { const a = on && b.s.id === on.id; b.mat.emissiveIntensity = a ? 1.6 + .6 * Math.sin(t * 6) : .05; b.mat.color.setHex(a ? 0xd8452f : 0x8a2c22); });
    // centre: active signal + oscilloscope
    { const { c, tex } = screens[1], g = c.getContext('2d'), W = c.width, H = c.height;
      g.fillStyle = '#071410'; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(90,200,150,.12)'; g.lineWidth = 1; for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      if (on) {
        const wv = Sirens.wave(160); let pk = .001; for (const v of wv) pk = Math.max(pk, Math.abs(v));
        g.strokeStyle = '#7dffb8'; g.lineWidth = 3; g.beginPath(); wv.forEach((v, k) => g.lineTo(k / (wv.length - 1) * W, H * .58 - v / pk * H * .2)); g.stroke();
        g.fillStyle = '#7dffb8'; g.font = `600 ${H * .1}px Inter, sans-serif`; g.fillText(on.name, W * .05, H * .16);
        const lv = Math.min(1, Sirens.level() * 2.4); g.fillStyle = 'rgba(125,255,184,.25)'; g.fillRect(W * .05, H * .86, W * .9, H * .05); g.fillStyle = '#7dffb8'; g.fillRect(W * .05, H * .86, W * .9 * lv, H * .05);
        g.beginPath(); g.arc(W * .92, H * .12, H * .04, 0, 6.28); g.fillStyle = Math.sin(t * 8) > 0 ? '#ff6a4a' : '#5a1d14'; g.fill();
      } else { g.fillStyle = '#4d8f72'; g.font = `500 ${H * .085}px Inter, sans-serif`; g.fillText('MONITORING · ALL QUIET', W * .05, H * .16); g.strokeStyle = '#3e7a60'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, H * .58); g.lineTo(W, H * .58); g.stroke(); }
      tex.needsUpdate = true; }
    // left: regional map with sensor dots; right: radar sweep
    { const { c, tex } = screens[0], g = c.getContext('2d'), W = c.width, H = c.height;
      g.fillStyle = '#0b1218'; g.fillRect(0, 0, W, H); g.strokeStyle = '#2b4a5e'; g.lineWidth = 2; g.beginPath(); g.moveTo(W * .1, H * .8); g.bezierCurveTo(W * .3, H * .2, W * .6, H * .9, W * .9, H * .3); g.stroke();
      for (let k = 0; k < 9; k++) { const x = W * (.12 + (k * .37 % 1) * .76), y = H * (.2 + (k * .53 % 1) * .6); g.fillStyle = on && k % 3 === 0 && Math.sin(t * 5 + k) > 0 ? '#ff7a5a' : '#6fc3e6'; g.beginPath(); g.arc(x, y, 7, 0, 6.28); g.fill(); }
      g.fillStyle = '#6fc3e6'; g.font = `500 ${H * .1}px Inter, sans-serif`; g.fillText('SENSOR NETWORK', W * .05, H * .14); tex.needsUpdate = true; }
    { const { c, tex } = screens[2], g = c.getContext('2d'), W = c.width, H = c.height, cx = W / 2, cy = H * .55, R = H * .4;
      g.fillStyle = 'rgba(6,16,10,.35)'; g.fillRect(0, 0, W, H); g.strokeStyle = '#2f6b4c'; g.lineWidth = 2; for (const r of [R, R * .66, R * .33]) { g.beginPath(); g.arc(cx, cy, r, 0, 6.28); g.stroke(); }
      const a = t * 1.6; g.strokeStyle = '#7dffb8'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke();
      g.fillStyle = '#7dffb8'; g.font = `500 ${H * .1}px Inter, sans-serif`; g.fillText('WEATHER RADAR', W * .05, H * .14); tex.needsUpdate = true; }
  };
  world.tickers.push({ room: ctx.room.id, every: .1, fn: draw, acc: 0 });
  draw(0);

  const ns = wallText([{ text: 'Gallery 7 · Gas Mask Station', size: .12, font: 'sans', weight: 500, spacing: .12 }], { width: 3, height: .16, color: '#4a463f', align: 'center' });
  ns.position.set(-16, 3.72, -25.8); ctx.add(ns);
}
