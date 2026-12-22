// Two rooms, ten quick picks each. Every pick has one fixed place in the room.
{
const $ = i => document.getElementById(i), H = 2.7, KEY = 'stylist-v3', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clone = o => JSON.parse(JSON.stringify(o)), V = (x, y, z) => new T.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- what can be picked, and where it goes ----------
 at: x, z in metres from the middle of the room and r in degrees; on a wall: w (0 back, 1 left), u along it, v height.
 A list of places means a matching pair. */
const RUGS = ['rborder', 'rdhurrie', 'rpersian', 'rcheck', 'rjute', 'rsun'], PLANTS = ['monst', 'ficus', 'palm', 'snake', 'bonsai'], ART = ['art1', 'art3', 'artland', 'mirror', 'jharokha', 'hangw', 'clock'], WINS = ['arch', 'wcurt', 'window', 'french'];
const ceil = (x, z) => ({ x, z, r: 0 });
const SPEC = [
  { name: 'Living room', w: 6, d: 4.9, steps: [
    { k: 'walls', n: 'Walls' }, { k: 'floor', n: 'Floor' },
    { k: 'sofa', n: 'Sofa', o: ['sofa3', 'sofaL', 'sofa2', 'curve', 'diwan'], at: () => ({ x: .1, z: -1.85, r: 0 }) },
    { k: 'chair', n: 'Chair', o: ['armchair', 'cane', 'jhoola', 'pouf', 'fcush'], at: () => ({ x: -2.2, z: .45, r: 90 }) },
    { k: 'table', n: 'Table', o: ['coffee', 'coffee2', 'drum', 'nest', 'side'], at: () => ({ x: .1, z: .3, r: 0 }) },
    { k: 'rug', n: 'Rug', o: RUGS, at: () => ({ x: .1, z: .35, r: 0 }) },
    { k: 'lamp', n: 'Light', o: ['arcl', 'floorl', 'rattan', 'pendant', 'chand', 'lantern'], at: id => DEF[id].k == 'ceil' ? ceil(.1, .3) : { x: 2.15, z: -1.95, r: 0 } },
    { k: 'plant', n: 'Plant', o: PLANTS, at: () => ({ x: -2.5, z: -1.95, r: 0 }) },
    { k: 'art', n: 'Wall art', o: ART, at: () => ({ w: 0, u: .1, v: 1.72 }) },
    { k: 'extra', n: 'Extras', many: 1, o: ['vase', 'bstack', 'candle', 'dog', 'cat', 'basket', 'fairy', 'toran'], at: id => ({ vase: { x: .22, z: .2 }, bstack: { x: -.12, z: .28, r: 20 }, candle: { x: .12, z: .5 }, dog: { x: 1.75, z: 1.2, r: -30 }, cat: { x: -.95, z: 1.35, r: 20 }, basket: { x: 2.45, z: -.75 }, fairy: { w: 0, u: .1, v: 2.5 }, toran: { w: 1, u: .1, v: 2.5 } })[id] },
    { k: 'win', n: 'Window', o: WINS, at: () => ({ w: 1, u: .1 }) },
  ] },
  { name: 'Bedroom', w: 5.6, d: 5, steps: [
    { k: 'walls', n: 'Walls' }, { k: 'floor', n: 'Floor' },
    { k: 'bed', n: 'Bed', o: ['bed2', 'bedc', 'poster', 'bed1', 'diwan'], at: id => id == 'diwan' ? { x: .15, z: -1.95, r: 0 } : { x: .15, z: -1.3, r: 0 } },
    { k: 'side', n: 'Bedside', o: ['night', 'drum', 'stool', 'side'], at: () => [{ x: -1.25, z: -2.1, r: 0 }, { x: 1.55, z: -2.1, r: 0 }], s: { drum: .75, stool: .75 } },
    { k: 'lamp', n: 'Light', o: ['tablel', 'mush', 'candle', 'rattan', 'pendant', 'lantern'], at: id => DEF[id].k == 'ceil' ? ceil(.15, .7) : [{ x: -1.25, z: -2.1, r: 0 }, { x: 1.55, z: -2.1, r: 0 }] },
    { k: 'store', n: 'Storage', o: ['wardrobe', 'almirah', 'drawers', 'bookcase', 'ladder'], at: () => ({ x: -2.5, z: 1.5, r: 90 }) },
    { k: 'rug', n: 'Rug', o: RUGS, at: () => ({ x: .15, z: .75, r: 0 }) },
    { k: 'plant', n: 'Plant', o: PLANTS, at: () => ({ x: 2.4, z: -1.5, r: 0 }) },
    { k: 'art', n: 'Wall art', o: ART, at: () => ({ w: 0, u: .15, v: 2.02 }), s: { art1: .85, jharokha: .85 } },
    { k: 'extra', n: 'Extras', many: 1, o: ['bench', 'cat', 'dog', 'basket', 'vase', 'fairy', 'toran'], at: id => ({ bench: { x: .15, z: .45 }, cat: { x: .5, z: -.8, r: 20 }, dog: { x: 1.5, z: 1.5, r: -30 }, basket: { x: 2.3, z: .1 }, vase: { x: -2.42, z: 1.4 }, fairy: { w: 0, u: .15, v: 2.5 }, toran: { w: 1, u: .75, v: 2.5 } })[id] },
    { k: 'win', n: 'Window', o: WINS, at: () => ({ w: 1, u: .75 }) },
  ] },
];
const two = (a, b) => l => l.map(i => [i, [a, b]]);
const PARTS = Object.fromEntries([...two('Sofa', 'Cushions')(['sofa3', 'sofaL', 'sofa2', 'curve']), ...two('Pot', 'Leaves')(PLANTS), ...two('Main', 'Accent')(['art1', 'art3', 'artland', 'hangw', 'bstack']), ...two('Coat', 'Markings')(['dog', 'cat']), ...two('Shade', 'Stand')(['arcl', 'floorl', 'tablel', 'mush']),
  ...['bed2', 'bedc', 'poster', 'bed1'].map(i => [i, ['Bedding', 'Cushions', 'Frame']])]);
Object.assign(PARTS, { diwan: ['Mattress', 'Bolsters', 'Wood'], armchair: ['Chair', 'Cushion'], cane: ['Seat', 'Wood'], jhoola: ['Seat', 'Wood', 'Cushions'], pouf: ['Pouf', 'Piping'], fcush: ['Bottom', 'Top'], coffee: ['Table'], coffee2: ['Top', 'Frame'], drum: ['Table'], nest: ['Big table', 'Small table'], side: ['Table'], rborder: ['Centre', 'Border'], rdhurrie: ['Stripes', 'Base'], rpersian: ['Centre', 'Border'], rcheck: ['Checks', 'Base'], rjute: ['Rug', 'Weave'], rsun: ['Sun', 'Rays'], rattan: ['Shade'], pendant: ['Shade'], chand: ['Globes', 'Frame'], lantern: ['Small lantern', 'Big lantern'], mirror: ['Frame'], jharokha: ['Frame', 'Inlay'], clock: ['Rays', 'Face'], arch: ['Frame'], window: ['Frame'], wcurt: ['Curtains', 'Rail'], french: ['Frame', 'Handles'], night: ['Wood', 'Drawers'], stool: ['Seat', 'Legs'], candle: ['Candles', 'Tray'], wardrobe: ['Doors', 'Handles'], almirah: ['Paint', 'Pattern'], drawers: ['Drawers', 'Handles'], bookcase: ['Wood'], ladder: ['Shelves', 'Frame'], vase: ['Vase', 'Flowers'], basket: ['Basket', 'Throw'], fairy: ['Bulbs', 'Wire'], toran: ['Flowers', 'Leaves'], bench: ['Seat', 'Legs'] });
const COL = [['Tomato', '#d8573c'], ['Red', '#b92f2a'], ['Wine', '#8d3b4a'], ['Rose', '#d98fa0'], ['Blush', '#f0c9b0'], ['Marigold', '#f29a1f'], ['Mustard', '#efb83f'], ['Butter', '#f7e0a0'], ['Cream', '#f3ece0'], ['White', '#fbfaf7'], ['Olive', '#7a8b52'], ['Leaf', '#3f7d4a'], ['Mint', '#a9d8c4'], ['Aqua', '#8fc7c4'], ['Teal', '#2f6f73'], ['Sky', '#8db9dc'], ['Blue', '#3f6fb0'], ['Indigo', '#36406b'], ['Lilac', '#b9a2d0'], ['Plum', '#6b4a80'], ['Oak', '#c79a63'], ['Teak', '#9a6038'], ['Walnut', '#6b4331'], ['Brass', '#c9973f'], ['Silver', '#b9bec4'], ['Grey', '#8c8590'], ['Black', '#26232a']];
const LOOKS = [
  [['#f0c9b0', '#2f7f7f'], 'panel', 'herring', ['#d8573c', '#efb83f', '#2f6f73', '#f3ece0']],
  [['#7ba39b', '#ece2d0'], 'leaf', 'oak', ['#8d3b4a', '#efb83f', '#f3ddc3', '#d8573c']],
  [['#e8a08c', '#e07a5f'], 'block', 'athan', ['#2f6f73', '#efb83f', '#8d3b4a', '#f3ddc3']],
  [['#eeeae4', '#cfdadb'], 'panel', 'white', ['#8fa9b5', '#f3ece0', '#d9a77c', '#6b4331']],
  [['#d9893f', '#6e3d2c'], 'arch', 'walnut', ['#efb83f', '#7a8b52', '#f3ddc3', '#b8562c']],
  [['#2c3358', '#2c3358'], 'panel', 'marble', ['#8d3b4a', '#d9a94a', '#2f6f73', '#d98fa0']],
  [['#f6c3cc', '#bfe0d6'], 'stripe', 'terrazzo', ['#ef8f7a', '#f7d27c', '#8fc7c4', '#f7efe0']],
  [['#fdf6e9', '#3d8fb0'], 'plain', 'white', ['#3d8fb0', '#f3ece0', '#efb83f', '#ef8f7a']],
];
const TIMES = {
  Morning: { bg: ['#f6b79b', '#fbd9bd'], sky: ['#8ecbe8', '#fdebd0'], sun: '#fff0dc', si: .78, hemi: ['#fff6ee', '#e0b9a4'], hi: .5, lamp: 0, ink: '#2b1a33' },
  Afternoon: { bg: ['#79c6c4', '#b5e0d6'], sky: ['#4fa9de', '#d5effa'], sun: '#ffffff', si: .8, hemi: ['#ffffff', '#d3c4b4'], hi: .5, lamp: 0, ink: '#1f2140' },
  Sunset: { bg: ['#e8745a', '#f6b061'], sky: ['#d8607a', '#ffc76b'], sun: '#ffb878', si: .85, hemi: ['#ffd9c0', '#a8707a'], hi: .5, lamp: .55, ink: '#2b1020' },
  Night: { bg: ['#1f1a42', '#3b2d64'], sky: ['#141a42', '#3c4682'], sun: '#92a0ee', si: .28, hemi: ['#8f92dc', '#5b3f58'], hi: .55, lamp: 1, ink: '#f6ecff' },
};

/* ---------- state: what is picked, and the colours of each pick ---------- */
const empty = i => ({ wp: 'plain', wc: i ? ['#dfe3dc', '#dfe3dc'] : ['#f3e3d6', '#f3e3d6'], fl: 'oak', fc: null, pick: { win: i ? 'wcurt' : 'arch' }, extra: [], col: {}, seen: {} });
let S = { rooms: [empty(0), empty(1)], cur: 0, step: 0, time: 'Morning', started: false }, hist = [], hp = 0, part = 0, lastX = null;
const R0 = () => S.rooms[S.cur], ST = () => SPEC[S.cur].steps, step = () => ST()[S.step], CORE = 10;
const okState = s => s?.rooms?.length == 2 && TIMES[s.time] && s.rooms.every((r, i) => WALLS[r.wp] && FLOORS[r.fl] && Object.entries(r.pick).every(([k, v]) => !v || SPEC[i].steps.find(q => q.k == k)?.o.includes(v)) && r.extra.every(e => DEF[e]));
const ckey = (st, id) => st.many ? 'x-' + id : st.k; // colours stay with the step, so a new design keeps the chosen colour
const colours = (r, st, id) => DEF[id].c.map((c, i) => r.col[ckey(st, id)]?.[i] || c);
const active = () => { const s = step(), r = R0(); return s.many ? (r.extra.includes(lastX) ? lastX : r.extra.at(-1)) : s.o ? r.pick[s.k] : s.k; };

/* ---------- scene ---------- */
const canvas = $('view'), R = new T.WebGLRenderer({ canvas, antialias: true });
R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 120);
const bgc = document.createElement('canvas'); bgc.width = 4; bgc.height = 256; const bgTex = new T.CanvasTexture(bgc); bgTex.encoding = T.sRGBEncoding; scene.background = bgTex;
const hemi = new T.HemisphereLight(), sun = new T.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .025; sun.shadow.bias = -.0004; sun.shadow.radius = 5;
Object.assign(sun.shadow.camera, { left: -5.4, right: 5.4, top: 5.4, bottom: -5.4, near: 1, far: 40 }); sun.position.set(7.3, 10, 5.2); scene.add(hemi, sun);
const pool = Array.from({ length: 5 }, () => { const l = new T.PointLight('#ffb060', 0, 4.6, 1.6); scene.add(l); return l; });
const blob = canvasTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 6, 32, 32, 32); g.addColorStop(0, 'rgba(30,10,30,1)'); g.addColorStop(.55, 'rgba(30,10,30,.55)'); g.addColorStop(1, 'rgba(30,10,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const blobM = new T.MeshBasicMaterial({ map: blob, transparent: true, opacity: .3, depthWrite: false }), slabM = new T.MeshBasicMaterial({ map: blob, transparent: true, opacity: .34, depthWrite: false }), edgeM = M('#fbf6f0');
const markM = new T.MeshBasicMaterial({ color: '#d8432a', transparent: true, opacity: .85, depthWrite: false }), fillM = new T.MeshBasicMaterial({ color: '#d8432a', transparent: true, opacity: .16, depthWrite: false });
const root = new T.Group(); scene.add(root); let shell = null, walls = [], objs = [], marks = new T.Group(), dirty = 2; root.add(marks);
const tidy = g => g?.traverse(o => { if (!o.isMesh) return; if (/Lathe|Tube|Extrude|Shape/.test(o.geometry.type)) o.geometry.dispose(); if (o.material.userData.tmp) { o.material.map?.dispose(); o.material.dispose(); } });

function buildShell() {
  const r = R0(), { w, d } = SPEC[S.cur]; tidy(shell); shell?.removeFromParent(); const s = shell = new T.Group(); root.add(s);
  const mesh = (g, m, x, y, z, p = s) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.receiveShadow = true; p.add(o); return o; }, tmp = o => new T.MeshStandardMaterial({ ...o, userData: { tmp: 1 } });
  mesh(new T.PlaneGeometry(w * 1.35 + .6, d * 1.35 + .6), slabM, 0, -.235, 0).rotation.x = -PI / 2; mesh(new T.BoxGeometry(w + .24, .22, d + .24), edgeM, 0, -.115, 0);
  const ft = floorTile(r.fl, 512, r.fc), k = FLOORS[r.fl][1]; ft.repeat.set(w / k, d / k); const f = mesh(new T.PlaneGeometry(w, d), tmp({ map: ft, roughness: r.fl == 'marble' ? .3 : .7 }), 0, 0, 0); f.rotation.x = -PI / 2; f.userData.step = 'floor';
  const old = walls; walls = [0, 1].map(i => {
    const g = new T.Group(), L0 = i ? d : w; g.rotation.y = i * PI / 2; g.position.set(i ? -w / 2 : 0, 0, i ? 0 : -d / 2); s.add(g);
    mesh(new T.BoxGeometry(L0 + .12, H, .12), edgeM, i ? 0 : -.06, H / 2, -.062, g).castShadow = true; const t = wallTile(r.wp, r.wc[i]), q = WALLS[r.wp][1]; t.repeat.set(L0 / q, H / q);
    const m = mesh(new T.PlaneGeometry(L0, H), tmp({ map: t, roughness: .92 }), 0, H / 2, 0, g); m.userData.step = 'walls'; m.userData.part = i; mesh(new T.BoxGeometry(L0, .1, .025), edgeM, 0, .05, .012, g);
    const it = g.userData.items = new T.Group(); g.add(it); old[i]?.userData.items.children.slice().forEach(c => it.add(c)); return g;
  }); dirty = 2;
}
const ray = new T.Raycaster();
function under(x, z) { root.updateMatrixWorld(true); ray.set(V(x, 2.2, z), V(0, -1, 0)); const h = ray.intersectObjects(objs.filter(o => o.userData.k == 'floor'), true).find(h => !h.object.userData.blob && h.face.normal.clone().transformDirection(h.object.matrixWorld).y > .6); return h ? h.point.y : 0; }
function put(st, id, at, pop) {
  const r = R0(), d = DEF[id], g = buildItem(id, ...colours(r, st, id)), b = g.userData.box, s = st.s?.[id] || 1; g.scale.setScalar(s); Object.assign(g.userData, { step: st.k, id, k: d.k, s });
  if (at.w != null) { const L0 = at.w ? SPEC[S.cur].d : SPEC[S.cur].w, v = d.fix ? -b.min.y : at.v ?? d.v; g.position.set(clamp(at.u, -L0 / 2 + b.max.x, L0 / 2 - b.max.x), Math.min(v, H - b.max.y * s - .03), .004); walls[at.w].userData.items.add(g); }
  else {
    let { x, z } = at, y = 0; if (d.k == 'rug') y = .004; if (d.k == 'top') { y = under(x, z); const t = objs.find(o => o.userData.step == (S.cur ? '' : 'table')); if (!y && t && /vase|bstack|candle/.test(id)) { x = t.position.x + (id == 'vase' ? -.06 : id == 'candle' ? .02 : .1); z = t.position.z + (id == 'candle' ? .1 : -.04); y = under(x, z); } }
    if (d.k == 'floor' && at.r == 90) x = Math.max(x, -SPEC[S.cur].w / 2 - b.min.z * s + .04); if (d.k == 'floor' && !at.r) z = Math.max(z, -SPEC[S.cur].d / 2 - b.min.z * s + .04);
    g.position.set(x, y, z); g.rotation.y = (at.r || 0) * PI / 180; root.add(g);
    if (d.k == 'floor') { const q = b.getSize(V(0, 0, 0)), c = b.getCenter(V(0, 0, 0)), m = new T.Mesh(new T.PlaneGeometry(q.x * 1.35 + .1, q.z * 1.35 + .1), blobM); m.rotation.x = -PI / 2; m.position.set(c.x, .019, c.z); m.userData.blob = 1; g.add(m); }
  }
  if (pop && !calm) g.userData.pop = performance.now(); objs.push(g);
}
const places = (st, id) => [st.at(id)].flat();
function furnish(pop) {
  objs.forEach(o => { tidy(o); o.removeFromParent(); }); objs = []; const r = R0(), all = [];
  for (const st of ST()) if (st.o) for (const id of st.many ? r.extra : [r.pick[st.k]]) if (id) for (const at of places(st, id)) all.push([st, id, at]);
  for (const top of [0, 1]) for (const [st, id, at] of all) if ((DEF[id].k == 'top') == !!top) put(st, id, at, pop === true || pop == st.k + id);
  glows2(); lamps(); mark(); dirty = 2;
}
// the outline that shows where the current piece will go
function mark(on) {
  marks.traverse(o => o.isMesh && o.geometry.dispose()); marks.clear(); const st = step(); if (!st.o || !S.started) return; const ids = on ? [on] : st.many || R0().pick[st.k] ? [] : [st.o[0]];
  for (const id of ids) for (const at of places(st, id)) {
    const b = (mark.c ||= {})[id] ||= buildItem(id).userData.box, s = st.s?.[id] || 1, wall = at.w != null, w = (b.max.x - b.min.x) * s + .12, h = (wall ? b.max.y - b.min.y : b.max.z - b.min.z) * s + .12, g = new T.Group(), a = .035, bar = (x, y, W0, H0, m) => { const o = new T.Mesh(new T.PlaneGeometry(W0, H0), m); o.position.set(x, y, 0); g.add(o); };
    bar(0, 0, w, h, fillM); for (const e of [-1, 1]) { bar(0, e * h / 2, w + a, a, markM); bar(e * w / 2, 0, a, h, markM); }
    if (wall) { const L0 = at.w ? SPEC[S.cur].d : SPEC[S.cur].w, v = DEF[id].fix ? -b.min.y : at.v ?? DEF[id].v; g.rotation.y = at.w * PI / 2; const u = clamp(at.u, -L0 / 2 + b.max.x, L0 / 2 - b.max.x), y = Math.min(v, H - b.max.y * s) + (b.min.y + b.max.y) / 2 * s; at.w ? g.position.set(-SPEC[S.cur].w / 2 + .05, y, -u) : g.position.set(u, y, -SPEC[S.cur].d / 2 + .05); }
    else { g.rotation.set(-PI / 2, 0, (at.r || 0) * PI / 180); const q = (at.r || 0) * PI / 180, cx = (b.min.x + b.max.x) / 2 * s, cz = (b.min.z + b.max.z) / 2 * s; g.position.set(at.x + cx * Math.cos(q) + cz * Math.sin(q), .03, at.z - cx * Math.sin(q) + cz * Math.cos(q)); } marks.add(g);
  } dirty = 2;
}

