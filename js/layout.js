// Floor plan (metres). x east, z south (entrance at z=0, galleries go north = -z).
// To remove a gallery: delete its entry here, its doors below, and its line in rooms/index.js.
export const LAYOUT = [
  { id: 'lobby',      x0: -9, x1: 9,  z0: -18, z1: 0,  h: 7.0, floor: 'terrazzo',  wall: 0xe8e4db, ceil: 0xefece6, hemi: [0xfff6e8, 0x6b6257, .55], env: .55 },
  { id: 'chernobyl',  x0: -9, x1: 9,  z0: -42, z1: -18, h: 5.6, floor: 'concrete:96',  wall: 0x505357, ceil: 0x2a2b2d, hemi: [0xd9e2ea, 0x2a2622, .3], env: .3 },
  { id: 'meltdowns',  x0: 9,  x1: 29, z0: -42, z1: -18, h: 5.2, floor: 'concrete:104', wall: 0x5e6367, ceil: 0x2a2b2d, hemi: [0xe8ecef, 0x302b26, .3], env: .3 },
  { id: 'situations', x0: 29, x1: 45, z0: -42, z1: -18, h: 4.6, floor: 'concrete:84',  wall: 0x3d4044, ceil: 0x252628, hemi: [0xdfe6ee, 0x221f1c, .26], env: .26 },
  { id: 'levels',     x0: 29, x1: 45, z0: -18, z1: 0,  h: 5.0, floor: 'concrete:150', wall: 0xeeece7, ceil: 0xe9e7e2, hemi: [0xffffff, 0x8a857c, .5], env: .5 },
  { id: 'suits',      x0: 9,  x1: 29, z0: -18, z1: 0,  h: 5.2, floor: 'concrete:112', wall: 0x7b7a74, ceil: 0x2c2c2c, hemi: [0xfff3e2, 0x3a342d, .3], env: .3 },
  { id: 'shop',       x0: -23, x1: -9, z0: -18, z1: 0, h: 4.2, floor: 'oak',      wall: 0xf3f1ec, ceil: 0xf1efea, hemi: [0xfffaf0, 0x8a7c68, .6], env: .6 },
  { id: 'alerts',     x0: -23, x1: -9, z0: -26, z1: -18, h: 4.4, floor: 'concrete:120', wall: 0xe6e3dc, ceil: 0x2a2b2d, hemi: [0xf4f1ea, 0x4a453e, .42], env: .42 },
  { id: 'masks',      x0: -23, x1: -9, z0: -34, z1: -26, h: 4.4, floor: 'concrete:92',  wall: 0x5a5c5f, ceil: 0x232426, hemi: [0xe6e9ee, 0x2a2622, .45], env: .45 },
  { id: 'vintage',    x0: -23, x1: -9, z0: -42, z1: -34, h: 4.4, floor: 'concrete:110', wall: 0x77736b, ceil: 0x2c2c2c, hemi: [0xfff1de, 0x3a342d, .32], env: .32 },
];
export const DOOR_H = 3.4;
export const DOORS = [
  { a: 'lobby', b: 'chernobyl', axis: 'z', at: -18, from: -2.5, to: 2.5 },
  { a: 'chernobyl', b: 'meltdowns', axis: 'x', at: 9, from: -32.5, to: -27.5 },
  { a: 'meltdowns', b: 'situations', axis: 'x', at: 29, from: -32, to: -28 },
  { a: 'situations', b: 'levels', axis: 'z', at: -18, from: 35, to: 39 },
  { a: 'levels', b: 'suits', axis: 'x', at: 29, from: -11, to: -7 },
  { a: 'suits', b: 'lobby', axis: 'x', at: 9, from: -5.5, to: -1.5 },
  { a: 'lobby', b: 'shop', axis: 'x', at: -9, from: -5.5, to: -1.5 },
  { a: 'shop', b: 'alerts', axis: 'z', at: -18, from: -12.4, to: -9.8 },
  { a: 'alerts', b: 'masks', axis: 'z', at: -26, from: -17.6, to: -14.4 },
  { a: 'masks', b: 'vintage', axis: 'z', at: -34, from: -17.6, to: -14.4 },
];
export const TOUR_ORDER = ['lobby', 'chernobyl', 'meltdowns', 'situations', 'levels', 'suits', 'shop', 'alerts', 'masks', 'vintage'];
export function roomAt(x, z, rooms = LAYOUT) { return rooms.find(r => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1); }
