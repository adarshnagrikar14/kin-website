// Game: state, rooms, camera, dragging, panel, briefs and photo.
{
const $ = i => document.getElementById(i), H = 2.7, KEY = 'stylist-v1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAMES = ['Living room', 'Bedroom', 'Kitchen', 'Study'], WN = ['back', 'left', 'front', 'right'];
const I = (t, x, z, r = 0, o = {}) => ({ t, x, z, r, ...o }), Wl = (t, w, u, o = {}) => ({ t, w, u, ...o });
const wl = (c, p = 'plain', c2 = c, p2 = p) => [{ c, p }, { c: c2, p: p2 }, { c, p }, { c: c2, p: p2 }];
const STARTERS = [
  { w: 6.6, d: 5.2, floor: 'herring', walls: wl('#f0c9b0', 'plain', '#2f7f7f', 'panel'), items: [I('rpersian', .1, .15), I('sofa3', 0, -1.9, 0, { a: '#d8573c', b: '#efb83f' }), I('coffee', .1, .1), I('jhoola', -2.45, .35, 90), I('armchair', 2.25, .25, -80, { a: '#efb83f' }), I('arcl', 1.75, -1.95), I('monst', -2.75, -2.05), I('sideb', 0, 0, 0, { x: 2.6, z: -2.3, skip: 1 }), I('vase', .22, .02, 0, { top: 1 }), I('bstack', -.12, .22, 20, { top: 1 }), I('dog', 1.2, 1.35, -35), I('rattan', .1, .1), Wl('artland', 0, 0, { v: 1.75 }), Wl('arch', 1, .2), Wl('sconce', 0, -1.35)] },
  { w: 5.6, d: 4.9, floor: 'oak', walls: wl('#6f9a94', 'leaf', '#e9dcc8'), items: [I('rborder', 0, .35, 0, { a: '#f3ddc3', b: '#8d3b4a', s: 1.15 }), I('bed2', 0, -1.2, 0, { a: '#8d3b4a', b: '#efb83f' }), I('night', -1.3, -2.1), I('night', 1.3, -2.1), I('tablel', -1.3, -2.1, 0, { top: 1 }), I('tablel', 1.3, -2.1, 0, { top: 1 }), I('bench', 0, .65, 0, { a: '#efb83f' }), I('palm', 2.3, -1.95), I('drawers', -2.5, 1.1, 90), I('mush', -2.5, 1.3, 0, { top: 1 }), Wl('wcurt', 1, .35, { a: '#f7efe0' }), Wl('clock', 0, 0, { v: 2 }), I('basket', 2.2, .9)] },
  { w: 6.2, d: 4.9, floor: 'checker', walls: wl('#f2d489', 'tile', '#f7ead0'), items: [I('kfridge', -2.65, -2.1), I('kbase', -1.68, -2.13, 0, { a: '#2f6f73' }), I('kstove', -.75, -2.13), I('ksink', .18, -2.13, 0, { a: '#2f6f73' }), I('kbase', 1.4, -2.13, 0, { a: '#2f6f73' }), Wl('khood', 0, -.75), Wl('kshelf', 0, .95), I('dining', .2, .5, 0), I('dchair', -.4, 1.25, 180), I('dchair', .8, 1.25, 180, { a: '#d8573c' }), I('dchair', -.4, -.25, 0, { a: '#d8573c' }), I('dchair', .8, -.25, 0), I('fruit', .2, .5, 0, { top: 1 }), I('tea', .85, .55, 25, { top: 1 }), I('tea', -1.7, -2.05, 0, { top: 1 }), I('pendant', .2, .5, 0, { a: '#d8573c' }), I('ficus', 2.6, -.9), Wl('window', 1, .4)] },
  { w: 5.2, d: 4.7, floor: 'terra', walls: wl('#36406b', 'plain', '#d98fa0', 'block'), items: [I('rdhurrie', .2, .3, 0, { s: .95 }), I('bookcase', -1.85, -2.1), I('bookcase', -.8, -2.1), I('desk', 1.2, -1.95), I('office', 1.2, -1.2, 180, { a: '#efb83f' }), I('laptop', 1.2, -1.9, 0, { top: 1 }), I('mush', .72, -2, 0, { top: 1 }), I('cane', -1.3, .3, 55), I('floorl', -2.15, -.6), I('side', -1.5, 1.35), I('tea', -1.5, 1.35, 30, { top: 1 }), I('cat', .7, .8, -20, { top: 1 }), Wl('art3', 0, 1.2, { v: 1.75 }), Wl('window', 1, -.1), I('snake', 2.2, -.9)] },
];
STARTERS.forEach(r => r.items = r.items.filter(i => !i.skip));
const COL = ['#d8573c', '#c23b32', '#8d3b4a', '#d98fa0', '#f0c9b0', '#f29a1f', '#efb83f', '#f3ddc3', '#f3ece0', '#f7f5f1', '#7a8b52', '#3f7d4a', '#8fc7c4', '#2f6f73', '#5b86b8', '#36406b', '#7b5a94', '#c79a63', '#9a6038', '#6b4331', '#b9bec4', '#8c8590', '#26232a'];
const LOOKS = {
  'Jaipur courtyard': [wl('#e8a08c', 'block', '#e07a5f'), 'athan', ['#8d3b4a', '#efb83f', '#2f6f73', '#f3ddc3']],
  'Monsoon verandah': [wl('#5f8a7a', 'leaf', '#e4e0cc'), 'terra', ['#f3ece0', '#3f7d4a', '#dcb06d', '#2f6f73']],
  'Nordic morning': [wl('#eeeae4', 'plain', '#cfdadb', 'panel'), 'white', ['#8fa9b5', '#f3ece0', '#d9b27c', '#8c8590']],
  'Seventies lounge': [wl('#d9893f', 'arch', '#6e3d2c'), 'walnut', ['#efb83f', '#7a8b52', '#b8562c', '#f3ddc3']],
  'Midnight hotel': [wl('#262c4d', 'panel', '#262c4d'), 'marble', ['#8d3b4a', '#c9973f', '#2f6f73', '#d98fa0']],
  'Gelato parlour': [wl('#f6c3cc', 'stripe', '#bfe0d6'), 'terrazzo', ['#ef8f7a', '#f7d27c', '#8fc7c4', '#f7efe0']],
  'Goa beach house': [wl('#fdf6e9', 'plain', '#3d8fb0'), 'white', ['#3d8fb0', '#f3ece0', '#efb83f', '#ef8f7a']],
  'Gallery loft': [wl('#f4f1ec', 'brick', '#f4f1ec'), 'concrete', ['#26232a', '#d8573c', '#b9bec4', '#efb83f']],
};
const TIMES = {
  Morning: { bg: ['#f6b79b', '#fbd9bd'], sky: ['#8ecbe8', '#fdebd0'], sun: '#fff0dc', si: .78, hemi: ['#fff6ee', '#e0b9a4'], hi: .5, lamp: 0, ink: '#2b1a33' },
  Afternoon: { bg: ['#79c6c4', '#b5e0d6'], sky: ['#4fa9de', '#d5effa'], sun: '#ffffff', si: .8, hemi: ['#ffffff', '#d3c4b4'], hi: .5, lamp: 0, ink: '#1f2140' },
  Sunset: { bg: ['#e8745a', '#f6b061'], sky: ['#d8607a', '#ffc76b'], sun: '#ffb878', si: .85, hemi: ['#ffd9c0', '#a8707a'], hi: .5, lamp: .55, ink: '#2b1020' },
  Night: { bg: ['#1f1a42', '#3b2d64'], sky: ['#141a42', '#3c4682'], sun: '#92a0ee', si: .28, hemi: ['#8f92dc', '#5b3f58'], hi: .55, lamp: 1, ink: '#f6ecff' },
};
const has = (r, tag, n = 1) => r.items.filter(i => (' ' + DEF[i.t].tag + ' ').includes(' ' + tag + ' ')).length >= n;
const seats = r => r.items.reduce((s, i) => s + (/seat/.test(DEF[i.t].tag) ? DEF[i.t].n || 1 : 0), 0);
const BRIEFS = [
  ['Meera wants a reading nook', 'She finishes three novels a week and has nowhere to sit.', [['An armchair', r => has(r, 'armchair')], ['A shelf full of books', r => has(r, 'books')], ['A lamp to read by', r => has(r, 'lamp')], ['Two plants', r => has(r, 'plant', 2)], ['A rug underfoot', r => has(r, 'rug')]]],
  ['Sunday lunch at the Fernandes’', 'Six people, one long table, a lot of opinions.', [['A dining table', r => has(r, 'dining')], ['Seats for six', r => seats(r) >= 6], ['A light hanging above', r => has(r, 'pendant')], ['Something on the table', r => has(r, 'tableware') || has(r, 'vase')], ['A wall that isn’t plain', r => r.walls.some(w => w.p != 'plain')]]],
  ['Kabir can’t sleep', 'He asked for soft light and nothing with a screen.', [['A bed', r => has(r, 'bed')], ['A bedside table on each side', r => has(r, 'bedside', 2)], ['Two small lamps', r => has(r, 'tlamp', 2)], ['Curtains on the window', r => has(r, 'curtain')], ['No TV or laptop', r => r.items.length > 2 && !has(r, 'tv') && !has(r, 'laptop')]]],
  ['The Iyers are hosting a festival', 'Forty guests, one evening. Make it glow.', [['A toran or string lights', r => has(r, 'festive')], ['Flames: a samai or candles', r => has(r, 'diya')], ['A brass urli', r => has(r, 'urli')], ['Three cushions, poufs or floor seats', r => has(r, 'cushion', 3)], ['Set the time to sunset or night', () => /Sun|Nig/.test(S.time)]]],
  ['Zoya is allergic to beige', 'A painter who wants every wall to say something.', [['Three pieces of art', r => has(r, 'art', 3)], ['A patterned rug', r => has(r, 'pattern')], ['Two different wall colours', r => new Set(r.walls.map(w => w.c)).size > 1], ['Wallpaper somewhere', r => r.walls.some(w => w.p != 'plain')], ['An easel or a record player', r => r.items.some(i => i.t == 'easel' || i.t == 'record')]]],
  ['Biscuit the cat has moved in', 'Her humans are allowed to stay.', [['A sleeping cat', r => has(r, 'cat')], ['A sofa to shed on', r => has(r, 'sofa')], ['A window to stare out of', r => has(r, 'window')], ['A basket', r => has(r, 'basket')], ['Three plants, up high or down low', r => has(r, 'plant', 3)]]],
];

/* ---------- state ---------- */
const clone = o => JSON.parse(JSON.stringify(o));
const fresh = () => ({ rooms: clone(STARTERS), cur: 0, time: 'Morning', lamps: true, done: [] });
let S = fresh(), hist = [], hp = -1, sel = null, tab = 'Furniture', cat = 'Seating', q = '', wallSel = -1, part = 'a', sheet = 1, lastTab = 'Furniture', lastOpen = 1, finding = false, taught = 0;
const okState = s => s && Array.isArray(s.rooms) && s.rooms.length == 4 && s.rooms.every(r => r.items.every(i => DEF[i.t]) && FLOORS[r.floor]) && TIMES[s.time];

/* ---------- scene ---------- */
const canvas = $('view'), R = new T.WebGLRenderer({ canvas, antialias: true });
R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 120);
const bgc = document.createElement('canvas'); bgc.width = 4; bgc.height = 256; const bgTex = new T.CanvasTexture(bgc); bgTex.encoding = T.sRGBEncoding; scene.background = bgTex;
const hemi = new T.HemisphereLight(), sun = new T.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .025; sun.shadow.bias = -.0004; sun.shadow.radius = 5;
scene.add(hemi, sun, sun.target);
const pool = Array.from({ length: 6 }, () => { const l = new T.PointLight('#ffb060', 0, 4.6, 1.6); scene.add(l); return l; });
const blob = canvasTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 6, 32, 32, 32); g.addColorStop(0, 'rgba(30,10,30,1)'); g.addColorStop(.55, 'rgba(30,10,30,.55)'); g.addColorStop(1, 'rgba(30,10,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const blobM = new T.MeshBasicMaterial({ map: blob, transparent: true, opacity: .3, depthWrite: false }), slabM = new T.MeshBasicMaterial({ map: blob, transparent: true, opacity: .34, depthWrite: false });
const edgeM = M('#fbf6f0'), selM = new T.MeshBasicMaterial({ color: '#d8432a' });
const rooms = NAMES.map((n, i) => { const g = new T.Group(); g.position.set((i % 2 - .5) * 9.4, 0, ((i / 2 | 0) - .5) * 9.4); scene.add(g); return { g, walls: [], objs: [] }; });
const off = i => rooms[i].g.position;
const home = () => S.cur == 4, room = () => S.rooms[S.cur], RR = () => rooms[S.cur];
const wallLen = (r, w) => w % 2 ? r.d : r.w;
let dirty = 2;

function buildShell(i) {
  const r = S.rooms[i], o = rooms[i];
  o.shell && o.g.remove(o.shell); const keep = o.walls.map(w => w.userData.items?.children.slice() || []); o.walls.forEach(w => o.g.remove(w));
  const s = o.shell = new T.Group(); o.g.add(s);
  const sl = new T.Mesh(new T.PlaneGeometry(r.w * 1.35 + .6, r.d * 1.35 + .6), slabM); sl.rotation.x = -PI / 2; sl.position.y = -.235; s.add(sl);
  const base = new T.Mesh(new T.BoxGeometry(r.w + .24, .22, r.d + .24), edgeM); base.position.y = -.115; base.receiveShadow = true; s.add(base);
  const ft = floorTile(r.floor), k = FLOORS[r.floor][1]; ft.repeat.set(r.w / k, r.d / k);
  const f = o.floor = new T.Mesh(new T.PlaneGeometry(r.w, r.d), new T.MeshStandardMaterial({ map: ft, roughness: r.floor == 'marble' ? .3 : .7 })); f.rotation.x = -PI / 2; f.receiveShadow = true; s.add(f);
  o.walls = [0, 1, 2, 3].map(w => {
    const g = new T.Group(), L0 = wallLen(r, w), p = r.walls[w], ry = w * PI / 2;
    const n = w % 2 ? r.w / 2 : r.d / 2; g.rotation.y = ry; g.position.set(-Math.sin(ry) * n, 0, -Math.cos(ry) * n);
    const b = new T.Mesh(new T.BoxGeometry(L0 + (w % 2 ? 0 : .24), H, .12), edgeM); b.position.set(0, H / 2, -.062); b.castShadow = b.receiveShadow = true; g.add(b);
    const wt = wallTile(p.p, p.c), t = WALLS[p.p][1]; wt.repeat.set(L0 / t, H / t);
    const m = new T.Mesh(new T.PlaneGeometry(L0, H), new T.MeshStandardMaterial({ map: wt, roughness: .92 })); m.position.y = H / 2; m.receiveShadow = true; m.userData.wall = w; g.add(m); g.userData.face = m;
    const sk = new T.Mesh(new T.BoxGeometry(L0, .1, .025), edgeM); sk.position.set(0, .05, .012); sk.receiveShadow = true; g.add(sk);
    const it = new T.Group(); g.add(it); g.userData.items = it; (keep[w] || []).forEach(c => it.add(c)); o.g.add(g); return g;
  });
}
function mount(i, it, pop) {
  const o = rooms[i], d = DEF[it.t], g = buildItem(it.t, it.a, it.b); g.userData.it = it; it.s ||= 1; it.r = ((it.r || 0) + 360) % 360;
  if (d.k == 'floor') { const b = g.userData.box, sz = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), m = new T.Mesh(new T.PlaneGeometry(sz.x * 1.35 + .1, sz.z * 1.35 + .1), blobM); m.rotation.x = -PI / 2; m.position.set(c.x, .019, c.z); m.userData.blob = 1; g.add(m); }
  (d.k == 'wall' ? o.walls[it.w ??= 0].userData.items : o.g).add(g); o.objs.push(g); place(i, g);
  if (pop && !calm) { g.userData.pop = performance.now(); } return g;
}
function place(i, g) {
  const r = S.rooms[i], it = g.userData.it, d = DEF[it.t]; g.scale.setScalar(it.s);
  if (d.k == 'wall') {
    const L0 = wallLen(r, it.w), b = g.userData.box, hw = Math.max(-b.min.x, b.max.x) * it.s; it.v ??= d.v; it.u = clamp(it.u || 0, -L0 / 2 + hw, L0 / 2 - hw);
    it.v = d.fix ? -b.min.y * it.s : clamp(it.v, -b.min.y * it.s, H - b.max.y * it.s); g.position.set(it.u, it.v, .004); const par = rooms[i].walls[it.w].userData.items; if (g.parent != par) par.add(g); return;
  }
  const a = it.r * PI / 180, b = g.userData.box, c = Math.cos(a), s = Math.sin(a); let x0 = 9, x1 = -9, z0 = 9, z1 = -9;
  for (const X of [b.min.x, b.max.x]) for (const Z of [b.min.z, b.max.z]) { const x = (X * c + Z * s) * it.s, z = (-X * s + Z * c) * it.s; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  it.x = clamp(it.x, -r.w / 2 - x0 + .03, r.w / 2 - x1 - .03); it.z = clamp(it.z, -r.d / 2 - z0 + .03, r.d / 2 - z1 - .03); g.userData.foot = [x0, x1, z0, z1];
  let y = 0; if (d.k == 'ceil') y = H * (1 - it.s); if (d.k == 'top') y = it.y || 0; if (d.k == 'rug') y = .004 + r.items.filter(k => DEF[k.t].k == 'rug').indexOf(it) * .004;
  g.position.set(it.x, y, it.z); g.rotation.y = a;
}
const clamp = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v));
const ray = new T.Raycaster(), V = (x, y, z) => new T.Vector3(x, y, z);
// height of whatever solid surface lies under a point; used for things that stand on furniture
function under(i, x, z, from, skip) {
  rooms[i].g.updateMatrixWorld(true); ray.set(V(x, from, z).add(off(i)), V(0, -1, 0));
  const hs = ray.intersectObjects(rooms[i].objs.filter(o => o != skip && DEF[o.userData.it.t].k == 'floor'), true).filter(h => !h.object.userData.blob && h.face.normal.clone().transformDirection(h.object.matrixWorld).y > .6);
  return hs.length ? hs[0].point.y : 0;
}
function buildRoom(i) {
  rooms[i].objs.forEach(o => o.removeFromParent()); rooms[i].objs = []; buildShell(i);
  const its = S.rooms[i].items; its.filter(t => DEF[t.t].k != 'top').forEach(t => mount(i, t));
  its.filter(t => DEF[t.t].k == 'top').forEach(t => { if (t.top) { delete t.top; t.y = under(i, t.x, t.z, 2, null); } mount(i, t); });
}
const buildAll = () => { [0, 1, 2, 3].forEach(buildRoom); select(null); light2(); dirty = 2; };

