import * as THREE from 'three';
import { M } from './materials.js';
import { LAYOUT, DOORS, DOOR_H } from './layout.js';
import { Batcher, B, WALL_T, planeUV, trackHead, audioMarker, placard, contactShadow } from './builders.js';
import { EX } from './data.js';

// Shared world registry
export const world = {
  rooms: [], colliders: [], buttons: [], tickers: [], exhibits: [], markers: [], anchors: [], stops: [], active: new Set(),
};

export function makeCtx(scene, room) {
  const root = new THREE.Group(); root.name = room.id; scene.add(root);
  const batch = new Batcher(), loose = [], occupied = [];
  const ctx = {
    room, root, occupied, shell: false, cx: (room.x0 + room.x1) / 2, cz: (room.z0 + room.z1) / 2,
    add(obj) { obj.updateMatrixWorld(true); if (!ctx.shell) { const b = new THREE.Box3().setFromObject(obj); if (!b.isEmpty()) occupied.push(b); } collectLoose(obj); batch.addObject(obj); return obj; },
    // Register a viewable exhibit
    exhibit(id, obj, { collide = true, pad = 0.05, light, lights, marker, stop, hitPad = 0.05 } = {}) {
      obj.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(obj);
      ctx.add(obj);
      world.exhibits.push({ id, room: room.id, box: box.clone().expandByScalar(hitPad), center: box.getCenter(new THREE.Vector3()) });
      if (collide) ctx.collider(box.min.x - pad, box.min.z - pad, box.max.x + pad, box.max.z + pad);
      for (const l of (lights || (light ? [light] : []))) ctx.light(l);
      if (marker) ctx.marker(id, ...marker);
      if (stop) ctx.stop(id, ...stop);
      return box;
    },
    exhibitBox(id, box) { world.exhibits.push({ id, room: room.id, box, center: box.getCenter(new THREE.Vector3()) }); },
    collider(x0, z0, x1, z1) { world.colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) }); },
    // Spot light anchor {pos:[x,y,z], target:[x,y,z], angle, intensity, fixture=true}
    light({ pos, target, angle = .42, intensity = 1, penumbra = .55, color = 0xfff1dc, fixture = true, dist = 0 }) {
      const p = new THREE.Vector3(...pos), t = new THREE.Vector3(...target);
      if (pos[1] == null || pos.length === 2) p.set(pos[0], room.h - .45, pos[1]);
      world.anchors.push({ pos: p, target: t, angle, intensity, penumbra, color: new THREE.Color(color), room: room.id, dist });
      if (fixture) ctx.add(trackHead(p, t, room.h));
    },
    marker(id, x, y, z, ry = 0) {
      const m = audioMarker(); m.position.set(x, y, z); m.rotation.y = ry; root.add(m);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(.082, .082, .012, 40), M.blackSatin()); plate.rotation.set(Math.PI / 2, 0, 0); plate.position.set(0, 0, -.007);
      const pg = new THREE.Group(); pg.position.copy(m.position); pg.rotation.copy(m.rotation); pg.add(plate); ctx.add(pg);
      m.position.add(new THREE.Vector3(0, 0, .0005).applyEuler(m.rotation));
      world.markers.push({ id, mesh: m, pos: m.position.clone(), box: new THREE.Box3().setFromCenterAndSize(m.position, new THREE.Vector3(.26, .26, .26)) });
    },
    // Wall/stand label that is also tappable; auto-adds audio marker beside it.
    label(id, x, y, z, ry = 0, opts = {}) {
      const p = placard(id, opts); p.position.set(x, y, z); p.rotation.set(-(opts.tilt || 0), ry, 0, 'YXZ');
      p.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(p).expandByScalar(.03);
      world.exhibits.push({ id, room: room.id, box, center: box.getCenter(new THREE.Vector3()), label: true });
      ctx.add(p); return p;
    },
    stop(id, x, z, lx, ly, lz) { world.stops.push({ id, room: room.id, pos: new THREE.Vector3(x, 1.6, z), look: new THREE.Vector3(lx, ly, lz) }); },
    shadow(x, z, r = .5, y = .003, sx = 1, ry = 0) { const s = contactShadow(r, sx); s.position.set(x, y, z); s.rotation.z = ry; ctx.add(s); },
    finish() {
      batch.flush(root);
      for (const m of loose) root.add(m);
      root.updateMatrixWorld(true);
    },
  };
  function collectLoose(obj) {
    const found = [];
    obj.traverse(m => { if (m.isMesh && m.userData.noBatch) found.push(m); });
    for (const m of found) { const c = new THREE.Mesh(m.geometry, m.material); c.matrixAutoUpdate = false; c.matrix.copy(m.matrixWorld); c.matrixWorld.copy(m.matrixWorld); c.renderOrder = 1; c.receiveShadow = true; loose.push(c); }
  }
  return ctx;
}

