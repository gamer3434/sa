'use strict';
// Arda'nın telefonu: mesajlar, açılmayan YouTube, Yılan ve FlyBird. Açıkken oyun durur.
const PHONE = (() => {
  const KISI = { anne: ['Anne', '#b0506b'], bro: ['Bro', '#3b7f63'], elif: ['Elif (kardeşim)', '#6a58b8'] };
  // Her düğüm: gelen iletiler (m), yanıtlar (y). Yanıt: [gönderilen, sonraki düğüm].
  const D = {
    giris: {
      anne: { saat: '01.52', m: ['Oğlum uyudun mu?', 'Simidi poşete sardım, peynir de dolapta. Yemeden çıkma.'], y: [
        ['Uyandım anne, şimdi yiyorum', { m: ['Gecenin ikisinde mi?', 'Afiyet olsun kuzum. Çıkarsan montunu giy.'] }],
        ['Bu gece çekimim var', { m: ['Yine mi o kamera...', 'Nereye gidiyorsun?'], y: [
          ['Karaağaç\'a', { m: ['Arda.', 'Oraya gitme.', 'Sabah konuşalım. Lütfen.'] }],
          ['Yakına, merak etme', { m: ['Ararsan açarım. Uyumuyorum zaten.'] }]] }]] },
      bro: { saat: '01.31', m: ['kanka yeni video ne zaman', 'uyuyamıyorum flybirdde 15 yaptım geç de görelim'], y: [
        ['Bu gece çekiyorum. Terk edilmiş hastane.', { m: ['OHA', 'yalnız mı gidiyosun mal mısın', 'varınca yaz. yazmazsan polisi ararım'] }],
        ['15 ne ya, izle şimdi', { m: ['hadi bakalım 😂', 'yenersen sana döner'] }]] },
      elif: { saat: '00.58', m: ['abi boncuk nasıl', 'fotosunu at'], y: [
        ['Mırlıyor. Seni özledi.', { m: ['yalan o kimseyi özlemez 😹'], y: [
          ['Sen niye uyumadın?', { m: ['kötü rüya gördüm', 'uzun kollu biri kapının arkasında sayı sayıyodu', 'senin sesinle'] }]] }],
        ['Sen niye uyumadın?', { m: ['kötü rüya gördüm', 'uzun kollu biri kapının arkasında sayı sayıyodu', 'senin sesinle'] }]] },
    },
    hastane: { bro: { saat: '02.29', m: ['vardın mı', 'mesajlarım tek tik'], y: [['Vardım. İçerisi çok sessiz.', 0]] }, anne: { saat: '02.31', m: ['Arda telefonun çekmiyor.', 'Neredesin?'], y: [['İyiyim anne', 0]] } },
    okul: { elif: { saat: '03.12', m: ['abi zili niye çalmıyosun', 'kapının önünde dikiliyosun', 'kolların niye uzun'], y: [['Elif kapıyı açma', 0]] } },
    ev: { anne: { saat: '03.58', m: ['O eve gittiysen hemen çık.', 'Işıkları kapatma.'], y: [['Anne burası neresi?', 0]] } },
    bolum2: { bro: { saat: '03.33', m: ['kanka beni sen mi aradın', 'açtım sadece nefes sesi vardı', 'sonra biri 47 dedi kapattı'], y: [['Ben aramadım', 0]] } },
    bolum3: { elif: { saat: '04.47', m: ['abi boncuk dolaba bakıp tıslıyo', '47 dakikadır', 'dolaptan senin sesin geliyo'], y: [['Dolabı açma. Dışarı çık.', 0]] } },
  };
  const SIRA = ['giris', 'hastane', 'okul', 'ev', 'bolum2', 'bolum3'];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  let th = {}, app = '', talk = '', raf = 0, game = null, ch = 'giris', ytN = 0, timers = [];
  const root = () => $('pApp'), signal = () => ch === 'giris', later = (f, s) => { const i = setTimeout(() => { timers = timers.filter(q => q !== i); f(); }, s * 1000); timers.push(i); };
  const best = k => store.get('rekor.' + k, 0), setBest = (k, v) => { if (v > best(k)) { store.set('rekor.' + k, v); return true; } };
  const unread = () => Object.values(th).reduce((a, t) => a + t.n, 0);
  const badge = () => { const n = unread(); $('msgN').textContent = n ? '✉ ' + n : ''; $('tM').classList.toggle('yeni', !!n); };

  // ---- Mesajlar ----
  function add(k, text, mine, saat, old) { const t = th[k] ||= { log: [], n: 0, y: null }; t.log.push({ text, mine, saat }); t.at = ++add.i; if (!mine && !old && !(app === 'mesaj' && talk === k)) t.n++; }
  add.i = 0;
  function begin(c) {
    for (const i of timers) clearTimeout(i); timers = []; ch = c; ytN = 0;
    const log = c === 'giris' ? {} : store.get('tel', {}); th = {}; if (c === 'giris') store.set('tel', {});
    // Önceki bölümlerin konuşmaları, oyuncunun verdiği yanıtlarla birlikte durur.
    for (const b of SIRA.slice(0, SIRA.indexOf(c) + 1)) for (const [k, n0] of Object.entries(D[b] || {})) {
      const now = b === c; let n = n0; for (const m of n.m) add(k, m, 0, n0.saat, !now);
      if (!now) for (const i of log[b + k] || []) { const y = n.y && n.y[i]; if (!y) break; add(k, y[0], y[1] ? 1 : 2, n0.saat, 1); n = y[1]; if (!n) break; for (const m of n.m) add(k, m, 0, n0.saat, 1); }
      th[k].y = now ? n.y : null;
    }
    badge();
  }
  function reply(k, i) {
    const t = th[k], [text, next] = t.y[i], log = store.get('tel', {}); (log[ch + k] ||= []).push(i); store.set('tel', log);
    t.y = null; add(k, text, signal() && next ? 1 : 2, clock()); SND.click(); draw(); if (!next || !signal()) return later(() => SND.beep(320), .4);
    let s = .9; t.yaz = 1; for (const m of next.m) { s += .7 + m.length * .03; later(() => { add(k, m, 0, clock()); SND.ping(); badge(); if (app === 'mesaj') draw(); }, s); }
    later(() => { t.yaz = 0; t.y = next.y || null; if (app === 'mesaj') draw(); }, s + .05);
  }
  const clock = () => { const s = G.clock | 0; return String((s / 3600 | 0) % 24).padStart(2, '0') + '.' + String((s / 60 | 0) % 60).padStart(2, '0'); };
  const A = {
    ev(r) {
      const g = el('div', 'pGrid'); for (const [id, ad, ic] of [['mesaj', 'Mesajlar', 'mesaj'], ['yt', 'YouTube', 'yt'], ['yilan', 'Yılan', 'yilan'], ['kus', 'FlyBird', 'kus']]) { const b = el('button'); b.append(el('i', 'ic ' + ic), el('span', '', ad)); if (id === 'mesaj' && unread()) b.firstChild.append(el('b', '', unread())); b.onclick = () => go(id); g.append(b); }
      r.append(el('div', 'pSaat', clock()), el('div', 'pGun', '17 Ekim Cumartesi'), g);
    },
    mesaj(r) {
      if (!talk) { r.append(head('Mesajlar')); const l = el('div', 'pList'); for (const [k, t] of Object.entries(th).sort((a, b) => b[1].at - a[1].at)) { const b = el('button'), x = t.log[t.log.length - 1], q = el('span'); b.append(face(k), q); q.append(el('b', '', KISI[k][0]), el('small', '', (x.mine ? 'Sen: ' : '') + x.text)); if (t.n) b.append(el('em', '', t.n)); b.onclick = () => { talk = k; SND.click(); draw(); }; l.append(b); } return r.append(l); }
      const t = th[talk]; t.n = 0; badge(); r.append(head(KISI[talk][0], talk)); const l = el('div', 'pTalk');
      for (const m of t.log) { const p = el('p', m.mine ? 'ben' : ''); p.append(el('span', '', m.text), el('small', '', m.mine === 2 ? '! Gönderilemedi' : m.saat)); l.append(p); } if (t.yaz) l.append(el('p', 'yaz', '• • •')); r.append(l);
      const y = el('div', 'pYan'); (t.y || []).forEach((o, i) => { const b = el('button', '', o[0]); b.onclick = () => reply(talk, i); y.append(b); }); if (!t.y && !t.yaz) y.append(el('small', '', signal() ? 'Yeni ileti yok' : 'Servis yok')); r.append(y); l.scrollTop = 1e6;
    },
    yt(r) {
      r.append(head('YouTube')); const b = el('div', 'pYt'); r.append(b);
      const turn = () => { b.textContent = ''; b.append(el('i', 'ic yt buyuk'), el('i', 'don')); later(() => { if (app !== 'yt') return; ytN++; b.textContent = ''; b.append(el('i', 'bulut'), el('b', '', 'Bağlantı yok'), el('p', '', ytN < 3 ? 'Videolar yüklenemedi. İnternet bağlantını kontrol et.' : ytN === 3 ? 'Videolar yüklenemedi. (47)' : 'Şu anda seni izleyen: 1 kişi')); if (ytN > 3) SND.breath(.6); else SND.beep(300); const q = el('button', '', 'Tekrar dene'); q.onclick = turn; b.append(q); }, 1.8); }; turn();
    },
    yilan(r) { play(r, 'Yılan', 'yilan', snake, G.touch ? 'Parmağını kaydırarak yön ver' : 'Ok tuşları ya da WASD'); },
    kus(r) { play(r, 'FlyBird', 'kus', bird, G.touch ? 'Dokun: kanat çırp' : 'Boşluk ya da tık: kanat çırp'); },
  };
  const face = k => { const i = el('i', 'yuz', KISI[k][0][0]); i.style.background = KISI[k][1]; return i; };
  function head(ad, k) { const h = el('header'), b = el('button', 'geri', '‹'); b.setAttribute('aria-label', 'Geri'); b.onclick = back; h.append(b); if (k) h.append(face(k)); h.append(el('b', '', ad)); return h; }
  function go(a) { SND.click(); app = a; talk = ''; draw(); }
  function back() { SND.click(); if (app === 'mesaj' && talk) talk = ''; else if (app) app = ''; else return G.phone(); draw(); }
  function draw() { cancelAnimationFrame(raf); game = null; const r = root(); r.textContent = ''; r.className = app || 'ana'; $('pSaat2').textContent = clock(); $('pCek').textContent = signal() ? '▂▄▆ 4G' : 'Servis yok'; A[app || 'ev'](r); }

  // ---- Oyunlar ----
  function play(r, ad, key, make, hint) {
    r.append(head(ad)); const sc = el('span', 'skor', '0'); r.firstChild.append(sc); const c = el('canvas', 'oyun'); r.append(c); const box = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), w = Math.max(120, box.width), h = Math.max(120, box.height); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k);
    let s, st = 'bekle', last = 0, over = 0;
    const reset = () => { s = make(w, h); sc.textContent = '0'; };
    const text = (a, b, y) => { g.textAlign = 'center'; g.fillStyle = 'rgba(4,8,8,.72)'; g.fillRect(0, h / 2 - 46, w, 92); g.fillStyle = '#fff'; g.font = '600 24px Oswald'; g.fillText(a, w / 2, h / 2 - 10); g.font = '14px Oswald'; g.fillStyle = '#d5ddd4'; g.fillText(b, w / 2, h / 2 + 13); g.fillText(y, w / 2, h / 2 + 33); };
    reset();
    game = { get s() { return s; }, get st() { return st; }, in(d) { if (st !== 'oyna') { if (performance.now() - over < 450) return; if (st === 'bitti') reset(); st = 'oyna'; } s.in(d); } };
    const f = now => {
      if (app !== key || $('phone').hidden) return; raf = requestAnimationFrame(f); const dt = Math.min(.04, (now - (last || now)) / 1000); last = now;
      if (st === 'oyna') { const p = s.n; if (!s.step(dt)) { st = 'bitti'; over = now; SND.beep(170); navigator.vibrate?.(60); s.yeni = setBest(key, s.n); if (key === 'kus' && s.n > 15 && signal() && !th.bro.dost) { th.bro.dost = 1; later(() => { add('bro', s.n + ' mi?? hile var bunda', 0, clock()); add('bro', 'tamam döner benden', 0, clock()); SND.ping(); badge(); }, 2.5); } } if (s.n !== p) { sc.textContent = s.n; SND.beep(key === 'kus' ? 1250 : 820); } }
      s.draw(g); if (st === 'bekle') text(ad, hint, 'Rekor: ' + best(key)); if (st === 'bitti') text(s.yeni ? 'Yeni rekor: ' + s.n : 'Bitti: ' + s.n, 'Rekor: ' + best(key), G.touch ? 'Yeniden başlamak için dokun' : 'Yeniden: boşluk ya da tık');
    }; raf = requestAnimationFrame(f);
    let x0 = 0, y0 = 0, on = 0; c.onpointerdown = e => { e.preventDefault(); x0 = e.clientX; y0 = e.clientY; on = 1; if (key === 'kus') game.in('yukari'); else if (st !== 'oyna') game.in(''); };
    c.onpointermove = e => { if (!on || key === 'kus') return; const x = e.clientX - x0, y = e.clientY - y0; if (Math.hypot(x, y) < 16) return; game.in(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'sag' : 'sol') : y > 0 ? 'asagi' : 'yukari'); x0 = e.clientX; y0 = e.clientY; }; c.onpointerup = c.onpointercancel = () => on = 0;
  }
  function snake(w, h) {
    const z = Math.max(13, Math.round(w / 17)), X = Math.floor(w / z), Y = Math.floor(h / z), ox = (w - X * z) / 2, oy = (h - Y * z) / 2, V = { sag: [1, 0], sol: [-1, 0], asagi: [0, 1], yukari: [0, -1] }; let b = [3, 2, 1].map(x => [x + 2, Y >> 1]), d = [1, 0], q = [], t = 0, food;
    const put = () => { const f = []; for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) if (!b.some(p => p[0] === x && p[1] === y)) f.push([x, y]); food = f[Math.random() * f.length | 0]; }; put();
    return { n: 0, get body() { return b; }, get food() { return food; }, size: [X, Y], in(k) { const v = V[k], l = q[q.length - 1] || d; if (v && q.length < 3 && (v[0] !== -l[0] || v[1] !== -l[1]) && (v[0] !== l[0] || v[1] !== l[1])) q.push(v); },
      step(dt) { t += dt; const sp = Math.max(.07, .15 - this.n * .003); while (t > sp) { t -= sp; if (q.length) d = q.shift(); const p = [b[0][0] + d[0], b[0][1] + d[1]], eat = food && p[0] === food[0] && p[1] === food[1]; if (p[0] < 0 || p[1] < 0 || p[0] >= X || p[1] >= Y || b.some((o, i) => (eat || i < b.length - 1) && o[0] === p[0] && o[1] === p[1])) return false; b.unshift(p); if (eat) { this.n++; put(); if (!food) return false; } else b.pop(); } return true; },
      draw(g) { g.fillStyle = '#10180f'; g.fillRect(0, 0, w, h); g.fillStyle = '#9cb36b'; g.fillRect(ox, oy, X * z, Y * z); g.fillStyle = 'rgba(30,48,20,.07)'; for (let y = 0; y < Y; y++) for (let x = y % 2; x < X; x += 2) g.fillRect(ox + x * z, oy + y * z, z, z); if (food) { g.fillStyle = '#8d2a20'; g.beginPath(); g.arc(ox + (food[0] + .5) * z, oy + (food[1] + .55) * z, z * .36, 0, 7); g.fill(); g.fillStyle = '#2c4420'; g.fillRect(ox + (food[0] + .47) * z, oy + food[1] * z, z * .12, z * .28); } b.forEach((p, i) => { g.fillStyle = i ? (i % 2 ? '#2b4420' : '#345226') : '#1d3016'; g.fillRect(ox + p[0] * z + 1, oy + p[1] * z + 1, z - 2, z - 2); }); const [x, y] = b[0]; g.fillStyle = '#e9f0c9'; for (const s of [-1, 1]) g.fillRect(ox + (x + .5 + d[0] * .2 + d[1] * .22 * s) * z - 1.5, oy + (y + .5 + d[1] * .2 + d[0] * .22 * s) * z - 1.5, 3, 3); } };
  }
  function bird(w, h) {
    const H = 420, k = h / H, W = w / k, gap = 128, pw = 46, bx = W * .3, gr = 34; let y = H * .45, v = 0, t = 0, ps = [], nx = W + 40, wing = 0;
    return { n: 0, get y() { return y; }, get next() { return ps.find(p => p.x + pw > bx - 12); }, gap, in() { v = -250; wing = .25; },
      step(dt) { t += dt; wing = Math.max(0, wing - dt); v += 800 * dt; y += v * dt; const s = 112 + Math.min(40, this.n * 1.5); nx -= s * dt; if (nx < W) { ps.push({ x: nx + 40, g: 54 + Math.random() * (H - gr - gap - 108) }); nx += 168; } for (const p of ps) { p.x -= s * dt; if (!p.ok && p.x + pw < bx - 11) { p.ok = 1; this.n++; } } if (ps[0] && ps[0].x < -pw) ps.shift(); if (y < 8) { y = 8; v = 0; } if (y > H - gr - 10) return false; return !ps.some(p => bx + 11 > p.x && bx - 11 < p.x + pw && (y - 9 < p.g || y + 9 > p.g + gap)); },
      draw(g) { g.save(); g.scale(k, k); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#16233f'); q.addColorStop(1, '#5a4a78'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = '#e9e3c8'; g.beginPath(); g.arc(W * .78, 62, 19, 0, 7); g.fill(); g.fillStyle = '#22264a'; for (let i = 0; i < 12; i++) { const x = ((i * 47 - t * 18) % (W + 60) + W + 60) % (W + 60) - 50; g.fillRect(x, H - gr - 46 - i * 31 % 52, 40, 130); }
        for (const p of ps) { const s = g.createLinearGradient(p.x, 0, p.x + pw, 0); s.addColorStop(0, '#3f7a45'); s.addColorStop(.35, '#7cb765'); s.addColorStop(1, '#28532f'); g.fillStyle = s; g.fillRect(p.x, -2, pw, p.g); g.fillRect(p.x, p.g + gap, pw, H); g.fillRect(p.x - 4, p.g - 16, pw + 8, 16); g.fillRect(p.x - 4, p.g + gap, pw + 8, 16); g.strokeStyle = '#17331c'; g.strokeRect(p.x - 4, p.g - 16, pw + 8, 16); g.strokeRect(p.x - 4, p.g + gap, pw + 8, 16); }
        g.fillStyle = '#3d3128'; g.fillRect(0, H - gr, W, gr); g.fillStyle = '#5d7a3a'; g.fillRect(0, H - gr, W, 7); g.translate(bx, y); g.rotate(Math.max(-.4, Math.min(1.1, v / 420))); g.fillStyle = '#e07a2c'; g.beginPath(); g.ellipse(0, 0, 14, 11, 0, 0, 7); g.fill(); g.fillStyle = '#f2c48a'; g.beginPath(); g.ellipse(2, 4, 9, 6, 0, 0, 7); g.fill(); g.fillStyle = '#9c4a17'; g.beginPath(); g.ellipse(-6, wing > 0 ? -4 : 2, 8, 5, wing > 0 ? .7 : -.4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(7, -4, 4, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(8.3, -4, 1.8, 0, 7); g.fill(); g.fillStyle = '#f3d23c'; g.beginPath(); g.moveTo(12, -1); g.lineTo(21, 2); g.lineTo(12, 5); g.fill(); g.restore(); } };
  }
  const KEY = { ArrowUp: 'yukari', KeyW: 'yukari', Space: 'yukari', ArrowDown: 'asagi', KeyS: 'asagi', ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag' };
  return { begin, open() { app = talk = ''; draw(); }, close() { cancelAnimationFrame(raf); game = null; app = talk = ''; root().textContent = ''; badge(); }, back, unread, get app() { return app; }, get game() { return game; }, go, set talk(k) { talk = k; draw(); }, get th() { return th; },
    key(c) { if (c === 'KeyT') return G.phone(); if (c === 'Escape' || c === 'Backspace') return back(); if (game && KEY[c]) { if (app === 'yilan' && c === 'Space') { if (game.st !== 'oyna') game.in(''); } else game.in(KEY[c]); } else if (app === 'mesaj' && talk && /^Digit[12]$/.test(c)) { const i = c[5] - 1; if (th[talk].y && th[talk].y[i]) reply(talk, i); } } };
})();