/* ---------- light ---------- */
function light2() {
  const t = TIMES[S.time], x = bgc.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, t.bg[0]); g.addColorStop(1, t.bg[1]); x.fillStyle = g; x.fillRect(0, 0, 4, 256); bgTex.needsUpdate = true;
  const y = skyCanvas.getContext('2d'), h = y.createLinearGradient(0, 0, 0, 128); h.addColorStop(0, t.sky[0]); h.addColorStop(1, t.sky[1]); y.fillStyle = h; y.fillRect(0, 0, 64, 128);
  if (S.time == 'Night') { y.fillStyle = '#fff'; seed = 3; for (let i = 0; i < 16; i++) y.fillRect(rnd() * 64, rnd() * 80, 1, 1); y.fillStyle = '#fdf3cf'; y.beginPath(); y.arc(46, 26, 6, 0, 7); y.fill(); } else { y.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b, c] of [[14, 40, 7], [22, 37, 9], [31, 41, 7], [48, 66, 6], [55, 64, 7]]) { y.beginPath(); y.ellipse(a, b, c, c * .55, 0, 0, 7); y.fill(); } }
  skyTex.needsUpdate = true; hemi.color.set(t.hemi[0]); hemi.groundColor.set(t.hemi[1]); hemi.intensity = t.hi; sun.color.set(t.sun); sun.intensity = t.si;
  document.documentElement.style.setProperty('--sky', t.bg[0]); document.documentElement.style.setProperty('--sky2', t.bg[1]); document.documentElement.style.setProperty('--skyink', t.ink);
  const on = S.lamps ? Math.max(t.lamp, .22) : 0; for (const m of glows.values()) m.emissiveIntensity = on * .85; lamps(); dirty = 2;
}
function lamps() {
  const on = S.lamps ? TIMES[S.time].lamp : 0, L1 = []; scene.updateMatrixWorld(true);
  (home() ? rooms : [RR()]).forEach(o => { let n = 0; for (const g of o.objs) for (const l of g.userData.lights || []) if (!home() || n++ < 1) L1.push([g.localToWorld(V(l[0], l[1], l[2])), l[3] * g.userData.it.s]); });
  L1.sort((a, b) => b[1] - a[1]); pool.forEach((p, i) => { const l = L1[i]; p.intensity = l ? on * l[1] * 1.7 : 0; if (l) p.position.copy(l[0]); });
}