/* ---------- light and camera ---------- */
const glows2 = () => { for (const m of glows.values()) m.emissiveIntensity = Math.max(TIMES[S.time].lamp, .22) * .85; };
function lamps() { const on = TIMES[S.time].lamp, l = []; root.updateMatrixWorld(true); for (const g of objs) for (const q of g.userData.lights || []) l.push([g.localToWorld(V(q[0], q[1], q[2])), q[3]]); l.sort((a, b) => b[1] - a[1]); pool.forEach((p, i) => { p.intensity = l[i] ? on * l[i][1] * 1.7 : 0; if (l[i]) p.position.copy(l[i][0]); }); }
function relight() {
  const t = TIMES[S.time], x = bgc.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, t.bg[0]); g.addColorStop(1, t.bg[1]); x.fillStyle = g; x.fillRect(0, 0, 4, 256); bgTex.needsUpdate = true;
  const y = skyCanvas.getContext('2d'), h = y.createLinearGradient(0, 0, 0, 128); h.addColorStop(0, t.sky[0]); h.addColorStop(1, t.sky[1]); y.fillStyle = h; y.fillRect(0, 0, 64, 128);
  if (S.time == 'Night') { y.fillStyle = '#fff'; seed = 3; for (let i = 0; i < 16; i++) y.fillRect(rnd() * 64, rnd() * 80, 1, 1); y.fillStyle = '#fdf3cf'; y.beginPath(); y.arc(46, 26, 6, 0, 7); y.fill(); } else { y.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b, c] of [[14, 40, 7], [22, 37, 9], [31, 41, 7], [48, 66, 6], [55, 64, 7]]) { y.beginPath(); y.ellipse(a, b, c, c * .55, 0, 0, 7); y.fill(); } }
  skyTex.needsUpdate = true; hemi.color.set(t.hemi[0]); hemi.groundColor.set(t.hemi[1]); hemi.intensity = t.hi; sun.color.set(t.sun); sun.intensity = t.si; const e = document.documentElement.style; e.setProperty('--sky', t.bg[0]); e.setProperty('--sky2', t.bg[1]); e.setProperty('--skyink', t.ink); glows2(); lamps(); dirty = 2;
}
const view = { az: .74, el: .56 };
function aim(aspect) {
  const { w, d: dd } = SPEC[S.cur], fw = V(-Math.sin(view.az) * Math.cos(view.el), -Math.sin(view.el), -Math.cos(view.az) * Math.cos(view.el)), rt = V(Math.cos(view.az), 0, -Math.sin(view.az)), up = rt.clone().cross(fw), tv = Math.tan(cam.fov * PI / 360), th = tv * aspect, ty = .72, P = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [-.2, H]) { if (y > 0 && x > 0 && z > 0) continue; const p = V(x * w / 2, y - ty, z * dd / 2); P.push([p.dot(rt), p.dot(up), p.dot(fw)]); }
  let cx = 0, cy = 0, d = 20; for (let n = 0; n < 6; n++) { const X = P.map(p => p[0] / ((d + p[2]) * th)), Y = P.map(p => p[1] / ((d + p[2]) * tv)), a = Math.min(...X), b = Math.max(...X), e = Math.min(...Y), f = Math.max(...Y); cx = (a + b) / 2; cy = (e + f) / 2; d *= Math.max((b - a) / 2, (f - e) / 2) / .94; }
  cam.aspect = aspect; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] += cx; cam.projectionMatrix.elements[9] += cy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.position.set(0, ty, 0).addScaledVector(fw, -d); cam.lookAt(0, ty, 0);
}
function draw() { const b = $('stage'); if (!b.clientHeight) return; aim(b.clientWidth / b.clientHeight); R.render(scene, cam); }
function loop(now) {
  requestAnimationFrame(loop); let pop = false;
  for (const g of objs) if (g.userData.pop) { const t = (now - g.userData.pop) / 300, s = g.userData.s; if (t >= 1) { g.userData.pop = 0; g.scale.setScalar(s); } else g.scale.setScalar(s * (.55 + .45 * (1 + 2.4 * Math.pow(Math.max(t, 0) - 1, 3) + 1.4 * Math.pow(Math.max(t, 0) - 1, 2)))); pop = true; }
  if (dirty || pop) { draw(); dirty = pop ? 2 : dirty - 1; }
}
function size() { const b = $('stage'); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(b.clientWidth, b.clientHeight, false); if (shell) draw(); dirty = 2; }

