import * as THREE from 'three';
import { lectern, roomTitle, B, RB, M, T, canvasPanel, wallText, plinth, vitrine } from '../common.js';
import { bench } from '../builders.js';
import { mesh } from '../figures.js';
import { EX } from '../data.js';

const C = (r1, r2, h, mat, x, y, z, seg = 24) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z);
const grey = (v, r = .8) => M.paint(v, r);

const MODELS = {
  m_kyshtym() {
    const g = new THREE.Group(); g.add(B(.8, .08, .55, M.concreteRaw(), 0, .04, 0));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      const x = -.27 + i * .18, z = -.1 + j * .2;
      if (i === 2 && j === 0) { const l = C(.06, .06, .02, grey(0x8f8b80), x + .05, .14, z - .03); l.rotation.set(.9, 0, .5); g.add(l); for (let k = 0; k < 10; k++) g.add(B(.03, .02, .025, grey(0x76716a), x + (k % 4 - 1.5) * .03, .09, z + (k / 4 | 0) * .03 - .03)); g.add(C(.055, .055, .01, M.blackSatin(), x, .081, z)); }
      else g.add(C(.06, .06, .02, grey(0x9a968b), x, .09, z));
    }
    return g;
  },
  m_windscale() {
    const g = new THREE.Group(); g.add(B(.8, .02, .55, grey(0x8b8a7e, .9), 0, .01, 0));
    for (const x of [-.18, .18]) {
      g.add(B(.26, .2, .3, grey(0xa7a397), x, .12, .08));
      g.add(C(.035, .045, .78, grey(0xb1ada2), x, .4, -.1, 20));
      g.add(B(.12, .085, .12, grey(0x9d998d), x, .82, -.1)); // filter gallery ("Cockcroft's Folly")
      g.add(B(.09, .03, .09, grey(0x8a867b), x, .875, -.1));
    }
    return g;
  },
  m_sl1() {
    const g = new THREE.Group(); g.add(B(.8, .02, .55, grey(0x9b9586, .9), 0, .01, 0));
    g.add(C(.12, .12, .28, M.paint(0xb9b8b2, .4, .7), -.08, .16, 0, 32));
    g.add(mesh(new THREE.SphereGeometry(.12, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.paint(0xb9b8b2, .4, .7), -.08, .3, 0));
    g.add(B(.28, .12, .2, grey(0xa29f94), .2, .07, .05)); g.add(C(.012, .012, .25, M.steel(), .26, .25, -.05, 8));
    return g;
  },
  m_tmi() {
    const g = new THREE.Group(); g.add(B(.85, .02, .58, grey(0x8b8a7e, .9), 0, .01, 0));
    const tower = () => { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(.095 - .05 * Math.sin(t * Math.PI * .85) + (t > .85 ? (t - .85) * .1 : 0), t * .3)); } const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: 0xb9b4a8, roughness: .85, side: THREE.DoubleSide })); return m; };
    [[-.3, -.14], [-.1, -.14], [.1, -.14], [.3, -.14]].forEach(([x, z]) => { const t = tower(); t.position.set(x, .02, z); g.add(t); });
    for (const x of [-.2, .2]) { g.add(C(.07, .07, .14, grey(0xc9c6bd), x, .09, .14, 28)); g.add(mesh(new THREE.SphereGeometry(.07, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), grey(0xc9c6bd), x, .16, .14)); }
    g.add(B(.16, .08, .1, grey(0x8f9093), 0, .06, .15));
    return g;
  },
  m_fukushima() {
    const g = new THREE.Group(); g.add(B(1.3, .02, .6, grey(0x8f8d83, .9), 0, .01, 0));
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .2), new THREE.MeshPhysicalMaterial({ color: 0x5f7179, roughness: .15, clearcoat: 1 })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, .022, .2); g.add(sea);
    g.add(B(1.3, .04, .02, grey(0xa9a69c), 0, .04, .09));
    [-.42, -.14, .14, .42].forEach((x, i) => {
      const damaged = i !== 1;
      g.add(B(.2, damaged ? .16 : .24, .2, grey(i === 1 ? 0xc7c9c6 : 0xb2b0a8), x, damaged ? .1 : .14, -.08));
      if (damaged) for (let k = 0; k < 4; k++) g.add(B(.012, .08, .012, M.darkMetal(), x - .09 + k * .06, .22, -.08 + (k % 2) * .08));
      g.add(B(.22, .1, .1, grey(0x9c9a92), x, .07, .06));
    });
    return g;
  },
  m_goiania() {
    const g = new THREE.Group(); g.add(B(.8, .02, .55, M.plinthGrey(), 0, .01, 0));
    g.add(C(.12, .13, .24, M.lead(), -.15, .14, 0, 32)); g.add(C(.13, .13, .03, M.lead(), -.15, .27, 0, 32));
    g.add(C(.05, .05, .02, M.darkMetal(), .16, .03, 0, 20)); g.add(C(.006, .006, .08, M.steel(), .16, .08, 0, 8));
    const cap = C(.018, .018, .05, M.steel(), .16, .14, 0, 20); cap.rotation.z = Math.PI / 2; g.add(cap);
    return g;
  },
  m_tokaimura() {
    const g = new THREE.Group(); g.add(B(.8, .02, .55, M.plinthGrey(), 0, .01, 0));
    g.add(C(.13, .13, .4, M.steel(), -.14, .22, -.04, 32)); g.add(C(.14, .14, .02, M.steel(), -.14, .43, -.04, 32));
    g.add(C(.015, .015, .12, M.steel(), -.08, .49, -.04, 10));
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(.075, .058, .13, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xc8cacb, metalness: 1, roughness: .25, side: THREE.DoubleSide })); bucket.position.set(.2, .085, .06); g.add(bucket);
    g.add(C(.058, .058, .004, M.steel(), .2, .022, .06)); g.add(mesh(new THREE.TorusGeometry(.075, .003, 6, 24, Math.PI), M.steel(), .2, .15, .06, 0, Math.PI / 2, 0));
    return g;
  },
};

