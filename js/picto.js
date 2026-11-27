// Chemistry Class: ingredient catalogue + picture symbols (drawn on 2D canvas; reused for 3D labels and the HUD).
const TAU = Math.PI * 2;
// kind: liquid | powder ; c = contents colour ; cap = cap colour ; glass = bottle tint
export const ITEMS = {
  water:    { word: 'WATER',    c: '#cfe8f7', kind: 'liquid', cap: '#2f6fd6', glass: '#e9f4fa' },
  salt:     { word: 'SALT',     c: '#f4f4f0', kind: 'powder', cap: '#3a3d40', glass: '#eef0f0' },
  sand:     { word: 'SAND',     c: '#d8bf8a', kind: 'powder', cap: '#3a3d40', glass: '#efe8d8' },
  sugar:    { word: 'SUGAR',    c: '#fbfaf5', kind: 'powder', cap: '#d8352a', glass: '#f2f0ea' },
  soda:     { word: 'SODA',     c: '#f7f7f2', kind: 'powder', cap: '#f08a24', glass: '#f2efe6' },
  soap:     { word: 'SOAP',     c: '#f3a6c8', kind: 'liquid', cap: '#8a4fc0', glass: '#f6e6ee' },
  vinegar:  { word: 'VINEGAR',  c: '#efe3b8', kind: 'liquid', cap: '#3a3d40', glass: '#f3eee0' },
  milk:     { word: 'MILK',     c: '#fbfbf7', kind: 'liquid', cap: '#2f6fd6', glass: '#f4f4f2' },
  cabbage:  { word: 'CABBAGE',  c: '#6b3f9e', kind: 'liquid', cap: '#3a3d40', glass: '#e8e0f0' },
  lemon:    { word: 'LEMON',    c: '#f6e15a', kind: 'liquid', cap: '#3f9a3a', glass: '#f6f2da' },
  blue:     { word: 'BLUE',     c: '#2f6fd6', kind: 'liquid', cap: '#2f6fd6', glass: '#dfe8f6' },
  yellow:   { word: 'YELLOW',   c: '#f2cb1d', kind: 'liquid', cap: '#f2cb1d', glass: '#f6f0d8' },
  red:      { word: 'RED',      c: '#d8352a', kind: 'liquid', cap: '#d8352a', glass: '#f4e0de' },
  glue:     { word: 'GLUE',     c: '#fbfbf5', kind: 'liquid', cap: '#f08a24', glass: '#f6f6f0' },
  starch:   { word: 'STARCH',   c: '#e9eef5', kind: 'liquid', cap: '#5fb8ff', glass: '#eef2f6' },
  oil:      { word: 'OIL',      c: '#e8b830', kind: 'liquid', cap: '#3a3d40', glass: '#f6ecd0' },
  tablet:   { word: 'TABLET',   c: '#ffffff', kind: 'powder', cap: '#46c46e', glass: '#eef4ee' },
  yeast:    { word: 'YEAST',    c: '#c29a62', kind: 'powder', cap: '#3a3d40', glass: '#efe6d8' },
  peroxide: { word: 'PEROXIDE', c: '#7a4a22', kind: 'liquid', cap: '#ffffff', glass: '#7a4a22', ghs: true },
  candy:    { word: 'CANDY', c: '#ffffff', kind: 'product' },
  foam:     { word: 'FOAM', c: '#ffffff', kind: 'product' },
};
function drop(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * .15, y - s * .6, x + s * .62, y - s * .1, x + s * .62, y + s * .32); g.arc(x, y + s * .32, s * .62, 0, Math.PI); g.bezierCurveTo(x - s * .62, y - s * .1, x - s * .15, y - s * .6, x, y - s); g.fill(); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function bubbles(g, x, y, s, col) { g.strokeStyle = col; g.lineWidth = s * .05; for (const [dx, dy, r] of [[0, 0, .22], [.3, -.25, .14], [-.28, -.3, .1], [.22, .2, .1]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, TAU); g.stroke(); } }
function bottleShape(g, x, y, s, body, cap) { g.fillStyle = body; rr(g, x - s * .32, y - s * .3, s * .64, s * 1.1, s * .1); g.fill(); g.fillRect(x - s * .14, y - s * .5, s * .28, s * .25); g.fillStyle = cap; rr(g, x - s * .18, y - s * .72, s * .36, s * .24, s * .04); g.fill(); }
// draw picture symbol `id` centred at (x,y), size s (≈ half-width)
export function drawPic(g, id, x, y, s) {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const K = '#1d1c1a';
  switch (id) {
    case 'water': drop(g, x, y, s * .9, '#3d8fe0'); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x - s * .22, y + s * .2, s * .1, s * .2, -.4, 0, TAU); g.fill(); break;
    case 'salt': g.fillStyle = '#f6f6f2'; g.strokeStyle = K; g.lineWidth = s * .08; rr(g, x - s * .4, y - s * .35, s * .8, s * 1.1, s * .2); g.fill(); g.stroke(); g.fillStyle = '#9aa0a6'; g.beginPath(); g.ellipse(x, y - s * .38, s * .4, s * .22, 0, Math.PI, 0); g.fill(); g.stroke();
      g.fillStyle = K; for (const dx of [-.15, 0, .15]) { g.beginPath(); g.arc(x + dx * s, y - s * .5, s * .04, 0, TAU); g.fill(); } g.fillStyle = '#c9ccd0'; for (const [dx, dy] of [[-.2, -.8], [0, -.95], [.2, -.82]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, s * .05, 0, TAU); g.fill(); } break;
    case 'sand': g.fillStyle = '#d8b56a'; g.beginPath(); g.moveTo(x - s * .9, y + s * .6); g.quadraticCurveTo(x, y - s * .9, x + s * .9, y + s * .6); g.closePath(); g.fill(); g.fillStyle = '#a7843e'; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = (i % 5) / 5; g.beginPath(); g.arc(x + Math.cos(a) * s * .5 * r, y + s * .2 + Math.sin(a) * s * .25 * r, s * .04, 0, TAU); g.fill(); } break;
    case 'sugar': g.strokeStyle = K; g.lineWidth = s * .06; for (const [dx, dy] of [[-.32, .15], [.32, .15], [0, -.4]]) { g.fillStyle = '#ffffff'; g.fillRect(x + (dx - .28) * s, y + (dy - .28) * s, s * .56, s * .56); g.strokeRect(x + (dx - .28) * s, y + (dy - .28) * s, s * .56, s * .56); } break;
    case 'soda': g.fillStyle = '#f08a24'; rr(g, x - s * .5, y - s * .7, s, s * 1.4, s * .08); g.fill(); g.fillStyle = '#ffffff'; rr(g, x - s * .38, y - s * .2, s * .76, s * .6, s * .06); g.fill(); bubbles(g, x, y + s * .1, s * .6, '#2f6fd6'); break;
    case 'soap': g.fillStyle = '#f39ac0'; rr(g, x - s * .7, y - s * .05, s * 1.4, s * .7, s * .25); g.fill(); bubbles(g, x + s * .1, y - s * .45, s * .9, '#5fb8ff'); break;
    case 'vinegar': bottleShape(g, x, y + s * .1, s, '#e9d58a', '#3a3d40'); g.fillStyle = '#ffffff'; rr(g, x - s * .25, y + s * .1, s * .5, s * .4, s * .05); g.fill(); g.fillStyle = '#7a9a2a'; g.beginPath(); g.arc(x, y + s * .3, s * .12, 0, TAU); g.fill(); break;
    case 'milk': g.fillStyle = '#ffffff'; g.strokeStyle = K; g.lineWidth = s * .06; g.beginPath(); g.moveTo(x - s * .45, y + s * .8); g.lineTo(x - s * .45, y - s * .3); g.lineTo(x, y - s * .8); g.lineTo(x + s * .45, y - s * .3); g.lineTo(x + s * .45, y + s * .8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#3d8fe0'; g.fillRect(x - s * .42, y + s * .05, s * .84, s * .35); break;
    case 'cabbage': g.fillStyle = '#7a3fa0'; g.beginPath(); g.arc(x, y, s * .8, 0, TAU); g.fill(); g.strokeStyle = '#c9a8e6'; g.lineWidth = s * .06; for (const a of [-.9, -.3, .3, .9]) { g.beginPath(); g.moveTo(x, y + s * .7); g.quadraticCurveTo(x + Math.sin(a) * s * .9, y, x + Math.sin(a) * s * .3, y - s * .7); g.stroke(); } break;
    case 'lemon': g.fillStyle = '#f6d82a'; g.beginPath(); g.ellipse(x, y, s * .8, s * .58, -.3, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + s * .78, y - s * .26, s * .14, s * .1, -.3, 0, TAU); g.fill(); g.fillStyle = '#3f9a3a'; g.beginPath(); g.ellipse(x - s * .55, y - s * .55, s * .28, s * .12, -.7, 0, TAU); g.fill(); break;
    case 'blue': case 'yellow': case 'red': { const col = { blue: '#2f6fd6', yellow: '#f2cb1d', red: '#d8352a' }[id];
      g.fillStyle = '#3a3d40'; rr(g, x - s * .14, y - s * .95, s * .28, s * .35, s * .1); g.fill(); g.fillStyle = 'rgba(200,220,230,.9)'; g.fillRect(x - s * .08, y - s * .62, s * .16, s * .5); drop(g, x, y + s * .35, s * .5, col); break; }
    case 'glue': bottleShape(g, x, y + s * .1, s, '#ffffff', '#f08a24'); g.strokeStyle = K; g.lineWidth = s * .05; rr(g, x - s * .32, y - s * .2, s * .64, s * 1.1, s * .1); g.stroke(); g.fillStyle = '#f08a24'; g.beginPath(); g.moveTo(x, y - s * .98); g.lineTo(x - s * .06, y - s * .62); g.lineTo(x + s * .06, y - s * .62); g.fill(); break;
    case 'starch': g.fillStyle = '#5fb8ff'; rr(g, x - s * .55, y - s * .5, s * 1.1, s * 1.25, s * .18); g.fill(); g.fillStyle = '#3a3d40'; g.fillRect(x + s * .1, y - s * .78, s * .3, s * .3); g.strokeStyle = '#ffffff'; g.lineWidth = s * .12; g.beginPath(); g.arc(x - s * .05, y + s * .12, s * .26, -2.4, 1.4); g.stroke(); break;
    case 'oil': drop(g, x, y, s * .9, '#e8b830'); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - s * .22, y + s * .2, s * .1, s * .2, -.4, 0, TAU); g.fill(); break;
    case 'tablet': g.fillStyle = '#ffffff'; g.strokeStyle = K; g.lineWidth = s * .07; g.beginPath(); g.arc(x, y + s * .2, s * .55, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - s * .4, y + s * .2); g.lineTo(x + s * .4, y + s * .2); g.stroke(); bubbles(g, x, y - s * .65, s * .7, '#46c46e'); break;
    case 'yeast': g.fillStyle = '#e7d3a8'; rr(g, x - s * .6, y - s * .7, s * 1.2, s * 1.4, s * .1); g.fill(); g.fillStyle = '#8a6232'; for (let i = 0; i < 18; i++) { const a = i * 2.39, r = Math.sqrt(i / 18) * s * .45; g.beginPath(); g.arc(x + Math.cos(a) * r, y + s * .1 + Math.sin(a) * r * .8, s * .06, 0, TAU); g.fill(); } break;
    case 'peroxide': bottleShape(g, x, y + s * .1, s, '#7a4a22', '#ffffff'); g.fillStyle = '#ffffff'; g.save(); g.translate(x, y + s * .35); g.rotate(Math.PI / 4); g.fillRect(-s * .2, -s * .2, s * .4, s * .4); g.strokeStyle = '#d8352a'; g.lineWidth = s * .06; g.strokeRect(-s * .2, -s * .2, s * .4, s * .4); g.restore(); g.fillStyle = K; g.font = `700 ${s * .32}px Inter, sans-serif`; g.textAlign = 'center'; g.fillText('!', x, y + s * .46); break;
    case 'candy': g.strokeStyle = '#a7843e'; g.lineWidth = s * .08; g.beginPath(); g.moveTo(x, y - s * .95); g.lineTo(x, y + s * .9); g.stroke(); g.fillStyle = 'rgba(190,225,255,.95)'; g.strokeStyle = '#5fb8ff'; g.lineWidth = s * .04; for (const [dx, dy, r] of [[-.15, -.1, .3], [.18, .15, .28], [-.1, .45, .26], [.15, -.42, .22]]) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; g.lineTo(x + dx * s + Math.cos(a) * r * s, y + dy * s + Math.sin(a) * r * s); } g.closePath(); g.fill(); g.stroke(); } break;
    case 'foam': g.fillStyle = '#ffffff'; g.strokeStyle = '#9aa0a6'; g.lineWidth = s * .05; for (const [dx, dy, r] of [[-.4, .3, .35], [.35, .3, .38], [0, -.1, .42], [-.3, -.5, .25], [.32, -.45, .28]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, TAU); g.fill(); g.stroke(); } break;
    case 'stir': g.strokeStyle = '#6c7a86'; g.lineWidth = s * .14; g.beginPath(); g.moveTo(x + s * .55, y - s * .9); g.lineTo(x - s * .1, y + s * .3); g.stroke(); g.strokeStyle = '#2f6fd6'; g.lineWidth = s * .08; g.beginPath(); g.ellipse(x - s * .1, y + s * .45, s * .65, s * .25, 0, .3, Math.PI * 1.7); g.stroke(); break;
    case 'heat': g.fillStyle = '#ff7a2a'; g.beginPath(); g.moveTo(x, y - s * .9); g.bezierCurveTo(x + s * .7, y - s * .2, x + s * .6, y + s * .8, x, y + s * .8); g.bezierCurveTo(x - s * .6, y + s * .8, x - s * .7, y - s * .2, x, y - s * .9); g.fill(); g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(x, y + s * .4, s * .25, s * .35, 0, 0, TAU); g.fill(); break;
  }
  g.restore();
}
const cache = {};
export function picURL(id, size = 128) { const k = id + size; if (cache[k]) return cache[k]; const c = document.createElement('canvas'); c.width = c.height = size; drawPic(c.getContext('2d'), id, size / 2, size / 2, size * .42); return (cache[k] = c.toDataURL()); }
// a bottle label (front of the bottle) on a canvas region. mode: 'pic' | 'small' | 'word'
export function drawLabel(g, id, x, y, w, h, mode) {
  const it = ITEMS[id]; g.save();
  g.fillStyle = '#fbfaf6'; g.fillRect(x, y, w, h); g.fillStyle = it.cap; g.fillRect(x, y, w, h * .12);
  g.strokeStyle = '#1d1c1a'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  const word = it.word, fs = Math.min(h * (mode === 'word' ? .3 : mode === 'small' ? .24 : .2), w * 1.18 / word.length);
  g.fillStyle = '#1d1c1a'; g.font = `900 ${fs}px Inter, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (mode === 'pic') { drawPic(g, id, x + w / 2, y + h * .42, h * .25); g.fillText(word, x + w / 2, y + h * .82); }
  else if (mode === 'small') { drawPic(g, id, x + w * .5, y + h * .36, h * .16); g.fillText(word, x + w / 2, y + h * .76); }
  else { g.fillText(word, x + w / 2, y + h * .58); }
  if (it.ghs) { g.save(); g.translate(x + w * .86, y + h * .26); g.rotate(Math.PI / 4); g.fillStyle = '#fff'; g.fillRect(-h * .06, -h * .06, h * .12, h * .12); g.strokeStyle = '#d8352a'; g.lineWidth = 3; g.strokeRect(-h * .06, -h * .06, h * .12, h * .12); g.restore(); }
  g.restore();
}
