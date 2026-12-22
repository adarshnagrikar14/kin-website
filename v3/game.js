// Every piece is a photo-real render in its own place. Layers are stacked and recoloured on the graphics chip.
{
const $ = i => document.getElementById(i), KEY = 'stylist-v4', clone = o => JSON.parse(JSON.stringify(o)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- the collection. c: default colours for part one and two; null keeps the natural material ---------- */
const O = (id, n, p, ...c) => ({ id, n, p, c });
const FLOOR = [O('floor_oak', 'Oak herringbone'), O('floor_walnut', 'Dark walnut'), O('floor_tile', 'Marble tile')];
const RUG = b => [O(b + 'rug_persian', 'Persian', ['Field', 'Border'], '#9a3f36', '#2b3a5e'), O(b + 'rug_border', 'Bordered', ['Centre', 'Border'], '#ece2d0', '#8a6a4a'), O(b + 'rug_wave', 'Soft wave', ['Base', 'Lines'], '#ece4d6', '#b98f6a')];
const CUR = [O('cur_drape', 'Linen curtains', ['Curtains'], '#efe6d6'), O('cur_tie', 'Curtains and sheers', ['Curtains', 'Sheers'], '#8fa08c', '#f6f1e8'), O('cur_roman', 'Roman blind', ['Blind', 'Trim'], '#e2d3bb', '#8a6a4a'), O('cur_slat', 'Wooden blinds', ['Slats', 'Tapes'], null, '#e9dfcd')];
const ART = [O('art_land', 'Misty hills', ['Hills', 'Sun'], '#3f6a70', '#e2793f'), O('art_abs', 'Bold shapes', ['Left', 'Right'], '#c8643c', '#2f6f73'), O('art_trip', 'Leaf trio', ['Leaves', 'Sun'], '#53694a', '#dfa04a')];
const L = { drum: O('light_drum', 'Linen drum', ['Shade'], '#f0e6d2'), globe: O('light_globe', 'Brass globes', ['Globes', 'Metal'], '#fbf4e6', null), rattan: O('light_rattan', 'Woven dome', ['Weave'], null), arc: O('light_arc', 'Arc floor lamp', ['Shade', 'Metal'], '#f0e6d2', null) };
const SPEC = [
  { name: 'Living room', steps: [
    { k: 'floor', n: 'Room', o: FLOOR },
    { k: 'sofa', n: 'Sofa', o: [O('sofa_linen', 'Linen three-seater', ['Sofa', 'Cushions'], '#e4d8c4', '#c8643c'), O('sofa_velvet', 'Curved velvet', ['Sofa', 'Cushions'], '#2f6f73', '#dca544'), O('sofa_classic', 'Carved classic', ['Fabric', 'Wood'], '#dcc39c', null)] },
    { k: 'chair', n: 'Chairs', sides: 1, o: [O('chair_tub', 'Bouclé tub', ['Chair', 'Cushion'], '#efe6d8', '#c8643c'), O('chair_wood', 'Oak lounger', ['Seat', 'Wood'], '#ded2bd', null), O('chair_velvet', 'Velvet accent', ['Seat', 'Wood'], '#b5562f', null)] },
    { k: 'table', n: 'Table', o: [O('table_round', 'Round oak', ['Wood'], null), O('table_marble', 'Marble and brass', ['Marble', 'Metal'], null, null), O('table_drum', 'Fluted drum', ['Table'], '#e9e0d2')] },
    { k: 'rug', n: 'Carpet', size: 1, o: RUG('') }, { k: 'cur', n: 'Window', o: CUR }, { k: 'light', n: 'Light', o: [L.drum, L.globe, L.arc] }, { k: 'art', n: 'Art', o: ART } ] },
  { name: 'Bedroom', flip: 1, steps: [
    { k: 'floor', n: 'Room', o: FLOOR },
    { k: 'bed', n: 'Bed', o: [O('bed_channel', 'Channel headboard', ['Bedding', 'Headboard'], '#f1ebe0', '#7d8f78'), O('bed_cane', 'Cane and oak', ['Bedding', 'Wood'], '#f1ebe0', null), O('bed_canopy', 'Canopy frame', ['Bedding', 'Headboard'], '#dfe3e2', '#4a5a72')] },
    { k: 'side', n: 'Bedside', o: [O('side_oak', 'Oak drawers', ['Wood', 'Lampshade'], null, '#f0e6d2'), O('side_drum', 'Fluted drum', ['Table', 'Lamp'], '#e9e0d2', '#c8643c'), O('side_brass', 'Marble and brass', ['Metal', 'Globe'], null, '#fbf4e6')] },
    { k: 'rug', n: 'Carpet', size: 1, o: RUG('b') }, { k: 'cur', n: 'Window', o: CUR }, { k: 'light', n: 'Light', o: [L.rattan, L.drum, L.globe] }, { k: 'art', n: 'Art', o: ART } ] },
];
const ORDER = ['floor', 'rug', 'cur', 'art', 'plant', 'arc', 'sofa', 'side', 'bed', 'chair', 'table', 'light'];
const WALLS = [['Chalk', '#f1ece3'], ['Oat', '#e6d6bf'], ['Clay', '#d7ae94'], ['Terracotta', '#c08266'], ['Sage', '#aebaa0'], ['Eucalyptus', '#7f9a8f'], ['Teal', '#3f6e72'], ['Mist', '#b4c4cc'], ['Navy', '#3a4a66'], ['Plum', '#6d4a5a']];
const CLOTH = [['Ivory', '#f3ece0'], ['Sand', '#cdb798'], ['Terracotta', '#c8643c'], ['Mustard', '#dca544'], ['Olive', '#76835a'], ['Teal', '#2f6f73'], ['Navy', '#33466b'], ['Wine', '#86384a'], ['Blush', '#dba9a0'], ['Charcoal', '#3b383a']];
const LOOKS = [
  ['#e6d6bf', [0, 0, 0, 0, 1, 0, 0, 0], { sofa: ['#e4d8c4', '#c8643c'], chair: ['#c8643c', '#f3ece0'], bed: ['#f3ece0', '#c8643c'], rug: ['#ece2d0', '#c8643c'], art: ['#c8643c', '#dca544'], cur: ['#f3ece0', null] }],
  ['#7f9a8f', [1, 1, 1, 1, 0, 1, 1, 1], { sofa: ['#86384a', '#dca544'], chair: ['#ded2bd', null], bed: ['#f3ece0', '#86384a'], rug: ['#86384a', '#33466b'], art: ['#86384a', '#33466b'], cur: ['#ded2bd', '#f6f1e8'] }],
  ['#3a4a66', [1, 0, 0, 1, 1, 2, 1, 0], { sofa: ['#cdb798', '#dca544'], chair: ['#dca544', '#f3ece0'], bed: ['#f3ece0', '#cdb798'], rug: ['#ded6c8', '#33466b'], art: ['#33466b', '#dca544'], cur: ['#e2d3bb', '#33466b'] }],
  ['#f1ece3', [2, 1, 2, 2, 2, 3, 2, 2], { sofa: ['#76835a', '#f3ece0'], chair: ['#dba9a0', null], bed: ['#dba9a0', '#76835a'], rug: ['#f3ece0', '#76835a'], art: ['#53694a', '#dba9a0'], cur: [null, '#e9dfcd'] }],
  ['#d7ae94', [0, 2, 1, 0, 0, 1, 0, 1], { sofa: ['#f3ece0', null], chair: ['#2f6f73', null], bed: ['#f3ece0', '#2f6f73'], rug: ['#2f6f73', '#86384a'], art: ['#2f6f73', '#86384a'], cur: ['#f3ece0', '#f6f1e8'] }],
];
const MOODS = { Day: ['#cfe6f2', '#f6efe0'], Golden: ['#f6b25e', '#f9e2ad'], Evening: ['#232a4f', '#e8a35a'] };

/* ---------- state ---------- */
const empty = i => ({ wall: i ? '#aebaa0' : '#e6d6bf', pick: { floor: 'floor_oak' }, col: {}, side: 'both', size: 'L', plant: 'l' });
let S = { rooms: [empty(0), empty(1)], cur: 0, step: 0, mood: 'Day', started: false }, hist = [], hp = 0, part = 0, man = null, shift = null;
const R0 = () => S.rooms[S.cur], ST = () => SPEC[S.cur].steps, step = () => ST()[S.step], opt = (st, id) => st.o.find(o => o.id == id);
const okState = s => s?.rooms?.length == 2 && MOODS[s.mood] && s.rooms.every((r, i) => /^#[\da-f]{6}$/i.test(r.wall) && Object.entries(r.pick).every(([k, v]) => SPEC[i].steps.find(q => q.k == k)?.o.some(o => o.id == v)));
const cols = (r, st, o) => (o.p || []).map((_, i) => { const u = r.col[st.k]?.[i]; return u === undefined ? o.c[i] : u; });
// a layer is [file, colours, slide]
function layersOf(r, steps, only) {
  const out = []; for (const st of steps) {
    const o = only ? only[1] : opt(st, r.pick[st.k]); if (!o || only && only[0] != st) continue; const c = cols(r, st, o);
    if (st.sides) { for (const s of only ? ['l'] : r.side == 'both' ? ['l', 'r'] : [r.side]) out.push(['chair', o.id + '_' + s, c, s]); }
    else out.push([o.id == 'light_arc' ? 'arc' : st.k, o.id + (st.size ? '_' + r.size : ''), c]);
  }
  if (!only && steps == SPEC[0].steps) out.push(['plant', 'plant_' + (r.pick.light == 'light_arc' ? 'l' : r.plant), [], r.plant]);
  return out.sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));
}

/* ---------- graphics ---------- */
const canvas = $('view'), gl = canvas.getContext('webgl2', { preserveDrawingBuffer: false, antialias: false, alpha: false });
let P1, P2, fbo, comp, Z = 960;
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); const u = {}; return { p, u: n => u[n] ??= gl.getUniformLocation(p, n) }; };
function initGL() {
  gl.bindVertexArray(gl.createVertexArray()); const q = 'vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);';
  P1 = prog(`uniform vec4 b;out vec2 t;void main(){${q}t=q;gl_Position=vec4((b.xy+q*b.zw)*2.-1.,0,1);}`,
    `in vec2 t;out vec4 o;uniform sampler2D c,m,s;uniform vec3 k1,k2;uniform float full;void main(){vec3 C=texture(c,t).rgb;vec4 M=texture(m,t);float A=M.b,d=max(A,.004);C*=1.+clamp(M.r/d,0.,1.)*(k1-1.)+(full>.5?0.:clamp(M.g/d,0.,1.))*(k2-1.);o=vec4(C,full>.5?M.g:texture(s,t).r*1.05*(1.-A));}`);
  P2 = prog(`uniform vec4 v;out vec2 t;void main(){${q}t=v.xy+q*v.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);}`,
    `in vec2 t;out vec4 o;uniform sampler2D c,n1,n2;uniform vec2 on;uniform float mood,plain;void main(){vec2 p=t;vec4 q=texture(c,p);vec3 x=q.rgb*2.;
    if(mood>1.5){vec3 a=texture(n1,p).rgb,b=texture(n2,p).rgb;vec3 k=(on.x*a*a*8.+on.y*b*b*8.)*(1.-q.a);float any=max(on.x,on.y);x*=mix(vec3(.2,.25,.42),vec3(.065,.08,.135),any)+k;x*=1.5;}
    else if(mood>.5)x*=vec3(1.2,.96,.72);
    x*=1.3;x=x*(1.+x/9.)/(1.+x*.62);x=pow(clamp(x,0.,1.),vec3(1./2.2));vec2 e=t-.5;if(plain<.5)x*=1.-dot(e,e)*.22;o=vec4(x,1);}`);
  comp = tex(); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.SRGB8_ALPHA8, Z, Z); fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, comp, 0);
}
function tex() { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; }
// the renders travel in three bundles: shared pieces, living room, bedroom
const packs = {}, pack = k => packs[k] ||= fetch('/v3/layers/' + k + '.json').then(r => { if (!r.ok) throw Error(k); return r.json(); }).catch(e => { delete packs[k]; throw e; });
const where = n => /^(sofa|chair|table|rug|plant|light_arc)/.test(n) ? 'living' : /^(bed|side|brug)/.test(n) ? 'bedroom' : 'shared';
const picture = async n => { const d = (await pack(where(n)))[n]; return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('Could not load ' + n)); i.src = 'data:image/webp;base64,' + d; }); };
const up = (i, srgb) => { const t = tex(); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); return t; };
const cache = new Map(), busy = new Map();
async function layer(n) {
  if (cache.has(n)) { const v = cache.get(n); cache.delete(n); cache.set(n, v); return v; }
  if (!busy.has(n)) busy.set(n, (async () => {
    const base = n == 'base', night = n.endsWith('_n'); if (night) { const v = { c: up(await picture(n)) }; cache.set(n, v); return v; }
    const [c, m, s] = await Promise.all([picture(n), picture(n + '_m'), base ? null : picture(n + '_s')]), v = { c: up(c, 1), m: up(m), s: s && up(s) };
    const q = document.createElement('canvas'); q.width = Math.ceil(m.width / 8); q.height = Math.ceil(m.height / 8); const x = q.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0, q.width, q.height); v.hit = x.getImageData(0, 0, q.width, q.height); cache.set(n, v); return v;
  })().finally(() => busy.delete(n))); return busy.get(n);
}
const trim = keep => { for (const [n, v] of cache) { if (cache.size <= 46) break; if (keep.has(n) || n == 'base') continue; for (const k of ['c', 'm', 's']) v[k] && gl.deleteTexture(v[k]); cache.delete(n); } };
const lin = v => v < .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4), rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
const ratio = (c, ref) => c && ref ? rgb(c).map((v, i) => v / Math.max(ref[i], .02)) : [1, 1, 1];
const bind = (p, n, t, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u(n), u); };
function stack(list, wall, bg) { // paints the layers, back to front, in linear light
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, Z, Z); gl.useProgram(P1.p); gl.disable(gl.BLEND);
  if (bg) { gl.clearColor(...bg, 1); gl.clear(gl.COLOR_BUFFER_BIT); } else { const b = cache.get('base'); gl.uniform4f(P1.u('b'), 0, 0, 1, 1); gl.uniform1f(P1.u('full'), 1); gl.uniform3fv(P1.u('k1'), ratio(wall, [.6, .6, .6])); gl.uniform3f(P1.u('k2'), 1, 1, 1); bind(P1, 'c', b.c, 0); bind(P1, 'm', b.m, 1); bind(P1, 's', b.m, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.SRC_ALPHA, gl.ZERO, gl.SRC_ALPHA); gl.uniform1f(P1.u('full'), 0);
  for (const [, n, c, side] of list) { const v = cache.get(n), q = man[n]; if (!v) continue; const [x, y, w, h] = q.b, dx = shift && shift.n == n ? shift.dx : 0; gl.uniform4f(P1.u('b'), x / Z + dx, y / Z, w / Z, h / Z); gl.uniform3fv(P1.u('k1'), ratio(c[0], q.r[1])); gl.uniform3fv(P1.u('k2'), ratio(c[1], q.r[2])); bind(P1, 'c', v.c, 0); bind(P1, 'm', v.m, 1); bind(P1, 's', v.s, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  gl.disable(gl.BLEND);
}
function show(w, h, [x, y, a, b], mood, nights, plain) { // tone, time of day, and out to the screen
  if (canvas.width != w || canvas.height != h) { canvas.width = w; canvas.height = h; } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(P2.p); bind(P2, 'c', comp, 0); const n = nights.map(k => cache.get(k)); bind(P2, 'n1', n[0]?.c || comp, 1); bind(P2, 'n2', n[1]?.c || comp, 2);
  gl.uniform2f(P2.u('on'), n[0] ? 1 : 0, n[1] ? 1 : 0); gl.uniform1f(P2.u('mood'), ['Day', 'Golden', 'Evening'].indexOf(mood)); gl.uniform1f(P2.u('plain'), plain ? 1 : 0); gl.uniform4f(P2.u('v'), x, y, a, b); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const nights = r => S.mood == 'Evening' ? [r.pick.light, r.pick.side].filter(Boolean).map(n => n + '_n') : [];
const full = () => SPEC[S.cur].flip ? [1, 0, -1, 1] : [0, 0, 1, 1];
let turn = 0, last = null;
async function draw() { // waits for the pictures it needs, then paints
  const my = ++turn, r = R0(), l = layersOf(r, ST()), need = ['base', ...l.map(x => x[1]), ...nights(r)]; const slow = setTimeout(() => $('load').hidden = false, 250);
  try { await Promise.all(need.map(layer)); } catch (e) { if (my == turn) toast('A picture didn’t load. Check your connection and tap again.'); } clearTimeout(slow); if (my != turn) return; $('load').hidden = true; last = l; paint(); trim(new Set(need));
}
function paint() { if (!last || !man) return; const r = R0(), k = Math.min(devicePixelRatio || 1, 2.5), w = Math.round(Math.min(canvas.clientWidth * k, 1400)); if (!w) return; stack(last, r.wall); show(w, w, full(), S.mood, nights(r)); }
function size() { const b = $('stage'), w = b.clientWidth, h = b.clientHeight, a = Math.min(w, h), s = Math.min(Math.max(w, h), a * 1.2); const f = $('frame').style; f.width = f.height = s + 'px'; f.left = (w - s) / 2 + 'px'; f.top = (h - s) * (h < s ? .28 : .5) + 'px'; if (last) paint(); }

/* ---------- history ---------- */
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } window.claude?.hot?.snapshot?.(() => clone(S)); };
function commit() { hist.splice(hp + 1); hist.push(JSON.stringify([S.cur, S.rooms])); if (hist.length > 60) hist.shift(); hp = hist.length - 1; $('undo').disabled = hp < 1; store(); }
$('undo').onclick = () => { if (hp < 1) return; [S.cur, S.rooms] = JSON.parse(hist[--hp]); $('undo').disabled = hp < 1; S.step = clamp(S.step, 0, ST().length - 1); part = 0; draw(); panel(); store(); };
let tt; const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 3500); };

