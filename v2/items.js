// Furniture models, textures and catalogue. Every item is built from simple shapes; +z is the front.
const T = THREE;
T.ColorManagement.legacyMode = false; // colours match their swatches (three r149)
let G = null, seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const PI = Math.PI;

/* ---------- materials ---------- */
const mats = new Map(), glows = new Map();
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
const grain = canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); seed = 7;
  for (let i = 0; i < 70; i++) {
    x.strokeStyle = `rgba(60,25,0,${.03 + rnd() * .1})`; x.lineWidth = .5 + rnd() * 2;
    const y = rnd() * h, a = rnd() * 8; x.beginPath(); x.moveTo(0, y);
    x.bezierCurveTo(w * .3, y + a, w * .6, y - a, w, y + a * .3); x.stroke();
  }
});
const weave = canvasTex(128, 128, (x, w, h) => {
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 128; i += 4) { x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(i, 0, 2, h); x.fillRect(0, i, w, 2); }
}, true); weave.repeat.set(3, 3);
function M(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color, roughness: .8, ...o }));
  return mats.get(k);
}
const wd = new Map();
const W = c => wd.get(c) || (wd.set(c, new T.MeshStandardMaterial({ color: c, map: grain, roughness: .6 })), wd.get(c));
const fb = new Map();
const F = c => fb.get(c) || (fb.set(c, new T.MeshStandardMaterial({ color: c, map: weave, roughness: .95 })), fb.get(c));
const brass = M('#c9973f', { metalness: .55, roughness: .35 }), steel = M('#b9bec4', { metalness: .5, roughness: .35 }), black = M('#26232a', { roughness: .5 }), white = M('#f7f5f1', { roughness: .5 }), dark = M('#17151a', { roughness: .25 });
const glow = c => { if (!glows.has(c)) glows.set(c, new T.MeshStandardMaterial({ color: c, emissive: '#ffb45e', emissiveIntensity: 0, roughness: .9, side: T.DoubleSide })); return glows.get(c); };
const flame = new T.MeshBasicMaterial({ color: '#ffc04a' });
const skyCanvas = document.createElement('canvas'); skyCanvas.width = 64; skyCanvas.height = 128;
const skyTex = new T.CanvasTexture(skyCanvas); skyTex.encoding = T.sRGBEncoding;
const skyMat = new T.MeshBasicMaterial({ map: skyTex });

/* ---------- shapes ---------- */
const geos = new Map();
const geo = (k, f) => geos.get(k) || (geos.set(k, f()), geos.get(k));
function rbox(w, h, d, r) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  return geo(`b${w},${h},${d},${r}`, () => {
    if (r < .012) return new T.BoxGeometry(w, h, d);
    const s = 7, g = new T.BoxGeometry(1, 1, 1, s, s, s), p = g.attributes.position, n = g.attributes.normal, a = new T.Vector3(), b = new T.Vector3(), half = .5 / s;
    for (let i = 0; i < p.count; i++) {
      a.fromBufferAttribute(p, i); b.copy(a);
      b.x -= Math.sign(b.x) * half; b.y -= Math.sign(b.y) * half; b.z -= Math.sign(b.z) * half; b.normalize();
      p.setXYZ(i, (w / 2 - r) * Math.sign(a.x) + b.x * r, (h / 2 - r) * Math.sign(a.y) + b.y * r, (d / 2 - r) * Math.sign(a.z) + b.z * r);
      n.setXYZ(i, b.x, b.y, b.z);
    }
    return g;
  });
}
function add(g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz);
  o.castShadow = m !== flame && m !== skyMat; o.receiveShadow = true; G.add(o); return o;
}
const box = (w, h, d, x, y, z, m, r = .012, rx = 0, ry = 0, rz = 0) => add(rbox(w, h, d, r), m, x, y + h / 2, z, rx, ry, rz);
const cyl = (rt, rb, h, x, y, z, m, seg = 28, open = false) => add(geo(`c${rt},${rb},${h},${seg},${open}`, () => new T.CylinderGeometry(rt, rb, h, seg, 1, open)), m, x, y + h / 2, z);
const sph = (r, x, y, z, m, sx = 1, sy = 1, sz = 1) => { const o = add(geo('s' + r, () => new T.SphereGeometry(r, 24, 18)), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
const lathe = (pts, x, y, z, m) => add(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 32), m.side === T.DoubleSide ? m : dbl(m), x, y, z);
const dbls = new Map();
const dbl = m => { if (!dbls.has(m)) { const c = m.clone(); c.side = T.DoubleSide; dbls.set(m, c); } return dbls.get(m); };
const tor = (R, r, x, y, z, m, rx = 0, ry = 0, arc = PI * 2, rz = 0) => add(geo(`t${R},${r},${arc}`, () => new T.TorusGeometry(R, r, 10, 40, arc)), m, x, y, z, rx, ry, rz);
const tube = (pts, r, m) => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 28, r, 8), m);
function legs(w, d, h, m, r = .022, inset = .06, splay = 0) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const o = cyl(r, r * .75, h, sx * (w / 2 - inset), 0, sz * (d / 2 - inset), m, 14);
    o.rotation.set(-sz * splay, 0, sx * splay);
  }
}
const leafGeo = new Map();
function leaf(x, y, z, len, wid, ry, tilt, m, bend = .5) {
  const g = geo('leaf' + bend, () => {
    const g = new T.PlaneGeometry(1, 1, 4, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = p.getY(i) + .5, u = p.getX(i) * Math.pow(Math.sin(PI * Math.min(1, v * .93 + .05)), .8);
      p.setXYZ(i, u, v - bend * .3 * v * v, bend * v * v * .7 + Math.abs(u) * .25);
    }
    g.computeVertexNormals(); return g;
  });
  const o = add(g, m, x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(tilt, ry, 0); o.scale.set(wid, len, len); return o;
}
const L = (c, r = .7) => M(c, { side: T.DoubleSide, roughness: r });
const pot = (r, h, c, y = 0, x = 0, z = 0) => { lathe([[0, 0], [r * .7, 0], [r * .82, h * .3], [r, h], [r * .9, h], [r * .85, h * .85], [0, h * .85]], x, y, z, M(c, { roughness: .6 })); cyl(r * .86, r * .86, .01, x, y + h * .86, z, M('#4a3226')); };
const plane = (w, h, x, y, z, m, rx = 0) => { const o = add(new T.PlaneGeometry(w, h), m, x, y, z, rx); o.castShadow = false; return o; };
const pic = (w, h, draw, pw = 256) => new T.MeshStandardMaterial({ userData: { tmp: 1 }, map: canvasTex(pw, Math.round(pw * h / w), draw), roughness: .85 });
const light = (x, y, z, p = 1) => (G.userData.lights ||= []).push([x, y, z, p]);
const mix = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString();
const shade = (c, t) => t < 0 ? mix(c, '#1c1024', -t) : mix(c, '#ffffff', t);
function books(x, y, z, w, h, d) {
  const P = ['#d8573c', '#efb83f', '#2f6f73', '#f3ece0', '#36406b', '#d98fa0', '#7a8b52', '#e8dccb', '#8d3b4a'];
  let u = x - w / 2; const end = x + w / 2;
  while (u < end - .03) { const t = .022 + rnd() * .03, k = h * (.68 + rnd() * .3); if (u + t > end) break; box(t, k, d * (.75 + rnd() * .15), u + t / 2, y, z, M(P[rnd() * P.length | 0]), .003); u += t + .002; }
}
function cushion(x, y, z, s, m, rx = -.25, ry = 0, rz = 0) { return box(s, s, .15, x, y, z, m, .075, rx, ry, rz); }

/* ---------- sofas ---------- */
function sofa(w, n, a, b) {
  const m = F(a), d = .92;
  box(w, .26, d, 0, .12, 0, m, .06);
  box(w, .5, .2, 0, .34, -d / 2 + .1, m, .09);
  for (const s of [-1, 1]) box(.19, .36, d, s * (w / 2 - .095), .28, 0, m, .085);
  const sw = (w - .4) / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + .2 + sw * (i + .5);
    box(sw - .01, .16, .68, x, .36, .1, m, .06);
    box(sw - .03, .4, .18, x, .5, -.2, m, .085, -.14);
  }
  cushion(-w / 2 + .42, .5, -.02, .42, F(b), -.35, .3);
  if (n > 1) cushion(w / 2 - .42, .5, -.02, .38, F(shade(b, .35)), -.35, -.3);
  legs(w, d, .12, black, .025, .1);
}
/* ---------- catalogue ----------
 k: kind (floor | top | wall | ceil | rug), v: default height for wall items, fix: height is fixed,
 c: [main, accent], soft: recoloured by a look, tag: used by briefs, surf: things can stand on it */
const DEFS = [];
const def = (id, name, cat, k, c, f, o = {}) => DEFS.push({ id, name, cat, k, c, f, tag: '', ...o });
const OAK = '#c79a63', TEAK = '#9a6038', WALNUT = '#6b4331';

