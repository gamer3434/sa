'use strict';
// SDF -> ağ (surface nets), birleşik geometri kurucu ve eşya kitaplığı
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const SDF = {
  cap(p, a, b, r0, r1 = r0) { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2]; const t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (r0 + (r1 - r0) * t); },
  ell(p, c, r) { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], k = Math.hypot(x, y, z); return (k - 1) * Math.min(r[0], r[1], r[2]); },
  un(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; },
  mesh(f, lo, hi, step, uvS = 10) {
    const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / step) + 1), [nx, ny, nz] = n, val = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z), p = [0, 0, 0];
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { p[0] = lo[0] + x * step; p[1] = lo[1] + y * step; p[2] = lo[2] + z * step; val[id(x, y, z)] = f(p); }
    const vi = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], uv = [], idx = [];
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], c = new Float32Array(8);
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      let m = 0; for (let k = 0; k < 8; k++) { c[k] = val[id(x + (k & 1), y + (k >> 1 & 1), z + (k >> 2))]; if (c[k] < 0) m |= 1 << k; }
      if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, q = 0;
      for (const [a, b] of E) if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; q++; }
      const P = [lo[0] + (x + sx / q) * step, lo[1] + (y + sy / q) * step, lo[2] + (z + sz / q) * step], e = step * .5;
      const g = [0, 1, 2].map(i => { const a = P.slice(), b = P.slice(); a[i] += e; b[i] -= e; return f(a) - f(b); }), l = Math.hypot(...g) || 1;
      vi[id(x, y, z)] = pos.length / 3; pos.push(...P); nor.push(g[0] / l, g[1] / l, g[2] / l); uv.push((P[0] + P[1] * .5) * uvS, (P[2] + P[1] * .5) * uvS);
    }
    const ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) for (let a = 0; a < 3; a++) {
      const A = ax[a], B = ax[(a + 1) % 3], C = ax[(a + 2) % 3], v0 = val[id(x, y, z)] < 0, v1 = val[id(x + A[0], y + A[1], z + A[2])] < 0; if (v0 === v1) continue;
      const g = (b, c) => vi[id(x - B[0] * b - C[0] * c, y - B[1] * b - C[1] * c, z - B[2] * b - C[2] * c)], q = [g(1, 1), g(0, 1), g(0, 0), g(1, 0)];
      if (q.some(k => k < 0)) continue; v0 ? idx.push(q[0], q[1], q[2], q[0], q[2], q[3]) : idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(idx); return G;
  }
};