// Walls, floor, ceiling, doors for one room.
export function buildShell(ctx, activeIds) {
  ctx.shell = true; try { buildShellInner(ctx, activeIds); } finally { ctx.shell = false; }
}
function buildShellInner(ctx, activeIds) {
  const r = ctx.room, w = r.x1 - r.x0, d = r.z1 - r.z0, h = r.h;
  const fl = r.floor.startsWith('concrete') ? M.polishedConcrete(+r.floor.split(':')[1]) : r.floor === 'terrazzo' ? M.terrazzo() : M.oakFloor();
  const unit = r.floor === 'terrazzo' ? 1.6 : r.floor === 'oak' ? [1.0, 2.0] : 4;
  const fg = planeUV(w, d, ...(Array.isArray(unit) ? unit : [unit])); fg.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(fg, fl); floor.position.set(ctx.cx, 0, ctx.cz); floor.castShadow = false; ctx.add(floor);
  const cg = new THREE.PlaneGeometry(w, d); cg.rotateX(Math.PI / 2);
  const ceil = new THREE.Mesh(cg, M.ceiling(r.ceil)); ceil.position.set(ctx.cx, h, ctx.cz); ceil.castShadow = false; ctx.add(ceil);
  // ceiling track rails (lighting grid)
  if (r.id !== 'lobby') { const n = Math.max(2, Math.round(w / 4)); for (let i = 0; i < n; i++) { const x = r.x0 + (i + .5) * w / n; ctx.add(B(.04, .035, d - .6, M.blackSatin(), x, h - .02, ctx.cz)); } }
  const wm = M.wall(r.wall), skirt = M.blackSatin();
  const doors = DOORS.filter(dd => (dd.a === r.id || dd.b === r.id) && activeIds.has(dd.a) && activeIds.has(dd.b));
  const sides = [
    { axis: 'z', at: r.z0, inward: 1, from: r.x0, to: r.x1 }, { axis: 'z', at: r.z1, inward: -1, from: r.x0, to: r.x1 },
    { axis: 'x', at: r.x0, inward: 1, from: r.z0, to: r.z1 }, { axis: 'x', at: r.x1, inward: -1, from: r.z0, to: r.z1 },
  ];
  for (const s of sides) {
    const gaps = doors.filter(dd => dd.axis === s.axis && Math.abs(dd.at - s.at) < .01).map(dd => [dd.from, dd.to]).sort((a, b) => a[0] - b[0]);
    const segs = []; let cur = s.from;
    for (const [a, b] of gaps) { if (a > cur) segs.push([cur, a, 0, h]); segs.push([a, b, DOOR_H, h]); cur = b; }
    if (cur < s.to) segs.push([cur, s.to, 0, h]);
    const off = s.at + s.inward * WALL_T / 2;
    for (const [a, b, y0, y1] of segs) {
      const len = b - a, mid = (a + b) / 2, hh = y1 - y0;
      const wb = s.axis === 'z' ? B(len, hh, WALL_T, wm, mid, y0 + hh / 2, off, 0, 2.5) : B(WALL_T, hh, len, wm, off, y0 + hh / 2, mid, 0, 2.5);
      wb.castShadow = false; ctx.add(wb);
      if (y0 === 0) {
        const so = s.at + s.inward * (WALL_T + .004);
        ctx.add(s.axis === 'z' ? B(len, .07, .01, skirt, mid, .035, so) : B(.01, .07, len, skirt, so, .035, mid));
        if (s.axis === 'z') ctx.collider(a, s.at - (s.inward < 0 ? WALL_T : 0), b, s.at + (s.inward > 0 ? WALL_T : 0));
        else ctx.collider(s.at - (s.inward < 0 ? WALL_T : 0), a, s.at + (s.inward > 0 ? WALL_T : 0), b);
      }
    }
  }
  // Door casings (built once per door, by room 'a')
  for (const dd of doors) if (dd.a === r.id) {
    const fm = M.bronze(), T2 = WALL_T * 2 + .04, cw = .07;
    if (dd.axis === 'z') {
      for (const x of [dd.from, dd.to]) ctx.add(B(cw, DOOR_H, T2, fm, x + (x === dd.from ? -cw / 2 + .035 : cw / 2 - .035), DOOR_H / 2, dd.at));
      ctx.add(B(dd.to - dd.from + cw, cw, T2, fm, (dd.from + dd.to) / 2, DOOR_H + cw / 2 - .035, dd.at));
    } else {
      for (const z of [dd.from, dd.to]) ctx.add(B(T2, DOOR_H, cw, fm, dd.at, DOOR_H / 2, z + (z === dd.from ? -cw / 2 + .035 : cw / 2 - .035)));
      ctx.add(B(T2, cw, dd.to - dd.from + cw, fm, dd.at, DOOR_H + cw / 2 - .035, (dd.from + dd.to) / 2));
    }
  }
}