function inesBadge(level) {
  return canvasPanel(.42, .5, (g, W, H) => {
    g.fillStyle = '#1f2022'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#a69f92'; g.font = `600 ${W * .1}px ${T.SANS}`; T.spaced(g, W * .03); g.textAlign = 'center'; g.fillText('INES', W / 2, H * .2); T.spaced(g, 0);
    g.fillStyle = '#efebe3'; g.font = `400 ${W * .62}px ${T.SERIF}`; g.fillText(String(level), W / 2, H * .8);
  }, { ppm: 500, frame: false });
}

function bay(ctx, id, x, wallZ, facing, level) {
  const inward = facing; // +1: bay on north wall facing south (+z); -1: on south wall facing north
  const ry = inward > 0 ? 0 : Math.PI, wz = wallZ + inward * .01;
  ctx.label(id, x - .55 * inward, 1.6, wz, ry, { w: 1.05, h: .72, theme: 'light', ppm: 800 });
  ctx.marker(id, x + .2 * inward, 1.45, wz, ry);
  const badge = inesBadge(level); badge.position.set(x + .22 * inward, 2.05, wz + inward * .011); badge.rotation.y = ry; ctx.add(badge);
  // model in low vitrine in front of wall
  const v = vitrine(1.05, .75, .95, .6, { baseMat: M.plinthWhite() });
  const m = MODELS[id](); m.position.y = .962; m.scale.setScalar(.95); v.add(m);
  v.position.set(x, 0, wallZ + inward * 1.25); v.rotation.y = ry;
  ctx.exhibit(id, v, {
    lights: [{ pos: [x, ctx.room.h - .4, wallZ + inward * 2.6], target: [x, 1.2, wallZ + inward * .6], angle: .42, intensity: 1.3 }],
    stop: [x, wallZ + inward * 3.6, x, 1.35, wallZ],
  });
  ctx.shadow(x, wallZ + inward * 1.25, .75, .003, 1.4);
}

