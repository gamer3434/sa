'use strict';
// Yoğun korku: mekânın oyuncuyu adım adım kuşattığı olaylar ve hikâye tuzakları.
// Hepsi G.haunt havuzuna eklenir; hiçbiri öldürmez, yaratık yalnızca görülebilen ve ayakta durulabilen yerlerde çıkar.
{
  const H = G.haunts, side = G.side, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, off = () => G.ent.mode === 'off';
  const free = () => G.state === 'play' && !G.freeze && !G.dying && !G.chasing && off() && !G.attack.now, pick = a => a[Math.random() * a.length | 0];
  const slap = (pan, v = .7) => { SND.n({ f: 1900, f2: 240, d: .11, v, pan, r: .5 }); SND.o({ f: 150, f2: 48, d: .16, v: v * .8, pan, r: .4 }); };
  // Kaçacak yeri ya da ışığı olmayan oyuncuya ölümcül saldırı gelmez.
  const aman = s => { G.aman = G.t + s; G.attack.cool = Math.max(G.attack.cool, s); };
  const shake = (a, p = 0) => { if (!calm) { G.shake = Math.max(G.shake, a); G.punch = Math.max(G.punch || 0, p); } };
  // ---- Duvarda beliren izler ve yazılar ----
  const marks = []; let mi = 0;
  const mark = (map, w, h) => {
    let m = marks[mi = (mi + 1) % 12]; if (!m) { m = marks[mi] = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .42, color: new THREE.Color(1.7, 1.25, 1.2), emissive: 0x8a0b07, polygonOffset: true, polygonOffsetFactor: -4 })); m.receiveShadow = true; m.visible = false; }
    if (m.parent !== E3.scene) E3.scene.add(m); if (m.material.map !== map) { m.material.map = m.material.emissiveMap = map; m.material.needsUpdate = true; } m.material.opacity = 1; m.scale.set(w, h, 1); m.rotation.z = 0; m.visible = true; m.life = 40; return m;
  };
  const ink = t => artTex('kan' + t, 1024, 384, (g, W, h) => {
    g.clearRect(0, 0, W, h); g.textAlign = 'center'; g.font = '600 230px Caveat'; const s = Math.min(1, W * .9 / g.measureText(t).width); g.save(); g.translate(W / 2, 220); g.scale(s, 1);
    for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(${96 + i * 14},${8 + i},6,.62)`; g.fillText(t, (Math.random() - .5) * 9, (Math.random() - .5) * 9); } g.restore();
    const d = g.getImageData(0, 0, W, h).data; for (let i = 0; i < 46; i++) { const x = Math.random() * W | 0; let y = h - 1; while (y > 0 && d[(y * W + x) * 4 + 3] < 120) y--; if (y < 40) continue; const l = 14 + Math.random() * 120; g.fillStyle = 'rgba(104,9,7,.8)'; g.fillRect(x, y - 4, 2 + Math.random() * 3, l); g.beginPath(); g.arc(x + 2, y - 4 + l, 3.4, 0, 7); g.fill(); }
  });
  // Oyuncunun önünde, yanındaki düz duvarın bir noktası. Kapı boşluğuna ve dolap arkasına denk gelmez.
  const wallAt = (dir, ahead, y, half = .2, along) => {
    const f = G.fwd().setY(0).normalize(), t = along || (Math.abs(dir.x) ? V3(0, 0, Math.sign(f.z) || 1) : V3(Math.sign(f.x) || 1, 0, 0)), ds = [];
    for (const e of [-half, 0, half]) { const o = V3(G.pos.x, G.pos.y + y, G.pos.z).addScaledVector(t, ahead + e); if (G.ray(V3(G.pos.x, o.y, G.pos.z), t, 12) < ahead + Math.abs(e)) return null; const a = G.ray(o, dir, 4.5), b = G.ray(o, dir, 4.5, false); if (a > 4.4 || b < a - .01) return null; ds.push(a); }
    if (Math.max(...ds) - Math.min(...ds) > .012) return null; const d = ds[1], p = V3(G.pos.x, G.pos.y + y, G.pos.z).addScaledVector(t, ahead).addScaledVector(dir, d - .012);
    const solid = G.level.b.doors.some(k => Math.hypot(k.pos.x - p.x, k.pos.z - p.z) < .75 + half); return solid ? null : { p, ry: Math.atan2(-dir.x, -dir.z), d };
  };
  const DIRS = [V3(1, 0, 0), V3(-1, 0, 0), V3(0, 0, 1), V3(0, 0, -1)], across = () => { const f = G.fwd(); return DIRS.filter(d => Math.abs(d.x * f.x + d.z * f.z) < .72).sort(() => Math.random() - .5); };
  const put = (w, map, a, b) => { const m = mark(map, a, b); m.position.copy(w.p); m.rotation.set(0, w.ry, 0); return m; };
  const write = (t, reach = [2.6, 2, 3.4, 1.5]) => { for (const dir of across()) for (const a of reach) { const w = wallAt(dir, a, 1.55, .6); if (w && w.d > .7) { put(w, ink(t), 1.5, .56); return w; } } return null; };
  // Tam karşıdaki duvar; olmazsa yanlardaki.
  const face = t => { const f = G.fwd(), dir = [...DIRS].sort((a, b) => b.x * f.x + b.z * f.z - a.x * f.x - a.z * f.z)[0], al = V3(dir.z, 0, -dir.x); for (const a of [0, .5, 1, 1.6, 2.2]) for (const s of [1, -1]) { const w = wallAt(dir, a, 1.6, .6, al.clone().multiplyScalar(s)); if (w && w.d > .8) { put(w, ink(t), 1.5, .56); return w; } } return write(t, [2, 1.4, 2.8, 1, .4]); };
  G.yaz = write;
  // Kanlı eller duvarda sana doğru yürür.
  H.eller = () => {
    const tex = TX['bloody-palm']; if (!tex) return false;
    for (const dir of across()) { const spots = []; for (let i = 0; i < 9; i++) { const w = wallAt(dir, 5.4 - i * .6, 1.05 + (i % 2) * .5 + Math.random() * .2, .14); if (w && w.d < 3) spots.push(w); } if (spots.length < 5) continue;
      SND.hush(.5); spots.forEach((w, i) => G.after(.3 + i * .27 - i * i * .008, () => { if (G.chasing) return; const m = put(w, tex, .30, .48); m.rotation.z = (Math.random() - .5) * .7; slap(side(w.p), .35 + .5 * i / spots.length); shake(.05 + .02 * i); G.fear = Math.max(G.fear, .3 + .07 * i); }));
      G.after(.7 + spots.length * .24, () => { if (!free()) return; G.dread = 1; SND.breath(side(spots.at(-1).p)); }); return true; }
    return false;
  };
  // Yazı, fener tekleyince belirir. Arkana dönersen kapının ağzında olabilir.
  const SOZ = ['ARKANDA', 'ARDA', 'GİTME', 'SAYIYORUM', 'BENİ ÇİZDİN', 'YALNIZ DEĞİLSİN'];
  let soz = 0;
  H.yazi = () => { const t = SOZ[soz % SOZ.length]; if (!write(t)) return false; soz++; const back = t === 'ARKANDA'; G.black = .32; SND.flick(); SND.whisper(0); G.after(.34, () => { SND.sting(.34); G.fear = 1; if (back) arkada(6); }); return true; };
  // Oyuncu belirli süre içinde arkasını dönerse
  const arkada = s => { const y0 = G.yaw, t0 = G.t, look = () => { if (!free() || G.t - t0 > s) return; const d = Math.abs(Math.atan2(Math.sin(G.yaw - y0), Math.cos(G.yaw - y0))); if (d > 1.9) { const a = G.perch(1.5, 8); if (a) { G.apparition(a.x, a.z, G.pos.y, { duration: .36, window: .6, volume: .48, cry: 'shriek' }); return; } } G.after(.08, look); }; look(); };
  // Her karanlıkta biraz daha yakın.
  H.yaklas = () => {
    const a = G.perch(5.5, 15); if (!a) return false; let i = 0, next = 1.15, end = 0; SND.hush(.8); G.black = .3; SND.flick(); SND.swell(3);
    G.after(.2, () => { if (!free()) return; G.scare(a.x, a.z, G.pos.y, t => {
      const e = E3.ent.position; if (G.freeze || G.chasing) return G.ent.vanish(true);
      if (end) { if (t > end) { G.ent.vanish(true); G.black = calm ? .12 : .4; G.fear = 1; SND.breath(pick([-.7, .7])); } return 1; }
      if (t > next) {
        const dx = e.x - G.pos.x, dz = e.z - G.pos.z, d = Math.hypot(dx, dz), last = ++i > 3 || d < 2.6, k = last ? 1.02 / d : Math.max(.52, 1.9 / d), x = G.pos.x + dx * k, z = G.pos.z + dz * k, p = V3(x, G.pos.y, z); collide(p, .22);
        // Bakmıyorsa ya da orada durulamıyorsa iz bırakmadan gider.
        if (Math.hypot(p.x - x, p.z - z) > .12 || G.ang(G.ent.head()) > 1 || !G.sees(G.ent.head())) { G.ent.vanish(true); G.black = .25; G.after(.5, () => SND.breath(pick([-.85, .85]))); return; }
        G.black = calm ? .1 : .2; SND.flick(); e.set(x, G.pos.y, z); G.ent.face(); next = t + [.9, .7, .55, .5][i] || .5; SND.crack(.3 + .12 * i, side(e)); SND.pursuer(Math.max(1, d * k), side(e), false, G.level.step); G.fear = Math.max(G.fear, .4 + .2 * i);
        if (last) { end = t + .5; G.black = .05; SND.hit(calm ? .5 : 1, side(e), 'shriek'); shake(.8, 1); if (!calm) G.glitch(.25, .25); if (G.touch) navigator.vibrate?.([90, 30, 280]); }
      }
      return .08 + .12 * i; }); });
    return true;
  };
  // Sen yürüdükçe arkanda yürür, durunca bir adım fazla atar.
  H.adimlar = () => {
    if (Math.hypot(G.vel.x, G.vel.z) < .6) return false; let n = 0, still = 0; SND.hush(.6); const pan = pick([-.25, .25]);
    const f = () => { if (!free()) return; const v = Math.hypot(G.vel.x, G.vel.z); if (v < .3) { if (!still++) { G.after(.34, () => SND.pursuer(1.6, pan, false, G.level.step)); G.after(1, () => { SND.breath(pan * 3); if (!calm) G.dread = 1; G.fear = 1; }); } return; } SND.pursuer(Math.max(1.3, 6.5 - n * .5), pan, n > 7, G.level.step); G.fear = Math.max(G.fear, .2 + n * .07); if (++n < 13) G.after(n > 7 ? .3 : .52, f); else { SND.scream(.35, pan, 'rage'); shake(.3); G.stut = calm ? .2 : 1.2; arkada(4); } };
    G.after(.5, f); return true;
  };
  // Bütün ışıklar ölür, bir şey etrafında döner.
  H.karanlik = () => {
    if (G.unarmed) return false; const L = G.level.b.lamps.filter(l => l.on * l.k > .2); aman(6); SND.slam(.75, 0); SND.hush(1.5); for (const l of L) l.off = 1; G.black = calm ? .8 : 2.6; shake(.25); G.fear = 1;
    for (let i = 0; i < 9; i++) G.after(.5 + i * .27, () => { if (!G.chasing) SND.pursuer(3.4 - i * .27, Math.sin(i * .95), false, G.level.step); });
    G.after(1.5, () => SND.whisper(-.9)); G.after(2.75, () => { if (!G.chasing) SND.breath(.1); G.stut = calm ? .2 : 1.1; }); G.after(3.9, () => { for (const l of L) l.off = 0; SND.flick(); if (!free()) return; if (!write(pick(['BULDUM', 'ÖNÜM ARKAM', 'SIRA SENDE']))) return; SND.sting(.4); });
    return true;
  };
  // Çıplak gözle görünmez, kameranın ekranında durur. Kamerayı indirince orada olabilir.
  H.ekranda = () => {
    if (!G.cam || G.camT < .9) return false; const a = G.perch(2.6, 11, .42); if (!a) return false; SND.stat(.5, .22); G.glitch(.4, .25);
    G.scare(a.x, a.z, G.pos.y, t => { E3.ent.visible = false; G.entNv = true; G.ent.face(); G.fear = Math.max(G.fear, .6); if (Math.random() < .03) G.glitch(.3, .1); const low = !G.cam, done = low || t > 5 || G.freeze || G.chasing; if (!done) return 0; G.entNv = false; G.ent.vanish(true); SND.stat(.25, .25); if (low && Math.random() < .6 && G.sees(V3(a.x, G.pos.y + 1.6, a.z))) { G.apparition(a.x, a.z, G.pos.y, { duration: .34, window: .7, volume: .5, cry: 'rage' }); return; } SND.breath(pick([-.8, .8])); }); E3.ent.visible = false; return true;
  };
  // Belgeyi indirince: okurken yaklaşmış.
  const quiet = ['dosya', 'gunluk', 'defter', 'onceki_ziyaret', 'b3_ani_kapi']; let belge = 0; const doc = G.doc;
  G.doc = async id => { const fresh = !G.docs.includes(id); await doc(id); if (!fresh || quiet.includes(id) || G.t < belge || G.phase === 'final' || G.unarmed || Math.random() > .6) return; G.after(.35, () => { if (!free()) return; belge = G.t + 35; const a = G.perch(1.5, 7, 1.1); if (a && Math.random() < .6) { G.black = .25; SND.flick(); G.apparition(a.x, a.z, G.pos.y, { delay: .2, duration: .36, window: 2.4, volume: .48, cry: 'shriek' }); } else { SND.hush(.5); G.dread = 1; G.after(.5, () => { SND.breath(pick([-.9, .9])); arkada(4); }); } }); };
  // ---- Hikâye tuzağı ---- Kapı arkandan kapanır, ışık gider, duvarda yazı belirir, kapıda o vardır.
  G.tuzak = (id, text) => {
    const d = door(id); if (!d || !free() || d.jam) return false; const L = G.level.b.lamps.filter(l => l.on * l.k > .2 && Math.hypot(l.pos.x - G.pos.x, l.pos.z - G.pos.z) < 9), sp = d.speed, k = d.ax === 'x', P = () => side(d.pos);
    aman(9); d.jam = 1; d.want = 0; d.speed = 9; SND.slam(1, P()); shake(.4); G.fear = 1; G.after(.35, () => { for (const l of L) l.off = 1; G.black = calm ? .7 : 1.9; SND.flick(); SND.locked(); });
    for (let i = 0; i < 6; i++) G.after(.9 + i * .25, () => slap(P(), .4 + i * .09)); G.after(1.5, () => SND.whisper(-P()));
    G.after(2.4, () => { for (const l of L) { l.off = 0; } SND.flick(); if (face(text)) SND.sting(.45); G.stut = calm ? .2 : .9; });
    G.after(4.3, () => { SND.sample('handle', .8, P(), .8, .4); d.speed = .22; d.want = .22; SND.creak(.4, P()); });
    G.after(5.7, () => { d.speed = 7; d.want = 1; SND.slam(.8, P()); G.after(.4, () => { d.jam = 0; d.speed = sp; }); if (!free()) return; const s = k ? Math.sign(G.pos.z - d.pos.z) : Math.sign(G.pos.x - d.pos.x); G.apparition(d.pos.x + (k ? 0 : s * .5), d.pos.z + (k ? s * .5 : 0), G.pos.y, { delay: .12, duration: .4, window: 2.6, volume: .5, cry: 'rage' }); });
    return true;
  };
  // Duvar izleri bölüm değişince kalkar, zamanla solar.
  G.korku = { tick(dt) { for (const m of marks) if (m && m.visible) { m.life -= dt; m.material.opacity = Math.min(1, m.life / 5); if (m.life <= 0) m.visible = false; } }, reset() { for (const m of marks) if (m) m.visible = false; belge = soz = 0; } };
}
