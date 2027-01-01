'use strict';
// Kabus ödülü: 17 Ekim 2004 gecesinin kaseti. Okul mekânını kullanır; oynanmaz, izlenir.
LEVELS.kaset = Object.assign(Object.create(LEVELS.okul), {
  place: '', card: ['17 Ekim 2004', 'Arda\'nın kamerası'], clock: 23 * 3600 + 47 * 60, spawn: [0, -1.6, 0],
  // Önlüklü çocuk: kayıtlarda görünen çocuk figürü, saç ve yakayla.
  kid() {
    G.nvKid(0, -5.4, 'kaset', '', 0); const m = G.level.nv.pop(); G.anoms.pop(); m.material = new THREE.MeshStandardMaterial({ color: 0x27344c, roughness: .95 }); m.visible = true; for (const o of [...m.children]) m.remove(o);
    const skin = new THREE.MeshStandardMaterial({ color: 0x7d6152, roughness: .8 }), hair = new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: 1 }), white = new THREE.MeshStandardMaterial({ color: 0xc9c5b8, roughness: .9 });
    const add = (g, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); o.scale.set(sx, sy, sz); m.add(o); return o; }, ball = new THREE.SphereGeometry(1, 24, 18);
    add(ball, skin, 0, 1.10, .024, .098, .123, .107); const h = add(new THREE.SphereGeometry(1, 26, 16, 0, 6.3, 0, 1.75), hair, 0, 1.125, .0, .111, .125, .118); h.rotation.x = -.32; add(new THREE.TorusGeometry(.062, .019, 10, 26), white, 0, .955, .012).rotation.x = Math.PI / 2 - .2;
    for (const s of [-1, 1]) { add(ball, skin, s * .182, .435, .03, .03, .042, .03); add(ball, hair, s * .072, .035, .035, .045, .035, .075); add(ball, hair, s * .034, 1.112, .122, .0125, .0085, .008); add(ball, hair, s * .034, 1.131, .121, .019, .0035, .006); }
    add(ball, skin, 0, 1.088, .132, .010, .016, .011); add(ball, hair, 0, 1.055, .124, .020, .0028, .006); add(ball, hair, .012, 1.178, .070, .088, .040, .062);
    m.traverse(o => { if (o.isMesh) o.castShadow = true; }); return m;
  },
  start() {
    const L = this.L, b = G.level.b; Object.assign(G, { unarmed: true, light: false, phase: 'kaset', eerie: 1e9, stalk: null, freeze: true }); document.body.classList.add('bare');
    for (const d of b.doors) { d.want = d.t = d.id === 'depo' ? 1 : 0; d.g.rotation.y = d.base + d.dir * 1.75 * d.t; d.jam = 1; } this.L48.visible = true;
    L.forEach((l, i) => { l.k = i === 2 ? 0 : .55; l.on = 1; l.flick = 0; });
    const k = this.k = this.kid(); k.position.set(.25, 0, -5.4); this.run = 0; this.hand = 1; this.beam = 1; this.turn = 7;
    // Kamera: p konumu, a açısı (yaw, pitch, roll); hedefe yumuşakça gider.
    const cam = this.cam = { p: V3(0, 1.14, -1.9), a: [0, -.05, 0], tp: V3(0, 1.14, -1.9), ta: [0, -.05, 0], s: 3 }, go = (x, y, z, yaw, pitch = -.04, roll = 0, s = 3) => { cam.tp.set(x, y, z); cam.ta = [yaw, pitch, roll]; cam.s = s; };
    const kid = (t, d = 2.4) => say('Deniz', t, d), arda = (t, d = 2.4) => say('Arda', t, d); SND.ambient(.32); G.obj('');
    const stand = (x, z, att = .05) => { G.ent.show(x, z); G.ent.mode = 'scene'; G.ent.script = () => att; };
    (async () => {
      await G.wait(.3); SND.stat(.9, .3); G.glitch(.8, .6); await G.wait(1.3); kid('Çekiyor musun?', 1.9); await G.wait(2); arda('Çekiyorum. Kırmızı ışık yanıyor.', 2.6); await G.wait(2.7); kid('Kırk yediye kadar say. Ben saklanacağım.', 3); await G.wait(3);
      // Deniz koridor boyunca koşup depoya girer.
      this.run = 1; SND.laugh(); await G.wait(1.2); go(0, 1.14, -2.4, .12); await G.wait(3.6);
      go(-1.15, 1.12, -2.6, 1.5, -.1, .03, 2.2); await G.wait(1); arda('Kırk dört... kırk beş...', 2.6); await G.wait(1.6); SND.pursuer(9, .5, false, 'tile'); await G.wait(1.1); SND.pursuer(7, .5, false, 'tile', false, true); arda('Kırk altı...', 1.5); await G.wait(1); SND.pursuer(4.5, .6, false, 'tile'); SND.crack(.3, .6); await G.wait(1.1); arda('Kırk yedi.', 1.5); SND.breath(.6); await G.wait(1.7);
      arda('Önüm, arkam, sağım, solum... sobe!', 3.2); G.glitch(.3, .2); stand(.1, -21.9); L[4].k = L[5].k = .1; L[3].k = 0; L[2].k = 0; go(0, 1.14, -4.5, 0, -.03, 0, 2.6); await G.wait(1.7); this.walk = 1; go(0, 1.14, -9.6, 0, -.02, 0, .42); await G.wait(2.3);
      L[3].k = 1.3; SND.flick(); SND.swell(1); await G.wait(1.2); arda('Deniz? Seni gördüm.', 2); await G.wait(1.5); L[3].k = 0; SND.flick(); G.black = .3; await G.wait(.6); stand(-.1, -15.1, .3); await G.wait(.5); L[2].k = 1.1; SND.flick(); SND.sting(.3); await G.wait(.8); arda('Kolların niye uzadı?', 2.2); await G.wait(2.1);
      // Sesi deponun içinden gelir.
      this.walk = 0; go(0, 1.14, -9.9, -.10, -.03, 0, 1.4); SND.hush(.9); await G.wait(1); kid('Arda, ben buradayım.', 2.2); await G.wait(2.4); G.black = .25; SND.flick(); await G.wait(.2);
      stand(0, -15.6); L[1].k = .7; G.ent.script = (t, dt) => { const p = E3.ent.position; if (p.z < -11.2) { p.z += dt * 6; return 0; } return 1; }; SND.scream(.5, 0, 'rage'); G.shake = .7; go(.1, 1.14, -10.2, .1, .05, 0, 5); await G.wait(.95); SND.hit(.7, 0, 'rage'); G.glitch(1, .35); G.punch = 1;
      // Kamera yere düşer: yan yatmış, yalnızca ayaklar ve boş koridor.
      cam.p.y = .8; go(.35, .13, -9.9, .25, .06, 1.42, 9); this.hand = 0; SND.slam(.6); await G.wait(.3); G.ent.hide(); SND.stat(.5, .25); await G.wait(.7); stand(-.25, -12.6, .02); G.ent.script = (t, dt) => { const p = E3.ent.position; p.z += dt * .62; E3.ent.rotation.y = 0; return 0; }; await G.wait(3.4); SND.breath(0); await G.wait(1.2);
      // Biri kamerayı kaldırır. Artık titremiyor ve çok yüksekten bakıyor.
      G.black = .5; G.glitch(.9, .4); SND.stat(.5, .3); await G.wait(.25); k.position.set(.2, 0, -14.6); k.rotation.y = 0; this.run = 0; L[2].k = .55; L[3].k = .4; L[4].k = .25; cam.p.set(0, .5, -10.9); cam.a = [.1, .1, .5]; this.held = 1; go(0, 2.02, -11.2, -.01, -.27, .03, 1.15); SND.crack(.5); await G.wait(3);
      kid('Arda?', 1.6); await G.wait(2); kid('Kamerayı sen mi tutuyorsun?', 2.8); await G.wait(1.4); go(0, 1.92, -12.9, -.01, -.42, .05, .5); SND.swell(1.6); await G.wait(2.2); SND.hush(.8); await G.wait(.5); SND.crack(.6); G.glitch(1, .5); SND.stat(.6, .4); G.black = 9; await G.wait(1.1); G.tapeEnd();
    })();
  },
  camera(C, dt) {
    const c = this.cam; if (!c) return; const t = G.t, f = 1 - Math.exp(-dt * c.s), h = this.hand; if (this.walk) c.p.lerp(c.tp, 1 - Math.exp(-dt * c.s * .5)); else c.p.lerp(c.tp, f); for (let i = 0; i < 3; i++) c.a[i] += (c.ta[i] - c.a[i]) * f;
    const st = this.walk ? Math.abs(Math.sin(t * 5.2)) * .03 : 0; C.position.set(c.p.x + Math.sin(t * 1.3) * .012 * h + (this.walk ? Math.sin(t * 5.2) * .016 : 0), c.p.y + Math.sin(t * 1.9) * .010 * h + st, c.p.z);
    C.rotation.set(c.a[1] + (Math.sin(t * 1.7) * .012 + Math.sin(t * 4.3) * .005) * h, c.a[0] + (Math.sin(t * 1.1) * .018 + Math.sin(t * 3.7) * .006) * h, c.a[2] + Math.sin(t * .9) * .012 * h); G.pos.set(c.p.x, 0, c.p.z); G.yaw = c.a[0]; G.pitch = c.a[1];
  },
  update(dt) {
    const c = E3.cam, k = this.k, F = E3.flash, fd = G.fwd(); F.position.copy(c.position); if (this.held) F.position.addScaledVector(fd, 1.15); F.position.y += .05; F.target.position.copy(c.position).add(fd); F.target.updateMatrixWorld(); const far = G.ray(c.position, fd, 16); this.ad = TEX.lerp(this.ad ?? 1, TEX.clamp(Math.pow(far / 7, 1.3), .05, 1), .15); F.intensity = G.black > 0 ? 0 : 46 * this.ad * (1 + Math.sin(G.t * 31) * .03); E3.bounce.position.copy(c.position); E3.bounce.position.y += .25; E3.bounce.intensity = this.held ? 1.7 : .2;
    const s = document.getElementById('vhsT'); if (s) { const q = (G.clock | 0) % 86400, z = n => String(n | 0).padStart(2, '0'); s.textContent = `17.10.2004  ${z(q / 3600)}.${z(q / 60 % 60)}.${z(q % 60)}`; }
    if (k && this.run) { this.run += dt; const p = k.position; if (p.z > -20.9) { p.z -= dt * 3.7; k.rotation.y = Math.PI; } else { p.x += dt * 3; k.rotation.y = Math.PI / 2; if (p.x > 4.5) { this.run = 0; p.z = -60; } } p.y = Math.abs(Math.sin(this.run * 9)) * .05; k.rotation.z = Math.sin(this.run * 9) * .06; }
    else if (k) { k.position.y = 0; k.rotation.z = Math.sin(G.t * 1.2) * .012; }
    // Kamerayı tutan: pençeleri kadrajın iki yanından görünür.
    if (this.held) { if (G.ent.mode !== 'scene' || !this.holder) { this.holder = 1; G.ent.show(c.position.x, c.position.z); E3.ent.userData.armsOnly(true); G.ent.mode = 'scene'; G.ent.script = () => { E3.ent.userData.grab = .75; return 1; }; } const e = E3.ent; e.rotation.set(0, c.rotation.y + Math.PI, 0); e.position.set(c.position.x + fd.x * .06, c.position.y - 1.54, c.position.z + fd.z * .06); }
  },
});