/* ---------- camera ---------- */
const view = { az: .74, el: .6, zoom: 1, tx: 0, tz: 0, r: 0, cx: 0, cy: 0, saz: null }; const target = V(0, 0, 0);
function aim(aspect, snap) {
  const h = home(), r = h ? { w: 15.6, d: 14.6 } : room(), c = h ? V(0, 0, 0) : off(S.cur), k = snap || calm ? 1 : .16;
  const fw = V(-Math.sin(view.az) * Math.cos(view.el), -Math.sin(view.el), -Math.cos(view.az) * Math.cos(view.el)), rt = V(Math.cos(view.az), 0, -Math.sin(view.az)), up = rt.clone().cross(fw), tv = Math.tan(cam.fov * PI / 360), th = tv * aspect; let d = 4, ty = h ? .2 : .72;
  const P = [], vis = [0, 1, 2, 3].filter(j => -Math.sin(j * PI / 2) * fw.x - Math.cos(j * PI / 2) * fw.z > .06);
  for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [-.2, H]) { if (y > 0 && !h && !vis.some(j => j == 0 && z < 0 || j == 1 && x < 0 || j == 2 && z > 0 || j == 3 && x > 0)) continue; const p = V(x * r.w / 2, y - ty, z * r.d / 2); P.push([p.dot(rt), p.dot(up), p.dot(fw)]); }
  // find the distance at which the room just fills the view, and where its middle falls
  let cx = 0, cy = 0; d = 20; for (let n = 0; n < 6; n++) { const X = P.map(p => p[0] / ((d + p[2]) * th)), Y = P.map(p => p[1] / ((d + p[2]) * tv)), a = Math.min(...X), b = Math.max(...X), e = Math.min(...Y), f = Math.max(...Y); cx = (a + b) / 2; cy = (e + f) / 2; d *= Math.max((b - a) / 2, (f - e) / 2) / .95; }
  d *= view.zoom; view.cx += (cx - view.cx) * k; view.cy += (cy - view.cy) * k; view.r = view.r ? view.r + (d - view.r) * k : d; const g = V(c.x + view.tx, ty, c.z + view.tz); target.lerp(g, k);
  const moving = Math.abs(cx - view.cx) + Math.abs(cy - view.cy) > .004 || Math.abs(d - view.r) > .01 || target.distanceTo(g) > .005; cam.aspect = aspect; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] += view.cx; cam.projectionMatrix.elements[9] += view.cy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.position.copy(target).addScaledVector(fw, -view.r); cam.lookAt(target);
  const want = Math.floor(view.az / (PI / 2)) * PI / 2 + .95; view.saz ??= want; view.saz += (want - view.saz) * (snap || calm ? 1 : .12); const sm = Math.abs(want - view.saz) > .01;
  sun.target.position.copy(c); sun.position.set(c.x + Math.sin(view.saz) * 9, 10, c.z + Math.cos(view.saz) * 9); const e = h ? 12 : 5.6, sc = sun.shadow.camera; if (sc.right != e) { sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.near = 1; sc.far = 40; sc.updateProjectionMatrix(); }
  rooms.forEach((o, i) => { o.g.visible = h || i == S.cur; o.walls.forEach((w, j) => { const a = j * PI / 2; w.visible = Math.sin(a) * -fw.x + Math.cos(a) * -fw.z > .06; }); });
  return moving || sm;
}
function frame2(now) {
  requestAnimationFrame(frame2); let pop = false;
  for (const o of rooms) for (const g of o.objs) if (g.userData.pop) { const t = (now - g.userData.pop) / 280; if (t >= 1) { g.userData.pop = 0; g.scale.setScalar(g.userData.it.s); } else { g.scale.setScalar(g.userData.it.s * (.6 + .4 * (1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2)))); } pop = true; }
  if (!dirty && !pop) return; const b = $('stage'), w = b.clientWidth, h = b.clientHeight; if (!w || !h) return;
  const moving = aim(w / h); R.render(scene, cam); dirty = moving || pop ? 2 : dirty - 1;
}
function size() { const b = $('stage'); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(b.clientWidth, b.clientHeight, false); if (rooms[0].floor && b.clientHeight) { aim(b.clientWidth / b.clientHeight); R.render(scene, cam); } dirty = 2; }