def('sofa3', 'Three-seat sofa', 'Seating', 'floor', ['#2f6f73', '#efb83f'], (a, b) => sofa(2.3, 3, a, b), { soft: 1, tag: 'sofa seat', back: 1, n: 3 });
def('sofa2', 'Love seat', 'Seating', 'floor', ['#d8573c', '#f3ddc3'], (a, b) => sofa(1.65, 2, a, b), { soft: 1, tag: 'sofa seat', back: 1, n: 2 });
def('sofaL', 'Corner sofa', 'Seating', 'floor', ['#e8dccb', '#d8573c'], (a, b) => {
  sofa(2.7, 3, a, b); box(.95, .26, .95, .88, .12, .9, F(a), .06); box(.93, .16, 1.02, .87, .36, .87, F(a), .06);
}, { soft: 1, tag: 'sofa seat', back: 1, n: 4 });
def('armchair', 'Armchair', 'Seating', 'floor', ['#d98fa0', '#f3ece0'], (a, b) => {
  const m = F(a); box(.82, .24, .8, 0, .16, 0, m, .08); box(.56, .16, .62, 0, .37, .08, m, .07);
  box(.8, .62, .2, 0, .34, -.3, m, .1, -.12); for (const s of [-1, 1]) box(.17, .32, .74, s * .33, .34, .02, m, .08);
  cushion(0, .5, -.08, .38, F(b), -.35); legs(.8, .78, .17, W(TEAK), .024, .1, .12);
}, { soft: 1, tag: 'armchair seat' });
def('cane', 'Cane lounge chair', 'Seating', 'floor', ['#f3ece0', TEAK], (a, b) => {
  const m = W(b); for (const s of [-1, 1]) { box(.045, .6, .045, s * .32, 0, .32, m); box(.045, .82, .045, s * .32, 0, -.32, m, .01, -.12); box(.06, .035, .74, s * .32, .58, 0, m); box(.04, .04, .66, s * .32, .3, 0, m); }
  box(.6, .11, .64, 0, .32, .02, F(a), .05); box(.62, .05, .04, 0, .8, -.4, m, .01, -.12); box(.62, .05, .04, 0, .42, -.33, m, .01, -.12);
  const c = canvasTex(128, 128, (x) => { x.fillStyle = '#e5c793'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#a97f45'; x.lineWidth = 2; for (let i = -128; i < 256; i += 14) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.moveTo(i + 128, 0); x.lineTo(i, 128); x.stroke(); } });
  box(.6, .36, .012, 0, .45, -.365, new T.MeshStandardMaterial({ map: c }), .001, -.12);
}, { tag: 'armchair seat', soft: 1 });
def('dchair', 'Dining chair', 'Seating', 'floor', ['#efb83f', OAK], (a, b) => {
  const m = W(b); legs(.46, .46, .44, m, .02, .04, .06); box(.46, .05, .46, 0, .43, 0, F(a), .025);
  for (const s of [-1, 1]) box(.03, .42, .03, s * .19, .45, -.21, m, .01, -.1); box(.44, .17, .035, 0, .7, -.235, m, .017, -.1);
}, { tag: 'seat', soft: 1 });
def('stool', 'Bar stool', 'Seating', 'floor', ['#d8573c', '#26232a'], (a, b) => { const m = M(b); legs(.42, .42, .68, m, .014, .06, .07); tor(.17, .011, 0, .25, 0, m, PI / 2); cyl(.19, .19, .07, 0, .67, 0, F(a)); }, { tag: 'seat', soft: 1 });
def('pouf', 'Floor pouf', 'Seating', 'floor', ['#d8573c', '#f3ece0'], (a, b) => { sph(.3, 0, .2, 0, F(a), 1, .66, 1); for (let i = 0; i < 8; i++) tor(.302, .008, 0, .2, 0, M(b), 0, i * PI / 8).scale.set(1, .66, 1); }, { tag: 'seat cushion', soft: 1 });
def('fcush', 'Floor cushions', 'Seating', 'floor', ['#efb83f', '#8d3b4a'], (a, b) => { box(.62, .15, .62, 0, 0, 0, F(a), .07); box(.56, .14, .56, .03, .14, .02, F(b), .065, 0, .3); }, { tag: 'cushion seat', soft: 1 });
def('bench', 'Upholstered bench', 'Seating', 'floor', ['#7a8b52', OAK], (a, b) => { box(1.25, .14, .42, 0, .34, 0, F(a), .06); legs(1.25, .42, .36, W(b), .022, .08, .08); }, { tag: 'seat', soft: 1 });
def('office', 'Desk chair', 'Seating', 'floor', ['#36406b', '#b9bec4'], (a, b) => {
  const m = M(b, { metalness: .4, roughness: .4 }); for (let i = 0; i < 5; i++) { const t = i * PI * .4; box(.28, .025, .04, Math.sin(t) * .14, .06, Math.cos(t) * .14, m, .01, 0, t + PI / 2); sph(.032, Math.sin(t) * .28, .033, Math.cos(t) * .28, black); }
  cyl(.025, .025, .36, 0, .08, 0, m); box(.5, .09, .48, 0, .43, .02, F(a), .045); box(.46, .5, .08, 0, .6, -.24, F(a), .04, -.1); box(.05, .3, .03, 0, .45, -.27, m);
}, { tag: 'seat', soft: 1 });
def('jhoola', 'Jhoola swing', 'Seating', 'floor', ['#8d3b4a', TEAK, '#efb83f'], (a, b, c) => {
  const m = W(b); for (const s of [-1, 1]) { for (const z of [-1, 1]) box(.07, 2.06, .07, s * .92, 0, z * .3, m, .02, -z * .14); box(.07, .07, .5, s * .92, .5, 0, m); sph(.05, s * .92, 2.1, 0, brass); for (const z of [-1, 1]) cyl(.009, .009, 1.5, s * .66, .5, z * .22, brass, 8); }
  box(2, .09, .09, 0, 1.98, 0, m, .03); box(1.5, .06, .6, 0, .45, 0, m, .02); box(1.4, .09, .54, 0, .51, 0, F(a), .045);
  cushion(-.5, .58, -.12, .36, F(c), -.3, .3); cushion(.5, .58, -.12, .36, F(c), -.3, -.3); box(1.44, .3, .035, 0, .55, -.27, m, .015);
}, { tag: 'seat', soft: 1, n: 2 });
def('diwan', 'Diwan daybed', 'Seating', 'floor', ['#f3ece0', '#2f6f73', TEAK], (a, b, c) => {
  const m = W(c); box(1.95, .1, .85, 0, .22, 0, m, .02); for (const x of [-1, 1]) for (const z of [-1, 1]) lathe([[0, 0], [.03, 0], [.05, .06], [.03, .12], [.055, .22]], x * .88, 0, z * .34, m);
  box(1.88, .17, .8, 0, .32, 0, F(a), .06); for (const s of [-1, 1]) { const o = cyl(.12, .12, .74, s * .8, .2, 0, F(b)); o.rotation.x = PI / 2; o.position.y = .59; }
  for (let i = -1; i < 2; i++) cushion(i * .45, .48, -.27, .38, F(i ? shade(b, .3) : a), -.3);
}, { tag: 'seat sofa', soft: 1, back: 1, n: 3 });

/* ---------- tables ---------- */
def('coffee', 'Round coffee table', 'Tables', 'floor', [OAK, '#26232a'], (a, b) => { cyl(.46, .46, .045, 0, .36, 0, W(a), 48); cyl(.2, .27, .36, 0, 0, 0, W(a), 40); }, { surf: 1, tag: 'table' });
def('coffee2', 'Marble coffee table', 'Tables', 'floor', ['#f3efec', '#c9973f'], (a, b) => { box(1.15, .045, .62, 0, .38, 0, M(a, { roughness: .2 }), .02); const m = M(b, { metalness: .5, roughness: .35 }); legs(1.15, .62, .38, m, .014, .08); box(1, .012, .48, 0, .12, 0, m); }, { surf: 1, tag: 'table' });
def('side', 'Side table', 'Tables', 'floor', ['#d8573c', '#d8573c'], a => { const m = M(a, { roughness: .4 }); cyl(.24, .24, .025, 0, .5, 0, m, 40); cyl(.018, .018, .5, 0, 0, 0, m); cyl(.15, .17, .025, 0, 0, 0, m, 40); }, { surf: 1, tag: 'table' });
def('dining', 'Dining table', 'Tables', 'floor', [TEAK, TEAK], a => { box(1.9, .055, .92, 0, .7, 0, W(a), .025); for (const s of [-1, 1]) { box(.08, .7, .62, s * .68, 0, 0, W(a), .02); } box(1.36, .07, .05, 0, .28, 0, W(a)); }, { surf: 1, tag: 'dining' });
def('dround', 'Tulip dining table', 'Tables', 'floor', ['#f7f5f1', '#f7f5f1'], a => { const m = M(a, { roughness: .25 }); cyl(.6, .57, .035, 0, .7, 0, m, 56); lathe([[.32, 0], [.3, .015], [.08, .06], [.045, .3], [.06, .6], [.16, .7]], 0, 0, 0, m); }, { surf: 1, tag: 'dining' });
def('desk', 'Writing desk', 'Tables', 'floor', [WALNUT, '#c9973f'], (a, b) => { const m = W(a); box(1.3, .04, .62, 0, .71, 0, m, .015); box(1.24, .11, .56, 0, .6, 0, m); legs(1.3, .62, .6, m, .024, .07, .05); for (const s of [-1, 1]) { box(.56, .085, .02, s * .3, .612, .28, W(shade(a, .1))); sph(.014, s * .3, .655, .3, M(b, { metalness: .5 })); } }, { surf: 1, tag: 'desk' });
def('console', 'Console table', 'Tables', 'floor', [OAK, '#26232a'], (a, b) => { box(1.2, .035, .34, 0, .76, 0, W(a)); for (const s of [-1, 1]) { tor(.17, .013, s * .5, .17, 0, M(b), 0, PI / 2); box(.022, .44, .022, s * .5, .33, 0, M(b)); } box(1, .022, .022, 0, .33, 0, M(b)); }, { surf: 1, back: 1, tag: 'table' });
def('night', 'Bedside table', 'Tables', 'floor', [OAK, '#f3ece0'], (a, b) => { legs(.46, .4, .16, W(a), .018, .05); box(.46, .38, .4, 0, .15, 0, W(a), .02); for (const y of [.18, .35]) { box(.4, .145, .02, 0, y, .195, M(b), .01); sph(.013, 0, y + .075, .215, brass); } }, { surf: 1, back: 1, tag: 'bedside' });

/* ---------- beds ---------- */
function bed(w, a, b, wood, head = 1) {
  box(w + .1, .22, 2.08, 0, .1, 0, wood, .03); legs(w, 2, .12, wood, .03, .1); box(w, .22, 1.98, 0, .3, .02, white, .07);
  box(w + .07, .13, 1.36, 0, .43, .34, F(a), .06); box(w + .09, .24, 1.3, 0, .29, .4, F(a), .05); box(w + .08, .06, .3, 0, .515, -.24, F(shade(a, .4)), .03);
  const n = w > 1.2 ? 2 : 1; for (let i = 0; i < n; i++) { const x = n > 1 ? (i - .5) * w * .48 : 0; box(w / n * .8, .15, .42, x, .5, -.7, white, .07, -.35); box(w / n * .55, .36, .13, x, .52, -.5, F(b), .06, -.45); }
}
def('bed2', 'Double bed', 'Beds', 'floor', ['#7a8b52', '#efb83f', OAK], (a, b, c) => { bed(1.65, a, b, W(c)); box(1.8, .95, .12, 0, .1, -1.06, F(shade(a, -.2)), .055); }, { soft: 1, tag: 'bed', back: 1 });
def('poster', 'Four-poster bed', 'Beds', 'floor', ['#f3ece0', '#8d3b4a', WALNUT], (a, b, c) => {
  const m = W(c); bed(1.65, a, b, m); for (const x of [-1, 1]) for (const z of [-1, 1]) { lathe([[.04, 0], [.04, .5], [.05, .55], [.028, .62], [.028, 1.95], [.045, 2], [.0, 2.08]], x * .88, 0, z * 1.04, m); if (z < 0) box(.05, 1.5, .4, x * .87, .45, z * .83, F(b), .025); }
  for (const x of [-1, 1]) box(.04, .04, 2.08, x * .88, 1.94, 0, m); for (const z of [-1, 1]) box(1.76, .04, .04, 0, 1.94, z * 1.04, m); box(1.72, .7, .05, 0, .35, -1.04, m, .02);
}, { soft: 1, tag: 'bed', back: 1 });
def('bed1', 'Single bed', 'Beds', 'floor', ['#d98fa0', '#36406b', OAK], (a, b, c) => { bed(1, a, b, W(c)); box(1.1, .75, .06, 0, .1, -1.05, W(c), .03); }, { soft: 1, tag: 'bed', back: 1 });

/* ---------- storage ---------- */
def('bookcase', 'Bookcase', 'Storage', 'floor', [WALNUT, WALNUT], a => {
  const m = W(a); for (const s of [-1, 1]) box(.035, 1.95, .32, s * .5, 0, 0, m); box(.98, 1.95, .015, 0, 0, -.15, W(shade(a, -.15)));
  for (let i = 0; i < 6; i++) box(1, .03, .32, 0, i * .384, 0, m);
  for (let i = 0; i < 5; i++) { const y = i * .384 + .03; if (i == 2) { books(-.22, y, 0, .48, .33, .28); lathe([[0, 0], [.05, 0], [.075, .08], [.03, .16], [.04, .19]], .26, y, .02, M('#2f6f73')); } else if (i == 4) { books(.2, y, 0, .5, .32, .28); sph(.075, -.27, y + .075, .02, M('#efb83f')); } else books(0, y, 0, .92, .34, .28); }
}, { tag: 'books', back: 1 });
def('ladder', 'Ladder shelf', 'Storage', 'floor', [OAK, '#26232a'], (a, b) => { const m = M(b); for (const s of [-1, 1]) { box(.03, 1.85, .03, s * .36, 0, -.16, m); box(.03, 1.9, .03, s * .36, 0, .0, m, .01, -.17); } for (let i = 0; i < 4; i++) box(.72, .028, .4 - i * .07, 0, .2 + i * .48, -.0 - i * .035, W(a)); books(-.12, .23, .02, .4, .28, .26); box(.24, .1, .2, .1, .71, -.02, F('#d8573c'), .03); pot(.07, .1, '#f3ece0', 1.19, -.15, -.04); for (let i = 0; i < 7; i++) leaf(-.15, 1.28, -.04, .16, .06, i, .4, L('#4d8a4a')); books(.12, 1.67, -.08, .26, .22, .16); }, { tag: 'books', back: 1 });
def('wardrobe', 'Wardrobe', 'Storage', 'floor', ['#2f6f73', '#c9973f'], (a, b) => { const m = M(a, { roughness: .55 }); box(1.35, 2, .56, 0, .06, 0, m, .02); box(1.27, .06, .5, 0, 0, 0, black); for (const s of [-1, 1]) { box(.645, 1.9, .025, s * .333, .11, .285, m, .01); box(.5, .82, .012, s * .333, 1.08, .3, M(shade(a, .14)), .005); box(.5, .75, .012, s * .333, .22, .3, M(shade(a, .14)), .005); box(.016, .22, .02, s * .05, .95, .31, M(b, { metalness: .5, roughness: .35 })); } box(1.41, .05, .6, 0, 2.05, 0, m, .02); }, { tag: 'storage', back: 1, surf: 1 });
def('almirah', 'Painted almirah', 'Storage', 'floor', ['#d8573c', '#efb83f'], (a, b) => {
  const m = W(a); box(1.05, 1.7, .48, 0, .12, 0, m, .02); legs(1.05, .48, .12, m, .04, .08); box(1.15, .07, .54, 0, 1.8, 0, W(shade(a, -.25)), .02);
  const p = pic(1, 2, (x, w, h) => { x.fillStyle = shade(a, .06); x.fillRect(0, 0, w, h); x.strokeStyle = b; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28); for (const cy of [.28, .72]) for (let i = 0; i < 8; i++) { x.save(); x.translate(w / 2, h * cy); x.rotate(i * PI / 4); x.fillStyle = i % 2 ? b : '#f7efe0'; x.beginPath(); x.ellipse(0, -44, 14, 34, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = '#2f6f73'; for (const cy of [.28, .72]) { x.beginPath(); x.arc(w / 2, h * cy, 16, 0, 7); x.fill(); } });
  for (const s of [-1, 1]) { plane(.48, 1.55, s * .255, .97, .246, p); sph(.02, s * .04, .97, .26, brass); }
}, { tag: 'storage', back: 1, surf: 1 });
def('sideb', 'Sideboard', 'Storage', 'floor', [TEAK, '#e5c793'], (a, b) => { box(1.6, .5, .42, 0, .2, 0, W(a), .02); legs(1.6, .42, .2, W(a), .02, .09, .1); for (let i = -1; i < 2; i++) { box(.5, .43, .015, i * .517, .235, .21, M(b), .005); for (let j = -5; j <= 5; j++) box(.012, .41, .008, i * .517 + j * .043, .245, .219, W(a), .001); } }, { surf: 1, back: 1, tag: 'storage' });
def('drawers', 'Chest of drawers', 'Storage', 'floor', ['#f3ece0', '#c9973f'], (a, b) => { const m = M(a, { roughness: .5 }); box(.92, .82, .46, 0, .1, 0, m, .02); legs(.92, .46, .1, W(OAK), .025, .08); for (let i = 0; i < 3; i++) { box(.84, .235, .02, 0, .14 + i * .255, .228, M(shade(a, -.05)), .01); for (const s of [-1, 1]) sph(.017, s * .24, .26 + i * .255, .25, M(b, { metalness: .5 })); } }, { surf: 1, back: 1, tag: 'storage' });
def('tvunit', 'TV and stand', 'Storage', 'floor', [OAK, '#26232a'], (a, b) => { box(1.7, .3, .4, 0, .14, 0, W(a), .02); legs(1.7, .4, .14, black, .016, .1); for (const s of [-1, 1]) box(.52, .24, .015, s * .55, .17, .2, W(shade(a, .12))); box(1.25, .72, .035, 0, .5, -.02, dark, .012); box(1.21, .68, .002, 0, .52, -.0, M('#2c3550', { roughness: .15 }), .001); box(.3, .02, .2, 0, .44, -.02, black); }, { back: 1, tag: 'tv' });

/* ---------- kitchen ---------- */
const cab = (w, a, b, n = 2, top = '#f3efec') => { box(w, .78, .58, 0, .08, 0, M(a, { roughness: .5 })); box(w, .08, .5, 0, 0, -.02, black); box(w + .01, .04, .63, 0, .86, .01, M(top, { roughness: .2 }), .012); for (let i = 0; i < n; i++) { const x = -w / 2 + w / n * (i + .5); box(w / n - .015, .74, .02, x, .1, .295, M(shade(a, .07), { roughness: .5 }), .008); box(.14, .014, .02, x, .74, .315, M(b, { metalness: .5, roughness: .35 }), .005); } };
def('kbase', 'Kitchen counter', 'Kitchen', 'floor', ['#7a8b52', '#c9973f'], (a, b) => cab(1.2, a, b), { surf: 1, back: 1, tag: 'counter' });
def('ksink', 'Sink counter', 'Kitchen', 'floor', ['#7a8b52', '#c9973f'], (a, b) => { cab(1.2, a, b); box(.56, .012, .4, 0, .895, .02, steel, .005); box(.48, .01, .32, 0, .902, .02, M('#7d848b', { metalness: .4 }), .005); tube([[0, .9, -.22], [0, 1.2, -.22], [0, 1.27, -.12], [0, 1.18, -.03]], .014, M(b, { metalness: .5, roughness: .3 })); }, { surf: 1, back: 1, tag: 'counter' });
def('kstove', 'Cooker', 'Kitchen', 'floor', ['#f7f5f1', '#26232a'], (a, b) => { box(.62, .88, .6, 0, 0, 0, M(a, { roughness: .3 }), .015); box(.5, .42, .012, 0, .16, .3, M(b, { roughness: .15 }), .005); box(.44, .02, .025, 0, .63, .32, steel); box(.6, .02, .56, 0, .885, 0, dark); for (const x of [-1, 1]) for (const z of [-1, 1]) { tor(.07, .009, x * .14, .912, z * .13, steel, PI / 2); } for (let i = -2; i < 3; i++) sph(.02, i * .1, .75, .305, M(b)); cyl(.12, .11, .12, -.14, .915, .13, M('#d8573c', { roughness: .3 })); cyl(.125, .125, .015, -.14, 1.035, .13, M('#b4432c', { roughness: .3 })); sph(.018, -.14, 1.06, .13, black); }, { back: 1, tag: 'cooker' });
def('kfridge', 'Retro fridge', 'Kitchen', 'floor', ['#8fc7c4', '#b9bec4'], (a, b) => { const m = M(a, { roughness: .25 }); box(.68, 1.12, .62, 0, .06, 0, m, .07); box(.68, .52, .62, 0, 1.19, 0, m, .07); box(.6, .06, .5, 0, 0, 0, black); for (const [y, h] of [[.8, .26], [1.28, .2]]) box(.025, h, .035, -.27, y, .325, M(b, { metalness: .6, roughness: .25 }), .012); }, { back: 1, tag: 'fridge' });
def('kisland', 'Kitchen island', 'Kitchen', 'floor', ['#36406b', TEAK], (a, b) => { box(1.6, .84, .62, 0, .04, -.06, M(a), .015); for (let i = -7; i <= 7; i++) box(.012, .78, .01, i * .105, .07, .252, M(shade(a, .12)), .002); box(1.8, .055, .95, 0, .88, .05, W(b), .02); }, { surf: 1, tag: 'counter dining' });
def('kwall', 'Wall cabinets', 'Kitchen', 'wall', ['#7a8b52', '#c9973f'], (a, b) => { box(1.2, .62, .32, 0, -.31, .16, M(a), .012); for (const s of [-1, 1]) { box(.585, .59, .02, s * .299, -.295, .325, M(shade(a, .07)), .008); sph(.014, s * .05, -.22, .345, M(b, { metalness: .5 })); } }, { v: 1.75, tag: 'storage' });
def('kshelf', 'Crockery shelves', 'Kitchen', 'wall', [OAK, '#c9973f'], (a, b) => { for (const y of [-.24, .14]) { box(1.1, .03, .24, 0, y, .12, W(a)); for (const s of [-1, 1]) box(.015, .12, .2, s * .42, y - .12, .1, M(b, { metalness: .5 })); } for (let i = 0; i < 4; i++) { cyl(.045, .035, .08, -.4 + i * .13, -.21, .13, M(['#d8573c', '#efb83f', '#2f6f73', '#f7f5f1'][i])); } for (let i = 0; i < 5; i++) cyl(.09, .07, .014, .3, -.21 + i * .016, .13, i % 2 ? M('#8fc7c4') : white); for (let i = 0; i < 4; i++) { cyl(.05, .05, .15, -.38 + i * .14, .17, .13, M(['#b8562c', '#e0a93b', '#6c7a3b', '#8b4b2e'][i], { roughness: .3 })); cyl(.052, .052, .02, -.38 + i * .14, .32, .13, W(TEAK)); } pot(.06, .09, '#f3ece0', .17, .36, .13); for (let i = 0; i < 7; i++) leaf(.36, .25, .13, .15, .05, i, .5, L('#5b9a4f')); }, { v: 1.7, tag: 'shelf' });
def('khood', 'Cooker hood', 'Kitchen', 'wall', ['#b9bec4', '#b9bec4'], a => { const m = M(a, { metalness: .4, roughness: .35 }); box(.62, .06, .46, 0, -.3, .23, m); const o = add(new T.CylinderGeometry(.17, .42, .3, 4, 1), m, 0, -.09, .22, 0, PI / 4); o.scale.z = .75; box(.22, .5, .2, 0, .04, .12, m); }, { v: 1.75, tag: '' });

/* ---------- lighting ---------- */
def('floorl', 'Floor lamp', 'Lighting', 'floor', ['#f3ddc3', '#c9973f'], (a, b) => { const m = M(b, { metalness: .5, roughness: .35 }); cyl(.15, .16, .025, 0, 0, 0, m, 40); cyl(.012, .012, 1.35, 0, 0, 0, m); cyl(.15, .23, .3, 0, 1.28, 0, glow(a), 40, true); light(0, 1.42, 0); }, { tag: 'lamp', lamp: 1 });
def('arcl', 'Arc lamp', 'Lighting', 'floor', ['#efb83f', '#b9bec4'], (a, b) => { const m = M(b, { metalness: .5, roughness: .3 }); cyl(.17, .17, .06, -.55, 0, 0, M('#f3efec', { roughness: .3 }), 40); tube([[-.55, .05, 0], [-.56, 1.1, 0], [-.35, 1.75, 0], [.1, 1.93, 0], [.5, 1.7, 0]], .014, m); const o = add(new T.SphereGeometry(.22, 28, 14, 0, PI * 2, 0, PI / 2), glow(a), .52, 1.52, 0); sph(.06, .52, 1.56, 0, glow('#fff3dc')); light(.52, 1.42, 0, 1.1); }, { tag: 'lamp', lamp: 1 });
def('tablel', 'Table lamp', 'Lighting', 'top', ['#f3ddc3', '#2f6f73'], (a, b) => { lathe([[0, 0], [.06, 0], [.095, .07], [.08, .15], [.025, .2], [.018, .25]], 0, 0, 0, M(b, { roughness: .3 })); cyl(.09, .15, .19, 0, .24, 0, glow(a), 36, true); light(0, .36, 0, .7); }, { tag: 'lamp tlamp', lamp: 1 });
def('mush', 'Mushroom lamp', 'Lighting', 'top', ['#d8573c', '#f3ddc3'], (a, b) => { lathe([[0, 0], [.08, 0], [.05, .05], [.04, .17]], 0, 0, 0, glow(b)); add(new T.SphereGeometry(.15, 28, 14, 0, PI * 2, 0, PI / 2), glow(a), 0, .16, 0).scale.y = .85; light(0, .24, 0, .6); }, { tag: 'lamp tlamp', lamp: 1 });
def('samai', 'Brass samai lamp', 'Lighting', 'top', ['#c9973f', '#c9973f'], a => { const m = M(a, { metalness: .6, roughness: .3 }); lathe([[0, 0], [.1, 0], [.095, .02], [.03, .05], [.018, .1], [.03, .15], [.018, .2], [.016, .34], [.03, .37], [.09, .39], [.095, .41], [.02, .405], [.012, .47], [0, .5]], 0, 0, 0, m); for (let i = 0; i < 5; i++) { const t = i * PI * .4; sph(.012, Math.sin(t) * .085, .435, Math.cos(t) * .085, flame, .8, 1.8, .8); } light(0, .5, 0, .6); }, { tag: 'diya', lamp: 1 });
const cord = (y, h = 2.7) => cyl(.006, .006, h - y, 0, y, 0, black, 6);
def('pendant', 'Dome pendant', 'Lighting', 'ceil', ['#2f6f73', '#c9973f'], (a, b) => { cord(2.02); lathe([[.27, 0], [.25, .1], [.17, .19], [.04, .24], [.03, .3]], 0, 1.75, 0, glow(a)); sph(.065, 0, 1.79, 0, glow('#fff3dc')); light(0, 1.65, 0, 1.1); }, { tag: 'lamp pendant', lamp: 1 });
def('rattan', 'Woven pendant', 'Lighting', 'ceil', ['#dcb06d', '#dcb06d'], a => { cord(2.05); for (let i = 0; i < 9; i++) { const t = i / 8, r = .12 + .23 * Math.sin(PI * (.12 + t * .7)); tor(r, .011, 0, 2.05 - t * .42, 0, glow(a), PI / 2); } for (let i = 0; i < 12; i++) { const t = i * PI / 6; tube([0, .25, .5, .75, 1].map(k => { const r = .12 + .23 * Math.sin(PI * (.12 + k * .7)); return [Math.cos(t) * r, 2.05 - k * .42, Math.sin(t) * r]; }), .006, glow(a)); } sph(.07, 0, 1.86, 0, glow('#fff3dc')); light(0, 1.7, 0, 1.1); }, { tag: 'lamp pendant', lamp: 1 });
def('chand', 'Globe chandelier', 'Lighting', 'ceil', ['#fff3dc', '#c9973f'], (a, b) => { const m = M(b, { metalness: .5, roughness: .35 }); cord(1.95); cyl(.02, .02, .3, 0, 1.75, 0, m); for (let i = 0; i < 6; i++) { const t = i * PI / 3, r = .36, y = i % 2 ? 1.75 : 1.92; tube([[0, y + .05, 0], [Math.sin(t) * r * .6, y + .06, Math.cos(t) * r * .6], [Math.sin(t) * r, y, Math.cos(t) * r]], .008, m); sph(.08, Math.sin(t) * r, y, Math.cos(t) * r, glow(a)); } light(0, 1.65, 0, 1.3); }, { tag: 'lamp pendant', lamp: 1 });
def('lantern', 'Paper lanterns', 'Lighting', 'ceil', ['#f7efe0', '#d8573c'], (a, b) => { [[-.28, 2.05, .2, a], [.12, 1.72, .26, b], [.36, 2.2, .16, '#efb83f']].forEach(([x, y, r, c], i) => { sph(r, x, y, i * .08, glow(c), 1, .88, 1); for (let k = -2; k < 3; k++) tor(r * Math.cos(k * .42), .004, x, y + r * .88 * Math.sin(k * .42), i * .08, M(shade(c, -.2)), PI / 2); cyl(.004, .004, 2.7 - y - r * .8, x, y + r * .8, i * .08, black, 6); }); light(0, 1.6, .1, 1.1); }, { tag: 'lamp pendant festive', lamp: 1 });
def('fan', 'Ceiling fan', 'Lighting', 'ceil', [TEAK, '#c9973f'], (a, b) => { const m = M(b, { metalness: .5, roughness: .35 }); cyl(.014, .014, .3, 0, 2.38, 0, m); lathe([[0, 0], [.09, .01], [.11, .05], [.06, .1], [.02, .12]], 0, 2.27, 0, m); for (let i = 0; i < 4; i++) { const t = i * PI / 2 + .3, o = box(.52, .012, .13, Math.cos(t) * .36, 2.32, -Math.sin(t) * .36, W(a), .005); o.rotation.set(.12, t, 0, 'YXZ'); } }, { tag: 'fan' });
def('sconce', 'Wall light', 'Lighting', 'wall', ['#fff3dc', '#c9973f'], (a, b) => { const m = M(b, { metalness: .5, roughness: .35 }); const o = cyl(.05, .05, .02, 0, -.12, .01, m); o.rotation.x = PI / 2; tube([[0, -.1, .01], [0, -.12, .1], [0, -.02, .14]], .009, m); sph(.085, 0, .06, .14, glow(a)); light(0, .08, .3, .6); }, { v: 1.6, tag: 'lamp', lamp: 1 });
def('fairy', 'String lights', 'Lighting', 'wall', ['#ffd884', '#26232a'], (a, b) => { const p = []; for (let i = 0; i <= 24; i++) { const u = i / 24; p.push([-1.2 + u * 2.4, .12 - .22 * Math.abs(Math.sin(u * PI * 3)), .03]); } tube(p, .005, M(b)); p.forEach((q, i) => i % 2 == 0 && sph(.027, q[0], q[1] - .035, .04, glow(a))); light(0, 0, .35, .6); }, { v: 2.25, tag: 'festive', lamp: 1 });

/* ---------- rugs ---------- */
const rug = (w, d, draw, round) => { const m = pic(w, d, draw, 512); if (round) { cyl(w / 2, w / 2, .012, 0, 0, 0, F('#d9c3a0'), 64); const o = add(new T.CircleGeometry(w / 2, 64), m, 0, .014, 0, -PI / 2); o.castShadow = false; } else { box(w, .012, d, 0, 0, 0, F('#e8dccb'), .002); plane(w, d, 0, .014, 0, m, -PI / 2); } };
def('rborder', 'Bordered rug', 'Rugs', 'rug', ['#f3ddc3', '#d8573c'], (a, b) => rug(2.7, 1.8, (x, w, h) => { x.fillStyle = b; x.fillRect(0, 0, w, h); x.fillStyle = a; x.fillRect(26, 26, w - 52, h - 52); x.strokeStyle = b; x.lineWidth = 5; x.strokeRect(42, 42, w - 84, h - 84); }), { soft: 1, tag: 'rug' });
def('rdhurrie', 'Striped dhurrie', 'Rugs', 'rug', ['#36406b', '#f3ece0'], (a, b) => rug(2.6, 1.7, (x, w, h) => { x.fillStyle = b; x.fillRect(0, 0, w, h); const c = [a, '#d8573c', a, '#efb83f']; for (let i = 0; i < 13; i++) { x.fillStyle = c[i % 4]; x.fillRect(i * w / 13, 0, w / 26 * (i % 2 ? 1.2 : .7), h); } x.fillStyle = b; for (let i = 0; i < 13; i += 2) for (let j = 0; j < 12; j++) { x.save(); x.translate(i * w / 13 + 7, j * h / 12 + 14); x.rotate(PI / 4); x.fillRect(-4, -4, 8, 8); x.restore(); } }), { soft: 1, tag: 'rug pattern' });
def('rpersian', 'Persian rug', 'Rugs', 'rug', ['#8d2f39', '#26345c'], (a, b) => rug(2.8, 1.9, (x, w, h) => {
  const g = '#e3b868', cr = '#f3e3c4'; x.fillStyle = b; x.fillRect(0, 0, w, h); x.strokeStyle = g; x.lineWidth = 4; x.strokeRect(10, 10, w - 20, h - 20);
  const fl = (cx, cy, r, c1, c2) => { for (let i = 0; i < 8; i++) { x.save(); x.translate(cx, cy); x.rotate(i * PI / 4); x.fillStyle = c1; x.beginPath(); x.ellipse(0, -r * .6, r * .2, r * .42, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = c2; x.beginPath(); x.arc(cx, cy, r * .25, 0, 7); x.fill(); };
  for (let i = 0; i <= 14; i++) for (const y of [29, h - 29]) fl(29 + i * (w - 58) / 14, y, 12, i % 2 ? g : a, cr); for (let i = 1; i < 10; i++) for (const X of [29, w - 29]) fl(X, 29 + i * (h - 58) / 10, 12, i % 2 ? g : a, cr);
  x.fillStyle = a; x.fillRect(50, 50, w - 100, h - 100); x.strokeStyle = g; x.strokeRect(56, 56, w - 112, h - 112);
  seed = 5; for (let i = 0; i < 46; i++) fl(75 + rnd() * (w - 150), 72 + rnd() * (h - 144), 9, rnd() > .5 ? g : cr, b);
  x.fillStyle = b; x.beginPath(); for (let i = 0; i <= 64; i++) { const t = i / 64 * PI * 2, r = 1 + .1 * Math.cos(t * 12); x.lineTo(w / 2 + Math.cos(t) * 120 * r, h / 2 + Math.sin(t) * 82 * r); } x.fill(); x.strokeStyle = g; x.stroke(); fl(w / 2, h / 2, 66, cr, a); fl(w / 2, h / 2, 34, g, b);
}), { soft: 0, tag: 'rug pattern' });
def('rcheck', 'Checked rug', 'Rugs', 'rug', ['#d98fa0', '#f7efe0'], (a, b) => rug(2.3, 1.6, (x, w, h) => { const s = w / 10; for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s, j * s, s + 1, s + 1); } }), { soft: 1, tag: 'rug pattern' });
def('rjute', 'Round jute rug', 'Rugs', 'rug', ['#d2ac72', '#a87c43'], (a, b) => rug(2, 2, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); for (let r = 6; r < 256; r += 9) { x.strokeStyle = r > 205 && r < 235 ? '#f3ece0' : b; x.lineWidth = r > 205 && r < 235 ? 8 : 2; x.setLineDash([9, 4]); x.beginPath(); x.arc(w / 2, h / 2, r, 0, 7); x.stroke(); } }, true), { tag: 'rug' });
def('rsun', 'Sunrise rug', 'Rugs', 'rug', ['#efb83f', '#d8573c'], (a, b) => rug(2.2, 1.5, (x, w, h) => { x.fillStyle = '#f7e6d0'; x.fillRect(0, 0, w, h);[[.62, b], [.5, a], [.38, '#d98fa0'], [.26, '#8d3b4a'], [.13, a]].forEach(([r, c]) => { x.fillStyle = c; x.beginPath(); x.arc(w / 2, h, w * r * .72, 0, 7); x.fill(); }); }), { soft: 1, tag: 'rug pattern' });

/* ---------- plants ---------- */
def('monst', 'Monstera', 'Plants', 'floor', ['#f3ece0', '#3f7d4a'], (a, b) => { pot(.21, .34, a); const m = L(b), s = M(shade(b, -.2)); for (let i = 0; i < 11; i++) { const t = i * 2.4, r = .14 + rnd() * .2, h = .62 + rnd() * .6; tube([[0, .3, 0], [Math.sin(t) * r * .5, h * .7, Math.cos(t) * r * .5], [Math.sin(t) * r, h, Math.cos(t) * r]], .008, s); leaf(Math.sin(t) * r, h, Math.cos(t) * r, .4, .36, t, .75 + rnd() * .4, m, .5); } }, { tag: 'plant' });
def('ficus', 'Fiddle-leaf fig', 'Plants', 'floor', ['#d2ac72', '#4a8a45'], (a, b) => { pot(.2, .36, a); tube([[0, .3, 0], [.03, .8, .02], [-.02, 1.3, 0]], .018, M('#7a5638')); const m = L(b, .5); for (let i = 0; i < 26; i++) { const t = i * 2.4, h = .75 + i / 26 * .75; leaf(0, h, 0, .34 - i * .003, .2, t, .95 - i * .022, m, .4); } }, { tag: 'plant' });
def('palm', 'Areca palm', 'Plants', 'floor', ['#d8573c', '#5c9a4a'], (a, b) => { pot(.22, .32, a); const m = L(b), s = M(shade(b, -.1)); for (let i = 0; i < 11; i++) { const t = i * 2.4, r = .35 + rnd() * .22, h = 1.2 + rnd() * .5, p = [[0, .28, 0], [Math.sin(t) * r * .3, h * .75, Math.cos(t) * r * .3], [Math.sin(t) * r * .75, h, Math.cos(t) * r * .75], [Math.sin(t) * r * 1.35, h * .88, Math.cos(t) * r * 1.35]]; tube(p, .007, s); const cv = new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))); for (let k = 0; k < 9; k++) { const q = cv.getPoint(.48 + k * .058); for (const sd of [-1, 1]) leaf(q.x, q.y, q.z, .26 - k * .014, .035, t + sd * 1.05, 1.15, m, .4); } } }, { tag: 'plant' });
def('snake', 'Snake plant', 'Plants', 'floor', ['#36406b', '#5d8a4c'], (a, b) => { pot(.16, .26, a); for (let i = 0; i < 13; i++) { const t = i * 2.4; leaf(Math.sin(t) * .06, .2, Math.cos(t) * .06, .5 + rnd() * .35, .085, t, .08 + rnd() * .2, L(i % 3 ? b : shade(b, .3)), .1); } }, { tag: 'plant' });
def('potted', 'Little potted plant', 'Plants', 'top', ['#efb83f', '#5b9a4f'], (a, b) => { pot(.075, .11, a); for (let i = 0; i < 14; i++) leaf(0, .1, 0, .15 + rnd() * .06, .07, i * 2.4, .3 + rnd() * .8, L(b), .5); }, { tag: 'plant' });
def('hang', 'Hanging pothos', 'Plants', 'ceil', ['#f3ece0', '#5b9a4f'], (a, b) => { for (let i = 0; i < 3; i++) { const t = i * 2.1; tube([[Math.sin(t) * .13, 1.98, Math.cos(t) * .13], [0, 2.4, 0], [0, 2.7, 0]], .005, M('#cdb58c')); } pot(.15, .18, a, 1.82); const m = L(b); for (let i = 0; i < 9; i++) { const t = i * .7, n = 3 + rnd() * 7 | 0; for (let k = 0; k < n; k++) leaf(Math.sin(t) * (.14 + k * .008), 1.98 - k * .09, Math.cos(t) * (.14 + k * .008), .12, .09, t + (k % 2 - .5), 1.5, m, .6); } for (let i = 0; i < 10; i++) leaf(0, 1.96, 0, .18, .12, i * 2.4, .6, m, .5); }, { tag: 'plant' });
def('bonsai', 'Olive tree', 'Plants', 'floor', ['#b8562c', '#8fa36a'], (a, b) => { pot(.24, .36, a); tube([[0, .3, 0], [.05, .7, .02], [-.03, 1.05, 0], [.02, 1.3, .02]], .028, M('#83694d')); const m = L(b); for (let i = 0; i < 120; i++) { const t = rnd() * 6.3, p = Math.acos(2 * rnd() - 1), r = .2 + rnd() * .16; leaf(Math.sin(p) * Math.cos(t) * r, 1.4 + Math.cos(p) * r * .9, Math.sin(p) * Math.sin(t) * r, .13, .045, t, rnd() * 2, m, .3); } }, { tag: 'plant' });