// Uzaktaki ıslak yüzeylerde ve kumaşta parlayan nokta dizilerini yumuşatır (specular AA).
THREE.ShaderChunk.normal_fragment_maps += `
#if defined( STANDARD ) && ! defined( FLAT_SHADED )
  { vec3 saX = dFdx( normal ), saY = dFdy( normal ); roughnessFactor = sqrt( clamp( roughnessFactor * roughnessFactor + min( .55 * ( dot( saX, saX ) + dot( saY, saY ) ), .34 ), 0., 1. ) ); }
#endif
`;
// ---- Malzemeler ----
const MATS = (() => {
  const c = {}, std = (tex, o = {}, rep) => { const t = TEX.get(tex); const m = new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.roughnessMap, roughness: 1, metalness: 0, ...o }); return m; };
  const D = {
    tiles: () => [std('tiles'), 6, 3], floor: () => [std('floor'), 4, 4], plaster: () => [std('plaster'), 3, 3], school: () => [std('school'), 6, 3], terrazzo: () => [std('terrazzo'), 4, 4],
    wallpaper: () => [std('wallpaper'), 6, 3], planks: () => [std('planks'), 3, 3], wood: () => [std('wood'), 1, 1], darkwood: () => [std('wood', { color: 0x8a7468 }), 1.2, 1.2], palewood: () => [std('wood', { color: 0xffffff }), .8, .8],
    frame: () => [std('paint', { color: 0xb9bda8 }), 1.4, 1.4], doorH: () => [std('paint', { color: 0x9fb5a2 }), 1.6, 1.6], doorS: () => [std('wood', { color: 0xb08a70 }), 1.4, 1.4], doorO: () => [std('wood', { color: 0x9a7a64 }), 1.4, 1.4],
    white: () => [std('paint', { color: 0xe8e6da }), 1.2, 1.2], green: () => [std('paint', { color: 0x5d7a68 }), 1.2, 1.2], blue: () => [std('paint', { color: 0x5f7f94 }), 1.1, 1.1], red: () => [std('paint', { color: 0x9a3a30 }), 1, 1],
    metal: () => [std('metal', { metalness: .55 }), .8, .8], dark: () => [std('metal', { color: 0x4a4a4a, metalness: .4 }), .8, .8], chrome: () => [std('metal', { color: 0xd8d8d8, metalness: .8 }), .6, .6],
    fabric: () => [std('fabric'), 1, 1], sheet: () => [std('fabric', { color: 0xd8d6cc }), 1, 1], cloth: () => [std('fabric', { color: 0x98a8bc }), 1, 1], duvet: () => [std('linen', { color: 0x5f7188 }), .9, .9], bedsheet: () => [std('linen', { color: 0xb9b3a4 }), .8, .8], homewall: () => [std('homewall'), 6, 3], pavement: () => [std('pavement'), 4, 4],
    sofa: () => [std('fabric', { color: 0x7a5a48 }), 1, 1], kid: () => [std('fabric', { color: 0x8a9fc0 }), 1, 1], rug: () => [std('fabric', { color: 0x9a5548 }), 1.4, 1.4], leather: () => [new THREE.MeshStandardMaterial({ color: 0x15130f, roughness: .55, normalMap: TEX.get('fabric').normalMap }), .5, .5],
    paper: () => [new THREE.MeshStandardMaterial({ color: 0xa39c86, roughness: .95, side: 2 }), 1, 1], black: () => [new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: .6 }), 1, 1], ceramic: () => [new THREE.MeshStandardMaterial({ color: 0x8a877c, roughness: .24 }), 1, 1],
    glass: () => [new THREE.MeshStandardMaterial({ color: 0x141c1b, roughness: .62, metalness: 0 }), 1, 1], bottle: () => [new THREE.MeshStandardMaterial({ color: 0x1c3020, roughness: .1, metalness: .2 }), 1, 1],
    moon: () => { const t = TEX.canvas(1024, 768, (g, W, H) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#0d181c'); q.addColorStop(.25, '#1c2a2c'); q.addColorStop(.62, '#46534f'); q.addColorStop(1, '#141f22'); g.fillStyle = q; g.fillRect(0, 0, W, H); const br = (x, y, a, l, w) => { if (w < .8) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.strokeStyle = '#070b0c'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); br(X, Y, a - .15 - Math.random() * .5, l * .8, w * .68); br(X, Y, a + .15 + Math.random() * .5, l * .78, w * .62); }; g.lineCap = 'round'; for (const x of [170, 520, 860]) br(x, H, -1.57 + Math.random() * .3 - .15, 110, 17); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${Math.random() > .5 ? '8,10,8' : '110,120,105'},${Math.random() * .10})`; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * H, Math.random() * 40, Math.random() * 70, 0, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return [new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.0, 1.08, 1.04) }), 4, 3]; }, moonhi: () => [new THREE.MeshBasicMaterial({ color: new THREE.Color(.75, 1.25, 1.25) }), 1, 1],
    grid: () => { const n = 1024, c = n / 8, t = TEX.canvas(n, n, (g) => { g.fillStyle = '#6d6b5c'; g.fillRect(0, 0, n, n); for (let i = 0; i < 64; i++) { g.fillStyle = `rgba(${TEX.hash(i, 3) > .5 ? '0,0,0' : '170,165,140'},${TEX.hash(i, 5) * .10})`; g.fillRect(i % 8 * c, (i >> 3) * c, c, c); } for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .22})`; g.fillRect(Math.random() * n, Math.random() * n, 2, 2); }
      // Su lekeleri: düzensiz kenarlı, her biri farklı
      for (let i = 0; i < 7; i++) { const x = (.12 + TEX.hash(i, 11) * .76) * n, y = (.12 + TEX.hash(i, 12) * .76) * n, r = 26 + TEX.hash(i, 13) * 70; for (const [k, a] of [[1, .16], [.86, .12], [.6, .10]]) { g.fillStyle = `rgba(62,42,16,${a})`; g.beginPath(); for (let j = 0; j <= 40; j++) { const q = j / 40 * 6.2832, R = r * k * (1 + .22 * Math.sin(q * 2 + i) + .13 * Math.sin(q * 5 + i * 2.3) + .05 * Math.sin(q * 11 + i)); g.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R * .8); } g.fill(); } }
      g.strokeStyle = '#a5a493'; g.lineWidth = 5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * c, 0); g.lineTo(i * c, n); g.moveTo(0, i * c); g.lineTo(n, i * c); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return [new THREE.MeshStandardMaterial({ map: t, roughness: .95 }), 4.8, 4.8]; },
  };
  return { get(n) { if (!c[n]) { const [m, u, v] = D[n](); m.name = n; m.userData.s = [u, v]; c[n] = m; } return c[n]; } };
})();
const AO = (() => { let m; return () => { if (m) return m; const t = TEX.canvas(4, 128, (g) => { const q = g.createLinearGradient(0, 0, 0, 128); for (let i = 0; i <= 10; i++) q.addColorStop(1 - i / 10, `rgba(0,0,0,${.82 * Math.pow(1 - i / 10, 2.2)})`); g.fillStyle = q; g.fillRect(0, 0, 4, 128); }); return m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }; })();
const BLOB = (() => { let m; return () => { if (m) return m; const t = TEX.canvas(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 8, 64, 64, 64); q.addColorStop(0, 'rgba(0,0,0,.85)'); q.addColorStop(.6, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }); return m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); }; })();

// ---- Kurucu ----
class Builder {
  constructor() { this.root = new THREE.Group(); this.buf = new Map(); this.solids = []; this.doors = []; this.lamps = []; this.accents = []; this.M = new THREE.Matrix4(); this.R = 0; this.wallMat = 'tiles'; this.frameMat = 'frame'; this.doorMat = 'doorH'; this.rnd = 1; }
  rand() { this.rnd = (this.rnd * 16807) % 2147483647; return this.rnd / 2147483647; }
  at(x, y, z, r, fn) { const m = this.M, R = this.R; this.M = m.clone().multiply(new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z)); this.R = R + r; fn(this); this.M = m; this.R = R; return this; }
  add(mat, geo, m) { // mat: ad ya da malzeme
    const mm = typeof mat === 'string' ? MATS.get(mat) : mat; if (!this.buf.has(mm)) this.buf.set(mm, { p: [], n: [], u: [], i: [] }); const b = this.buf.get(mm), base = b.p.length / 3;
    const M = m ? this.M.clone().multiply(m) : this.M, N = new THREE.Matrix3().getNormalMatrix(M), P = geo.attributes.position, O = geo.attributes.normal, U = geo.attributes.uv, v = V3();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(O, i).applyMatrix3(N).normalize(); b.n.push(v.x, v.y, v.z); b.u.push(U.getX(i), U.getY(i)); }
    if (geo.index) for (const i of geo.index.array) b.i.push(base + i); else for (let i = 0; i < P.count; i++) b.i.push(base + i); return this;
  }
  // Kenarları yuvarlatılmış kutu; UV metre bazlı. (x,z) merkez, y taban
  box(mat, x, y, z, w, h, d, rx = 0, rz = 0, ry = 0) {
    const k = (typeof mat === 'string' ? MATS.get(mat) : mat).userData.s || [1, 1], turned = rx || rz || ry, lx = turned ? 0 : x, lz = turned ? 0 : z;
    const H = [w / 2, h / 2, d / 2], lo = Math.min(w, h, d), e = lo < .008 ? 0 : Math.min(.011, lo * .24), pos = [], nor = [], uv = [], ix = [];
    // eksen a yüzünün s yönündeki, (b: sb, c: sc) köşesi; doku her zaman 'face' yüzünün izdüşümüyle
    const put = (a, sa, sb, sc, face) => { const b = (a + 1) % 3, c = (a + 2) % 3, p = [0, 0, 0], n = [0, 0, 0]; p[a] = sa * H[a]; p[b] = sb * (H[b] - e); p[c] = sc * (H[c] - e); n[a] = sa; pos.push(...p); nor.push(...n); const X = p[0] + lx, Y = p[1] + h / 2 + y, Z = p[2] + lz; const [u, v] = face === 1 ? [X, Z] : face === 0 ? [Z, Y] : [X, Y]; uv.push(u / k[0], v / k[1]); return pos.length / 3 - 1; };
    const tri = (i, j, m, o) => { const A = [0, 1, 2].map(q => pos[j * 3 + q] - pos[i * 3 + q]), B = [0, 1, 2].map(q => pos[m * 3 + q] - pos[i * 3 + q]), c = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; c[0] * o[0] + c[1] * o[1] + c[2] * o[2] > 0 ? ix.push(i, j, m) : ix.push(i, m, j); };
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([b, c]) => put(a, s, b, c, a)), o = [0, 0, 0]; o[a] = s; tri(q[0], q[1], q[2], o); tri(q[0], q[2], q[3], o); }
    if (e) {
      for (let c = 0; c < 3; c++) { const a = (c + 1) % 3, b = (c + 2) % 3; for (const sa of [-1, 1]) for (const sb of [-1, 1]) { const o = [0, 0, 0]; o[a] = sa; o[b] = sb; const q = [put(a, sa, sb, -1, a), put(a, sa, sb, 1, a), put(b, sb, 1, sa, a), put(b, sb, -1, sa, a)]; tri(q[0], q[1], q[2], o); tri(q[0], q[2], q[3], o); } }
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) tri(put(0, sx, sy, sz, 0), put(1, sy, sz, sx, 0), put(2, sz, sx, sy, 0), [sx, sy, sz]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new THREE.Matrix4(); if (turned) m.makeRotationFromEuler(new THREE.Euler(rx, ry, rz)); m.setPosition(x, y + h / 2, z); return this.add(mat, g, m);
  }
  // Minder, yastık, şilte: şişkin yüzey, çökük orta, kırışık kumaş.
  soft(mat, x, y, z, w, h, d, o = {}) {
    const k = (typeof mat === 'string' ? MATS.get(mat) : mat).userData.s || [1, 1], A = 40, B = 20, pos = [], uv = [], ix = [], q = o.sq || .28, sd = o.seed || 1, wr = o.wr ?? .008, sag = o.sag || 0, sg = (v, n) => Math.sign(v) * Math.abs(v) ** n;
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
      const t = i / A * 6.28319, a = (j / B - .5) * 3.14159, r = sg(Math.cos(a), o.edge || .34); let X = w / 2 * r * sg(Math.cos(t), q), Z = d / 2 * r * sg(Math.sin(t), q), Y = h / 2 * sg(Math.sin(a), .75);
      const f = Math.sin(X * 23 + 5 * Math.sin(Z * 9 + sd)) * Math.sin(Z * 17 + 4 * Math.sin(X * 11 + sd * 2)) + .6 * Math.sin((X + Z) * 41 + sd * 3 + 3 * Math.sin(X * 15));
      Y += f * wr - (Y > 0 ? sag * Math.exp(-((X / w * 2.6) ** 2) - ((Z / d * 2.6) ** 2)) : 0); pos.push(X, Y + h / 2, Z); uv.push((X + x) / k[0], (Z + z + Y) / k[1]);
      if (i < A && j < B) { const n = j * (A + 1) + i; ix.push(n, n + A + 1, n + 1, n + 1, n + A + 1, n + A + 2); }
    }
    return this.skin(mat, pos, uv, ix, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')).setPosition(x, y, z));
  }
  // Kenarlardan sarkan örtü. u: genişlik, v: boy
  drape(mat, x, y, z, w, d, drop, o = {}) {
    const k = (typeof mat === 'string' ? MATS.get(mat) : mat).userData.s || [1, 1], A = 44, B = 30, pos = [], uv = [], ix = [], sd = o.seed || 1, L = w / 2 + drop;
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
      const u = (i / A * 2 - 1) * L, v = (j / B - .5) * d, over = Math.max(0, Math.abs(u) - w / 2), s = Math.sign(u), sl = o.slip || 0, R = .035, c = Math.min(over, R * 1.57), hang = Math.max(0, over - R * 1.57);
      const fold = Math.sin(v * 21 + sd * 2 + 1.5 * Math.sin(v * 8)) * .016 * Math.min(1, hang * 7), wr = (Math.sin(u * 19 + 5 * Math.sin(v * 7 + sd)) * Math.sin(v * 15 + 3 * Math.sin(u * 9)) * .008 + .004 * Math.sin((u - v) * 37 + sd)) * (over ? .4 : 1);
      let X = over ? s * (w / 2 + R * Math.sin(c / R) + fold + hang * .05) : u, Y = over ? -R * (1 - Math.cos(c / R)) - hang : 0;
      if (j < 3) Y += .022 * (3 - j) / 3; pos.push(X + sl * v, Y + wr, v + .03 * Math.sin(u * 5 + sd) * (j / B)); uv.push((u + x) / k[0], (v + z) / k[1]);
      if (i < A && j < B) { const n = j * (A + 1) + i; ix.push(n, n + A + 1, n + 1, n + 1, n + A + 1, n + A + 2); }
    }
    const m = typeof mat === 'string' ? MATS.get(mat) : mat; m.side = 2; return this.skin(mat, pos, uv, ix, new THREE.Matrix4().makeTranslation(x, y, z));
  }
  skin(mat, pos, uv, ix, m) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return this.add(mat, g, m); }
  cyl(mat, a, b, r0, r1 = r0, seg = 10) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, seg, 1); const U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * r0 * 6.3, U.getY(i) * L); const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); m.setPosition(A.add(B).multiplyScalar(.5)); return this.add(mat, g, m); }
  ring(mat, x, y, z, R, r, rx = 0, ry = 0, arc = 6.2832) { const g = new THREE.TorusGeometry(R, r, 7, 28, arc), m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0)); m.setPosition(x, y, z); return this.add(mat, g, m); }
  lathe(mat, x, y, z, pts, seg = 20) { return this.add(mat, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg), new THREE.Matrix4().makeTranslation(x, y, z)); }
  ball(mat, x, y, z, rx, ry = rx, rz = rx) { return this.add(mat, new THREE.SphereGeometry(1, 16, 12), new THREE.Matrix4().makeScale(rx, ry, rz).setPosition(x, y, z)); }
  quad(mat, pts, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) { const g = new THREE.BufferGeometry(), a = V3(...pts[0]), n = V3(...pts[1]).sub(a).cross(V3(...pts[3]).sub(a)).normalize(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 2, 3].flatMap(() => [n.x, n.y, n.z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv.flat(), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return this.add(mat, g); }
  floor(x0, z0, x1, z1, mat, y = 0) { const s = MATS.get(mat).userData.s; return this.quad(mat, [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], [[x0 / s[0], -z1 / s[1]], [x1 / s[0], -z1 / s[1]], [x1 / s[0], -z0 / s[1]], [x0 / s[0], -z0 / s[1]]]); }
  ceil(x0, z0, x1, z1, mat, y = 3) { (this.ceils ||= []).push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y }); const s = MATS.get(mat).userData.s; return this.quad(mat, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [[x0 / s[0], z0 / s[1]], [x1 / s[0], z0 / s[1]], [x1 / s[0], z1 / s[1]], [x0 / s[0], z1 / s[1]]]); }
  solid(x, z, w, d, o = {}) { const c = V3(x, 0, z).applyMatrix4(this.M), k = Math.abs(Math.cos(this.R)), s = Math.abs(Math.sin(this.R)), W = (w * k + d * s) / 2, D = (w * s + d * k) / 2; const S = { x0: c.x - W, x1: c.x + W, z0: c.z - D, z1: c.z + D, y: c.y, h: 1, on: true, ...o }; this.solids.push(S); return S; }
  blob(w, d) { return this.quad(BLOB(), [[-w / 2, .004, d / 2], [w / 2, .004, d / 2], [w / 2, .004, -d / 2], [-w / 2, .004, -d / 2]]); }
  // Duvar. ax:'x' → z sabit; ax:'z' → x sabit. ops: açıklıklar
  wall(ax, k, a, b, ops = [], o = {}) {
    const mat = o.mat || this.wallMat, y0 = o.y || 0, H = o.h || 3, T = .2, s = MATS.get(mat).userData.s;
    const seg = (p, q, y, h) => {
      if (q - p < .001) return; const c = (p + q) / 2, L = q - p, g = new THREE.BoxGeometry(ax === 'x' ? L : T, h, ax === 'x' ? T : L), P = g.attributes.position, U = g.attributes.uv, O = g.attributes.normal;
      for (let i = 0; i < P.count; i++) { const t = (ax === 'x' ? P.getX(i) : P.getZ(i)) + c, e = (ax === 'x' ? P.getZ(i) : P.getX(i)), end = Math.abs(ax === 'x' ? O.getX(i) : O.getZ(i)) > .5; U.setXY(i, (t + (end ? e : 0)) / s[0] + (k * .37) % 1, (P.getY(i) + h / 2 + y) / s[1]); }
      this.add(mat, g, new THREE.Matrix4().makeTranslation(ax === 'x' ? c : k, y0 + y + h / 2, ax === 'x' ? k : c));
      if (y === 0) { if (h > 1) this.solid(ax === 'x' ? c : k, ax === 'x' ? k : c, ax === 'x' ? L : T, ax === 'x' ? T : L, { h: 3, wall: true, y: y0 }); for (const sd of [-1, 1]) this.strip(ax, k + sd * T / 2, sd, p, q, y0 + .006, 1, .55); }
      if (Math.abs(y + h - H) < .01 && !o.noTop) for (const sd of [-1, 1]) this.strip(ax, k + sd * T / 2, sd, p, q, y0 + H - .006, -1, .7);
    };
    let c = a; for (const op of [...ops].sort((m, n) => m.c - n.c)) {
      const p = op.c - op.w / 2, q = op.c + op.w / 2, sill = op.sill || 0, top = op.h || 2.15; seg(c, p, 0, H); if (sill) seg(p, q, 0, sill);
      const tr = op.transom ? .5 : 0; seg(p, q, top + tr, H - top - tr); this.opening(ax, k, op, y0, top, sill, tr); c = q;
    }
    seg(c, b, 0, H); return this;
  }
  strip(ax, k, sd, p, q, y, up, w) { const e = k + sd * w; let A = ax === 'x' ? [[p, y, k], [q, y, k], [q, y, e], [p, y, e]] : [[k, y, p], [k, y, q], [e, y, q], [e, y, p]], U = [[0, 1], [1, 1], [1, 0], [0, 0]]; U = U.map(([a, b]) => [a, 1 - b]); const n = V3(...A[1]).sub(V3(...A[0])).cross(V3(...A[3]).sub(V3(...A[0]))).y; if (n * up < 0) { A = [A[1], A[0], A[3], A[2]]; } this.quad(AO(), A, U.map(([a, b]) => [a, b])); }
  opening(ax, k, op, y0, top, sill, tr) {
    const f = op.frame || this.frameMat, t = .28, w = .09, B = (c, y, L, h, d = t) => ax === 'x' ? this.box(f, c, y0 + y, k, L, h, d) : this.box(f, k, y0 + y, c, d, h, L), l = op.c - op.w / 2, r = op.c + op.w / 2;
    if (op.type === 'gap') return;
    B(l - w / 2 + .03, sill, w, top + tr - sill + w); B(r + w / 2 - .03, sill, w, top + tr - sill + w); B(op.c, top - .03, op.w + w, .09); if (tr) B(op.c, top + tr, op.w + w, .09); if (sill) B(op.c, sill - .05, op.w + .2, .06, .36);
    if (tr) { ax === 'x' ? this.box('glass', op.c, y0 + top + .05, k, op.w, tr - .05, .02) : this.box('glass', k, y0 + top + .05, op.c, .02, tr - .05, op.w); B(op.c, top, .04, tr, .05); }
    if (op.type === 'window') { const G = op.glow || 'moon'; ax === 'x' ? this.box(G, op.c, y0 + sill, k, op.w, top - sill, .02) : this.box(G, k, y0 + sill, op.c, .02, top - sill, op.w); const n = op.bars || 2; for (let i = 1; i < n; i++) B(l + op.w * i / n, sill, .04, top - sill, .07); B(op.c, sill + (top - sill) * .55, op.w, .04, .07); this.solid(ax === 'x' ? op.c : k, ax === 'x' ? k : op.c, ax === 'x' ? op.w : .2, ax === 'x' ? .2 : op.w, { h: 3, wall: true, y: y0 }); }
    if (op.type === 'door') this.door(ax, k, op, y0, top);
  }
  door(ax, k, op, y0, top) {
    const g = new THREE.Group(), W = op.w - .04, H = top - .05, B = new Builder(), m = op.mat || this.doorMat, st = op.style || 'panel'; const T = .045;
    if (st === 'glass') { B.box(m, W / 2, 0, 0, W, 1.05, T); B.box(m, .09, 1.05, 0, .18, H - 1.05, T); B.box(m, W - .09, 1.05, 0, .18, H - 1.05, T); B.box(m, W / 2, H - .16, 0, W - .3, .16, T); B.box('glass', W / 2, 1.05, 0, W - .36, H - 1.2, .012); B.box('metal', W / 2, .02, 0, W - .08, .24, T + .012); }
    else { B.box(m, W / 2, 0, 0, W, H, T * .6); for (const [y, h] of [[.12, .75], [1.05, H - 1.2]]) { for (const sx of [0, 1]) B.box(m, .09 + sx * (W - .18), y - .12, 0, .14, h + .24, T); B.box(m, W / 2, y - .12, 0, W, .12, T); B.box(m, W / 2, y + h, 0, W, .12, T); B.box(m, W / 2, y + .09, 0, W - .42, h - .18, T * .9); } }
    for (const s of [-1, 1]) { B.cyl('chrome', [W - .09, 1.0, s * .02], [W - .09, 1.0, s * .07], .011); B.cyl('chrome', [W - .09, 1.0, s * .065], [W - .2, 1.0, s * .065], .010); B.box('chrome', W - .09, .92, s * .025, .045, .19, .006); }
    B.flush(g); const inr = B.root; inr.add(g);
    const p = new THREE.Group(); p.add(inr); const l = op.c - op.w / 2 + .02; p.position.set(ax === 'x' ? l : k, y0 + .02, ax === 'x' ? k : l); const base = ax === 'x' ? 0 : -Math.PI / 2; p.rotation.y = base; this.root.add(p);
    const S = this.solid(ax === 'x' ? op.c : k, ax === 'x' ? k : op.c, ax === 'x' ? op.w : .2, ax === 'x' ? .2 : op.w, { h: 3, wall: true, y: y0 });
    const D = { id: op.id, g: p, base, dir: op.dir || 1, t: op.open || 0, want: op.open || 0, speed: 1.4, solid: S, lock: op.lock, dead: op.dead, pos: V3(ax === 'x' ? op.c : k, y0 + 1.1, ax === 'x' ? k : op.c), ax, label: op.label }; S.on = D.t < .5; p.rotation.y = base + D.dir * 1.75 * D.t; this.doors.push(D); return D;
  }
  lamp(x, y, z, o = {}) { // tavan lambası (referanstaki yuvarlak armatür)
    const drop = o.drop ?? .06; if (drop > .1) this.cyl('dark', [x, y, z], [x, y - drop, z], .008); this.lathe('white', x, y - drop - .10, z, [[.17, 0], [.18, .03], [.12, .09], [.03, .11], [0, .11]].reverse());
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff }), b = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 10), m); b.scale.y = .45; b.position.set(x, y - drop - .10, z); this.root.add(b);
    const L = { pos: V3(x, y - drop - .16, z), bulb: m, on: o.on ?? 1, k: 1, flick: o.flick || 0, color: new THREE.Color(o.color || 0xfff0c4), int: o.int || 26, mesh: b }; this.lamps.push(L); return L;
  }
  accent(x, y, z, color, int, dist) { const a = { pos: V3(x, y, z), color: new THREE.Color(color), int, dist, on: 1 }; this.accents.push(a); return a; }
  plane(mat, x, y, z, w, h, ry = 0, floor = false, spin = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z).applyMatrix4(this.M); if (floor) { m.rotation.set(-Math.PI / 2, 0, spin); } else { m.rotation.order = 'YXZ'; m.rotation.y = ry + this.R; m.rotation.z = spin; } m.receiveShadow = true; this.root.add(m); return m; }
  decal(tex, x, y, z, w, h, ry, floor, spin, o = {}) { return this.plane(new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: .7, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, ...o }), x, y, z, w, h, ry, floor, spin); }
  text(str, x, y, z, w, h, ry, o = {}) { const t = TEX.canvas(o.px || 512, Math.round((o.px || 512) * h / w), (g, W, H) => { if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); } g.fillStyle = o.color || '#222'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${o.weight || 600} ${o.size || H * .5}px ${o.font || 'Oswald'},sans-serif`; const L = str.split('\n'), lh = (o.size || H * .5) * 1.15; L.forEach((s, i) => g.fillText(s, W / 2, H / 2 + (i - (L.length - 1) / 2) * lh, W * .94)); if (o.wear) for (let i = 0; i < 260; i++) { g.globalCompositeOperation = o.bg ? 'source-over' : 'destination-out'; g.fillStyle = o.bg ? `rgba(40,30,15,${Math.random() * .22})` : `rgba(0,0,0,${Math.random() * .6})`; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * H, Math.random() * 14, Math.random() * 5, Math.random() * 6, 0, 7); g.fill(); } }); return this.decal(t, x, y, z, w, h, ry, false, 0, o.m); }
  paper(x, z, y = .006, s = 1) { const r = this.rand() * 6.28, w = .105 * s, h = .148 * s, c = Math.cos(r), k = Math.sin(r), q = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([a, b], i) => [x + a * c - b * k, y + (i === 2 ? this.rand() * .03 : 0) + this.rand() * .004, z + a * k + b * c]); return this.quad('paper', q.reverse()); }
  litter(x0, z0, x1, z1, n) { for (let i = 0; i < n; i++) this.paper(TEX.lerp(x0, x1, this.rand()), TEX.lerp(z0, z1, this.rand())); return this; }
  rubble(x0, z0, x1, z1, n) { for (let i = 0; i < n; i++) { const s = .015 + this.rand() ** 3 * .09; this.box('plaster', TEX.lerp(x0, x1, this.rand()), -s * .1, TEX.lerp(z0, z1, this.rand()), s * (1 + this.rand()), s * .6, s, this.rand() * .5, this.rand() * .5, this.rand() * 3); } return this; }
  flush(into = this.root) { for (const [m, b] of this.buf) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setIndex(b.i); const e = new THREE.Mesh(g, m); e.castShadow = !m.transparent && !(m instanceof THREE.MeshBasicMaterial); e.receiveShadow = true; if (m.transparent) e.renderOrder = 1; into.add(e); } this.buf.clear(); return into; }
}

