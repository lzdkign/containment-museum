// Chemistry Class (v5): eight real kid-safe experiments. Read the recipe card, find the labelled bottles on the
// reagent shelf, order missing chemicals by spelling them on the label maker, then follow the steps at the bench.
// Wrong bottle / step / letter = kid-safe "pop" (via LabCtl.oops). Each finished experiment wins a historic suit.
import * as THREE from 'three';
import { LabWorld as L } from './rooms/lab.js';
import { SUITS, paintBottle, drawCaseStrip } from './rooms/labexp.js';
import { ITEMS, picURL } from './picto.js';
import { ICON } from './icons.js';

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.innerHTML = html; return e; };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hex = (c) => new THREE.Color(c).getHex();

// t: add | stir | heat ; n: scoops/pours ; col: beaker colour after the step
export const LEVELS = [
  { name: 'Salt Water', icon: 'salt', label: 'pic', guide: true, shelf: 6, decoys: ['sand', 'sugar', 'milk', 'soap'],
    steps: [{ t: 'add', i: 'water', col: 0xcfe8f7 }, { t: 'add', i: 'salt', col: 0xe9eef0 }, { t: 'stir', col: 0xd8eef8 }], result: 'clear' },
  { name: 'Fizzy Foam', icon: 'foam', label: 'pic', guide: true, shelf: 8, decoys: ['soap', 'sand', 'milk', 'salt', 'sugar', 'glue'],
    steps: [{ t: 'add', i: 'soda', col: 0xf4f4ee }, { t: 'add', i: 'vinegar', col: 0xf2ecd4 }], result: 'foam' },
  { name: 'Make Green', icon: 'yellow', label: 'pic', guide: true, shelf: 10, decoys: ['red', 'soap', 'milk', 'sand', 'lemon', 'oil', 'salt'],
    steps: [{ t: 'add', i: 'water', col: 0xcfe8f7 }, { t: 'add', i: 'blue', col: 0x2f6fd6 }, { t: 'add', i: 'yellow', col: 0x3fae4a }, { t: 'stir', col: 0x3fae4a }], result: 'green' },
  { name: 'Cabbage Colour Test', icon: 'cabbage', label: 'small', shelf: 12, decoys: ['milk', 'soap', 'sugar', 'salt', 'oil', 'glue', 'vinegar', 'sand', 'red', 'water'],
    steps: [{ t: 'add', i: 'cabbage', col: 0x6b3f9e }, { t: 'add', i: 'lemon', col: 0xe05aa0 }], result: 'pink' },
  { name: 'Stretchy Slime', icon: 'glue', label: 'small', shelf: 14, order: 'glue', keyHint: 'all', heatDecoy: true, decoys: ['soap', 'oil', 'milk', 'salt', 'sand', 'sugar', 'water', 'soda', 'lemon', 'vinegar', 'yeast', 'tablet'],
    steps: [{ t: 'add', i: 'glue', col: 0xf7f7f0 }, { t: 'add', i: 'starch', n: 2, col: 0xe4f0ea }, { t: 'stir', col: 0x9fe0c0 }], result: 'slime' },
  { name: 'Lava Lamp', icon: 'oil', label: 'word', shelf: 16, order: 'oil', keyHint: 'first', heatDecoy: true, decoys: ['milk', 'blue', 'glue', 'soap', 'sugar', 'salt', 'yellow', 'lemon', 'vinegar', 'sand', 'yeast', 'starch', 'soda'],
    steps: [{ t: 'add', i: 'water', col: 0xcfe8f7 }, { t: 'add', i: 'oil', col: 0xe8c040 }, { t: 'add', i: 'red', col: 0xe8a040 }, { t: 'add', i: 'tablet', col: 0xe8b040 }], result: 'lava' },
  { name: 'Foam Tower', icon: 'yeast', label: 'word', shelf: 18, order: 'yeast', keyHint: 'first', product: 'foam', productHint: 'first', heatDecoy: true, decoys: ['vinegar', 'sand', 'soda', 'salt', 'milk', 'sugar', 'oil', 'glue', 'starch', 'lemon', 'tablet', 'cabbage', 'blue', 'red'],
    steps: [{ t: 'add', i: 'water', col: 0xcfe8f7 }, { t: 'heat' }, { t: 'add', i: 'yeast', n: 2, col: 0xd8c49a }, { t: 'stir' }, { t: 'add', i: 'soap', col: 0xf0c0d8 }, { t: 'add', i: 'peroxide', col: 0xf6f0e6 }], result: 'tower' },
  { name: 'Sugar Crystals', icon: 'candy', label: 'word', shelf: 18, order: 'sugar', keyHint: 'none', product: 'candy', productHint: 'none', heatDecoy: true, decoys: ['salt', 'sand', 'starch', 'soda', 'soap', 'milk', 'yeast', 'glue', 'oil', 'tablet', 'vinegar', 'lemon', 'peroxide', 'cabbage', 'yellow', 'blue'],
    steps: [{ t: 'add', i: 'water', col: 0xcfe8f7 }, { t: 'heat' }, { t: 'add', i: 'sugar', n: 3, col: 0xeef2f4 }, { t: 'stir', col: 0xe6eef2 }], result: 'crystals' },
];
const moreHTML = (id, txt = 'ORDER MORE') => `<img src="${picURL(id, 96)}" alt=""><span><small>${txt}</small>${ITEMS[id].word}</span>${ICON.bag}`;
const SMOKE = (id) => { const c = new THREE.Color(ITEMS[id] ? ITEMS[id].c : '#b49ad8'); return `rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},.8)`; };
const DISTRACT = 'ABCDEFGHIKLMNOPRSTUWY';
const KEY = 'containment.lab.v5';
// everything the always-open Chemical Store sells (glue first: it is the one kids run out of)
const SHOP = ['glue', 'starch', 'oil', 'yeast', 'sugar', 'salt', 'soda', 'vinegar', 'water', 'soap', 'lemon', 'cabbage', 'blue', 'yellow', 'red', 'tablet', 'milk', 'sand', 'peroxide'];

