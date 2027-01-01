'use strict';
// Giriş: Arda evde uyanır, kedisini sever, gece otobüsüyle hastaneye gider.
const PRO = (() => {
  const T = THREE, S = { home: 0, street: 40, bus: 80 }, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const std = (c, r = .8, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o });

  // ---- Kedi: SDF gövde + kabuk kabuk tüy ----
  function furry(geo, h, layers, colorAt) {
    const g = new T.Group(), P = geo.attributes.position, c = [], k = new T.Color();
    for (let i = 0; i < P.count; i++) { colorAt(k, P.getX(i), P.getY(i), P.getZ(i)); c.push(k.r, k.g, k.b); }
    geo.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    for (let i = 0; i < layers; i++) {
      const f = i / (layers - 1), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 });
      m.onBeforeCompile = s => {
        s.uniforms.uL = { value: f };
        s.vertexShader = 'varying vec3 vO;uniform float uL;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position+normal*uL*${h.toFixed(4)}+vec3(0.,-uL*uL*${(h * .5).toFixed(4)},uL*uL*${(h * -.35).toFixed(4)});vO=position;`);
        s.fragmentShader = 'varying vec3 vO;uniform float uL;float fh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
          float q=fh(floor(vO*820.)+7.);if(uL>0.&&q<uL*.92+.06)discard;diffuseColor.rgb*=mix(.42,1.12,uL)*(.82+.36*q);`);
      };
      m.customProgramCacheKey = () => 'tuy' + h;
      const o = new T.Mesh(geo, m); o.castShadow = i === 0; o.receiveShadow = i === 0; g.add(o);
    }
    return g;
  }
  function makeCat(low) {
    const un = SDF.un, cap = SDF.cap, ell = SDF.ell, root = new T.Group(), step = low ? .011 : .0078, N = low ? 7 : 15;
    const tabby = (k, x, y, z) => { const s = Math.sin(z * 62 + Math.sin(x * 30) * 1.3 + y * 9), belly = Math.max(0, 1 - (y - .01) / .07) * (Math.abs(x) < .075 ? 1 : .3); k.setRGB(.50, .255, .105); if (s > .35) k.multiplyScalar(.5); k.lerp(new T.Color(.78, .68, .54), Math.min(.9, belly)); };
    // Uzanan gövde, öne uzatılmış patiler
    const body = p => { let d = ell(p, [0, .085, -.05], [.088, .084, .165]); d = un(d, ell(p, [0, .098, .075], [.074, .078, .085]), .05); for (const s of [-1, 1]) { d = un(d, ell(p, [s * .068, .062, -.115], [.05, .06, .082]), .03); d = un(d, cap(p, [s * .042, .05, .09], [s * .046, .020, .215], .027, .020), .025); d = un(d, cap(p, [s * .082, .022, -.09], [s * .086, .017, .0], .022, .018), .02); } return un(d, cap(p, [0, .12, .1], [0, .165, .15], .055, .046), .03); };
    root.add(furry(SDF.mesh(body, [-.17, -.01, -.27], [.17, .24, .26], step, 6), .017, N, tabby));
    const head = new T.Group(); head.position.set(0, .182, .165); root.add(head);
    const hd = p => { let d = ell(p, [0, .012, .008], [.058, .051, .055]); d = un(d, ell(p, [0, -.010, .050], [.027, .019, .024]), .022); for (const s of [-1, 1]) { d = un(d, ell(p, [s * .034, -.006, .022], [.027, .027, .027]), .02); const e = Math.max(cap(p, [s * .034, .045, -.002], [s * .047, .094, -.006], .023, .0035), (p[2] - .006)); d = un(d, e, .010); } return d; };
    head.add(furry(SDF.mesh(hd, [-.085, -.06, -.07], [.085, .11, .09], step * .62, 6), .0085, N, (k, x, y, z) => { k.setRGB(.50, .255, .105); if (y > .02 && Math.sin(x * 190) > .25 && z > -.02) k.multiplyScalar(.5); const w = Math.max(0, 1 - Math.hypot(x / .036, (y + .018) / .026)); k.lerp(new T.Color(.82, .74, .62), z > .025 ? Math.min(1, w * 2.2) : 0); }));
    const eyes = [], eyeM = std(0x9db23a, .08, { emissive: 0x2c3a08 }), blk = std(0x050505, .1), pink = std(0xa85a54, .5);
    for (const s of [-1, 1]) {
      const e = new T.Group(); e.position.set(s * .0245, .0165, .0565); e.rotation.y = s * .36; head.add(e); const b = new T.Mesh(new T.SphereGeometry(.0112, 24, 16), eyeM), p = new T.Mesh(new T.SphereGeometry(.0112, 16, 12), blk), g = new T.Mesh(new T.SphereGeometry(.0017, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff })); p.scale.set(.42, .86, .4); p.position.z = .0072; g.position.set(.0035, .0045, .0113); e.add(b, p, g); eyes.push(e);
      for (let i = 0; i < 4; i++) { const w = new T.Mesh(new T.CylinderGeometry(.00022, .0005, .062, 4), std(0xd8d4c8, .5)); w.position.set(s * .045, -.012 - i * .0035, .060); w.rotation.set(.1, 0, s * (1.45 + i * .12)); head.add(w); }
      const ear = new T.Mesh(new T.ConeGeometry(.012, .034, 3), pink); ear.position.set(s * .041, .070, .0065); ear.rotation.z = -s * .25; ear.scale.z = .25; head.add(ear);
    }
    const nose = new T.Mesh(new T.SphereGeometry(.0058, 14, 10), pink); nose.scale.set(1.2, .8, .7); nose.position.set(0, -.0005, .0785); head.add(nose);
    const tail = new T.Group(), segs = []; tail.position.set(.03, .05, -.2); root.add(tail); let at = tail;
    const tg = SDF.mesh(p => cap(p, [0, 0, 0], [0, 0, -.055], .019, .018), [-.03, -.03, -.085], [.03, .03, .03], step * .8, 6), proto = furry(tg, .014, N, (k, x, y, z) => { k.setRGB(.48, .24, .10); if (z < -.03) k.multiplyScalar(.52); });
    for (let i = 0; i < 7; i++) { const s = new T.Group(); s.position.z = i ? -.05 : 0; s.add(proto.clone()); s.scale.setScalar(i ? .965 : 1); at.add(s); segs.push(s); at = s; }
    let blink = 2, bl = 0;
    root.userData.tick = (t, dt, pet = 0, look = 0) => {
      const br = Math.sin(t * (pet ? 3.1 : 2)); root.scale.set(1 + br * .007, 1 + br * .012, 1);
      head.rotation.x = -.06 + .24 * pet + Math.sin(t * 2.4) * .05 * pet + Math.sin(t * .5) * .03; head.rotation.y = look * (1 - pet * .6) + Math.sin(t * .37) * .12 * (1 - pet); head.rotation.z = Math.sin(t * 1.9) * .22 * pet + Math.sin(t * .3) * .05; head.position.y = .182 + .014 * pet;
      if ((blink -= dt) < 0) { blink = 2 + Math.random() * 4; bl = 1; } bl = Math.max(0, bl - dt * 6); const close = Math.max(pet * .86, Math.sin(Math.PI * bl)); for (const e of eyes) e.scale.y = 1 - .93 * close;
      segs.forEach((s, i) => { s.rotation.y = .33 + Math.sin(t * 1.1 - i * .55) * (.10 + i * .02); s.rotation.x = Math.sin(t * .8 - i * .4) * .05 + (i > 4 ? .12 : 0); });
    };
    root.userData.tick(0, 0); return root;
  }
  // ---- Açık el: kediyi okşamak için ----
  function makeHand() {
    const un = SDF.un, cap = SDF.cap, g = new T.Group(), F = [[-.030, .078, .0088], [-.010, .090, .0094], [.011, .086, .0092], [.031, .068, .0080]];
    const f = p => { let d = SDF.ell(p, [0, .002, .012], [.043, .0155, .050]); d = un(d, cap(p, [-.027, .004, -.022], [.028, .003, -.020], .0125), .014); for (const [x, l, r] of F) { d = un(d, cap(p, [x, .004, -.022], [x * 1.12, -.001, -.030 - l * .5], r * 1.1, r), .006); d = un(d, cap(p, [x * 1.12, -.001, -.030 - l * .5], [x * 1.16, -.019, -.028 - l], r, r * .82), .004); } d = un(d, cap(p, [-.036, -.002, .030], [-.062, -.010, -.006], .0135, .0110), .012); d = un(d, cap(p, [-.062, -.010, -.006], [-.068, -.018, -.036], .0108, .0088), .005); return un(d, cap(p, [0, 0, .05], [.004, .010, .20], .026, .035), .025); };
    const t = TEX.get('skin'), m = new T.Mesh(SDF.mesh(f, [-.095, -.05, -.14], [.065, .055, .20], .0034, 8), new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: .66, normalScale: new T.Vector2(.3, .3) })); m.castShadow = true; g.add(m);
    const c = new T.Mesh(new T.CylinderGeometry(.078, .046, .86, 28, 30, true), std(0x3b4652, .95, { normalMap: TEX.get('fabric').normalMap, side: 2 })); c.rotation.x = Math.PI / 2 - .055; c.position.set(.004, .030, .545); const q = c.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), k = 1 + .05 * Math.sin(y * 95 + q.getX(i) * 40); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); } c.geometry.computeVertexNormals(); g.add(c);
    const nail = std(0xc99683, .4); for (const [x, l] of F) { const n = new T.Mesh(new T.SphereGeometry(1, 14, 8), nail); n.scale.set(.0050, .0017, .0064); n.position.set(x * 1.155, -.0098, -.024 - l); n.rotation.x = .48; g.add(n); }
    g.visible = false; return g;
  }
  // Kumaş yüzeyi: yorgan, battaniye
  function drape(b, mat, x, y, z, w, d, f, rep = 1.4) { const g = new T.PlaneGeometry(w, d, 56, 64); g.rotateX(-Math.PI / 2); const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { P.setY(i, f(P.getX(i), P.getZ(i))); U.setXY(i, U.getX(i) * w / rep, U.getY(i) * d / rep); } g.computeVertexNormals(); b.add(mat, g, new T.Matrix4().makeTranslation(x, y, z)); }
  const facade = n => artTex('cephe' + n, 1024, 1024, (g, W, H) => { const c = ['#39342e', '#2e3436', '#3a2f2c'][n % 3]; g.fillStyle = c; g.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() > .5 ? '0,0,0' : '150,140,120'},${Math.random() * .09})`; g.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 5, 2 + Math.random() * 12); } for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = 70 + i * 240, y = 60 + j * 250; g.fillStyle = '#1b1a18'; g.fillRect(x - 10, y - 10, 170, 190); g.fillStyle = '#07090b'; g.fillRect(x, y, 150, 170); g.fillStyle = 'rgba(120,150,165,.10)'; g.beginPath(); g.moveTo(x, y + 170); g.lineTo(x + 60, y); g.lineTo(x + 105, y); g.lineTo(x + 40, y + 170); g.fill(); g.fillStyle = '#4a453c'; g.fillRect(x + 71, y, 8, 170); g.fillRect(x - 16, y + 178, 182, 12); } });
  const lit = n => artTex('cepheI' + n, 1024, 1024, (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); const on = [[5], [2, 11], [13]][n % 3]; for (const k of on) { const x = 70 + k % 4 * 240, y = 60 + (k >> 2) * 250, q = g.createLinearGradient(0, y, 0, y + 170); q.addColorStop(0, '#e0a655'); q.addColorStop(1, '#8a5522'); g.fillStyle = q; g.fillRect(x, y, 150, 170); g.fillStyle = '#000'; g.fillRect(x + 71, y, 8, 170); } });
  const faceM = [0, 1, 2].map(() => null), face = n => faceM[n % 3] ||= new T.MeshStandardMaterial({ map: facade(n), roughness: .95, emissive: 0xffffff, emissiveMap: lit(n), emissiveIntensity: .55 });
  let wet; const asphalt = () => { if (wet) return wet; const t = TEX.get('plaster'); wet = new T.MeshStandardMaterial({ color: 0x1b1d20, map: t.map, normalMap: t.normalMap, normalScale: new T.Vector2(.6, .6), roughness: .34, metalness: .1 }); wet.userData.s = [2.2, 2.2]; return wet; };
  const quadFloor = (b, mat, x0, z0, x1, z1, y = 0, s = 2.2) => b.quad(mat, [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], [[x0 / s, -z1 / s], [x1 / s, -z1 / s], [x1 / s, -z0 / s], [x0 / s, -z0 / s]]);

  // ---- Otobüs (dış) ----
  function busBody() {
    const b = new Builder(), red = std(0x571310, .34, { metalness: .25 }), cream = std(0x8a826e, .42, { metalness: .2 }), rub = std(0x0c0c0d, .9), win = new T.MeshStandardMaterial({ color: 0x0d1012, roughness: .16, emissive: 0xffffff, emissiveIntensity: .5, emissiveMap: artTex('busCam', 1024, 256, (g, W, H) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#d9c795'); q.addColorStop(.18, '#8f8158'); q.addColorStop(1, '#2a2618'); g.fillStyle = q; g.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const x = i * 116 + 20; g.fillStyle = '#131a22'; g.beginPath(); g.roundRect(x, 120, 74, 160, 16); g.fill(); g.fillStyle = 'rgba(20,18,12,.8)'; g.fillRect(x + 88, 0, 5, H); } for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(255,240,200,.10)'; g.fillRect(Math.random() * W, Math.random() * H, 1.5, 6 + Math.random() * 20); } }) }), L = 9.2;
    b.box(red, 0, .38, 0, 2.5, .72, L); b.box(cream, 0, 1.10, 0, 2.5, .22, L); b.box(win, 0, 1.32, 0, 2.44, .98, L - .12); b.box(cream, 0, 2.30, 0, 2.5, .42, L); b.box(cream, 0, 2.72, 0, 2.2, .1, L - .5);
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) b.box(cream, s * 1.225, 1.30, -L / 2 + .07 + i * (L - .14) / 7, .06, 1.02, .12); for (const s of [-1, 1]) for (const z of [-L / 2, L / 2]) b.box(cream, s * 1.17, 1.28, z, .17, 1.05, .1);
    for (const z of [-2.9, 2.6]) for (const s of [-1, 1]) { b.cyl(rub, [s * 1.0, .46, z], [s * 1.28, .46, z], .46, .46, 28); b.cyl('chrome', [s * 1.27, .46, z], [s * 1.30, .46, z], .22, .22, 20); b.cyl(rub, [s * 1.20, .47, z], [s * 1.256, .47, z], .58, .58, 30); }
    b.box(rub, 0, .30, -L / 2 - .04, 2.5, .24, .16); b.box(rub, 0, .30, L / 2 + .04, 2.5, .24, .16); const hl = new T.MeshBasicMaterial({ color: new T.Color(3.2, 3, 2.4) }), tl = new T.MeshBasicMaterial({ color: new T.Color(1.6, .06, .04) }); for (const s of [-1, 1]) { b.cyl(hl, [s * .9, .78, -L / 2 - .02], [s * .9, .78, -L / 2 - .07], .12, .12, 20); b.box(tl, s * 1.02, .8, L / 2 + .02, .2, .26, .04); b.box(rub, s * 1.48, 1.7, -L / 2 - .12, .07, .42, .2); }
    b.text('47  KARAAĞAÇ', 0, 2.50, -L / 2 - .06, 1.7, .28, Math.PI, { px: 1024, bg: '#0a0703', color: '#ffae3c', size: 128, font: 'VT323', m: { emissive: 0xffa030, emissiveIntensity: .25 } });
    const door = new T.Group(), d = new Builder(); d.box(cream, 0, .36, 0, .05, 1.92, 1.1); d.box(win, .012, .9, -.26, .05, 1.28, .44); d.box(win, .012, .9, .26, .05, 1.28, .44); d.flush(); door.add(d.root); door.position.set(1.262, 0, -3.95 + .9); b.root.add(door); b.flush(); b.root.userData.door = door; b.root.traverse(o => { if (o.isMesh) o.castShadow = true; }); return b.root;
  }

  const L = {
    place: 'ARDA\'NIN EVİ', card: ['17 Ekim 2026', 'Saat 02.17'], step: 'wood', clock: 2 * 3600 + 17 * 60, spawn: [-1.55, -1.75, Math.PI / 2], need: ['wallpaper', 'planks', 'plaster', 'wood', 'fabric', 'paint', 'metal', 'skin', 'terrazzo'],
    build(b) {
      b.wallMat = 'wallpaper'; b.frameMat = 'darkwood'; b.doorMat = 'doorO';
      // Yatak odası x -4.2..0, salon x 0..4.4
      b.wall('x', -4.4, -4.2, 4.4, [{ c: -2.2, w: 1.7, h: 2.25, sill: .85, type: 'window', bars: 2 }, { c: 2.4, w: 1.8, h: 2.25, sill: .85, type: 'window', bars: 2 }]); b.wall('x', .2, -4.2, 4.4, [{ c: 3.4, w: 1, type: 'door', id: 'dis', dead: 1, label: 'Dış kapı' }]); b.wall('z', -4.2, -4.4, .2); b.wall('z', 4.4, -4.4, .2); b.wall('z', 0, -4.4, .2, [{ c: -.75, w: .95, type: 'door', id: 'oda', dir: -1, open: 1 }]);
      b.floor(-4.2, -4.4, 4.4, .2, 'planks'); b.ceil(-4.2, -4.4, 4.4, .2, 'plaster');
      // yatak
      const duvet = MATS.get('cloth'), bx = -3.05, bz = -1.75;
      b.box('darkwood', bx, .12, bz, 2.1, .18, 1.5); b.box('darkwood', -4.06, 0, bz, .07, 1.12, 1.56); b.box('darkwood', -2.0, 0, bz, .06, .5, 1.54); b.box('sheet', bx, .30, bz, 2.0, .2, 1.42);
      for (const s of [-1, 1]) { const g = new T.SphereGeometry(1, 30, 20), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const e = v => Math.sign(v) * Math.pow(Math.abs(v), .55); P.setXYZ(i, e(P.getX(i)) * .2, P.getY(i) * .085 + (s > 0 ? -.02 * Math.exp(-(P.getX(i) ** 2 + P.getZ(i) ** 2) * 6) : 0), e(P.getZ(i)) * .31); } g.computeVertexNormals(); b.add('sheet', g, new T.Matrix4().makeTranslation(-3.72, .565, bz + s * .35)); }
      drape(b, duvet, -2.78, 0, bz, 1.66, 1.86, (x, z) => { const e = Math.max(0, Math.abs(z) - .70), top = .535 + .018 * Math.sin(x * 11 + z * 4) + .014 * Math.sin(z * 15 - x * 6) + .035 * Math.exp(-((z + .1 * x) ** 2) * 22) * (x < .45 ? 1 : 0); return Math.max(.2, top - e * 1.5); });
      b.solid(bx, bz, 2.1, 1.55, { h: .6 }); b.box('darkwood', -3.88, 0, -.72, .44, .5, .42); b.solid(-3.88, -.72, .46, .44, { h: .5 }); b.lathe('ceramic', -3.9, .5, -.74, [[0, 0], [.07, 0], [.05, .03], [.018, .07], [.018, .17], [0, .17]], 20); const shade = new T.MeshStandardMaterial({ color: 0xc79a62, emissive: 0xffa84e, emissiveIntensity: .8, side: 2 }); b.cyl(shade, [-3.9, .64, -.74], [-3.9, .84, -.74], .13, .08, 24);
      b.box('leather', -3.78, .5, -.62, .12, .012, .07, 0, 0, .3);
      // masa ve bilgisayar
      b.at(-1.15, 0, -3.98, 0, b => P.desk(b, 'wood', 1.7, .7)); b.at(-1.2, 0, -3.25, 2.9, P.chair); b.box('black', -1.25, .76, -4.15, .3, .02, .2); b.box('black', -1.25, .78, -4.16, .05, .12, .04); b.box('black', -1.25, .88, -4.16, .66, .40, .035); b.box('dark', -1.25, .76, -3.86, .44, .018, .14); b.box('black', -.92, .76, -3.86, .06, .025, .10);
      this.scr = new T.MeshBasicMaterial({ map: artTex('posta', 1024, 600, (g, W, H) => { g.fillStyle = '#0e1517'; g.fillRect(0, 0, W, H); g.fillStyle = '#16262b'; g.fillRect(0, 0, W, 64); g.fillStyle = '#cfe7e4'; g.font = '34px VT323'; g.fillText('GELEN KUTUSU', 26, 44); g.fillText('02.17', W - 100, 44); g.fillStyle = '#8d2a20'; g.fillRect(26, 92, W - 52, 108); g.fillStyle = '#fff4e2'; g.font = '600 46px Oswald'; g.fillText('Üç yer. Bir cevap.', 52, 142); g.font = '28px "Courier Prime"'; g.fillText('(gönderen gizli)', 52, 182); g.fillStyle = '#38484b'; for (let i = 0; i < 5; i++) { g.fillRect(52, 236 + i * 66, 260 + i * 53 % 300, 14); g.fillRect(52, 260 + i * 66, 520 + i * 97 % 280, 8); } }) }); this.scr.color.setScalar(1.25); b.plane(this.scr, -1.25, 1.085, -4.140, .62, .36, 0);
      b.cyl('ceramic', [-.55, .76, -4.05], [-.55, .855, -4.05], .04, .042, 20); for (let i = 0; i < 6; i++) b.paper(-1.75 + i * .07, -3.95 + (i % 3) * .05, .765 + i * .001, .9);
      const gear = this.gear = new T.Group(); { const q = new Builder(); q.box(std(0x85868a, .45, { metalness: .3 }), 0, 0, 0, .07, .09, .16); q.cyl('dark', [0, .05, -.08], [0, .05, -.14], .03, .032, 22); q.box('dark', .045, .012, .01, .012, .07, .11); q.cyl('black', [.2, .025, .09], [.2, .025, -.07], .022, .022, 20); q.cyl('black', [.2, .025, -.07], [.2, .025, -.12], .022, .036, 20); q.flush(); gear.add(q.root); } gear.position.set(-.72, .762, -3.80); gear.rotation.y = .4; b.root.add(gear);
      // dolap, raf, posterler
      b.box('darkwood', -3.3, 0, -4.02, 1.5, 2.1, .55); for (const s of [-1, 1]) { b.box('wood', -3.3 + s * .37, .08, -3.735, .71, 1.96, .03); b.cyl('chrome', [-3.3 + s * .06, 1.0, -3.70], [-3.3 + s * .06, 1.14, -3.70], .008); } b.solid(-3.3, -4.02, 1.5, .6, { h: 2.1 });
      b.box('rug', -1.35, .004, -1.9, 1.3, .014, 2.0); b.at(-.11, 1.62, -2.35, -Math.PI / 2, b => P.picture(b, .5, .7)); b.plane(new T.MeshStandardMaterial({ map: artTex('kanal', 500, 700, (g, W, H) => { g.fillStyle = '#0b0d0e'; g.fillRect(0, 0, W, H); const q = g.createRadialGradient(W / 2, 300, 10, W / 2, 300, 260); q.addColorStop(0, '#7f8f78'); q.addColorStop(1, '#0b0d0e'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = '#050606'; g.fillRect(190, 170, 120, 330); g.fillStyle = '#c0301f'; g.beginPath(); g.arc(58, 62, 14, 0, 7); g.fill(); g.fillStyle = '#e8e2cf'; g.font = '44px VT323'; g.fillText('KAYIT', 86, 76); g.textAlign = 'center'; g.font = '600 62px Oswald'; g.fillText('ARDA GECEDE', W / 2, 600); g.font = '30px VT323'; g.fillText('terk edilmiş yerler', W / 2, 650); }), roughness: .8 }), -.125, 1.62, -2.35, .5, .7, -Math.PI / 2);
      b.lamp(-3.9, 1.06, -.74, { drop: 0, int: 0, on: 0 }).mesh.visible = false; this.night = b.lamp(-2.2, 3, -2.1, { drop: .5, on: 0, int: 15, color: 0xffd7a0 }); this.hall = b.lamp(2.3, 3, -2.0, { drop: .45, int: 15, color: 0xffcf94 });
      this.bed = b.accent(-3.45, 1.32, -.95, 0xffc48a, 4.6, 7); this.pc = b.accent(-1.25, 1.25, -3.6, 0x9fd6dc, 2.6, 5.5); b.accent(2.4, 1.8, -3.8, 0x6b93b8, 1.6, 6);
      // salon
      b.at(1.9, 0, -3.72, 0, P.sofa); b.box('rug', 2.1, .004, -2.2, 2.2, .014, 1.6); b.at(2.0, 0, -2.35, .05, b => { b.box('darkwood', 0, .38, 0, 1, .04, .55); for (const x of [-.44, .44]) for (const z of [-.22, .22]) b.box('darkwood', x, 0, z, .05, .38, .05); b.solid(0, 0, 1, .55, { h: .45 }); b.cyl('ceramic', [-.2, .42, .05], [-.2, .51, .05], .04, .042, 18); b.box('leather', .18, .42, -.05, .2, .025, .14, 0, 0, .3); }); b.at(4.1, 0, -2.6, -Math.PI / 2, b => P.shelf(b, 1.5, 'darkwood')); b.at(1.0, 0, -.12, Math.PI, b => P.cabinet(b, 'darkwood', 1.3, .85, .4)); b.lathe('ceramic', 4.0, 0, -3.95, [[0, 0], [.12, 0], [.17, .22], [.15, .24], [0, .2]], 24); for (let i = 0; i < 16; i++) { const a = i * 2.4, h = .5 + (i % 5) * .09; b.cyl('green', [4.0, .2, -3.95], [4.0 + Math.cos(a) * .22, h, -3.95 + Math.sin(a) * .16], .006, .003, 5); b.ball('green', 4.0 + Math.cos(a) * .23, h, -3.95 + Math.sin(a) * .17, .06, .012, .035); }
      for (const y of [.02, .05]) b.box('leather', 2.55 + y, 0, -.08, .11, .07, .27); for (let i = 0; i < 3; i++) b.cyl('chrome', [2.55 + i * .16, 1.72, .09], [2.55 + i * .16, 1.69, .02], .009); b.box('darkwood', 2.71, 1.68, .09, .6, .09, .025);
      b.lathe('ceramic', .42, 0, -3.95, [[0, .01], [.09, .01], [.115, .05], [.105, .05], [.085, .02], [0, .02]], 24); b.ball('leather', .42, .025, -3.95, .07, .015, .07);
      // ---- SOKAK ----
      const X = S.street; quadFloor(b, asphalt(), X + 1.6, -70, X + 9.4, 30, -.12, 2.2); quadFloor(b, MATS.get('terrazzo'), X - 2.2, -30, X + 1.6, 12, 0, 1.6); quadFloor(b, MATS.get('terrazzo'), X + 9.4, -70, X + 12.5, 30, 0, 1.6); const curb = std(0x6a675e, .8); b.box(curb, X + 1.6, -.14, -20, .16, .15, 100); b.box(curb, X + 9.4, -.14, -20, .16, .15, 100);
      for (let i = 0; i < 16; i++) b.box(std(0x9a988c, .7), X + 5.5, -.119, 22 - i * 6, .14, .004, 2.4);
      for (let i = 0; i < 7; i++) b.plane(face(i + 1), X + 12.5, 5.6, 18 - i * 12, 12, 11.4, -Math.PI / 2); for (let i = 0; i < 5; i++) b.plane(face(i), X - 2.2, 5.6, 6 - i * 12 + (i ? 0 : 1), 12, 11.4, Math.PI / 2);
      b.at(X - 2.16, 0, 1.2, Math.PI / 2, b => { b.box('darkwood', 0, 0, 0, 1.25, 2.3, .1); b.box('doorO', 0, .02, .05, 1.0, 2.12, .05); b.box('chrome', .38, 1.0, .09, .03, .14, .03); b.text('47', 0, 2.42, .07, .3, .2, 0, { bg: '#1f3b57', color: '#e9e4d4', size: 120, px: 256 }); });
      for (const [x, z, w, d] of [[X - 2.3, -9, .2, 44], [X + 1.75, -9, .2, 44], [X, 5, 5, .2], [X, -19, 5, .2]]) b.solid(x, z, w, d, { h: 3, wall: x === X - 2.3 }); this.gate = b.solids[b.solids.length - 3];
      const pole = z => { b.cyl('dark', [X + 1.25, 0, z], [X + 1.25, 4.5, z], .055, .04, 12); b.cyl('dark', [X + 1.25, 4.5, z], [X + .35, 4.62, z], .03, .03, 8); return b.lamp(X + .35, 4.6, z, { int: 34, color: 0xffb866 }); }; this.SL = [pole(1.8), pole(-7.2), pole(-16)];
      // durak
      b.at(X - 1.35, 0, -7.6, Math.PI / 2, b => { for (const x of [-1.3, 1.3]) for (const z of [-.45, .55]) b.box('dark', x, 0, z, .06, 2.35, .06); b.box('dark', 0, 2.35, .05, 2.9, .07, 1.3); const gl = new T.MeshStandardMaterial({ color: 0x8fb0b4, transparent: true, opacity: .14, roughness: .05 }); b.box(gl, 0, .35, -.45, 2.55, 1.85, .012); b.box('wood', 0, .44, -.15, 2.1, .045, .36); for (const x of [-.85, .85]) b.box('dark', x, 0, -.15, .05, .44, .3); b.solid(0, -.2, 2.6, .55, { h: .6 }); });
      b.cyl('dark', [X + .95, 0, -5.5], [X + .95, 2.5, -5.5], .03); b.text('D', X + .95, 2.38, -5.46, .42, .42, 0, { bg: '#1d4f86', color: '#fff', size: 300, px: 384 }); b.text('47  Karaağaç   02.22', X + .95, 1.98, -5.46, .46, .16, 0, { bg: '#d9d4c2', color: '#1a1a1a', size: 62, px: 512 });
      this.head = b.accent(X + 5.5, 1, -60, 0xfff0cf, 0, 15);
      // ---- OTOBÜS İÇİ ---- ileri yön -z
      const B = S.bus, wall = std(0x8c8a7e, .6), seat = std(0x26405e, .9, { normalMap: TEX.get('fabric').normalMap }), fl = std(0x24262a, .55, { normalMap: TEX.get('terrazzo').normalMap });
      b.box(fl, B, -.06, 0, 2.5, .06, 9.4); b.box(wall, B, 2.3, 0, 2.5, .06, 9.4); for (const s of [-1, 1]) { b.box(wall, B + s * 1.22, 0, 0, .05, .86, 9.4); b.box(wall, B + s * 1.22, 1.86, 0, .05, .5, 9.4); for (let i = 0; i < 7; i++) b.box('dark', B + s * 1.21, .84, -4.5 + i * 1.5, .05, 1.06, .08); b.cyl('chrome', [B + s * .55, 2.05, -4], [B + s * .55, 2.05, 4.2], .014); for (let i = 0; i < 12; i++) { const z = -3.6 + i * .68; b.cyl('leather', [B + s * .55, 2.05, z], [B + s * .55, 1.9, z], .004); b.ring('chrome', B + s * .55, 1.85, z, .05, .006); } }
      b.box(wall, B, 0, 4.65, 2.5, 2.35, .06); b.box(wall, B, 0, -4.65, 2.5, .9, .06); b.box(wall, B, 2.0, -4.65, 2.5, .36, .06); b.text('47  KARAAĞAÇ', B, 2.14, -4.58, 1.3, .2, 0, { px: 1024, bg: '#0a0703', color: '#ffae3c', size: 128, font: 'VT323', m: { emissive: 0xffa030, emissiveIntensity: .2 } });
      const seatAt = (x, z) => b.at(x, 0, z, 0, b => { b.box('dark', 0, 0, .02, .34, .38, .3); b.box(seat, 0, .38, 0, .44, .10, .44); b.box(seat, 0, .48, .21, .44, .64, .08, .1); b.cyl('chrome', [-.2, 1.13, .26], [.2, 1.13, .26], .012); }); for (let i = 0; i < 7; i++) { const z = -2.3 + i * .98; seatAt(B + .93, z); seatAt(B + .47, z); if (i !== 2) { seatAt(B - .93, z); seatAt(B - .47, z); } } seatAt(B - .62, -3.9); for (const z of [-3.0, .2, 3.1]) b.cyl('chrome', [B - .26, 0, z], [B - .26, 2.3, z], .016);
      this.BL = [b.lamp(B, 2.36, -2.4, { int: 13, color: 0xdfe9d6, drop: 0, flick: .08 }), b.lamp(B, 2.36, 1.9, { int: 13, color: 0xdfe9d6, drop: 0, flick: .22 })]; this.sweep = b.accent(B + 3, 3, 0, 0xffb866, 0, 9); this.cabin = b.accent(B - .15, 1.95, -.9, 0xdde6cf, 4.6, 8);
    },
    start() {
      Object.assign(this, { stage: 'ev', step: 'wood', petted: false, read: false, armed: false, canPet: false, busy: false, stop: false, braked: 0, opened: 0, busT: undefined, ride: 0, cues: [], v: undefined, off: 0, pk: 0, from: null });
      const me = this, b = G.level.b, low = E3.q.low, root = b.root, cat = this.cat = makeCat(low), hand = this.hand = makeHand(); root.add(cat, hand); cat.position.set(-2.52, .545, -1.62); cat.rotation.y = -1.38;
      const bus = this.bus = busBody(); bus.position.set(S.street + 3.1, -.1, -75); root.add(bus);
      // otobüs penceresinden akan dünya
      const sc = this.scene = new T.Group(); sc.position.x = S.bus; { const q = new Builder(); for (const k of [0, 1]) { const o = k * -84; quadFloor(q, asphalt(), -7, o - 42, 7, o + 42, -.9); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) if ((i * 3 + (s > 0 ? 1 : 0)) % 4) q.plane(face(i), s * 10.5, 4.2, o - 36 + i * 12, 12, 10.5, -s * Math.PI / 2); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = o - 35 + i * 14; q.cyl('dark', [s * 5.4, -.9, z], [s * 5.4, 4.2, z], .06, .045, 8); q.cyl('dark', [s * 5.4, 4.2, z], [s * 4.3, 4.35, z], .03, .03, 6); q.ball(me.bulb ||= new T.MeshBasicMaterial({ color: new T.Color(3, 1.9, .9) }), s * 4.3, 4.28, z, .16, .07, .16); } for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, z = o - 41 + i * 4.6, x = s * (7.2 + (i * 7 % 5) * .4); q.cyl('darkwood', [x, -.9, z], [x + .2, 2.4, z], .13, .06, 7); for (let j = 0; j < 7; j++) q.cyl('darkwood', [x + .1, 1 + j * .2, z], [x + Math.sin(j * 2.4 + i) * 1.3, 2.6 + j * .28, z + Math.cos(j * 2.4 + i) * 1.3], .035, .008, 5); } } q.flush(); sc.add(q.root); } sc.visible = false; root.add(sc);
      // yağmur
      const n = low ? 500 : 1500, rp = new Float32Array(n * 6), ra = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random() * 16, y = Math.random() * 9, z = Math.random() * 16; rp.set([x, y, z, x, y, z], i * 6); ra[i * 2 + 1] = 1; } const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3)); rg.setAttribute('e', new T.BufferAttribute(ra, 1)); this.rain = new T.LineSegments(rg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, o: { value: V3() }, v: { value: 0 } }, vertexShader: 'attribute float e;uniform float t,v;uniform vec3 o;varying float a;void main(){vec3 p=position;p.y-=t*9.5;p.x+=t*.7;p.z+=t*v;p=mod(p-o+vec3(8.,0.,8.),vec3(16.,9.,16.))-vec3(8.,2.,8.)+o;p+=e*vec3(-.018,.26,-.027*v);a=(1.-e*.8)*smoothstep(8.,2.,distance(p,o));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.55,.62,.68,a*.30);}' })); this.rain.frustumCulled = false; this.rain.visible = false; root.add(this.rain);

      G.unarmed = true; G.light = false; G.phase = 'giris'; G.eerie = 1e9; G.stalk = null; G.seated = true; document.body.classList.add('bare');
      this.pose = { a: 'yat', k: 0 }; this.pet = 0; this.petT = 0; this.lid = 1; this.lidTo = 1; this.stage = 'ev'; SND.ambient(.16); G.obj('');
      const lids = $('lids'); lids.hidden = false; lids.style.setProperty('--k', 1);
      (async () => {
        await G.wait(1.2); SND.ping(); await G.wait(.7); this.lidTo = .55; await G.wait(.7); this.lidTo = 1; await G.wait(.5); SND.meow(.16); this.lidTo = .3; await G.wait(.6); this.lidTo = .8; await G.wait(.3); this.lidTo = 0;
        say('Arda', 'Hmm... Tamam, uyandım Boncuk.', 2.8); await G.wait(1.5); SND.cloth(); this.go('otur', 2.1); await G.wait(2.3); say('Arda', 'Saat ikiyi geçiyor. Kim yazar ki bu saatte?', 3.2); G.obj('Boncuk\'u sev.'); this.canPet = true; G.note(G.touch ? 'İncele: kediyi sev' : 'E: kediyi sev', 5);
      })();
      const stroke = async () => {
        if (this.busy) return; this.busy = true; const first = !this.petted; this.petted = true; G.freeze = true; hand.visible = true; this.petT = 0; this.pet = 1; if (!first) { this.back = { x: G.pos.x, z: G.pos.z }; this.go('sev', .7); } SND.hum('purr', .5); await G.wait(1.2); if (first) say('Arda', 'Ben yokken evi sen bekliyorsun, anlaştık mı?', 3.1); await G.wait(first ? 3.4 : 2.4); this.pet = 0; SND.meow(.2); await G.wait(.6); hand.visible = false; SND.hum('purr', 0, 1.2); G.freeze = false;
        if (first) { SND.cloth(); G.pos.set(-1.5, 0, -1.9); G.yaw = Math.PI / 2; G.pitch = -.12; this.go('ayak', 1.6); await G.wait(1.7); this.pose = null; G.seated = false; G.obj('Bilgisayardaki e-postaya bak.'); G.note(G.touch ? 'Soldaki joystick ile yürü' : 'WASD: yürü, fare: bak', 4); } else { this.go('ayak', .7); await G.wait(.75); this.pose = null; G.seated = false; } this.busy = false;
      };
      G.act({ pos: V3(-2.5, .72, -1.6), label: 'Boncuk\'u sev', r: 2.4, when: () => this.canPet && !this.busy && this.stage === 'ev', fn: () => { if (this.petted) G.seated = true; stroke(); } });
      G.act({ pos: V3(-1.25, 1.05, -4.05), label: 'E-postayı oku', r: 1.9, once: 1, when: () => this.petted && !G.seated, fn: async () => { await G.mail('ilk'); this.read = true; say('Arda', 'Karaağaç... Bu adı bir yerden biliyorum.', 3); G.obj('Kameranı ve fenerini masadan al.'); } });
      G.act({ pos: V3(-.65, .82, -3.8), label: 'Kamerayı ve feneri al', r: 1.9, once: 1, when: () => this.read, fn: () => { this.gear.visible = false; SND.key(); this.armed = true; say('Arda', 'Pil dolu, kaset takılı. Hastaneyle başlayalım.', 3.2); G.obj('Evden çık. Otobüs 02.22\'de.'); } });
      G.act({ pos: V3(3.4, 1.05, .12), label: 'Evden çık', r: 2, when: () => true, fn: () => { if (!this.armed) { say('Arda', this.read ? 'Kamerasız çıkmam.' : 'Önce şu e-postaya bir bakayım.', 2.2); return; } if (this.stage !== 'ev') return; this.toStreet(); } });
    },
    go(a, d) { this.from = { p: E3.cam.position.clone(), q: E3.cam.quaternion.clone() }; this.pose = { a, k: 0, d }; },
    async cut(fn, hold = .5) { G.freeze = true; $('fade').style.opacity = 1; await G.wait(.75); fn(); await G.wait(hold); $('fade').style.opacity = 0; G.freeze = false; },
    async toStreet() {
      this.stage = 'gecis'; SND.unlock(); SND.creak(.3); setTimeout(() => SND.meow(.12), 300);
      await this.cut(() => { SND.slam(.4); G.pos.set(S.street - 1.5, 0, 1.2); G.vel.set(0, 0, 0); G.yaw = -.5; G.pitch = 0; G.lag = null; this.stage = 'sokak'; G.level.step = 'tile'; this.rain.visible = true; $('place').textContent = 'ÇINARALTI DURAĞI'; SND.ambient(.5); SND.hum('rain', .5); });
      say('Arda', 'Bu yağmurda sokakta bir tek ben varım.', 2.8); G.obj('Durağa yürü.');
      G.zones.push({ x0: S.street - 2.2, x1: S.street + 1.7, z0: -10.5, z1: -4.6, fn: async () => { G.obj('Otobüsü bekle.'); this.busT = 0; SND.hum('bus', .01); await G.wait(3); say('Arda', 'İşte geldi. Saniyesi saniyesine.', 2.4); } });
    },
    async toBus() {
      if (this.stage !== 'sokak') return; this.stage = 'gecis';
      await this.cut(() => { G.pos.set(S.bus + .9, 0, .64); G.seated = true; this.pose = { a: 'koltuk', k: 1 }; G.yaw = -.42; G.pitch = -.03; G.lag = null; this.stage = 'yol'; this.ride = 0; this.scene.visible = true; this.rain.visible = true; this.rain.material.uniforms.v.value = 10; this.bus.visible = false; $('place').textContent = '47 NUMARALI GECE OTOBÜSÜ'; SND.hum('bus', .34); SND.hum('rain', .22); G.obj(''); }, .7);
      const skip = { pos: V3(S.bus + 1.2, 1.2, -.4), label: 'Gözlerini kapat (yolu geç)', r: 3, once: 1, when: () => this.ride > 4 && this.ride < 24, fn: () => { this.ride = Math.max(this.ride, 27); } }; G.act(skip);
      const at = (t, f) => this.cues.push({ t, f }); this.cues = []; const roadside = (x, hold) => { const z0 = -26; G.ent.show(S.bus + x, z0, -.9); G.ent.mode = 'scene'; G.ent.script = t => { const p = E3.ent.position; p.z = z0 + t * 11; if (p.z > 14) G.ent.vanish(true); return .12; }; };
      at(2.2, () => say('Arda', 'Karaağaç son durak. Benden başka yolcu yok.', 3)); at(7.6, () => say('Arda', 'Annem bu hattan hep nefret ederdi. Hiç söylemedi neden.', 3.6)); at(11.5, () => roadside(5.1)); at(14.4, () => { SND.whisper(.7); say('Arda', 'Yolun kenarında biri mi duruyordu?', 2.6); }); at(18.4, () => { roadside(3.1); }); at(20.6, () => { SND.sting(.4); G.fear = .8; say('Arda', 'Aynı kişi. Bu imkânsız.', 2.2); });
      at(24.6, () => { SND.hush(1.2); G.black = 1.15; SND.flick(); G.glitch(.25, .2); }); at(25.7, () => { G.pos.y = 0; G.scare(S.bus + .05, -2.15, 0, t => { if (t < .12) return .6; if (t < .55) { const p = E3.ent.position; p.z = -2.15 + (t - .12) * 4.6; p.x = S.bus + .05 + (t - .12) * 1.0; return 1; } G.ent.vanish(true); G.black = .9; }); G.yaw = Math.atan2(-(-.85), 2.79) * 1; G.pitch = .02; G.lag = null; SND.hit(.85, -.2, 'rage'); G.shake = .5; G.glitch(.3, .2); });
      at(27.6, () => { G.fear = 1; SND.heart(1, 9); say('Arda', 'Yok. Kimse yok. Uykum açılmamış, o kadar.', 3.2); }); at(30.2, () => { SND.brake(); this.stop = true; SND.hum('bus', .12, 1.5); }); at(32.6, () => say('Arda', 'Karaağaç Devlet Hastanesi. Geldik.', 2.4)); at(34.6, () => { SND.hum('bus', 0); SND.hum('rain', 0); G.flags.otobus = 1; G.next('hastane'); });
    },
    camera(C, dt) {
      const p = this.pose, lids = $('lids'); this.lid += (this.lidTo - this.lid) * (1 - Math.exp(-dt * 7)); lids.style.setProperty('--k', this.lid.toFixed(3)); lids.hidden = this.lid < .004; if (!p) return;
      const E = (x, y, r = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, r, 'YXZ')), t = G.t, lookX = TEX.clamp(G.pitch, -.9, .7); p.k = Math.min(1, p.k + dt / (p.d || 1)); const e = ease(p.k);
      // Hedef duruşlar; oyuncu otururken yine etrafına bakabilir.
      let P, Q; if (p.a === 'yat') { P = V3(-3.66, .74, -1.72); Q = E(.42 + Math.sin(t * .9) * .015, -1.35, .62); } else if (p.a === 'otur') { P = V3(-3.42, 1.22 + Math.sin(t * 1.4) * .004, -1.80); const u = Math.atan2(Math.sin(G.yaw - Math.PI / 2), Math.cos(G.yaw - Math.PI / 2)); Q = E(-.42 + lookX * .8, -1.50 + TEX.clamp(u, -1.1, 1.1)); } else if (p.a === 'sev') { P = V3(-1.98, 1.10, -1.95); Q = E(-.60, 1.05); } else if (p.a === 'ayak') { P = V3(G.pos.x, G.eye, G.pos.z); Q = E(G.pitch, G.yaw); } else { const s = Math.sin(t * 7.3) * .004 + Math.sin(t * 3.1) * .007, k = this.stop ? .2 : 1; P = V3(S.bus + .90 + s * .5 * k, 1.24 + s * k, .60); Q = E(G.pitch + s * .35 * k, G.yaw, Math.sin(t * 1.7) * .008 * k); }
      if (p.a === 'otur' && this.petT > 0) { const w = this.pet ? ease(this.petT / 1.5) : ease(this.pk); P.lerp(V3(-3.14, 1.10, -1.84), w); Q.slerp(E(-.66, -1.94), w); }
      if (e < 1 && this.from) { C.position.lerpVectors(this.from.p, P, e); C.position.y += Math.sin(Math.PI * e) * .04; C.quaternion.slerpQuaternions(this.from.q, Q, e); } else { C.position.copy(P); C.quaternion.copy(Q); }
    },
    update(dt) {
      const t = G.t; if (this.stage === 'ev') {
        this.petT += this.pet ? dt : 0; this.pk = TEX.lerp(this.pk || 0, this.pet, 1 - Math.exp(-dt * 4)); this.cat.userData.tick(t, dt, this.pk, Math.sin(t * .2) * .3);
        if (this.hand.visible) { // baştan sırta uzun okşamalar
          const q = this.petT * .62 % 1, s = q < .68 ? ease(q / .68) : 1 - ease((q - .68) / .32), lift = q < .68 ? 0 : Math.sin((q - .68) / .32 * Math.PI) * .07, io = this.pet ? ease(this.petT / .7) : this.pk, loc = V3(.004, TEX.lerp(.262, .202, Math.min(1, s * 2.2)) - .012 * Math.sin(s * 3.14) + lift, TEX.lerp(.155, -.13, s)), w = loc.applyEuler(this.cat.rotation).add(this.cat.position), from = E3.cam.position.clone().add(V3(.16, -.42, -.05).applyQuaternion(E3.cam.quaternion)); w.lerp(from, 1 - io); this.hand.position.copy(w); const d = E3.cam.position.clone().sub(w); this.hand.rotation.set(-.10 + .22 * (1 - s), Math.atan2(d.x, d.z) - .18, .06, 'YXZ');
        }
        this.bed.on = .96 + Math.sin(t * 9) * .01; this.pc.on = .92 + Math.random() * .05;
      }
      const u = this.rain.material.uniforms; u.t.value = t % 1000; u.o.value.copy(E3.cam.position); if (this.stage === 'yol') { u.o.value.x += E3.cam.position.x < S.bus + 2 ? 9.6 : 0; }
      if (this.stage === 'sokak' && this.busT !== undefined) { this.busT += dt; const k = Math.min(1, this.busT / 7), z = TEX.lerp(-75, -8.5, 1 - Math.pow(1 - k, 2.6)) ; const dz = z; this.bus.position.z = -75 + (dz + 75); this.bus.rotation.y = Math.PI; this.head.pos.set(S.street + 3.1, 1, z + 8); this.head.int = 9 * Math.min(1, k * 2); SND.hum('bus', .05 + .32 * k); if (k > .8 && !this.braked) { this.braked = 1; SND.brake(); } if (k === 1) { const d = this.bus.userData.door; d.position.x = TEX.lerp(d.position.x, 1.30, .1); if (!this.opened) { this.opened = 1; SND.air(); G.obj('Otobüse bin.'); const q = V3(); d.getWorldPosition(q); G.act({ pos: V3(S.street + 1.9, 1.3, q.z), nearby: 2.6, label: 'Otobüse bin', r: 3.4, once: 1, fn: () => this.toBus() }); } d.rotation.y = TEX.lerp(d.rotation.y, 1.35, 1 - Math.exp(-dt * 3)); } }
      if (this.stage === 'yol') { this.ride += dt; for (const c of [...this.cues]) if (this.ride >= c.t) { this.cues.splice(this.cues.indexOf(c), 1); if (this.ride - c.t < 3.5 || c.t > 27) c.f(); } this.v = TEX.lerp(this.v ?? 11, this.stop ? 0 : 11, 1 - Math.exp(-dt * (this.stop ? 1.1 : 2))); this.off = ((this.off || 0) + this.v * dt); this.scene.position.z = this.off % 84; u.v.value = this.v; const q = ((this.off + 7) % 14) - 7; this.sweep.pos.set(S.bus + 4.2, 3.6, q); this.sweep.int = 15 * Math.max(0, 1 - Math.abs(q) / 7); this.cabin.on = G.black > 0 ? 0 : .94 + Math.random() * .06; if (E3.ent.visible && G.pos.y < .1) { const e = E3.ent.position; if (e.y < -.5) { this.sweep.pos.set(e.x - 1.5, 2.9, e.z + .9); this.sweep.int = 26; } } }
    },
  };
  return L;
})();
LEVELS.giris = PRO;
