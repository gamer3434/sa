'use strict';
// Prosedürel PBR dokular: hiçbir görsel dosyası indirilmez, hepsi yüklemede hesaplanır.
const TEX = (() => {
  const S = 512, M = S - 1;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const hash = (i, j, k = 0) => { let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967295; };
  // Döşenebilir fbm haritası
  function fbm(seed, per0, oct, gain = .5) {
    const o = new Float32Array(S * S); let amp = 1, tot = 0, per = per0;
    for (let k = 0; k < oct; k++) {
      const c = S / per;
      for (let y = 0; y < S; y++) {
        const fy = y / c, j = fy | 0, ty = fy - j, sy = ty * ty * (3 - 2 * ty), j1 = (j + 1) % per;
        for (let x = 0; x < S; x++) {
          const fx = x / c, i = fx | 0, tx = fx - i, sx = tx * tx * (3 - 2 * tx), i1 = (i + 1) % per;
          o[y * S + x] += amp * lerp(lerp(hash(i, j, seed + k), hash(i1, j, seed + k), sx), lerp(hash(i, j1, seed + k), hash(i1, j1, seed + k), sx), sy);
        }
      }
      tot += amp; amp *= gain; per *= 2;
    }
    let lo = 9, hi = -9; for (const v of o) { if (v < lo) lo = v; if (v > hi) hi = v; }
    for (let i = 0; i < o.length; i++) o[i] = (o[i] - lo) / (hi - lo);
    return o;
  }
  let A, B, C;
  const smp = (m, u, v) => { // u,v: 0..1 tekrar eden
    const x = u * S, y = v * S, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
    const i0 = i & M, i1 = (i + 1) & M, j0 = (j & M) * S, j1 = ((j + 1) & M) * S;
    return (m[j0 + i0] * (1 - a) + m[j0 + i1] * a) * (1 - b) + (m[j1 + i0] * (1 - a) + m[j1 + i1] * a) * b;
  };
  const low = (u, v) => smp(A, u, v), mid = (u, v) => smp(B, u, v), fine = (u, v) => smp(C, u, v);
  const crack = (u, v, w) => 1 - smooth(0, w, Math.abs(low(u, v) - .5) + Math.abs(mid(u * 2, v * 2) - .5) * .06);

  // fn(u,v,o) -> o.r,g,b (sRGB 0..1), o.h yükseklik (metre benzeri), o.q pürüzlülük
  function make(w, h, bump, fn) {
    const col = new Uint8Array(w * h * 4), nor = new Uint8Array(w * h * 4), rou = new Uint8Array(w * h * 4), H = new Float32Array(w * h), o = {};
    for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p++) {
      fn((x + .5) / w, (y + .5) / h, o);
      const g = (fine(x / S, y / S) - .5) * .05;
      col[p * 4] = clamp(o.r + g) * 255; col[p * 4 + 1] = clamp(o.g + g) * 255; col[p * 4 + 2] = clamp(o.b + g) * 255; col[p * 4 + 3] = 255;
      H[p] = o.h; const q = clamp(o.q, .04, 1) * 255; rou[p * 4] = rou[p * 4 + 1] = rou[p * 4 + 2] = q; rou[p * 4 + 3] = 255;
    }
    for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p++) {
      const dx = (H[y * w + (x + 1) % w] - H[y * w + (x + w - 1) % w]) * bump, dy = (H[((y + 1) % h) * w + x] - H[((y + h - 1) % h) * w + x]) * bump;
      const l = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      nor[p * 4] = (-dx * l * .5 + .5) * 255; nor[p * 4 + 1] = (-dy * l * .5 + .5) * 255; nor[p * 4 + 2] = (l * .5 + .5) * 255; nor[p * 4 + 3] = 255;
    }
    const t = (d, srgb) => { const T = new THREE.DataTexture(d, w, h); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = API.aniso; if (srgb) T.colorSpace = THREE.SRGBColorSpace; T.needsUpdate = true; return T; };
    return { map: t(col, 1), normalMap: t(nor), roughnessMap: t(rou) };
  }
  const mixc = (o, r, g, b, t) => { o.r = lerp(o.r, r, t); o.g = lerp(o.g, g, t); o.b = lerp(o.b, b, t); };
  // Karo ızgarası: kenar mesafesi ve kimlik
  function tile(x, y, s, grout) {
    const i = Math.floor(x / s), j = Math.floor(y / s), fx = x / s - i, fy = y / s - j;
    const d = Math.min(fx, 1 - fx, fy, 1 - fy) * s;
    return { i, j, fx, fy, e: smooth(grout * .6, grout * 1.8, d) };
  }

  const defs = {
    // 6m x 3m hastane duvarı: alt yeşil, üst krem fayans
    tiles: [2, 1, (u, v, o) => {
      const x = u * 6, y = v * 3, green = y < 1.35, t = tile(x, y, .15, .0035);
      const n = low(u * 2, v), n2 = mid(u * 3, v * 1.5), r1 = hash(t.i % 40, t.j), r2 = hash(t.i % 40, t.j, 7), r3 = hash(t.i % 40, t.j, 13);
      const trim = Math.abs(y - 1.35) < .001;
      if (green) { o.r = .20; o.g = .315; o.b = .25; } else { o.r = .66; o.g = .64; o.b = .52; }
      const sh = .82 + r1 * .26; o.r *= sh; o.g *= sh; o.b *= sh * (.95 + r2 * .08);
      o.h = t.e * .6 + ((t.fx - .5) * (r1 - .5) + (t.fy - .5) * (r2 - .5)) * .8 + (n2 - .5) * .12;
      o.q = .16 + r3 * .16 + n2 * .1;
      mixc(o, .13, .125, .1, (1 - t.e) * .85); o.q = lerp(.95, o.q, t.e);
      // çatlaklar
      const c = crack(u * 2 + r1 * .1, v + r2 * .1, .012) * (r3 > .55 ? 1 : 0); mixc(o, .08, .08, .06, c * .8); o.h -= c * .3;
      // düşmüş karolar -> sıva
      const gone = smooth(.70, .735, low(u + .37, v * .5 + .1) * .75 + r2 * .25);
      if (gone > 0 && n + r1 * .4 > .45) { const p = mid(u * 6, v * 3); mixc(o, .36 + p * .16, .33 + p * .14, .27 + p * .1, gone); o.h = lerp(o.h, -.9 + p * .7, gone); o.q = lerp(o.q, .97, gone); }
      // akıntı izleri ve kir
      const drip = smooth(.56, .85, mid(u * 7, v * .35)) * smooth(.35, .8, low(u * 2 + .3, v * .25)); mixc(o, .10, .085, .05, drip * .72); o.q = lerp(o.q, .6, drip * .7);
      const film = smooth(.35, .9, n * .6 + n2 * .4); mixc(o, .16, .15, .10, film * .5); o.q += film * .3;
      const bot = Math.pow(1 - smooth(0, .75, y + (n2 - .5) * .5), 1.5), top = smooth(2.2, 3, y + (n - .5) * 1.2);
      mixc(o, .05, .05, .035, bot * .8); o.q += bot * .3; mixc(o, .07, .075, .06, top * .7); o.q += top * .25;
    }, 7],
    // Çapraz döşenmiş yıpranmış karo zemin 4m x 4m
    floor: [1, 1, (u, v, o) => {
      const x = u * 4, y = v * 4, s = .3535534, a = (x + y) * .7071068, b = (x - y) * .7071068, t = tile(a, b, s, .005);
      // 4m periyodu için kimlik normalize
      const per = 8, i0 = ((t.i % 16) + 16) % 16, j0 = ((t.j % 16) + 16) % 16, id = ((i0 + j0) % 16) * 16 + ((i0 - j0 + 32) % 16);
      const r1 = hash(id, 1), r2 = hash(id, 2), r3 = hash(id, 3), n = low(u, v), n2 = mid(u * 2, v * 2), n3 = fine(u * 2, v * 2);
      const alt = (i0 + j0) & 1; const base = alt ? .56 : .44;
      const k = base * (.8 + r1 * .4); o.r = k * 1.06; o.g = k * .97; o.b = k * .76;
      o.h = t.e * .5 + ((t.fx - .5) * (r2 - .5) + (t.fy - .5) * (r3 - .5)) * .9 + n3 * .1; o.q = lerp(.12+n3*.05,.46+r3*.2,smooth(.34,.56,n*.74+n2*.26));
      mixc(o, .10, .09, .07, (1 - t.e) * .9); o.q = lerp(.9, o.q, t.e);
      const c = crack(u * 1 + r1 * .2, v + r2 * .2, .010) * (r2 > .4 ? 1 : 0); mixc(o, .06, .05, .04, c * .85); o.h -= c * .4;
      const br = smooth(.72, .75, n2 * .6 + r1 * .4) * smooth(.4, .6, n); mixc(o, .22, .19, .15, br * .85); o.h -= br * .55; o.q = lerp(o.q, .95, br);
      const dirt = smooth(.38, .82, n * .65 + n2 * .35); mixc(o, .13, .11, .075, dirt * .78); o.q = lerp(o.q, .78, dirt * .8);
      const wet = smooth(.62, .74, low(u + .5, v + .23)); o.q = lerp(o.q, .1, wet * .8); mixc(o, o.r * .5, o.g * .5, o.b * .45, wet * .7); o.h *= 1 - wet * .7;
      const grit = smooth(.8, .95, n3); mixc(o, .3, .26, .2, grit * .35); o.h += grit * .25;
    }, 6],
    plaster: [1, 1, (u, v, o) => {
      const n = low(u, v), n2 = mid(u * 2, v * 2), n3 = fine(u * 3, v * 3); const k = .42 + n2 * .1; o.r = k; o.g = k * .98; o.b = k * .88; o.h = n2 * .35 + n3 * .12; o.q = .93;
      const st = smooth(.5, .8, n), ring = smooth(.05, 0, Math.abs(n - .56)); mixc(o, .17, .14, .085, st * .65); mixc(o, .13, .10, .05, ring * .4);
      const p = smooth(.60, .615, low(u + .4, v + .7) * .8 + n2 * .2); mixc(o, .25, .23, .19, p); o.h -= p * .8;
      const c = crack(u, v, .006); mixc(o, .07, .06, .05, c * .8); o.h -= c * .5;
    }, 5],
    // Okul duvarı: alt yağlıboya mavi-gri, üst dökülen badana
    school: [2, 1, (u, v, o) => {
      const y = v * 3, n = low(u * 2, v), n2 = mid(u * 4, v * 2), n3 = fine(u * 6, v * 3), blue = y < 1.4 + (n2 - .5) * .008;
      if (blue) { o.r = .235; o.g = .29; o.b = .295; o.q = .32 + n2 * .2; } else { o.r = .60; o.g = .575; o.b = .47; o.q = .88; }
      const k = .85 + n2 * .28; o.r *= k; o.g *= k; o.b *= k; o.h = n2 * .3 + n3 * .1;
      const f = n * .72 + n2 * .28, p = smooth(.60, .608, f), ed = smooth(.575, .60, f) * (1 - p);
      mixc(o, .75, .72, .62, ed * .28); o.h += ed * .34; mixc(o, .34 + n3 * .1, .30 + n3 * .08, .23, p); o.h -= p * .6; o.q = lerp(o.q, .96, p);
      const deep = smooth(.74, .75, f); if (deep > 0) { const bx = u * 6 / .24, by = y / .08, row = Math.floor(by), fx = (bx + (row & 1) * .5) % 1, fy = by % 1, e = Math.min(smooth(0, .06, Math.min(fx, 1 - fx)), smooth(0, .15, Math.min(fy, 1 - fy))); mixc(o, .33 * e + .12, .17 * e + .11, .12 * e + .09, deep); o.h = lerp(o.h, -1.4 + e * .7, deep); }
      const ln = smooth(.02, .012, Math.abs(y - 1.4)); mixc(o, .12, .14, .14, ln * .8 * (1 - p));
      const drip = smooth(.55, .85, mid(u * 6, v * .3)) * smooth(.35, .75, low(u * 2, v * .3 + .4)); mixc(o, .12, .10, .06, drip * .65);
      const bot = Math.pow(1 - smooth(0, .7, y + (n2 - .5) * .4), 1.5), top = smooth(2.1, 3, y + (n - .5) * 1.4); mixc(o, .05, .045, .035, bot * .8); mixc(o, .08, .08, .06, top * .65); o.q += bot * .3;
      const scr = smooth(.965, .985, mid(u * 1.0 + v * 6, v * 1 + u * 2)); mixc(o, .5, .5, .45, scr * .3);
    }, 6],
    // Dökme mozaik zemin
    terrazzo: [1, 1, (u, v, o) => {
      const x = u * 4, y = v * 4, t = tile(x, y, 1, .006), n = low(u, v), n2 = mid(u * 2, v * 2), chip = fine(u * 3, v * 3), chip2 = fine(u * 4 + .3, v * 4 + .6);
      o.r = .37; o.g = .355; o.b = .31; mixc(o, .60, .57, .49, smooth(.62, .7, chip)); mixc(o, .17, .16, .15, smooth(.66, .74, chip2)); mixc(o, .33, .17, .12, smooth(.74, .8, fine(u * 5, v * 5)));
      o.h = t.e * .4 + n2 * .1; o.q = lerp(.15,.52,smooth(.37,.61,n*.8+n2*.2)); mixc(o, .22, .19, .10, (1 - t.e) * .8);
      const c = crack(u, v, .008); mixc(o, .06, .05, .04, c * .85); o.h -= c * .5;
      const d = smooth(.35, .8, n * .6 + n2 * .4); mixc(o, .12, .105, .08, d * .75); o.q = lerp(o.q, .82, d * .8);
      const w = smooth(.66, .75, low(u + .3, v + .6)); o.q = lerp(o.q, .08, w * .8); mixc(o, o.r * .5, o.g * .5, o.b * .5, w * .7);
    }, 6],
    // Ev: çizgili-çiçekli eski duvar kâğıdı + ahşap lambri
    wallpaper: [2, 1, (u, v, o) => {
      const x = u * 6, y = v * 3, n = low(u * 2, v), n2 = mid(u * 4, v * 2), n3 = fine(u * 6, v * 3);
      if (y < .95) {
        const bw = .12, i = Math.floor(x / bw), fx = x / bw - i, e = smooth(.0, .07, Math.min(fx, 1 - fx)), g = mid(u * 14 + hash(i, 3), v * .7 + hash(i, 4)), rail = y > .86 || y < .13;
        const k = (.7 + g * .5) * (rail ? 1.1 : .85 + hash(i, 5) * .25); o.r = .245 * k; o.g = .150 * k; o.b = .092 * k; o.h = rail ? 1 : e * .6 + g * .2; if (!rail) mixc(o, .03, .02, .015, (1 - e) * .8); o.q = .45 + g * .25;
        const l = smooth(.012, .004, Math.min(Math.abs(y - .86), Math.abs(y - .13))); mixc(o, .03, .02, .01, l * .8);
      } else {
        o.r = .40; o.g = .33; o.b = .22; const st = Math.floor(x / .15) & 1; if (st) { o.r *= .84; o.g *= .82; o.b *= .8; }
        const cx = ((x / .3) % 1) - .5, row = Math.floor((x / .3)) & 1, cy = (((y + row * .15) / .3) % 1) - .5, a = Math.atan2(cy, cx), r = Math.hypot(cx, cy);
        const fl = smooth(.02, -.02, r - (.17 + .06 * Math.cos(a * 5))); mixc(o, .33, .13, .10, fl * .7); mixc(o, .5, .4, .2, smooth(.06, .03, r) * .8);
        const lf = smooth(.03, 0, Math.abs(Math.abs(cx) - .3 - cy * .3) + Math.max(0, Math.abs(cy) - .18)); mixc(o, .18, .22, .12, lf * .7);
        const seam = smooth(.006, .001, Math.abs((x % .75) - .375)); o.h = n2 * .15 + n3 * .06; mixc(o, .16, .12, .07, seam * .7); o.q = .82;
        const f = n * .75 + n2 * .25 + smooth(.03, 0, Math.abs((x % .75) - .375)) * .06, p = smooth(.615, .622, f), ed = smooth(.585, .615, f) * (1 - p); mixc(o, .62, .55, .4, ed * .22); o.h += ed * .42; mixc(o, .36 + n3 * .08, .32 + n3 * .07, .25, p); o.h -= p * .5;
        const damp = smooth(.45, .8, low(u + .2, v * .5 + .5)) * smooth(1, 3, y); mixc(o, .10, .085, .05, damp * .75);
      }
      const drip = smooth(.6, .85, mid(u * 7, v * .3)); mixc(o, .09, .07, .04, drip * .5);
      const top = smooth(2.2, 3, y + (n - .5)); mixc(o, .05, .045, .035, top * .7); const bot = 1 - smooth(0, .35, y); mixc(o, .03, .025, .02, bot * .7);
    }, 5],
    planks: [1, 1, (u, v, o) => {
      const x = u * 3, y = v * 3, w = .125, i = Math.floor(x / w), fx = x / w - i, off = hash(i, 9), L = 1.5, yy = y / L + off, j = Math.floor(yy) % 2, fy = yy % 1, id = hash(i, j, 21);
      const e = Math.min(smooth(.0, .035, Math.min(fx, 1 - fx)), smooth(0, .003, Math.min(fy, 1 - fy))), g = mid(u * 9 + id * .7, v * 1 + id), g2 = fine(u * 6 + id, v * 1), n = low(u, v), n2 = mid(u * 2, v * 2);
      const k = (.62 + id * .5) * (.65 + g * .7); o.r = .30 * k; o.g = .195 * k; o.b = .12 * k; mixc(o, .05, .03, .02, smooth(.6, .9, g2) * .5); mixc(o, .015, .01, .008, (1 - e) * .95);
      o.h = e * .8 + g * .25 + (fx - .5) * (id - .5) * .6; o.q = .42 + g * .3; const d = smooth(.35, .8, n * .6 + n2 * .4); mixc(o, .17, .15, .12, d * .55); o.q = lerp(o.q, .9, d * .8);
    }, 5],
    wood: [1, 1, (u, v, o) => { const g = mid(u * 6, v), g2 = fine(u * 8, v), n = low(u, v), k = .65 + g * .65; o.r = .29 * k; o.g = .185 * k; o.b = .115 * k; mixc(o, .04, .025, .015, smooth(.62, .9, g2) * .5); o.h = g * .3 + g2 * .1; o.q = .48 + g * .25; const w = smooth(.6, .75, n); mixc(o, .3, .25, .18, w * .35); o.q += w * .25; }, 3],
    // Boyalı, paslanan metal / kapı boyası
    paint: [1, 1, (u, v, o) => { const n = low(u, v), n2 = mid(u * 2, v * 2), n3 = fine(u * 2, v * 2), f = n * .6 + n2 * .4, k = .88 + n2 * .2; o.r = .56 * k; o.g = .56 * k; o.b = .47 * k; o.h = n2 * .12; o.q = .38 + n2 * .2; const p = smooth(.61, .625, f), ed = smooth(.58, .61, f) * (1 - p); mixc(o, .28, .15, .07, ed * .6); mixc(o, .20 + n3 * .14, .10 + n3 * .06, .05, p); o.h -= p * .5; o.q = lerp(o.q, .9, p); const d = smooth(.5, .9, mid(u * 5, v * .5)); mixc(o, .16, .12, .07, d * .5); }, 4],
    metal: [1, 1, (u, v, o) => { const n = low(u, v), n2 = mid(u * 2, v * 2), n3 = fine(u * 2, v * 2); const k = .30 + n2 * .1; o.r = k; o.g = k * 1.02; o.b = k * 1.02; o.h = n2 * .1; o.q = .34 + n2 * .25; const p = smooth(.5, .62, n * .5 + n2 * .5); mixc(o, .22 + n3 * .14, .11 + n3 * .06, .05, p * .85); o.q = lerp(o.q, .92, p); o.h += p * n3 * .4; }, 4],
    fabric: [1, 1, (u, v, o) => { const w = Math.sin(u * 603.1858) * Math.sin(v * 603.1858) * .5 + .5, n = low(u, v), n2 = mid(u * 2, v * 2), k = .8 + w * .2; o.r = .50 * k; o.g = .48 * k; o.b = .40 * k; o.h = w * .06 + n2 * .9 + n * 1.4; o.q = .97; const s = smooth(.5, .75, n * .6 + n2 * .4); mixc(o, .20, .14, .08, s * .5); }, 5],
    skin: [1, 1, (u, v, o) => { const n = mid(u, v), f = fine(u * 3, v * 3), l = smooth(.1, 0, Math.abs(mid(u * 2, v * 2) - .5)); o.r = .60 + n * .09; o.g = .455 + n * .07; o.b = .365 + n * .05; mixc(o, .52, .32, .26, smooth(.55, .9, low(u, v)) * .35); o.h = f * .35 - l * .2; o.q = .46 + f * .16; mixc(o, .3, .2, .13, smooth(.6, .9, low(u + .4, v)) * .3); }, 2.2],
  };
  // Arda'nın evi: aynı kâğıt, ama bakımlı. Dökülme ve rutubet yok.
  defs.homewall = [2, 1, (u, v, o) => {
    const x = u * 6, y = v * 3, n = low(u * 2, v), n2 = mid(u * 4, v * 2), n3 = fine(u * 6, v * 3);
    if (y < .95) { defs.wallpaper[2](u, v, o); mixc(o, .30, .19, .115, .18); return; }
    const k = .94 + n2 * .09; o.r = .43 * k; o.g = .385 * k; o.b = .275 * k; if (Math.floor(x / .15) & 1) { o.r *= .90; o.g *= .89; o.b *= .88; }
    const cx = ((x / .3) % 1) - .5, row = Math.floor(x / .3) & 1, cy = (((y + row * .15) / .3) % 1) - .5, a = Math.atan2(cy, cx), r = Math.hypot(cx, cy);
    mixc(o, .36, .20, .15, smooth(.015, -.015, r - (.13 + .045 * Math.cos(a * 5))) * .6); mixc(o, .5, .42, .25, smooth(.05, .03, r) * .7);
    mixc(o, .24, .27, .17, smooth(.025, 0, Math.abs(Math.abs(cx) - .27 - cy * .3) + Math.max(0, Math.abs(cy) - .16)) * .55);
    o.h = n2 * .05 + n3 * .05; o.q = .86; mixc(o, .20, .16, .10, smooth(.004, .001, Math.abs((x % .75) - .375)) * .35); mixc(o, .24, .20, .13, smooth(.55, .9, n) * .22 + smooth(2.5, 3, y) * .25);
  }, 4];
  // Sık dokulu temiz kumaş: kazak, nevresim, otobüs koltuğu
  defs.linen = [1, 1, (u, v, o) => { const P = 6.2831853, a = Math.sin(u * P * 96), b = Math.sin(v * P * 96), w = ((Math.floor(u * 96) + Math.floor(v * 96)) & 1 ? Math.abs(a) : Math.abs(b)), n = low(u, v), n2 = mid(u * 2, v * 2), k = .80 + w * .07 + n2 * .12 + n * .06; o.r = o.g = o.b = k; o.h = w * .035 + n2 * .5 + n * .9; o.q = .95; }, 3];
  // Islak kaldırım taşı
  defs.pavement = [1, 1, (u, v, o) => { const x = u * 4, y = v * 4, r = Math.floor(y / .25), t = tile(x + (r & 1) * .25, y, .25, .004), i = hash((t.i % 16 + 16) % 16, (r % 16 + 16) % 16, 5), n = low(u, v), n2 = mid(u * 2, v * 2), n3 = fine(u * 3, v * 3), k = .27 + i * .09 + n3 * .07; o.r = k; o.g = k * .985; o.b = k * .95; o.h = t.e * .55 + n3 * .22 + (i - .5) * .2; o.q = .52 + n3 * .2; mixc(o, .07, .068, .06, (1 - t.e) * .8); const w = smooth(.46, .64, n * .7 + n2 * .3); mixc(o, o.r * .52, o.g * .53, o.b * .55, w * .8); o.q = lerp(o.q, .22, w * .75); o.h *= 1 - w * .45; }, 5];
  const cache = {};
  const API = {
    aniso: 8, res: 1024, clamp, lerp, smooth, hash,
    init() { if (!A) { A = fbm(1, 4, 6, .5); B = fbm(40, 8, 6, .55); C = fbm(90, 32, 4, .7); } },
    get(name) { if (!cache[name]) { const d = defs[name]; cache[name] = make(API.res * d[0], API.res * d[1], d[3] * API.res / 1024 * 1.2, d[2]); } return cache[name]; },
    has: n => !!cache[n],
    canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = API.aniso; return t; },
    // yumuşak kenarlı leke dokusu
    splat(seed, r, g, b, sharp = .1, thr = .5) {
      const N = 256, d = new Uint8Array(N * N * 4);
      for (let y = 0, p = 0; y < N; y++) for (let x = 0; x < N; x++, p += 4) {
        const u = x / N - .5, v = y / N - .5, R = Math.hypot(u, v) * 2, m = low(x / N * .5 + seed * .13, y / N * .5 + seed * .37) * .6 + mid(x / N * .7 + seed * .2, y / N * .7) * .4;
        const a = smooth(thr, thr + sharp, m * (1.35 - R * 1.15) + .05) * smooth(1, .8, R), k = .7 + mid(x / N * 2, y / N * 2) * .6;
        d[p] = r * k; d[p + 1] = g * k; d[p + 2] = b * k; d[p + 3] = a * 235;
      }
      const t = new THREE.DataTexture(d, N, N); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
    }
  };
  return API;
})();
