import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { LAYOUT, DOORS, TOUR_ORDER, roomAt } from './layout.js';
import { world, makeCtx, buildShell, LightPool } from './world.js';
import { BUILDERS } from './rooms/index.js';
import { Controls } from './controls.js';
import { Narrator } from './audio.js';
import { ROOMS, EX } from './data.js';
import { ICON } from './icons.js';
import { setAniso } from './textures.js';
import { loadAssets, A } from './assets.js';
import { decorate, lobbyScreen } from './decor.js';
import { elevatorLobby } from './rooms/lab.js';
import { LabCtl } from './labctl.js';
import { Exp } from './expctl.js';
import { Sirens } from './sirens.js';
import { MaskStation } from './rooms/masks.js';
import { SIRENS, MASKS } from './data.js';

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
const loadState = $('#loadstate');
const step = (t) => { loadState.textContent = t; return new Promise(r => setTimeout(r, 0)); };

// ---------- Renderer ----------
const canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
const MAX_DPR = Math.min(window.devicePixelRatio || 1, isMobile ? 1.75 : 2);
let dpr = Math.min(MAX_DPR, isMobile ? 1.5 : 2);
renderer.setPixelRatio(dpr);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.22;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
setAniso(renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d0d0d);
const camera = new THREE.PerspectiveCamera(62, 1, .05, 80);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, .4); scene.add(hemi);
const pool = new LightPool(scene, isMobile ? 9 : 12, 2, isMobile);

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w < h ? 72 : 60; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200)); resize();

// ---------- Build world ----------
const activeRooms = LAYOUT.filter(r => BUILDERS[r.id]);
const activeIds = new Set(activeRooms.map(r => r.id));
const roomRoots = {};
const neighbors = {};
for (const r of activeRooms) neighbors[r.id] = new Set([r.id]);
for (const d of DOORS) if (activeIds.has(d.a) && activeIds.has(d.b)) { neighbors[d.a].add(d.b); neighbors[d.b].add(d.a); }

async function build() {
  await document.fonts.ready.catch(() => { });
  try { await Promise.all(['400 20px "EB Garamond"', 'italic 400 20px "EB Garamond"', '400 20px Inter', '600 20px Inter', '300 20px Inter'].map(f => document.fonts.load(f))); } catch (e) { }
  await step('Unpacking the collection…');
  await loadAssets(renderer, p => { loadState.textContent = `Unpacking the collection… ${Math.round(p * 100)}%`; });
  if (A.env) scene.environment = A.env;
  for (const r of activeRooms) {
    await step(`Installing ${ROOMS[r.id].name}…`);
    const ctx = makeCtx(scene, r);
    buildShell(ctx, activeIds);
    try { BUILDERS[r.id](ctx); } catch (e) { console.error('room build failed', r.id, e); }
    try { if (r.id === 'lobby') { lobbyScreen(ctx, -5.3, 2.7, -17.9, 0, 2.4); elevatorLobby(ctx); } if (r.id !== 'lab') decorate(ctx, activeIds); } catch (e) { console.error('decor failed', r.id, e); }
    ctx.finish(); roomRoots[r.id] = ctx.root;
    world.rooms.push(r);
  }
  LabCtl.attach({ Narrator, teleport, teleportToStop, controls, world }); Exp.attach(LabCtl);
  await step('Adjusting the lighting…');
  controls.setPose(new THREE.Vector3(0, 1.6, -2.2), 0, -.02);
  setRoom('lobby', true);
  pool.update(camera, 1, true);
  try { renderer.compile(scene, camera); } catch (e) { }
  renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera);
  loadState.textContent = '';
  $('#enter').disabled = false;
  window.__museumReady = true;
}