/* ---------- choosing ---------- */
function choose(id) { const s = step(), r = R0(); r.pick[s.k] = id; part = s.k == 'floor' ? 0 : Math.min(part, (opt(s, id).p?.length || 1) - 1); draw(); commit(); panel(); }
const parts = () => { const s = step(), o = opt(s, R0().pick[s.k]); return s.k == 'floor' ? ['Walls'] : o ? o.p : []; };
function tint(c, done) { const s = step(), r = R0(); if (s.k == 'floor') r.wall = c; else { if (!r.pick[s.k]) return; const a = r.col[s.k] ||= []; for (let i = 0; i < 2; i++) if (a[i] === undefined && i != part) a[i] = undefined; a[part] = c; } draw(); if (done) { commit(); panel(); } }
function go(i) { S.step = clamp(i, 0, ST().length - 1); part = 0; panel(); store(); ahead(); }
// fetch the next step while the player is still deciding
function ahead() { const r = R0(); for (const i of [S.step, S.step + 1]) { const st = ST()[i]; st?.o.forEach(o => layer(o.id + (st.sides ? '_l' : st.size ? '_' + r.size : '')).then(() => { if (st.sides) layer(o.id + '_r').catch(() => { }); if (i == S.step) thumbs(); }).catch(() => { })); } }
function lucky(look, r = R0(), i = S.cur) { const [w, p, c] = look; r.wall = w; r.col = clone(c); r.pick = {}; SPEC[i].steps.forEach((s, j) => r.pick[s.k] = s.o[(p[j] + (i ? j : 0)) % s.o.length].id); r.side = 'both'; }
let luck = Math.random() * LOOKS.length | 0; $('lucky').onclick = () => { lucky(LOOKS[luck++ % LOOKS.length]); part = 0; draw(); commit(); panel(); };