/* ---------- picking ---------- */
function store() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } window.claude?.hot?.snapshot?.(() => clone(S)); }
function commit() { hist.splice(hp + 1); hist.push(JSON.stringify([S.cur, S.rooms])); if (hist.length > 60) hist.shift(); hp = hist.length - 1; $('undo').disabled = hp < 1; store(); }
$('undo').onclick = () => { if (hp < 1) return; [S.cur, S.rooms] = JSON.parse(hist[--hp]); $('undo').disabled = hp < 1; refresh(); store(); };
function refresh(pop) { buildShell(); furnish(pop); part = 0; panel(); }
function choose(id, drop) {
  const s = step(), r = R0(); r.seen[s.k] = 1; if (s.k == 'walls') { r.wp = id; buildShell(); } else if (s.k == 'floor') { r.fl = id; buildShell(); }
  else if (s.many) { const on = r.extra.includes(id); if (on && !drop) r.extra = r.extra.filter(x => x != id); else { if (!on) r.extra.push(id); lastX = id; } part = 0; furnish(s.k + id); }
  else { r.pick[s.k] = r.pick[s.k] == id && !drop && s.k != 'win' ? null : id; part = Math.min(part, (PARTS[id]?.length || 1) - 1); furnish(s.k + id); }
  commit(); panel();
}
function tint(c, done) {
  const s = step(), r = R0(), id = active(); if (!id) return; if (s.k == 'walls') { if (part == 0) r.wc = [c, c]; else r.wc[part - 1] = c; buildShell(); } else if (s.k == 'floor') { r.fc = c; buildShell(); }
  else { const k = ckey(s, id); (r.col[k] ||= [])[part] = c; furnish(); } if (done) { commit(); panel(); }
}
function go(i) { S.step = clamp(i, 0, ST().length - 1); part = 0; R0().seen[step().k] = 1; mark(); panel(); $('opts').scrollLeft = 0; $('cols').scrollLeft = 0; const o = $('opts').querySelector('[aria-pressed=true]'); if (o) $('opts').scrollLeft = o.offsetLeft - 60; store(); }
const any = a => a[Math.random() * a.length | 0];
function compose(r, i, look, first) {
  const [wc, wp, fl, pal] = look; Object.assign(r, { wc: [...wc], wp, fl, fc: null, col: {}, pick: {}, extra: [] }); let n = 0;
  for (const s of SPEC[i].steps) if (s.o && !s.many) { const id = r.pick[s.k] = first ? s.o[first[s.k] || 0] : any(s.o); if (DEF[id].soft) { r.col[s.k] = [pal[n % 4], pal[(n + 1) % 4]]; n++; } r.seen[s.k] = 1; }
  r.extra = first ? first.extra : SPEC[i].steps.find(s => s.many).o.filter(() => Math.random() < .4);
}
$('lucky').onclick = () => { compose(R0(), S.cur, any(LOOKS)); refresh(true); commit(); };