// ---------- Controls & state ----------
const controls = new Controls(camera, canvas, $('#stick'), $('#stick-knob'));
let currentRoom = null;
function setRoom(id, silent) {
  if (id === currentRoom) return; currentRoom = id; world.current = id;
  if (id !== 'alerts' && Sirens.id) Sirens.stop();
  window.__room = id; LabCtl.api && LabCtl.onRoom(id);
  world.active = neighbors[id];
  for (const [rid, root] of Object.entries(roomRoots)) root.visible = neighbors[id].has(rid);
  const r = activeRooms.find(x => x.id === id);
  hemi.color.setHex(r.hemi[0]); hemi.groundColor.setHex(r.hemi[1]); targetHemi = r.hemi[2]; targetEnv = r.env;
  const rn = $('#roomname'); rn.querySelector('.rn-title').textContent = ROOMS[id].name; rn.classList.add('show');
  const rab = $('#roomaudio'); rab.dataset.id = 'room_' + id; refreshAudioUI();
  if (!silent) { rab.classList.remove('pulse'); void rab.offsetWidth; rab.classList.add('pulse'); }
  clearTimeout(setRoom.t); setRoom.t = setTimeout(() => rn.classList.remove('show'), 6000);
  LightPool.shadowDirty = true;
}
let targetHemi = .4, targetEnv = .4; scene.environmentIntensity = .4;

// ---------- UI: room audio button, panel, nearby pill ----------
const hud = $('#hud');
const ra = document.createElement('button'); ra.id = 'roomaudio'; ra.className = 'roundbtn'; ra.setAttribute('aria-label', 'Play room introduction'); ra.innerHTML = ICON.speaker;
$('#roomname').after(ra);
ra.addEventListener('click', e => { e.stopPropagation(); Narrator.toggle(ra.dataset.id); });
$('#menubtn').innerHTML = ICON.home.replace('<svg', '<svg class="mapicon"');

const panel = $('#panel');
const pBody = panel.querySelector('.p-body');
const audioRow = document.createElement('div'); audioRow.className = 'p-audio';
audioRow.innerHTML = `<button class="bigplay" aria-label="Play narration"><svg class="ring" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" class="track"/><circle cx="32" cy="32" r="29" class="prog"/></svg><span class="ic"></span></button><button class="stopbtn" aria-label="Stop narration">${ICON.stop}</button>`;
panel.querySelector('.p-meta').after(audioRow);
let panelId = null;
function openPanel(id, autoplay = false) {
  const ex = EX[id]; if (!ex) return;
  panelId = id;
  panel.querySelector('.p-eyebrow').textContent = ROOMS[ex.room].name;
  panel.querySelector('.p-title').textContent = ex.title;
  panel.querySelector('.p-meta').textContent = ex.meta;
  pBody.innerHTML = ex.body.split('\n\n').map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
  panel.scrollTop = 0; panel.classList.add('show'); panel.setAttribute('aria-hidden', 'false');
  refreshAudioUI();
  if (autoplay) Narrator.play(id);
}
function closePanel() { panel.classList.remove('show'); panel.setAttribute('aria-hidden', 'true'); panelId = null; }
panel.querySelector('.close').innerHTML = ICON.close;
panel.querySelector('.close').addEventListener('click', closePanel);
audioRow.querySelector('.bigplay').addEventListener('click', () => panelId && Narrator.toggle(panelId));
audioRow.querySelector('.stopbtn').addEventListener('click', () => Narrator.stop());
panel.addEventListener('pointerdown', e => e.stopPropagation());

function refreshAudioUI() {
  const bp = audioRow.querySelector('.bigplay');
  const on = panelId && Narrator.playing(panelId);
  bp.querySelector('.ic').innerHTML = on ? ICON.pause : ICON.play; bp.classList.toggle('on', !!on);
  audioRow.querySelector('.stopbtn').classList.toggle('show', !!(panelId && Narrator.id === panelId));
  const rOn = Narrator.playing(ra.dataset.id); ra.innerHTML = rOn ? ICON.pause : ICON.speaker; ra.classList.toggle('on', rOn);
  for (const m of world.markers) m.mesh.scale.setScalar(Narrator.playing(m.id) ? 1.18 : 1);
}
Narrator.init();
Narrator.on((ev) => {
  if (ev === 'timeupdate') {
    const c = audioRow.querySelector('.prog'), L = 2 * Math.PI * 29;
    c.style.strokeDasharray = L; c.style.strokeDashoffset = panelId && Narrator.id === panelId ? L * (1 - Narrator.progress()) : L;
  } else refreshAudioUI();
  if (ev === 'ended' && tour.on) tour.onNarrationEnded();
});

