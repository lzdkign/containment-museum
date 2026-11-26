// Gallery 7 · Gas Mask Station: lit turntable kiosk (arrows step through 16 masks) + wall grid to jump to any mask.
import * as THREE from 'three';
import { lectern, roomTitle, B, RB, M, T, bust, canvasPanel, wallText } from '../common.js';
import { world } from '../world.js';
import { MASKS } from '../data.js';
import { babyHelmet } from './suits.js';
import { ICON } from '../icons.js';

const matOf = (s) => {
  if (!s || typeof s !== 'string') return s;
  const [k, hx] = s.split(':'), hex = hx ? parseInt(hx, 16) : undefined;
  return k === 'rubber' ? M.rubber(hex, .55) : k === 'leather' ? M.leather(hex) : k === 'paint' ? M.paint(hex, .55, .2) : k === 'coated' ? M.coated(hex)
    : k === 'brass' ? M.brass() : k === 'steel' ? M.steel() : k === 'dark' ? M.darkMetal() : M.darkMetal();
};
function maskObject(m) {
  if (m.special === 'baby') { const b = babyHelmet(); b.scale.setScalar(.85); b.position.y = .02; return b; }
  if (m.special === 'gp5') return bust(['gp5'], { gp5Scale: 1.12, gp5Dy: -.012, gp5Dz: .004 });
  if (m.special === 'papr') {
    const g = bust(['paprHood']);
    const pack = new THREE.Group(); pack.add(RB(.2, .12, .09, .02, M.paint(0x2e3134, .5), 0, .06, 0));
    const f = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .05, 20), M.darkMetal()); f.rotation.z = Math.PI / 2; f.position.set(.12, .06, 0); pack.add(f);
    pack.position.set(.2, 0, -.06); g.add(pack); return g;
  }
  const o = {}; for (const [k, v] of Object.entries(m.opts || {})) o[k] = /Mat$|^rim$/.test(k) ? matOf(v) : v;
  return bust(m.gear, o);
}
const allNoBatch = (o) => { o.traverse(c => { if (c.isMesh) c.userData.noBatch = true; }); return o; };

export const MaskStation = { index: 0, count: MASKS.length, onChange: null, set(i, why) { this.index = (i + this.count) % this.count; this._apply?.(); this.onChange?.(MASKS[this.index], why); }, next() { this.set(this.index + 1, 'next'); }, prev() { this.set(this.index - 1, 'prev'); }, current() { return MASKS[this.index]; } };