/* ---------- selecting and history ---------- */
let mark = null;
function outline() {
  mark?.removeFromParent(); mark = null; if (!sel) return; const it = sel.userData.it, b = sel.userData.box, wall = DEF[it.t].k == 'wall', q = .03 / it.s, p = .05, x0 = b.min.x - p, x1 = b.max.x + p; mark = new T.Group(); mark.userData.blob = 1;
  const bar2 = (w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), selM); m.position.set(x, y, z); m.userData.blob = 1; mark.add(m); };
  if (wall) { const a = b.min.y - p, c = b.max.y + p; for (const y of [a, c]) bar2(x1 - x0 + q, q, q, (x0 + x1) / 2, y, .02); for (const x of [x0, x1]) bar2(q, c - a, q, x, (a + c) / 2, .02); }
  else { const y = DEF[it.t].k == 'ceil' ? b.min.y : .025, a = b.min.z - p, c = b.max.z + p; for (const z of [a, c]) bar2(x1 - x0 + q, q * .5, q, (x0 + x1) / 2, y, z); for (const x of [x0, x1]) bar2(q, q * .5, c - a, x, y, (a + c) / 2); }
  sel.add(mark);
}
function select(g) { sel = g; outline(); $('bar').hidden = !g; $('tabs').hidden = !!g; if (g) { $('bturn').disabled = DEF[g.userData.it.t].k == 'wall'; } if (tab == 'Edit') { if (g) panel(); else { tab = lastTab; if (sheet && !lastOpen) sheet = 0; panel(); lay(); } } hint(); dirty = 2; }
function store() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } window.claude?.hot?.snapshot?.(() => clone(S)); }
function commit() { hist.splice(hp + 1); hist.push(JSON.stringify(S.rooms)); if (hist.length > 80) hist.shift(); hp = hist.length - 1; btns(); store(); lamps(); check(); dirty = 2; }
function step(n) { if (!hist[hp + n]) return; hp += n; S.rooms = JSON.parse(hist[hp]); buildAll(); btns(); store(); check(); if (tab != 'Furniture') panel(); }
const btns = () => { $('undo').disabled = hp <= 0; $('redo').disabled = hp >= hist.length - 1; };
let tt; const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 3200); };
function check() { if (home()) return; BRIEFS.forEach((b, i) => { if (!S.done.includes(i) && b[2].every(n => n[1](room()))) { S.done.push(i); store(); toast('Brief complete: ' + b[0]); } }); if (tab == 'Briefs') panel(); }

/* ---------- actions ---------- */
function addItem(id, at) {
  if (home()) { toast('Pick a room first, then add furniture.'); return; }
  const d = DEF[id], r = room(), i = S.cur, it = { t: id, r: 0, s: 1, x: 0, z: 0 }; r.items.push(it); let g;
  if (d.k == 'wall') { const vis = [0, 1, 2, 3].filter(w => RR().walls[w].visible); it.w = vis[0] ?? 0; g = mount(i, it, 1); let best = 1e9; const hw = g.userData.box.max.x; for (const w of vis) for (let u = 0; u < wallLen(r, w) / 2 - hw; u += .15) for (const s of [1, -1]) { let c = u + w * .01; for (const o of RR().objs) { const k = o.userData.it; if (o != g && DEF[k.t].k == 'wall' && k.w == w) { const ov = hw + o.userData.box.max.x * k.s + .08 - Math.abs(k.u - u * s); if (ov > 0) c += 5 + ov; } } if (c < best) { best = c; it.w = w; it.u = u * s; } } place(i, g); }
  else {
    if (d.k == 'top') { const taken = RR().objs.filter(o => DEF[o.userData.it.t].k == 'top'), t = RR().objs.filter(o => DEF[o.userData.it.t].surf); let ok = 0; for (const o of t) { for (const [dx, dz] of [[0, 0], [.32, 0], [-.32, 0], [.55, 0], [-.55, 0]]) { const p = o.localToWorld(V(dx, 0, dz)).sub(off(i)); if (Math.abs(dx) < o.userData.box.max.x - .12 && !taken.some(k => Math.hypot(k.position.x - p.x, k.position.z - p.z) < .28)) { it.x = p.x; it.z = p.z; it.y = under(i, p.x, p.z, 2); ok = 1; break; } } if (ok) break; } }
    g = mount(i, it, 1);
    if (d.k == 'floor' || d.k == 'top' && !it.y) {
      const f = g.userData.foot, pz = d.back ? -r.d / 2 : .6; let best = 1e9, bx = 0, bz = 0; if (d.back && RR().walls[1].visible && !RR().walls[0].visible) { it.r = 90; place(i, g); }
      for (let x = -r.w / 2; x <= r.w / 2; x += .22) for (let z = -r.d / 2; z <= r.d / 2; z += .22) { const X = clamp(x, -r.w / 2 - f[0], r.w / 2 - f[1]), Z = clamp(z, -r.d / 2 - f[2], r.d / 2 - f[3]); let c = Math.hypot(X * .6, Z - pz); for (const o of RR().objs) { const k = o.userData, e = k.foot, dk = DEF[k.it.t].k; if (o == g || !e || dk == 'rug' || dk == 'ceil') continue; const ox = Math.min(X + f[1], k.it.x + e[1]) - Math.max(X + f[0], k.it.x + e[0]), oz = Math.min(Z + f[3], k.it.z + e[3]) - Math.max(Z + f[2], k.it.z + e[2]); if (ox > 0 && oz > 0) c += 6 + ox * oz * 9; } if (c < best) { best = c; bx = X; bz = Z; } }
      it.x = bx; it.z = bz; place(i, g);
    }
  }
  light2(); select(g); if (!at) commit(); return g;
}
const riders = g => { const f = g.userData.foot, k = g.userData.it; return DEF[k.t].k == 'floor' ? RR().objs.filter(o => { const t = o.userData.it; return DEF[t.t].k == 'top' && (t.y || 0) > .05 && t.x > k.x + f[0] && t.x < k.x + f[1] && t.z > k.z + f[2] && t.z < k.z + f[3]; }) : []; };
function turn(deg) { const it = sel.userData.it, old = it.r, rd = riders(sel).map(o => [o, o.userData.it.x - it.x, o.userData.it.z - it.z]); it.r = ((deg % 360) + 360) % 360; place(S.cur, sel); const a = (it.r - old) * PI / 180; rd.forEach(([o, x, z]) => { const k = o.userData.it; k.x = it.x + x * Math.cos(a) + z * Math.sin(a); k.z = it.z - x * Math.sin(a) + z * Math.cos(a); k.r = (k.r + it.r - old + 360) % 360; place(S.cur, o); }); dirty = 2; }
function remove() { const g = sel, rd = riders(g); room().items.splice(room().items.indexOf(g.userData.it), 1); RR().objs.splice(RR().objs.indexOf(g), 1); select(null); g.removeFromParent(); rd.forEach(o => { const k = o.userData.it; k.y = under(S.cur, k.x, k.z, 2); place(S.cur, o); }); commit(); }
function copy() { const n = clone(sel.userData.it); if (n.w != null) n.u += .5; else { n.x += .45; n.z += .3; if (DEF[n.t].k == 'top') n.y = under(S.cur, n.x, n.z, 2); } room().items.push(n); select(mount(S.cur, n, 1)); light2(); commit(); }
function recolour(c, done) { const it = sel.userData.it, i = S.cur; it[part] = c; swap(i, sel); light2(); if (done) commit(); }
function swap(i, g) { const it = g.userData.it, o = rooms[i], s = g == sel; g.removeFromParent(); o.objs.splice(o.objs.indexOf(g), 1); const n = mount(i, it); if (s) { sel = n; outline(); } dirty = 2; }
function goto(i) { select(null); S.cur = i; fit(); if (i == 4) { sheet = 0; lay(); } tabsRooms(); lamps(); store(); if (tab != 'Furniture') panel(); hint(); dirty = 2; }
const hint = () => { $('hint').hidden = taught > 1 && !home() || sheet == 2 || view.zoom < .9; $('hint').textContent = home() ? 'Tap a room to step inside.' : sel ? 'Drag it into place.' : 'Tap a piece to pick it up. Swipe to turn the room, pinch to zoom.'; };