const nearby = $('#nearby'); let nearbyId = null;
nearby.addEventListener('click', e => { e.stopPropagation(); if (nearbyId) openPanel(nearbyId); });
nearby.addEventListener('pointerdown', e => e.stopPropagation());

// ---------- Tap picking ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitV = new THREE.Vector3();
function pick(x, y) {
  ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  let best = null, bd = 9;
  for (const m of world.markers) { if (!world.active.has(roomOf(m.pos))) continue; if (ray.ray.intersectBox(m.box, hitV)) { const d = hitV.distanceTo(camera.position) - .4; if (d < bd) { bd = d; best = { type: 'audio', id: m.id }; } } }
  for (const e of world.exhibits) { if (!world.active.has(e.room)) continue; if (ray.ray.intersectBox(e.box, hitV)) { const d = hitV.distanceTo(camera.position) - (e.label ? .3 : 0); if (d < bd) { bd = d; best = { type: 'info', id: e.id }; } } }
  for (const b of world.buttons) { if (!world.active.has(b.room)) continue; if (ray.ray.intersectBox(b.box, hitV)) { const d = hitV.distanceTo(camera.position) - .35; if (d < bd) { bd = d; best = { type: 'button', b }; } } }
  return best;
}
const roomOf = p => (roomAt(p.x, p.z, activeRooms) || {}).id;
controls.onTap = (x, y) => {
  if (tour.on) return;
  const hit = pick(x, y);
  if (!hit) { closePanel(); return; }
  if (hit.type === 'button') { const b = hit.b; if (b.kind === 'siren') { Narrator.stop(); b.action(); const sd = SIRENS.find(x => x.id === b.id); if (Sirens.playing(b.id)) toast(sd.name, sd.icon); else hideToast(); } else b.action(); return; }
  if (EX[hit.id] && EX[hit.id].symbol) { Sirens.stop(); Narrator.play(hit.id); toast(EX[hit.id].title, null, hit.id); return; }
  if (hit.type === 'audio') { Narrator.toggle(hit.id); if (!panelId || panelId !== hit.id) openPanel(hit.id); }
  else openPanel(hit.id);
};

// ---------- Toast (big name card, no reading needed: speech plays too) ----------
const toastEl = document.createElement('div'); toastEl.id = 'toast'; document.body.appendChild(toastEl);
function toast(text, icon, symId) {
  toastEl.innerHTML = (icon ? `<i>${ICON[icon] || ''}</i>` : '') + (symId ? '<canvas width="96" height="96"></canvas>' : '') + `<span>${text}</span>`;
  if (symId) import('./symbols.js').then(({ drawSymbol }) => { const c = toastEl.querySelector('canvas'); if (c) { const k = SYM_KIND[symId]; drawSymbol(k, c.getContext('2d'), 96); } });
  toastEl.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(hideToast, icon === undefined || symId ? 4200 : 1e9);
}
function hideToast() { toastEl.classList.remove('show'); }
import('./data.js').then(d => { for (const s of d.SYMBOLS) SYM_KIND[s.id] = s.kind; });
const SYM_KIND = {};
Sirens.init(); Sirens.prewarm();
Sirens.on(() => { if (!Sirens.id || Sirens.el.paused) { if (toastEl.querySelector('i')) hideToast(); } });
Narrator.on((ev) => { if (ev === 'change' && Narrator.id && Sirens.id) Sirens.stop(); });
// Gas mask kiosk: arrow bar appears when standing at the turntable
const maskbar = document.createElement('div'); maskbar.id = 'maskbar';
maskbar.innerHTML = `<button class="mb-prev" aria-label="Previous mask">${ICON.prev}</button><div class="mb-name"><b></b><small></small></div><button class="mb-next" aria-label="Next mask">${ICON.next}</button>`;
document.body.appendChild(maskbar);
maskbar.addEventListener('pointerdown', e => e.stopPropagation());
maskbar.querySelector('.mb-prev').addEventListener('click', e => { e.stopPropagation(); MaskStation.prev(); });
maskbar.querySelector('.mb-next').addEventListener('click', e => { e.stopPropagation(); MaskStation.next(); });
const KIOSK = new THREE.Vector3(-12.9, 1.6, -30);
function updateMaskbar() {
  const m = MaskStation.current(); maskbar.querySelector('b').textContent = m.name; maskbar.querySelector('small').textContent = m.era;
  const near = currentRoom === 'masks' && Math.hypot(controls.pos.x - KIOSK.x, controls.pos.z - KIOSK.z) < 3.6 && !panelId && !tour.on;
  maskbar.classList.toggle('show', near);
}
MaskStation.onChange = (m, why) => {
  Sirens.stop(); Narrator.play(m.id); updateMaskbar();
  if (why === 'wall') { const st = world.stops.find(s => s.id === 'mk_station'); if (st) teleportToStop(st); }
};

