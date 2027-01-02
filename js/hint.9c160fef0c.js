'use strict';
// İpucu: görevde ilerleyemeyen oyuncuya üç adımda yardım eder (sezdir, açıkça söyle, yolu göster).
// Görev, hedef yazısından değil oyunun o anki durumundan okunur; böylece sırayı atlayan oyuncuya da doğrusu söylenir.
const HINT = (() => {
  const P = (x, y, z) => V3(x, y, z), key = k => G.touch ? { E: 'İncele', C: 'Kamera', F: 'Fener', X: 'Eğil' }[k] : k, doc = k => G.docs.includes(k);
  const at = id => { const d = door(id); return d ? d.pos.clone() : null; }, act = l => { const a = G.acts.find(a => a.label === l); return a ? a.pos.clone() : null; };
  // Her satır: [kimlik, sezdiren söz, açık söz, hedef]
  const GOREV = {
    giris() {
      const L = G.level; if (L.stage === 'sokak') return L.opened ? ['otobus', 'Otobüs kapısını açtı.', `Otobüsün kapısına yaklaş ve ${key('E')} ile bin.`, act('Otobüse bin')] : L.busT !== undefined ? null : ['durak', 'Durak kaldırımın ilerisinde.', 'Işığın altındaki durağa kadar yürü.', P(40, 1, -7)];
      if (L.stage !== 'ev') return null;
      if (!L.petted) return L.canPet ? ['kedi', 'Boncuk yatağın yanında seni bekliyor.', `Kediye bak ve ${key('E')} ile sev.`, act('Boncuk\'u sev')] : null;
      if (L.seat) return ['ye', 'Tabaktakilere tek tek bak.', `Yiyeceğe bak, ${key('E')} ile ye. Yürüyünce masadan kalkarsın.`, null];
      if (!L.told) return ['sofra', 'Çayın salonda soğuyor.', `Koltuğun önündeki sofraya bak, ${key('E')} ile otur.`, act('Kahvaltıya otur')];
      if (!L.read) return ['posta', 'Bilgisayarın ekranı hâlâ açık.', `Masadaki bilgisayara bak ve e-postayı ${key('E')} ile oku.`, act('E-postayı oku')];
      if (!L.armed) return ['kamera', 'Kamerasız çıkılmaz.', 'Kamera ve fener bilgisayarın yanında duruyor.', act('Kamerayı ve feneri al')];
      return ['cik', 'Hazırsın. Otobüs beklemez.', 'Dış kapıya git ve evden çık.', act('Evden çık')];
    },
    hastane() {
      if (!G.phase) return G.items.arsiv ? ['dosya', 'Arşiv, girişe doğru birkaç kapı geride.', 'ARŞİV tabelalı kapıyı aç, lambanın altındaki dosyayı incele.', act('Dosyayı incele')] : ['anahtar', 'Arşiv kilitli. Anahtarları hemşireler saklar.', 'HEMŞİRE odasına gir. Anahtar duvardaki panoda asılı.', P(-7.1, 1.42, -22.8)];
      if (G.phase === 'son') return ['dip', 'Koridorun dibinde biri bekliyor.', 'Koridora çık ve dipteki siluete gözünü dik.', P(0, 1.5, -34)];
      return null;
    },
    okul() {
      if (G.phase === 'tahta') return ['koridor', 'Sınıfta işin bitti.', '3-B\'nin kapısından koridora çık.', P(0, 1.4, at('3b').z)];
      if (G.phase) return null;
      if (G.items.k3b) return ['tahta', 'Yazı, kameranın ekranında kalmalı.', `3-B'ye gir, ${key('C')} ile kamerayı kaldır, halka dolana kadar tahtaya bak.`, P(-6, 1.6, -32.1)];
      if (!doc('sinif')) return ['liste', 'Okulda her anahtarın bir kaydı vardır.', 'Müdür odasına gir, masadaki sınıf listesini oku.', P(-5.45, .8, -9.4)];
      return ['dolap', 'Deniz\'in dolabı 048. Kilidi, sıra arkadaşının numarası.', 'Koridordaki 048 numaralı dolabı aç. Şifre 047.', P(1.6, 1.3, -16.8)];
    },
    ev() {
      if (!G.phase) return ['foto', 'Salondaki duvarda tanıdık bir yüz var.', 'Salona gir, duvardaki fotoğrafa iyice yaklaş.', P(-4.6, 1.62, 1.25)];
      if (G.phase === 'foto') return G.level.tvOn ? null : ['ust', 'Ses yukarıdan geliyor.', 'Merdivenden çık, soldaki eski odaya gir.', P(-4.2, 4.2, -13.5)];
      if (G.phase === 'tv') return ['gunluk', 'Televizyonun yanındaki masaya bak.', `Masadaki deri kaplı günlüğü ${key('E')} ile aç.`, P(-2.35, 3.8, -16.35)];
      return null;
    },
    bolum2() {
      const p = G.phase; if (p === 'c') return ['resim', 'Duvardaki resim kameraya başka görünür.', `${key('C')} ile kamerayı kaldır, halka dolana kadar resme bak.`, P(7.38, 1.62, -23.4)];
      if (p === 'tutanak') return ['tutanak', 'Televizyon kendi kendine açıldı.', `Televizyona yaklaş ve tutanağı ${key('E')} ile oku.`, P(6.85, .8, -26.55)];
      if (p === 'kac0') return ['d', 'Koridorun sonunda bir kapı açıldı.', 'C odasından çık, koridorun sonundaki D odasına koş.', P(0, 1.2, -52.8)];
      if (p === 'final') return G.level.ask ? ['son', 'Deniz cevabını bekliyor.', `Sandalyeye bak ve ${key('E')} ile otur.`, P(0, .62, -54.75)] : null;
      if (p) return null;
      if (!G.items.b) return doc('ana_kapi') ? ['banahtar', 'Anahtar, okuduğun kâğıdın yanında.', 'A masasındaki kırmızı etiketli anahtarı al.', P(5, .8, -7.25)] : ['nobet', 'Sağdaki odanın kapısı aralık.', 'A odasına gir, masadaki nöbet kâğıdını oku.', P(5.05, .8, -6.2)];
      if (!G.items.ana) return ['ana', 'Şifre kâğıttaki tarih: 3 Kasım. Önce gün, sonra iki haneli ay.', 'Koridoru kapatan ana kapının şifresi 311.', at('ana')];
      if (!doc('ayirma_fisi')) return ['fis', 'Anahtarın açtığı oda solda.', 'B odasını aç, masadaki ayırma fişini oku.', P(-5.1, .8, -19.9)];
      if (!G.items.c) return ['ckapi', 'Sıra ses, görüntü, bitiş. Rakamlar rafların üstünde.', 'C kapısının şifresi 625.', at('c')];
      return ['cgir', 'C odası açık.', 'C odasına gir.', P(4.5, 1.4, -23.4)];
    },
    bolum3() {
      const L = G.level, p = G.phase, g = L.got || {}; if (p === 'final') return L.ask ? ['dolap', 'Dolabın arkasında bir şey var.', `Dolaba yaklaş ve ${key('E')} ile uzan.`, P(-.5, 1.1, -49)] : ['kagit', 'Yerde, dolabın dibinde bir kâğıt var.', 'Dolabın altındaki kâğıdı oku.', P(-.2, .1, -48.75)];
      if (p) return null;
      if (L.hunt) return ['sayma', 'Ona bakarken kıpırdayamaz.', 'Yüzün ona dönük, geri geri A odasına çekil.', P(-5, 1.2, -11.5)];
      if (!doc('b3_sayma') && !doc('b3_izleme') && !g.B) return ['kurallar', 'Soldaki ilk oda açık.', 'A odasındaki masada duran kâğıtları oku.', P(-4.9, .8, -8.72)];
      if (!g.B) return ['kasetB', 'İlk kaset metal bir dolapta.', 'B deposundaki dolapların 1 numaralı gözünü aç.', P(3.4, 1.35, -21.35)];
      if (!G.items.d) return ['danahtar', 'Kazan dairesinin anahtarı B deposunda.', 'B deposundaki masada, kâğıdın yanındaki anahtarı al.', P(7.25, .8, -18.3)];
      if (!g.D) return ['kasetD', 'Koridorun sonundan sola. Sıcaklığı takip et.', 'D kazan dairesindeki masadan kaseti al.', P(-2.85, .8, -51.3)];
      if (!g.C && !G.items.c) return !doc('b3_kilit') ? ['sira', 'Arşiv kilidinin sırası bir kâğıtta yazıyor.', 'B deposundaki masada duran kâğıdı oku.', P(7.3, .8, -17.75)] : ['ckapi', 'Sıra: sıcak, dönüş, tahliye. Rakamlar D\'deki boruların üstünde.', 'C arşivinin şifresi 862.', at('c')];
      if (!g.C) return ['kasetC', 'Son kaset arşivde.', 'C arşivindeki alçak dolabın üstünden kaseti al.', P(-5.5, .96, -33.15)];
      return ['izle', 'Üç kaset de sende.', 'A odasındaki televizyona git, kasetleri oynat.', P(-6.8, 1, -11.5)];
    },
  };
  // Aynı yerde iki kez yakalanana
  const OLUM = { isik: () => `Kaçma, dön ve feneri yüzünde tut. Ya da hiç durmadan girişe koş.`, okul: 'Arkana bakma. Hiç durmadan çıkışa koş, yaklaşırsa feneri yüzüne tut.', bolum2: 'Duraksayan yakalanır. Koridorun sonuna kadar koş.', bolum3: 'Önce hızlan, sonra dön. Koridorun sonundan sağa.', sayma: 'Yalnızca bakmadığında yürür. Geri geri A odasına çekil.' };
  const box = $('ipucu'), yon = $('yon'), ok = yon.querySelector('i'), mt = yon.querySelector('span');
  let id = '', t = 0, step = 0, show = 0, best = 1e9, path = null, pt = 0, wrong = 0, cool = 0;
  const WAIT = [26, 30, 30];
  const paint = s => { if (box._t === s) return; box._t = s; box.textContent = s; box.hidden = !s; };
  const now = () => { const f = G.freeze || G.chasing || G.dying ? null : GOREV[G.chapter]; return f ? f() : null; };
  function advance(byKey) {
    const g = now(); if (!g) { if (byKey) G.note(G.chasing ? 'Koş!' : 'Şu an ipucu yok. Etrafına bak.', 2); return; }
    if (step < 3) step++; if (step === 3 && !g[3]) step = 2;
    t = 0; show = step > 1 ? 1e9 : 14; cool = .4; SND.beep(740);
  }
  // Hedeften oyuncuya yol: kapılar açık sayılır, kilitli ölü kapılar sayılmaz.
  const c = .22;
  function solids() { const skip = new Set(G.level.b.doors.filter(d => !d.dead).map(d => d.solid)); return G.level.b.solids.filter(s => (s.on || skip.has(s)) && !skip.has(s) && Math.abs(s.y - G.pos.y) <= 1.6); }
  function field(to) {
    const S = solids(), m = 13, x0 = Math.min(to.x, G.pos.x) - m, z0 = Math.min(to.z, G.pos.z) - m, w = Math.ceil((Math.max(to.x, G.pos.x) + m - x0) / c), h = Math.ceil((Math.max(to.z, G.pos.z) + m - z0) / c), f = new Int32Array(w * h).fill(-1), r = .25;
    for (const s of S) for (let j = Math.max(0, Math.floor((s.z0 - r - z0) / c)); j <= Math.min(h - 1, Math.ceil((s.z1 + r - z0) / c)); j++) for (let i = Math.max(0, Math.floor((s.x0 - r - x0) / c)); i <= Math.min(w - 1, Math.ceil((s.x1 + r - x0) / c)); i++) { const x = x0 + (i + .5) * c, z = z0 + (j + .5) * c; if (Math.hypot(x - TEX.clamp(x, s.x0, s.x1), z - TEX.clamp(z, s.z0, s.z1)) < r) f[j * w + i] = -2; }
    // Hedef bir masanın üstünde olabilir: arada duvar olmayan en yakın boş kareden başla.
    const wall = S.filter(s => s.wall), clear = (x, z) => { for (let k = 1; k < 10; k++) { const u = to.x + (x - to.x) * k / 10, v = to.z + (z - to.z) * k / 10; for (const s of wall) if (u > s.x0 && u < s.x1 && v > s.z0 && v < s.z1) return false; } return true; };
    let n = -1, b = 9; const R = Math.ceil(1.6 / c), ci = Math.floor((to.x - x0) / c), cj = Math.floor((to.z - z0) / c);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const u = ci + i, v = cj + j, l = Math.hypot(i, j); if (u < 0 || v < 0 || u >= w || v >= h || l >= b * 1 || f[v * w + u] !== -1) continue; if (clear(x0 + (u + .5) * c, z0 + (v + .5) * c)) { b = l; n = v * w + u; } }
    if (n < 0) return null; const q = [n]; f[n] = 0;
    for (let a = 0; a < q.length; a++) { const k = q[a], i = k % w; for (const o of [i > 0 ? k - 1 : -1, i < w - 1 ? k + 1 : -1, k - w, k + w]) if (o >= 0 && o < f.length && f[o] === -1) { f[o] = f[k] + 1; q.push(o); } }
    return { f, w, h, x0, z0, S };
  }
  function route(to) {
    const F = field(to); if (!F) return null; const { f, w, h, x0, z0, S } = F, ci = Math.floor((G.pos.x - x0) / c), cj = Math.floor((G.pos.z - z0) / c); let n = -1, b = 1e9;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const u = ci + i, v = cj + j; if (u < 0 || v < 0 || u >= w || v >= h) continue; const k = f[v * w + u]; if (k >= 0 && k + 2 * Math.hypot(i, j) < b) { b = k + 2 * Math.hypot(i, j); n = v * w + u; } }
    if (n < 0) return null; const len = f[n] * c * .86, C = k => ({ x: x0 + (k % w + .5) * c, z: z0 + (Math.floor(k / w) + .5) * c }), open = (a, e) => { const l = Math.ceil(Math.hypot(e.x - a.x, e.z - a.z) / .15); for (let i = 1; i < l; i++) { const x = a.x + (e.x - a.x) * i / l, z = a.z + (e.z - a.z) * i / l; for (const s of S) if (Math.hypot(x - TEX.clamp(x, s.x0, s.x1), z - TEX.clamp(z, s.z0, s.z1)) < .12) return false; } return true; };
    let p = C(n), miss = 0; for (let k = 0; k < 400 && f[n] > 0; k++) { const nb = [n - 1, n + 1, n - w, n + w].find(o => f[o] >= 0 && f[o] < f[n]); if (nb === undefined) break; n = nb; const o = C(n); if (open(G.pos, o)) { p = o; miss = 0; } else if (++miss > 12) break; }
    return { p: V3(p.x, G.pos.y + 1.15, p.z), len, last: f[n] === 0 };
  }
  function arrow(g, dt) {
    const on = step === 3 && g && g[3]; yon.hidden = !on; if (!on) return;
    let to = g[3]; const up = to.y - G.pos.y > 2.2, down = to.y - G.pos.y < -1.2; if (up) to = P(0, 1.2, G.pos.z < -4.4 && Math.abs(G.pos.x) < 1.4 ? -10.4 : -5.2);
    if ((pt -= dt) <= 0) { pt = .35; path = down ? null : route(to); }
    const near = Math.hypot(to.x - G.pos.x, to.z - G.pos.z), aim = (!path || path.last && near < 3.2 ? to : path.p).clone(), C = E3.cam;
    const v = aim.clone().applyMatrix4(C.matrixWorldInverse), behind = v.z > -.05, s = aim.clone().project(C); let x = behind ? -s.x : s.x, y = behind ? -1 : s.y; if (behind && Math.abs(x) < .2) x = x < 0 ? -.9 : .9;
    const X = .84, Y = .62, k = Math.max(Math.abs(x) / X, Math.abs(y) / Y), edge = behind || k > 1; if (edge) { x /= Math.max(k, .001); y /= Math.max(k, .001); }
    yon.style.transform = `translate(${((x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - y) / 2 * innerHeight).toFixed(1)}px)`; ok.style.transform = edge ? `rotate(${Math.atan2(x * innerWidth, y * innerHeight).toFixed(2)}rad)` : 'rotate(3.1416rad)';
    const m = Math.round(Math.max(near, path ? path.len : 0)) + ' m' + (up ? ', üst kat' : ''); if (mt._t !== m) mt.textContent = mt._t = m;
  }
  const api = {
    ask() { if (cool <= 0 && G.state === 'play') advance(true); },
    reset() { id = ''; t = step = show = wrong = 0; best = 1e9; path = null; pt = 0; paint(''); yon.hidden = true; },
    // Yanlış şifre: ikinci denemeden sonra bekletmeden yardım et.
    wrong() { if (++wrong >= 2 && step < 2) { step = 1; advance(); } },
    died() { if ((G.tries || 0) < 2) return; const o = G.level.hunt && !G.level.hunt.run ? OLUM.sayma : OLUM[G.phase] || (G.phase && OLUM[G.chapter]), s = typeof o === 'function' ? o() : o; if (s) G.note(s, 6); },
    tick(dt) {
      cool -= dt; const g = now();
      if (!g) { paint(''); yon.hidden = true; $('note').style.top = ''; return; }
      if (g[0] !== id) { id = g[0]; t = step = show = wrong = 0; best = 1e9; path = null; pt = 0; }
      // Hedefe yaklaşan oyuncu takılmış sayılmaz.
      if (g[3] && !step) { const d = Math.hypot(g[3].x - G.pos.x, g[3].z - G.pos.z); if (d < best - 2.5) { if (best < 1e8) t = Math.max(0, t - 7); best = d; } }
      t += dt * G.Z.ipucu; if (step < 3 && t > WAIT[step]) advance();
      if (show > 0) show -= dt;
      paint(step > 1 ? g[2] : step === 1 && show > 0 ? g[1] : t > 12 || step === 1 ? (G.touch ? '' : 'H: ipucu') : ''); box.classList.toggle('az', box._t === 'H: ipucu');
      box.style.top = $('obj').offsetTop + $('obj').offsetHeight + 7 + 'px'; arrow(g, dt);
      // Dar ekranda bildirimler ipucunun altına iner.
      $('note').style.top = G.touch && !box.hidden && box.textContent ? box.offsetTop + box.offsetHeight + 8 + 'px' : '';
    },
    get state() { return { id, step, t, path }; }, GOREV,
  };
  return api;
})();