/* ---------- pointer ---------- */
const pts = new Map(); let drag = null;
const ndc = e => { const b = canvas.getBoundingClientRect(); return new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); };
const seen = o => { while (o) { if (!o.visible || o.userData.blob) return false; o = o.parent; } return true; };
const owner = o => { while (o && !o.userData.it) o = o.parent; return o; };
const hitPlane = y => { const p = V(0, 0, 0); return ray.ray.intersectPlane(new T.Plane(V(0, 1, 0), -y), p) ? p.sub(off(S.cur)) : null; };
function wallAt() { const h = ray.intersectObjects(RR().walls.filter(w => w.visible).map(w => w.userData.face))[0]; return h && { w: h.object.userData.wall, u: h.object.parent.worldToLocal(h.point.clone()) }; }
function pick(e) { ray.setFromCamera(ndc(e), cam); const f = ray.intersectObjects(RR().objs, true).find(h => seen(h.object)); return f && { g: owner(f.object), p: f.point }; }
const isRug = h => DEF[h.g.userData.it.t].k == 'rug';
// fingers are wide: look around the touch point too
function near(e, want) { const h = pick(e); if (h && (want ? h.g == want : !isRug(h))) return h; for (const d of [12, 24]) for (let i = 0; i < 8; i++) { const n = pick({ clientX: e.clientX + Math.cos(i * PI / 4) * d, clientY: e.clientY + Math.sin(i * PI / 4) * d }); if (n && (want ? n.g == want : !isRug(n))) return n; } return want ? null : h; }
function grab(g, p) {
  const it = g.userData.it, k = DEF[it.t].k; const d = { g, k, moved: 0 };
  if (k == 'wall') { const l = RR().walls[it.w].worldToLocal(p.clone()); d.dx = it.u - l.x; d.dy = it.v - l.y; }
  else { d.y = k == 'top' ? (it.y || 0) : p.y; const q0 = k == 'top' ? hitPlane(d.y) : p.clone().sub(off(S.cur)); d.dx = q0 ? it.x - q0.x : 0; d.dz = q0 ? it.z - q0.z : 0; d.rd = riders(g).map(o => [o, o.userData.it.x - it.x, o.userData.it.z - it.z]); }
  return d;
}
function dragTo(e) {
  ray.setFromCamera(ndc(e), cam); const { g, k } = drag, it = g.userData.it, i = S.cur;
  if (k == 'wall') { const h = wallAt(); if (!h) return; if (h.w != it.w) { it.w = h.w; } it.u = h.u.x + drag.dx; it.v = h.u.y + drag.dy; place(i, g); }
  else if (k == 'top') {
    const hs = ray.intersectObjects(RR().objs.filter(o => o != g && DEF[o.userData.it.t].k == 'floor'), true).filter(h => seen(h.object) && h.face.normal.clone().transformDirection(h.object.matrixWorld).y > .7), h = hs[0]; const f = hitPlane(0);
    if (h) { const p = h.point.clone().sub(off(i)); it.x = p.x; it.z = p.z; it.y = h.point.y; } else if (f) { it.x = f.x; it.z = f.z; it.y = 0; } place(i, g);
    if (!h) { it.y = under(i, it.x, it.z, 1.3, g); if (it.y > 1.2) it.y = 0; place(i, g); }
  } else { const p = hitPlane(drag.y); if (!p) return; it.x = p.x + drag.dx; it.z = p.z + drag.dz; place(i, g); drag.rd.forEach(([o, x, z]) => { const t = o.userData.it; t.x = it.x + x; t.z = it.z + z; place(i, o); }); }
  if (g.userData.lights) lamps(); dirty = 2;
}
canvas.addEventListener('pointerdown', e => {
  try { canvas.setPointerCapture(e.pointerId); } catch { } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size == 2) { if (drag?.g && drag.moved) commit(); drag = { pinch: gap(), z0: view.zoom, mid: mid() }; return; } if (pts.size > 2) return;
  if (home()) { drag = { orbit: 1, moved: 0 }; return; }
  const h = e.pointerType == 'mouse' ? pick(e) : sel && near(e, sel); if (h && e.pointerType == 'mouse' && sel != h.g) select(h.g); drag = h ? grab(h.g, h.p) : { orbit: 1, moved: 0 };
});
const mid = () => { const [a, b] = [...pts.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
const gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
const fitted = () => $('fit').hidden = view.zoom == 1 && !view.tx && !view.tz, fit = () => { view.zoom = 1; view.tx = view.tz = 0; fitted(); dirty = 2; };
const zoomTo = z => { view.zoom = clamp(z, .3, 1.4); if (Math.abs(view.zoom - 1) < .04) view.zoom = 1; fitted(); hint(); dirty = 2; };
function pan(dx, dy) { const m = home() ? 8 : 3.2, k = 2 * view.r * Math.tan(cam.fov * PI / 360) / $('stage').clientHeight, a = -dx * k, b = -dy * k / Math.max(.35, Math.sin(view.el)), c = Math.cos(view.az), s = Math.sin(view.az); view.tx = clamp(view.tx + a * c + b * s, -m, m); view.tz = clamp(view.tz - a * s + b * c, -m, m); fitted(); dirty = 2; }
canvas.addEventListener('pointermove', e => {
  const l = pts.get(e.pointerId); if (!l || !drag) { if (e.pointerType == 'mouse' && !home()) canvas.style.cursor = pick(e) ? 'move' : 'grab'; return; }
  const dx = e.clientX - l[0], dy = e.clientY - l[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (drag.pinch) { if (pts.size == 2) { zoomTo(drag.z0 * drag.pinch / gap()); const m = mid(); pan(m[0] - drag.mid[0], m[1] - drag.mid[1]); drag.mid = m; } return; }
  drag.moved += Math.abs(dx) + Math.abs(dy); if (drag.moved < 8) return;
  if (drag.orbit) { view.az -= dx * .008; view.el = clamp(view.el + dy * .006, .14, 1.35); dirty = 2; } else dragTo(e);
});
function up(e) {
  pts.delete(e.pointerId); const d = drag; if (d?.pinch) { if (!pts.size) drag = null; return; } drag = null; if (!d) return;
  if (d.g) { if (d.moved >= 8) { taught++; hint(); commit(); } else if (e.type == 'pointerup' && e.pointerType != 'mouse') { const h = pick(e); if (h && h.g != sel && !isRug(h)) select(h.g); } return; }
  if (d.moved >= 8) { taught++; hint(); }
  if (d.moved < 8 && e.type == 'pointerup') {
    ray.setFromCamera(ndc(e), cam);
    if (home()) { const h = ray.intersectObjects(rooms.map(o => o.g), true).find(h => seen(h.object)); if (h) { let i = 0, o = h.object; while (o.parent != scene) o = o.parent; i = rooms.findIndex(r => r.g == o); if (i >= 0) goto(i); } return; }
    const w = wallAt(), hit = near(e); if (hit && !(tab == 'Walls' && sheet && isRug(hit))) { select(hit.g); return; } if (sel) { select(null); return; } if (w && tab == 'Walls' && sheet) { wallSel = w.w; panel(); }
  }
}
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', e => { e.preventDefault(); zoomTo(view.zoom * Math.exp(e.deltaY * .001)); }, { passive: false });
$('fit').onclick = fit;
addEventListener('resize', () => lay());
addEventListener('keydown', e => {
  if (/INPUT/.test(e.target.tagName) && e.target.type != 'range' || $('photo').open) return; const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k == 'z') { e.preventDefault(); step(e.shiftKey ? 1 : -1); return; } if ((e.ctrlKey || e.metaKey) && k == 'y') { e.preventDefault(); step(1); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (k == 'escape') { select(null); return; } if (!sel) return; const it = sel.userData.it, wall = it.w != null;
  if (k == 'delete' || k == 'backspace') { e.preventDefault(); remove(); } else if (k == 'd') copy(); else if (k == 'r' && !wall) { turn(it.r + (e.shiftKey ? 15 : 45)); commit(); }
  else if (k.startsWith('arrow') && e.target == canvas) { e.preventDefault(); const h = k == 'arrowright' ? 1 : k == 'arrowleft' ? -1 : 0, v = k == 'arrowup' ? 1 : k == 'arrowdown' ? -1 : 0; if (wall) { it.u += h * .08; it.v += v * .08; } else { const q = Math.round(view.az / (PI / 2) - .5) * PI / 2, rd = riders(sel), x = it.x, z = it.z; it.x += (h * Math.cos(q) - v * Math.sin(q)) * .1; it.z += (-h * Math.sin(q) - v * Math.cos(q)) * .1; place(S.cur, sel); rd.forEach(o => { o.userData.it.x += it.x - x; o.userData.it.z += it.z - z; place(S.cur, o); }); } place(S.cur, sel); commit(); }
});
$('bturn').onclick = () => { turn(sel.userData.it.r + 45); commit(); if (tab == 'Edit') panel(); }; $('bcopy').onclick = copy; $('bdel').onclick = remove; $('bedit').onclick = () => tab == 'Edit' ? select(sel, setTab(lastTab)) : setTab('Edit'); $('bdone').onclick = () => select(null); $('undo').onclick = () => step(-1); $('redo').onclick = () => step(1);

/* ---------- catalogue pictures ---------- */
let TR; const thumbs = {};
function thumb(id) {
  if (thumbs[id]) return thumbs[id];
  if (!TR) { const c = document.createElement('canvas'), r = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(200, 200, false); r.outputEncoding = T.sRGBEncoding; const s = new T.Scene(), k = new T.DirectionalLight('#fff', .72); k.position.set(3, 5, 4); s.add(new T.HemisphereLight('#fff', '#d8c0c8', .5), k); TR = { r, s, c: new T.PerspectiveCamera(22, 1, .1, 60) }; }
  const g = buildItem(id), b = g.userData.box, d = DEF[id]; if (d.k == 'ceil') { b.max.y = Math.min(b.max.y, 2.45); } const m = b.getCenter(V(0, 0, 0)), z = b.getSize(V(0, 0, 0)).length() / 2, dir = d.k == 'wall' ? V(.25, .12, 1) : d.k == 'rug' ? V(.25, 1, .7) : V(.6, .5, 1); dir.normalize();
  TR.s.add(g); TR.c.position.copy(m).addScaledVector(dir, z / Math.sin(11 * PI / 180) * 1.0); TR.c.lookAt(m); TR.r.render(TR.s, TR.c); TR.s.remove(g); return thumbs[id] = TR.r.domElement.toDataURL();
}
let tq = 0; function fillThumbs() { const my = ++tq, l = [...document.querySelectorAll('img[data-t]')]; (function go() { if (my != tq) return; const t = performance.now(); while (l.length && performance.now() - t < 14) { const e = l.shift(); e.src = thumb(e.dataset.t); e.removeAttribute('data-t'); } if (l.length) requestAnimationFrame(go); })(); }

/* ---------- panel ---------- */
const TABS = ['Furniture', 'Walls', 'Room', 'Light', 'Briefs'], CATS = [...new Set(DEFS.map(d => d.cat))], body = $('body');
const tabsRooms = () => { $('rooms').innerHTML = ['Living', 'Bedroom', 'Kitchen', 'Study', 'Home'].map((n, i) => `<button data-i="${i}" aria-label="${NAMES[i] || 'Whole home'}" aria-pressed="${i == S.cur}"><span>${n}</span></button>`).join(''); };
$('rooms').onclick = e => { const b = e.target.closest('button'); if (b) goto(+b.dataset.i); };
const ICON = { Furniture: 'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v6H3zM6 18v2M18 18v2', Walls: 'M4 4h14v6H4zM18 7h3v6h-9v3M10.500 16h3v5h-3z', Room: 'M12 4 21 9l-9 5-9-5zM3 14l9 5 9-5', Light: 'M8 4h8l3 8H5zM12 12v8M8 20h8', Briefs: 'M6 4h12v17H6zM9 9h6M9 13h6M9 17h3' };
const HALF = { Furniture: 206, Edit: 230, Light: 246 };
const tallH = () => $('app').clientHeight - $('tabs').offsetHeight - $('bar').offsetHeight - document.querySelector('header').offsetHeight - 150;
function lay(px) { const h = px ?? (sheet == 0 ? 0 : sheet == 2 ? Math.max(260, tallH()) : Math.min(HALF[tab] || 286, tallH() + 40)); $('sheet').style.height = h + 'px'; $('sheet').classList.toggle('tall', sheet == 2 && tab == 'Furniture'); document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t == tab && sheet > 0)); hint(); }
function setTab(t) { if (t == 'Edit') { if (tab != 'Edit') { lastTab = tab; lastOpen = sheet; } sheet = 1; } else if (tab == 'Edit') sheet = lastOpen; tab = t; panel(); lay(); body.scrollTop = 0; }
// pull the handle up or down; a tap toggles between half and tall
{ let g = null; const G = $('grip'); G.onpointerdown = e => { G.setPointerCapture(e.pointerId); g = { y: e.clientY, h: $('sheet').offsetHeight, m: 0 }; }; G.onpointermove = e => { if (!g) return; const d = g.y - e.clientY; g.m = Math.max(g.m, Math.abs(d)); if (g.m > 6) lay(clamp(g.h + d, 26, Math.max(260, tallH()))); g.d = d; };
  G.onpointerup = G.onpointercancel = () => { if (!g) return; if (g.m > 6) { sheet = clamp(sheet + (g.d > 40 ? 1 : g.d < -40 ? g.d < -260 ? -2 : -1 : 0), 0, 2); g = null; if (tab == 'Edit' && !sheet) { lastOpen = 0; setTab(lastTab); } else lay(); G.dataset.s = 1; } g = null; }; G.onclick = () => { if (G.dataset.s) { delete G.dataset.s; return; } sheet = sheet == 2 ? 1 : 2; lay(); }; }
$('tabs').innerHTML = TABS.map(t => `<button role="tab" data-t="${t}"><svg width="24" height="24"><path d="${ICON[t]}"/></svg>${t}</button>`).join('');
$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t == tab && sheet) { sheet = 0; lay(); } else { sheet = 1; setTab(b.dataset.t); } };
const sws = (cur, id) => `<div class="rail sws">${COL.map(c => `<button class="sw" style="background:${c}" data-c="${c}" aria-label="Colour ${c}" aria-pressed="${c == cur}"></button>`).join('')}<label class="sw" title="Any colour"><input type="color" id="${id}" value="${cur}" aria-label="Any colour"></label></div>`;
const chip = (t, on, k) => `<button class="chip" data-k="${k}" aria-pressed="${!!on}">${t}</button>`;
function cards() { const s = q.trim().toLowerCase(), l = DEFS.filter(d => s ? (d.name + ' ' + d.cat + ' ' + d.tag).toLowerCase().includes(s) : d.cat == cat); $('cards').innerHTML = l.map(d => `<button class="card" data-id="${d.id}"><img ${thumbs[d.id] ? `src="${thumbs[d.id]}"` : `data-t="${d.id}"`} alt="" draggable="false"><span>${d.name}</span></button>`).join('') || '<p class="note">Nothing matches. Try “lamp” or “plant”.</p>'; fillThumbs(); }
function finTiles() { document.querySelectorAll('canvas[data-w],canvas[data-f]').forEach(c => { c.width = c.height = 160; const x = c.getContext('2d'), d = c.dataset, t = d.w ? wallTile(d.w, d.c, 160) : floorTile(d.f, 160); x.drawImage(t.image, 0, 0); }); }
let drawn = '';
function panel() { const keep = drawn == tab ? [body.scrollTop, ...[...body.querySelectorAll('.rail,.chips')].map(x => x.scrollLeft)] : null; draw(); if (keep) { body.scrollTop = keep[0]; body.querySelectorAll('.rail,.chips').forEach((x, i) => x.scrollLeft = keep[i + 1] || 0); } drawn = tab; }
function draw() {

  if (home() && /Walls|Room|Briefs/.test(tab)) { body.innerHTML = '<h2>You’re looking at the whole home</h2><p class="note">Tap a room to work on its walls, floor and briefs.</p>'; return; }
  if (tab == 'Furniture') { const g = '<svg width="20" height="20"><circle cx="9" cy="9" r="6"/><path d="m13.500 13.500 4 4"/></svg>'; body.innerHTML = (finding ? `<div class="row" style="flex-wrap:nowrap"><input id="q" type="search" placeholder="Search ${DEFS.length} pieces" aria-label="Search furniture" enterkeyhint="search"><button class="chip" id="qx">Cancel</button></div>` : `<div class="chips" id="cats"><button class="chip ic" id="qo" aria-label="Search">${g}</button>${CATS.map(c => chip(c, c == cat, c)).join('')}</div>`) + '<div class="rail" id="cards"></div>'; if (finding) { $('q').value = q; $('q').oninput = e => { q = e.target.value; cards(); }; $('q').onkeydown = e => { if (e.key == 'Enter') e.target.blur(); }; $('qx').onclick = () => { finding = false; q = ''; panel(); }; } else $('qo').onclick = () => { finding = true; panel(); $('q').focus(); }; cards(); }
  if (tab == 'Walls') {
    const r = room(), w = r.walls[wallSel < 0 ? 0 : wallSel]; body.innerHTML = `<div class="chips">${chip('All walls', wallSel < 0, -1)}${WN.map((n, i) => chip(n[0].toUpperCase() + n.slice(1), wallSel == i, i)).join('')}</div>${sws(w.c, 'wcol')}<div class="rail">${Object.entries(WALLS).map(([k, v]) => `<button class="card fin" data-p="${k}" aria-pressed="${k == w.p}"><canvas data-w="${k}" data-c="${w.c}"></canvas><span>${v[0]}</span></button>`).join('')}</div><h2>Whole-room looks</h2><div class="rail looks">${Object.entries(LOOKS).map(([n, l]) => `<button data-l="${n}"><span class="look">${[l[0][0].c, l[0][1].c, ...l[2].slice(0, 3)].map(c => `<i style="background:${c}"></i>`).join('')}</span>${n}</button>`).join('')}</div><p class="note" style="margin-top:6px">Repaints the room and its fabrics. Your layout stays put.</p>`; finTiles();
    const ci = $('wcol'); ci.oninput = () => paint({ c: ci.value }, 0); ci.onchange = () => { paint({ c: ci.value }, 1); panel(); };
  }
  if (tab == 'Room') {
    const r = room(); body.innerHTML = `<div class="rail">${Object.entries(FLOORS).map(([k, v]) => `<button class="card fin" data-fl="${k}" aria-pressed="${k == r.floor}"><canvas data-f="${k}"></canvas><span>${v[0]}</span></button>`).join('')}</div><h2>Room size</h2><label class="rng">Width<input type="range" id="rw" min="3.6" max="8" step=".2" value="${r.w}"><output>${r.w.toFixed(1)} m</output></label><label class="rng">Depth<input type="range" id="rd" min="3.6" max="8" step=".2" value="${r.d}"><output>${r.d.toFixed(1)} m</output></label><h2>Start over</h2><div class="row"><button class="btn" id="empty">Empty this room</button><button class="btn" id="starter">Starter room</button></div>`; finTiles();
    for (const [id, k] of [['rw', 'w'], ['rd', 'd']]) { const e = $(id); e.oninput = () => { r[k] = +e.value; e.nextElementSibling.textContent = r[k].toFixed(1) + ' m'; buildShell(S.cur); RR().objs.forEach(o => place(S.cur, o)); dirty = 2; }; e.onchange = commit; }
    $('empty').onclick = () => { r.items = []; buildRoom(S.cur); select(null); commit(); toast('Room emptied. Undo brings it all back.'); }; $('starter').onclick = () => { S.rooms[S.cur] = clone(STARTERS[S.cur]); buildRoom(S.cur); select(null); light2(); commit(); panel(); };
  }
  if (tab == 'Light') { body.innerHTML = `<div class="times">${Object.entries(TIMES).map(([n, t]) => `<button data-time="${n}"><span class="look" style="background:linear-gradient(${t.sky})${n == S.time ? ';box-shadow:inset 0 0 0 4px var(--hot)' : ''}"></span>${n}</button>`).join('')}</div><h2>Lamps</h2><div class="row">${chip('On', S.lamps, 'on')}${chip('Off', !S.lamps, 'off')}</div><p class="note" style="margin-top:8px">Lamps glow brightest at sunset and night.</p>`; }
  if (tab == 'Briefs') { body.innerHTML = `<p class="note" style="margin-bottom:12px">Clients are optional. Style the ${NAMES[S.cur].toLowerCase()}, or any other room, to suit one. ${S.done.length} of ${BRIEFS.length} complete.</p>` + BRIEFS.map((b, i) => { const d = S.done.includes(i); return `<div class="brief${d ? ' done' : ''}"><h3>${b[0]}</h3><p>${d ? 'Complete. They love it.' : b[1]}</p><ul>${b[2].map(n => `<li class="${d || n[1](room()) ? 'y' : ''}">${n[0]}</li>`).join('')}</ul></div>`; }).join(''); }
  if (tab == 'Edit' && sel) {
    const it = sel.userData.it, d = DEF[it.t], cur = it[part] || d.c[part == 'a' ? 0 : 1]; body.innerHTML = `<div class="row"><h2 style="margin:0 auto 0 0">${d.name}</h2>${chip('Main', part == 'a', 'a')}${chip('Accent', part == 'b', 'b')}</div>${sws(cur, 'icol')}<label class="rng">Size<input type="range" id="isz" min=".6" max="1.6" step=".05" value="${it.s}"><output>${Math.round(it.s * 100)}%</output></label>${d.k == 'wall' ? '' : `<label class="rng">Angle<input type="range" id="ian" min="0" max="345" step="15" value="${it.r}"><output>${it.r}°</output></label>`}`;
    const ci = $('icol'); ci.oninput = () => recolour(ci.value); ci.onchange = () => { recolour(ci.value, 1); panel(); };
    const z = $('isz'); z.oninput = () => { const rd = riders(sel); it.s = +z.value; z.nextElementSibling.textContent = Math.round(it.s * 100) + '%'; place(S.cur, sel); outline(); rd.forEach(o => { const k = o.userData.it; k.y = under(S.cur, k.x, k.z, 2.6); place(S.cur, o); }); dirty = 2; }; z.onchange = commit; const a = $('ian'); if (a) { a.oninput = () => { turn(+a.value); a.nextElementSibling.textContent = it.r + '°'; }; a.onchange = commit; }
  }
}
function paint(o, done) { const r = room(); (wallSel < 0 ? [0, 1, 2, 3] : [wallSel]).forEach(i => Object.assign(r.walls[i], o)); buildShell(S.cur); dirty = 2; if (done) commit(); }
body.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.id) { if (!skipClick) addItem(d.id); skipClick = 0; } else if (b.parentElement.id == 'cats' && d.k) { cat = d.k; const x = b.parentElement.scrollLeft; body.scrollTop = 0; drawn = ''; panel(); $('cats').scrollLeft = x; }
  else if (d.c && tab == 'Walls') { paint({ c: d.c }, 1); panel(); } else if (d.c) { recolour(d.c, 1); panel(); } else if (d.p) { paint({ p: d.p }, 1); panel(); }
  else if (tab == 'Walls' && d.k) { wallSel = +d.k; panel(); } else if (d.fl) { room().floor = d.fl; buildShell(S.cur); commit(); panel(); } else if (d.time) { S.time = d.time; light2(); store(); check(); panel(); }
  else if (tab == 'Light' && d.k) { S.lamps = d.k == 'on'; light2(); store(); panel(); } else if (tab == 'Edit' && d.k) { part = d.k; panel(); }
  else if (d.l) { const l = LOOKS[d.l], r = room(); r.walls = clone(l[0]); r.floor = l[1]; let n = 0; r.items.forEach(i => { if (DEF[i.t].soft) { i.a = l[2][n % 4]; i.b = l[2][(n + 1) % 4]; n++; } }); wallSel = -1; buildRoom(S.cur); select(null); light2(); commit(); panel(); }
});
// with a mouse, a piece can be dragged straight from the catalogue into the room
let cd = null, skipClick = 0;
body.addEventListener('pointerdown', e => { const b = e.target.closest('.card[data-id]'); skipClick = 0; cd = b && !home() && sheet < 2 ? { id: b.dataset.id, x: e.clientX, y: e.clientY, lift: e.pointerType == 'mouse' ? 0 : 34 } : null; });
addEventListener('pointermove', e => { if (!cd) return; if (!cd.g) { if (Math.hypot(e.clientX - cd.x, e.clientY - cd.y) < 10) return; const s = $('stage').getBoundingClientRect(); if (e.clientX > s.right || e.clientX < s.left || e.clientY > s.bottom || e.clientY < s.top) return; skipClick = 1; cd.g = addItem(cd.id, 1); cd.g.userData.pop = 0; cd.g.scale.setScalar(1); const k = DEF[cd.id].k; drag = { g: cd.g, k, dx: 0, dz: 0, dy: 0, y: k == 'ceil' ? 1.8 : 0, rd: [] }; } dragTo({ clientX: e.clientX, clientY: e.clientY - cd.lift }); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (cd?.g) { drag = null; commit(); } cd = null; });

