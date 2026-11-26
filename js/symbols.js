// Canvas drawings of hazard symbols for the Alerts & Warnings wall (drawn from public standards, no copied artwork).
const TAU = Math.PI * 2;
function trefoil(g, cx, cy, R, col = '#111') { // ISO 361 proportions: centre r, blades 1.5r–5r, 60° each
  const r = R / 5; g.fillStyle = col;
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  for (let k = 0; k < 3; k++) { const mid = Math.PI / 2 + k * TAU / 3, a0 = mid - Math.PI / 6, a1 = mid + Math.PI / 6; g.beginPath(); g.arc(cx, cy, R, a0, a1); g.arc(cx, cy, r * 1.5, a1, a0, true); g.closePath(); g.fill(); }
}
function skull(g, cx, cy, s, col = '#111', bg = '#fff') {
  g.fillStyle = col;
  // crossbones
  for (const a of [-.6, .6]) { g.save(); g.translate(cx, cy + s * .62); g.rotate(a); g.fillRect(-s * .95, -s * .08, s * 1.9, s * .16); for (const x of [-1, 1]) for (const y of [-1, 1]) { g.beginPath(); g.arc(x * s * .95, y * s * .1, s * .12, 0, TAU); g.fill(); } g.restore(); }
  g.beginPath(); g.ellipse(cx, cy - s * .05, s * .55, s * .5, 0, 0, TAU); g.fill();
  g.fillRect(cx - s * .32, cy + s * .2, s * .64, s * .32);
  g.fillStyle = bg;
  for (const x of [-1, 1]) { g.beginPath(); g.ellipse(cx + x * s * .22, cy - s * .02, s * .14, s * .16, 0, 0, TAU); g.fill(); }
  g.beginPath(); g.moveTo(cx, cy + s * .14); g.lineTo(cx - s * .07, cy + s * .27); g.lineTo(cx + s * .07, cy + s * .27); g.fill();
  for (let i = -1; i <= 1; i++) g.fillRect(cx + i * s * .14 - s * .025, cy + s * .36, s * .05, s * .16);
}
function flame(g, cx, by, s, col = '#111') {
  g.fillStyle = col; g.beginPath(); g.moveTo(cx - s * .45, by);
  g.bezierCurveTo(cx - s * .75, by - s * .5, cx - s * .2, by - s * .7, cx - s * .25, by - s * 1.2);
  g.bezierCurveTo(cx + s * .15, by - s * .9, cx + s * .05, by - s * .6, cx + s * .2, by - s * .55);
  g.bezierCurveTo(cx + s * .25, by - s * .8, cx + s * .45, by - s * .85, cx + s * .4, by - s * 1.0);
  g.bezierCurveTo(cx + s * .8, by - s * .6, cx + s * .7, by - s * .2, cx + s * .45, by); g.closePath(); g.fill();
  g.fillRect(cx - s * .65, by + s * .06, s * 1.3, s * .1);
}
function ghsFrame(g, W, H, draw) {
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  const c = W / 2, r = W * .46;
  g.save(); g.beginPath(); g.moveTo(c, c - r); g.lineTo(c + r, c); g.lineTo(c, c + r); g.lineTo(c - r, c); g.closePath();
  g.fillStyle = '#fff'; g.fill(); g.lineWidth = W * .055; g.strokeStyle = '#d7161e'; g.lineJoin = 'miter'; g.stroke(); g.restore();
  draw(c, W * .5);
}
const DRAW = {
  trefoil(g, W) { g.fillStyle = '#f7d117'; g.fillRect(0, 0, W, W); trefoil(g, W / 2, W / 2, W * .4); },
  iso(g, W) {
    g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, W, W);
    const c = W / 2, top = W * .1, bot = W * .88, hw = (bot - top) / Math.sqrt(3);
    g.beginPath(); g.moveTo(c, top); g.lineTo(c + hw, bot); g.lineTo(c - hw, bot); g.closePath();
    g.fillStyle = '#d4202a'; g.fill(); g.lineWidth = W * .035; g.strokeStyle = '#111'; g.lineJoin = 'round'; g.stroke();
    const outlined = (fn) => { g.save(); g.shadowColor = '#fff'; g.shadowBlur = 0; fn('#fff', 1.18); fn('#111', 1); g.restore(); };
    trefoil(g, c, W * .37, W * .1, '#111');
    g.strokeStyle = '#111'; g.lineWidth = W * .018; for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + (i - 2) * .38; g.beginPath(); g.moveTo(c + Math.cos(a) * W * .14, W * .37 + Math.sin(a) * W * .14); g.lineTo(c + Math.cos(a) * W * .25, W * .37 + Math.sin(a) * W * .25); g.stroke(); }
    skull(g, W * .36, W * .68, W * .085, '#111', '#d4202a');
    // running figure + arrow
    g.strokeStyle = '#111'; g.lineCap = 'round'; g.lineWidth = W * .022; const fx = W * .63, fy = W * .66;
    g.beginPath(); g.arc(fx + W * .03, fy - W * .08, W * .022, 0, TAU); g.fillStyle = '#111'; g.fill();
    g.beginPath(); g.moveTo(fx + W * .02, fy - W * .05); g.lineTo(fx - W * .01, fy + W * .03); g.lineTo(fx - W * .05, fy + W * .09); g.moveTo(fx - W * .01, fy + W * .03); g.lineTo(fx + W * .04, fy + W * .07); g.lineTo(fx + W * .05, fy + W * .11);
    g.moveTo(fx + W * .015, fy - W * .03); g.lineTo(fx - W * .04, fy - W * .01); g.moveTo(fx + W * .015, fy - W * .03); g.lineTo(fx + W * .06, fy - W * .005); g.stroke();
    g.beginPath(); g.moveTo(fx + W * .07, fy + W * .14); g.lineTo(fx + W * .16, fy + W * .14); g.stroke(); g.beginPath(); g.moveTo(fx + W * .17, fy + W * .14); g.lineTo(fx + W * .13, fy + W * .11); g.lineTo(fx + W * .13, fy + W * .17); g.fill();
  },
  bio(g, W) {
    g.fillStyle = '#f39c1f'; g.fillRect(0, 0, W, W);
    const c = W / 2, cy = W * .54, u = W / 58, cut = document.createElement('canvas'); cut.width = cut.height = W; const k = cut.getContext('2d');
    const P = (d, i, off = -Math.PI / 2) => [c + Math.cos(off + i * TAU / 3) * d * u, cy + Math.sin(off + i * TAU / 3) * d * u];
    k.fillStyle = '#111';
    for (let i = 0; i < 3; i++) { const [x, y] = P(11, i); k.beginPath(); k.arc(x, y, 15 * u, 0, TAU); k.fill(); }
    k.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 3; i++) { const [x, y] = P(15, i); k.beginPath(); k.arc(x, y, 10.5 * u, 0, TAU); k.fill(); }
    k.globalCompositeOperation = 'source-over'; k.strokeStyle = '#111'; k.lineWidth = 3 * u; k.beginPath(); k.arc(c, cy, 12.5 * u, 0, TAU); k.stroke();
    k.globalCompositeOperation = 'destination-out';
    k.beginPath(); k.arc(c, cy, 3 * u, 0, TAU); k.fill();
    for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * TAU / 3; k.save(); k.translate(c, cy); k.rotate(a - Math.PI / 2); k.fillRect(-.5 * u, 0, 1 * u, 7 * u); k.restore(); }
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + Math.PI / 3 + i * TAU / 3; k.save(); k.translate(c, cy); k.rotate(a - Math.PI / 2); k.fillRect(-.8 * u, 10.5 * u, 1.6 * u, 4.5 * u); k.restore(); }
    k.globalCompositeOperation = 'source-over'; g.drawImage(cut, 0, 0);
  },
  ghs06(g, W) { ghsFrame(g, W, W, (c, s) => skull(g, c, c - s * .1, s * .45)); },
  ghs02(g, W) { ghsFrame(g, W, W, (c, s) => flame(g, c, c + s * .32, s * .55)); },
  ghs03(g, W) { ghsFrame(g, W, W, (c, s) => { g.lineWidth = s * .09; g.strokeStyle = '#111'; g.beginPath(); g.arc(c, c + s * .2, s * .2, 0, TAU); g.stroke(); flame(g, c, c + s * .02, s * .42); }); },
  ghs01(g, W) { ghsFrame(g, W, W, (c, s) => {
    g.fillStyle = '#111'; g.beginPath(); g.arc(c - s * .06, c + s * .26, s * .18, 0, TAU); g.fill();
    for (let i = 0; i < 11; i++) { const a = -Math.PI * .95 + i * Math.PI * .9 / 10 + .1, r0 = s * .28, r1 = s * (.48 + (i % 2) * .1); g.beginPath(); g.moveTo(c + Math.cos(a - .06) * r0, c + s * .1 + Math.sin(a - .06) * r0); g.lineTo(c + Math.cos(a) * r1, c + s * .1 + Math.sin(a) * r1); g.lineTo(c + Math.cos(a + .06) * r0, c + s * .1 + Math.sin(a + .06) * r0); g.fill(); }
    for (const [x, y, r] of [[.25, .05, .06], [.32, .3, .05], [-.35, .02, .05]]) { g.beginPath(); g.arc(c + x * s, c + y * s, r * s, 0, TAU); g.fill(); }
  }); },
  ghs04(g, W) { ghsFrame(g, W, W, (c, s) => { g.save(); g.translate(c, c + s * .1); g.rotate(-.5); g.fillStyle = '#111'; const L = s * .85, R = s * .16; g.beginPath(); g.moveTo(-L / 2, -R); g.lineTo(L / 2 - R, -R); g.arc(L / 2 - R, 0, R, -Math.PI / 2, Math.PI / 2); g.lineTo(-L / 2, R); g.closePath(); g.fill(); g.fillRect(-L / 2 - s * .1, -R * .4, s * .12, R * .8); g.restore(); }); },
  ghs05(g, W) { ghsFrame(g, W, W, (c, s) => {
    g.fillStyle = '#111';
    for (const [x, a] of [[-.22, .9], [.2, -.9]]) { g.save(); g.translate(c + x * s, c - s * .3); g.rotate(a); g.fillRect(-s * .05, -s * .2, s * .1, s * .28); g.restore(); }
    for (const [x, y] of [[-.13, -.08], [.12, -.1], [-.1, .04], [.14, .02]]) { g.beginPath(); g.ellipse(c + x * s, c + y * s, s * .025, s * .04, 0, 0, TAU); g.fill(); }
    g.fillRect(c - s * .42, c + s * .18, s * .35, s * .08); g.beginPath(); g.moveTo(c - s * .3, c + s * .18); g.lineTo(c - s * .22, c + s * .12); g.lineTo(c - s * .14, c + s * .18); g.fill();
    g.beginPath(); g.ellipse(c + s * .2, c + s * .24, s * .22, s * .08, 0, 0, TAU); g.fill(); for (let i = 0; i < 4; i++) g.fillRect(c + s * (.04 + i * .07), c + s * .12, s * .045, s * .12);
  }); },
  ghs07(g, W) { ghsFrame(g, W, W, (c, s) => { g.fillStyle = '#111'; g.beginPath(); g.moveTo(c - s * .09, c - s * .5); g.lineTo(c + s * .09, c - s * .5); g.lineTo(c + s * .05, c + s * .15); g.lineTo(c - s * .05, c + s * .15); g.fill(); g.beginPath(); g.arc(c, c + s * .32, s * .08, 0, TAU); g.fill(); }); },
  ghs08(g, W) { ghsFrame(g, W, W, (c, s) => {
    g.fillStyle = '#111'; g.beginPath(); g.arc(c, c - s * .38, s * .12, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(c - s * .32, c + s * .45); g.lineTo(c - s * .32, c - s * .12); g.quadraticCurveTo(c - s * .3, c - s * .24, c - s * .16, c - s * .24); g.lineTo(c + s * .16, c - s * .24); g.quadraticCurveTo(c + s * .3, c - s * .24, c + s * .32, c - s * .12); g.lineTo(c + s * .32, c + s * .45); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = i % 2 ? s * .07 : s * .17; g.lineTo(c + Math.cos(a) * r, c + s * .08 + Math.sin(a) * r); } g.fill();
  }); },
  ghs09(g, W) { ghsFrame(g, W, W, (c, s) => {
    g.strokeStyle = '#111'; g.lineCap = 'round'; g.lineWidth = s * .05;
    g.beginPath(); g.moveTo(c - s * .2, c + s * .05); g.lineTo(c - s * .2, c - s * .4); g.moveTo(c - s * .2, c - s * .2); g.lineTo(c - s * .38, c - s * .36); g.moveTo(c - s * .2, c - s * .1); g.lineTo(c - s * .02, c - s * .3); g.moveTo(c - s * .2, c - s * .3); g.lineTo(c - s * .1, c - s * .45); g.stroke();
    g.fillStyle = '#111'; g.fillRect(c - s * .45, c + s * .06, s * .9, s * .04);
    g.beginPath(); g.ellipse(c + s * .1, c + s * .28, s * .2, s * .08, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(c + s * .28, c + s * .28); g.lineTo(c + s * .42, c + s * .18); g.lineTo(c + s * .42, c + s * .38); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(c - s * .02, c + s * .26, s * .025, 0, TAU); g.fill();
  }); },
  nfpa(g, W) {
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, W); const c = W / 2, r = W * .46, h = r / 2;
    const q = (x, y, col, num) => { g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, -h); g.lineTo(h, 0); g.lineTo(0, h); g.lineTo(-h, 0); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = W * .012; g.strokeStyle = '#111'; g.stroke(); g.fillStyle = '#111'; g.font = `700 ${W * .15}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 0, W * .008); g.restore(); };
    q(c, c - h, '#d7161e', '2'); q(c - h, c, '#1c5bb6', '3'); q(c + h, c, '#f7d117', '1'); q(c, c + h, '#ffffff', '');
    g.fillStyle = '#111'; g.font = `700 ${W * .12}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('W', c, c + h); g.fillRect(c - W * .05, c + h + W * .075, W * .1, W * .012);
  },
  dot7(g, W) {
    g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, W, W); const c = W / 2, r = W * .47;
    g.save(); g.beginPath(); g.moveTo(c, c - r); g.lineTo(c + r, c); g.lineTo(c, c + r); g.lineTo(c - r, c); g.closePath(); g.clip();
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, W); g.fillStyle = '#f7d117'; g.fillRect(0, 0, W, c + W * .04); g.restore();
    g.beginPath(); g.moveTo(c, c - r + W * .02); g.lineTo(c + r - W * .02, c); g.lineTo(c, c + r - W * .02); g.lineTo(c - r + W * .02, c); g.closePath(); g.lineWidth = W * .01; g.strokeStyle = '#111'; g.stroke();
    trefoil(g, c, c - W * .2, W * .14);
    g.fillStyle = '#111'; g.font = `800 ${W * .07}px Inter, sans-serif`; g.textAlign = 'center'; g.fillText('RADIOACTIVE', c, c + W * .13); g.font = `800 ${W * .11}px Inter, sans-serif`; g.fillText('7', c, c + W * .36);
  },
  fallout(g, W) {
    g.fillStyle = '#141414'; g.fillRect(0, 0, W, W); const c = W / 2, cy = W * .4, R = W * .3;
    g.fillStyle = '#f2c318'; g.beginPath(); g.arc(c, cy, R + W * .03, 0, TAU); g.fill(); g.fillStyle = '#141414'; g.beginPath(); g.arc(c, cy, R, 0, TAU); g.fill();
    g.fillStyle = '#f2c318';
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3, tx = c + Math.cos(a) * R * .52, ty = cy + Math.sin(a) * R * .52, s = R * .42; g.beginPath(); for (let k = 0; k < 3; k++) { const b = a + Math.PI + k * TAU / 3; g.lineTo(tx + Math.cos(b) * s, ty + Math.sin(b) * s); } g.fill(); }
    g.font = `800 ${W * .1}px Inter, sans-serif`; g.textAlign = 'center'; g.fillText('FALLOUT', c, W * .84); g.fillText('SHELTER', c, W * .95);
  },
};
export function drawSymbol(kind, g, W) { (DRAW[kind] || DRAW.trefoil)(g, W); }