// ---- Eşyalar (yerel eksen: +z ön yüz) ----
const P = {
  radiator(b, w = 1.2) { for (let i = 0, n = Math.round(w / .1); i < n; i++) { const x = -w / 2 + .05 + i * .1; b.box('white', x, .14, .02, .065, .62, .13); b.cyl('white', [x, .14, -.03], [x, .78, -.03], .03, .03, 8); b.cyl('white', [x, .14, .07], [x, .78, .07], .03, .03, 8); } b.cyl('metal', [-w / 2 - .1, .18, .02], [w / 2 + .15, .18, .02], .018); b.cyl('metal', [w / 2 + .15, 0, .02], [w / 2 + .15, .19, .02], .018); b.solid(0, .02, w, .22); },
  bed(b, messy = 1) { const c = 'white'; for (const z of [-1, 1]) { for (const x of [-.44, .44]) b.cyl(c, [x, 0, z], [x, z < 0 ? 1.05 : .85, z], .02); const t = z < 0 ? 1.05 : .85; b.cyl(c, [-.44, t, z], [.44, t, z], .02); b.cyl(c, [-.44, .5, z], [.44, .5, z], .014); for (let i = 1; i < 6; i++) b.cyl(c, [-.44 + i * .147, .5, z], [-.44 + i * .147, t, z], .008, .008, 6); } b.box('metal', -.43, .42, 0, .04, .05, 2); b.box('metal', .43, .42, 0, .04, .05, 2); const q = Math.abs(b.M.elements[12] * 3.7 + b.M.elements[14] * 1.9) % 9; for (let i = 0; i < 7; i++) b.cyl('metal', [-.42, .445, -.85 + i * .283], [.42, .445, -.85 + i * .283], .006, .006, 6); b.soft('fabric', 0, .45, 0, .85, .17, 1.94, { sag: .045, wr: .005, seed: q, edge: .2, sq: .16 }); if (messy) b.drape('sheet', .02, .632, .30, .86, 1.22, .26, { seed: q, slip: .05 * Math.sin(q * 5) }); b.soft('sheet', -.02 + .05 * Math.sin(q * 3), .6, -.70, .58, .17, .37, { sag: .05, wr: .006, seed: q + 2, edge: .62, sq: .5, ry: .14 * Math.sin(q) }); b.solid(0, 0, .95, 2.05, { h: .7 }); b.blob(1.5, 2.6); },
  gurney(b) { for (const x of [-.28, .28]) for (const z of [-.75, .75]) { b.cyl('chrome', [x, .12, z], [x, .78, z * .9], .015); b.ring('leather', x, .07, z, .055, .02, 0, 1.57); } b.box('chrome', 0, .76, 0, .62, .04, 1.9); b.soft('leather', 0, .795, 0, .58, .1, 1.86, { sag: .012, wr: .0016, edge: .2, sq: .14 }); b.drape('sheet', .01, .9, .36, .57, .92, .2, { seed: 3, slip: .06 }); b.soft('sheet', 0, .875, -.68, .42, .1, .28, { sag: .025, wr: .005, edge: .6, sq: .5, ry: .12 }); for (const z of [-.3, .05]) { b.box('dark', 0, .893, z, .60, .006, .045); b.box('chrome', .1, .897, z, .05, .008, .055); } for (const z of [-.68, .68]) b.cyl('chrome', [-.28, .3, z], [.28, .3, z], .01); b.cyl('chrome', [0, .3, -.68], [0, .3, .68], .01); for (const x of [-.32, .32]) { b.cyl('chrome', [x, .98, -.5], [x, .98, .5], .012); b.cyl('chrome', [x, .78, -.5], [x, .98, -.5], .01); b.cyl('chrome', [x, .78, .5], [x, .98, .5], .01); } b.solid(0, 0, .7, 1.95, { h: .9 }); b.blob(1.1, 2.4); },
  iv(b) { for (let i = 0; i < 5; i++) { const a = i * 1.257; b.cyl('chrome', [0, .1, 0], [Math.cos(a) * .25, .03, Math.sin(a) * .25], .012); } b.cyl('chrome', [0, .1, 0], [0, 1.85, 0], .011); b.cyl('chrome', [-.13, 1.85, 0], [.13, 1.85, 0], .008); b.ball('ceramic', .12, 1.68, 0, .05, .1, .025); b.cyl('ceramic', [.12, 1.58, 0], [.05, .9, .05], .004); },
  wheelchair(b) { for (const s of [-1, 1]) { b.ring('leather', s * .31, .31, -.08, .29, .018, 0, 1.57); b.ring('chrome', s * .335, .31, -.08, .24, .008, 0, 1.57); for (let i = 0; i < 9; i++) { const a = i * .698; b.cyl('chrome', [s * .31, .31, -.08], [s * .31, .31 + Math.sin(a) * .28, -.08 + Math.cos(a) * .28], .0025, .0025, 4); } b.ring('leather', s * .24, .09, .42, .075, .018, 0, 1.57); const x = s * .24; b.cyl('chrome', [x, .5, -.2], [x, .93, -.28], .012); b.cyl('chrome', [x, .93, -.28], [x, .95, -.42], .012); b.cyl('leather', [x, .95, -.34], [x, .95, -.44], .017); b.cyl('chrome', [x, .5, -.2], [x, .5, .25], .012); b.cyl('chrome', [x, .5, .25], [x, .15, .42], .012); b.cyl('chrome', [x, .72, -.23], [x, .72, .14], .012); b.box('leather', x, .72, -.03, .055, .03, .32); b.cyl('chrome', [x, .72, .14], [x, .3, .2], .012); b.box('dark', x * .6, .12, .5, .14, .015, .16, -.3); } b.soft('leather', 0, .465, .02, .47, .07, .45, { sag: .03, wr: .002, edge: .3, sq: .2 }); b.box('leather', 0, .55, -.24, .46, .38, .025, .16); b.solid(0, 0, .65, .95, { h: .9 }); b.blob(1, 1.2); },
  cabinet(b, m = 'green', w = 1.8, h = .92, d = .5) { b.box(m, 0, .08, 0, w, h - .12, d); b.box('dark', 0, 0, -.03, w - .06, .09, d - .06); b.box('chrome', 0, h - .04, .01, w + .05, .04, d + .05); const n = Math.round(w / .45); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n; b.box(m, x, .12, d / 2, w / n - .02, h - .22, .022); b.cyl('chrome', [x + w / n * .36, h * .55, d / 2 + .03], [x + w / n * .36, h * .7, d / 2 + .03], .007); } b.solid(0, 0, w, d, { h }); b.blob(w + .5, d + .6); },
  vitrine(b) { b.box('white', 0, 0, 0, .9, .8, .4); b.box('white', -.43, .8, 0, .04, 1.1, .4); b.box('white', .43, .8, 0, .04, 1.1, .4); b.box('white', 0, 1.86, 0, .9, .05, .4); b.box('white', 0, .8, -.18, .9, 1.1, .03); for (const y of [1.15, 1.5]) b.box('glass', 0, y, 0, .84, .012, .34); for (let i = 0; i < 14; i++) { const x = -.36 + b.rand() * .72, y = [.8, 1.162, 1.512][i % 3], h = .07 + b.rand() * .12; b.cyl(i % 4 ? 'bottle' : 'ceramic', [x, y, -.08 + b.rand() * .15], [x, y + h, -.08 + .05], .022 + b.rand() * .015); } b.solid(0, 0, .9, .4); b.blob(1.3, .9); },
  shelf(b, w = 1.6, m = 'metal') { for (const x of [-w / 2, w / 2]) for (const z of [-.2, .2]) b.box(m, x, 0, z, .035, 2.1, .035); const col = ['paper', 'palewood', 'fabric', 'green', 'red']; for (let k = 0; k < 5; k++) { const y = .12 + k * .46; b.box(m, 0, y, 0, w, .025, .43); if (k < 4) { let x = -w / 2 + .05; while (x < w / 2 - .1) { const t = .025 + b.rand() * .05, h = .24 + b.rand() * .12; if (b.rand() > .22) { const c = col[(b.rand() * 5) | 0], bz = b.rand() * .05, lean = b.rand() > .85 ? .16 : 0; b.box(c, x + t / 2, y + .025, bz, t, h, .3, 0, lean); if (t > .04 && !lean && c !== 'paper') { b.box('paper', x + t / 2, y + .025 + h * .5, bz + .1505, t * .66, h * .28, .003); b.cyl('dark', [x + t / 2, y + .025 + h * .2, bz + .147], [x + t / 2, y + .025 + h * .2, bz + .1525], .009, .009, 10); } } x += t + .004 + (b.rand() > .9 ? .15 : 0); } } } b.solid(0, 0, w, .43, { h: 2 }); b.blob(w + .5, .9); },
  desk(b, m = 'wood', w = 1.5, d = .75) { b.box(m, 0, .72, 0, w, .04, d); b.box(m, -w / 2 + .22, .06, 0, .4, .66, d - .08); b.box(m, w / 2 - .04, 0, 0, .05, .72, d - .08); b.box(m, .1, .3, -d / 2 + .06, w - .4, .42, .025); for (let i = 0; i < 3; i++) { b.box(m, -w / 2 + .22, .1 + i * .21, d / 2 - .035, .36, .19, .02); b.cyl('chrome', [-w / 2 + .17, .2 + i * .21, d / 2 - .01], [-w / 2 + .27, .2 + i * .21, d / 2 - .01], .007); } b.solid(0, 0, w, d, { h: .8 }); b.blob(w + .5, d + .6); },
  chair(b, m = 'wood') { for (const x of [-.19, .19]) { b.box(m, x, 0, .19, .035, .45, .035); b.box(m, x, 0, -.19, .035, .95, .035, -.06); } b.box(m, 0, .44, 0, .43, .03, .43); for (const y of [.62, .8]) b.box(m, 0, y, -.21, .4, .08, .02, -.06); b.box(m, 0, .2, .19, .36, .03, .02); b.solid(0, 0, .42, .42, { h: .6 }); b.blob(.8, .8); },
  schoolChair(b) { for (const s of [-1, 1]) { const x = s * .18; b.cyl('dark', [x, 0, .2], [x, .44, .16], .011, .011, 7); b.cyl('dark', [x, 0, -.24], [x, .44, -.14], .011, .011, 7); b.cyl('dark', [x, .44, .16], [x, .44, -.14], .011, .011, 7); b.cyl('dark', [x, .44, -.14], [x, .84, -.21], .011, .011, 7); } b.box('palewood', 0, .45, .01, .4, .018, .38); b.box('palewood', 0, .64, -.185, .4, .2, .016, -.17); },
  schoolDesk(b) { for (const s of [-1, 1]) { const x = s * .28; b.cyl('dark', [x, 0, .18], [x, .7, .18], .013, .013, 7); b.cyl('dark', [x, 0, -.18], [x, .7, -.18], .013, .013, 7); b.cyl('dark', [x, .02, -.24], [x, .02, .24], .013, .013, 7); } b.box('palewood', 0, .7, 0, .66, .022, .46); b.box('dark', 0, .58, 0, .56, .012, .38); b.box('dark', 0, .6, -.19, .56, .1, .01); b.box('darkwood', 0, .7205, -.19, .4, .003, .022); if (b.rand() > .4) b.paper(b.rand() * .3 - .15, b.rand() * .1, .725, .9); b.blob(1, .9); },
  locker(b, n = 4, m = 'blue') { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .4; b.box(m, x, .06, 0, .39, 1.8, .42); b.box(m, x, .1, .22, .355, 1.72, .018); for (let k = 0; k < 5; k++) b.box('black', x, 1.5 + k * .045, .23, .2, .012, .004); b.box('chrome', x + .13, .95, .235, .025, .11, .015); b.box('dark', x, 0, 0, .37, .07, .38); for (const y of [.3, .95, 1.6]) b.cyl('metal', [x - .18, y, .225], [x - .18, y + .09, .225], .008, .008, 8); b.box('metal', x, 1.38, .229, .09, .045, .004); b.cyl('chrome', [x + .13, .9, .228], [x + .13, .9, .24], .011, .011, 12); } b.box(m, 0, 1.86, 0, n * .4 + .02, .035, .45); b.solid(0, 0, n * .4, .45, { h: 1.8 }); b.blob(n * .4 + .4, .9); },
  board(b, w = 3.6, h = 1.25) { b.box('darkwood', 0, .9, .02, w + .14, h + .14, .04); b.box('darkwood', 0, .88, .08, w, .025, .1); for (let i = 0; i < 5; i++) b.cyl('ceramic', [-.8 + i * .3, .915, .09], [-.72 + i * .3, .915, .1], .006); },
  sofa(b, w = 1.9) { b.box('sofa', 0, .1, 0, w, .32, .85); b.box('sofa', 0, .4, -.34, w, .5, .2, -.12); for (const s of [-1, 1]) { b.box('sofa', s * (w / 2 - .1), .1, .02, .2, .52, .84); b.cyl('sofa', [s * (w / 2 - .1), .62, -.38], [s * (w / 2 - .1), .62, .44], .11); } for (const s of [-1, 1]) { b.soft('sofa', s * w * .2, .39, .07, w * .39, .2, .66, { sag: .045, wr: .004, seed: s + 2, edge: .36, sq: .24, rz: s * .02 }); b.soft('sofa', s * w * .2, .52, -.2, w * .37, .44, .2, { wr: .005, seed: s + 5, edge: .4, sq: .4, rx: -.2 }); } b.solid(0, 0, w, .9, { h: .8 }); b.blob(w + .6, 1.5); },
  dining(b) { b.box('darkwood', 0, .72, 0, 1.7, .04, 1); for (const x of [-.75, .75]) for (const z of [-.4, .4]) b.box('darkwood', x, 0, z, .07, .72, .07); const G = new THREE.PlaneGeometry(2.3, 1.6, 60, 42); G.rotateX(-Math.PI / 2); const Q = G.attributes.position; for (let i = 0; i < Q.count; i++) { let x = Q.getX(i), z = Q.getZ(i); const ox = Math.max(0, Math.abs(x) - .87), oz = Math.max(0, Math.abs(z) - .52), o = Math.hypot(ox, oz); const f = Math.sin(x * 17 + z * 3) * .022 + Math.sin(z * 19 + x * 4) * .022; if (o > 0) { x = Math.sign(x) * (Math.min(Math.abs(x), .87) + ox * .14 + (ox ? f * Math.min(1, o * 5) : 0)); z = Math.sign(z) * (Math.min(Math.abs(z), .52) + oz * .14 + (oz ? f * Math.min(1, o * 5) : 0)); } Q.setXYZ(i, x, .768 - o * .98 + (o ? 0 : f * .08), z); } G.computeVertexNormals(); const U = G.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * 2.3, U.getY(i) * 1.6); const cm = MATS.get('cloth'); cm.side = 2; b.add('cloth', G);
    const plate = (x, z) => b.lathe('ceramic', x, .775, z, [[0, .008], [.07, .008], [.085, .016], [.125, .024], [.127, .02], [.08, 0], [0, 0]].reverse(), 28); plate(-.55, .3); plate(.1, .33); plate(.6, -.22); plate(-.35, -.3); b.lathe('dark', .12, .775, -.08, [[0, 0], [.13, 0], [.14, .02], [.14, .13], [.145, .135], [.12, .15], [.03, .17], [.02, .19], [0, .195]], 26); b.cyl('dark', [-.03, .88, -.08], [.27, .88, -.08], .012); b.lathe('bottle', -.12, .775, .06, [[0, 0], [.036, 0], [.038, .16], [.014, .22], [.014, .29], [0, .29]], 16); b.lathe('ceramic', .42, .775, .2, [[0, 0], [.03, 0], [.04, .08], [.036, .08], [0, .01]], 16); b.box('leather', -.3, .775, -.02, .26, .02, .18, 0, 0, .4); b.solid(0, 0, 1.8, 1.12, { h: .8 }); b.blob(2.6, 2); },
  pipes(b, x, z0, z1, y = 2.82) { b.cyl('white', [x, y, z0], [x, y, z1], .055, .055, 12); b.cyl('metal', [x + .15, y + .05, z0], [x + .15, y + .05, z1], .028, .028, 10); for (let z = Math.min(z0, z1) + 1; z < Math.max(z0, z1); z += 2.4) { b.box('dark', x + .06, y - .07, z, .32, .012, .035); b.box('dark', x - .08, y - .07, z, .012, 3 - y + .07, .035); b.box('dark', x + .21, y - .07, z, .012, 3 - y + .07, .035); } for (let z = Math.min(z0, z1) + 3; z < Math.max(z0, z1); z += 6) b.cyl('white', [x, y, z - .05], [x, y, z + .05], .075, .075, 12); },
  tv(b) { b.box('darkwood', 0, 0, 0, .95, .5, .48); b.box('black', 0, .5, -.06, .68, .54, .36); b.box('darkwood', 0, .5, .1, .72, .56, .1); b.box('black', .29, .56, .155, .09, .44, .01); for (const y of [.85, .74]) b.cyl('chrome', [.29, y, .155], [.29, y, .18], .022); b.cyl('chrome', [0, 1.06, -.05], [-.25, 1.5, -.1], .004); b.cyl('chrome', [0, 1.06, -.05], [.22, 1.52, -.1], .004); b.solid(0, 0, .95, .5); b.blob(1.4, 1); },
  picture(b, w, h) { b.box('darkwood', 0, -h / 2 - .035, .012, w + .07, h + .07, .024); },
};