/* ---------- photo ---------- */
const SHAPES = { Story: [1440, 2420], Portrait: [1700, 2000], Square: [1900, 1900], Wide: [2400, 1500] }; let shape = 'Portrait', framed = true, blobPic = null, dl = null, url = null, pt;
window.claude?.use?.('downloads').then(d => dl = d).catch(() => { });
function render(w, h) { const k = view.r, tg = target.clone(); mark && (mark.visible = false); R.setPixelRatio(1); R.setSize(w, h, false); view.r = 0; aim(w / h, true); R.render(scene, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(canvas, 0, 0, w, h); mark && (mark.visible = true); view.r = k; target.copy(tg); size(); return c; }
async function snap() {
  const [w, h] = SHAPES[shape], pic0 = render(w, h), n = $('pname').value.trim() || (home() ? 'My home' : 'My ' + NAMES[S.cur].toLowerCase()); let out = pic0;
  if (framed) {
    const m = 70, ft = 190; out = document.createElement('canvas'); out.width = w + m * 2; out.height = h + m + ft; const x = out.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, out.width, out.height); x.drawImage(pic0, m, m);
    x.fillStyle = '#2b1a33'; try { await document.fonts.load('700 76px Gabarito'); } catch { } x.textBaseline = 'middle'; let fs = 76; const cols = [...new Set((home() ? S.rooms : [room()]).flatMap(r => [r.walls[0].c, r.walls[1].c, ...r.items.filter(i => DEF[i.t].soft).map(i => i.a || DEF[i.t].c[0])]))].slice(0, 6), rw = cols.length * 84; do { x.font = `700 ${fs}px Gabarito, "Trebuchet MS", sans-serif`; fs -= 4; } while (x.measureText(n).width > w - rw - 40 && fs > 24); x.fillText(n, m, h + m + ft / 2 + 4);
    cols.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(m + w - 32 - (cols.length - 1 - i) * 84, h + m + ft / 2, 32, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.14)'; x.lineWidth = 2; x.stroke(); });
  }
  blobPic = await new Promise(r => out.toBlob(r, 'image/png')); url && URL.revokeObjectURL(url); url = URL.createObjectURL(blobPic); $('shot').src = url;
  $('pshape').innerHTML = Object.keys(SHAPES).map(s => chip(s, s == shape, s)).join('');
}
$('shoot').onclick = () => { $('pmsg').textContent = 'This is the view you left the room in. Go back to turn or zoom it.'; snap().then(() => $('photo').open || $('photo').showModal()); };
$('pshape').onclick = e => { const b = e.target.closest('button'); if (b) { shape = b.dataset.k; snap(); } }; $('pframe').onclick = () => { framed = !framed; $('pframe').setAttribute('aria-pressed', framed); snap(); }; $('pname').oninput = () => { clearTimeout(pt); pt = setTimeout(snap, 350); }; $('pclose').onclick = () => $('photo').close();
$('psave').onclick = async () => {
  clearTimeout(pt); const name = ($('pname').value.trim() || (home() ? 'My home' : 'My ' + NAMES[S.cur].toLowerCase())).replace(/[^\p{L}\p{N} _-]/gu, '') + '.png', msg = t => $('pmsg').textContent = t, manual = 'Press and hold the picture, then choose Save image.';
  if (dl) { try { await dl.save({ filename: name, data: blobPic }); msg('Done. Check your photos or downloads.'); } catch (e) { msg(e?.code == 'declined' ? 'Not saved. Tap Save picture to try again.' : e?.code == 'rate_limited' ? 'One moment, then try again.' : manual); } }
  else if (!window.claude) { const a = document.createElement('a'); a.href = url; a.download = name; a.click(); msg('Done. Check your photos or downloads.'); } else msg(manual);
};

/* ---------- start ---------- */
function start(d) {
  let s = d?.rooms ? d : null; if (!s) try { s = JSON.parse(localStorage.getItem(KEY)); } catch { } if (okState(s)) S = { ...fresh(), ...s };
  tabsRooms(); panel(); if (home()) sheet = 0; lay(); size(); buildAll(); hist = [JSON.stringify(S.rooms)]; hp = 0; btns(); const ro = new ResizeObserver(size); ro.observe($('stage')); requestAnimationFrame(frame2);
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start();
window.__game = { where: t => { const g = RR().objs.find(o => o.userData.it.t == t), b = new T.Box3().setFromObject(g).getCenter(V(0, 0, 0)).project(cam), r = canvas.getBoundingClientRect(); return [r.left + (b.x + 1) * r.width / 2, r.top + (1 - b.y) * r.height / 2]; }, S: () => S, goto, addItem, setTab, step, select, rooms, view, snap, thumb, dirty: () => dirty = 2 };
}