/* ---------- walls ---------- */
const frame = (w, h, x, y, f, m, d = .035) => { box(w + .06, h + .06, d, x, y - h / 2 - .03, d / 2, f, .008); plane(w, h, x, y, d + .002, m); };
const curtain = (x, w, h, m, z = .1) => { const n = 5; for (let i = 0; i < n; i++) { const o = cyl(w / n * .62, w / n * .7, h, x - w / 2 + w / n * (i + .5), -h / 2, z, m, 12); o.scale.z = .6; } };
const win = (w, h, fr, nx, ny) => { box(w + .12, h + .12, .05, 0, -h / 2 - .06, .02, fr, .01); plane(w, h, 0, 0, .048, skyMat); for (let i = 1; i < nx; i++) box(.028, h, .03, -w / 2 + w / nx * i, -h / 2, .055, fr); for (let i = 1; i < ny; i++) box(w, .028, .03, 0, -h / 2 + h / ny * i - .014, .055, fr); };
def('window', 'Window', 'Walls', 'wall', ['#f7f5f1', '#f7f5f1'], a => { win(1.1, 1.15, M(a, { roughness: .5 }), 2, 2); box(1.32, .04, .16, 0, -.66, .08, M(a), .01); }, { v: 1.5, tag: 'window' });
def('wcurt', 'Curtained window', 'Walls', 'wall', ['#f3ddc3', '#c9973f'], (a, b) => { win(1.35, 1.7, white, 2, 3); const o = cyl(.013, .013, 2.3, 0, .1, .11, M(b, { metalness: .5 })); o.rotation.z = PI / 2; o.position.y = 1.02; for (const s of [-1, 1]) { sph(.03, s * 1.16, 1.02, .11, M(b, { metalness: .5 })); curtain(s * .87, .46, 2.05, F(a), .11); } }, { v: 1.38, tag: 'window curtain', soft: 1 });
def('arch', 'Arched window', 'Walls', 'wall', [TEAK, TEAK], a => { const sh = (w, h) => { const s = new T.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2 - w / 2); s.absarc(0, h / 2 - w / 2, w / 2, 0, PI); return s; }; add(new T.ExtrudeGeometry(sh(1.12, 1.72), { depth: .05, bevelEnabled: false, curveSegments: 28 }), W(a)); const g = new T.ShapeGeometry(sh(.98, 1.58), 28), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) + .5, (p.getY(i) + .79) / 1.58); add(g, skyMat, 0, 0, .053); box(.03, 1.6, .03, 0, -.8, .055, W(a)); for (const y of [-.35, .2]) box(1, .03, .03, 0, y, .055, W(a)); }, { v: 1.45, tag: 'window' });
def('french', 'Balcony doors', 'Walls', 'wall', ['#f7f5f1', '#c9973f'], (a, b) => { win(1.5, 2.1, M(a, { roughness: .5 }), 4, 4); box(.05, 2.1, .04, 0, -1.05, .055, M(a)); for (const s of [-1, 1]) { box(.72, .42, .02, s * .375, -1.05, .05, M(a)); box(.015, .14, .03, s * .05, -.1, .08, M(b, { metalness: .5 })); } }, { v: 1.11, fix: 1, tag: 'window' });
def('door', 'Panelled door', 'Walls', 'wall', ['#d8573c', '#c9973f'], (a, b) => { box(1.02, 2.12, .05, 0, -1.06, .02, white, .01); const m = M(a, { roughness: .5 }); box(.86, 2.02, .05, 0, -1.055, .04, m, .008); for (const x of [-1, 1]) for (const [y, h] of [[-.9, .55], [-.25, .55], [.42, .42]]) box(.3, h, .02, x * .2, y, .062, M(shade(a, .1), { roughness: .5 }), .008); sph(.03, .35, -.08, .1, M(b, { metalness: .6, roughness: .3 })); }, { v: 1.06, fix: 1, tag: 'door' });
def('art1', 'Abstract print', 'Walls', 'wall', ['#d8573c', '#2f6f73'], (a, b) => frame(.72, .95, 0, 0, W(OAK), pic(.72, .95, (x, w, h) => { x.fillStyle = '#f7efe0'; x.fillRect(0, 0, w, h); x.fillStyle = a; x.beginPath(); x.arc(w * .42, h * .34, w * .25, 0, 7); x.fill(); x.fillStyle = b; x.beginPath(); x.moveTo(w * .1, h * .92); x.quadraticCurveTo(w * .25, h * .42, w * .55, h * .62); x.quadraticCurveTo(w * .85, h * .8, w * .9, h * .5); x.lineTo(w * .9, h * .92); x.fill(); x.fillStyle = '#efb83f'; x.beginPath(); x.ellipse(w * .7, h * .24, w * .09, h * .13, .5, 0, 7); x.fill(); })), { v: 1.65, tag: 'art', soft: 1 });
def('art3', 'Trio of prints', 'Walls', 'wall', ['#efb83f', '#36406b'], (a, b) => [0, 1, 2].forEach(i => frame(.42, .58, (i - 1) * .55, 0, black, pic(.42, .58, (x, w, h) => { x.fillStyle = '#fbf4e8'; x.fillRect(0, 0, w, h); if (i == 0) { for (let k = 5; k; k--) { x.fillStyle = [a, '#f7efe0', b, '#d8573c', a][5 - k]; x.beginPath(); x.arc(w / 2, h * .72, k * 18, PI, 0); x.fill(); } } if (i == 1) { x.strokeStyle = b; x.lineWidth = 7; x.beginPath(); x.moveTo(w / 2, h * .86); x.lineTo(w / 2, h * .2); x.stroke(); x.fillStyle = b; for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + s * 32, h * (.76 - k * .105), 32, 11, -s * .6, 0, 7); x.fill(); } } if (i == 2) { x.fillStyle = '#d98fa0'; x.fillRect(w * .12, h * .1, w * .76, h * .8); x.fillStyle = a; x.beginPath(); x.arc(w * .5, h * .36, 44, 0, 7); x.fill(); x.fillStyle = b; x.beginPath(); x.moveTo(w * .12, h * .9); x.lineTo(w * .12, h * .62); x.lineTo(w * .4, h * .46); x.lineTo(w * .6, h * .64); x.lineTo(w * .88, h * .5); x.lineTo(w * .88, h * .9); x.fill(); } }))), { v: 1.65, tag: 'art', soft: 1 });
def('artland', 'Landscape painting', 'Walls', 'wall', ['#2f6f73', '#efb83f'], (a, b) => frame(1.3, .78, 0, 0, W(WALNUT), pic(1.3, .78, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f2a97e'); g.addColorStop(1, '#fbe3b8'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = b; x.beginPath(); x.arc(w * .68, h * .42, h * .15, 0, 7); x.fill();[.55, .68, .82].forEach((y, i) => { x.fillStyle = mix(a, '#f2c9a0', .55 - i * .27); x.beginPath(); x.moveTo(0, h); x.lineTo(0, h * y); for (let k = 0; k <= 20; k++) x.lineTo(w * k / 20, h * (y + .07 * Math.sin(k * .7 + i * 2) + .03 * Math.sin(k * 1.9))); x.lineTo(w, h); x.fill(); }); }, 512)), { v: 1.65, tag: 'art', soft: 1 });
def('mirror', 'Round mirror', 'Walls', 'wall', ['#c9973f', '#c9973f'], a => { tor(.4, .022, 0, 0, .025, M(a, { metalness: .5, roughness: .35 })); const g = pic(1, 1, (x, w, h) => { const l = x.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#dfeaee'); l.addColorStop(.48, '#b9cdd6'); l.addColorStop(.5, '#eef5f7'); l.addColorStop(.6, '#c5d6dd'); l.addColorStop(1, '#a9c0cb'); x.fillStyle = l; x.fillRect(0, 0, w, h); }); add(new T.CircleGeometry(.4, 48), g, 0, 0, .02); }, { v: 1.6, tag: 'mirror' });
def('jharokha', 'Jharokha mirror', 'Walls', 'wall', ['#2f6f73', '#efb83f'], (a, b) => { const p = (w, h) => { const s = new T.Shape(), y = h / 2 - w * .55; s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, y); s.bezierCurveTo(w * .5, y + w * .32, w * .14, y + w * .3, 0, h / 2); s.bezierCurveTo(-w * .14, y + w * .3, -w * .5, y + w * .32, -w / 2, y); return s; }; const e = (w, h, d, m, z) => add(new T.ExtrudeGeometry(p(w, h), { depth: d, bevelEnabled: false, curveSegments: 20 }), m, 0, 0, z); e(.78, 1.2, .04, W(a), 0); e(.66, 1.05, .015, M(b), .04); e(.56, .92, .01, M('#cfdde3', { roughness: .12, metalness: .2 }), .055); box(.92, .07, .1, 0, -.65, .05, W(a), .015); for (let i = -3; i < 4; i++) sph(.018, i * .12, -.555, .06, M(b)); }, { v: 1.55, tag: 'mirror' });
def('clock', 'Sunburst clock', 'Walls', 'wall', ['#c9973f', '#f7f5f1'], (a, b) => { const m = M(a, { metalness: .5, roughness: .35 }); for (let i = 0; i < 24; i++) { const t = i * PI / 12, r = i % 2 ? .29 : .35; box(.012, r - .12, .012, Math.sin(t) * (r + .12) / 2, Math.cos(t) * (r + .12) / 2 - (r - .12) / 2, .015, m, .002, 0, 0, -t); } let o = cyl(.15, .15, .035, 0, 0, .02, M(b)); o.rotation.x = PI / 2; o.position.y = 0; tor(.15, .012, 0, 0, .035, m); box(.012, .09, .005, 0, 0, .04, black, .001); box(.012, .11, .005, .04, -.02, .04, black, .001, 0, 0, -1.9); }, { v: 1.75, tag: 'clock' });
def('hangw', 'Woven wall hanging', 'Walls', 'wall', ['#f3ece0', '#d8573c'], (a, b) => { const o = cyl(.013, .013, .9, 0, 0, .03, W(TEAK)); o.rotation.z = PI / 2; o.position.y = .4; for (let i = -14; i <= 14; i++) { const h = .75 - Math.abs(i) * .025; box(.026, h, .02, i * .027, .4 - h, .03, F(Math.abs(i) % 7 < 2 ? b : a), .008); } tube([[-.4, .4, .03], [0, .62, .02], [.4, .4, .03]], .004, M('#cdb58c')); }, { v: 1.6, tag: 'art', soft: 1 });
def('shelf', 'Styled shelf', 'Walls', 'wall', [OAK, '#2f6f73'], (a, b) => { box(1.1, .035, .22, 0, -.12, .11, W(a)); books(-.32, -.085, .1, .36, .26, .18); lathe([[0, 0], [.04, 0], [.07, .07], [.025, .16], [.035, .2]], .06, -.085, .11, M(b, { roughness: .35 })); pot(.06, .09, '#f3ece0', -.085, .36, .11); for (let i = 0; i < 12; i++) leaf(.36, 0, .11, .15, .06, i * 2.4, .4 + rnd() * .8, L('#5b9a4f')); }, { v: 1.6, tag: 'shelf' });
def('toran', 'Marigold toran', 'Walls', 'wall', ['#f29a1f', '#4d8a4a'], (a, b) => { for (let i = 0; i <= 16; i++) { const x = -.8 + i * .1; sph(.045, x, .1, .05, M(i % 2 ? a : '#f7c531'), 1, .85, 1); if (i % 2 == 0) { const n = i % 4 ? 3 : 5; for (let k = 1; k <= n; k++) sph(.036, x, .1 - k * .062, .05, M(k % 2 ? '#f7c531' : a), 1, .85, 1); leaf(x, .1 - n * .062, .05, .13, .06, 0, PI, L(b), .1); } } }, { v: 2.2, tag: 'festive' });

/* ---------- decor ---------- */
def('vase', 'Vase of flowers', 'Decor', 'top', ['#2f6f73', '#d8573c'], (a, b) => { lathe([[0, 0], [.05, 0], [.085, .07], [.07, .15], [.032, .21], [.045, .24]], 0, 0, 0, M(a, { roughness: .25 })); for (let i = 0; i < 9; i++) { const t = i * 2.4, r = .03 + i * .013, h = .5 - i * .016; tube([[0, .2, 0], [Math.sin(t) * r * .6, h * .75, Math.cos(t) * r * .6], [Math.sin(t) * r, h, Math.cos(t) * r]], .004, M('#5b8a4a')); const c = [b, '#efb83f', '#f7d9dc'][i % 3]; sph(.036, Math.sin(t) * r, h, Math.cos(t) * r, M(c), 1, .75, 1); sph(.015, Math.sin(t) * r, h + .022, Math.cos(t) * r, M(shade(c, -.25))); if (i % 2) leaf(0, .24, 0, .16, .05, t + 1, .5, L('#5b8a4a')); } }, { tag: 'vase', soft: 1 });
def('bstack', 'Stack of books', 'Decor', 'top', ['#d8573c', '#36406b'], (a, b) => { [a, '#f3ece0', b, '#efb83f'].forEach((c, i) => { box(.26 - i * .015, .034, .19 - i * .01, 0, i * .036, 0, M(c), .004, 0, i * .25 - .3); }); }, { tag: 'bookstack' });
def('cush', 'Cushion', 'Decor', 'top', ['#efb83f', '#efb83f'], a => { const o = box(.42, .42, .16, 0, -.12, 0, F(a), .08); o.rotation.x = -1.15; o.position.y = .15; }, { tag: 'cushion', soft: 1 });
def('urli', 'Brass urli', 'Decor', 'top', ['#c9973f', '#d98fa0'], (a, b) => { lathe([[0, 0], [.1, .005], [.19, .06], [.225, .085], [.22, .095], [.18, .075], [0, .07]], 0, .015, 0, M(a, { metalness: .6, roughness: .3 })); cyl(.18, .18, .004, 0, .085, 0, M('#7fb5bb', { roughness: .1 })); for (let i = 0; i < 4; i++) { const t = i * 1.6, x = i ? Math.sin(t) * .11 : 0, z = i ? Math.cos(t) * .11 : 0; for (let k = 0; k < 7; k++) leaf(x, .09, z, .055, .035, k * .9, .85, L(i % 2 ? '#f7c531' : b), .4); sph(.012, x, .105, z, flame); } }, { tag: 'urli' });
def('candle', 'Candles', 'Decor', 'top', ['#f7efe0', '#c9973f'], (a, b) => { cyl(.14, .14, .012, 0, 0, 0, M(b, { metalness: .5, roughness: .35 }), 40); [[-.05, .17, .02], [.055, .11, .03], [0, .07, -.07]].forEach(([x, h, z]) => { cyl(.034, .034, h, x, .012, z, M(a)); sph(.012, x, h + .035, z, flame, .8, 1.8, .8); }); light(0, .3, 0, .35); }, { tag: 'diya candle', lamp: 1 });
def('fruit', 'Fruit bowl', 'Decor', 'top', ['#f7f5f1', '#efb83f'], (a, b) => { lathe([[0, 0], [.07, 0], [.08, .02], [.17, .09], [.16, .09], [.07, .03], [0, .03]], 0, 0, 0, M(a, { roughness: .3 })); [[0, .1, 0, '#d8573c'], [.075, .095, .03, b], [-.07, .095, .04, '#7fa04b'], [.02, .095, -.075, '#f29a1f'], [-.055, .1, -.05, '#c23b32'], [.01, .15, .02, b]].forEach(f => sph(.046, f[0], f[1], f[2], M(f[3], { roughness: .4 }))); }, { tag: 'tableware' });
def('tea', 'Tea for two', 'Decor', 'top', ['#8fc7c4', OAK], (a, b) => { box(.42, .018, .28, 0, 0, 0, W(b), .008); const m = M(a, { roughness: .25 }); sph(.075, -.08, .08, 0, m, 1, .85, 1); cyl(.028, .035, .015, -.08, .14, 0, m); sph(.013, -.08, .163, 0, m); tube([[-.02, .07, 0], [.02, .09, 0], [.035, .135, 0]], .011, m); tor(.04, .008, -.16, .085, 0, m); for (const z of [-.07, .07]) { cyl(.034, .025, .05, .13, .025, z, m); cyl(.03, .03, .002, .13, .07, z, M('#8b4b2e')); cyl(.055, .045, .008, .13, .018, z, white); } }, { tag: 'tableware' });
def('laptop', 'Laptop', 'Decor', 'top', ['#b9bec4', '#36406b'], (a, b) => { box(.34, .014, .23, 0, 0, .02, M(a, { metalness: .4, roughness: .4 }), .005); box(.3, .002, .11, 0, .014, -.01, dark, .001); box(.34, .22, .01, 0, .012, -.13, M(a, { metalness: .4, roughness: .4 }), .004, -.25); box(.32, .195, .002, 0, .025, -.123, M(b, { emissive: b, emissiveIntensity: .5 }), .001, -.25); }, { tag: 'laptop' });
def('record', 'Record player', 'Decor', 'top', [TEAK, '#efb83f'], (a, b) => { box(.42, .1, .34, 0, 0, 0, W(a), .015); cyl(.14, .14, .01, -.04, .1, 0, dark, 40); cyl(.05, .05, .003, -.04, .11, 0, M(b)); tube([[.15, .12, -.11], [.15, .14, .0], [.06, .125, .06]], .006, steel); cyl(.022, .022, .03, .15, .1, -.11, steel); }, { tag: 'music' });
def('buddha', 'Stone figurine', 'Decor', 'top', ['#e8dfd2', '#e8dfd2'], a => { const m = M(a, { roughness: .9 }); box(.16, .05, .13, 0, 0, 0, M(shade(a, -.15)), .01); lathe([[.0, 0], [.085, .0], [.075, .04], [.035, .075], [.033, .12]], 0, .05, 0, m); sph(.062, 0, .215, 0, m, .9, 1.15, .95); sph(.032, 0, .3, -.01, m); sph(.012, 0, .21, .058, m, .8, 1.5, 1); for (const s of [-1, 1]) sph(.018, s * .056, .205, 0, m, .5, 1.5, 1); }, { tag: 'sculpture' });
def('basket', 'Throw basket', 'Decor', 'floor', ['#dcb06d', '#d98fa0'], (a, b) => { for (let i = 0; i < 9; i++) tor(.17 + Math.sin(i / 8 * PI) * .035, .019, 0, .02 + i * .036, 0, F(i == 4 || i == 5 ? '#f3ece0' : a), PI / 2); cyl(.17, .16, .02, 0, 0, 0, F(a)); box(.26, .16, .22, 0, .24, 0, F(b), .075, .2, .4); box(.2, .26, .05, .07, .14, .19, F(b), .024, -.1); }, { tag: 'basket', soft: 1 });
def('easel', 'Artist’s easel', 'Decor', 'floor', [OAK, '#d8573c'], (a, b) => { const m = W(a); for (const s of [-1, 1]) box(.035, 1.55, .035, s * .24, 0, .04, m, .008, -.12, 0, s * .1); box(.035, 1.5, .035, 0, 0, -.25, m, .008, .16); box(.6, .04, .1, 0, .6, .1, m); const p = pic(.6, .7, (x, w, h) => { x.fillStyle = '#f7efe0'; x.fillRect(0, 0, w, h); seed = 11; for (let i = 0; i < 26; i++) { x.strokeStyle = [b, '#efb83f', '#2f6f73', '#d98fa0'][rnd() * 4 | 0]; x.lineWidth = 8 + rnd() * 22; x.lineCap = 'round'; const X = rnd() * w, Y = rnd() * h; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + 40, Y - 50, X + 90 * rnd(), Y + 30); x.stroke(); } }); box(.62, .72, .025, 0, .64, .06, white, .004, -.12); plane(.6, .7, 0, 1.0, .076, p, -.12); }, { tag: 'art' });
def('cat', 'Sleeping cat', 'Decor', 'top', ['#e59a4c', '#f7efe0'], (a, b) => { const m = M(a, { roughness: 1 }), n = M(b, { roughness: 1 }); sph(.15, 0, .09, 0, m, 1.25, .62, .95); sph(.075, .15, .085, .07, m, 1, .85, .95); sph(.035, .19, .065, .125, n, 1, .7, .8); for (const s of [-1, 1]) add(new T.ConeGeometry(.026, .05, 4), m, .15 + s * .042, .155, .055); tube([[-.16, .05, -.05], [-.17, .04, .1], [-.04, .035, .16], [.08, .035, .15]], .024, m); for (let i = -1; i < 2; i++) tor(.142, .009, i * .07, .085, 0, M(shade(a, -.25)), 0, PI / 2, PI).scale.set(.94, .64, 1); sph(.009, .215, .075, .14, M('#c2606a')); }, { tag: 'cat' });
def('dog', 'Good dog', 'Decor', 'floor', ['#c98d55', '#f7efe0'], (a, b) => { const m = M(a, { roughness: 1 }), n = M(b, { roughness: 1 }); sph(.15, 0, .19, -.06, m, .95, 1.1, 1.15); sph(.12, 0, .3, .04, m, .9, 1.35, .85); sph(.09, 0, .27, .1, n, .8, 1.3, .6); for (const s of [-1, 1]) { cyl(.032, .034, .24, s * .06, 0, .13, m); sph(.042, s * .06, .03, .15, n, 1, .7, 1.3); sph(.06, s * .12, .06, .02, m, .9, .9, 1.7); sph(.05, s * .1, .52, .05, M(shade(a, -.3), { roughness: 1 }), .5, 1.25, .8); sph(.012, s * .04, .55, .165, black); } sph(.1, 0, .53, .08, m, .95, .95, .95); sph(.05, 0, .5, .175, n, 1, .8, 1.1); sph(.018, 0, .515, .23, black); tor(.08, .012, 0, .43, .055, M('#d8573c'), PI / 2 - .2); tube([[0, .12, -.2], [.04, .2, -.3], [.02, .32, -.33]], .026, m); }, { tag: 'dog' });
def('tree', 'Christmas tree', 'Decor', 'floor', ['#3f7d4a', '#d8573c'], (a, b) => { cyl(.05, .06, .2, 0, .18, 0, W(WALNUT)); cyl(.17, .14, .22, 0, 0, 0, F('#dcb06d')); const m = M(a, { roughness: 1 }); for (let i = 0; i < 5; i++) add(new T.ConeGeometry(.52 - i * .085, .52 - i * .03, 9), m, 0, .55 + i * .27, 0, 0, i * .4); for (let i = 0; i < 34; i++) { const h = i / 34, t = i * 2.4, r = .47 * (1 - h) + .05, y = .4 + h * 1.35; sph(i % 3 ? .02 : .042, Math.sin(t) * r, y, Math.cos(t) * r, i % 3 ? glow('#ffd884') : M([b, '#efb83f', '#f7efe0'][i % 9 / 3 | 0], { roughness: .25 })); } sph(.06, 0, 1.92, 0, glow('#f7c531'), 1, 1, 1); light(0, 1, .6, .7); }, { tag: 'festive', lamp: 1 });

/* ---------- extra designs ---------- */
def('curve', 'Curved sofa', 'Seating', 'floor', ['#f3ece0', '#d98fa0'], (a, b) => {
  const m = F(a), n = 9; for (let i = 0; i < n; i++) { const t = (i / (n - 1) - .5) * 1.5, R = 1.55, X = Math.sin(t), Z = 1.2 - Math.cos(t); box(.42, .32, .8, X * (R - .28), .1, Z * R - .32 + (1 - Math.cos(t)) * -.25 + .28, m, .12, 0, -t); box(.42, .68, .26, X * R, .1, Z * R - .36, m, .12, 0, -t); }
  cushion(-.55, .4, -.02, .38, F(b), -.3, .4); cushion(.55, .4, -.02, .38, F(b), -.3, -.4);
}, { soft: 1, back: 1 });
def('drum', 'Fluted drum table', 'Tables', 'floor', ['#d98fa0', '#d98fa0'], a => { const m = M(a, { roughness: .5 }); cyl(.38, .38, .36, 0, 0, 0, m, 48); for (let i = 0; i < 36; i++) { const t = i * PI / 18; cyl(.026, .026, .35, Math.cos(t) * .38, 0, Math.sin(t) * .38, m, 8); } cyl(.43, .43, .035, 0, .36, 0, m, 48); }, { surf: 1 });
def('nest', 'Nesting tables', 'Tables', 'floor', ['#efb83f', '#2f6f73'], (a, b) => { const t = (x, z, r, h, c) => { const m = M(c, { roughness: .4 }); cyl(r, r, .03, x, h, z, m, 48); for (let i = 0; i < 3; i++) { const q = i * 2.1 + .5; cyl(.017, .017, h, x + Math.cos(q) * r * .75, 0, z + Math.sin(q) * r * .75, m, 10); } }; t(-.1, 0, .4, .42, a); t(.4, .2, .27, .3, b); }, { surf: 1 });
def('bedc', 'Cane arch bed', 'Beds', 'floor', ['#8fc7c4', '#d8573c', OAK], (a, b, c) => { bed(1.65, a, b, W(c)); const sh = r => { const s = new T.Shape(); s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, .45); s.absellipse(0, .45, r, r * .72, 0, PI); return s; }; add(new T.ExtrudeGeometry(sh(.92), { depth: .05, bevelEnabled: false, curveSegments: 32 }), W(c), 0, .3, -1.1); const k = canvasTex(256, 256, x => { x.fillStyle = shade(c, .42); x.fillRect(0, 0, 256, 256); x.strokeStyle = shade(c, -.08); x.lineWidth = 2; for (let i = -256; i < 512; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.moveTo(i + 256, 0); x.lineTo(i, 256); x.stroke(); } }, true); k.repeat.set(1.4, 1.4); add(new T.ShapeGeometry(sh(.82), 32), new T.MeshStandardMaterial({ map: k, userData: { tmp: 1 } }), 0, .3, -1.045); }, { soft: 1, back: 1 });

const DEF = Object.fromEntries(DEFS.map(d => [d.id, d]));
function buildItem(id, c1, c2, c3) {
  const d = DEF[id]; const prev = G; G = new T.Group(); seed = 42;
  d.f(c1 || d.c[0], c2 || d.c[1], c3 || d.c[2]);
  const g = G; G = prev; g.userData.box = new T.Box3().setFromObject(g); return g;
}

/* ---------- wall and floor finishes: each draws one square tile ---------- */
const WALLS = {
  plain: ['Plain paint', 1, () => { }],
  stripe: ['Stripes', .5, (x, s, c, d) => { x.fillStyle = d; for (let i = 0; i < 4; i++) x.fillRect(i * s / 4, 0, s / 8, s); }],
  panel: ['Panelling', 1, (x, s, c, d, l) => { x.strokeStyle = d; x.lineWidth = 7; x.strokeRect(34, 40, s - 68, s - 80); x.strokeStyle = l; x.lineWidth = 3; x.strokeRect(39, 45, s - 78, s - 90); }],
  slat: ['Fluted slats', .5, (x, s, c, d, l) => { for (let i = 0; i < 8; i++) { const g = x.createLinearGradient(i * s / 8, 0, (i + 1) * s / 8, 0); g.addColorStop(0, d); g.addColorStop(.4, l); g.addColorStop(1, d); x.fillStyle = g; x.fillRect(i * s / 8, 0, s / 8, s); } }],
  leaf: ['Botanical', .8, (x, s, c, d, l) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 5; k++) for (const e of [-1, 1]) { const X = (i + .5) * s / 4, Y = (j + (i % 2) / 2) * s / 4; for (const q of [0, -s, s]) { x.save(); x.translate(X, Y + q); x.rotate(i % 2 ? .3 : -.3); x.fillStyle = k % 2 ? d : l; x.beginPath(); x.ellipse(e * 13, k * 11 - 22, 14, 4.5, -e * .6, 0, 7); x.fill(); x.restore(); } } }],
  block: ['Block print', .6, (x, s, c, d, l) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const X = (i + .5) * s / 4, Y = (j + .5) * s / 4; if ((i + j) % 2) { for (let k = 0; k < 6; k++) { x.save(); x.translate(X, Y); x.rotate(k * PI / 3); x.fillStyle = d; x.beginPath(); x.ellipse(0, -17, 6.5, 13, 0, 0, 7); x.fill(); x.restore(); } x.fillStyle = l; x.beginPath(); x.arc(X, Y, 6, 0, 7); x.fill(); } else { x.save(); x.translate(X, Y); x.rotate(PI / 4); x.fillStyle = l; x.fillRect(-6, -6, 12, 12); x.restore(); } } }],
  arch: ['Scallops', .6, (x, s, c, d, l) => { const r = s / 6; for (let j = 7; j >= -1; j--) for (let i = -1; i < 5; i++) { const X = (i + (j % 2 ? .5 : 0)) * r * 2, Y = j * r; [[1, d], [.86, c], [.6, l], [.46, c]].forEach(([k, f]) => { x.fillStyle = f; x.beginPath(); x.arc(X, Y + r, r * k, 0, 7); x.fill(); }); } }],
  brick: ['Painted brick', .8, (x, s, c, d, l) => { x.fillStyle = d; x.fillRect(0, 0, s, s); for (let j = 0; j < 10; j++) for (let i = -1; i < 4; i++) { x.fillStyle = [c, l, c][(i + j * 2 + 3) % 3]; x.fillRect((i + (j % 2) / 2) * s / 4 + 2, j * s / 10 + 2, s / 4 - 4, s / 10 - 4); } }],
  tile: ['Glazed tiles', .6, (x, s, c, d, l) => { for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { x.fillStyle = (i * 3 + j * 7) % 4 ? c : l; x.fillRect(i * s / 5 + 1, j * s / 5 + 1, s / 5 - 2, s / 5 - 2); } x.strokeStyle = d; x.lineWidth = 2; for (let i = 0; i <= 5; i++) { x.beginPath(); x.moveTo(i * s / 5, 0); x.lineTo(i * s / 5, s); x.moveTo(0, i * s / 5); x.lineTo(s, i * s / 5); x.stroke(); } }],
  check: ['Gingham', .4, (x, s, c, d) => { x.globalAlpha = .55; x.fillStyle = d; for (let i = 0; i < 4; i++) { x.fillRect(i * s / 4, 0, s / 8, s); x.fillRect(0, i * s / 4, s, s / 8); } x.globalAlpha = 1; }],
};
const planks = (cols, n = 8) => (x, s) => { seed = 3; for (let i = 0; i < n; i++) { let u = -rnd() * s * .5; const start = u; while (u < s) { const l = s * (.4 + rnd() * .3); x.fillStyle = cols[rnd() * cols.length | 0]; x.fillRect(u, i * s / n, l, s / n); x.strokeStyle = 'rgba(40,15,0,.09)'; x.lineWidth = 1; for (let k = 0; k < 4; k++) { const y = (i + .15 + rnd() * .7) * s / n; x.beginPath(); x.moveTo(u, y); x.lineTo(u + l, y + rnd() * 3 - 1.5); x.stroke(); } x.fillStyle = 'rgba(40,15,0,.35)'; x.fillRect(u, i * s / n, 1.5, s / n); u += l; } x.fillStyle = 'rgba(40,15,0,.3)'; x.fillRect(0, i * s / n, s, 1.5); } };
const FLOORS = {
  oak: ['Oak boards', 1.6, planks(['#d9b27c', '#d2a86f', '#dfbb88', '#cda268'])],
  walnut: ['Dark walnut', 1.6, planks(['#754a34', '#6b4230', '#80543c', '#643c2b'])],
  white: ['Whitewashed', 1.6, planks(['#ece4d8', '#e5dccd', '#f1eadf', '#e0d6c6'])],
  herring: ['Herringbone', 1.2, (x, s) => { const u = s / 8, C = ['#c9975c', '#d5a76e', '#be8b50', '#dcb27c']; x.fillStyle = '#8a5f35'; x.fillRect(0, 0, s, s); for (let j = -4; j < 12; j++) for (let i = -4; i < 12; i++) { const k = ((i - j) % 4 + 4) % 4; const p = (a, b, w, h, c) => { x.fillStyle = C[((a * 3 + b * 5) % 4 + 4) % 4]; x.fillRect(a * u + 1, b * u + 1, w * u - 2, h * u - 2); }; if (k == 0) p(i, j, 2, 1); if (k == 3) p(i, j, 1, 2); } }],
  checker: ['Black and white', 1, (x, s) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#2d2a31' : '#f4efe8'; x.fillRect(i * s / 2, j * s / 2, s / 2, s / 2); } }],
  terra: ['Terracotta', 1, (x, s) => { const C = ['#c8693f', '#bf6038', '#d17549', '#c4643b']; x.fillStyle = '#e3bd98'; x.fillRect(0, 0, s, s); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = C[(i * 5 + j * 3) % 4]; x.fillRect(i * s / 4 + 2, j * s / 4 + 2, s / 4 - 4, s / 4 - 4); } }],
  athan: ['Athangudi tiles', 1, (x, s) => { const u = s / 2; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.save(); x.translate((i + .5) * u, (j + .5) * u); x.fillStyle = '#f2dfb8'; x.fillRect(-u / 2, -u / 2, u, u); x.fillStyle = '#2f6f73'; for (const a of [-1, 1]) for (const b of [-1, 1]) { x.beginPath(); x.arc(a * u / 2, b * u / 2, u * .3, 0, 7); x.fill(); } x.fillStyle = '#efb83f'; for (const a of [-1, 1]) for (const b of [-1, 1]) { x.beginPath(); x.arc(a * u / 2, b * u / 2, u * .16, 0, 7); x.fill(); } for (let k = 0; k < 8; k++) { x.save(); x.rotate(k * PI / 4); x.fillStyle = k % 2 ? '#a83c32' : '#c9583f'; x.beginPath(); x.ellipse(0, -u * .19, u * .065, u * .16, 0, 0, 7); x.fill(); x.restore(); } x.restore(); x.strokeStyle = 'rgba(60,30,10,.35)'; x.strokeRect(i * u, j * u, u, u); } }],
  marble: ['White marble', 1.6, (x, s) => { x.fillStyle = '#f3f0ec'; x.fillRect(0, 0, s, s); seed = 9; for (let i = 0; i < 16; i++) { x.strokeStyle = `rgba(110,105,115,${.06 + rnd() * .16})`; x.lineWidth = .6 + rnd() * 2.4; let X = rnd() * s, Y = rnd() * s; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 6; k++) x.lineTo(X += 18 + rnd() * 26, Y += rnd() * 44 - 12); x.stroke(); } x.strokeStyle = 'rgba(120,110,110,.35)'; x.lineWidth = 1.5; for (const q of [0, s / 2]) { x.strokeRect(q, -5, s, s + 10); x.strokeRect(-5, q, s + 10, s); } }],
  terrazzo: ['Terrazzo', 1.2, (x, s) => { x.fillStyle = '#f1e7dc'; x.fillRect(0, 0, s, s); seed = 4; const C = ['#d8573c', '#2f6f73', '#efb83f', '#d98fa0', '#6b5a55', '#c3b6a8']; for (let i = 0; i < 170; i++) { const r = 2 + rnd() * 5; x.save(); x.translate(8 + rnd() * (s - 16), 8 + rnd() * (s - 16)); x.rotate(rnd() * 6); x.fillStyle = C[rnd() * 6 | 0]; x.beginPath(); x.moveTo(-r, -r * .5); x.lineTo(r * .6, -r); x.lineTo(r, r * .4); x.lineTo(-r * .3, r * .9); x.fill(); x.restore(); } }],
  concrete: ['Smooth concrete', 2, (x, s) => { x.fillStyle = '#b9b3ae'; x.fillRect(0, 0, s, s); seed = 8; for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '70,60,60'},.03)`; x.beginPath(); x.arc(s * (.2 + rnd() * .6), s * (.2 + rnd() * .6), s * rnd() * .2, 0, 7); x.fill(); } }],
};
function wallTile(p, c, s = 256) {
  return canvasTex(s, s, x => { x.fillStyle = c; x.fillRect(0, 0, s, s); const L0 = new T.Color(c).getHSL({}).l; x.scale(s / 256, s / 256); WALLS[p][2](x, 256, c, L0 < .3 ? shade(c, .16) : shade(c, -.14), shade(c, L0 < .3 ? .28 : .38)); }, true);
}
// a floor can take any colour: the tile keeps its light and dark, the colour is swapped
const floorTile = (f, s = 512, c) => canvasTex(s, s, x => {
  x.save(); x.scale(s / 256, s / 256); FLOORS[f][2](x, 256); x.restore(); if (!c) return;
  const d = x.getImageData(0, 0, s, s), p = d.data, n = parseInt(c.slice(1), 16), C = [n >> 16, n >> 8 & 255, n & 255]; let m = 0; const L = new Float32Array(s * s);
  for (let i = 0; i < L.length; i++) m += L[i] = p[i * 4] * .3 + p[i * 4 + 1] * .59 + p[i * 4 + 2] * .11; m /= L.length;
  for (let i = 0; i < L.length; i++) { const k = L[i] / m; for (let j = 0; j < 3; j++) p[i * 4 + j] = k <= 1 ? C[j] * k : C[j] + (255 - C[j]) * Math.min(1, (k - 1) * .9); } x.putImageData(d, 0, 0);
}, true);