function howDiagram(g, W, H) {
  g.fillStyle = '#ece8df'; g.fillRect(0, 0, W, H); const u = H / 100;
  g.fillStyle = '#6e675b'; g.font = `600 ${u * 2.6}px ${T.SANS}`; T.spaced(g, u * .5); g.fillText('EXPLANATORY DIAGRAM', u * 5, u * 8); T.spaced(g, 0);
  g.fillStyle = '#1f1e1b'; g.font = `400 ${u * 8}px ${T.SERIF}`; g.fillText('How a Meltdown Happens', u * 5, u * 18);
  const steps = EX.m_how.body.split('\n').filter(l => /^\d\./.test(l)).map(l => l.replace(/^\d\.\s*/, ''));
  const cw = (W - u * 10) / 5;
  steps.forEach((txt, i) => {
    const x = u * 5 + i * cw, vx = x + cw * .18, vy = u * 30, vw = cw * .5, vh = u * 36;
    // reactor vessel
    g.strokeStyle = '#2b2925'; g.lineWidth = u * .5; g.beginPath(); g.roundRect(vx, vy, vw, vh, vw * .35); g.stroke();
    const water = [.85, .45, .22, 0, 0][i]; g.fillStyle = '#9fb3bd';
    if (water) { g.save(); g.beginPath(); g.roundRect(vx, vy, vw, vh, vw * .35); g.clip(); g.fillRect(vx, vy + vh * (1 - water), vw, vh * water); g.restore(); }
    const fuelCol = ['#6d6a62', '#b3593e', '#c96a3c', '#c2552f', '#8a3b26'][i];
    if (i < 3) for (let k = 0; k < 5; k++) { g.fillStyle = fuelCol; g.fillRect(vx + vw * (.18 + k * .15), vy + vh * .35, vw * .06, vh * .45); }
    else { g.fillStyle = fuelCol; g.beginPath(); g.ellipse(vx + vw / 2, vy + vh * .86, vw * .36, vh * .1, 0, 0, 6.28); g.fill(); }
    if (i === 2) { g.fillStyle = '#1f1e1b'; g.font = `600 ${u * 2.6}px ${T.SANS}`; g.fillText('H₂', vx + vw * .62, vy + vh * .2); }
    if (i === 4) { g.strokeStyle = '#6e675b'; g.setLineDash([u, u]); g.beginPath(); g.roundRect(vx - u * 3, vy - u * 4, vw + u * 6, vh + u * 7, u * 3); g.stroke(); g.setLineDash([]); }
    g.fillStyle = '#9b3b2a'; g.font = `400 ${u * 6}px ${T.SERIF}`; g.fillText(String(i + 1), x, vy + u * 4);
    g.fillStyle = '#2f2c27'; g.font = `400 ${u * 2.7}px ${T.SANS}`;
    T.wrapText(g, txt, cw - u * 4).slice(0, 6).forEach((l, k) => g.fillText(l, x, u * 74 + k * u * 3.9));
  });
}