/* ---------- tray ---------- */
let TR; const thumbs = new Map();
function thumb(id, c) {
  const k = id + c; if (thumbs.has(k)) return thumbs.get(k); if (thumbs.size > 160) thumbs.clear();
  if (!TR) { const r = new T.WebGLRenderer({ canvas: document.createElement('canvas'), alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(200, 200, false); r.outputEncoding = T.sRGBEncoding; const s = new T.Scene(), l = new T.DirectionalLight('#fff', .72); l.position.set(3, 5, 4); s.add(new T.HemisphereLight('#fff', '#d8c0c8', .5), l); TR = { r, s, c: new T.PerspectiveCamera(22, 1, .1, 60) }; }
  const g = buildItem(id, ...c), b = g.userData.box, d = DEF[id]; if (d.k == 'ceil') b.max.y = Math.min(b.max.y, 2.45); const m = b.getCenter(V(0, 0, 0)), z = b.getSize(V(0, 0, 0)).length() / 2, dir = (d.k == 'wall' ? V(.25, .12, 1) : d.k == 'rug' ? V(.25, 1, .7) : V(.6, .5, 1)).normalize();
  TR.s.add(g); TR.c.position.copy(m).addScaledVector(dir, z / Math.sin(11 * PI / 180)); TR.c.lookAt(m); TR.r.render(TR.s, TR.c); TR.s.remove(g); tidy(g); const u = TR.r.domElement.toDataURL(); thumbs.set(k, u); return u;
}
let job = 0;
function fill() { const my = ++job, l = [...$('opts').querySelectorAll('img')]; (function next() { if (my != job) return; const t = performance.now(); while (l.length && performance.now() - t < 12) { const e = l.shift(); e.src = thumb(e.dataset.t, colours(R0(), step(), e.dataset.t)); } l.length && requestAnimationFrame(next); })(); }
const key = e => e.dataset.id;
function panel() {
  const s = step(), r = R0(), id = active(), o = $('opts'), x = o.scrollLeft, same = o.dataset.s == S.cur + s.k;
  $('rooms').innerHTML = SPEC.map((q, i) => `<button data-i="${i}" aria-pressed="${i == S.cur}">${q.name}</button>`).join('');
  $('steps').innerHTML = ST().map((q, i) => `<button data-i="${i}" aria-current="${i == S.step}" class="${q.many ? r.extra.length ? 'y' : '' : q.o ? r.pick[q.k] ? 'y' : '' : r.seen[q.k] ? 'y' : ''}">${q.n}</button>`).join('');
  const cs = $('steps').children[S.step]; $('steps').scrollLeft = cs.offsetLeft - $('steps').clientWidth / 2 + cs.offsetWidth / 2;
  if (!same || !s.o) { const F0 = s.k == 'walls' ? WALLS : FLOORS; o.innerHTML = (s.o || Object.keys(F0)).map(k => `<button class="card" data-id="${k}">${s.o ? `<img data-t="${k}" alt="" draggable="false">` : '<canvas width="160" height="160"></canvas>'}<span>${s.o ? DEF[k].name : F0[k][0]}</span></button>`).join(''); o.dataset.s = S.cur + s.k; if (same) o.scrollLeft = x; }
  o.querySelectorAll('.card').forEach(e => e.setAttribute('aria-pressed', s.many ? r.extra.includes(key(e)) : s.o ? r.pick[s.k] == key(e) : key(e) == (s.k == 'walls' ? r.wp : r.fl)));
  if (s.o) fill(); else o.querySelectorAll('canvas').forEach(c => { const k = c.parentElement.dataset.id, t = s.k == 'walls' ? wallTile(k, r.wc[Math.max(0, part - 1)], 160) : floorTile(k, 160, r.fc); c.getContext('2d').drawImage(t.image, 0, 0); });
  const ps = s.k == 'walls' ? ['Both walls', 'Back', 'Side'] : s.k == 'floor' ? ['Floor'] : id ? PARTS[id] : []; if (part >= ps.length) part = 0;
  const cur = s.k == 'walls' ? r.wc[Math.max(0, part - 1)] : s.k == 'floor' ? r.fc : id && colours(r, s, id)[part], cc = p => s.k == 'walls' ? r.wc[Math.max(0, p - 1)] : s.k == 'floor' ? r.fc || '#d2a86f' : colours(r, s, id)[p];
  $('parts').innerHTML = id ? '<b>Colour</b>' + ps.map((p, i) => `<button data-p="${i}" aria-pressed="${i == part}"><i style="background:${cc(i)}"></i>${p}</button>`).join('') : `<span>${s.many ? 'Add as many as you like.' : 'Tap a design, or drag it into the room.'}</span>`;
  const cx = $('cols').scrollLeft; $('cols').innerHTML = (s.k == 'floor' ? `<button class="chip" data-c="" aria-pressed="${!r.fc}">Natural</button>` : '') + COL.map(([n, c]) => `<button class="sw" style="background:${c}" data-c="${c}" aria-label="${n}" aria-pressed="${c == cur}"></button>`).join('') + `<label class="sw" title="Any colour"><input type="color" id="own" aria-label="Any colour" value="${cur || '#d2a86f'}"></label>`; $('cols').classList.toggle('off', !id); $('cols').inert = !id; $('cols').scrollLeft = cx;
  $('own').oninput = e => { const v = e.target.value; clearTimeout(tint.t); tint.t = setTimeout(() => tint(v), 40); }; $('own').onchange = e => { clearTimeout(tint.t); tint(e.target.value, 1); };
  $('back').disabled = !S.step; const last = S.step >= CORE - 1; $('next').textContent = last ? 'Finish' : 'Next: ' + ST()[S.step + 1].n; $('finish').hidden = last; $('bar').style.width = Math.min(100, (S.step + 1) / CORE * 100) + '%';
}
$('rooms').onclick = e => { const b = e.target.closest('button'); if (b && +b.dataset.i != S.cur) { S.cur = +b.dataset.i; S.step = 0; refresh(); commit(); go(0); } };
$('steps').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
$('parts').onclick = e => { const b = e.target.closest('button'); if (b) { part = +b.dataset.p; panel(); } };
$('cols').onclick = e => { const b = e.target.closest('button'); if (b) tint(b.dataset.c || null, 1); };
$('back').onclick = () => go(S.step - 1); $('next').onclick = () => S.step >= CORE - 1 ? finish() : go(S.step + 1); $('finish').onclick = () => finish();

/* ---------- drag a design up into the room: it always lands in its own place ---------- */
let cd = null, skip = false;
const drop = e => { const s = $('stage').getBoundingClientRect(); return e.clientX > s.left && e.clientX < s.right && e.clientY > s.top && e.clientY < s.bottom; };
$('opts').addEventListener('pointerdown', e => { const b = e.target.closest('.card'); skip = false; cd = b && { b, id: b.dataset.id, x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', e => {
  if (!cd) return; const dx = e.clientX - cd.x, dy = e.clientY - cd.y;
  if (!cd.g) { if (Math.hypot(dx, dy) < 10 || e.pointerType != 'mouse' && -dy < Math.abs(dx)) return; const p = cd.b.firstElementChild; cd.g = p.tagName == 'CANVAS' ? Object.assign(new Image(), { src: p.toDataURL() }) : p.cloneNode(); cd.g.id = 'ghost'; document.body.append(cd.g); skip = true; if (step().o) mark(cd.id); }
  cd.g.style.transform = `translate(${e.clientX - 60}px,${e.clientY - 90}px)`; cd.g.classList.toggle('in', drop(e));
});
addEventListener('pointerup', e => { if (cd?.g) { cd.g.remove(); if (drop(e)) choose(cd.id, 1); else mark(); } cd = null; });
addEventListener('pointercancel', () => { if (cd?.g) { cd.g.remove(); mark(); } cd = null; });
$('opts').addEventListener('click', e => { const b = e.target.closest('.card'); if (b && !skip) choose(b.dataset.id); skip = false; });

/* ---------- the room: swipe to turn, tap a piece to change it ---------- */
let sw = null;
canvas.onpointerdown = e => { if (sw) return; try { canvas.setPointerCapture(e.pointerId); } catch { } sw = { id: e.pointerId, x: e.clientX, y: e.clientY, m: 0 }; };
canvas.onpointermove = e => { if (!sw || sw.id != e.pointerId) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw.m += Math.abs(dx) + Math.abs(dy); sw.x = e.clientX; sw.y = e.clientY; if (sw.m < 8) return; view.az = clamp(view.az - dx * .006, .22, 1.35); view.el = clamp(view.el + dy * .005, .2, 1.15); dirty = 2; };
canvas.onpointerup = canvas.onpointercancel = e => {
  if (!sw || sw.id != e.pointerId) return; const m = sw.m; sw = null; if (m >= 8 || e.type != 'pointerup') return; const b = canvas.getBoundingClientRect(); let hit = null;
  for (const [ox, oy] of [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]]) { ray.setFromCamera(new T.Vector2((e.clientX + ox - b.left) / b.width * 2 - 1, 1 - (e.clientY + oy - b.top) / b.height * 2), cam); const h = ray.intersectObjects([shell, ...objs], true).find(h => { let o = h.object; if (o.userData.blob) return false; while (o && !o.userData.step) o = o.parent; return h.o = o; }); if (h && (!hit || /walls|floor|rug/.test(hit.o.userData.step))) hit = h; if (hit && !/walls|floor|rug/.test(hit.o.userData.step)) break; }
  if (!hit) return; const u = hit.o.userData; if (u.step == 'extra') lastX = u.id; go(ST().findIndex(s => s.k == u.step)); if (u.step == 'walls') { part = u.part + 1; panel(); }
};

/* ---------- finish: mood, shape, name, save ---------- */
const SHAPES = { Story: [1440, 2420], Portrait: [1700, 2000], Square: [1900, 1900] }; let shape = 'Portrait', pic1 = null, dl = null, url = null, pt, turnNo = 0;
window.claude?.use?.('downloads').then(d => dl = d).catch(() => { });
function render(w, h) { marks.visible = false; R.setPixelRatio(1); R.setSize(w, h, false); aim(w / h); R.render(scene, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(canvas, 0, 0, w, h); marks.visible = true; return c; }
const title = () => $('pname').value.trim() || 'My ' + SPEC[S.cur].name.toLowerCase();
async function snap() {
  const my = ++turnNo, [w, h] = SHAPES[shape], p = render(w, h); size(); const m = 70, ft = 190, out = document.createElement('canvas'), n = title(); out.width = w + m * 2; out.height = h + m + ft; const x = out.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, out.width, out.height); x.drawImage(p, m, m);
  x.fillStyle = '#2b1a33'; try { await document.fonts.load('700 76px Gabarito'); } catch { } x.textBaseline = 'middle'; const r = R0(), cs = [...new Set([...r.wc, ...ST().filter(s => s.o && !s.many && r.pick[s.k] && DEF[r.pick[s.k]].soft).flatMap(s => colours(r, s, r.pick[s.k]).slice(0, 2))])].slice(0, 6), rw = cs.length * 84; let fs = 80; do { fs -= 4; x.font = `700 ${fs}px Gabarito, "Trebuchet MS", sans-serif`; } while (x.measureText(n).width > w - rw - 40 && fs > 24); x.fillText(n, m, h + m + ft / 2 + 4);
  cs.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(m + w - 32 - (cs.length - 1 - i) * 84, h + m + ft / 2, 32, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.14)'; x.lineWidth = 2; x.stroke(); });
  const b = await new Promise(q => out.toBlob(q, 'image/png')); if (my != turnNo) return; pic1 = b; url && URL.revokeObjectURL(url); url = URL.createObjectURL(b); $('shot').src = url;
  $('pshape').innerHTML = Object.keys(SHAPES).map(s => `<button class="chip" data-k="${s}" aria-pressed="${s == shape}">${s}</button>`).join(''); $('mood').innerHTML = Object.entries(TIMES).map(([k, t]) => `<button data-k="${k}" aria-pressed="${k == S.time}"><i style="background:linear-gradient(${t.sky})"></i>${k}</button>`).join('');
}
const finish = () => { $('pmsg').textContent = ''; snap().then(() => $('photo').open || $('photo').showModal()); };
$('pshape').onclick = e => { const b = e.target.closest('button'); if (b) { shape = b.dataset.k; snap(); } }; $('mood').onclick = e => { const b = e.target.closest('button'); if (b) { S.time = b.dataset.k; relight(); store(); snap(); } };
$('pname').oninput = () => { clearTimeout(pt); pt = setTimeout(snap, 350); }; $('pclose').onclick = () => $('photo').close();
$('again').onclick = () => { $('photo').close(); S.rooms[S.cur] = empty(S.cur); S.time = 'Morning'; S.step = 0; S.started = false; $('pname').value = ''; relight(); refresh(); commit(); $('start').hidden = false; };
$('psave').onclick = async () => {
  const name = title().replace(/[^\p{L}\p{N} _-]/gu, '') + '.png', msg = t => $('pmsg').textContent = t, manual = 'Press and hold the picture, then choose Save image.';
  if (dl) { try { await dl.save({ filename: name, data: pic1 }); msg('Done. Check your photos or downloads.'); } catch (e) { msg(e?.code == 'declined' ? 'Not saved. Tap Save picture to try again.' : e?.code == 'rate_limited' ? 'One moment, then try again.' : manual); } }
  else if (!window.claude) { const a = document.createElement('a'); a.href = url; a.download = name; a.click(); msg('Done. Check your photos or downloads.'); } else msg(manual);
};

/* ---------- start ---------- */
function covers() { // pictures on the opening screen are real rooms from the game
  const keep = clone(S), show = [[LOOKS[0], { sofa: 0, chair: 2, table: 0, rug: 2, lamp: 0, plant: 0, art: 2, extra: ['vase', 'bstack', 'dog'] }], [LOOKS[1], { bed: 0, side: 0, lamp: 0, store: 2, rug: 0, plant: 2, art: 6, extra: ['bench'] }]];
  show.forEach(([l, f], i) => { S.cur = i; compose(S.rooms[i], i, l, f); buildShell(); furnish(); $('cv' + i).src = render(700, 560).toDataURL('image/jpeg', .9); }); S = keep; size();
}
$('start').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.cur = +b.dataset.i; S.started = true; S.step = 0; $('start').hidden = true; refresh(); hist = []; commit(); go(0); size(); };
function begin(d) {
  let s = d?.rooms ? d : null; if (!s) try { s = JSON.parse(localStorage.getItem(KEY)); } catch { } if (okState(s)) S = { ...S, ...s }; S.step = clamp(S.step | 0, 0, 10);
  relight(); size(); covers(); $('start').hidden = S.started; refresh(); commit(); if (S.started) go(S.step); const ro = new ResizeObserver(size); ro.observe($('stage')); requestAnimationFrame(loop);
}
window.claude?.hot?.ready ? window.claude.hot.ready(begin) : begin();
window.__g = { S: () => S, objs: () => objs.map(o => [o.userData.step, o.userData.id, ...o.position.toArray().map(v => +v.toFixed(2))]), choose, go, at: k => { const o = objs.find(o => o.userData.step == k), b = new T.Box3().setFromObject(o).getCenter(V(0, 0, 0)).project(cam), r = canvas.getBoundingClientRect(); return [r.left + (b.x + 1) * r.width / 2, r.top + (1 - b.y) * r.height / 2]; } };
}