export const Exp = {
  phase: null, lv: 0, misses: 0,
  attach(ctl) {
    this.ctl = ctl; ctl.exp = this; L.exp = this;
    try { this.save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { this.save = {}; }
    this.won = new Set(this.save.won || []);
    this.buildUI(); this.refreshCase(); this.applyWear(this.save.wear);
  },
  persist() { this.save.won = [...this.won]; try { localStorage.setItem(KEY, JSON.stringify(this.save)); } catch (e) { } },
  say(id, then) { this.ctl.say(id, then); },
  seq(ids, then) { const [a, ...rest] = ids; if (!a) { then && then(); return; } this.say(a, () => this.seq(rest, then)); },
  go(stop) { const st = this.ctl.api.world.stops.find(s => s.id === stop); if (st) this.ctl.api.teleportToStop(st); },

  // ---------------- UI ----------------
  buildUI() {
    const root = el('div', { id: 'exp' }); document.body.appendChild(root); this.root = root;
    root.innerHTML = `
      <div class="x-recipe"><div class="x-rh"><b></b><button class="x-rr" aria-label="Hear the recipe">${ICON.replay}</button></div><div class="x-rows"></div></div>
      <div class="x-bar"></div>
      <div class="x-key"><div class="x-kh"><img alt=""><button class="x-kr" aria-label="Hear it again">${ICON.replay}</button><button class="x-kx" aria-label="Back to the store">${ICON.close}</button></div><div class="x-slots"></div><div class="x-tiles"></div></div>
      <div class="x-pick"><div class="x-card"><div class="x-ph"><b>CHEMISTRY CLASS</b><span>Experiments</span><button class="x-close" aria-label="Close">${ICON.close}</button></div><div class="x-levels"></div><div class="x-prow"><button class="x-suits">${ICON.trophy}<span>My Suits</span></button><button class="x-storebtn">${ICON.bag}<span>STORE</span></button><button class="x-more x-pmore"></button></div></div></div>
      <div class="x-toast"></div>
      <div class="x-shop"><div class="x-card"><div class="x-ph"><b>CHEMICAL STORE</b><span><em class="x-open">OPEN</em> Tap what you need</span><button class="x-close x-shx" aria-label="Close store">${ICON.close}</button></div><button class="x-again"></button><div class="x-goods"></div></div></div>
      <div class="x-win"><div class="x-card"><div class="x-stamp">${ICON.check}<b>EXPERIMENT COMPLETE</b></div><div class="x-prize"><span class="x-sn"></span><span class="x-se"></span></div><div class="x-wb"><button class="labbtn big x-see" aria-label="See my suit">${ICON.trophy}</button><button class="labbtn big x-next" aria-label="Next experiment">${ICON.next}</button><button class="x-more x-wmore"></button></div></div></div>`;
    this.shop = $('.x-shop', root); this.toastEl = $('.x-toast', root);
    $('.x-again', root).addEventListener('click', () => this.orderItem(this.againId));
    $('.x-pmore', root).addEventListener('click', () => this.quickOrder(this.save.last || 'glue', true));
    $('.x-wmore', root).addEventListener('click', () => this.L && this.L.order && this.quickOrder(this.L.order, true));
    $('.x-storebtn', root).addEventListener('click', () => this.openStore(true));
    $('.x-shx', root).addEventListener('click', () => this.leaveStore());
    $('.x-kx', root).addEventListener('click', () => { if (this.shopRet) { this.kb = null; this.phase = 'shop'; this.show(['shop']); } });
    const goods = $('.x-goods', root);
    for (const id of SHOP) { const b = el('button', { class: 'x-good', 'data-id': id, 'aria-label': 'Order ' + ITEMS[id].word }, `<img src="${picURL(id, 96)}" alt=""><span>${ITEMS[id].word}</span>`); b.addEventListener('click', () => this.orderItem(id)); goods.appendChild(b); }
    this.rec = $('.x-recipe', root); this.rows = $('.x-rows', root); this.bar = $('.x-bar', root); this.key = $('.x-key', root); this.pick = $('.x-pick', root); this.win = $('.x-win', root);
    $('.x-rr', root).addEventListener('click', () => this.say('x_lv' + (this.lv + 1)));
    $('.x-kr', root).addEventListener('click', () => this.kb && this.say('x_s_' + this.kb.id));
    $('.x-close', root).addEventListener('click', () => { this.close(); this.ctl.mission = null; this.ctl.refreshHUD(); });
    $('.x-suits', root).addEventListener('click', () => { this.pick.classList.remove('show'); this.seeCase(); });
    $('.x-see', root).addEventListener('click', () => { this.win.classList.remove('show'); this.seeCase(this.lastWon); });
    $('.x-next', root).addEventListener('click', () => { this.win.classList.remove('show'); this.lv < LEVELS.length - 1 ? this.startLevel(this.lv + 1) : this.open(); });
  },
  show(which) { for (const k of ['rec', 'bar', 'key', 'pick', 'win', 'shop']) this[k].classList.toggle('show', which.includes(k)); },
  open() {
    this.closeKeys(); this.phase = 'pick'; this.root.classList.add('on'); this.show(['pick']);
    const n = this.won.size, box = $('.x-levels', this.root); box.innerHTML = '';
    LEVELS.forEach((lv, i) => { const unlocked = i <= n, done = this.won.has(SUITS[i].id);
      const b = el('button', { class: 'x-lv' + (unlocked ? '' : ' locked') + (done ? ' done' : '') + (i === Math.min(n, 7) ? ' next' : ''), 'aria-label': 'Experiment ' + (i + 1) }, `<img src="${picURL(lv.icon, 96)}" alt=""><i>${i + 1}</i>${done ? `<em>${ICON.check}</em>` : ''}${unlocked ? '' : `<em class="lk">${ICON.lock}</em>`}`);
      b.addEventListener('click', () => unlocked ? this.startLevel(i) : this.ctl.sfx('clack')); box.appendChild(b); });
    const pm = $('.x-pmore', this.root), pid = this.save.last || 'glue'; pm.innerHTML = moreHTML(pid); pm.setAttribute('aria-label', 'Order more ' + ITEMS[pid].word);
    if (!this._welcomed) { this._welcomed = true; this.seq(['x_intro', 'x_pick']); } else this.say('x_pick');
  },
  close() { this.shopRet = null; this.phase = null; this.closeKeys(); if (this.root) { this.root.classList.remove('on'); this.show([]); } if (L.hl) L.hl.visible = false; this.stirT = 0; this.heatOn = false; this.blobsOn = false; },
  closeKeys() { this.kb = null; },

  // ---------------- level flow ----------------
  startLevel(i) {
    const lv = LEVELS[i]; this.lv = i; this.L = lv; this.misses = 0; this.listen = false; this.got = new Set(); this.si = 0; this.sc = 0; this.heatOn = false; this.blobsOn = false; this.foamT = 0;
    this.ctl.resetMission(); this.ctl.mission = 'exp'; this.ctl.refreshHUD(); L.foam.visible = false; L.crys.visible = false; L.blobs.forEach(b => b.visible = false); L.hotM.emissive.setHex(0);
    this.need = [...new Set(lv.steps.filter(s => s.t === 'add').map(s => s.i))];
    // stock the shelf: needed (except the one to order) + look-alike decoys, middle + top rows first
    // v8: anything ordered from the store (save.stock) is on the shelf as well, until an experiment uses it up
    const bought = this.stockList(), onSh = this.need.filter(id => id !== lv.order || bought.includes(id));
    const stock = shuffle([...new Set([...onSh, ...bought, ...lv.decoys])].slice(0, Math.min(18, Math.max(lv.shelf, onSh.length + bought.filter(x => !onSh.includes(x)).length))));
    const slotOrder = stock.length <= 12 ? [0, 1, 2, 3, 4, 5].flatMap(c => [6 + c, c]) : [...Array(18).keys()];
    const used = slotOrder.slice(0, stock.length).sort((a, b) => a - b);
    // camera framing: fit the stocked columns into the left ~70% of the screen (the recipe card sits on the right)
    const cols = this.shelfCols = Math.min(6, Math.ceil(stock.length / (stock.length <= 12 ? 2 : 3)));
    const z0 = L.shelf[0].home.z + .28, z1 = L.shelf[cols - 1].home.z - .28, Hh = Math.max(.9, (z0 - z1) / 1.12), d = Math.min(2.25, Math.max(1.6, Hh / .94));
    const yc = stock.length <= 12 ? 1.3 : 1.12; this.shelfPose = { x: L.shelf[0].home.x + d, z: (z0 + z1) / 2 - .08 * Hh, pitch: Math.atan2(yc - 1.6, d) };
    L.shelf.forEach(b => { b.taken = false; b.fly = 0; b.pop = 0; paintBottle(b, null); b.mesh.position.copy(b.home); b.mesh.scale.setScalar(b.s); });
    used.forEach((slot, k) => paintBottle(L.shelf[slot], stock[k], lv.label));
    paintBottle(L.delivery, null); this.deliverT = 0; this.hlT = 0; L.hl.visible = false; L.shutterT = 0;
    this.phase = 'find'; this.root.classList.add('on'); this.drawRecipe(); this.drawFindBar(); this.show(['rec', 'bar']);
    const sp = this.shelfPose; for (const b of L.shelf) b.mesh.rotation.y = Math.atan2(-(sp.z - b.home.z), sp.x - b.home.x);
 this.ctl.api.teleport(new THREE.Vector3(sp.x, 1.6, sp.z), Math.PI / 2, sp.pitch); this.seq(['x_lv' + (i + 1), 'x_find']);
  },
  drawRecipe() {
    const lv = this.L; $('.x-rh b', this.rec).textContent = `${this.lv + 1} · ${lv.name}`; this.rows.innerHTML = '';
    lv.steps.forEach((s, k) => {
      const id = s.t === 'add' ? s.i : s.t; const word = s.t === 'add' ? ITEMS[s.i].word : s.t.toUpperCase();
      const r = el('button', { class: 'x-row', 'data-k': k }, `<img src="${picURL(id, 72)}" alt=""><span>${word}</span>${s.n > 1 ? `<i class="x-n">×${s.n}</i>` : ''}<em class="x-st"></em>`);
      r.addEventListener('click', () => s.t === 'add' && s.i === lv.order && this.phase === 'find' && !this.got.has(s.i) ? this.quickOrder(s.i, true) : this.say(s.t === 'add' ? 'x_s_' + s.i : 'x_' + s.t)); this.rows.appendChild(r);
      if (s.t === 'add' && s.i === lv.order) { r.classList.add('empty'); const ob = el('button', { class: 'x-ordr', 'aria-label': 'Order ' + ITEMS[s.i].word }, `${ICON.bag}<span>ORDER</span>`);
        ob.addEventListener('click', (e) => { e.stopPropagation(); this.quickOrder(s.i, true); }); r.appendChild(ob); } });
    if (lv.product) { const r = el('button', { class: 'x-row' }, `<img src="${picURL(lv.product, 72)}" alt=""><span>LABEL</span><em class="x-st"></em>`); r.addEventListener('click', () => this.say('x_label')); this.rows.appendChild(r); }
    this.markRecipe();
  },
  markRecipe() {
    this.rows.querySelectorAll('.x-row[data-k]').forEach(r => { const k = +r.dataset.k, s = this.L.steps[k];
      r.classList.toggle('got', this.phase === 'find' && s.t === 'add' && this.got.has(s.i));
      r.classList.toggle('done', this.phase !== 'find' && this.phase !== 'order' && k < this.si);
      r.classList.toggle('cur', (this.phase === 'bench') && k === this.si);
      r.classList.toggle('needord', s.t === 'add' && s.i === this.L.order && !this.got.has(s.i) && !this.onShelf(s.i) && ['find', 'shop', 'order'].includes(this.phase)); });
  },
  drawFindBar() {
    this.bar.innerHTML = '';
    const ear = el('button', { class: 'labbtn x-ear' + (this.listen ? ' on' : ''), 'aria-label': 'Listen to labels' }, ICON.ear);
    ear.addEventListener('click', () => { this.listen = !this.listen; ear.classList.toggle('on', this.listen); this.say(this.listen ? 'x_listen_on' : 'x_listen_off'); });
    this.bar.appendChild(ear);
    const oid = this.L && this.L.order;
    if (oid && this.got && !this.got.has(oid) && !this.onShelf(oid)) { const mb = el('button', { class: 'x-more pulse', 'aria-label': 'Order more ' + ITEMS[oid].word }, moreHTML(oid, 'ALL GONE! ORDER')); mb.addEventListener('click', () => this.quickOrder(oid, true)); this.bar.appendChild(mb); }
    const sb = el('button', { class: 'x-storebtn', 'aria-label': 'Chemical store' }, `${ICON.bag}<span>STORE</span>`);
    sb.addEventListener('click', () => this.openStore(true)); this.bar.appendChild(sb);
  },
  praise() { this.say('x_p' + (1 + Math.floor(Math.random() * 4))); },
  boom(color, line, after) { this.ctl._oopsThen = after || null; this.ctl.oops(color, line); },

  // tap on a shelf bottle
  bottle(idx) {
    const b = L.shelf[idx]; if (!b.item || b.taken) return; const id = b.item;
    if (this.phase !== 'find') { if (!this.phase && !this.kb) this.say('x_s_' + id); return; } // outside an experiment: hear its name
    if (this.listen) { this.say('x_s_' + id); return; }
    if (this.need.includes(id) && this.got.has(id)) { this.say('x_s_' + id); return; } // a spare one: no oops
    if (this.need.includes(id) && !this.got.has(id)) {
      this.got.add(id); b.taken = true; this.misses = 0; L.hl.visible = false; this.ctl.sfx('clack'); b.fly = 1; this.markRecipe();
      const left = this.need.filter(n => !this.got.has(n));
      if (left.length === 0) { this.say('x_p' + (1 + Math.floor(Math.random() * 4)), () => this.toBench()); }
      else if (left.length === 1 && left[0] === this.L.order && !this.onShelf(this.L.order)) { this.say('x_p2', () => this.seq(['x_store', 'x_s_' + this.L.order], () => this.toStore())); }
      else this.praise();
    } else {
      this.misses++;
      this.boom(SMOKE(id), 'x_wrong_b', this.misses >= 2 ? () => this.hintBottle() : null);
    }
  },
  hintBottle() {
    const want = this.need.find(n => !this.got.has(n) && (n !== this.L.order || this.onShelf(n))); if (!want) return;
    const b = L.shelf.find(s => s.item === want && !s.taken); if (!b) return;
    L.hl.position.set(b.home.x + .02, b.home.y + .01, b.home.z); L.hl.visible = true; this.seq(['x_hint_b', 'x_s_' + want]);
  },
  toStore() {
    this.phase = 'order'; this.go('lab_store'); this.show(['rec']);
    setTimeout(() => this.keypad(this.L.order, this.L.keyHint, () => {
      this.show(['rec']); L.shutterT = 1;
      const b = this.deliver(this.L.order); this.save.last = this.L.order; this.persist();
      this.say('x_deliver', () => this.backToShelf(b));
    }), 900);
  },
  screen(title, sub) { const { c, tex } = L.target, g = c.getContext('2d'), W = c.width, H = c.height; g.fillStyle = '#0d1a22'; g.fillRect(0, 0, W, H); g.fillStyle = '#6fd3ff'; g.font = '600 26px Inter, sans-serif'; g.fillText('CHEMISTRY CLASS', 28, 46); g.fillStyle = '#f2f6f8'; g.font = '700 44px Inter, sans-serif'; g.fillText(title, 28, 140); g.fillStyle = '#9fc6d6'; g.font = '500 26px Inter, sans-serif'; g.fillText(sub, 28, 200); tex.needsUpdate = true; },
  toBench() {
    this.screen(`${this.lv + 1} · ${this.L.name}`, 'Follow the recipe card');
    this.phase = 'bench'; this.si = 0; this.sc = 0; this.misses = 0; L.hl.visible = false; this.go('lab_mix'); this.drawBench(); this.markRecipe(); this.show(['rec', 'bar']);
    this.say('x_bench');
  },
  drawBench() {
    this.bar.innerHTML = '';
    const acts = shuffle(this.need).map(id => ({ id, t: 'add' }));
    acts.push({ id: 'stir', t: 'stir' }); if (this.L.steps.some(s => s.t === 'heat') || this.L.heatDecoy) acts.push({ id: 'heat', t: 'heat' });
    for (const a of acts) {
      const lab = a.t === 'add' ? (this.L.label === 'word' ? `<span class="w">${ITEMS[a.id].word}</span>` : `<img src="${picURL(a.id, 72)}" alt=""><span>${ITEMS[a.id].word}</span>`) : `<img src="${picURL(a.id, 72)}" alt=""><span>${a.id.toUpperCase()}</span>`;
      const b = el('button', { class: 'x-act' + (a.t === 'add' ? ' ing' : ' tool'), 'data-id': a.id }, lab);
      b.addEventListener('click', () => this.act(a.t, a.id)); this.bar.appendChild(b);
    }
    this.guide();
  },
  guide(force) {
    this.bar.querySelectorAll('.x-act').forEach(b => b.classList.remove('next'));
    const s = this.L.steps[this.si]; if (!s || !(this.L.guide || force)) return;
    const b = this.bar.querySelector(`[data-id="${s.t === 'add' ? s.i : s.t}"]`); if (b) b.classList.add('next');
  },
  act(t, id) {
    if (this.phase !== 'bench' || this.busy) return; const s = this.L.steps[this.si]; if (!s) return;
    const ok = s.t === t && (t !== 'add' || s.i === id);
    if (ok) {
      this.misses = 0;
      if (t === 'add') { this.sc++; this.ctl.sfx('pour'); this.ctl._fill = Math.min(.26, (this.ctl._fill || 0) + .045);
        if (s.col !== undefined) L.beaker.liqM.color.setHex(s.col);
        const need = s.n || 1; if (need > 1) this.say('x_n' + this.sc); else this.say('x_w_' + id);
        if (this.sc >= need) this.nextStep(); else this.markRecipe();
      } else if (t === 'stir') { this.busy = true; this.stirT = 2.2; this.say('x_stir'); setTimeout(() => { this.busy = false; if (s.col !== undefined) L.beaker.liqM.color.setHex(s.col); this.nextStep(); }, 2200); }
      else if (t === 'heat') { this.busy = true; this.heatOn = true; this.ctl.sfx('fizz'); this.say('x_heat'); setTimeout(() => { this.busy = false; this.nextStep(); }, 2200); }
      return;
    }
    const prev = this.L.steps[this.si - 1];
    const tooMuch = t === 'add' && ((s.t === 'add' && s.i === id) || (this.sc === 0 && prev && prev.t === 'add' && prev.i === id));
    this.misses++;
    this.boom(t === 'add' ? SMOKE(id) : t === 'heat' ? 'rgba(255,150,80,.75)' : 'rgba(170,190,210,.75)', tooMuch ? 'x_much' : 'x_wrong_o', this.misses >= 2 ? () => { this.guide(true); this.say('x_hint_s'); } : null);
  },
  nextStep() {
    this.si++; this.sc = 0; this.markRecipe(); this.guide();
    if (this.si >= this.L.steps.length) { this.busy = true; setTimeout(() => { this.busy = false; this.finish(); }, 900); }
  },
  finish() {
    const r = this.L.result; this.resultFx(r);
    if (this.L.product) { this.phase = 'label'; this.show(['rec']); setTimeout(() => this.say('x_label', () => this.keypad(this.L.product, this.L.productHint, () => { this.show(['rec']); this.say('x_label_ok', () => this.winLevel()); })), 1200); }
    else this.winLevel();
  },
  resultFx(r) {
    const m = L.beaker.liqM; m.emissive.setHex(0);
    if (r === 'foam') { L.foam.visible = true; L.foam.material.color.setHex(0xfdfbf2); this.foamT = 1; this.foamMax = 1.25; this.ctl.sfx('fizz'); }
    if (r === 'tower') { L.foam.visible = true; L.foam.material.color.setHex(0xfff8e8); this.foamT = 1; this.foamMax = 2.6; this.ctl.sfx('whoosh'); }
    if (r === 'lava') { this.blobsOn = true; L.blobs.forEach(b => b.visible = true); }
    if (r === 'crystals') { L.crys.visible = true; L.crys.scale.setScalar(.01); this.crysT = 1; }
    if (r === 'slime') { m.color.setHex(0x8fdcb4); }
    if (r === 'green' || r === 'pink') { m.emissive.setHex(m.color.getHex()); m.emissiveIntensity = .25; }
  },
  winLevel() {
    this.phase = 'win'; const i = this.lv, suit = SUITS[i]; const fresh = !this.won.has(suit.id);
    this.won.add(suit.id); this.save.stock = this.stockList().filter(x => !this.need.includes(x)); this.persist(); this.refreshCase(); this.lastWon = i; this.ctl.done.add('exp'); this.ctl.drawBoard(); this.ctl.refreshHUD();
    this.say('x_r' + (i + 1), () => {
      this.ctl.sfx('chime'); this.ctl.smokeCloud('rgba(255,226,140,.45)', 2.6);
      $('.x-sn', this.win).textContent = suit.name; $('.x-se', this.win).textContent = suit.era; $('.x-next', this.win).style.display = i < LEVELS.length - 1 ? '' : 'none';
      const wm = $('.x-wmore', this.win), oi = this.L.order; wm.style.display = oi ? '' : 'none'; if (oi) { wm.innerHTML = moreHTML(oi); wm.setAttribute('aria-label', 'Order more ' + ITEMS[oi].word); }
      this.show(['rec', 'win']);
      this.say('x_suit' + (i + 1), () => { if (this.won.size === SUITS.length && fresh) this.say('x_all'); });
    });
  },

  // ---------------- label maker keypad ----------------
  keypad(id, hint, done) {
    const word = ITEMS[id].word; this.kb = { id, word, pos: 0, done, misses: 0 };
    $('.x-kh img', this.key).src = picURL(id, 128);
    const slots = $('.x-slots', this.key); slots.innerHTML = '';
    [...word].forEach((ch, k) => slots.appendChild(el('span', { class: 'x-slot' + (k === 0 ? ' cur' : '') }, `<i class="ghost">${hint === 'all' || (hint === 'first' && k === 0) ? ch : ''}</i><b></b>`)));
    const extra = { all: 2, first: 3, none: 4 }[hint] || 3; const pool = shuffle([...DISTRACT].filter(c => !word.includes(c))).slice(0, extra);
    const tiles = $('.x-tiles', this.key); tiles.innerHTML = '';
    for (const ch of shuffle([...new Set(word)].concat(pool))) { const t = el('button', { class: 'x-tile', 'data-ch': ch }, ch); t.addEventListener('click', () => this.tile(ch, t)); tiles.appendChild(t); }
    this.key.classList.toggle('shopmode', !!this.shopRet);
    this.show(this.shopRet && !this.shopRet.shown.includes('rec') ? ['key'] : ['rec', 'key']); this.say('x_s_' + id);
  },

  // ---------------- v6: the Chemical Store is always open ----------------
  // move: true when opened from a screen button (walk the player to the counter, and back afterwards)
  openStore(move, quiet) {
    if (this.phase === 'shop' && this.shopRet) { if (!quiet) this.show(['shop']); return true; }
    if (this.shopRet || this.kb || this.busy || ['order', 'label'].includes(this.phase)) return false;
    const shown = ['rec', 'bar', 'key', 'pick', 'win'].filter(k => this[k].classList.contains('show'));
    const c = this.ctl.api.controls;
    this.shopRet = { phase: this.phase, shown, pose: move && c ? { pos: c.pos.clone(), yaw: c.yaw, pitch: c.pitch } : null };
    this.phase = 'shop'; this.root.classList.add('on'); this.setAgain(false); if (!quiet) { this.show(['shop']); this.ctl.sfx('ding'); }
    this.shop.querySelectorAll('.x-good').forEach(b => b.classList.toggle('need', !!(this.shopRet.phase === 'find' && this.need && this.need.includes(b.dataset.id) && !this.got.has(b.dataset.id) && !this.onShelf(b.dataset.id))));
    if (move) this.go('lab_store');
    return true;
  },
  // big button at the top of the store: the missing experiment item, else the last thing ordered, else glue
  setAgain(justGot) {
    const r = this.shopRet, miss = r && r.phase === 'find' && this.L && this.L.order && this.got && !this.got.has(this.L.order) && !this.onShelf(this.L.order) ? this.L.order : null;
    const id = this.againId = miss || this.save.last || 'glue';
    const b = $('.x-again', this.root); b.innerHTML = moreHTML(id, justGot ? 'ORDER ANOTHER' : miss ? 'ALL GONE! ORDER' : this.save.last ? 'ORDER AGAIN' : 'ORDER MORE');
    b.setAttribute('aria-label', 'Order ' + ITEMS[id].word); b.classList.toggle('pulse', !!(justGot || miss || !this.save.last || id === 'glue'));
  },
  // ---------------- v8: deliveries go straight back onto the shelf ----------------
  stockList() { if (!Array.isArray(this.save.stock)) this.save.stock = []; return this.save.stock; },
  onShelf(id) { return L.shelf.some(s => s.item === id && !s.taken); },
  faceShelf(b) { const sp = this.shelfPose || { x: 49.8, z: -17.55 }; b.mesh.rotation.y = Math.atan2(-(sp.z - b.home.z), sp.x - b.home.x); },
  // put one `id` bottle on the shelf (reuse its spot, else an empty spot in view, else swap out a decoy); returns the bottle
  placeOnShelf(id, anim) {
    let b = L.shelf.find(s => s.item === id && !s.taken);
    if (!b) {
      const cols = this.shelfCols || 6, inView = (k) => k % 6 < cols, keep = new Set([...(this.got && ['find', 'order', 'shop'].includes(this.phase) ? this.need || [] : []), ...this.stockList()]);
      const pick = (f) => L.shelf.findIndex(f);
      let k = pick((s, k) => !s.item && inView(k) && k < 12); if (k < 0) k = pick((s, k) => !s.item && inView(k)); if (k < 0) k = pick(s => !s.item);
      if (k < 0) k = pick((s, k) => s.taken && inView(k)); if (k < 0) k = pick(s => s.taken);
      if (k < 0) k = pick((s, k) => inView(k) && !keep.has(s.item)); if (k < 0) k = pick(s => !keep.has(s.item));
      if (k < 0) { const st = this.stockList(), old = st.find(x => x !== id && !(this.need || []).includes(x)); k = Math.max(0, pick(s => s.item === old)); if (old) st.splice(st.indexOf(old), 1); } // shelf full of orders: oldest makes room
      b = L.shelf[k];
    }
    const lv = this.L && (this.phase === 'find' || (this.shopRet && this.shopRet.phase === 'find')) ? this.L.label : 'pic';
    b.taken = false; b.fly = 0; paintBottle(b, id, lv); b.mesh.position.copy(b.home); this.faceShelf(b); b.mesh.visible = true;
    if (anim) { b.pop = 1; b.mesh.scale.setScalar(.01); } else { b.pop = 0; b.mesh.scale.setScalar(b.s); }
    return b;
  },
  restockShelf() { for (const id of this.stockList()) if (!this.onShelf(id)) this.placeOnShelf(id, false); },
  // order arrives: bottle pops onto the counter, then whooshes back onto the shelf (and is remembered there)
  deliver(id) {
    this.ctl.sfx('whoosh'); paintBottle(L.delivery, id, 'pic'); L.delivery.mesh.position.y = .955; L.delivery.mesh.scale.setScalar(L.delivery.s); this.deliverAt = performance.now() + 1600; this.deliverT = 1.6;
    const st = this.stockList(); if (!st.includes(id)) st.push(id);
    const b = this.placeOnShelf(id, true); this.shelfGlow(b, 3.5); this.toast(`<img src="${picURL(id, 72)}" alt="">${ITEMS[id].word} is back on the shelf!`);
    this.markRecipe && this.L && this.got && this.markRecipe();
    return b;
  },
  shelfGlow(b, secs) { L.hl.position.set(b.home.x + .02, b.home.y + .01, b.home.z); L.hl.visible = true; this.hlT = secs || 0; },
  toast(html) { const t = this.toastEl; t.innerHTML = html; t.classList.add('show'); clearTimeout(this._tt); this._tt = setTimeout(() => t.classList.remove('show'), 3200); },
  // during an experiment: walk back to the shelf, the delivered bottle glowing, ready to tap
  backToShelf(b) {
    this.phase = 'find'; this.markRecipe(); this.drawFindBar(); this.show(['rec', 'bar']);
    const sp = this.shelfPose; this.ctl.api.teleport(new THREE.Vector3(sp.x, 1.6, sp.z), Math.PI / 2, sp.pitch);
    if (b && b.item && !b.taken) { this.shelfGlow(b, 0); this.say('x_hint_b'); } else this.say('x_find');
  },
  // jump straight to spelling one item (skips the store menu)
  quickOrder(id, move) { if (!this.openStore(move, true)) return; this.orderItem(id); },
  leaveStore() {
    const r = this.shopRet; if (!r) return; this.shopRet = null; this.kb = null; this.phase = r.phase;
    if (r.phase === null) { this.root.classList.remove('on'); this.show([]); } else this.show(r.shown);
    if (r.pose) this.ctl.api.teleport(r.pose.pos, r.pose.yaw, r.pose.pitch);
  },
  orderItem(id) {
    const r = this.shopRet; if (!r || this.kb) return;
    const hint = r.phase === 'find' && this.L && id === this.L.order ? this.L.keyHint : 'all';
    this.phase = 'order'; this.keypad(id, hint, () => {
      const forExp = r.phase === 'find' && this.need && this.need.includes(id) && !this.got.has(id);
      const b = this.deliver(id); this.save.last = id; this.persist(); this.setAgain(true);
      this.say('x_deliver', () => {
        if (!forExp) { this.phase = 'shop'; this.show(['shop']); this.ctl.sfx('chime'); return; } // stay in the store: big ORDER ANOTHER on top
        this.shopRet = null; this.backToShelf(b);
      });
    });
  },
  tile(ch, t) {
    const k = this.kb; if (!k || k.lock) return; const want = k.word[k.pos];
    if (ch !== want || k.pos < k.word.length - 1) this.say('x_l_' + ch.toLowerCase());
    if (ch === want) {
      this.ctl.sfx('clack'); const sl = this.key.querySelectorAll('.x-slot'); sl[k.pos].querySelector('b').textContent = ch; sl[k.pos].classList.add('ok'); sl[k.pos].classList.remove('cur');
      this.key.querySelectorAll('.x-tile').forEach(x => x.classList.remove('hint')); k.pos++; k.misses = 0;
      if (k.pos < k.word.length) sl[k.pos].classList.add('cur');
      else { k.lock = true; this.say('x_l_' + ch.toLowerCase(), () => this.say('x_s_' + k.id, () => { const d = k.done; this.kb = null; d && d(); })); }
    } else {
      k.misses++; t.classList.add('bad'); setTimeout(() => t.classList.remove('bad'), 600); k.lock = true;
      setTimeout(() => { k.lock = false; this.boom('rgba(160,120,220,.8)', 'x_wrong_l', k.misses >= 2 ? () => { const ht = this.key.querySelector(`.x-tile[data-ch="${want}"]`); ht && ht.classList.add('hint'); this.seq(['x_hint', 'x_l_' + want.toLowerCase()]); } : null); }, 900);
    }
  },

  // ---------------- suit collection ----------------
  refreshCase() { if (!L.case) return; L.case.forEach(s => { const on = this.won.has(s.id); if (on && !s.f.visible) { s.f.visible = true; s.pop = 1; } s.q.visible = !on; }); drawCaseStrip(L, this.won); },
  seeCase(i) {
    this.close(); this.ctl.mission = null; this.ctl.refreshHUD();
    const api = this.ctl.api;
    if (i === undefined) { this.go('lab_case'); this.say('x_case'); return; }
    const s = L.case[i]; api.teleport(new THREE.Vector3(s.x, 1.6, -3.0), Math.PI, -.08); this.say('x_case');
  },
  caseTap(i) {
    const s = L.case[i]; if (!this.won.has(s.id)) { this.say('x_locked'); return; }
    this.save.wear = s.id; this.persist(); this.applyWear(s.id); this.ctl.sfx('zip'); this.say('x_wear');
  },
  applyWear(id) { const s = SUITS.find(x => x.id === id), v = $('#visor'); if (!v) return; v.style.setProperty('--glove', s ? s.glove : '#262626'); v.style.setProperty('--frame', s ? s.frame : '#f2c21b'); },

  // ---------------- per-frame ----------------
  update(dt, t) {
    if (!L.ready) return;
    if (!this._stocked) { this._stocked = true; this.restockShelf(); }
    for (const b of L.shelf) if (b.pop > 0) { b.pop = Math.max(0, b.pop - dt * 1.6); const k = 1 - b.pop; b.mesh.scale.setScalar(b.s * Math.max(.01, k + Math.sin(k * Math.PI) * .3)); b.mesh.position.y = b.home.y + Math.sin(k * Math.PI) * .08; }
    if (this.deliverT > 0) { this.deliverT = Math.max(0, (this.deliverAt - performance.now()) / 1000) || 0; const m = L.delivery.mesh; if (this.deliverT < .5) { m.scale.setScalar(L.delivery.s * Math.max(.01, this.deliverT / .5)); m.position.y = .955 + (.5 - Math.max(0, this.deliverT)) * .6; } if (this.deliverT <= 0) { this.deliverT = 0; paintBottle(L.delivery, null); m.scale.setScalar(L.delivery.s); m.position.y = .955; } }
    if (this.hlT > 0) { this.hlT -= dt; if (this.hlT <= 0) { this.hlT = 0; L.hl.visible = false; } }
    for (const b of L.shelf) if (b.fly) { b.fly -= dt * 2.2; b.mesh.position.x = b.home.x + (1 - Math.max(0, b.fly)) * .5; b.mesh.position.y = b.home.y + (1 - Math.max(0, b.fly)) * .15; b.mesh.scale.setScalar(Math.max(.01, b.fly) * b.s); if (b.fly <= 0) { b.fly = 0; b.mesh.visible = false; } }
    if (L.hl.visible) L.hl.scale.setScalar(1 + .12 * Math.sin(t * 6));
    const sy = 2.6; // v6: store always open L.shutter.position.y += (sy - L.shutter.position.y) * Math.min(1, dt * 3);
    if (this.stirT > 0) { this.stirT -= dt; const bk = L.beaker.g.position; const a = t * 9; L.rod.visible = true; L.rod.position.set(bk.x + Math.cos(a) * .05, bk.y + .2, bk.z + Math.sin(a) * .05); L.rod.rotation.set(Math.sin(a) * .25, 0, Math.cos(a) * .25); } else if (L.rod.visible) L.rod.visible = false;
    L.hotM.emissive.setHex(this.heatOn ? 0xff4a10 : 0); L.hotM.emissiveIntensity = this.heatOn ? .8 + .3 * Math.sin(t * 5) : 0;
    if (this.foamT > 0) { this.foamT = Math.max(0, this.foamT - dt * .45); const k = 1 - this.foamT, s = .3 + k * this.foamMax; L.foam.scale.set(1 + k * .2, s, 1 + k * .2); L.foam.position.y = .24 + s * .1; }
    if (this.blobsOn) L.blobs.forEach((b, i) => { const k = (t * .25 + i * .27) % 1; b.position.set(Math.sin(i * 2) * .05, .03 + Math.sin(k * Math.PI) * .2, Math.cos(i * 2) * .05); });
    if (this.crysT > 0) { this.crysT = Math.max(0, this.crysT - dt * .4); L.crys.scale.setScalar(Math.max(.01, 1 - this.crysT)); }
    // cheap culling: the partition hides the case from the main lab and the shelf from the changing zone
    const pz = this.ctl.api.controls.pos.z, front = pz > -7.6, back = pz < -4.9;
    if (L.case) for (const s of L.case) { const on = this.won.has(s.id); s.f.visible = on && front; s.q.visible = !on && front; }
    for (const b of L.shelf) if (b.item && !b.taken) b.mesh.visible = back;
    if (L.case) for (const s of L.case) if (s.pop) { s.pop = Math.max(0, s.pop - dt * 1.5); s.f.scale.setScalar(.92 * (1 - s.pop * .3)); }
  },
};