function inesPanel(g, W, H) {
  g.fillStyle = '#1f2022'; g.fillRect(0, 0, W, H); const u = W / 100;
  g.fillStyle = '#a69f92'; g.font = `600 ${u * 2.6}px ${T.SANS}`; T.spaced(g, u * .5); g.fillText('INTERNATIONAL NUCLEAR AND RADIOLOGICAL EVENT SCALE', u * 6, u * 8); T.spaced(g, 0);
  g.fillStyle = '#efebe3'; g.font = `400 ${u * 7.4}px ${T.SERIF}`; g.fillText('Measuring an Accident', u * 6, u * 18);
  const names = ['Anomaly', 'Incident', 'Serious incident', 'Accident with local consequences', 'Accident with wider consequences', 'Serious accident', 'Major accident'];
  const ex = { 7: 'Chernobyl 1986 · Fukushima Daiichi 2011', 6: 'Kyshtym 1957', 5: 'Windscale 1957 · Three Mile Island 1979 · Goiânia 1987', 4: 'SL-1 1961 · Tokaimura 1999' };
  for (let lv = 7; lv >= 1; lv--) {
    const y = u * 26 + (7 - lv) * u * 15.5, bw = u * (20 + lv * 7);
    const shade = 40 + lv * 16; g.fillStyle = lv >= 4 ? `rgb(${shade + 60},${shade},${shade - 10})` : `rgb(${shade + 20},${shade + 20},${shade + 15})`;
    g.fillRect(u * 6, y, bw, u * 12);
    g.fillStyle = '#efebe3'; g.font = `400 ${u * 8}px ${T.SERIF}`; g.fillText(String(lv), u * 8, y + u * 9.4);
    g.font = `500 ${u * 2.8}px ${T.SANS}`; g.fillText(names[lv - 1], u * 15, y + u * 5.2);
    if (ex[lv]) { g.fillStyle = '#d3cdc2'; g.font = `400 ${u * 2.5}px ${T.SANS}`; g.fillText(ex[lv], u * 15, y + u * 9.6); }
  }
  g.fillStyle = '#8a8478'; g.font = `400 ${u * 2.4}px ${T.SANS}`; g.fillText('Levels 1–3: incidents · Levels 4–7: accidents', u * 6, H - u * 4);
}

export default function build(ctx) {
  const h = ctx.room.h, N = -41.85, S = -18.15;
  roomTitle(ctx, 28.84, 2.9, -23.2, -Math.PI / 2, 'Hall of Accidents', 'Gallery 2', { width: 4.6, size: .44, dark: true });
  bay(ctx, 'm_kyshtym', 12.0, N, 1, 6);
  bay(ctx, 'm_windscale', 15.6, N, 1, 5);
  bay(ctx, 'm_sl1', 22.4, N, 1, 4);
  bay(ctx, 'm_tmi', 26.0, N, 1, 5);
  bay(ctx, 'm_fukushima', 12.6, S, -1, 7);
  bay(ctx, 'm_goiania', 23.2, S, -1, 5);
  bay(ctx, 'm_tokaimura', 26.5, S, -1, 4);
  // INES panel (north wall centre)
  const ip = canvasPanel(2.3, 2.6, inesPanel, { ppm: 420 }); ip.position.set(19, 1.95, N + .01); ctx.add(ip);
  ctx.exhibitBox('m_ines', new THREE.Box3(new THREE.Vector3(17.8, .6, N - .05), new THREE.Vector3(20.2, 3.3, N + .1)));
  ctx.marker('m_ines', 19, .45, N + .01, 0);
  ctx.stop('m_ines', 19, -37.6, 19, 1.9, N);
  ctx.light({ pos: [19, h - .4, -39.4], target: [19, 1.9, N], angle: .5, intensity: 1.4 });
  // meltdown diagram (south wall)
  const dg = canvasPanel(5.2, 2.3, howDiagram, { ppm: 360 }); dg.position.set(18.6, 1.85, S - .01); dg.rotation.y = Math.PI; ctx.add(dg);
  ctx.exhibitBox('m_how', new THREE.Box3(new THREE.Vector3(16, .7, S - .1), new THREE.Vector3(21.2, 3, S + .05)));
  ctx.marker('m_how', 21.55, 1.0, S - .01, Math.PI);
  ctx.stop('m_how', 18.6, -22.4, 18.6, 1.8, S);
  for (const x of [17.3, 19.9]) ctx.light({ pos: [x, h - .4, -20.4], target: [x, 1.8, S], angle: .5, intensity: 1.1 });
  // benches
  for (const x of [16, 22]) { const b = bench(2.2); b.position.set(x, 0, -30); ctx.add(b); ctx.collider(x - 1.1, -30.3, x + 1.1, -29.7); }
  const ns = wallText([{ text: '3   Responders at Work  →', size: .12, font: 'sans', weight: 500, spacing: .12 }], { width: 3.2, height: .16, color: '#d6d0c4', align: 'center' });
  ns.position.set(28.84, 3.68, -30); ns.rotation.y = -Math.PI / 2; ctx.add(ns);
}