// ---------- Menu & map ----------
const menu = $('#menu');
function openMenu() { menu.classList.add('show'); menu.setAttribute('aria-hidden', 'false'); }
function closeMenu() { menu.classList.remove('show'); menu.setAttribute('aria-hidden', 'true'); }
$('#menubtn').addEventListener('click', e => { e.stopPropagation(); openMenu(); });
$('#menubtn').addEventListener('pointerdown', e => e.stopPropagation());
menu.addEventListener('pointerdown', e => e.stopPropagation());
menu.querySelector('.m-close').addEventListener('click', closeMenu);
menu.addEventListener('click', e => { if (e.target === menu) closeMenu(); });
function buildMenu() {
  const list = $('#m-rooms'); list.innerHTML = '';
  const xs = activeRooms.flatMap(r => [r.x0, r.x1]), zs = activeRooms.flatMap(r => [r.z0, r.z1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
  let svg = `<svg viewBox="${minX - 1} ${minZ - 1} ${maxX - minX + 2} ${maxZ - minZ + 2}" class="plan">`;
  for (const r of activeRooms) {
    svg += `<g class="proom" data-room="${r.id}"><rect x="${r.x0 + .25}" y="${r.z0 + .25}" width="${r.x1 - r.x0 - .5}" height="${r.z1 - r.z0 - .5}" rx=".6"/>` +
      `<g transform="translate(${(r.x0 + r.x1) / 2 - 3.6} ${(r.z0 + r.z1) / 2 - 3.6}) scale(.3)" class="pico" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${ICON[ROOMS[r.id].icon].replace(/<\/?svg[^>]*>/g, '')}</g></g>`;
  }
  svg += `<circle id="youdot" r=".9" cx="0" cy="0"/></svg>`;
  $('#m-map').innerHTML = svg;
  $('#m-map').querySelectorAll('.proom').forEach(g => g.addEventListener('click', () => { jumpTo(g.dataset.room); closeMenu(); }));
  for (const id of TOUR_ORDER) {
    if (!activeIds.has(id)) continue;
    const b = document.createElement('button'); b.innerHTML = `<span class="mi">${ICON[ROOMS[id].icon]}</span><span><small>${ROOMS[id].short}</small>${ROOMS[id].name}</span>`;
    b.addEventListener('click', () => { jumpTo(id); closeMenu(); }); list.appendChild(b);
  }
  $('#tourbtn').innerHTML = `${ICON.tour}<span>Guided Tour</span>`;
}
function updateYouDot() { const d = document.getElementById('youdot'); if (d) { d.setAttribute('cx', controls.pos.x); d.setAttribute('cy', controls.pos.z); } }
function jumpTo(id) {
  if (tour.on) tour.end();
  const first = world.stops.find(s => s.room === id);
  const r = activeRooms.find(x => x.id === id);
  if (first) teleportToStop(first);
  else teleport(new THREE.Vector3((r.x0 + r.x1) / 2, 1.6, (r.z0 + r.z1) / 2), 0);
  closePanel();
}
// Smooth teleport: brief fade, arrive a step back, then glide gently into place
const glide = { on: false };
function teleport(pos, yaw, pitch = -.05, then) {
  const fade = $('#fade'); fade.classList.add('on'); controls.enabled = false;
  setTimeout(() => {
    const back = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(.9);
    const start = pos.clone().add(back);
    controls.setPose(start, yaw, pitch); controls.vel.set(0, 0);
    Object.assign(glide, { on: true, t: 0, from: start, to: pos.clone() });
    const r = roomAt(pos.x, pos.z, activeRooms); if (r) setRoom(r.id);
    LightPool.shadowDirty = true; pool.update(camera, 1, true);
    requestAnimationFrame(() => fade.classList.remove('on'));
    if (then) setTimeout(then, 500);
  }, 300);
}
function teleportToStop(st, then) { const yaw = Math.atan2(-(st.look.x - st.pos.x), -(st.look.z - st.pos.z)); teleport(st.pos, yaw, -.05, then); }
function updateGlide(dt) {
  if (!glide.on) return;
  glide.t = Math.min(1, glide.t + dt / .8); const k = 1 - Math.pow(1 - glide.t, 3);
  controls.pos.lerpVectors(glide.from, glide.to, k);
  if (glide.t >= 1) { glide.on = false; if (!tour.on) controls.enabled = true; }
}

// ---------- Floor-plan map (icon button) ----------
const mapov = $('#mapov');
$('#mapbtn').innerHTML = ICON.map;
mapov.querySelector('.mo-close').innerHTML = ICON.close;
function openMap() { buildMap(); mapov.classList.add('show'); mapov.setAttribute('aria-hidden', 'false'); updateMapYou(); }
function closeMap() { mapov.classList.remove('show'); mapov.setAttribute('aria-hidden', 'true'); }
$('#mapbtn').addEventListener('click', e => { e.stopPropagation(); openMap(); });
$('#mapbtn').addEventListener('pointerdown', e => e.stopPropagation());
mapov.addEventListener('pointerdown', e => e.stopPropagation());
mapov.addEventListener('click', e => { if (e.target === mapov) closeMap(); });
mapov.querySelector('.mo-close').addEventListener('click', closeMap);
let mapBuilt = false;
function buildMap() {
  if (mapBuilt) { mapov.querySelectorAll('.mroom').forEach(g => g.classList.toggle('here', g.dataset.room === currentRoom)); return; }
  mapBuilt = true;
  const xs = activeRooms.flatMap(r => [r.x0, r.x1]), zs = activeRooms.flatMap(r => [r.z0, r.z1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
  let svg = `<svg viewBox="${minX - .8} ${minZ - .8} ${maxX - minX + 1.6} ${maxZ - minZ + 1.6}" preserveAspectRatio="xMidYMid meet">`;
  for (const r of activeRooms) {
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    svg += `<g class="mroom${r.id === currentRoom ? ' here' : ''}" data-room="${r.id}"><rect x="${r.x0 + .15}" y="${r.z0 + .15}" width="${r.x1 - r.x0 - .3}" height="${r.z1 - r.z0 - .3}" rx=".5"/>` +
      `<g class="mico" transform="translate(${r.x0 + .8} ${r.z0 + .7}) scale(.12)" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICON[ROOMS[r.id].icon].replace(/<\/?svg[^>]*>/g, '')}</g>` +
      `<text x="${r.x0 + 4.0}" y="${r.z0 + 1.9}">${ROOMS[r.id].name}</text></g>`;
  }
  for (const d of DOORS) if (activeIds.has(d.a) && activeIds.has(d.b)) {
    svg += d.axis === 'z' ? `<rect x="${d.from}" y="${d.at - .3}" width="${d.to - d.from}" height=".6" fill="#f6f3ed"/>` : `<rect x="${d.at - .3}" y="${d.from}" width=".6" height="${d.to - d.from}" fill="#f6f3ed"/>`;
  }
  const seen = new Set();
  for (const e of world.exhibits) {
    if (!EX[e.id] || seen.has(e.id) || !world.stops.find(s => s.id === e.id)) continue; seen.add(e.id);
    const c = e.box.getCenter(new THREE.Vector3());
    svg += `<g class="mdot" data-ex="${e.id}"><title>${EX[e.id].title}</title><circle class="hit" cx="${c.x}" cy="${c.z}" r="1.1"/><circle class="v" cx="${c.x}" cy="${c.z}" r=".42"/></g>`;
  }
  svg += `<g id="mo-you"><path d="M0 0 L-1.6 -3.2 A3.6 3.6 0 0 1 1.6 -3.2 Z"/><circle r=".6"/></g></svg>`;
  $('#mo-map').innerHTML = svg;
  $('#mo-map').querySelectorAll('.mroom').forEach(g => g.addEventListener('click', () => { closeMap(); jumpTo(g.dataset.room); }));
  $('#mo-map').querySelectorAll('.mdot').forEach(g => g.addEventListener('click', ev => { ev.stopPropagation(); const st = world.stops.find(s => s.id === g.dataset.ex); closeMap(); if (tour.on) tour.end(); closePanel(); teleportToStop(st, () => openPanel(g.dataset.ex)); }));
}
function updateMapYou() {
  const y = document.getElementById('mo-you'); if (!y) return;
  y.setAttribute('transform', `translate(${controls.pos.x} ${controls.pos.z}) rotate(${-controls.yaw * 180 / Math.PI})`);
}

// ---------- Guided tour ----------
const doorPts = DOORS.filter(d => activeIds.has(d.a) && activeIds.has(d.b)).map(d => {
  const m = (d.from + d.to) / 2; return { a: d.a, b: d.b, p: d.axis === 'z' ? new THREE.Vector3(m, 1.6, d.at) : new THREE.Vector3(d.at, 1.6, m), axis: d.axis };
});
function roomPath(a, b) { // BFS over rooms
  const prev = { [a]: null }, q = [a];
  while (q.length) { const c = q.shift(); if (c === b) break; for (const n of neighbors[c]) if (!(n in prev)) { prev[n] = c; q.push(n); } }
  const path = []; let c = b; while (c && c !== a) { path.unshift(c); c = prev[c]; } return path;
}
const tour = {
  on: false, i: 0, path: [], phase: 'idle', wait: 0,
  stops() { return TOUR_ORDER.flatMap(r => world.stops.filter(s => s.room === r && EX[s.id])); },
  start(i = 0) { this.on = true; document.body.classList.add('touring'); $('#tourbar').classList.add('show'); controls.enabled = false; this.go(i); closeMenu(); },
  end() { this.on = false; this.phase = 'idle'; document.body.classList.remove('touring'); $('#tourbar').classList.remove('show'); controls.enabled = true; controls.tYaw = controls.yaw; controls.tPitch = controls.pitch; Narrator.stop(); closePanel(); },
  go(i) {
    const S = this.stops(); this.i = (i + S.length) % S.length; const s = S[this.i];
    Narrator.stop(); closePanel();
    const from = controls.pos.clone(), fr = roomOf(from) || s.room, pts = [from];
    let cur = fr;
    for (const nxt of roomPath(fr, s.room)) {
      const d = doorPts.find(d => (d.a === cur && d.b === nxt) || (d.b === cur && d.a === nxt));
      if (d) { const off = d.axis === 'z' ? new THREE.Vector3(0, 0, 1.2) : new THREE.Vector3(1.2, 0, 0); const sideA = roomAt(d.p.x + off.x, d.p.z + off.z, activeRooms); const toward = sideA && sideA.id === nxt ? 1 : -1; pts.push(d.p.clone().addScaledVector(off, -toward)); pts.push(d.p.clone().addScaledVector(off, toward)); }
      cur = nxt;
    }
    pts.push(s.pos.clone());
    this.path = pts; this.seg = 0; this.t = 0; this.phase = 'move'; this.stop = s;
    $('#tour-label').textContent = `${this.i + 1} / ${S.length} · ${EX[s.id].title}`;
  },
  update(dt) {
    if (!this.on) return;
    const sp = .95;
    if (this.phase === 'move') {
      const a = this.path[this.seg], b = this.path[this.seg + 1];
      if (!b) { this.phase = 'arrive'; return; }
      const L = a.distanceTo(b); this.t += dt * sp / Math.max(L, .01);
      const k = Math.min(1, this.t);
      controls.pos.lerpVectors(a, b, k);
      const ahead = this.path[this.seg + 2] && this.t > .7 ? this.path[this.seg + 2] : b;
      const isLast = this.seg + 1 === this.path.length - 1;
      const lookAt = isLast && L * (1 - k) < 2.5 ? this.stop.look : ahead;
      this.face(lookAt, dt, isLast ? 1.6 : 2.4);
      if (k >= 1) { this.seg++; this.t = 0; }
    } else if (this.phase === 'arrive') {
      this.face(this.stop.look, dt, 2);
      this.wait += dt;
      if (this.wait > 1.2) { this.wait = 0; this.phase = 'narrate'; openPanel(this.stop.id, true); }
    } else if (this.phase === 'narrate') { this.face(this.stop.look, dt, 2); }
    else if (this.phase === 'pause') { this.wait += dt; this.face(this.stop.look, dt, 2); if (this.wait > 2.5) { this.wait = 0; this.go(this.i + 1); } }
  },
  onNarrationEnded() { if (this.phase === 'narrate') { this.phase = 'pause'; this.wait = 0; } },
  face(p, dt, rate) {
    const dx = p.x - controls.pos.x, dz = p.z - controls.pos.z, dy = p.y - 1.6, d = Math.hypot(dx, dz);
    if (d < .05) return;
    let yaw = Math.atan2(-dx, -dz), cy = controls.yaw; while (yaw - cy > Math.PI) yaw -= 2 * Math.PI; while (yaw - cy < -Math.PI) yaw += 2 * Math.PI;
    const k = 1 - Math.exp(-dt * rate);
    controls.yaw = controls.tYaw = cy + (yaw - cy) * k;
    const pitch = Math.atan2(dy, d) * .8; controls.pitch = controls.tPitch = controls.pitch + (pitch - controls.pitch) * k;
  },
};
$('#tourbtn').addEventListener('click', () => { const S = tour.stops(); let best = 0, bd = 1e9; S.forEach((s, i) => { const d = s.pos.distanceTo(controls.pos); if (d < bd) { bd = d; best = i; } }); tour.start(bd < 6 ? best : 0); });
$('#tour-next').addEventListener('click', () => tour.go(tour.i + 1));
$('#tour-prev').addEventListener('click', () => tour.go(tour.i - 1));
$('#tour-end').addEventListener('click', () => tour.end());
$('#tourbar').addEventListener('pointerdown', e => e.stopPropagation());

// ---------- Enter ----------
$('#enter').addEventListener('click', () => {
  Narrator.unlock(); Sirens.unlock(); LabCtl.unlock();
  $('#intro').classList.add('gone');
  setTimeout(() => { $('#intro').style.display = 'none'; }, 1300);
  const rn = $('#roomname'); rn.classList.add('show'); clearTimeout(setRoom.t); setRoom.t = setTimeout(() => rn.classList.remove('show'), 7000);
  if (document.documentElement.requestFullscreen && !isMobile) document.documentElement.requestFullscreen().catch(() => { });
});

// ---------- Dust motes (very subtle drifting specks in the light) ----------
const motes = (() => {
  const N = isMobile ? 160 : 260, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 14; pos[i * 3 + 1] = .4 + Math.random() * 3.4; pos[i * 3 + 2] = (Math.random() - .5) * 14; seed[i] = Math.random() * 100; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,244,225,1)'); gr.addColorStop(1, 'rgba(255,244,225,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  const m = new THREE.PointsMaterial({ size: .035, map: new THREE.CanvasTexture(c), transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 5; scene.add(p);
  return { p, pos, seed, N, update(dt, t) {
    const cp = controls.pos;
    for (let i = 0; i < N; i++) { const k = i * 3, s = seed[i];
      pos[k] += Math.sin(t * .13 + s) * dt * .05; pos[k + 1] += Math.sin(t * .09 + s * 1.7) * dt * .03 - dt * .006; pos[k + 2] += Math.cos(t * .11 + s) * dt * .05;
      if (pos[k] - cp.x > 7) pos[k] -= 14; else if (cp.x - pos[k] > 7) pos[k] += 14;
      if (pos[k + 2] - cp.z > 7) pos[k + 2] -= 14; else if (cp.z - pos[k + 2] > 7) pos[k + 2] += 14;
      if (pos[k + 1] < .3) pos[k + 1] = 3.8; }
    g.attributes.position.needsUpdate = true;
  } };
})();

// ---------- Loop ----------
const clock = new THREE.Clock(); let acc = 0, frames = 0, lastPick = 0;
const fwd = new THREE.Vector3();
function nearbyCheck() {
  camera.getWorldDirection(fwd);
  let best = null, bs = 1e9;
  for (const e of world.exhibits) {
    if (e.room !== currentRoom || e.label) continue;
    const v = e.center.clone().sub(camera.position); const d = v.length(); if (d > 3.6) continue;
    const ang = v.normalize().dot(fwd); if (ang < .82) continue;
    const s = d * (2 - ang); if (s < bs) { bs = s; best = e; }
  }
  const id = best ? best.id : null;
  if (id !== nearbyId) { nearbyId = id; if (id) nearby.innerHTML = `<i>${ICON.info}</i>${EX[id].title}`; nearby.classList.toggle('show', !!id && !panelId); }
  else nearby.classList.toggle('show', !!id && !panelId);
}
function loop() {
  const dt = Math.min(clock.getDelta(), .1);
  tour.update(dt); updateGlide(dt); controls.update(dt);
  const r = roomAt(controls.pos.x, controls.pos.z, activeRooms); if (r) setRoom(r.id);
  hemi.intensity += (targetHemi - hemi.intensity) * Math.min(1, dt * 2);
  scene.environmentIntensity += (targetEnv - scene.environmentIntensity) * Math.min(1, dt * 2);
  pool.update(camera, dt);
  if (LightPool.shadowDirty) { renderer.shadowMap.needsUpdate = true; LightPool.shadowDirty = false; }
  const tnow = performance.now() / 1000;
  motes.update(dt, tnow); LabCtl.update(dt, tnow);
  for (const tk of world.tickers) { if (!world.active.has(tk.room)) continue; tk.acc += dt; if (tk.acc >= tk.every) { tk.acc = 0; tk.fn(tnow); } }
  if ((lastPick += dt) > .25) { lastPick = 0; nearbyCheck(); updateMaskbar(); updateYouDot(); if (mapov.classList.contains('show')) updateMapYou(); }
  renderer.render(scene, camera);
  // adaptive resolution
  acc += dt; frames++;
  if (acc > 2.5) {
    const ms = acc / frames * 1000; acc = 0; frames = 0;
    if (ms > 30 && dpr > 1) { dpr = Math.max(1, dpr - .25); renderer.setPixelRatio(dpr); resize(); }
    else if (ms < 17 && dpr < MAX_DPR) { dpr = Math.min(MAX_DPR, dpr + .25); renderer.setPixelRatio(dpr); resize(); }
    window.__fps = 1000 / ms;
  }
  requestAnimationFrame(loop);
}
buildMenu();
build().then(() => requestAnimationFrame(loop)).catch(e => { console.error(e); loadState.textContent = 'Could not load: ' + e.message; });

// Debug / test hooks
window.__museum = { Exp, LabCtl, Sirens, MaskStation, openMap, closeMap, teleport, controls, camera, world, tour, openPanel, jumpTo, Narrator, renderer, scene, setPose: (x, z, yaw, pitch = 0) => controls.setPose(new THREE.Vector3(x, 1.6, z), yaw, pitch) };