/* ---------- tray ---------- */
function thumbs() { // small pictures of each design, in the colours chosen now
  if (!man || !cache.has('base')) return; const s = step(), r = R0(); let any = false;
  document.querySelectorAll('#opts canvas').forEach(c => {
    const o = opt(s, c.dataset.t); if (!o) return; const l = layersOf(r, [s], [s, o]); if (!l.every(x => cache.has(x[1]))) return; any = true; const q = man[l[0][1]], t = q.t || q.b, win = s.k == 'cur', a = c.width / c.height;
    let [x, y, w, h] = win ? man.cur_drape.t : s.k == 'floor' ? [300, 690, 420, 270] : t; const pad = win || s.k == 'floor' ? 0 : .06; x -= w * pad; w *= 1 + 2 * pad; y -= h * pad; h *= 1 + 2 * pad; if (win) { w = Math.min(w, 235); h = w / a * 1.35; }
    if (!win && s.k != 'floor') { if (w / h > a) { const n = w / a; y -= (n - h) / 2; h = n; } else { const n = h * a; x -= (n - w) / 2; w = n; } } else if (w / h > a) w = h * a; else h = w / a;
    const old = shift; shift = null; stack(l, r.wall, win ? null : [.32, .31, .3]); shift = old; const W = canvas.width, H = canvas.height; show(c.width, c.height, [x / Z, y / Z, w / Z, h / Z], 'Day', [], 1); c.getContext('2d').drawImage(canvas, 0, 0); c.classList.add('ok'); canvas.width = W; canvas.height = H;
  }); if (any) paint();
}
function panel() {
  const s = step(), r = R0(), o = $('opts'), id = r.pick[s.k], op = opt(s, id), fl = s.k == 'floor';
  $('rooms').innerHTML = SPEC.map((q, i) => `<button data-i="${i}" aria-pressed="${i == S.cur}">${q.name}</button>`).join('');
  $('steps').innerHTML = ST().map((q, i) => `<button data-i="${i}" aria-current="${i == S.step}" class="${r.pick[q.k] ? 'y' : ''}">${q.n}</button>`).join(''); const cs = $('steps').children[S.step]; $('steps').scrollLeft = cs.offsetLeft - $('steps').clientWidth / 2 + cs.offsetWidth / 2;
  if (o.dataset.s != S.cur + s.k) { o.innerHTML = s.o.map(k => `<button class="card" data-id="${k.id}"><canvas width="240" height="164" data-t="${k.id}"></canvas><span>${k.n}</span></button>`).join(''); o.dataset.s = S.cur + s.k; o.className = 'n' + s.o.length; }
  o.querySelectorAll('.card').forEach(e => e.setAttribute('aria-pressed', e.dataset.id == id));
  const ps = parts(); if (part >= ps.length) part = 0; const cc = fl ? [r.wall] : op ? cols(r, s, op) : [], dot = c => c ? `style="background:${c}"` : 'class="nat"';
  const extra = op && s.sides ? [['l', 'Left'], ['both', 'Both'], ['r', 'Right']].map(([k, n]) => `<button data-side="${k}" aria-pressed="${r.side == k}">${n}</button>`).join('') : op && s.size ? [['L', 'Large'], ['XL', 'Extra large']].map(([k, n]) => `<button data-size="${k}" aria-pressed="${r.size == k}">${n}</button>`).join('') : '';
  $('parts').innerHTML = ps.length ? ps.map((p, i) => `<button class="p" data-p="${i}" aria-pressed="${i == part}"><i ${dot(cc[i])}></i>${p}</button>`).join('') + (extra ? `<div class="seg" role="group" aria-label="${s.sides ? 'Which side of the sofa' : 'Carpet size'}">${extra}</div>` : '') : '<span>Tap a design, or drag it into the room.</span>';
  const cur = cc[part], nat = op && !fl && op.c[part] === null, pal = fl ? WALLS : CLOTH, x = $('cols').scrollLeft;
  $('cols').innerHTML = (nat ? `<button class="sw nat" data-c="" aria-label="Natural" aria-pressed="${cur === null}"></button>` : '') + pal.map(([n, c]) => `<button class="sw" style="background:${c}" data-c="${c}" aria-label="${n}" aria-pressed="${c == cur}"></button>`).join('') + `<label class="sw any"><input type="color" id="own" aria-label="Any colour" value="${cur || '#c79a63'}"></label>`; $('cols').classList.toggle('off', !ps.length); $('cols').inert = !ps.length; $('cols').scrollLeft = x;
  $('own').oninput = e => tint(e.target.value); $('own').onchange = e => tint(e.target.value, 1);
  $('back').disabled = !S.step; const end = S.step == ST().length - 1; $('next').textContent = end ? 'Finish' : 'Next: ' + ST()[S.step + 1].n; $('finish').hidden = end; $('bar').style.width = (S.step + 1) / ST().length * 100 + '%'; thumbs(); ring();
}
// soft outline where the next piece goes
function ring(id) { const s = step(), r = R0(), e = $('ring'), o = id || (!r.pick[s.k] && s.o[0].id); if (!o || !man || !S.started) { e.innerHTML = ''; return; } const n = s.sides ? (r.side == 'both' ? ['_l', '_r'] : ['_' + r.side]) : [s.size ? '_' + r.size : '']; e.innerHTML = n.map(k => { let [x, y, w, h] = man[o + k].t; if (SPEC[S.cur].flip) x = Z - x - w; return `<i style="left:${x / Z * 100}%;top:${y / Z * 100}%;width:${w / Z * 100}%;height:${h / Z * 100}%"></i>`; }).join(''); }
$('rooms').onclick = e => { const b = e.target.closest('button'); if (b && +b.dataset.i != S.cur) { S.cur = +b.dataset.i; draw(); commit(); go(0); } };
$('steps').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
$('parts').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, r = R0(); if (d.p) part = +d.p; else { if (d.side) r.side = d.side; if (d.size) { r.size = d.size; ahead(); } draw(); commit(); } panel(); };
$('cols').onclick = e => { const b = e.target.closest('button'); if (b) tint(b.dataset.c || null, 1); };
$('back').onclick = () => go(S.step - 1); $('next').onclick = () => S.step == ST().length - 1 ? finish() : go(S.step + 1); $('finish').onclick = () => finish();