function iconTile(svg, size, fg, bg) {
  const c = T.makeCanvas(size, size), g = c.getContext('2d'); g.fillStyle = bg; g.beginPath(); g.arc(size / 2, size / 2, size / 2 - 2, 0, 6.29); g.fill();
  const img = new Image(); img.onload = () => { g.drawImage(img, size * .2, size * .2, size * .6, size * .6); c.__tex && (c.__tex.needsUpdate = true); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent((svg.includes('xmlns') ? svg : svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')).replace(/currentColor/g, fg).replace('<svg ', `<svg width="${size}" height="${size}" `)); return c;
}

export default function build(ctx) {
  const h = ctx.room.h, X0 = ctx.room.x0, X1 = ctx.room.x1, zc = -30;
  roomTitle(ctx, X1 - .16, 3.7, zc, -Math.PI / 2, 'Gas Mask Station', 'Gallery 7', { width: 4.2, size: .34, dark: true });

  // ---- Turntable kiosk (east half, visitor faces +x) ----
  const kx = -12.9, kz = zc, ped = new THREE.Group();
  ped.add(new THREE.Mesh(new THREE.CylinderGeometry(.5, .54, .92, 48), M.plinthCharcoal())); ped.children[0].position.y = .46;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.5, .012, 8, 64), M.emissive(0xffe2b0, 1.4)); ring.rotation.x = Math.PI / 2; ring.position.y = .925; ped.add(ring);
  ped.position.set(kx, 0, kz); ctx.add(ped);
  const tt = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .03, 48), M.plinthGrey()); tt.position.set(kx, .935, kz); ctx.add(tt);
  ctx.collider(kx - .58, kz - .58, kx + .58, kz + .58);
  ctx.light({ pos: [kx - 1.2, h - .4, kz], target: [kx, 1.2, kz], angle: .3, intensity: 2.2 });
  ctx.light({ pos: [kx + .9, h - .4, kz + 1.4], target: [kx, 1.2, kz], angle: .3, intensity: .6, fixture: true });
  ctx.light({ pos: [X1 - 2.2, h - .4, zc - 2.2], target: [X1, 2.2, zc - 1.6], angle: .6, intensity: .9 });
  ctx.light({ pos: [X1 - 2.2, h - .4, zc + 2.2], target: [X1, 2.2, zc + 1.6], angle: .6, intensity: .9 });
  // dynamic mask holder
  const spin = new THREE.Group(); spin.position.set(kx, .95, kz); spin.scale.setScalar(1.45); ctx.root.add(spin);
  const objs = MASKS.map(m => { const o = maskObject(m); o.visible = false; spin.add(o); return o; });
  // name screen on the pedestal front (big, plus era)
  const nc = T.makeCanvas(768, 200), ntex = new THREE.CanvasTexture(nc); ntex.colorSpace = THREE.SRGBColorSpace;
  const nscr = new THREE.Mesh(new THREE.PlaneGeometry(.62, .16), new THREE.MeshBasicMaterial({ map: ntex, toneMapped: false }));
  nscr.position.set(kx - .545, .62, kz); nscr.rotation.y = -Math.PI / 2; nscr.rotation.order = 'YXZ'; ctx.root.add(nscr);
  // big arrow pads either side of the name screen
  const pads = [];
  for (const [dir, s] of [['prev', -1], ['next', 1]]) {
    const ic = iconTile(ICON[dir], 256, '#1d1d1b', '#efe7d6'), tex = new THREE.CanvasTexture(ic); ic.__tex = tex; tex.colorSpace = THREE.SRGBColorSpace;
    const pad = new THREE.Mesh(new THREE.CircleGeometry(.1, 40), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true }));
    pad.position.set(kx - .56, .62, kz + s * .46); pad.rotation.y = -Math.PI / 2 - s * .35; ctx.root.add(pad);
    pad.updateMatrixWorld(true);
    world.buttons.push({ room: ctx.room.id, box: new THREE.Box3().setFromObject(pad).expandByScalar(.07), kind: 'maskArrow', id: dir, action: () => MaskStation[dir]() });
    pads.push(pad);
  }
  const drawName = () => {
    const m = MASKS[MaskStation.index], g = nc.getContext('2d'), W = nc.width, H = nc.height;
    g.fillStyle = '#16171a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f2ece0'; g.font = '600 58px Inter, sans-serif'; g.textAlign = 'center';
    let fs = 58; while (g.measureText(m.name).width > W * .92 && fs > 30) { fs -= 2; g.font = `600 ${fs}px Inter, sans-serif`; }
    g.fillText(m.name, W / 2, 92); g.fillStyle = '#c9a86a'; g.font = '500 40px Inter, sans-serif'; g.fillText(m.era, W / 2, 152);
    g.fillStyle = '#6b6a66'; g.font = '500 28px Inter, sans-serif'; g.fillText(`${MaskStation.index + 1} / ${MASKS.length}`, W / 2, 188); ntex.needsUpdate = true;
  };
  let t0 = 0;
  MaskStation._apply = () => { objs.forEach((o, i) => o.visible = i === MaskStation.index); drawName(); t0 = performance.now() / 1000; };
  MaskStation._apply();
  world.tickers.push({ room: ctx.room.id, every: 0, acc: 0, fn: (t) => { const k = t - t0; spin.rotation.y = -Math.PI / 2 + Math.sin(k * .45) * .85; } });
  const kbox = new THREE.Box3(new THREE.Vector3(kx - .45, .95, kz - .4), new THREE.Vector3(kx + .45, 1.75, kz + .4));
  ctx.exhibitBox('mk_station', kbox);
  ctx.stop('mk_station', kx - 2.3, kz, kx, 1.25, kz);
  ctx.marker('mk_station', kx - .545, .4, kz, -Math.PI / 2);

  // ---- Wall grid of all masks (west wall, shadow-box niches) ----
  const cols = 4, rows = 4, cw = .66, rh = .6, D = .32, gx = X0 + .12;
  const backing = B(.04, rows * rh + .12, cols * cw + .12, M.paint(0x24262a, .6), gx + .02, .7 + rows * rh / 2, zc); ctx.add(backing);
  MASKS.forEach((m, i) => {
    const c = i % cols, r = rows - 1 - Math.floor(i / cols), z = zc + (c - (cols - 1) / 2) * cw, y0 = .76 + r * rh;
    const cell = new THREE.Group(); cell.position.set(gx, y0, z);
    const sh = M.paint(0x2c2e33, .7);
    cell.add(B(D, .025, cw - .03, sh, D / 2, 0, 0)); cell.add(B(D, .025, cw - .03, sh, D / 2, rh - .05, 0));
    cell.add(B(D, rh - .05, .025, sh, D / 2, (rh - .05) / 2, -(cw - .03) / 2)); cell.add(B(D, rh - .05, .025, sh, D / 2, (rh - .05) / 2, (cw - .03) / 2));
    cell.add(B(.01, rh - .07, cw - .06, M.paint(0x3a3c41, .8), .05, (rh - .05) / 2, 0));
    const lit = new THREE.Mesh(new THREE.PlaneGeometry(cw - .1, .012), M.emissive(0xfff0d0, 1.2)); lit.rotation.set(Math.PI / 2, 0, Math.PI / 2); lit.position.set(D - .03, rh - .066, 0); cell.add(lit);
    const o = maskObject(m); o.scale.multiplyScalar(m.special === 'baby' ? .42 : .62); o.position.set(D * .5, .016, 0); o.rotation.y = Math.PI / 2 - .25; cell.add(o);
    const num = wallText([{ text: String(i + 1), size: .05, font: 'sans', weight: 600 }], { width: .08, height: .06, color: '#c9c2b4', align: 'center' });
    num.position.set(D + .005, .04, (cw - .03) / 2 - .06); num.rotation.y = Math.PI / 2; cell.add(num);
    ctx.add(cell); cell.updateMatrixWorld(true);
    const box = new THREE.Box3(new THREE.Vector3(gx, y0, z - cw / 2 + .02), new THREE.Vector3(gx + D + .04, y0 + rh - .04, z + cw / 2 - .02));
    world.buttons.push({ room: ctx.room.id, box, kind: 'maskPick', id: m.id, action: () => MaskStation.set(i, 'wall') });
  });
  ctx.collider(X0, zc - 1.4, X0 + D + .1, zc + 1.4);
  ctx.light({ pos: [X0 + 2.2, h - .4, zc - .9], target: [X0, 1.9, zc - .7], angle: .55, intensity: .9 });
  ctx.light({ pos: [X0 + 2.2, h - .4, zc + .9], target: [X0, 1.9, zc + .7], angle: .55, intensity: .9 });
  ctx.light({ pos: [-16, h - .4, zc + 2.5], target: [-16, 0, zc + 1], angle: .8, intensity: .8 });
  ctx.light({ pos: [-16, h - .4, zc - 2.5], target: [-16, 0, zc - 1], angle: .8, intensity: .8 });
  ctx.exhibitBox('mk_wall', new THREE.Box3(new THREE.Vector3(X0, 3.2, zc - 1.4), new THREE.Vector3(X0 + .3, 3.4, zc + 1.4)));
  ctx.stop('mk_wall', X0 + 2.9, zc, X0, 1.75, zc);
  lectern(ctx, 'mk_wall', X0 + 1.1, zc + 2.1, Math.PI / 2 + .3, { number: 2 });
  lectern(ctx, 'mk_station', kx - .2, kz - 1.35, -Math.PI / 2 - .5, { number: 1 });
  const ns = wallText([{ text: 'Gallery 8 · Vintage Suits', size: .12, font: 'sans', weight: 500, spacing: .12 }], { width: 3, height: .16, color: '#d8d2c6', align: 'center' });
  ns.position.set(-16, 3.72, -33.8); ctx.add(ns);
}