// Light pool: constant number of SpotLights reassigned to the nearest anchors (no shader recompiles).
export class LightPool {
  constructor(scene, n = 10, shadowN = 2, mobile = true) {
    this.lights = [];
    for (let i = 0; i < n; i++) {
      const l = new THREE.SpotLight(0xfff1dc, 0, 0, .4, .5, 2);
      l.castShadow = i < shadowN;
      if (l.castShadow) { l.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); l.shadow.bias = -.0004; l.shadow.normalBias = .02; l.shadow.radius = 4; l.shadow.camera.near = .5; l.shadow.camera.far = 12; }
      scene.add(l); scene.add(l.target); l.userData = { anchor: null, level: 0 };
      this.lights.push(l);
    }
    this.shadowN = shadowN; this.t = 0;
  }
  update(cam, dt, force = false) {
    this.t -= dt;
    if (this.t <= 0 || force) {
      this.t = .3;
      const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
      const cp = cam.position, scored = [];
      for (const a of world.anchors) {
        if (!world.active.has(a.room)) continue;
        const dx = a.target.x - cp.x, dz = a.target.z - cp.z, dist = Math.hypot(dx, dz);
        const dot = (dx * fwd.x + dz * fwd.z) / (dist + 1e-4);
        scored.push([dist * (dot < -.3 ? 1.8 : 1) - (a.room === world.current ? 5 : 0), a]);
      }
      scored.sort((x, y) => x[0] - y[0]);
      const wanted = scored.slice(0, this.lights.length).map(s => s[1]);
      const groups = [[this.lights.slice(0, this.shadowN), wanted.slice(0, this.shadowN)], [this.lights.slice(this.shadowN), wanted.slice(this.shadowN)]];
      for (const [ls, as] of groups) {
        const want = new Set(as);
        const target = l => l.userData.next !== undefined && l.userData.next !== null ? l.userData.next : l.userData.anchor;
        const held = new Set(ls.map(target).filter(a => a && want.has(a)));
        const free = ls.filter(l => !want.has(target(l)));
        for (const a of as) if (!held.has(a)) { const l = free.shift(); if (l) l.userData.next = a; }
        for (const l of free) if (l.userData.anchor) l.userData.next = '__off';
      }
    }
    for (const l of this.lights) {
      const u = l.userData;
      if (u.next) {
        u.level = Math.max(0, u.level - dt * 2.5);
        if (u.level <= 0) { u.anchor = u.next === '__off' ? null : u.next; u.next = null; if (u.anchor) this.apply(l, u.anchor); }
      } else if (u.anchor) u.level = Math.min(1, u.level + dt * 1.2);
      l.intensity = u.anchor ? u.anchor.intensity * LightPool.SCALE * u.level * u.level : 0;
    }
  }
  apply(l, a) {
    l.position.copy(a.pos); l.target.position.copy(a.target); l.target.updateMatrixWorld();
    l.angle = a.angle; l.penumbra = a.penumbra; l.color.copy(a.color); l.distance = a.dist || Math.max(9, a.pos.distanceTo(a.target) * 2.2 + 2);
    if (l.castShadow) { l.shadow.camera.far = a.pos.distanceTo(a.target) + 6; l.shadow.camera.updateProjectionMatrix(); LightPool.shadowDirty = true; }
  }
}
LightPool.SCALE = 72; LightPool.shadowDirty = true;
