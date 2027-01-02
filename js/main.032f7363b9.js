'use strict';
// Akış, arayüz, girişler
{
  const show = (i, v = true) => { $(i).hidden = !v; if (i === 'menu') syncMusic(); }, UI = ['phone', 'doc', 'arch', 'choice', 'lock', 'pause', 'set', 'cred']; let tok = 0, resolveUI = null, prev = 'play';
  const lockP = () => { if (G.touch || !document.body.requestPointerLock) return; try { const p = $('c').requestPointerLock(); p && p.catch && p.catch(() => { }); } catch (e) { } }, unlockP = () => { if (document.pointerLockElement) document.exitPointerLock(); };
  let held = false; const enter = s => { G.state = s; document.body.classList.toggle('kaset', G.chapter === 'kaset' && ['play', 'pause'].includes(s)); SND.state(s); DIALOGUE.state(s); if (s !== 'play') { held = false; stopRun(); for (const pointerId of Object.keys(ptr)) upP({pointerId}); } G.keys = {}; G.mv = { x: 0, y: 0 }; if (s !== 'play') unlockP(); $('hud').hidden = ['menu', 'load', 'mail', 'end', 'off'].includes(s); $('touch').hidden = !(G.touch && s === 'play'); }, resume = () => { for (const u of UI) show(u, false); enter('play'); lockP(); };
  // ---- Hikâye API ----
  G.wait = s => { const k = tok; return new Promise(r => G.timers.push({ t: s, f: () => k === tok && r() })); }; G.after = (t, f) => G.timers.push({ t, f });
  G.say = (who, text, dur = 3, kid) => { G.subs.push({ who, text, dur, kid }); }; G.obj = t => { $('obj').textContent = t; }; let nT = 0; G.note = (t, d = 3) => { $('note').textContent = t; $('note').classList.add('on'); nT = d; };
  G.glitch = (a, d) => { G.glitchA = Math.max(G.glitchA, a); G.glitchT = d; }; G.act = a => G.acts.push(a); G.anom = a => { if (!G.ev.includes(a.id)) G.anoms.push({ p: 0, ...a }); };
  G.nvText = (t, x, y, z, w, ry, id, name) => { const m = G.level.b.text(t, x, y, z, w, w * .28, ry, { px: 1024, color: '#fff', font: 'Caveat', size: 150, m: { emissive: 0xffffff, emissiveIntensity: .5 } }); m.visible = false; G.level.nv.push(m); G.anom({ id, name, pos: V3(x, y, z), dist: 7 }); };
  G.nvKid = (x, z, id, name, ry) => { const s = p => { const u = SDF.un, c = SDF.cap; let d = u(c(p, [0, .5, 0], [0, .86, 0], .12, .10), c(p, [-.05, .5, 0], [-.07, .02, 0], .06, .04), .04); d = u(d, c(p, [.05, .5, 0], [.07, .02, 0], .06, .04), .04); d = u(d, c(p, [-.13, .86, 0], [-.18, .45, .03], .04, .03), .05); d = u(d, c(p, [.13, .86, 0], [.18, .45, .03], .04, .03), .05); return u(d, SDF.ell(p, [0, 1.10, .02], [.095, .12, .105]), .04); }; const m = new THREE.Mesh(SDF.mesh(s, [-.28, -.05, -.18], [.28, 1.28, .2], .02, 2), new THREE.MeshStandardMaterial({ color: 0x9aa39a, roughness: 1, emissive: 0x39443c })); for (const e of [-1, 1]) { const q = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 8), new THREE.MeshBasicMaterial({ color: 0 })); q.position.set(e * .036, 1.12, .108); m.add(q); } m.position.set(x, G.level.ground ? G.level.ground(x, z, 0) : 0, z); m.rotation.y = ry; m.visible = false; G.level.b.root.add(m); G.level.nv.push(m); G.anom({ id, name, pos: V3(x, m.position.y + .95, z), dist: 8, onDone() { G.level.nv = G.level.nv.filter(o => o !== m); m.visible = false; SND.laugh(); G.glitch(.7, .4); } }); };
  const paint = id => { const d = DOCS[id], p = $('paper'); p.className = d.hand ? 'hand' : ''; p.innerHTML = d.h; if (d.art) { const c = $('art'); ART[d.art](c.getContext('2d'), c.width, c.height); } };
  G.doc = id => new Promise(r => { const isNew = !G.docs.includes(id); if (isNew) G.docs.push(id); SND.paper(); enter('doc'); show('doc'); paint(id); $('paper').scrollTop = 0; $('paper').focus({preventScroll:true}); const k = tok; resolveUI = () => { resolveUI = null; show('doc', false); if (k !== tok) return; resume(); if (isNew) G.note(DOCS[id].mem ? `Anı bulundu ${MEM()}/3` : 'Belge kaydedildi'); r(); }; }); const closeDoc = () => { if (G.state === 'doc' && resolveUI) { SND.paper(true); resolveUI(); } else if (G.state === 'arch') { SND.paper(true); show('doc', false); show('arch'); $('docX').textContent = 'Kapat'; } };
  $('docX').onclick = e => { e.stopPropagation(); closeDoc(); }; $('doc').onclick = e => { if (e.target.id === 'doc') closeDoc(); };
  let pick = null; G.choice = (q, o) => new Promise(r => { const k = tok; enter('choice'); $('cq').textContent = q; const b = $('copts'); b.textContent = ''; pick = i => { if (i >= o.length || !pick) return; pick = null; SND.click(); show('choice', false); resume(); k === tok && r(i); }; o.forEach((t, i) => { const e = document.createElement('button'); e.textContent = (G.touch ? '' : i + 1 + '. ') + t; e.onclick = () => pick && pick(i); b.append(e); }); show('choice'); });
  let dial = [0, 0, 0], lockR = null; const drawDial = () => { $('dials').innerHTML = dial.map((v, i) => `<div><button data-i="${i}" data-d="1" aria-label="Artır">▲</button><output>${v}</output><button data-i="${i}" data-d="9" aria-label="Azalt">▼</button></div>`).join(''); }; $('dials').onclick = e => { const b = e.target.closest('button'); if (!b) return; dial[b.dataset.i] = (dial[b.dataset.i] + +b.dataset.d) % 10; SND.dial(); b.parentNode.querySelector('output').textContent = dial[b.dataset.i]; }; G.combo = (code, title = '048 numaralı dolap') => new Promise(r => { $('lockT').textContent = title; dial = [0, 0, 0]; SND.dial(); drawDial(); enter('lock'); show('lock'); lockR = v => { if (v) SND.unlock(); lockR = null; show('lock', false); resume(); r(v); }; $('lockGo').onclick = () => { if (!lockR) return; const ok = dial.join('') === code; if (!ok) HINT.wrong(); lockR(ok); }; $('lockX').onclick = () => { if (lockR) { SND.click(); lockR(null); } }; });
  // ---- Bölüm yükleme ----
  const tips = ['Işık Karalama\'yı uzaklaştırır. Fenerini üstünde tut.', 'Bazı yazılar yalnızca kameranın ekranında görünür.', 'Üç anıyı da bulan biri, finalde fazladan bir seçenek görür.', 'Pil azaldığında fener titrer. Yedek pili takmayı unutma.', 'Kamera açıkken koşamazsın.', 'Tavandan toz dökülüyorsa orada durma.', 'Kapı kolu kendiliğinden oynarsa geri çekil ya da eğil.', 'Eğilerek yürürsen ses çıkarmazsın.', 'Takıldıysan ipucu iste. Yolu o gösterir.'];
  const tick = () => new Promise(r => setTimeout(r, 20)), prog = (t, p) => { $('ltxt').textContent = t; $('lbar').firstElementChild.style.width = p * 100 + '%'; };
  const saveState = ch => store.set('save', { ch, docs: G.docs, ev: G.ev, flags: G.flags, spare: G.spare, bat: G.bat, time: G.playTime });
  function tvScene() { if (E3.tvs) return; const s = new THREE.Scene(); s.background = new THREE.Color(0); s.fog = new THREE.FogExp2(0x050a09, .07); const b = new Builder(); b.wall('z', 1.95, -18, 3, [{ c: -4, w: 1.1, type: 'door', dead: 1, transom: 1 }, { c: -10, w: 1.1, type: 'door', dead: 1, transom: 1 }]); b.wall('z', -1.95, -18, 3, [{ c: -7, w: 1.1, type: 'door', dead: 1, transom: 1 }]); b.wall('x', -18, -1.95, 1.95, [{ c: 0, w: 2.4, h: 2.5, sill: .1, type: 'window', glow: 'moonhi', bars: 5 }]); b.floor(-1.95, -18, 1.95, 3, 'floor'); b.ceil(-1.95, -18, 1.95, 3, 'plaster'); P.pipes(b, -1.15, 3, -18); b.lamp(0, 3, -6); b.lamp(0, 3, -13); b.flush(); s.add(b.root); s.add(new THREE.HemisphereLight(0x9fc0bb, 0x3a3226, .25)); for (const z of [-2, -6, -13]) { const l = new THREE.PointLight(0xfff0cc, z === -2 ? 3 : 7, 9, 1.6); l.position.set(0, 2.6, z); s.add(l); } const a = MODELS.arda(); s.add(a); const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: E3.hand.userData.glowTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); gl.scale.setScalar(.7); gl.position.set(-.12, 1.15, .42); a.add(gl); const e = MODELS.shadow(); s.add(e); const cam = new THREE.PerspectiveCamera(50, 4 / 3, .1, 40); let t = 0; E3.tvs = { scene: s, cam, tick(dt) { t += dt; const q = (t % 14) / 14, z = -8.5 + q * 6; a.position.set(.2 + Math.sin(t * 5) * .02, Math.abs(Math.sin(t * 5)) * .03, z); e.position.set(-.35, 0, z - 2.9 + q * 1.5); e.userData.tick(G.t,.53); e.visible = t > 3.2; cam.position.set(.1, 1.75, z + 3.6); cam.rotation.set(-.08, 0, Math.sin(t * .7) * .01); } }; E3.tvs.tick(0); }
  async function load(ch, fresh) {
    const my = ++tok; $('fade').style.transition=''; G.noise=0;G.dying=0; enter('load'); cur=null; el.sub.textContent=''; DIALOGUE.preload(ch); SND.chapter(ch === 'kaset' ? 'okul' : ch); G.stalk = null; SND.ambient(0); SND.tension(0); for (const u of UI) show(u, false); show('load'); show('menu', false); show('mail', false); show('end', false); const tipsNow = ch === 'bolum2' ? CH2.ipuclari : ch === 'bolum3' ? CH3.ipuclari : tips; $('ltip').textContent = ch === 'giris' ? 'Uyarı: Bu oyunda ani yüksek sesler ve yanıp sönen ışıklar var. Kulaklık önerilir.' : tipsNow[Math.random() * tipsNow.length | 0]; $('fade').style.opacity = 1; prog('Hazırlanıyor', .03); await tick(); MODELS.preload(); TEX.init(); await Promise.race([Promise.all(['600 20px Oswald', '600 20px Caveat', '700 20px "Courier Prime"', '20px VT323'].map(f => document.fonts.load(f, 'ĞİŞğış'))), new Promise(r => setTimeout(r, 2500))]).catch(() => { });
    if (!E3.r) { prog('Kamera hazırlanıyor', .08); await tick(); E3.init(); } const def = LEVELS[ch], miss = def.need.filter(n => !TEX.has(n)); for (let i = 0; i < miss.length; i++) { prog('Mekân kuruluyor', .1 + .55 * i / miss.length); await tick(); TEX.get(miss[i]); } if (!E3.hand) { prog('Kamera hazırlanıyor', .68); await MODELS.preload(); E3.models(); }
    if (G.level) { E3.scene.remove(G.level.b.root); G.level.b.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const l of G.level.b.lamps) l.bulb.dispose(); } prog('Işıklar kuruluyor', .75); await tick();
    const L = G.level = def; L.b = new Builder(); L.b.rnd = 4711; L.nv = []; L.up = null; Object.assign(G, { acts: [], anoms: [], zones: [], timers: [], subs: [], items: {}, phase: '', check: null, freeze: false, disturb: 0, selfie: 0, entNv: false, cam: false, camT: 0, light: true, glitchA: 0, stam: 1, tired: false, chasing: false, stalkT: 40, eerie: 12 + Math.random() * 9, dread: 0, clock: L.clock, shake: 0, lag: null, fear: 0, unarmed: false, seated: false, black: 0, tries: 0 }); document.body.classList.remove('bare', 'cine'); $('lids').hidden = true; G.vel.set(0, 0, 0); for (const p of E3.pool) p.userData.l = null; G.ent.hide(); L.build(L.b); L.b.flush(); E3.scene.add(L.b.root); if (ch === 'ev') tvScene(); G.pos.set(L.spawn[0], 0, L.spawn[1]); G.yaw = L.spawn[2]; G.pitch = -.05; if (G.bat < .35) G.bat = .35; if (G.spare < 1) G.spare = 1; $('place').textContent = L.place; G.chapter = ch; if (fresh !== 'menu' && ch !== 'kaset') { if (G.flags.kabus === undefined && ['giris', 'bolum2', 'bolum3'].includes(ch)) G.flags.kabus = G.opt.zor === 'kabus' ? 1 : 0; saveState(ch); $('mCont').disabled = false; }
    G.crouch = false; G.duck = 0; PHONE.begin(ch); HINT.reset(); G.korku.reset(); ambushT = 38; attack.reset(true); prog('Kayıt başlıyor', .9); await tick(); L.start(); if (my !== tok) return; const hold = G.timers; G.timers = []; E3.scene.updateMatrixWorld(true); const nv = L.nv; for (const o of nv) o.visible = true; E3.ent.visible = true; E3.r.compile(E3.scene, E3.cam); if (E3.tvs) E3.r.compile(E3.tvs.scene, E3.tvs.cam); for (const o of nv) o.visible = false; G.player(.016); E3.lights(.016);
    // Yaratığı bir kez görünmeden çiz: ilk korkutmada kare takılmasın.
    { const f = G.fwd(), c = E3.cam.position; attack.warm(c.clone().addScaledVector(f, 2)); E3.ent.position.set(c.x + f.x * 2.5, c.y - 1.5, c.z + f.z * 2.5); for (const p of E3.pool) p.shadow.needsUpdate = true; E3.render(); } attack.reset(); E3.ent.visible = false; for (const p of E3.pool) p.shadow.needsUpdate = true; G.camT = 1; E3.render(); G.camT = 0; E3.render(); prog('Kayıt başlıyor', 1); G.timers = hold;
    show('load', false); $('card').innerHTML = `<h2>${L.card[0]}</h2><p>${L.card[1]}</p>`; $('card').classList.add('on'); enter('play'); SND.opening(); G.freeze = true; await new Promise(r => setTimeout(r, G.fast ? 50 : 1450)); if (my !== tok) return; $('card').classList.remove('on'); $('fade').style.opacity = 0; G.freeze = false; if (!G.touch && !document.pointerLockElement) G.note('Bakmak için ekrana tıkla', 4);
  } G.load = load;
  G.next = ch => { G.freeze = true; $('fade').style.opacity = 1; SND.ambient(0); setTimeout(() => load(ch), 850); };
  G.caught = () => {
    if(G.dying)return;
    DIALOGUE.stop();G.subs.length=0;cur=null;el.sub.textContent='';
    G.tries=(G.tries||0)+1;G.dying=1;G.freeze=true;G.cam=false;G.selfie=0;G.vel.set(0,0,0);
    if(!attack.now)G.ent.room=0;G.ent.mode='hold';G.ent.t=0;G.ent.lit=0;G.ent.script=null;
    // Cut directly to the attacker, even if the player was running away.
    const p=E3.ent.position;
    G.yaw=Math.atan2(G.pos.x-p.x,G.pos.z-p.z);G.pitch=0;G.lag=null;G.camT=0;
    E3.cam.rotation.set(0,G.yaw,0);E3.cam.updateMatrixWorld();
    G.ent.tick(0);
    if(G.touch)navigator.vibrate?.([120,30,420]);SND.rush(.59);SND.sting(.41);SND.scream(.63,0,'rage');
    if(!calm){G.shake=.5;G.glitch(.14,.1);G.punch=1}
    // Ardından gelen ikinci nefes: ağız kapanmadan hemen önce bütün sesler çekilir.
    const end=calm?.42:1.02;G.ent.end=end-.04;
    if(!calm){G.after(.27,()=>{G.shake=.9;G.punch=.8;SND.hit(.7,0,'shriek')});G.after(.46,()=>{SND.crack(.6);G.glitch(.3,.3)});G.after(.72,()=>{SND.hush(.5);SND.crack(.8);G.shake=1})}
    const my = tok; G.after(end,() => {
      if (my !== tok) return;
      G.ent.hide();
      $('fade').style.transition='none'; $('fade').style.opacity=1; SND.blackout();
      G.after(.82,() => { if (my !== tok) return; SND.recover(); G.dying = 0; $('fade').style.transition=''; G.fear = 0; G.vel.set(0, 0, 0); const soft = attack.soft; attack.soft = null; if (soft) { G.pos.copy(soft.p); G.yaw = soft.yaw; G.pitch = 0; G.lag = null; G.stalkT = 60; G.bat = Math.max(.3, G.bat - .15); } else if (G.check) G.check(); else { G.pos.set(G.level.spawn[0], 0, G.level.spawn[1]); G.yaw = 0; G.stalkT = 60; G.bat = Math.max(.3, G.bat - .15); } G.freeze = false; $('fade').style.opacity = 0; HINT.died(); G.say('Arda', 'Kayıt koptu... Hâlâ buradayım.', 2.4); }); }); };
  const docTotal = () => Object.values(DOCS).filter(d => (d.two || 0) === ({ bolum2: 1, bolum3: 2 }[G.chapter] || 0)).length;
  G.finish = id => { $('fade').style.opacity = 1; SND.ambient(0); SND.tension(0); setTimeout(() => { tok++; G.ent.hide(); enter('end'); const f = store.get('ends', []); if (!f.includes(id)) f.push(id); store.set('ends', f); { const o = store.get('kabus', []), ad = ['bolum2', 'bolum3'].includes(G.chapter) ? G.chapter : 'ilk', yeni = G.flags.kabus && G.opt.zor === 'kabus'; if (yeni && !o.includes(ad)) { o.push(ad); store.set('kabus', o); } $('eOdul').hidden = !yeni; $('eOdul').textContent = `Kabus'u bitirdin. Rozet ${o.length}/3. Ana menüde seni bekleyen bir kaset var.`; odul(); } store.set('save', null); $('mCont').disabled = true; $('eName').textContent = ENDS[id][0]; $('eText').textContent = ENDS[id][1]; const two = G.chapter === 'bolum2', three = G.chapter === 'bolum3'; if (two) store.set('son2', id); $('eQ').textContent = three ? CH3.son_sozu : two ? '“BU KEZ KİMSE SAYMIYOR.”' : '“ARDA\'NIN HİKÂYESİ DAHA YENİ BAŞLIYOR...”'; $('eCh2').hidden = three; $('eCh2').textContent = two ? 'Bölüm 3' : 'Bölüm 2'; $('eStat').textContent = `Kaydedilen olay ${G.ev.length}/${three ? CH3.events : two ? CH2.events : 12}. Belgeler ${G.docs.length}/${docTotal()}. Anılar ${MEM()}/3. Bulunan sonlar ${f.length}/${Object.keys(ENDS).length}. Süre ${Math.max(1, Math.round(G.playTime / 60))} dk. Zorluk: ${G.Z.ad}.`; show('end'); G.end = id; }, 1200); }; 
  // ---- Döngü ----
  let last = 0, acc = 0, fc = 0, curAct = null, cur = null, sT = 0; const el = { act: $('act'), sub: $('sub'), tc: $('tc'), bat: $('bat'), sp: $('spare'), tr: $('track'), ring: $('ring'), tn: $('trackn') }, set = (e, t) => { if (e._t !== t) { e._t = t; e.textContent = t; } };
  const los2 = (a, b) => { const m = G.sees; return m(b); };
  G.step = dt => {
    G.t += dt; if (G.state === 'play') {
      if (G.flags.kabus && G.opt.zor !== 'kabus') G.flags.kabus = 0; // Ödül, hikâyeyi baştan sona Kabus'ta bitirene.
      G.playTime += dt; G.clock += dt; for (const t of [...G.timers]) if ((t.t -= dt) <= 0) { G.timers.splice(G.timers.indexOf(t), 1); t.f(); if (G.state !== 'play') return; }
      G.dread = Math.max(0, G.dread - dt);
      G.black = Math.max(0, (G.black || 0) - dt);
      document.body.classList.toggle('cine', !!G.freeze && !G.dying && G.clock - G.level.clock > 2);
      if (!G.freeze && !G.chasing && !cur && !attack.now && G.ent.mode === 'off' && (!G.phase || G.phase === 'foto') && Math.abs(G.vel.x) + Math.abs(G.vel.z) > .5 && (ambushT -= dt * G.Z.sik) <= 0) ambushT = G.ambush() ? 32 + Math.random() * 34 : 3;
      attack.tick(dt, cur);
      if (!G.freeze && !G.chasing && G.ent.mode==='off' && !attack.now && !cur && G.phase !== 'final' && (G.eerie -= dt) <= 0) {
        G.eerie = (12 + Math.random() * 13) / G.Z.olay;
G.haunt();
      }
      G.player(dt); HINT.tick(dt); G.korku.tick(dt);
      const meter = $('energy');
      meter.hidden = G.stam >= .999 && !G.runHeld;
      if (!meter.hidden) {
        meter.firstElementChild.style.transform = 'scaleX(' + G.stam + ')';
        meter.classList.toggle('low', !!G.tired);
      } if (G.ent.mode === 'hold' && !calm) { const k = E3.ent.userData.grab || 0; E3.cam.position.y += .10 * k; E3.cam.rotation.z += .22 * k * Math.sin(G.ent.t * 9); E3.hand.visible = false; E3.beam.visible = false; const fl = E3.flash, cp = E3.cam.position, ry = G.yaw; fl.position.set(cp.x + Math.sin(ry) * .2, cp.y - .42, cp.z + Math.cos(ry) * .2); fl.target.position.set(cp.x - Math.sin(ry), cp.y + .05, cp.z - Math.cos(ry)); fl.target.updateMatrixWorld(); fl.intensity = (3 + 4 * (1 - k)) * (Math.sin(G.ent.t * 61) * Math.sin(G.ent.t * 23) > -.35 ? 1 : .12); E3.cam.updateMatrixWorld(); } if (G.shake > 0) { G.shake -= dt; const k = Math.min(1, G.shake) * .03; E3.cam.rotation.x += (Math.random() - .5) * k; E3.cam.rotation.y += (Math.random() - .5) * k; E3.cam.updateMatrixWorld(); } G.level.update(dt); if (G.state !== 'play') return; G.ent.tick(dt);
      for (const z of [...G.zones]) if (G.pos.x > z.x0 && G.pos.x < z.x1 && G.pos.z > z.z0 && G.pos.z < z.z1 && (!z.when || z.when())) { G.zones.splice(G.zones.indexOf(z), 1); z.fn(); if (G.state !== 'play') return; }
      for (const d of G.level.b.doors) if (d.t !== d.want) { const s = Math.sign(d.want - d.t); d.t += s * dt * d.speed; if ((d.want - d.t) * s <= 0) d.t = d.want; const e = d.t * d.t * (3 - 2 * d.t); d.g.rotation.y = d.base + d.dir * 1.75 * e; d.solid.on = d.t < .4; }
      const f = G.fwd(), o = E3.cam.position; let best = null, bs = 9; const test = (p, r, a) => { const v = p.clone().sub(o), l = v.length(); if (l > r) return;
        // At the exit the player may be looking back at the pursuer.
        if(a.nearby && l<a.nearby && G.sees(p)){best=a;bs=-1;return}
        const an = f.angleTo(v); if (an > (a.sheet ? .55 : l > .9 ? .42 : .55)) return; const s = an + l * .1 - (a.sheet ? .07 : 0); if (s < bs && (!a.fn || G.sees(p))) { bs = s; best = a; } }; if (!G.freeze) { for (const a of G.acts) if (!a.when || a.when()) test(a.pos, a.r || 2.1, a); for (const d of G.level.b.doors) if (!d.jam) { const p = d.pos.clone(); test(p, 2.0, d); if (best !== d) { p.y += .5; test(p, 1.9, d); } } }  curAct = best; const lb = !best ? '' : best.fn ? best.label : best.dead ? best.label || 'Kapı sıkışmış' : best.lock && !G.items[best.lock] ? (best.label || 'Kapı') + ': kilitli' : best.want > .5 ? 'Kapıyı kapat' : (best.label ? best.label + ': aç' : 'Kapıyı aç'); if (el.act._t !== lb) { el.act._t = lb; el.act.textContent = lb; if (lb && !G.touch) el.act.prepend(Object.assign(document.createElement('b'), { textContent: 'E' })); } $('tE').classList.toggle('hot', !!best);
      // kayıt
      let an = null, ab = .30; if (G.camT > .8 && !G.selfie) for (const a of G.anoms) { if (a.when && !a.when()) continue; const p = typeof a.pos === 'function' ? a.pos() : a.pos, d = p.distanceTo(o); if (d > a.dist) continue; const g = G.ang(p); if (g < ab && G.sees(p)) { ab = g; an = a; } } for (const a of G.anoms) if (a !== an) a.p = Math.max(0, a.p - dt * .3); el.tr.hidden = !an; if (an) { const ob = an.p; an.p += dt / 2.2; if (Math.floor(ob * 5) !== Math.floor(an.p * 5)) SND.beep(1500 + an.p * 900); el.ring.style.strokeDasharray = `${an.p * 100} 100`; set(el.tn, 'Kaydediliyor'); if (an.p >= 1) { G.anoms.splice(G.anoms.indexOf(an), 1); G.ev.push(an.id); SND.beep(2600); G.note(`Olay kaydedildi: ${an.name}`, 4); an.onDone && an.onDone(); } }
      if(!an && G.ent.lit>0 && ['chase','stalk'].includes(G.ent.mode)){
        el.tr.hidden=false;
        el.ring.style.strokeDasharray=Math.min(100,G.ent.lit*100/(G.chasing?.83:1.05))+' 100';
        set(el.tn,'Işığı sabit tut');
      }
      const target = Math.max(G.prox || 0, G.chasing ? .85 : 0, G.phase === 'final' ? .8 : 0); G.fear += (target - G.fear) * (1 - Math.exp(-dt * 1.6)); SND.heart(G.fear, dt); SND.respond(dt);
      // altyazı
      if (!cur && G.subs.length) { cur = G.subs.shift(); sT = cur.dur; const g = cur.who === 'Gizemli Ses'; el.sub.className = g ? 'g' : ''; el.sub.innerHTML = '<b></b> <span></span>'; el.sub.firstChild.textContent = cur.who + ':'; const c = el.sub.firstChild.nextElementSibling; c.textContent = cur.text; c.className = g ? 'g' : ''; DIALOGUE.say(cur.text, g, cur.dur); } else if (cur && (sT -= dt) <= 0) { cur = null; el.sub.textContent = ''; }
      if (nT > 0 && (nT -= dt) <= 0) $('note').classList.remove('on'); const s = G.clock | 0; set(el.tc, [s / 3600, s / 60 % 60, s % 60].map(v => String(v | 0).padStart(2, '0')).join(':')); const n = Math.ceil(G.bat * 5); if (el.bat._n !== n) { el.bat._n = n; [...el.bat.children].forEach((c, i) => c.className = i < n ? '' : 'o'); el.bat.classList.toggle('lo', n < 2); } set(el.sp, 'x' + G.spare); $('tC').classList.toggle('on', G.cam); $('tX').classList.toggle('on', !!G.crouch); $('tF').classList.toggle('on', G.light);
    } if (G.glitchT > 0) G.glitchT -= dt; else G.glitchA = Math.max(0, G.glitchA - dt * 3); if (E3.r) E3.mTv.uniforms.t.value = G.t % 100;
  };
  // One actor in world space. Hiding, zooming and turning never move her with the camera.
  G.scare=(x,z,y,action)=>{
    if(G.state!=='play'||G.dying||G.chasing)return;
    G.ent.show(x,z,y);
    G.ent.mode='scene';G.ent.script=action;
  };
  // Wait offscreen for a clear sightline. The first visible frame owns the sound.
  G.apparition=(x,z,y,{duration,window,delay=0,cry,volume,pan=0,allowed,depart})=>{
    if(G.state!=='play'||G.dying||G.chasing)return;
    let start,landing,moved;
    G.scare(x,z,y,t=>{
      if(allowed&&!allowed())return G.ent.vanish(true);
      if(start===undefined){
        if(t<delay)return;
        if(t>window){
          // Oyuncu bakmadıysa boşlukta belirmez: gördüğü en yakın kapı ağzına geçer, yoksa sessizce vazgeçer.
          const a=!moved&&!G.freeze&&G.perch(1.6,6.5);moved=1;
          if(!a)return G.ent.vanish(true);
          x=a.x;z=a.z;y=G.pos.y;E3.ent.position.set(x,y,z);window=t+.6;
          E3.cam.updateMatrixWorld();
        }
        const head=G.ent.head(), frame=head.clone().project(E3.cam);
        if(frame.z<0||frame.z>1||Math.abs(frame.x)>.85||Math.abs(frame.y)>.94||!G.sees(head)){if(t>window)G.ent.vanish(true);return}
        start=t;E3.ent.visible=true;
        // Commit to a world-space landing point so the player can dodge.
        const dx=x-G.pos.x,dz=z-G.pos.z,d=Math.hypot(dx,dz);
        const stop=Math.min(d,calm?1.12:.66)/Math.max(d,.001);
        landing=V3(G.pos.x+dx*stop,y+.095,G.pos.z+dz*stop);
        SND.hit(calm?volume:Math.min(1,volume*2.1),pan,cry||'rage');if(G.touch)navigator.vibrate?.([90,40,260]);
        if(!calm){G.shake=.5;G.glitch(.16,.12);G.punch=1}
      }
      if(t-start>=duration){
        G.ent.vanish(true);
        G.black=calm?.12:.3;G.fear=1;
        if(depart)depart();
        return;
      }
      const f=THREE.MathUtils.smootherstep((t-start)/duration,0,calm?.77:.42);
      const p=E3.ent.position;
      p.set(x,y,z).lerp(landing,f);
      p.y+=(calm?.025:.118)*Math.sin(Math.PI*f);
      G.ent.face();
      return .12+.88*Math.min(1,(t-start)/duration*1.15);
    });
    E3.ent.visible=false;
  };
  // Yazılı sahnelerin arasındaki belirsiz tehdit. Çoğu zaman yalnızca uzakta durur, bazen üstüne atılır.
  // Durabileceği yerler: kapı ağızları ve koridorun yazılı noktaları. Boşlukta ya da eşyanın içinde çıkmaz.
  G.perch=(near,farthest,cone=.5)=>{
    const spots=[],add=(x,z,door)=>{
      const d=Math.hypot(x-G.pos.x,z-G.pos.z);if(d<near||d>farthest)return;
      const p=V3(x,G.pos.y,z);collide(p,.3);if(Math.hypot(p.x-x,p.z-z)>.12)return;
      const h=V3(x,G.pos.y+1.6,z),a=G.ang(h);if(a>cone||!G.sees(h))return;
      spots.push({x,z,door,s:a+d*.05-(door?.25:0)});
    };
    for(const d of G.level.b.doors){
      if(Math.abs(d.pos.y-1.1-G.pos.y)>.6)continue;
      const k=d.ax==='x',side=k?Math.sign(G.pos.z-d.pos.z):Math.sign(G.pos.x-d.pos.x);
      add(d.pos.x+(k?0:side*.5),d.pos.z+(k?side*.5:0),d);
    }
    for(const [x,z,y=0] of G.stalk||[])if(Math.abs(y-G.pos.y)<.5)add(x,z);
    return spots.sort((a,b)=>a.s-b.s)[0];
  };
  // Yazılı sahnelerin arasındaki belirsiz tehdit: önce bir kapı ses verir, ışık gider, sonra orada durur ya da üstüne atılır.
  const side=p=>{const x=p.x-G.pos.x,z=p.z-G.pos.z;return TEX.clamp((x*Math.cos(G.yaw)-z*Math.sin(G.yaw))/Math.max(1,Math.hypot(x,z)),-1,1)};
  // Mekânın kendisi oyuncuyla oynar. Her olay gerçek bir lambaya, kapıya ya da oyuncunun arkasına bağlıdır.
  let lastHaunt='';
  const haunts={
    // Uzaktaki lambadan başlayıp oyuncuya doğru sırayla söner.
    isik(){
      const a=G.level.b.lamps.filter(l=>l.on*l.k>.3&&Math.abs(l.pos.y-3-G.pos.y)<2).map(l=>({l,d:Math.hypot(l.pos.x-G.pos.x,l.pos.z-G.pos.z)})).filter(o=>o.d<32).sort((p,q)=>q.d-p.d).slice(0,6);
      if(a.length<2)return false;
      a.forEach(({l,d},i)=>G.after(.1+i*.34,()=>{l.off=1;SND.slam(.10+.30/(1+d*.25),side(l.pos));SND.flick()}));
      const end=.1+a.length*.34;
      G.after(end+.35,()=>{G.dread=1;SND.breath(-.1)});
      a.forEach(({l},i)=>G.after(end+1.5+i*.09,()=>{l.off=0;SND.flick()}));
      return true;
    },
    fener(){
      if(!G.light||G.unarmed||G.bat<=0)return false;
      G.stut=1.5;SND.flick();G.after(.5,()=>SND.flick());G.after(.9,()=>{SND.flick();SND.eerie(Math.random()<.5?-.9:.9)});return true;
    },
    kapi(){
      const d=G.level.b.doors.filter(d=>d.want===0&&d.t===0&&!d.lock&&!d.jam&&!d.dead&&!d.onLocked).map(d=>({d,l:Math.hypot(d.pos.x-G.pos.x,d.pos.z-G.pos.z)})).filter(o=>o.l>2.5&&o.l<11).sort((a,b)=>a.l-b.l)[0]?.d;
      if(!d)return false;
      const sp=d.speed;d.speed=.16;d.want=.24;SND.creak(.3,side(d.pos));G.after(2,()=>{d.speed=sp;SND.breath(side(d.pos))});return true;
    },
    ses(){const p=Math.random()<.5?-.9:.9;if(!SND.eerie(p)){SND.creak(.14,p);G.after(1.35,()=>SND.slam(.19,-p))}return true},
    nefes(){SND.breath(Math.random()<.5?-.8:.8);if(!calm)G.dread=1;G.fear=Math.max(G.fear,.55);return true},
  };
  G.haunts=haunts;G.side=side;
  G.haunt=name=>{
    const order=name?[name]:Object.keys(haunts).filter(k=>k!==lastHaunt).map(k=>[k,Math.random()+(['fener','nefes','ses'].includes(k)?.4:0)]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]);
    for(const k of order)if(haunts[k]()){lastHaunt=k;return k}
    return null;
  };
  let ambushT=38;
  // ---- Pusu saldırıları: tavandan inme ve kapı aralığından uzanma ----
  // Önce haber verirler. Zamanında uzaklaşmayanı yakalarlar; kaçanın feneri sarsılır. Kovalama başlarsa hemen geri çekilirler.
  const attack=G.attack={
    now:null,cool:26,seen:{},
    parts(){
      if(this.fx)return this.fx;
      const g=new THREE.Group(),n=22;
      const geo=new THREE.TetrahedronGeometry(.04,0),chunks=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0x8b887a,roughness:1,flatShading:true}),n);chunks.frustumCulled=false;
      const pos=new Float32Array(90*3),pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
      const dust=new THREE.Points(pg,new THREE.PointsMaterial({color:0x6b6758,size:.015,transparent:true,opacity:.5,depthWrite:false}));dust.frustumCulled=false;
      const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');
      const blob=(r,j,fill)=>{q.beginPath();for(let i=0;i<34;i++){const a=i/34*Math.PI*2,R=r*(1-j*Math.random());q.lineTo(128+Math.cos(a)*R,128+Math.sin(a)*R)}q.closePath();q.fillStyle=fill;q.fill()};
      blob(120,.3,'rgba(17,16,12,.8)');blob(104,.28,'#070604');blob(92,.25,'#000');
      q.strokeStyle='rgba(8,7,5,.85)';for(let i=0;i<11;i++){let a=Math.random()*6.3,r=84;q.lineWidth=1+Math.random()*2.4;q.beginPath();q.moveTo(128+Math.cos(a)*r,128+Math.sin(a)*r);while(r<124){r+=9;a+=(Math.random()-.5)*.3;q.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}q.stroke()}
      const hole=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({color:0x0c0c0c,map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));hole.rotation.x=Math.PI/2;
      g.add(chunks,dust,hole);E3.scene.add(g);
      return this.fx={g,chunks,dust,hole,n,c:Array.from({length:n},()=>({p:V3(),v:V3(),r:V3(),s:0})),d:Array.from({length:90},()=>({v:0,x:0,z:0})),life:0,floor:0};
    },
    warm(p){const f=this.parts();f.g.visible=f.hole.visible=f.chunks.visible=f.dust.visible=true;f.hole.position.copy(p);this.fall(p,0,1)},
    reset(all){
      this.soft=null;
      if(this.now&&this.now.end)this.now.end(true);this.now=null;
      if(this.fx){this.fx.life=0;this.fx.chunks.visible=this.fx.dust.visible=this.fx.hole.visible=false}
      if(all){this.cool=26;this.seen={};this.turn=0}
    },
    // Sıva tozu, istenirse iri parçalarla birlikte.
    fall(p,floor,big){
      const f=this.parts(),a=f.dust.geometry.attributes.position;f.life=2.6;f.floor=floor+.02;f.dust.visible=true;f.chunks.visible=!!big;
      f.d.forEach((d,i)=>{const r=Math.sqrt(Math.random())*(big?.6:.3),t=Math.random()*6.3;a.setXYZ(i,p.x+Math.cos(t)*r,p.y-.03-Math.random()*.25,p.z+Math.sin(t)*r);d.v=.2+Math.random()*1.5;d.x=(Math.random()-.5)*.35;d.z=(Math.random()-.5)*.35});
      if(big)for(const k of f.c){const r=.2+Math.random()*.45,t=Math.random()*6.3;k.p.set(p.x+Math.cos(t)*r,p.y-.05,p.z+Math.sin(t)*r);k.v.set(Math.cos(t)*(.3+Math.random()),-Math.random()*1.5,Math.sin(t)*(.3+Math.random()));k.r.set(Math.random()*9,Math.random()*9,0);k.s=.35+Math.random()*1.1}
      this.dust(0);
    },
    dust(dt){
      const f=this.fx;if(!f||f.life<=0)return;f.life-=dt;
      const a=f.dust.geometry.attributes.position;
      f.d.forEach((d,i)=>{const y=a.getY(i);if(y>f.floor){d.v=Math.min(2.6,d.v+dt*1.6);a.setXYZ(i,a.getX(i)+d.x*dt,Math.max(f.floor,y-d.v*dt),a.getZ(i)+d.z*dt)}});
      a.needsUpdate=true;f.dust.material.opacity=.5*Math.min(1,f.life/.8);
      if(f.chunks.visible){const o=this.o||=new THREE.Object3D();f.c.forEach((k,i)=>{if(k.p.y>f.floor+.01||k.v.y>0){k.v.y-=9.8*dt;k.p.addScaledVector(k.v,dt);if(k.p.y<=f.floor){k.p.y=f.floor;if(k.v.y<-2)k.v.set(k.v.x*.4,-k.v.y*.22,k.v.z*.4);else k.v.set(0,0,0)}o.rotation.set(k.r.x*=1+dt,k.r.y,0)}else o.rotation.set(k.r.x,k.r.y,0);o.position.copy(k.p);o.scale.setScalar(k.s);o.updateMatrix();f.chunks.setMatrixAt(i,o.matrix)});f.chunks.instanceMatrix.needsUpdate=true}
      if(f.life<=0)f.dust.visible=false;
    },
    free(){return G.state==='play'&&!G.freeze&&!G.dying&&!G.chasing&&!G.seated&&G.ent.mode==='off'},
    roof(x,z){
      let y=null;for(const c of G.level.b.ceils||[])if(x>c.x0+.35&&x<c.x1-.35&&z>c.z0+.35&&z<c.z1-.35&&c.y>G.pos.y+2.6&&c.y<G.pos.y+3.4)y=c.y;
      return y;
    },
    // Oyuncunun baktığı yönde, tavanı ve altı boş bir nokta.
    above(){
      for(const d of [1.9,2.3,1.6])for(const a of [0,.25,-.25,.45,-.45]){
        const x=G.pos.x-Math.sin(G.yaw+a)*d,z=G.pos.z-Math.cos(G.yaw+a)*d,y=this.roof(x,z);if(y===null)continue;
        const p=V3(x,G.pos.y,z);collide(p,.36);if(Math.hypot(p.x-x,p.z-z)>.03)continue;
        if(G.level.b.lamps.some(l=>Math.hypot(l.pos.x-x,l.pos.z-z)<.5)||!G.sees(V3(x,G.pos.y+1.5,z)))continue;
        return {x,y,z};
      }
    },
    tavan(){
      // Kaçacak nefesi olmayana saldırmaz.
      if(G.tired||G.stam<.4||G.t<(G.aman||0))return false;
      const s=this.above();if(!s)return false;
      const me={t:0,i:0},tell=calm?.9:1.35;
      me.tick=dt=>{
        me.t+=dt;
        // Önce tavanda sürünen bir şey: çıtırtı arkadan öne geçer, toz dökülür.
        while(me.i<5&&me.t>me.i*tell*.19){const b=(4-me.i)*.55,x=s.x+Math.sin(G.yaw)*b,z=s.z+Math.cos(G.yaw)*b;SND.crack(.16+.07*me.i,side(V3(x,0,z)));if(me.i%2)SND.slam(.10,side(V3(x,0,z)));if(this.roof(x,z)!==null)this.fall(V3(x,s.y,z),G.pos.y,0);me.i++}
        if(me.t>tell*.72&&!me.h){me.h=1;SND.hush(.4);SND.flick();G.black=Math.max(G.black||0,.2)}
        if(me.t<tell)return;
        const p=this.above();if(!p){SND.slam(.5,side(s));this.fall(V3(s.x,s.y,s.z),G.pos.y,0);return this.done(20)}
        this.drop(p);
      };
      this.now=me;return true;
    },
    drop(p){
      const S=THREE.MathUtils.smootherstep,e=E3.ent,hang=.85*G.Z.sure,end=hang+.3,ox=p.x,oz=p.z;let hit=0,dx=0,dz=0;
      const f=this.parts();f.hole.position.set(p.x,p.y-.012,p.z);f.hole.rotation.z=Math.random()*6;f.hole.visible=true;this.fall(V3(p.x,p.y,p.z),G.pos.y,1);
      SND.slam(.7,side(p));SND.hit(calm?.45:.95,side(p),'shriek');if(G.touch)navigator.vibrate?.([70,30,240]);if(!calm){G.shake=.6;G.punch=1;G.glitch(.16,.15)}G.fear=1;
      G.scare(p.x,p.z,p.y+1.7,t=>{
        const q=e.position,d=Math.hypot(ox-G.pos.x,oz-G.pos.z);
        if(t>=hang&&!hit){hit=1;const k=Math.min(2,Math.max(0,d-(calm?1.15:.82)))/Math.max(d,.001);dx=(G.pos.x-ox)*k;dz=(G.pos.z-oz)*k;SND.scream(calm?.3:.6,0,'rage');if(!calm){G.shake=.8;G.punch=.8}}
        const j=S(t,hang,end),fall=Math.min(1,t/.15);
        q.set(ox+dx*j,p.y+1.7*(1-fall*fall)+.04,oz+dz*j);
        // Baş aşağı, ayakları tavanda: sarkaç gibi salınır, sonra üstüne savrulur.
        e.rotation.z=Math.PI;G.ent.face();e.rotation.y+=.10*Math.sin(t*9)*(1-j);
        e.rotation.x=.24*Math.exp(-t*3.4)*Math.cos(t*13)*fall-.20*j;
        const near=Math.hypot(q.x-G.pos.x,q.z-G.pos.z);
        if(t>.3&&near<.75||t>=end&&near<1.35&&G.sees(G.ent.head())){this.grab();return 1}
        if(t>=end){this.leave();return 0}
        return .30+.70*j;
      });
      e.rotation.z=Math.PI;e.position.y=p.y+1.7;if(!this.told1){this.told1=1;G.note('Uzaklaş! Koş!',1.6)}
      this.now={tick:()=>{if(G.ent.mode!=='scene')this.done(50)},end:()=>{if(G.ent.mode==='scene')G.ent.hide()}};
    },
    // Takipçinin gezdiği yerlerde bölüm başına, gezmediği yerlerde (geri dönüş kapalı olabilir) olduğu yere döner.
    grab(room){
      this.soft=G.stalk?null:{p:G.pos.clone(),yaw:G.yaw};const n=G.tries||0;
      G.ent.room=room;G.caught();G.tries=n;
    },
    leave(){G.ent.vanish(true);G.black=calm?.12:.34;G.fear=1;G.stut=calm?.4:1.6;SND.slam(.6,0);SND.crack(.4);SND.breath(Math.random()<.5?-.7:.7)},
    // Oyuncunun önündeki kapalı ve boş bir kapı: ardındaki yerin dolu olmaması gerekir.
    near(far=2.3){
      let best=null,bs=9;
      for(const d of G.level.b.doors){
        if(d.want!==0||d.t!==0||d.lock||d.jam||d.dead||d.onLocked||Math.abs(d.pos.y-1.1-G.pos.y)>.4)continue;
        const k=d.ax==='x',n=k?G.pos.z-d.pos.z:G.pos.x-d.pos.x,l=k?G.pos.x-d.pos.x:G.pos.z-d.pos.z;
        if(Math.abs(n)<.75||Math.abs(n)>far||Math.abs(l)>1.1)continue;
        const h=d.pos.clone();h.y+=.4;const a=G.ang(h);if(a>.75||!G.sees(h))continue;
        const s=-Math.sign(n),x=d.pos.x+(k?0:s*.75),z=d.pos.z+(k?s*.75:0),p=V3(x,G.pos.y,z);collide(p,.3);if(Math.hypot(p.x-x,p.z-z)>.1)continue;
        if(a<bs){bs=a;best={d,k,s,x,z}}
      }
      return best;
    },
    kapi(){
      const o=this.near();if(!o)return false;
      const {d,k,s}=o,sp=d.speed,jam=d.jam,pan=()=>side(d.pos),me={t:0},S=THREE.MathUtils.smoothstep,out=.95,e=E3.ent;
      // Menteşe eksi uçta. Kapı kapalıyken yön değiştirir: kanat hep onun tarafına savrulur, aralık oyuncuya bakar.
      const dir=d.dir,back=.74;d.dir=k?-s:s;
      if(!this.told2){this.told2=1;G.note('Kapıdan uzaklaş ya da eğil!',1.8)}
      d.jam=1;SND.sample('handle',.7,pan(),.85,.5)||SND.creak(.3,pan());
      me.end=()=>{d.want=0;d.speed=9;d.jam=jam;const fix=()=>{if(d.t>0)return G.after(.05,fix);d.speed=sp;d.dir=dir;d.solid.on=true};fix();if(G.ent.mode==='scene'&&me.on)G.ent.hide()};
      me.tick=dt=>{
        me.t+=dt;const t=me.t;d.solid.on=true;
        if(!me.a&&t>.35){me.a=1;d.speed=.3;d.want=.09;SND.creak(.3,pan());SND.breath(pan())}
        if(!me.on){
          if(t<1.1*G.Z.sure)return;
          if(!G.sees(V3(d.pos.x,d.pos.y+.4,d.pos.z))||Math.hypot(d.pos.x-G.pos.x,d.pos.z-G.pos.z)>3.1||G.ang(d.pos)>1.05){me.end();SND.slam(.7,pan());return this.done(25,true)}
          me.on=1;me.t0=t;d.speed=7;d.want=.5;SND.slam(.8,pan());SND.hit(calm?.45:.95,pan(),'rage');if(G.touch)navigator.vibrate?.([70,30,240]);if(!calm){G.shake=.6;G.punch=1;G.glitch(.14,.12)}G.fear=1;
          const lx=d.pos.x+(k?.02:s*back),lz=d.pos.z+(k?s*back:.02);
          G.scare(lx,lz,G.pos.y,u=>{
            const r=S(u,.03,.16)*(1-S(u,out-.16,out)),q=e.position;G.ent.face();
            // Uzanan kol, aralığın açık olduğu taraftaki koldur.
            const ry=e.rotation.y,right=k?Math.cos(ry):-Math.sin(ry),arm=right>0?1:-1;
            e.userData.reach=arm*r;e.rotation.z=-arm*.10*r;e.rotation.x=.10*r;
            const n=Math.abs(k?G.pos.z-d.pos.z:G.pos.x-d.pos.x),l=Math.abs(k?G.pos.x-d.pos.x:G.pos.z-d.pos.z);
            if(u>.32&&u<out-.14&&n<1.7&&l<.85&&G.duck<.6){this.grab(Math.max(.62,n-.42));return 1}
            const push=.16*r+.03*Math.sin(u*27)*r;q.x=lx-(k?0:s*push);q.z=lz-(k?s*push:0);
            return .12+.33*r;
          });
          if(!calm)G.after(.42,()=>{if(this.now===me){G.shake=Math.max(G.shake,.35);SND.scream(.4,pan(),'rage')}});
          return;
        }
        const u=t-me.t0;
        if(u>out-.14&&!me.shut){me.shut=1;d.speed=8;d.want=0;SND.slam(1,pan());G.stut=calm?.3:1.3;if(!calm)G.shake=.4}
        if(u>out&&d.t<.02){if(G.ent.mode==='scene')G.ent.vanish(true);me.end();SND.crack(.25,pan());SND.breath(pan());this.done(55,true)}
        else if(G.ent.mode!=='scene'){me.end();this.done(30,true)}
      };
      this.now=me;return true;
    },
    done(cool){this.now=null;this.cool=cool+Math.random()*25;ambushT=Math.max(ambushT,30)},
    tick(dt,talking){
      this.dust(dt);
      if(this.now){if(G.chasing||G.dying||G.freeze||G.phase==='final'){this.now.end&&this.now.end(true);this.now=null;this.cool=G.dying?75:40;ambushT=Math.max(ambushT,45);return}this.now.tick(dt);return}
      if(!this.free()||talking||G.unarmed||(G.phase&&G.phase!=='foto'))return;
      if((this.cool-=dt*G.Z.sik)>0)return;
      // Kapıya yaklaşan oyuncu her zaman saldırıya uğramaz; aynı kapı iki kez denenmez.
      const o=this.near(1.9);
      if(o&&!o.d.tried){o.d.tried=1;if((!this.seen.kapi||Math.random()<G.Z.kapi)&&this.kapi()){this.seen.kapi=1;return}}
      if(!this.seen.tavan&&Math.hypot(G.vel.x,G.vel.z)>.6&&this.cool<-9){if(this.tavan())this.seen.tavan=1;else this.cool=-6}
    },
  };
  G.ambush=(lunge=Math.random()<.4)=>{
    if(attack.seen.tavan&&Math.random()<.3&&attack.tavan())return true;
    const a=G.perch(lunge?1.7:3.4,lunge?5:13);if(!a)return false;
    const pan=side(a);
    if(a.door){SND.sample('handle',.5,pan,.8,.4)||SND.creak(.2,pan)}else SND.pursuer(7,pan,false,G.level.step);
    SND.swell(1);
    G.after(.65,()=>{
      if(G.state!=='play'||G.freeze||G.chasing||G.ent.mode!=='off')return;
      SND.hush(.5);G.black=.42;SND.flick();
    });
    G.after(1.05,()=>{
      if(G.state!=='play'||G.freeze||G.chasing||G.ent.mode!=='off')return;
      if(lunge)return G.apparition(a.x,a.z,G.pos.y,{duration:.46,window:.9,volume:.46,cry:Math.random()<.5?'rage':'shriek'});
      SND.sting(.42);
      G.scare(a.x,a.z,G.pos.y,t=>{
        if(t<.85)return .1;
        G.ent.vanish(true);G.black=.35;SND.flick();SND.whisper(pan);
      });
    });
    return true;
  };
  let trial = null, capped = 0;
  const loop = now => { requestAnimationFrame(loop); const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now; if (!E3.r || !G.level || ['menu', 'load', 'mail', 'end', 'off'].includes(G.state)) return; G.step(dt); if (G.state === 'load') return; E3.fr++; E3.lights(dt); E3.render();
    if (G.opt.gfx === 'auto' && raw < .5) { acc += raw; if (++fc === 50) { const a = acc / 50; fc = acc = 0; const s = G.scale;
        // Çözünürlük düşürmek hızlandırmadıysa sınır ekran ya da tarayıcıdır: netliği geri ver ve orada kal.
        if (trial) { if (a > trial.a * .9) { G.scale = trial.s; capped = trial.a * 1.2; } trial = null; }
        else if (a > Math.max(.026, capped)) { trial = { a, s }; G.scale = Math.max(.6, s - .14); if (G.scale === s) trial = null; }
        else if (a < .0172 && s < 1) G.scale = Math.min(1, s + .05); if (s !== G.scale && Math.abs(s - G.scale) > .001) E3.size(); } } }; requestAnimationFrame(loop);
  // ---- Eylemler ----
  const doAct = () => { const a = curAct; if (!a || G.state !== 'play' || G.freeze) return; if (a.fn) { if (a.when && !a.when()) return; if (a.once) { const i = G.acts.indexOf(a); if (i < 0) return; G.acts.splice(i, 1); } curAct = null; a.fn(); return; } if (a.dead) { SND.locked(); return; } if (a.lock && !G.items[a.lock]) { SND.locked(); a.onLocked && a.onLocked(); return; } if (a.lock) SND.unlock(); else SND.dial(); a.lock = null; a.want = a.want > .5 ? 0 : 1; SND.creak(.25); if (a.want && a.onOpen) a.onOpen();
    if (!a.want) G.after(.6, () => SND.slam(.25)); }, doLight = () => { if (G.freeze || G.unarmed) return; G.light = !G.light; SND.flashlight(G.light); }, doCam = () => { if (G.freeze || G.unarmed) return; G.cam = !G.cam; SND.camera(G.cam); }, doBat = () => { if (G.unarmed) return; if (G.spare < 1) return G.note('Yedek pil yok'); if (G.bat > .9) return G.note('Pil zaten dolu'); G.spare--; G.bat = 1; SND.click(); G.after(.2, () => SND.click()); G.note('Pil değiştirildi'); };
  const arch = () => { if (G.state === 'arch') { if (!$('doc').hidden) closeDoc(); return resume(); } if (G.state !== 'play' || G.freeze) return; $('docCount').textContent = G.docs.length + ' / ' + docTotal();
    const b = $('alist'); b.textContent = G.docs.length ? '' : 'Henüz belge bulmadın.'; for (const d of G.docs) { const e = document.createElement('button'); e.textContent = DOCS[d].t + (DOCS[d].mem ? ' (anı)' : ''); e.onclick = () => { SND.paper(); show('arch', false); show('doc'); paint(d); $('paper').scrollTop = 0; $('paper').focus({preventScroll:true}); $('docX').textContent = 'Belgelere dön'; }; b.append(e); } enter('arch'); show('arch'); }; $('archX').onclick = arch;
  const duck = () => { if (G.state !== 'play' || G.freeze || G.seated || G.chasing) return; G.crouch = !G.crouch; SND.cloth(); };
  // Telefon açıkken dünya durur; kovalamada ve sahne sırasında açılmaz.
  G.phone = () => { if (G.state === 'phone') { PHONE.close(); return resume(); } if (G.state !== 'play' || G.freeze || G.dying) return; if (G.chasing || G.ent.mode !== 'off' || attack.now) return G.note('Şimdi olmaz!', 1.5); G.cam = false; SND.click(); enter('phone'); show('phone'); PHONE.open(); };
  $('pKapat').onclick = () => G.phone(); $('pEv').onclick = () => { if (PHONE.app) PHONE.open(); else G.phone(); };
  const pause = () => { if (G.state !== 'play') return; enter('pause'); show('pause'); }; $('pGo').onclick = resume; $('pMenu').onclick = () => { tok++; cur = null; for (const u of UI) show(u, false); SND.ambient(0); SND.tension(0); enter('menu'); show('menu'); $('fade').style.opacity = 0; $('card').classList.remove('on'); }; $('pChk').onclick = () => { const s = store.get('save'); start(s || { ch: G.chapter }); };
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { if (G.state === 'play') held = true; else unlockP(); } else if (held && G.state === 'play' && !G.touch) { held = false; pause(); } }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('keydown', e => { const c = e.code; if ($('cinema').open) return; if (G.state === 'phone') { if (/^(Arrow|Space|Backspace|Tab)/.test(c)) e.preventDefault(); if (!e.repeat) PHONE.key(c); return; } if (!$('doc').hidden && ['ArrowUp','ArrowDown','PageUp','PageDown'].includes(c)) {
    e.preventDefault();
    const page = $('paper');
    page.scrollTop += (c.endsWith('Up') ? -1 : 1) * (c.startsWith('Page') ? page.clientHeight * .85 : 48);
    return;
  }
  if (/^(Tab|Space|Arrow)/.test(c) && G.state !== 'menu' && !['set', 'pause', 'mail', 'end'].includes(G.state)) e.preventDefault(); if (e.repeat) return; if (G.state === 'play') { G.keys[c] = 1; if (c === 'KeyE') doAct(); else if (c === 'KeyF') doLight(); else if (c === 'KeyC') doCam(); else if (c === 'KeyX') duck(); else if (c === 'KeyT') G.phone(); else if (c === 'KeyH') HINT.ask(); else if (c === 'KeyR') doBat(); else if (c === 'Tab') arch(); else if (c === 'Escape' || c === 'KeyP') pause(); } else if (G.state === 'doc') { if (['KeyE', 'Escape', 'Space', 'Enter'].includes(c)) { e.preventDefault(); closeDoc(); } } else if (G.state === 'arch') { if (c === 'Tab') arch(); else if (c === 'Escape' || c === 'KeyE') $('doc').hidden ? arch() : closeDoc(); } else if (G.state === 'choice') { const m = c.match(/^(Digit|Numpad)([1-3])$/); if (m && pick) pick(m[2] - 1); } else if (G.state === 'lock' && c === 'Escape') $('lockX').click(); }); addEventListener('keyup', e => { delete G.keys[e.code]; }); addEventListener('blur', () => { G.keys = {}; });
  const look = (x, y, k) => { if (G.freeze && !G.selfie && G.dying) return; G.yaw -= x * k * G.opt.sens; G.pitch = TEX.clamp(G.pitch - y * k * G.opt.sens, -1.35, 1.35); }; const cv = $('c'); let drag = null;
  cv.addEventListener('click', () => { if (G.state === 'play' && !G.touch) lockP(); }); addEventListener('mousemove', e => { if (G.state !== 'play' || G.touch) return; if (document.pointerLockElement) look(TEX.clamp(e.movementX, -250, 250), TEX.clamp(e.movementY, -250, 250), .0019); else if (e.buttons & 1 && e.target === cv) look(e.movementX, e.movementY, .004); }); addEventListener('mousedown', e => { if (e.button === 2 && G.state === 'play') doCam(); }); addEventListener('contextmenu', e => e.preventDefault());
  // dokunmatik
  const ptr = {}; const nub = $('stick').firstElementChild; cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || G.state !== 'play') return; if (!G.touch) return; const l = e.clientX < innerWidth * .42 && !Object.values(ptr).some(p => p.l); ptr[e.pointerId] = { l, x: e.clientX, y: e.clientY }; if (l) { const s = $('stick').style, q = $('touch').getBoundingClientRect(); s.left = Math.max(8, e.clientX - 66) + 'px'; s.bottom = Math.max(8, q.height - e.clientY - 66) + 'px'; } try { cv.setPointerCapture(e.pointerId); } catch (_) { } }); cv.addEventListener('pointermove', e => { const p = ptr[e.pointerId]; if (!p) return; const x = e.clientX - p.x, y = e.clientY - p.y; if (p.l) { const R = 52, d = Math.hypot(x, y), k = d > R ? R / d : 1; G.mv = { x: x * k / R, y: -y * k / R }; if (d < 7) G.mv.x = G.mv.y = 0; stickRun(d > R * 1.35 ? 1 : d < R * .95 ? 0 : -1); nub.style.transform = `translate(${x * k}px,${y * k}px)`; } else { look(x, y, .0048); p.x = e.clientX; p.y = e.clientY; } }); const upP = e => { const p = ptr[e.pointerId]; if (p && p.l) { runLatch = 0; stickRun(0); syncRun(); G.mv = { x: 0, y: 0 }; nub.style.transform = ''; $('stick').style.left = $('stick').style.bottom = ''; } delete ptr[e.pointerId]; }; cv.addEventListener('pointerup', upP); cv.addEventListener('pointercancel', upP); for (const [i, f] of [['tE', doAct], ['tC', doCam], ['tF', doLight], ['tR', doBat], ['tT', arch], ['tP', pause], ['tH', () => HINT.ask()], ['tM', () => G.phone()], ['tX', duck]]) $(i).addEventListener(i === 'tE' || i === 'tM' || i === 'tT' || i === 'tP' ? 'click' : 'pointerdown', e => { e.preventDefault(); if (G.state === 'play') f(); }); if (G.touch) document.body.classList.add('t');
  // ---- Menü ----
  const runButton = $('tRun');
  let runningPointer = null, runLatch = 0, stickFull = 0;
  function stopRun(e) {
    if (e && e.pointerId !== runningPointer) return;
    runningPointer = null; stickFull = 0;
    runLatch = 0; syncRun();
  }
  // Koşu üç yoldan açılır: joystick'i sonuna itmek, Koş'u basılı tutmak ya da bir kez dokunup kilitlemek.
  function syncRun() {
    const on = !!(stickFull || runningPointer !== null || runLatch);
    G.runHeld = on; $('stick').classList.toggle('run', !!stickFull);
    runButton.classList.toggle('on', on); runButton.setAttribute('aria-pressed', String(on));
  }
  function stickRun(v) { if (v < 0 || !!v === !!stickFull) return; stickFull = v; if (v) navigator.vibrate?.(12); syncRun(); }
  let runX = 0, runY = 0, runT = 0, runMoved = 0;
  runButton.addEventListener('pointerdown', e => {
    if (!G.touch || G.state !== 'play' || runningPointer !== null) return;
    e.preventDefault(); runningPointer = e.pointerId; runX = e.clientX; runY = e.clientY; runT = performance.now(); runMoved = 0;
    try { runButton.setPointerCapture(e.pointerId); } catch (_) { }
    syncRun();
  });
  // Koşarken aynı parmakla bakılabilir.
  runButton.addEventListener('pointermove', e => { if (e.pointerId !== runningPointer) return; const x = e.clientX - runX, y = e.clientY - runY; runMoved += Math.hypot(x, y); look(x, y, .0048); runX = e.clientX; runY = e.clientY; });
  runButton.addEventListener('pointerup', e => { if (e.pointerId !== runningPointer) return; runningPointer = null; runLatch = performance.now() - runT < 260 && runMoved < 14 ? +!runLatch : 0; syncRun(); });
  for (const event of ['pointercancel','lostpointercapture']) runButton.addEventListener(event, e => { if (e.pointerId === runningPointer) { runningPointer = null; syncRun(); } });
  addEventListener('blur', () => stopRun());
  function inputMode(touch) {
    if (G.touch === touch) return;
    G.touch = touch; stopRun(); el.act._t = null;
    document.body.classList.toggle('t', touch);
    $('touch').hidden = !touch || G.state !== 'play';
    if (touch) unlockP();
    else for (const pointerId of Object.keys(ptr)) upP({ pointerId });
  }
  addEventListener('pointerdown', e => inputMode(e.pointerType === 'touch' || e.pointerType === 'pen'), true);
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) inputMode(false);
  }, true);
  addEventListener('keydown', () => inputMode(false), true);

  DIALOGUE.setVolume(G.opt.speech);
  SND.balance(G.opt.fxLevel,G.opt.chaseLevel);
  const toggle = $('music');
  let enabled = true, buffer, loading, track, gain;
  function label(active) {
    toggle.setAttribute('aria-pressed', String(active));
    toggle.textContent = active ? '♫ Müziği kapat' :
      enabled && SND.context?.state !== 'running' ? (G.touch ? '♫ Ses için dokun' : '♫ Ses için tıkla') : '♫ Müziği aç';
  }
  function syncMusic() {
    const ctx = SND.context;
    if (!ctx || !enabled || $('menu').hidden || $('cinema').open || document.hidden) {
      if (track) {
        const now = ctx.currentTime;
        gain.gain.setTargetAtTime(0, now, .09);
        track.stop(now + .55);
        track = null;
      }
      label(false);
      return;
    }
    if (track) { label(ctx.state === 'running'); return; }
    if (!buffer) {
      if (loading) return;
      toggle.textContent = '♫ Yükleniyor…';
      loading = fetch('menu.mp3').then(r => {
        if (!r.ok) throw Error(r.status);
        return r.arrayBuffer();
      }).then(data => new Promise((ok, fail) => ctx.decodeAudioData(data, ok, fail)))
        .then(audio => { buffer = audio; syncMusic(); })
        .catch(() => { loading = null; label(false); });
      return;
    }
    gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(SND.master);
    track = ctx.createBufferSource();
    track.buffer = buffer;
    track.loop = true;
    track.connect(gain);
    track.start();
    gain.gain.setTargetAtTime(.62, ctx.currentTime, .22);
    label(ctx.state === 'running');
  }
  const clip=$('trailer'),cinema=$('cinema');
  $('eTrailer').onclick=$('mTrailer').onclick=()=>{
    cinema.showModal();
    syncMusic();
    if(!clip.getAttribute('src'))clip.src='fragman.mp4?v=17';
    clip.volume=G.opt.vol;clip.muted=G.opt.vol===0;
    clip.play().catch(()=>{ /* The native play control remains available. */ });
  };
  $('filmX').onclick=()=>cinema.close();
  cinema.addEventListener('close',()=>{
    clip.pause();clip.currentTime=0;
    syncMusic();$(G.state==='end'?'eTrailer':'mTrailer').focus();
  });
  clip.addEventListener('ended',()=>cinema.close());
  function activateAudio() {
    if (!SND.context) {
      SND.setVol(G.opt.vol);
      SND.init();
      if (SND.context) SND.context.addEventListener('statechange', syncMusic);
    } else SND.resume();
  }
  toggle.onclick = () => {
    enabled = toggle.getAttribute('aria-pressed') !== 'true'; SND.setMusic(enabled);
    activateAudio();
    syncMusic();
  };
  function unlockMusic(e) {
    if (e.target instanceof Node && toggle.contains(e.target)) return;
    activateAudio();
    if (!track && enabled && !$('menu').hidden) syncMusic();
  }
  for (const event of ['touchend', 'click', 'keydown']) {
    addEventListener(event, unlockMusic, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    SND.visibility(); if (!document.hidden) SND.resume();
    syncMusic();
  });
  if (enabled) {
    activateAudio();
    syncMusic();
  } else label(false);
  const full = () => { if (!G.touch) return; const d = document.documentElement; try { const p = d.requestFullscreen && d.requestFullscreen(); p && p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { })).catch(() => { }); } catch (e) { } };
  const start = (s, fresh) => { cur = null; $('sub').textContent = ''; Object.assign(G, { docs: s.docs || [], ev: s.ev || [], flags: s.flags || {}, spare: s.spare ?? 1, bat: s.bat ?? 1, playTime: s.time || 0 }); load(s.ch || 'giris').catch(e => { console.error(e); prog('Oyun açılamadı. Tarayıcın WebGL 2 desteklemiyor olabilir.', 0); }); }; G.start = start;
  const firstMail = $('mailBody').innerHTML; let mailR = null;
  let mailCh = 'bolum2';
  const fillMail = kind => {
    const C = { iki: CH2, uc: CH3 }[kind]; $('mailTime').textContent = '02.17';
    const st = kind === 'uc' ? [CH3.durum[store.get('son2')], CH3.durum.son].filter(Boolean).map(t => `<p class="from">${t}</p>`).join('') : '';
    $('mailBody').innerHTML = C ? `<h2>${C.eposta.konu}</h2><p class="from">Kimden: ${C.eposta.kimden}<br>Kime: Arda Yılmaz</p>` + C.eposta.paragraflar.map(p => `<p>${p}</p>`).join('') + st : firstMail; $('mailGo').textContent = C ? C.eposta.dugme : 'Bilgisayarı kapat';
  };
  // Oyun içindeki bilgisayarda e-posta okuma
  G.mail = kind => new Promise(r => { const k = tok; SND.click(); fillMail(kind); enter('mail'); show('mail'); mailR = () => { mailR = null; show('mail', false); if (k === tok) { resume(); r(); } }; });
  const begin = ch => { SND.init(); SND.setVol(G.opt.vol); SND.click(); full(); };
  $('mPlay').onclick = () => { begin(); lockP(); start({ ch: 'giris' }); };
  const openMail = (kind, ch) => () => { mailCh = ch; begin(); show('menu', false); show('end', false); fillMail(kind); show('mail'); G.state = 'mail'; $('fade').style.opacity = 0; };
  $('mCh2').onclick = openMail('iki', 'bolum2'); $('mCh3').onclick = openMail('uc', 'bolum3'); $('eCh2').onclick = () => (G.chapter === 'bolum2' ? openMail('uc', 'bolum3') : openMail('iki', 'bolum2'))();
  $('mailGo').onclick = () => { if (mailR) return mailR(); lockP(); start({ ch: mailCh }); }; $('mCont').disabled = !store.get('save'); $('mCont').onclick = () => { SND.init(); SND.setVol(G.opt.vol); full(); lockP(); start(store.get('save')); }; $('mCred').onclick = () => { $('crEnd').textContent = store.get('ends', []).length + '/' + Object.keys(ENDS).length; show('cred'); }; $('credX').onclick = () => show('cred', false); $('mQuit').onclick = () => { window.close(); show('menu', false); show('off'); }; $('offX').onclick = () => { show('off', false); show('menu'); }; $('eGo').onclick = () => { show('end', false); enter('menu'); show('menu'); $('fade').style.opacity = 0; };
  function odul() { const o = store.get('kabus', []); $('kOdul').hidden = !o.length; $('rozet').setAttribute('aria-label', `Kabus rozeti: ${o.length}/3 hikâye`); $('rozet').title = `Kabus'ta bitirilen hikâye: ${o.length}/3`; ['ilk', 'bolum2', 'bolum3'].forEach((k, i) => $('rozet').querySelectorAll('i')[i].classList.toggle('on', o.includes(k))); }
  odul(); $('mKaset').onclick = () => { begin(); lockP(); start({ ch: 'kaset' }); };
  G.tapeEnd = () => { tok++; cur = null; el.sub.textContent = ''; G.ent.hide(); SND.ambient(0); enter('menu'); show('menu'); $('fade').style.opacity = 0; };
  const zorluk = z => { if (z) { G.opt.zor = z; store.set('opt', G.opt); } $('mZor').textContent = 'Zorluk: ' + G.Z.ad; $('mZorN').textContent = G.Z.not; $('sZor').value = ZOR[G.opt.zor] ? G.opt.zor : 'normal'; $('mZor').dataset.z = $('sZor').value; };
  $('mZor').onclick = () => { const k = Object.keys(ZOR); SND.init(); SND.setVol(G.opt.vol); SND.click(); zorluk(k[(k.indexOf($('sZor').value) + 1) % k.length]); }; $('sZor').onchange = e => zorluk(e.target.value); zorluk();
  const opt = () => { $('sSens').value = G.opt.sens; $('sVol').value = G.opt.vol; $('sSpeech').value=G.opt.speech; $('sFx').value=G.opt.fxLevel; $('sChase').value=G.opt.chaseLevel; $('sBri').value = G.opt.bri; $('sGfx').value = G.opt.gfx; zorluk(); show('set'); }; $('mSet').onclick = opt; $('pSet').onclick = opt; $('setX').onclick = () => show('set', false); for (const [i, k] of [['sSens', 'sens'], ['sVol', 'vol'], ['sSpeech','speech'],['sFx','fxLevel'],['sChase','chaseLevel'], ['sBri', 'bri']]) $(i).oninput = e => { G.opt[k] = +e.target.value; if (k === 'vol') SND.setVol(G.opt.vol); if(k==='speech') DIALOGUE.setVolume(G.opt.speech); if(k==='fxLevel'||k==='chaseLevel') SND.balance(G.opt.fxLevel,G.opt.chaseLevel); store.set('opt', G.opt); }; $('sGfx').onchange = e => { G.opt.gfx = e.target.value; store.set('opt', G.opt); if (E3.r) { E3.quality(); $('gfxHint').hidden = E3.initialQuality === G.opt.gfx; } };
  // kapak efektleri: yağmur, sis, titreyen kapı ışığı
  const fx = $('fx'), g = fx.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; const drops = Array.from({ length: 65 }, () => [Math.random(), Math.random(), .4 + Math.random() * .6]); let ft = 0; const cover = n => { requestAnimationFrame(cover); if (G.state !== 'menu' || $('menu').hidden || calm) return; if (n - ft < 33) return; ft = n; const W = fx.width = Math.min(1100, fx.clientWidth || 800), H = fx.height = Math.round(W * innerHeight / innerWidth); g.strokeStyle = 'rgba(170,190,200,.17)'; g.lineWidth = 1; g.beginPath(); for (const d of drops) { d[1] += .001 * d[2]; d[0] -= .00032 * d[2]; if (d[1] > 1) { d[1] = -.05; d[0] = Math.random() * 1.1; } const x = d[0] * W, y = d[1] * H; g.moveTo(x, y); g.lineTo(x - .3 * d[2], y + 1.5 * d[2]); } g.stroke(); const k = Math.sin(n * .003) * Math.sin(n * .017) * Math.sin(n * .041); if (k > .25) { const q = g.createRadialGradient(W * .568, H * .66, 5, W * .568, H * .66, W * .16); q.addColorStop(0, 'rgba(0,0,0,.72)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(W * .38, H * .5, W * .38, H * .5); } for (let i = 0; i < 3; i++) { const x = ((n * .000016 * (i + 1) + i * .37) % 1.5 - .25) * W, q = g.createRadialGradient(x, H * .74, 0, x, H * .74, W * .3); q.addColorStop(0, 'rgba(150,165,170,.09)'); q.addColorStop(1, 'rgba(150,165,170,0)'); g.fillStyle = q; g.fillRect(0, H * .45, W, H * .55); } }; requestAnimationFrame(cover);
}