/* ---------- drag a design from the tray: it lands in its own place ---------- */
let cd = null, skip = false; const inside = e => { const s = $('stage').getBoundingClientRect(); return e.clientX > s.left && e.clientX < s.right && e.clientY > s.top && e.clientY < s.bottom; };
$('opts').addEventListener('pointerdown', e => { const b = e.target.closest('.card'); skip = false; cd = b && { b, id: b.dataset.id, x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', e => { if (!cd) return; const dx = e.clientX - cd.x, dy = e.clientY - cd.y; if (!cd.g) { if (Math.hypot(dx, dy) < 10 || e.pointerType != 'mouse' && -dy < Math.abs(dx)) return; cd.g = new Image(); cd.g.src = cd.b.querySelector('canvas').toDataURL(); cd.g.id = 'ghost'; document.body.append(cd.g); skip = true; ring(cd.id); } cd.g.style.transform = `translate(${e.clientX - 70}px,${e.clientY - 90}px)`; });
addEventListener('pointerup', e => { if (cd?.g) { cd.g.remove(); inside(e) ? choose(cd.id) : ring(); } cd = null; }); addEventListener('pointercancel', () => { if (cd?.g) { cd.g.remove(); ring(); } cd = null; });
$('opts').addEventListener('click', e => { const b = e.target.closest('.card'); if (b && !skip) choose(b.dataset.id); skip = false; });

/* ---------- the room: tap a piece to change it; chairs and the plant slide between their two places ---------- */
let g = null; const at = e => { const b = canvas.getBoundingClientRect(); let x = (e.clientX - b.left) / b.width; if (SPEC[S.cur].flip) x = 1 - x; return [x * Z, (e.clientY - b.top) / b.height * Z]; };
function hit(e) { const [x, y] = at(e); for (const r of [0, 14, 28]) for (const [ox, oy] of r ? [[r, 0], [-r, 0], [0, r], [0, -r]] : [[0, 0]]) for (const l of [...(last || [])].reverse()) { const v = cache.get(l[1]), [a, b, w, h] = man[l[1]].b, i = x + ox - a, j = y + oy - b; if (!v || i < 0 || j < 0 || i >= w || j >= h) continue; const d = v.hit; if (d.data[((j / h * d.height | 0) * d.width + (i / w * d.width | 0)) * 4 + 2] > 110) { if (r && /floor|rug/.test(l[0])) continue; return l; } } return null; }
const mid = n => man[n].t[0] + man[n].t[2] / 2;
canvas.onpointerdown = e => { if (g || !last) return; try { canvas.setPointerCapture(e.pointerId); } catch { } g = { id: e.pointerId, x: e.clientX, m: 0, l: hit(e) }; const l = g.l; if (l && /chair|plant/.test(l[0]) && !(l[0] == 'plant' && R0().pick.light == 'light_arc')) { const o = l[1].slice(0, -1) + (l[3] == 'l' ? 'r' : 'l'); layer(o).catch(() => { }); g.to = (mid(o) - mid(l[1])) / Z; } };
canvas.onpointermove = e => { if (!g || g.id != e.pointerId) return; g.m = Math.max(g.m, Math.abs(e.clientX - g.x)); if (g.to && g.m > 7) { const d = (e.clientX - g.x) / canvas.clientWidth, a = Math.min(0, g.to), b = Math.max(0, g.to); shift = { n: g.l[1], dx: clamp(d, a - .02, b + .02) }; paint(); } };
canvas.onpointerup = canvas.onpointercancel = e => {
  if (!g || g.id != e.pointerId) return; const q = g; g = null; const r = R0(); if (shift) { const far = Math.abs(shift.dx) > Math.abs(q.to) * .4; shift = null; const o = q.l[3] == 'l' ? 'r' : 'l'; if (far && e.type == 'pointerup') { if (q.l[0] == 'plant') r.plant = o; else if (r.side == 'both') toast('There’s already a chair on that side.'); else r.side = o; commit(); panel(); } draw(); return; }
  if (q.m > 7 || e.type != 'pointerup') return; const k = q.l ? q.l[0] == 'arc' ? 'light' : q.l[0] : 'floor'; if (k == 'plant') { toast('Drag the plant to the other corner.'); return; } const i = ST().findIndex(s => s.k == k); if (i >= 0) go(i);
};

/* ---------- finish ---------- */
const SHAPES = { Story: [1080, 1920], Portrait: [1080, 1350], Square: [1080, 1080] }; let shape = 'Portrait', pic = null, dl = null, url = null, pt, no = 0;
window.claude?.use?.('downloads').then(d => dl = d).catch(() => { });
const title = () => $('pname').value.trim() || 'My ' + SPEC[S.cur].name.toLowerCase();
async function snap() {
  const my = ++no, r = R0(), l = layersOf(r, ST()); try { await Promise.all(['base', ...l.map(x => x[1]), ...nights(r)].map(layer)); } catch { } if (my != no) return; const [w, h] = SHAPES[shape], c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), v = full(), sq = shape == 'Square';
  stack(l, r.wall); show(1080, 1080, sq ? v : v, S.mood, nights(r)); const y = shape == 'Story' ? 330 : 0; const dark = rgb(r.wall).reduce((a, q, i) => a + q * [.21, .72, .07][i], 0) < .3; x.fillStyle = r.wall; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(canvas, 0, y, 1080, 1080); paint();
  if (sq) { const g = x.createLinearGradient(0, 860, 0, 1080); g.addColorStop(0, 'rgba(20,14,10,0)'); g.addColorStop(1, 'rgba(20,14,10,.62)'); x.fillStyle = g; x.fillRect(0, 860, 1080, 220); }
  const ink = sq || dark ? '#fff' : '#2b2320', ty = sq ? 1006 : shape == 'Story' ? 1590 : 1215, n = title(), ds = [...new Set([r.wall, ...ST().flatMap(s => { const o = opt(s, r.pick[s.k]); return o && s.k != 'floor' ? cols(r, s, o) : []; }).filter(Boolean)])].slice(0, 5);
  try { await document.fonts.load('700 72px Gabarito'); } catch { } if (my != no) return; x.fillStyle = ink; x.textBaseline = 'middle'; let fs = shape == 'Story' ? 92 : 76; do { x.font = `700 ${fs}px Gabarito, "Trebuchet MS", sans-serif`; fs -= 4; } while (x.measureText(n).width > (shape == 'Story' ? 940 : 610) && fs > 24); x.fillText(n, 70, ty);
  ds.forEach((d, i) => { const X = shape == 'Story' ? 70 + 34 + i * 84 : 1010 - 34 - (ds.length - 1 - i) * 74, Y = shape == 'Story' ? ty + 120 : ty; x.fillStyle = d; x.beginPath(); x.arc(X, Y, 32, 0, 7); x.fill(); x.strokeStyle = ink; x.globalAlpha = .55; x.lineWidth = 3; x.stroke(); x.globalAlpha = 1; });
  const b = await new Promise(q => c.toBlob(q, 'image/jpeg', .94)); if (my != no) return; pic = b; url && URL.revokeObjectURL(url); url = URL.createObjectURL(b); $('shot').src = url;
  $('pshape').innerHTML = Object.keys(SHAPES).map(s => `<button class="chip" data-k="${s}" aria-pressed="${s == shape}">${s}</button>`).join(''); $('mood').innerHTML = Object.entries(MOODS).map(([k, t]) => `<button data-k="${k}" aria-pressed="${k == S.mood}"><i style="background:linear-gradient(100deg,${t})"></i>${k}</button>`).join('');
}
const finish = () => { $('pmsg').textContent = ''; snap().then(() => $('photo').open || $('photo').showModal()); };
$('pshape').onclick = e => { const b = e.target.closest('button'); if (b) { shape = b.dataset.k; snap(); } }; $('mood').onclick = e => { const b = e.target.closest('button'); if (b) { S.mood = b.dataset.k; store(); draw(); snap(); } };
$('pname').oninput = () => { clearTimeout(pt); pt = setTimeout(snap, 350); }; $('pclose').onclick = () => $('photo').close();
$('again').onclick = () => { $('photo').close(); S.rooms[S.cur] = empty(S.cur); S.mood = 'Day'; S.step = 0; S.started = false; $('pname').value = ''; draw(); panel(); commit(); $('start').hidden = false; };
$('psave').onclick = async () => {
  const name = title().replace(/[^\p{L}\p{N} _-]/gu, '') + '.jpg', msg = t => $('pmsg').textContent = t, manual = 'Press and hold the picture, then choose Save image.';
  if (dl) { try { await dl.save({ filename: name, data: pic }); msg('Done. Check your photos or downloads.'); } catch (e) { msg(e?.code == 'declined' ? 'Not saved. Tap Save picture to try again.' : e?.code == 'rate_limited' ? 'One moment, then try again.' : manual); } }
  else if (!window.claude) { const a = document.createElement('a'); a.href = url; a.download = name; a.click(); msg('Done. Check your photos or downloads.'); } else msg(manual);
};
$('credits').onclick = () => { $('clist').hidden = !$('clist').hidden; };

/* ---------- start ---------- */
$('start').onclick = e => { const b = e.target.closest('button[data-i]'); if (!b) return; S.cur = +b.dataset.i; S.started = true; $('start').hidden = true; hist = []; size(); draw(); commit(); go(0); };
async function begin(d) {
  let s = d?.rooms ? d : null; if (!s) try { s = JSON.parse(localStorage.getItem(KEY)); } catch { } if (okState(s)) S = { ...S, ...s }; S.step = clamp(S.step | 0, 0, ST().length - 1); $('start').hidden = S.started;
  if (!gl) { toast('This phone’s browser can’t show the rooms. Try Chrome or Safari.'); return; }
  try { man = await (await fetch('/v3/layers/layers.json')).json(); } catch { toast('The rooms didn’t load. Check your connection and reopen the page.'); return; } Z = man._size; initGL(); size(); commit(); draw(); panel(); ahead(); pack('living').catch(() => { }); pack('bedroom').catch(() => { }); const ro = new ResizeObserver(size); ro.observe($('stage'));
}
canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { cache.clear(); initGL(); draw(); ahead(); });
window.claude?.hot?.ready ? window.claude.hot.ready(begin) : begin();
window.__g = { S: () => S, go, choose, box: n => { let [x, y, w, h] = man[n].t; if (SPEC[S.cur].flip) x = Z - x - w; const b = canvas.getBoundingClientRect(); return [b.left + (x + w / 2) / Z * b.width, b.top + (y + h / 2) / Z * b.height]; }, ready: () => $('load').hidden && last };
}