// ---- El, fener, kamera, varlık ----
const MODELS = {
  ready: null, baked: {},
  preload() {
    Patient.preload();
    return MODELS.ready ||= Promise.all(['grip'].map(async name=>{
      // Fall back to the local surface generator if an asset is unavailable.
      try {
        const res=await fetch('models/'+name+'-01.bin',{signal:AbortSignal.timeout(9000)});
        if(!res.ok) return;
        const raw=await res.arrayBuffer();
        const [n,count]=new Uint32Array(raw,0,2);
        if(raw.byteLength!==8+32*n+2*count || n>65535) return;
        const geo=new THREE.BufferGeometry();
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(raw,8,3*n),3));
        geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(raw,8+12*n,3*n),3));
        geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(raw,8+24*n,2*n),2));
        geo.setIndex(new THREE.BufferAttribute(new Uint16Array(raw,8+32*n,count),1));
        MODELS.baked[name]=geo;
      } catch(_) {}
    }));
  },
  hand() {
    const g = new THREE.Group(), un = SDF.un, cap = SDF.cap, chain = (p, pts, rs, k = .006) => { let d = 9; for (let i = 0; i < pts.length - 1; i++) d = un(d, cap(p, pts[i], pts[i + 1], rs[i], rs[i + 1]), k); return d; };
    // Closed grip. Keep the phalanges tangent to the flashlight barrel.
    const F = [0,1,2,3].map(i => {
      const z = -.032 + i*.021, r = [.0105,.011,.0102,.009][i];
      return [[[.036,-.003,z+.005],[.026,-.025,z],[.003,-.034,z],
        [-.022,-.026,z-.001],[-.033,-.006+i*.002,z-.002]],
        [r*1.18,r*1.07,r,r*.89,r*.79]];
    });
    const T = [[.035,.007,.052],[.028,.024,.033],[.012,.034,.010],[.001,.035,-.016]];
    const f = p => {
      let d=cap(p,[.038,-.003,-.029],[.040,-.003,.044],.0137,.018);
      d=un(d,cap(p,[.032,.009,.028],[.043,-.016,.055],.016,.018),.009);
      d=un(d,cap(p,[.042,-.007,.044],[.063,-.028,.122],.019,.027),.012);
      d=un(d,cap(p,[.063,-.028,.122],[.105,-.067,.263],.027,.039),.008);
      for(const [q,r] of F) d=un(d,chain(p,q,r,.002),.0028);
      d=un(d,chain(p,T,[.015,.013,.0115,.0098],.003),.007);
      return Math.max(d, .0228-Math.hypot(p[0],p[1]));
    };
    const t=TEX.get('skin');
    const mesh=MODELS.baked.grip || SDF.mesh(f,[-.050,-.118,-.055],[.16,.060,.31],E3.q.low?.003:.00225,8);
    const attr=mesh.attributes.position, colors=[];
    for(let i=0;i<attr.count;i++) {
      const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i);
      const scratch=Math.min(...[0,.007,.013].map(offset=>Math.abs(y+.36*z-.018+offset+.001*Math.sin(z*345))));
      const cut=x>.032 && z>.017 && z<.068 ? Math.exp(-((scratch/.0016)**2)) : 0;
      const crease=Math.exp(-(((z-.097+.04*y)/.002)**2))*.19;
      colors.push(1-crease-.36*cut,.96-crease-.92*cut,.93-crease-.88*cut);
    }
    mesh.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.add(new THREE.Mesh(mesh,new THREE.MeshStandardMaterial({map:t.map,vertexColors:true,normalMap:t.normalMap,roughness:.68,normalScale:new THREE.Vector2(.35,.35)})));
    const nail=new THREE.Mesh(new THREE.SphereGeometry(1,24,12),new THREE.MeshStandardMaterial({color:0xc7907c,roughness:.42}));
    nail.scale.set(.0064,.0021,.0082); nail.position.set(.003,.0443,-.013); nail.rotation.set(.05,.39,-.16); g.add(nail);
    const ft=TEX.get('fabric');
    const cuff=new THREE.Group();
    cuff.position.set(.060,-.025,.111);
    cuff.quaternion.setFromUnitVectors(V3(0,1,0),V3(.28,-.30,1).normalize());
    const cloth=new THREE.MeshStandardMaterial({color:0x272e32,normalMap:ft.normalMap,roughness:.92});
    const profile=[[.032,0],[.037,0],[.038,.004],[.037,.029],[.047,.033],[.05,.046],[.046,.058],[.054,.080],[.06,.26]];
    cuff.add(new THREE.Mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),40),cloth));
    for(let j=0;j<6;j++){
      const seam=new THREE.Mesh(new THREE.TorusGeometry(.0376,.00085,5,36),cloth);
      seam.rotation.x=Math.PI/2; seam.position.y=.004+j*.0045; cuff.add(seam);
    }
    g.add(cuff);
    // Fener
    const b = new Builder(), L = (m, p) => { const G = new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 36); G.rotateX(-Math.PI / 2); g.add(new THREE.Mesh(G, m)); };
    const blk = new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: .42, metalness: .55, normalMap: TEX.get('metal').normalMap, normalScale: new THREE.Vector2(.3, .3) }), rim = new THREE.MeshStandardMaterial({ color: 0x55585c, roughness: .25, metalness: .9 });
    const body = [[0, -.085], [.021, -.085], [.0235, -.08]]; for (let i = 0; i < 16; i++) { const y = -.075 + i * .0075; body.push([.0238, y], [.0238, y + .004], [.0222, y + .005], [.0222, y + .007]); } body.push([.024, .048], [.027, .056], [.036, .074], [.0375, .078], [.0375, .108], [.0355, .112]); L(blk, body); L(rim, [[.0355, .112], [.038, .1125], [.038, .118], [.034, .1185], [.031, .11]]); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, m = new THREE.Mesh(new THREE.BoxGeometry(.004, .004, .024), blk); m.position.set(Math.cos(a) * .0375, Math.sin(a) * .0375, -.093); m.rotation.z = a; g.add(m); }
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.032, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, side: 2 })); lens.position.z = -.114; g.add(lens); const btn = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .006, 16), new THREE.MeshStandardMaterial({ color: 0x5a1410, roughness: .5 })); btn.position.set(0, .0245, -.045); g.add(btn);
    const gt = TEX.canvas(256, 256, c => { const q = c.createRadialGradient(128, 128, 2, 128, 128, 128); q.addColorStop(0, 'rgba(255,255,240,1)'); q.addColorStop(.12, 'rgba(240,250,225,.62)'); q.addColorStop(.35, 'rgba(190,220,190,.17)'); q.addColorStop(1, 'rgba(120,170,150,0)'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, color: new THREE.Color(1.5, 1.5, 1.4) })); glow.scale.set(.30, .30, 1); glow.position.set(0, 0, -.15); g.add(glow);
    g.traverse(o => { if (o.isMesh) { o.frustumCulled = false; } }); g.userData = { lens, glow, glowTex: gt }; return g;
  },
  camcorder(rt) { // açılır LCD'li el kamerası, soldan tutulur gibi sağ altta
    const g = new THREE.Group(), m = (c, r = .45, q = .3) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: q, normalMap: TEX.get('metal').normalMap, normalScale: new THREE.Vector2(.18, .18) }), grey = m(0x85868a), dk = m(0x1c1d20, .5), rnd = (w, h, d, r, mt) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); const G = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 3, curveSegments: 8 }); G.translate(0, 0, -d / 2); return new THREE.Mesh(G, mt); };
    const body = rnd(.062, .082, .15, .02, grey); body.position.set(.092, -.002, -.045); g.add(body); const back = rnd(.05, .068, .012, .014, dk); back.position.set(.092, -.002, .036); g.add(back);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(.027, .029, .06, 32), dk); lens.rotation.x = Math.PI / 2; lens.position.set(.092, .004, -.145); g.add(lens); const eye = rnd(.036, .03, .07, .008, dk); eye.position.set(.092, .053, .005); g.add(eye);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.0017, 6, 4), dk); d.position.set(.078 + j * .007, .022 - i * .007, .044); g.add(d); } const rec = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .006, 18), new THREE.MeshStandardMaterial({ color: 0xa01812, roughness: .35 })); rec.rotation.x = 1.57; rec.position.set(.105, -.022, .045); g.add(rec);
    const pan = new THREE.Group(); const fr = rnd(.128, .092, .010, .009, grey); pan.add(fr); const inn = rnd(.112, .072, .002, .003, dk); inn.position.set(0, .005, .0065); pan.add(inn);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.1, .064), null); scr.position.set(0, .006, .0098); pan.add(scr); const led = new THREE.Mesh(new THREE.CircleGeometry(.0026, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .1, .05) })); led.position.set(-.006, -.0385, .0076); pan.add(led); for (const x of [.022, .036]) { const c = new THREE.Mesh(new THREE.TorusGeometry(.0045, .0008, 8, 20), dk); c.position.set(x, -.0385, .0076); pan.add(c); }
    const br = TEX.canvas(256, 40, (c) => { c.fillStyle = '#25262a'; c.font = '600 26px Oswald,sans-serif'; c.fillText('KAYIT', 6, 30); }); const bl = new THREE.Mesh(new THREE.PlaneGeometry(.05, .0078), new THREE.MeshBasicMaterial({ map: br, transparent: true })); bl.position.set(-.034, -.0385, .0077); pan.add(bl);
    pan.position.set(-.012, 0, .03); pan.rotation.y = .10; g.add(pan); const hinge = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .075, 14), dk); hinge.position.set(.057, 0, .03); g.add(hinge);
    g.traverse(o => o.frustumCulled = false); g.userData = { scr, led, pan }; return g;
  },
  shadow() { return Patient.make(); },
  uT: { value: 0 },
  arda() { // televizyondaki Arda
    const un = SDF.un, cap = SDF.cap, leg = p => un(cap(p, [-.09, .9, 0], [-.10, .06, .03], .085, .05), cap(p, [.09, .9, 0], [.10, .06, -.08], .085, .05), .03), top = p => { let d = un(cap(p, [0, .92, 0], [0, 1.4, 0], .15, .17), cap(p, [-.17, 1.42, 0], [.17, 1.42, 0], .075), .08); d = un(d, cap(p, [-.21, 1.4, 0], [-.25, 1.1, .05], .06, .05), .04); d = un(d, cap(p, [-.25, 1.1, .05], [-.12, 1.15, .30], .05, .04), .03); d = un(d, cap(p, [.21, 1.4, 0], [.26, 1.12, .05], .06, .05), .04); return un(d, cap(p, [.26, 1.12, .05], [.14, 1.32, .27], .05, .04), .03); }, head = p => un(SDF.ell(p, [0, 1.66, .01], [.082, .115, .10]), cap(p, [0, 1.45, 0], [0, 1.58, 0], .05), .03), hair = p => Math.max(SDF.ell(p, [0, 1.70, -.012], [.094, .105, .108]), .075 - (p[1] - 1.6) - Math.max(0, -p[2]) * 1.1);
    const g = new THREE.Group(), a = (f, lo, hi, c) => g.add(new THREE.Mesh(SDF.mesh(f, lo, hi, .02), new THREE.MeshStandardMaterial({ color: c, roughness: .85 }))); a(leg, [-.25, -.03, -.2], [.25, 1.05, .2], 0x20242e); a(top, [-.4, .7, -.25], [.4, 1.6, .45], 0x2e3a34); a(head, [-.16, 1.36, -.16], [.16, 1.86, .18], 0x9a705a); a(hair, [-.16, 1.56, -.18], [.16, 1.88, .18], 0x120d0a); return g;
  }
};
