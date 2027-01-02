'use strict';
// ---- Belgeler ----
const DOCS = {
  nobet: { t: 'Nöbet defteri', h: `<h2>Nöbet defteri, çocuk servisi</h2><p>3 Kasım 2004. 047 yine uyumadı. 02.30'da yatağından kalkıp koridorun sonuna baktı. “Orada duruyor” dedi. Kimse yoktu.</p><p>5 Kasım. Duvarlardaki çizimleri sildirdik. Sabaha aynı yerde, daha büyüktüler.</p><p>9 Kasım. Hademe istifa etti. Koridorda uzun boylu birini gördüğünü söylüyor.</p><p>Not: Arşivin anahtarı pano altında asılı. <strong>047'nin dosyasını geceleri açmayın.</strong></p>` },
  doktor: { t: 'Doktor notu', h: `<h2>Dr. Selim Karan, gözlem notu</h2><p>Hasta 8 yaşında, erkek. 17 Ekim gecesi arkadaşıyla okula gizlice girmiş. Sabah tek başına bulunmuş, elinde babasının kamerası.</p><p>“Ben çizdim. O da geldi” diyor. Ne çizdiğini sorunca susuyor.</p><p>Anısını bastırmayı seçtik. Aile taşınacak, çocuk hatırlamayacak. Doğru olanı yaptığımızdan emin değilim. <strong>Unutulan şey yok olmuyor, bekliyor.</strong></p>` },
  cizim: { t: 'Yatağın altındaki çizim', art: 'cizim', mem: 1, h: `<h2>Yatağın altındaki çizim</h2><canvas id="art" width="900" height="620"></canvas><p>Arka yüzünde: “Deniz ile ben. Arkadaki bizim değil.”</p>` },
  dosya: { t: 'Hasta dosyası 047', h: `<h2>ARDA YILMAZ<br>HASTA NO: 047</h2><p>Karaağaç Devlet Hastanesi, çocuk servisi<br>Giriş: 18 Ekim 2004, saat 02.30<br>Çıkış: 4 Aralık 2004</p><p>Yatış nedeni: Okulda yaşanan olay sonrası konuşma kaybı. Yanındaki çocuk: <em>████ █████</em>, bulunamadı.</p><p>Hasta, sürekli aynı figürü çiziyor. Personel figüre “Karalama” diyor.</p><p><strong>Son satır, farklı bir kalemle:</strong> Geri dönerse kamerasını elinden alın.</p>` },
  sinif: { t: 'Sınıf listesi 3-B', h: `<h2>Karaağaç İlkokulu, 3-B sınıfı</h2><p>045  Ceren Uslu\n046  Emre Tan\n<strong>047  Arda Yılmaz</strong>\n048  Deniz Aksoy\n049  Ozan Kaya</p><p>Kenarda kurşun kalemle: “Deniz'in dolabını açmayın. Kilidi hâlâ sıra arkadaşının numarası. 3-B'nin anahtarı da içeride kaldı, orada kalsın.”</p>` },
  gazete: { t: 'Gazete kupürü', h: `<h2>Okulda kaybolan çocuktan iz yok</h2><p>Karaağaç, 21 Ekim 2004. İlkokul öğrencisi Deniz Aksoy (8), dört gündür aranıyor. Deniz'in o gece bir arkadaşıyla okula girdiği ve saklambaç oynadıkları öğrenildi.</p><p>Bulunan arkadaşının elindeki kaset polise teslim edildi. Yetkililer, kaydın son bölümünün “açıklanamayacak derecede bozuk” olduğunu söyledi.</p>` },
  defter: { t: "Deniz'in defteri", hand: 1, mem: 1, h: `<h2>Deniz'in defteri</h2><p>Arda yeni bir şey çizmiş. Uzun kollu bir adam. Adı Karalama'ymış.</p><p>Her gece bir çizgi daha ekliyor. Dün çizimdeki adamın başı bize dönüktü. Arda ben çevirmedim dedi.</p><p>Yarın gece okulda saklambaç oynayacağız. Arda kamerayla çekecek. Kamerada onu görebiliyormuşuz.</p><p>Ben saklanacağım. O beni bulana kadar çıkmam. Söz.</p>` },
  anne: { t: 'Annenin mektubu', hand: 1, h: `<h2>Oğlum,</h2><p>Bu mektubu okuyorsan eve dönmüşsün demektir. Sana trafik kazası geçirdin dedik. Yalandı.</p><p>O gece kamerayı elinden zor aldık. “Kaydı durdurursam gider” diyordun, ama durdurmuyordun. Çünkü Deniz de gidecek sanıyordun.</p><p>Defterini odanda bıraktım. Yakmaya çalıştım, yanmadı.</p><p>Annen</p>` },
  kaset: { t: 'Kaset: 17 Ekim 2004', art: 'polaroid', mem: 1, h: `<h2>Kaset kutusu, 17 Ekim 2004</h2><canvas id="art" width="900" height="620"></canvas><p>Etikette çocuk yazısı: “Önüm arkam sağım solum sobe. Deniz hâlâ saklanıyor. Kimse sobelemedi.”</p>` },
  gunluk: { t: 'Eski günlük', hand: 1, h: `<h2>Son sayfa</h2><p>Arda hiçbir zaman bu olayları araştırmak için seçilmedi. O, yıllar önce yaşanan olayın bir parçasıydı.</p><p>Hastane onu susturdu. Okul onu bekledi. Ev onu çağırdı. Üçünü birbirine bağlayan tek bir çizgi vardı ve o çizgiyi bir çocuk çekti.</p><p>E-postayı kimin gönderdiğini merak ediyorsan gönderen kutuna bak, Arda. Saat 02.17. Uyuyordun.</p>` },
};
const MEM = () => (LEVELS[G.chapter]?.mems || ['cizim', 'defter', 'kaset']).filter(d => G.docs.includes(d)).length;
// Arda'nın çizdiği figür. Ölçüler özgün çizimden alındı (1932 birimlik tuval).
const FIG = {
  parts: [
    [[485,40],[1190,5],[1207,245],[1440,214],[1485,450],[1390,488],[1115,508],[620,546],[310,520],[236,300],[330,267],[577,266],[575,235],[487,110]],
    [[600,548],[1115,508],[1210,565],[1290,690],[1420,1290],[1275,1460],[1285,2230],[1060,2230],[930,1700],[880,2230],[640,2230],[583,1530],[520,1480],[470,1000],[520,680]],
    [[510,686],[350,800],[230,960],[165,1230],[195,1680],[232,1620],[373,1446],[435,1690],[500,1270],[470,1000]],
    [[1268,632],[1480,770],[1630,900],[1750,1180],[1800,1660],[1690,1600],[1588,1450],[1535,1775],[1405,1330],[1330,1000]],
  ],
  mouth: [[835,325],[905,322],[1000,370],[1035,500],[1130,720],[1180,1120],[1125,1250],[930,1268],[800,1215],[745,1050],[680,760],[745,455]],
  teeth: [[745,468,800,472],[785,497,892,482],[760,550,840,546],[722,612,823,596],[735,670,832,640],[706,790,845,742],[714,848,804,802],[745,896,834,842],[753,950,838,895],[772,1145,811,1090],[816,1200,843,1110],[925,342,912,420],[980,370,954,457],[1002,525,990,590],[1034,615,1034,658],[1070,702,1058,768],[1150,868,1092,885],[1174,962,1118,1000],[1035,1080,1110,1088],[1018,1152,1108,1196]],
  dots: [[701,746],[1059,662],[774,1038],[1120,1054],[958,1157],[912,1201],[828,406]],
};
function scribble(g, x, y, h, seed = 1, col) {
  const crayon = !col; col ||= '#4b1170'; let s = seed * 7919 + 13; const r = () => (s = s * 16807 % 2147483647) / 2147483647 - .5, k = h / 2240, X = a => x + (a - 980) * k, Y = b => y + (b - 2230) * k;
  const path = (p, j = 0) => { g.beginPath(); p.forEach(([a, b], i) => { const u = X(a + r() * j), v = Y(b + r() * j); i ? g.lineTo(u, v) : g.moveTo(u, v); }); g.closePath(); };
  g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = col;
  // Pastel boya gibi: sağlam dolgu, taşan kontur, üstünden geçilmiş çizgiler.
  for (const p of FIG.parts) {
    path(p); g.globalAlpha = crayon ? .86 : .5; g.fill(); g.globalAlpha = .8;
    for (let i = 0; i < 3; i++) { path(p, 34); g.lineWidth = h * .006; g.stroke(); }
    g.save(); path(p); g.clip(); g.globalAlpha = .34; g.strokeStyle = crayon ? '#2a0644' : col; g.lineWidth = h * .005; for (let i = 0; i < 64; i++) { const v = i * 36 + r() * 30; g.beginPath(); g.moveTo(X(130), Y(v + 190)); g.lineTo(X(1830), Y(v - 190 + r() * 60)); g.stroke(); } g.restore();
  }
  g.globalAlpha = 1; g.fillStyle = crayon ? '#1d0430' : 'rgba(0,0,0,.72)'; path(FIG.mouth); g.fill(); g.strokeStyle = crayon ? '#050305' : col; g.lineWidth = h * .0125; for (let i = 0; i < 2; i++) { path(FIG.mouth, 12); g.stroke(); }
  g.fillStyle = crayon ? '#efeadb' : col; for (const [a, b, c, d] of FIG.teeth) { const nx = -(d - b) * .13, ny = (c - a) * .13, mx = (a + c) / 2, my = (b + d) / 2; g.beginPath(); g.moveTo(X(a), Y(b)); g.quadraticCurveTo(X(mx + nx * 1.6), Y(my + ny * 1.6), X(c), Y(d)); g.quadraticCurveTo(X(mx - nx * 1.6), Y(my - ny * 1.6), X(a), Y(b)); g.fill(); } for (const [a, b] of FIG.dots) { g.beginPath(); g.arc(X(a), Y(b), 14 * k, 0, 7); g.fill(); }
  g.strokeStyle = crayon ? '#b01e2e' : col; g.lineWidth = h * .0125; for (const [a, b, c, d] of [[590, 333, 728, 316], [1048, 330, 1188, 311]]) { g.beginPath(); g.moveTo(X(a), Y(b)); g.lineTo(X(c), Y(d)); g.stroke(); }
  g.restore();
}
function kidFig(g, x, y, h, c) { g.strokeStyle = c; g.lineWidth = h * .035; g.lineCap = 'round'; g.beginPath(); g.arc(x, y - h * .84, h * .13, 0, 6.5); g.moveTo(x, y - h * .7); g.lineTo(x, y - h * .32); g.lineTo(x - h * .13, y); g.moveTo(x, y - h * .32); g.lineTo(x + h * .13, y); g.moveTo(x - h * .23, y - h * .5); g.lineTo(x + h * .23, y - h * .56); g.stroke(); g.lineWidth = h * .02; g.beginPath(); g.arc(x, y - h * .83, h * .06, .3, 2.8); g.stroke(); }
const ART = {
  cizim(g, W, H) { g.fillStyle = '#c4b792'; g.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(90,60,20,${.03 + i * .006})`; g.beginPath(); g.arc(W * .85, H * .2, 160 - i * 12, 0, 7); g.fill(); } g.strokeStyle = '#54743d'; g.lineWidth = 5; for (let i = 0; i < 90; i++) { g.beginPath(); g.moveTo(i * 10.4, H - 35); g.lineTo(i * 10.4 + 6, H - 62 - (i * 37 % 17)); g.stroke(); } kidFig(g, W * .27, H - 45, 250, '#26418a'); kidFig(g, W * .45, H - 45, 235, '#a0342c'); scribble(g, W * .72, H - 40, 540, 9); g.fillStyle = '#26418a'; g.font = '600 44px Caveat'; g.fillText('ben', W * .24, H - 320); g.fillStyle = '#a0342c'; g.fillText('Deniz', W * .4, H - 305); },
  polaroid(g, W, H) { g.fillStyle = '#151310'; g.fillRect(0, 0, W, H); const q = g.createRadialGradient(W * .4, H * .5, 20, W * .4, H * .5, W * .6); q.addColorStop(0, '#8d8a6c'); q.addColorStop(.5, '#37392d'); q.addColorStop(1, '#070706'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(20,20,16,.85)'; g.fillRect(W * .66, 60, 120, H - 130); kidS(g, W * .33, H - 70, 330, '#3c4a5c'); kidS(g, W * .47, H - 66, 310, '#7c342c'); scribble(g, W * .74, H - 70, 500, 23); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(230,230,200,${Math.random() * .16})`; g.fillRect(0, Math.random() * H, W, Math.random() * 3); } g.font = '40px VT323'; g.fillStyle = '#e8e3cf'; g.fillText('17.10.2004  02:30', 34, H - 24); },
  foto(g, W, H) { g.fillStyle = '#6f6248'; g.fillRect(0, 0, W, H); const q = g.createRadialGradient(W / 2, H * .45, 10, W / 2, H / 2, W * .8); q.addColorStop(0, '#b8a67e'); q.addColorStop(1, '#362c1d'); g.fillStyle = q; g.fillRect(0, 0, W, H); kidS(g, W / 2, H * .97, H * .82, '#4d5a50'); for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(240,225,190,${Math.random() * .25})`; g.lineWidth = Math.random() * 1.5; g.beginPath(); g.moveTo(Math.random() * W, Math.random() * H); g.lineTo(Math.random() * W, Math.random() * H); g.stroke(); } },
  aile(g, W, H) { g.fillStyle = '#5d523d'; g.fillRect(0, 0, W, H); const q = g.createRadialGradient(W / 2, H * .4, 10, W / 2, H / 2, W * .7); q.addColorStop(0, '#a8976f'); q.addColorStop(1, '#2c2417'); g.fillStyle = q; g.fillRect(0, 0, W, H); kidS(g, W * .28, H, H * .92, '#2c2c2c'); kidS(g, W * .72, H, H * .86, '#5c3a34'); kidS(g, W * .5, H, H * .56, '#4d5a50'); g.fillStyle = 'rgba(15,10,5,.9)'; g.beginPath(); g.arc(W * .28, H * .22, H * .11, 0, 7); g.fill(); },
};
function kidS(g, x, y, h, c) {
  // Eski fotoğraf: yumuşak omuz, yandan ışık, göz çukurlarında gölge.
  const grad = (x0, x1, a, b) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, a); q.addColorStop(1, b); return q; }, el = (cx, cy, rx, ry, a0 = 0, a1 = 7) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, a0, a1); g.fill(); };
  g.save(); g.fillStyle = c; g.beginPath(); g.moveTo(x - h * .05, y - h * .745); g.bezierCurveTo(x - h * .15, y - h * .71, x - h * .165, y - h * .66, x - h * .18, y - h * .5); g.quadraticCurveTo(x - h * .195, y - h * .36, x - h * .17, y - h * .3); g.lineTo(x - h * .135, y - h * .3); g.lineTo(x - h * .12, y); g.lineTo(x - h * .02, y); g.lineTo(x, y - h * .26); g.lineTo(x + h * .02, y); g.lineTo(x + h * .12, y); g.lineTo(x + h * .135, y - h * .3); g.lineTo(x + h * .17, y - h * .3); g.quadraticCurveTo(x + h * .195, y - h * .36, x + h * .18, y - h * .5); g.bezierCurveTo(x + h * .165, y - h * .66, x + h * .15, y - h * .71, x + h * .05, y - h * .745); g.fill(); g.clip(); g.fillStyle = grad(x - h * .2, x + h * .2, 'rgba(255,240,205,.16)', 'rgba(0,0,0,.6)'); g.fillRect(x - h * .25, y - h, h * .5, h); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = h * .006; g.beginPath(); g.moveTo(x, y - h * .72); g.lineTo(x, y - h * .3); g.moveTo(x - h * .125, y - h * .6); g.lineTo(x - h * .13, y - h * .32); g.moveTo(x + h * .125, y - h * .6); g.lineTo(x + h * .13, y - h * .32); g.stroke(); g.restore();
  g.fillStyle = '#d8ccab'; g.beginPath(); g.moveTo(x - h * .06, y - h * .742); g.lineTo(x, y - h * .69); g.lineTo(x + h * .06, y - h * .742); g.fill(); g.fillStyle = '#7c5d46'; g.fillRect(x - h * .032, y - h * .79, h * .064, h * .065);
  g.fillStyle = grad(x - h * .08, x + h * .085, '#c9a684', '#5b402d'); el(x - h * .074, y - h * .835, h * .014, h * .022); el(x + h * .074, y - h * .835, h * .014, h * .022); g.beginPath(); g.moveTo(x - h * .072, y - h * .87); g.bezierCurveTo(x - h * .077, y - h * .79, x - h * .042, y - h * .742, x, y - h * .74); g.bezierCurveTo(x + h * .042, y - h * .742, x + h * .077, y - h * .79, x + h * .072, y - h * .87); g.bezierCurveTo(x + h * .06, y - h * .96, x - h * .06, y - h * .96, x - h * .072, y - h * .87); g.fill();
  for (const s of [-1, 1]) { const ex = x + s * h * .030, ey = y - h * .842, q = g.createRadialGradient(ex, ey, 0, ex, ey, h * .026); q.addColorStop(0, 'rgba(18,10,5,.95)'); q.addColorStop(.4, 'rgba(30,18,10,.62)'); q.addColorStop(1, 'rgba(40,24,14,0)'); g.fillStyle = q; el(ex, ey, h * .026, h * .019); g.strokeStyle = 'rgba(28,18,11,.7)'; g.lineWidth = h * .006; g.beginPath(); g.moveTo(ex - h * .018, ey - h * .021); g.lineTo(ex + h * .018, ey - h * .022); g.stroke(); }
  g.fillStyle = 'rgba(50,28,16,.38)'; g.beginPath(); g.moveTo(x + h * .002, y - h * .835); g.lineTo(x + h * .013, y - h * .806); g.lineTo(x - h * .005, y - h * .803); g.fill(); g.strokeStyle = 'rgba(70,32,22,.8)'; g.lineWidth = h * .006; g.beginPath(); g.moveTo(x - h * .021, y - h * .779); g.quadraticCurveTo(x, y - h * .777, x + h * .021, y - h * .781); g.stroke();
  g.fillStyle = '#17100b'; g.beginPath(); g.moveTo(x - h * .08, y - h * .855); g.bezierCurveTo(x - h * .1, y - h * .98, x + h * .1, y - h * .985, x + h * .082, y - h * .852); g.quadraticCurveTo(x + h * .068, y - h * .90, x + h * .03, y - h * .898); g.quadraticCurveTo(x - h * .04, y - h * .888, x - h * .062, y - h * .897); g.quadraticCurveTo(x - h * .073, y - h * .88, x - h * .08, y - h * .855); g.fill();
}

const aged = f => (g, W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d'), W, H); const s = document.createElement('canvas'); s.width = W / 3.4 | 0; s.height = H / 3.4 | 0; const q = s.getContext('2d'); q.drawImage(c, 0, 0, s.width, s.height); g.drawImage(s, 0, 0, W, H); g.globalAlpha = .35; g.drawImage(c, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'color'; g.fillStyle = '#7a6748'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; const v = g.createRadialGradient(W / 2, H * .45, H * .2, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(20,12,4,0)'); v.addColorStop(1, 'rgba(12,7,2,.85)'); g.fillStyle = v; g.fillRect(0, 0, W, H); for (let i = 0; i < 5000; i++) { g.fillStyle = Math.random() > .5 ? 'rgba(255,240,205,.07)' : 'rgba(0,0,0,.13)'; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); } };
// ---- Ortak ----
const TX = {}; const tx = (k, f) => TX[k] ||= f(); const blood = i => tx('b' + i, () => TEX.splat(i, 38, 10, 7, .16, .47)), stain = i => tx('s' + i, () => TEX.splat(i + 20, 24, 20, 12, .3, .36));
const artTex = (k, w, h, f, bg) => tx(k, () => TEX.canvas(w, h, (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } f(g, W, H); }));
const wallScrib = (b, x, y, z, h, ry, seed = 3) => b.decal(artTex('scr' + seed, 512, 768, (g, W, H) => scribble(g, W / 2, H * .97, H * .93, seed)), x, y, z, h * .667, h, ry);
function trace(b,x,z,sign) {
  const print=artTex('bloody-palm',384,640,c=>{
    let seed=149;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    function stain(x,y,rx,ry,angle){
      for(let i=0;i<360;i++) {
        const theta=rand()*Math.PI*2,d=Math.sqrt(rand()),u=rx*d*Math.cos(theta),v=ry*d*Math.sin(theta);
        c.fillStyle='rgba('+(69+rand()*43|0)+',9,6,'+(.14+rand()*.54)+')';
        c.beginPath();c.ellipse(x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle),rand()*5+.3,rand()*8+.4,angle,0,Math.PI*2);c.fill();
      }
    }
    stain(194,279,83,77,-.3);stain(146,325,42,58,-.38);stain(91,248,23,77,-.68);
    for(let i=0;i<4;i++){
      const h=[142,104,114,168][i],x=132+49*i;
      stain(x,h,16,73-i*4,(i-1)*.14);
      c.fillStyle='#560c09bc';
      for(let j=0;j<5;j++){
        const u=x+rand()*27-14, end=350+rand()*246;
        c.beginPath();c.moveTo(u,260);c.lineTo(u+2+rand()*7,260);c.lineTo(u+1,end);c.fill();
        c.beginPath();c.ellipse(u+1,end,2,5,0,0,7);c.fill();
      }
    }
    c.globalCompositeOperation='destination-out';
    for(let i=0;i<3800;i++) c.fillRect(rand()*384,rand()*640,rand()*3,rand()*6);
  });
  b.decal(print,x,1.30,z,.35,.58,sign*Math.PI/2,false,.11*sign,{roughness:.44});
  b.decal(blood(13),x*.58,.009,z-.6,.82,1.45,0,true,.22*sign);
}
function battery(x, y, z) { const m = new THREE.Group(), a = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .06, 14), MATS.get('dark')), b = new THREE.Mesh(new THREE.CylinderGeometry(.0165, .0165, .022, 14), new THREE.MeshStandardMaterial({ color: 0xc07a28, metalness: .7, roughness: .3, emissive: 0x1c0c02 })); b.position.y = .02; for (const dx of [0, .037]) { const c = new THREE.Group(); c.add(a.clone(), b.clone()); c.position.x = dx; m.add(c); } m.position.set(x, y + .03, z); m.rotation.y = x * 7; G.level.b.root.add(m); G.act({ pos: V3(x, y + .06, z), label: 'Pili al', once: 1, fn() { m.visible = false; G.spare++; SND.click(); G.note('Yedek pil +1'); } }); }
function sheetDoc(id, x, y, z, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(o.w || .21, o.h || .3), new THREE.MeshStandardMaterial({ map: o.map || artTex('dc' + id, 256, 360, (g, W, H) => { g.fillStyle = '#b9ae90'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a3222'; g.fillRect(24, 26, 130, 9); for (let i = 0; i < 17; i++) g.fillRect(24, 58 + i * 16, 120 + (i * 53 % 88), 3); }), roughness: .9, side: 2 })); m.position.set(x, y, z); if (o.wall !== undefined) m.rotation.y = o.wall; else m.rotation.set(-Math.PI / 2, 0, o.rot || .3); m.receiveShadow = true; G.level.b.root.add(m); G.act({ pos: V3(x, y + .03, z), sheet: true, label: o.label || 'Oku: ' + DOCS[id].t, r: o.r, when: o.when, async fn() { await G.doc(id); o.after && o.after(); } }); return m; }
const zone = (x0, x1, z0, z1, fn, when) => G.zones.push({ x0, x1, z0, z1, fn, when });
const say = (a, b, c) => G.say(a, b, c), after = (t, f) => G.after(t, f), door = id => G.level.b.doors.find(d => d.id === id);

const LEVELS = {
  // =============== HASTANE ===============
  hastane: {
    place: 'KARAAĞAÇ DEVLET HASTANESİ', card: ['Karaağaç Devlet Hastanesi', 'Gece 02.30'], step: 'tile', clock: 2 * 3600 + 30 * 60, spawn: [0, .9, 0], need: ['tiles', 'floor', 'plaster', 'paint', 'metal', 'fabric', 'wood', 'skin'],
    build(b) {
      b.wallMat = 'tiles'; b.frameMat = 'frame'; b.doorMat = 'doorH'; const D = (c, o = {}) => ({ c, w: 1.15, type: 'door', transom: 1, ...o });
      b.wall('z', 2, 2, -44.0, []); // sayaç yönü için aşağıda yeniden kurulur
      b.buf.clear(); b.solids.length = 0;
      b.wall('z', 1.95, -44, 2, [D(-3.5, { dir: 1, style: 'glass', open: 1 }), D(-10, { dead: 1, label: 'Kilitli' }), D(-16, { id: 'arsiv', dir: 1, lock: 'arsiv', label: 'Arşiv' }), D(-23.4, { dead: 1 }), D(-30, { id: 'amel', dir: 1, style: 'glass', w: 1.3 }), D(-39, { dead: 1 })]);
      b.wall('z', -1.95, -44, 2, [D(-7, { id: 'kogus', dir: -1 }), D(-14.4, { dead: 1 }), D(-20.5, { id: 'hemsire', dir: -1, style: 'glass' }), D(-26.8, { dead: 1 }), D(-32, { dir: -1, open: .55 }), D(-39, { dead: 1 })]);
      b.wall('x', 2, -1.95, 1.95, [{ c: 0, w: 1.8, type: 'door', style: 'glass', id: 'giris', dead: 1, transom: 1, label: 'Kapı açılmıyor' }]); b.wall('x', -44, -1.95, 1.95, [{ c: 0, w: 2.6, h: 2.6, sill: .02, type: 'window', glow: 'moonhi', bars: 6 }]);
      b.floor(-1.95, -44, 1.95, 2, 'floor'); b.ceil(-1.95, -44, 1.95, 2, 'plaster');
      for (const z of [-11.8, -24.8, -36]) { b.box('frame', 0, 2.72, z, 3.9, .28, .22); for (const s of [-1, 1]) b.box('frame', s * 1.84, 0, z, .14, 2.8, .24); }
      P.pipes(b, -1.15, 2, -44); b.cyl('metal', [1.4, 2.9, 2], [1.4, 2.9, -44], .03); for (const z of [-6, -19, -33]) b.cyl('metal', [-1.95, 2.93, z], [1.95, 2.93, z], .022);
      const R = (x0, z0, x1, z1, f = 'floor') => { b.wall('x', z0, x0, x1); b.wall('x', z1, x0, x1); const o = Math.abs(x0) > Math.abs(x1) ? x0 : x1; b.wall('z', o, z0, z1, [{ c: (z0 + z1) / 2, w: 1.7, h: 2.3, sill: .95, type: 'window', bars: 3 }]); b.floor(x0, z0, x1, z1, f); b.ceil(x0, z0, x1, z1, 'plaster'); };
      R(1.95, -7, 7.6, .2); R(1.95, -20, 7.6, -12.4); R(1.95, -35, 8.2, -25.6); R(-7.8, -12.4, -1.95, -2.6); R(-7.4, -24.4, -1.95, -16.8); R(-7.4, -36, -1.95, -28.6);
      // koridor lambaları
      const l = (z, o) => b.lamp(0, 3, z, o); this.L = [l(-2.5, { int: 24 }), l(-9, { on: 0 }), l(-15.5, { flick: .5, int: 24 }), l(-22, { int: 15 }), l(-28.5, { on: 0 }), l(-34.5, { int: 26, flick: .25 }), l(-40.5, { int: 20 })];
      b.accent(0, 1.6, -42.6, 0x7fc4c0, 9, 13); b.accent(6.6, 1.7, -3.4, 0x6f9ca4, 2.0, 6); b.accent(-6.9, 1.7, -7.5, 0x6f9ca4, 2.4, 7); b.accent(-6.6, 1.7, -20.6, 0x6f9ca4, 2, 6); b.accent(7.2, 1.7, -30.3, 0x7fb0a8, 2.4, 7); b.accent(6.8, 1.7, -16.2, 0x6f9ca4, 1.8, 6); b.accent(-6.6, 1.7, -32.3, 0x6f9ca4, 2, 6);
      // koridor eşyaları
      b.at(-1.72, 0, -1.4, Math.PI / 2, P.radiator); b.at(-1.72, 0, -10.8, Math.PI / 2, P.radiator); b.at(1.72, 0, -20.7, -Math.PI / 2, P.radiator); b.at(-1.62, 0, -4.3, Math.PI / 2, b => P.cabinet(b, 'green', 2.0)); b.at(1.6, 0, -7.6, -Math.PI / 2, b => P.cabinet(b, 'white', 1.5)); b.at(1.45, 0, -13, .12, P.gurney); b.at(-1.4, 0, -17.4, 2.4, P.iv); b.at(-1.42, 0, -29.6, -.08, P.gurney); b.at(1.62, 0, -26.8, -Math.PI / 2, b => P.cabinet(b, 'green', 1.6)); b.at(1.45, 0, -36.9, 2.7, P.chair); b.at(-1.5, 0, -36.8, Math.PI / 2, P.chair); b.at(-1.5, 0, -37.4, Math.PI / 2, P.chair);
      for (const z of [-3.6, -3.75, -5.1]) b.cyl('bottle', [-1.65, .92, z], [-1.65, 1.08, z], .03); b.box('paper', -1.55, .925, -4.5, .3, .02, .22, 0, 0, .3);
      for (const [z, s] of [[-5.2, 0], [-6.2, 1]]) { b.at(-1.83, 1.62, z + 1.1, Math.PI / 2, b => P.picture(b, .42, .56)); }
      b.litter(-1.7, -43, 1.7, 1, 70); b.rubble(-1.8, -43, -1.0, 1.5, 90); b.rubble(1.0, -43, 1.8, 1.5, 90);
      b.decal(blood(1), -.5, .008, -2.6, 2.1, 1.7, 0, true, .4); b.decal(stain(1), .6, .006, -5.6, 3, 3, 0, true, 1); b.decal(blood(2), .5, .008, -18, 1.8, 2.6, 0, true, 2); b.decal(stain(2), -.4, .006, -25, 3, 3.4, 0, true, 0); b.decal(blood(3), 1.84, 1.2, -18.7, 1.3, 1.6, -Math.PI / 2); b.decal(stain(3), -1.84, 1.6, -12.6, 1.8, 2.2, Math.PI / 2);
      const sg = (t, x, z) => b.text(t, x < 0 ? -1.835 : 1.835, 2.02 + .0, z, .72, .2, x < 0 ? Math.PI / 2 : -Math.PI / 2, { bg: '#c9c6b4', color: '#1d3b30', wear: 1, size: 92 }); sg('DANIŞMA', 1, -4.65); sg('ARŞİV', 1, -17.15); sg('AMELİYATHANE', 1, -31.3); sg('ÇOCUK SERVİSİ', -1, -5.85); sg('HEMŞİRE', -1, -19.35); sg('RÖNTGEN', -1, -30.85);
      // Danışma
      b.at(4.2, 0, -3.4, Math.PI / 2, b => P.desk(b, 'wood', 1.9)); b.at(5.2, 0, -3.2, -1.3, P.chair); b.at(5, 0, -6.55, 0, b => P.shelf(b, 2)); b.at(3, 0, -.12, Math.PI, P.radiator); b.litter(2.4, -6.6, 7.2, 0, 34); b.at(6.6, 0, -.3, Math.PI, P.vitrine);
      // Koğuş
      for (const [x, z, r] of [[-6.6, -4.2, Math.PI / 2], [-6.6, -6.2, Math.PI / 2], [-6.6, -9.0, Math.PI / 2], [-6.5, -11.2, Math.PI / 2 + .1], [-3.4, -11.2, Math.PI / 2]]) b.at(x, 0, z, r, P.bed); b.at(-5.2, 0, -4.3, 1, P.iv); b.at(-4.9, 0, -9.1, 2, P.iv); b.at(-3.1, 0, -3.1, Math.PI, b => P.cabinet(b, 'white', 1.2)); b.at(-4.2, 0, -7.4, 2.2, P.wheelchair); b.litter(-7.4, -12, -2.4, -3, 40); b.decal(blood(4), -4.9, .008, -10.2, 1.7, 1.7, 0, true, 1); wallScrib(b, -5.2, 1.45, -12.29, 2.4, 0, 5);
      b.lamp(-4.9, 3, -7.5, { drop: .5, int: 12, flick: .6, color: 0xe6f2d8 });
      // Hemşire
      b.at(-6.2, 0, -23.7, 0, P.desk); b.at(-6, 0, -22.8, Math.PI + .3, P.chair); b.at(-4, 0, -24.05, 0, P.vitrine); b.at(-3, 0, -17.1, Math.PI, P.vitrine); b.at(-6.7, 0, -18, Math.PI / 2, b => P.cabinet(b, 'green', 1.6)); b.box('darkwood', -7.27, 1.25, -21.9 - .9, .04, .7, 1.1); b.litter(-7, -24, -2.4, -17.2, 26); b.lamp(-4.6, 3, -20.6, { drop: .4, int: 9, flick: .15 });
      // Arşiv
      for (const z of [-13.4, -18.9]) for (const x of [3.6, 5.6]) b.at(x, 0, z, z > -15 ? Math.PI : 0, b => P.shelf(b, 1.7)); b.at(5.3, 0, -16.1, Math.PI / 2, P.desk); b.at(6.2, 0, -16.1, -Math.PI / 2, P.chair); b.litter(2.4, -19.6, 7.2, -12.8, 90); b.lamp(5.1, 3, -16.1, { drop: .9, int: 10, color: 0xffd9a0 });
      // Ameliyathane
      b.at(5.2, 0, -30.4, .3, P.gurney); b.lathe('white', 5.2, 1.95, -30.4, [[0, .22], [.12, .2], [.42, .04], [.44, 0], [.38, 0], [0, .12]], 28); b.cyl('white', [5.2, 2.15, -30.4], [5.2, 3, -30.4], .03); b.at(3, 0, -34.6, 0, P.vitrine); b.at(5.5, 0, -34.6, 0, b => P.cabinet(b, 'white', 2)); b.at(7.6, 0, -27.4, -Math.PI / 2, P.vitrine); b.at(4.1, 0, -29.8, 1, P.iv); b.at(7, 0, -33.5, .8, P.wheelchair); b.decal(blood(5), 5.1, .008, -30.2, 2.6, 2.6, 0, true, 2); b.decal(blood(6), 6, 1.5, -25.72, 1.8, 1.8, Math.PI); b.litter(2.4, -34.5, 7.8, -26, 26);
      // Röntgen
      b.at(-6.6, 0, -33.2, Math.PI / 2, P.desk); b.at(-5, 0, -35.3, 0, b => P.cabinet(b, 'green', 1.8)); b.at(-4.2, 0, -29.3, Math.PI, P.gurney); b.box('white', -7.25, 1.25, -30.6, .08, .75, 1.7); this.xr = new THREE.MeshBasicMaterial({ map: artTex('xray', 768, 320, (g, W, H) => { g.fillStyle = '#cfe6e4'; g.fillRect(0, 0, W, H); for (const x of [16, 268, 520]) { g.fillStyle = '#0b1517'; g.fillRect(x, 14, 232, 292); } g.strokeStyle = 'rgba(190,220,220,.65)'; for (const x of [132, 384]) { g.lineWidth = 9; g.beginPath(); g.moveTo(x, 30); g.lineTo(x, 290); g.stroke(); g.lineWidth = 5; for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x, 70 + i * 24, 74 - i * 2, 22, 0, s > 0 ? -1.4 : 1.7, s > 0 ? 1.2 : 4.5); g.stroke(); } } scribble(g, 636, 300, 280, 31, 'rgba(210,240,240,.5)'); }) }); this.xr.color.setScalar(.75); b.plane(this.xr, -7.2, 1.62, -30.6, 1.6, .67, Math.PI / 2); b.accent(-6.4, 1.6, -30.6, 0xbfe4e2, 3.2, 6); b.litter(-7, -35.5, -2.4, -29, 24);
    },
    start() {
      trace(G.level.b,-1.825,-4.8,1);
      trace(G.level.b,1.825,-18.3,-1);
      G.obj('Koridorda ilerle ve hastaneyi araştır.'); SND.ambient(.5); G.stalk = [[0, -26], [0, -38], [0, -14], [0, -4], [0, -20]]; G.stalkT = 15; this.watch=0;this.fin=0;
      after(1.2, () => { say('Arda', 'Selam arkadaşlar. Bugün çok uzun zamandır kapalı olan eski bir hastanedeyiz.', 4.6); say('Arda', 'Burada geceleri garip sesler duyulduğu söyleniyor. Bakalım gerçekten bir şey var mı?', 5); G.note(G.touch ? 'Kamera düğmesiyle kayda al' : 'C: kamerayı kaldır, F: fener', 6); after(11, () => { if (!G.phase) G.note(G.touch ? 'Koşmak için Koş düğmesini basılı tut' : 'Shift: koş, R: pil değiştir, Tab: belgeler', 6); }); });
      battery(4.1, .76, -4.0); battery(-5.6, .92, -35.2); battery(5.9, .92, -34.5); sheetDoc('nobet', -6.35, .77, -23.6); sheetDoc('doktor', -6.55, .77, -33.3); sheetDoc('cizim', -5.55, .03, -9.0, { w: .42, h: .3, map: artTex('cizimT', 512, 352, (g, W, H) => { g.scale(W / 900, H / 620); ART.cizim(g, 900, 620); }), r: 2.4, after: () => say('Arda', 'Deniz... Bu ismi neden biliyorum?', 3.5) });
      zone(-2, 2, -13, -8.5, () => { SND.creak(.3, .3); after(1.1, () => SND.slam(.5, .4)); after(1.6, () => { say('Arda', 'Duydunuz mu? İleride bir kapı kapandı.', 3); G.obj('Kapı sesinin geldiği yere bak. Arşiv ileride, sağda.'); }); });
      zone(-7.4, -2.9, -11.9, -3.2, () => G.tuzak('kogus', 'SAYMAYI BIRAKMA'), () => !G.phase && !G.attack.now && G.ent.mode === 'off');
      const wardDoor = door('hemsire');
      wardDoor.onOpen = () => {
        if (G.items.arsiv||G.chasing) return;
        wardDoor.onOpen=null;SND.pursuer(4,-.55,false,'tile');
        G.apparition(-2.38,-20.5,0,{
          delay:.48,window:1.7,duration:.32,cry:'shriek',volume:.4,pan:-.23,
          allowed:()=>wardDoor.want && !G.items.arsiv,
          depart:()=>{
            if(Math.abs(G.pos.x+1.95)>.55){wardDoor.want=0;SND.slam(.55,-.46)}
          }
        });
      };
      const arch = door('arsiv'); arch.onLocked = () => { say('Arda', 'Arşiv kilitli. Anahtarı personelden birinde olmalı.', 3.2); G.obj('Arşivin anahtarını bul. Hemşire odasına bak.'); };
      const k = new THREE.Group(), km = MATS.get('chrome'); const kr = new THREE.Mesh(new THREE.TorusGeometry(.022, .004, 8, 20), km), ks = new THREE.Mesh(new THREE.BoxGeometry(.01, .075, .006), km), kt = new THREE.Mesh(new THREE.BoxGeometry(.026, .012, .006), km); ks.position.y = -.058; kt.position.set(.012, -.085, 0); const tag = new THREE.Mesh(new THREE.BoxGeometry(.03, .05, .006), MATS.get('red')); tag.position.set(-.025, -.045, .004); k.add(kr, ks, kt, tag); k.scale.setScalar(1.5); k.position.set(-7.21, 1.45, -22.8); k.rotation.y = Math.PI / 2; G.level.b.root.add(k);
      G.act({ pos: V3(-7.1, 1.42, -22.8), label: 'Arşiv anahtarını al', once: 1, fn: () => { k.visible = false; SND.key(); G.items.arsiv = 1; G.note('Arşiv anahtarı alındı'); G.obj('Arşive git.'); G.disturb = .6; SND.flick(); for (const l of this.L) l.k = .15; after(.9, () => { SND.slam(.9); G.ent.show(0, -18.6); G.ent.mode = 'walk'; }); after(2.4, () => { G.disturb = 0; for (const l of this.L) l.k = 1; G.ent.hide(); say('Arda', 'Koridordan biri geçti. Yemin ederim biri geçti.', 3.2); }); } });
      this.up = dt => { if (G.ent.mode === 'walk') { E3.ent.position.z -= dt * 1.9; E3.ent.rotation.y = Math.PI; } if (Math.random() < dt * .07) SND.drip(); if (Math.random() < dt * .025) SND.distant(); };
      const fm = new THREE.Mesh(new THREE.BoxGeometry(.27, .025, .36), new THREE.MeshStandardMaterial({ roughness: .85, map: artTex('folder', 512, 680, (g, W, H) => { g.fillStyle = '#a58a55'; g.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(50,30,8,${Math.random() * .09})`; g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 40, 0, 7); g.fill(); } g.fillStyle = '#d3cbb0'; g.fillRect(56, 210, 400, 210); g.fillStyle = '#1b160e'; g.textAlign = 'center'; g.font = '700 50px "Courier Prime",monospace'; g.fillText('ARDA YILMAZ', W / 2, 290); g.font = '700 42px "Courier Prime",monospace'; g.fillText('HASTA NO: 047', W / 2, 360); }) })); fm.position.set(5.3, .775, -16.1); fm.rotation.y = Math.PI / 2 + Math.PI + .12; fm.castShadow = true; G.level.b.root.add(fm);
      G.act({ pos: V3(5.3, .8, -16.1), label: 'Dosyayı incele', once: 1, fn: async () => {
        await G.doc('dosya'); G.stalk=null;G.ent.hide();
        say('Arda', 'Bir dakika... Benim ismim burada ne arıyor?', 3.8);
        await G.wait(2.7);SND.creak(.32,.21);
        G.apparition(5.82,-16.14,-.29,{delay:.13,window:.82,duration:.31,cry:'rage',volume:.48});
        await G.wait(1.29);
        const c = await G.choice('Dosyayla ne yapacaksın?', ['Dosyayı yanına al', 'Yerinde bırak']); G.flags.dosya = c === 0; if (c === 0) { fm.visible = false; say('Arda', 'Bunu burada bırakmam. İçinde benim adım var.', 3); } else say('Arda', 'Dokunmamalıyım. Bazı şeyler yerinde kalsın.', 3);
        G.phase = 'son'; G.obj('Koridora çık. Dipte biri var.'); G.stalk = null; for (const l of this.L.slice(0, 5)) l.k = 0; SND.flick(); G.ent.show(0, -41.4); G.ent.mode = 'stand'; this.fin = 0;
        G.anom({ id: 'siluet', name: 'Koridorun sonundaki siluet', pos: () => G.ent.head(), dist: 32, onDone: () => this.fin = 9 });
      } });
      zone(-1.8, 1.8, -44, 2, () => { SND.whisper(); say('Arda', 'Hey! Kim var orada?', 2.4); this.watch = 1; }, () => G.phase === 'son');
      const up=this.up;
      const charge=()=>{
        G.phase='isik';this.watch=0;G.cam=false;G.stam=1;G.tired=false;
        G.bat=Math.max(.23,G.bat);
        G.ent.chase(4.02);SND.scream(.37,0,'wail');SND.tension(.93);
        G.obj('Feneri yüzüne tut veya girişe koş!');
        G.note('Işığı yüzünde tut. Giriş arkanda.',3.5);
        G.check=()=>{
          G.pos.set(0,0,-17);G.yaw=0;G.pitch=0;G.lag=null;G.light=true;
          G.ent.show(0,-34);charge();
        };
      };
      this.repel=light=>{
        if(G.phase!=='isik')return;
        G.phase='bitti';G.ent.vanish();G.disturb=1;G.check=null;
        G.obj('Kayıt kesiliyor…');SND.tension(0);
        G.anoms=G.anoms.filter(a=>a.id!=='siluet');
        for(const lamp of this.L)lamp.k=0;
        say('Arda',light?'Işık! Işıktan kaçıyor!':'Kayboldu. Gözümün önünde... Kamera, hayır, şimdi olmaz.',light?2.5:3.2);
        after(3.55,()=>{SND.blackout();G.glitch(.55,.45)});
        after(4.05,()=>G.next('okul'));
      };
      this.up=dt=>{
        up(dt);
        if(this.watch){
          const h=G.ent.head();
          if(G.ang(h)<.35&&G.sees(h))this.fin+=dt;
          if(this.fin>2.4||(Math.abs(h.z-G.pos.z)<13&&G.sees(h)))charge();
        }
        if(G.phase==='isik'&&!G.dying && G.pos.z>-.5)this.repel(false);
      };
      G.anom({ id: 'cizgi', name: 'Kendi kendine uzayan çizim', pos: V3(-5.2, 1.5, -12.2), dist: 8 }); G.anom({ id: 'rontgen', name: 'Filmdeki yabancı gövde', pos: V3(-7.1, 1.6, -30.1), dist: 7 });
      G.nvText('BENİ UNUTTUN', 1.83, 1.55, -11.6, 1.7, -Math.PI / 2, 'elyazi', 'Yalnızca kamerada görünen yazı'); 
    }, update(dt) { this.up && this.up(dt); }
  },

  // =============== OKUL ===============
  okul: {
    place: 'KARAAĞAÇ İLKOKULU', card: ['Karaağaç İlkokulu', 'Ertesi gece, 02.30'], step: 'tile', clock: 2 * 3600 + 30 * 60, spawn: [0, .9, 0], need: ['school', 'terrazzo', 'plaster', 'wood', 'paint', 'metal', 'fabric', 'skin'],
    build(b) {
      b.wallMat = 'school'; b.frameMat = 'darkwood'; b.doorMat = 'doorS'; const D = (c, o = {}) => ({ c, w: 1.1, type: 'door', transom: 1, ...o });
      b.wall('z', 2.1, -40, 2, [D(-6, { id: 's1', dir: 1, open: 1 }), D(-13, { id: 'x1', dead: 1 }), D(-21, { id: 'depo', dir: 1 }), D(-31, { id: 'x2', dead: 1 })]); b.wall('z', -2.1, -40, 2, [D(-9.5, { id: 'mudur', dir: -1, open: .7 }), D(-16.5, { id: 'x3', dead: 1 }), D(-29, { id: '3b', dir: -1, lock: 'k3b', label: '3-B sınıfı' }), D(-36, { id: 'x4', dead: 1 })]);
      b.wall('x', 2, -2.1, 2.1, [{ c: 0, w: 1.8, type: 'door', style: 'glass', id: 'giris', dead: 1, transom: 1, label: 'Çıkış' }]); b.wall('x', -40, -2.1, 2.1, [{ c: 0, w: 2.2, h: 2.3, sill: 1, type: 'window', bars: 4 }]); b.floor(-2.1, -40, 2.1, 2, 'terrazzo'); b.ceil(-2.1, -40, 2.1, 2, 'grid');
      const R = (x0, z0, x1, z1, wins = 2) => { b.wall('x', z0, x0, x1); b.wall('x', z1, x0, x1); const o = Math.abs(x0) > Math.abs(x1) ? x0 : x1, L = z1 - z0; b.wall('z', o, z0, z1, Array.from({ length: wins }, (_, i) => ({ c: z0 + L * (i + .5) / wins, w: 2, h: 2.5, sill: .95, type: 'window', bars: 3 }))); b.floor(x0, z0, x1, z1, 'terrazzo'); b.ceil(x0, z0, x1, z1, 'grid'); };
      R(2.1, -11.6, 9.2, -2.6); R(-7.2, -13.4, -2.1, -6, 1); R(2.1, -25.2, 6.6, -18, 1); R(-9.6, -32.4, -2.1, -22.4);
      const l = (z, o) => b.lamp(0, 3, z, { color: 0xd8f0e8, int: 20, ...o }); this.L = [l(-1.5), l(-8, { flick: .5 }), l(-14.5, { on: 0 }), l(-21), l(-27.5, { flick: .3 }), l(-34.5, { int: 14 })];
      b.accent(0, 1.8, -38.8, 0x5fa3ae, 5, 12); b.accent(8, 1.8, -7, 0x4f98a6, 6, 10); b.accent(-8.4, 1.8, -27.4, 0x4f98a6, 6, 10); b.accent(-6.2, 1.8, -9.8, 0x5fa3ae, 2.4, 6); b.accent(5.7, 1.8, -21.6, 0x5fa3ae, 2, 6);
      // koridor
      b.at(1.86, 0, -9.5, -Math.PI / 2, b => P.locker(b, 5)); b.at(1.86, 0, -16.6, -Math.PI / 2, b => P.locker(b, 6)); b.at(-1.86, 0, -4.6, Math.PI / 2, b => P.locker(b, 6)); b.at(-1.86, 0, -20.4, Math.PI / 2, b => P.locker(b, 5)); b.at(1.86, 0, -26.5, -Math.PI / 2, b => P.locker(b, 6)); b.at(-1.86, 0, -13.2, Math.PI / 2, P.radiator); b.at(1.1, 0, -23.6, .5, P.schoolDesk); b.solid(1.1, -23.6, .7, .6, { h: .7 }); b.at(-1.2, 0, -25.4, 2.4, P.schoolChair); b.at(-1.3, 0, -34, 1.2, P.schoolDesk); b.solid(-1.3, -34, .7, .7, { h: .7 }); b.at(.9, .22, -12.2, .8, b => b.at(0, 0, 0, 0, P.schoolChair));
      b.litter(-1.9, -39, 1.9, 1.4, 130); b.rubble(-2, -39, -1.2, 1.5, 70); b.rubble(1.2, -39, 2, 1.5, 70); b.decal(stain(4), .4, .006, -4, 3.2, 3.2, 0, true, 1); b.decal(stain(5), -.5, .006, -18.5, 3.4, 3.4, 0, true, 2); b.decal(blood(7), .2, .008, -30, 1.6, 3, 0, true, .2); b.decal(stain(6), 1.985, 1.7, -3.2, 2, 2.2, -Math.PI / 2);
      const sg = (t, s, z) => b.text(t, s * 1.985, 2.03, z, .62, .2, s < 0 ? Math.PI / 2 : -Math.PI / 2, { bg: '#26463f', color: '#d8d3bd', wear: 1, size: 92 }); sg('2-A', 1, -7.1); sg('MÜDÜR', -1, -8.4); sg('DEPO', 1, -22.1); sg('3-B', -1, -27.9); this.L48 = b.text('048', 1.62, 1.77, -16.8, .16, .07, -Math.PI / 2, { px: 128, bg: '#cfcab4', color: '#111', size: 50 });
      // hoparlör
      for (const z of [-3, -19, -32]) b.at(-1.95, 2.45, z, Math.PI / 2, b => { b.box('darkwood', 0, 0, .06, .34, .3, .16); b.box('black', 0, .04, .145, .26, .22, .005); });
      const cls = (cx, cz, nx, nz, sx, sz, r, skip) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (skip && skip(i, j)) continue; const x = cx + i * sx + (b.rand() - .5) * .35, z = cz + j * sz + (b.rand() - .5) * .35, a = r + (b.rand() - .5) * .7; b.at(x, 0, z, a, P.schoolDesk); b.solid(x, z, .62, .55, { h: .7 }); if (b.rand() > .15) b.at(x - Math.sin(r) * .55 + (b.rand() - .5) * .3, 0, z - Math.cos(r) * .55 + (b.rand() - .5) * .3, a + (b.rand() - .5) * 1.4, P.schoolChair); } };
      const map = artTex('harita', 1024, 640, (g, W, H) => { g.fillStyle = '#6e8c8a'; g.fillRect(0, 0, W, H); const land = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x * W, y * H) : g.moveTo(x * W, y * H)); g.fill(); g.strokeStyle = 'rgba(40,40,25,.6)'; g.lineWidth = 2; g.stroke(); }; land([[.06, .2], [.18, .12], [.3, .16], [.32, .28], [.24, .4], [.2, .5], [.14, .42], [.08, .32]], '#a59a5e'); land([[.22, .53], [.31, .56], [.34, .66], [.28, .85], [.24, .9], [.23, .72]], '#7f9260'); land([[.45, .2], [.54, .14], [.58, .3], [.5, .38], [.44, .34]], '#b0885a'); land([[.45, .42], [.57, .42], [.62, .55], [.55, .8], [.5, .78], [.48, .6], [.43, .53]], '#a87f52'); land([[.58, .14], [.8, .1], [.93, .2], [.88, .4], [.78, .52], [.7, .46], [.64, .48], [.59, .34]], '#8e9a62'); land([[.8, .68], [.9, .66], [.93, .78], [.84, .82], [.79, .76]], '#b08a55'); g.strokeStyle = 'rgba(20,30,30,.35)'; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(i * W / 12, 0); g.lineTo(i * W / 12, H); g.stroke(); if (i < 8) { g.beginPath(); g.moveTo(0, i * H / 8); g.lineTo(W, i * H / 8); g.stroke(); } } for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(45,30,8,${Math.random() * .1})`; g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 60, 0, 7); g.fill(); } });
      // 2-A
      cls(4.0, -9.4, 4, 4, 1.35, 1.65, Math.PI); b.at(5.8, 0, -11.45, 0, b => P.board(b, 3.6)); b.plane(new THREE.MeshStandardMaterial({ map: artTex('tahta1', 1024, 356, (g, W, H) => { g.fillStyle = '#1e3029'; g.fillRect(0, 0, W, H); chalkBg(g, W, H); g.font = '600 92px Caveat'; g.fillStyle = '#c8cdbd'; g.fillText('Önüm arkam', 60, 130); g.fillText('sağım solum', 60, 235); g.save(); g.beginPath(); g.rect(640, 20, 340, 320); g.clip(); scribble(g, 810, 345, 320, 13, 'rgba(210,215,200,.65)'); g.restore(); }), roughness: .85 }), 5.8, 1.56, -11.36, 3.55, 1.22, 0); b.plane(new THREE.MeshStandardMaterial({ map, roughness: .85 }), 4.2, 1.75, -2.71, 1.9, 1.2, Math.PI, false, .06); b.litter(2.6, -11, 8.8, -3, 150); b.at(2.7, 0, -3.3, Math.PI, b => P.shelf(b, 1, 'darkwood')); b.lamp(5.7, 3, -7, { on: .8, int: 9, flick: .7, color: 0xd0ece4 });
      // müdür
      b.at(-5.6, 0, -9.7, Math.PI / 2, b => P.desk(b, 'darkwood', 1.8, .85)); b.at(-6.5, 0, -9.6, 1.7, P.chair); b.at(-4.4, 0, -13.1, 0, b => P.shelf(b, 2, 'darkwood')); b.at(-3, 0, -6.4, Math.PI, b => P.cabinet(b, 'darkwood', 1.2, 1)); b.at(-5, 1.8, -6.12, Math.PI, b => P.picture(b, .6, .8)); b.litter(-6.8, -13, -2.5, -6.4, 50); b.lamp(-4.6, 3, -9.7, { drop: .5, int: 8 });
      // depo
      b.at(4.3, 0, -24.9, 0, b => P.shelf(b, 2)); b.at(4.3, 0, -18.35, Math.PI, b => P.shelf(b, 2)); for (let i = 0; i < 7; i++) b.at(5.7, i * .32 * (i < 4 ? 1 : .0) + (i > 3 ? .0 : 0), -23.4 + (i > 3 ? (i - 3) * .9 : 0), i * .5, P.schoolChair); b.litter(2.5, -24.8, 6.2, -18.4, 30); wallScrib(b, 6.49, 1.4, -19.3, 2.2, -Math.PI / 2, 11);
      // 3-B: tahta x=-9.5 tarafı pencere; tahta kuzey duvarında
      cls(-8.4, -29.6, 4, 4, 1.35, 1.6, Math.PI, (i, j) => i === 3 && j === 0); b.at(-6, 0, -32.24, 0, b => P.board(b, 4.4, 1.35)); this.bt = artTex('tahta2', 1400, 440, (g, W, H) => { g.fillStyle = '#1b2d26'; g.fillRect(0, 0, W, H); chalkBg(g, W, H); g.textAlign = 'center'; for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(225,228,214,${.5 - i * .08})`; g.font = '600 150px Caveat'; g.fillText("ARDA'YI BURAYA", W / 2 + (i - 1.5) * 3, 180 + i * 2, W * .92); g.fillText('GÖNDERMEYİN.', W / 2 + (1.5 - i) * 3, 335 + i * 2, W * .92); } }); b.plane(new THREE.MeshStandardMaterial({ map: this.bt, roughness: .8, emissive: 0x9fb4a4, emissiveMap: this.bt, emissiveIntensity: .035 }), -6, 1.6, -32.14, 4.35, 1.3, 0); b.at(-3.3, 0, -31.3, -.4, b => P.desk(b, 'wood', 1.2, .6)); b.plane(new THREE.MeshStandardMaterial({ map, roughness: .85 }), -5.4, 1.75, -22.51, 1.9, 1.2, Math.PI, false, -.05); b.litter(-9.2, -31.8, -2.6, -22.8, 170); b.at(-8.7, 0, -22.75, Math.PI, b => P.shelf(b, 1.2, 'darkwood')); b.lamp(-6, 3, -28, { on: .6, int: 10, flick: .6, color: 0xd0ece4 });
      this.exit = b.text('SIRADAKİ DURAK: EV.', 0, 1.62, 1.86, 1.72, .62, Math.PI, { px: 1024, color: '#c41a10', font: 'Caveat', size: 170, m: { roughness: 1, emissive: 0x3a0402 } }); this.exit.visible = false;
    },
    start() {
      trace(G.level.b,-1.975,-6.8,1);
      SND.ambient(.55); G.obj('Okulu araştır. Tahtasında yazı beliren sınıfı bul.'); G.stalk = [[0, -24], [0, -36], [0, -12], [0, -3]]; G.stalkT = 14; this.up = null; const L = this.L;
      after(1, () => { say('Arda', 'İkinci konumdayız. Karaağaç İlkokulu. Yıllardır kimsenin girmediği söyleniyor.', 4.6); say('Arda', 'Ama ben bu koridoru tanıyorum. Sanki daha önce koşmuşum burada.', 4.2); });
      battery(-5.5, .76, -10.3); battery(4.6, .605, -18.35); battery(-3.4, .76, -31.2); sheetDoc('sinif', -5.45, .77, -9.4); sheetDoc('gazete', 5.9, .73, -9.4, { r: 2.2 }); 
      zone(3.1, 8.8, -11, -3.2, () => G.tuzak('s1', 'SIRA SENDE ARDA'), () => !G.phase && !G.attack.now && G.ent.mode === 'off');
      const a = door('3b'); a.onLocked = () => { say('Arda', '3-B. Kilitli. İçeride tebeşir sesi var.', 3); SND.sample('chalk',.47,-.69,.91,.72,4100); G.obj("3-B'nin anahtarını bul. Müdür odasındaki kayıtlara bak."); };
      zone(-2, 2, -20, -15.2, () => { SND.laugh(); say('Arda', 'Çocuk gülüşü mü o?', 2.4); after(1.6, () => { const d = door('depo'); d.want = .45; SND.creak(.3, .5); }); });
      zone(-7, -2.3, -13, -6.3, () => { SND.bell(); after(1.4, () => say('Arda', 'Zil... Elektrik yokken zil çaldı.', 2.8)); });
      G.act({ pos: V3(1.6, 1.3, -16.8), label: '048 numaralı dolabı aç', r: 1.8, when: () => !G.items.k3b, fn: async () => { const result = await G.combo('047'); if (result === null) return; if (result) { SND.creak(.3); SND.key(); G.items.k3b = 1; say('Arda', 'Açıldı. Benim numaram, bir başkasının kilidi.', 3.4); await G.wait(.75); await G.doc('defter'); G.note('3-B anahtarı alındı'); G.obj('3-B sınıfına gir.'); const storage=door('depo');storage.want=1;
        SND.slam(.57,.82);G.note('Depo kapısı açıldı. 3-B solda.',3);
        for(const l of L)l.k=.42;
        after(.8,()=>{
          if(G.phase||G.chasing)return;
          G.scare(2.52,-21,0,t=>{
            const f=Math.min(1,t/.42),p=E3.ent.position;
            p.set(2.52-3.25*f,0,-21-1.4*f*f);E3.ent.rotation.y=-1.57-.91*f;
            if(t>=.42)G.ent.vanish(true);
          });
        });
        after(1.36,()=>{if(!G.chasing)for(const l of L)l.k=1;}); } else { SND.locked(); say('Arda', 'Olmadı. Doğru numara kayıtlarda olmalı.', 2.6); } } });
      zone(-9.5, -2.3, -32.3, -22.5, () => { G.stalk = null; G.ent.hide(); SND.sample('chalk',.54,-.18,1.08,.33);say('Arda', 'Tahtaya bakın. Bunu kayda almalıyım.', 3.2); G.obj('Kamerayı kaldır ve tahtadaki yazıyı kaydet.'); });
      G.anom({ id: 'tahta', name: 'Tahtadaki uyarı', pos: V3(-6, 1.6, -32.1), dist: 9.5, onDone: () => { say('Arda', '“Arda\'yı buraya göndermeyin.” Kim yazdı bunu? Kime yazdı?', 4); G.phase = 'tahta'; G.obj('Koridora çık.'); SND.stat(.3, .15); } });
      zone(-1.85, 1.95, -40, -20, async () => {
        G.freeze = true; SND.stat(.9, .2); G.disturb = .35; await G.wait(1); say('Gizemli Ses', 'Arda... Sen neden geri geldin?', 4.2, 1); await G.wait(4);
        const o = ['“Kim var orada?!”', 'Sessiz kal']; if (G.docs.includes('defter')) o.push('“Deniz... Sen misin?”'); const c = await G.choice('Hoparlördeki sese ne diyeceksin?', o); G.flags.deniz = c === 2;
        if (c === 2) { say('Arda', 'Deniz... Sen misin?', 2.4); await G.wait(2.4); say('Gizemli Ses', 'Beni hâlâ aramadın. Koş, o seni duydu.', 4.15, 1); await G.wait(4.1); } else if (c === 0) { say('Arda', 'Kim var orada?!', 2); await G.wait(1.7); } else await G.wait(1.4);
        for (const d of G.level.b.doors) { d.want = 0; d.speed = 9; d.jam = 1; } SND.slam(1); after(.06, () => SND.slam(1, -.6)); after(.12, () => SND.slam(.9, .6)); G.glitch(.7, .5); G.disturb = 0; G.shake = .5; await G.wait(.9); G.freeze = false; this.chase();
      }, () => G.phase === 'tahta');
      this.chase = () => { G.phase = 'kac'; door('giris').jam=1; this.saw=0; say('Arda', 'Koş!', 1.6); G.obj('Çıkışa koş! Fener onu yavaşlatır.');G.yaw=Math.PI;G.pitch=0;G.lag=null; G.stam = 1; G.tired = false; G.pos.z = Math.max(G.pos.z, -30.5); G.ent.show(0, -36.6); G.ent.chase(4.22); SND.scream(.45,0,'wail'); SND.tension(1); G.check = () => { G.pos.set(0, 0, -29.4); G.yaw = 0; G.yaw = Math.PI; for (const l of L) l.k = 1; this.chase(); }; this.exit.visible = true; this.up = () => { for (const l of L) if (l.pos.z < E3.ent.position.z + 2 && l.k) { l.k = 0; SND.flick(); } if (!this.saw && G.pos.z > -9) { this.saw = 1; say('Arda','Kapı! Hadi, açıl!',2.5); } }; };
      this.saw = 0; G.act({ pos: V3(0, 1.6, 1.82), nearby: 1.55, label: 'Kapıyı aç ve kaç', r: 2.4, when: () => G.phase === 'kac', once: 1, fn: () => { G.ent.hide(); this.up = null; SND.slam(1); SND.tension(0); G.next('ev'); } });
      G.anom({ id: 'karalama', name: 'Depodaki karalama', pos: V3(6.4, 1.4, -19.3), dist: 6 }); G.nvText('SAYMAYI BİTİRMEDİN', -4.6, 1.5, -13.28, 1.9, 0, 'saymak', 'Müdür odasındaki görünmez yazı'); G.nvKid(7.6, -10.6, 'cocuk', 'Sınıfta duran çocuk', .6);
    }, update(dt) { this.up && this.up(dt); if (Math.random() < dt * .03) SND.distant(); }
  },

  // =============== EV ===============
  ev: {
    place: 'ÇINAR SOKAK NO: 47', card: ['Çınar Sokak, 47', 'Üçüncü gece, 02.30'], step: 'wood', clock: 2 * 3600 + 30 * 60, spawn: [0, .9, 0], need: ['wallpaper', 'planks', 'plaster', 'wood', 'fabric', 'paint', 'metal', 'skin', 'tiles', 'floor'],
    ground(x, z, y) { if (Math.abs(x) < 1.3 && z < -5 && z > -10) return (-5 - z) / 5 * 3; return z <= -10 ? 3 : 0; },
    build(b) {
      b.wallMat = 'wallpaper'; b.frameMat = 'darkwood'; b.doorMat = 'doorO'; const D = (c, o = {}) => ({ c, w: 1, type: 'door', ...o });
      // zemin kat
      b.wall('x', 2, -1.3, 1.3, [D(0, { id: 'giris', dead: 1, label: 'Kapı açılmıyor' })]); b.wall('z', -1.3, -5, 2, [{ c: -1.9, w: 1.7, h: 2.3, type: 'arch' }]); b.wall('z', 1.3, -5, 2, [D(-2.6, { dir: 1, open: 1 })]); b.floor(-1.3, -5, 1.3, 2, 'planks'); b.ceil(-1.3, -5, 1.3, 2, 'plaster');
      const R = (x0, z0, x1, z1, y, wins, skip) => { b.wall('x', z0, x0, x1, wins.b || [], { y }); b.wall('x', z1, x0, x1, wins.f || [], { y }); const o = Math.abs(x0) > Math.abs(x1) ? x0 : x1; b.wall('z', o, z0, z1, wins.s || [], { y }); b.floor(x0, z0, x1, z1, 'planks', y); b.ceil(x0, z0, x1, z1, 'plaster', y + 3); }, W = (c, o = {}) => ({ c, w: 1.4, h: 2.3, sill: .9, type: 'window', bars: 2, ...o });
      R(-7, -6, -1.3, 1.4, 0, { s: [W(-.9), W(-3.8)] }); R(1.3, -5.2, 7, 1.4, 0, { s: [W(-1.9, { w: 1.6 })] });
      // merdiven
      b.wall('z', -1.3, -10, -5, [], { h: 6 }); b.wall('z', 1.3, -10, -5, [], { h: 6 }); b.wall('x', -5, -1.3, 1.3, [{ c: 0, w: 2.6, h: 2.98, type: 'gap' }], { h: 6 }); b.ceil(-1.3, -10, 1.3, -5, 'plaster', 6);
      for (let i = 0; i < 16; i++) { const y = (i + 1) * 3 / 16, z = -5 - (i + .5) * 5 / 16; b.box('planks', 0, y - .05, z + .02, 2.4, .05, .35); b.box('darkwood', 0, y - .1875, z + .155, 2.4, .14, .02); } b.at(0, 0, 0, 0, b => { b.box('rug', 0, 0, 0, 0, 0, 0); for (let i = 0; i < 16; i++) { const y = (i + 1) * 3 / 16, z = -5 - (i + .5) * 5 / 16; b.box('rug', 0, y, z + .02, .9, .012, .355); b.box('rug', 0, y - .1875, z + .2, .9, .19, .012); } });
      for (let i = 0; i < 9; i++) { const z = -5.2 - i * .58, y = (-5 - z) / 5 * 3; b.cyl('darkwood', [1.08, y, z], [1.08, y + .92, z], .022); } b.cyl('darkwood', [1.08, .97, -4.9], [1.08, 3.93, -10], .035); b.box('darkwood', 1.08, 0, -4.88, .12, 1.12, .12);
      // üst kat sahanlık
      b.floor(-1.3, -16, 1.3, -10, 'planks', 3); b.ceil(-1.3, -16, 1.3, -10, 'plaster', 6); b.wall('z', -1.3, -16, -10, [D(-13, { id: 'oda', dir: -1, lock: 'oda', label: 'Eski oda' })], { y: 3 }); b.wall('z', 1.3, -16, -10, [D(-12.4, { dir: 1, id: 'ebeveyn' })], { y: 3 }); b.wall('x', -16, -1.3, 1.3, [W(0, { w: 1.2 })], { y: 3 });
      R(-7, -17, -1.3, -10, 3, { s: [W(-13.4, { w: 1.6 })] }); R(1.3, -16.2, 6.8, -10, 3, { s: [W(-13)] });
      this.L = [b.lamp(0, 3, -1.2, { drop: .35, int: 12, color: 0xffd090 }), b.lamp(-4.2, 3, -2.3, { drop: .5, int: 11, color: 0xffcc88, flick: .4 }), b.lamp(4.1, 3, -1.9, { drop: .8, int: 11, color: 0xffd9a4, flick: .2 }), b.lamp(0, 6, -13, { drop: .3, int: 9, color: 0xffd090, flick: .5 }), b.lamp(4, 6, -13, { drop: .3, on: 0 })];
      b.accent(-6.2, 1.7, -2.3, 0x6b93a8, 2.6, 7); b.accent(6.2, 1.7, -1.9, 0x6b93a8, 2.8, 7); b.accent(0, 4.7, -15.2, 0x6b93a8, 2.4, 6); this.tvA = b.accent(-4.6, 4.0, -15.4, 0xa9c8e8, 0, 7); b.accent(6, 4.7, -13, 0x6b93a8, 1.6, 6);
      // hol
      b.at(-1.02, 0, 1.1, Math.PI / 2, b => P.cabinet(b, 'darkwood', .8, .85, .35)); b.box('rug', 0, .004, -1.4, 1.1, .012, 4.6); b.litter(-1, -4.5, 1, 1.7, 14); b.decal(stain(7), -.2, .02, -3.6, 1.6, 1.6, 0, true, 1);
      // salon ve fotoğraf duvarı
      b.at(-4.4, 0, -5.35, 0, P.sofa); b.at(-2.2, 0, -4.7, -.9, b => P.sofa(b, 1)); b.at(-4.4, 0, -3.6, .1, b => { b.box('darkwood', 0, .4, 0, 1.1, .04, .6); for (const x of [-.48, .48]) for (const z of [-.24, .24]) b.box('darkwood', x, 0, z, .05, .4, .05); b.solid(0, 0, 1.1, .6, { h: .5 }); b.blob(1.6, 1.1); }); b.box('rug', -4.4, .004, -3.2, 3, .012, 2.2); b.at(-6.6, 0, -5.3, .8, b => P.shelf(b, 1, 'darkwood')); b.at(-2.4, 0, 1.0, Math.PI, b => P.cabinet(b, 'darkwood', 1.3, .85)); b.litter(-6.6, -5.6, -1.8, 1, 26);
      const pic = (x, y, w, h, t, s = 0) => { b.at(x, y, 1.29, Math.PI, b => P.picture(b, w, h)); b.plane(new THREE.MeshStandardMaterial({ map: t, roughness: .85 }), x, y, 1.26, w, h, Math.PI, false, s); }; const foto = artTex('foto', 420, 560, aged(ART.foto)), aile = artTex('aile', 640, 480, aged(ART.aile)); pic(-4.6, 1.62, .48, .64, foto); pic(-5.5, 1.78, .56, .42, aile); pic(-3.75, 1.82, .42, .32, artTex('m1', 480, 360, aged((g, W, H) => { g.fillStyle = '#4a4636'; g.fillRect(0, 0, W, H); g.fillStyle = '#8d8568'; g.fillRect(0, 0, W, H * .55); g.fillStyle = '#26251d'; g.fillRect(W * .3, H * .22, W * .4, H * .4); g.fillStyle = '#1a1914'; g.beginPath(); g.moveTo(W * .26, H * .24); g.lineTo(W * .5, H * .06); g.lineTo(W * .74, H * .24); g.fill(); g.fillStyle = '#c9b06a'; g.fillRect(W * .56, H * .32, 24, 30); }))); pic(-3.8, 1.36, .3, .4, aile, 0); pic(-5.45, 1.28, .3, .38, artTex('m2', 300, 380, (g, W, H) => { g.fillStyle = '#5a5038'; g.fillRect(0, 0, W, H); scribble(g, W / 2, H, H * .9, 17); }));
      // mutfak
      b.at(4.2, 0, -2.0, .06, P.dining); b.at(3.0, 0, -2.6, 1.3, P.chair); b.at(5.5, 0, -2.0, -1.5, P.chair); b.at(4.4, 0, -.9, 2.9, P.chair); b.at(3.9, 0, -4.8, 0, b => P.cabinet(b, 'darkwood', 3.4, .9, .55)); for (const x of [3, 4.4]) b.at(x, 1.75, -5.0, 0, b => { b.box('darkwood', 0, 0, 0, 1.2, .03, .24); for (let i = 0; i < 6; i++) { const q = -.5 + i * .19; b.cyl(i % 2 ? 'ceramic' : 'bottle', [q, .03, 0], [q, .14 + b.rand() * .12, 0], .04); } }); b.at(5.5, 1.75, 1.29, Math.PI, b => P.picture(b, .6, .45)); b.at(6.5, 0, .7, -Math.PI / 2, P.vitrine); b.at(2.3, 0, 1.05, Math.PI, b => P.cabinet(b, 'white', 1.2)); b.litter(1.8, -4.4, 6.6, 1, 22); b.decal(stain(8), 4, .006, -2, 3, 3, 0, true, 1); b.decal(blood(8), 5.6, .008, -3.4, 1.4, 1.4, 0, true, 0);
      // eski oda
      b.at(-6.1, 3, -11.3, 0, b => { b.box('darkwood', 0, .2, 0, .95, .1, 1.9); b.box('darkwood', 0, 0, -.95, .98, 1, .05); b.box('darkwood', 0, 0, .95, .98, .6, .05); b.box('kid', 0, .3, 0, .88, .18, 1.8); b.box('kid', .02, .48, .25, .96, .05, 1.2, 0, .03); b.box('sheet', 0, .5, -.7, .55, .1, .32, .06); b.solid(0, 0, 1, 2, { h: .8 }); b.blob(1.6, 2.6); }); b.at(-4.6, 3, -16.55, 0, P.tv); this.tvScr = b.plane(null, -4.66, 3.795, -16.386, .5, .38, 0); b.at(-2.4, 3, -16.4, 0, b => P.desk(b, 'wood', 1.2, .6)); b.at(-2.5, 3, -15.6, Math.PI - .4, P.chair); b.at(-6.5, 3, -14.8, Math.PI / 2, b => P.shelf(b, 1.2, 'darkwood')); b.box('rug', -4.4, 3.004, -13.4, 2.4, .012, 1.8);
      for (const [x, y, z, r, s, h] of [[-3.4, 4.5, -10.12, Math.PI, 41, 1.1], [-4.6, 4.7, -10.12, Math.PI, 43, .7], [-2.4, 4.8, -10.12, Math.PI, 47, .6], [-1.42, 4.4, -15, -Math.PI / 2, 53, 1.6]]) wallScrib(b, x, y, z, h, r, s); for (const [x, y] of [[-3.2, 4.5], [-2.7, 4.7], [-2.2, 4.45], [-1.8, 4.7]]) b.plane(new THREE.MeshStandardMaterial({ map: artTex('kid' + (x * 10 | 0), 256, 180, (g, W, H) => { g.scale(W / 900, H / 620); ART.cizim(g, 900, 620); }), roughness: .9 }), x, y, -16.87, .3, .21, 0, false, (x * 13 % 1) * .3); b.at(0, 3, 0, 0, b => b.litter(-6.6, -16, -1.8, -10.6, 60));
      // ebeveyn odası
      b.at(4.6, 3, -15.0, 0, b => { b.at(-.46, 0, 0, 0, P.bed); b.at(.46, 0, 0, 0, P.bed); }); b.at(2, 3, -15.6, 0, b => P.cabinet(b, 'darkwood', 1, .8)); b.at(6.2, 3, -10.9, -Math.PI / 2, b => P.shelf(b, 1.2, 'darkwood')); b.at(3.2, 3, -10.4, Math.PI, b => P.cabinet(b, 'darkwood', 1.5, .85)); b.at(0, 3, 0, 0, b => b.litter(1.7, -15.6, 6.3, -10.6, 24));
    },
    start() {
      trace(G.level.b,1.175,-.72,-1);
      SND.ambient(.6); G.obj('Evi araştır. Salondaki fotoğraflara bak.'); this.tvScr.material = E3.mTv; E3.mTv.uniforms.on.value = 0; this.tvOn = false; this.up = null; const L = this.L, tvA = this.tvA; tvA.int = 0; G.stalk = [[0, -4], [-4, -3], [4, 0], [0, 1]]; G.stalkT = 60;
      after(1, () => { say('Arda', 'Son konum. Çınar Sokak, 47. Yıllardır kimse yaşamıyormuş.', 4); say('Arda', 'Kırk yedi. Yine o numara.', 2.6); });
      battery(-2.2, .85, 1.0); battery(3.2, .9, -4.75); battery(3.4, 3.85, -10.45); sheetDoc('anne', 2.5, .925, 1.0, { rot: .2 }); sheetDoc('kaset', 2.0, 3.815, -15.6, { w: .24, h: .17, label: 'Kaset kutusuna bak', map: artTex('kst', 384, 272, (g, W, H) => { g.fillStyle = '#181614'; g.fillRect(0, 0, W, H); g.fillStyle = '#cfc6a8'; g.fillRect(22, 20, W - 44, 100); g.fillStyle = '#7a1d14'; g.font = '600 50px Caveat'; g.fillText('17 Ekim 2004', 50, 86); g.fillStyle = '#080706'; for (const x of [110, 274]) { g.beginPath(); g.arc(x, 196, 40, 0, 7); g.fill(); } }) });
      zone(2.1, 6.4, -15.4, -10.8, () => G.tuzak('ebeveyn', 'ANNEN BİLİYORDU'), () => G.pos.y > 2 && !G.attack.now && G.ent.mode === 'off');
      const o = door('oda'); o.onLocked = () => { SND.whisper(-.4); say('Arda', 'Kilitli değil. Biri içeriden tutuyor.', 3); G.obj('Salondaki fotoğrafları incele.'); };
      const seen = async () => { if (G.phase) return; G.phase = 'foto'; G.stalk = null; G.ent.hide(); G.freeze = true; SND.sting(.35); say('Arda', 'Bu... Bu nasıl mümkün olabilir?', 3.4); await G.wait(3); say('Arda', 'Fotoğraftaki çocuk benim.', 2.6); await G.wait(2.75); G.freeze=false; SND.pursuer(3,.6,false,'wood');
        G.apparition(-3.55,.92,0,{duration:.26,window:1.6,volume:.31});
        await G.wait(.38); say('Gizemli Ses', 'Sonunda eve döndün Arda.', 4, 1); G.glitch(.4, .5); for (const l of L) l.k = .5; G.items.oda = 1; SND.unlock(); o.lock = null; await G.wait(2.5); o.want = .35; SND.creak(.3); G.obj('Sesin geldiği üst kata çık.'); };
      G.act({ pos: V3(-4.6, 1.62, 1.25), label: 'Fotoğrafa yaklaş', r: 2.3, when: () => !G.phase, fn: seen }); G.anom({ id: 'foto', name: 'Fotoğraftaki çocuk', pos: V3(-4.6, 1.62, 1.25), dist: 5, onDone: seen });
      zone(-1.2, 1.2, -9.4, -6, () => { SND.creak(.25, -.3); SND.whisper(.5); for (const l of L.slice(0, 3)) l.k = 0; SND.flick(); }, () => G.phase === 'foto');
      zone(-6.8, -1.6, -16.8, -10.2, async () => { if (this.tvOn) return; this.tvOn = true; const u = E3.mTv.uniforms; u.on.value = 1; u.s.value = 1; tvA.int = 5; SND.stat(1.2, .35); G.obj('Televizyona bak.'); await G.wait(1.8); say('Arda', 'Televizyon kendi kendine açıldı.', 2.6); for (let i = 0; i < 20; i++) { u.s.value = 1 - i / 20; await G.wait(.05); } u.s.value = .06; await G.wait(1.6); say('Arda', 'Bu hastane. Bu benim, içeri ilk girdiğim an.', 3.6); await G.wait(3.68);
        say('Arda','Arkamda... Başından beri arkamdaymış.',3.8);
        G.obj('Arkana bak.');SND.pursuer(3,-.56,false,'wood');
        G.apparition(-3.18,-11.2,3,{duration:.33,window:3.94,cry:'shriek',volume:.4});
        await G.wait(4.3); G.phase = 'tv'; G.obj('Masadaki eski günlüğü oku.'); }, () => G.phase === 'foto');
      this.up = dt => { const T = E3.tvs; if (this.tvOn && T) T.tick(dt); if (this.tvOn) tvA.on = .7 + Math.random() * .3; if (Math.random() < dt * .03) SND.distant(); };
      G.anom({ id: 'tv', name: 'Televizyondaki takipçi', pos: V3(-4.66, 3.8, -16.35), dist: 6, when: () => this.tvOn });
      const bk = new THREE.Mesh(new THREE.BoxGeometry(.2, .035, .28), MATS.get('leather')); bk.position.set(-2.35, 3.78, -16.35); bk.rotation.y = .25; bk.castShadow = true; G.level.b.root.add(bk); const pg = new THREE.Mesh(new THREE.BoxGeometry(.19, .026, .272), MATS.get('paper')); pg.position.set(-2.345, 3.778, -16.346); pg.rotation.y = .25; G.level.b.root.add(pg);
      G.act({ pos: V3(-2.35, 3.8, -16.35), label: 'Günlüğü aç', once: 1, when: () => G.phase === 'tv', fn: () => this.final() }); G.nvText('ARKANA BAK', 0, 4.5, -15.88, 1.5, 0, 'arkana', 'Sahanlıktaki görünmez yazı'); G.nvKid(5.9, -.2, 'mutfak', 'Mutfakta bekleyen çocuk', -2.2);
    },
    async final() {
      const L = this.L; G.ent.hide(); await G.doc('gunluk'); G.phase = 'final'; G.check = null; G.freeze = true; G.obj(''); SND.slam(.7); for (const l of L) l.k = 0; this.tvOn = false; E3.mTv.uniforms.on.value = 0; this.tvA.int = 0; for (const a of G.level.b.accents) a.on = .12; G.light = false; G.cam = false; await G.wait(1.2); say('Arda', 'Işıklar gitti. Fener de çalışmıyor.', 3); await G.wait(3.6);
      SND.beep(); await G.wait(.3); SND.beep(2300); say('Arda', 'Kamera... kendi kendine açıldı.', 2.8); const yaw = G.yaw; G.selfie = 1; G.cam = true; G.entNv = false; const back = V3(Math.sin(yaw), 0, Math.cos(yaw)); const place = d => { let q = d; while (q > 1.1) { const o = V3(G.pos.x, G.pos.y + 1, G.pos.z); if (G.ray(o, back, q + .5) > q + .4) break; q -= .2; } G.ent.show(G.pos.x + back.x * q, G.pos.z + back.z * q, G.pos.y); }; await G.wait(3.4);
      place(4.2); SND.sting(.5); G.glitch(.4, .4); await G.wait(2.2); say('Arda', 'Arkadaşlar... Sanırım yalnız değilim.', 4); SND.tension(.8); await G.wait(3); place(2.7); G.glitch(.5, .3); SND.whisper(); await G.wait(1.8); place(1.7); G.glitch(.7, .3); SND.stat(.3, .2); await G.wait(1.2);
      const m = MEM(), o = ['Kayda devam et', 'Kamerayı kapat']; if (m >= 3) o.push("Deniz'in adını söyle"); const c = await G.choice(m >= 3 ? 'Tam arkanda duruyor. Üç anıyı da hatırlıyorsun.' : 'Tam arkanda duruyor. Ne yapacaksın?', o);
      if (c === 0) { place(1.0); say('Arda', 'Kayıttayız. Hâlâ kayıttayız.', 3.1); await G.wait(2); place(.85); SND.rush(.48); SND.scream(); G.glitch(.4,.16); await G.wait(.32); G.ent.hide(); return G.finish('kayit'); }
      if (c === 1) { G.cam = false; G.selfie = 0; SND.beep(900); say('Arda', 'Kimse izlemiyorsa... sen de yoksun.', 3); await G.wait(3.4); if (G.flags.dosya) { G.ent.hide(); return G.finish('karanlik'); } SND.heart(1, 9); await G.wait(1.5); SND.rush(.51); SND.scream(); G.glitch(.6,.22); await G.wait(.31); G.ent.hide(); return G.finish('hasta'); }
      say('Arda', 'Deniz. Önüm, arkam, sağım, solum...', 3.6); await G.wait(3.6); G.glitch(.6, .6); say('Arda', 'Sobe. Seni buldum. Artık çıkabilirsin.', 3.8); await G.wait(3.6); SND.tension(0); G.ent.hide(); SND.whisper(); this.tvA.int = 8; this.tvA.color.set(0xffe3b0); this.tvA.on = 1; for (const l of L) { l.k = 1; l.on = 1; } await G.wait(1); say('Gizemli Ses', 'Geciktin Arda. Ama geldin.', 4, 1); await G.wait(4.6); G.finish('sobe');
    }, update(dt) { this.up && this.up(dt); }
  }
};
function chalkBg(g, W, H) { for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(190,205,190,${Math.random() * .05})`; g.lineWidth = 10 + Math.random() * 50; g.beginPath(); const x = Math.random() * W, y = Math.random() * H; g.moveTo(x, y); g.quadraticCurveTo(x + 90, y - 50, x + 240, y + Math.random() * 60); g.stroke(); } }

const ENDS = {
  kayit: ['Son 1: Kayıt', 'Arda kamerayı indirmedi. Görüntü bozulmadan önceki son karede üç kişi vardı.\nVideo sabaha karşı kendi kendine yayınlandı. İzleyenler, ertesi gece 02.17\'de bir e-posta aldı.'],
  karanlik: ['Son 2: Karanlıkta', 'Kamera kapandı ve arkasındaki nefes sustu. Arda, koltuğunun altında 047 numaralı dosyayla gün doğmadan evden çıktı.\nArtık hiçbir şeyi kaydetmiyor. Yine de her gece 02.30\'da şarj ışığı kendiliğinden yanıyor.'],
  hasta: ['Son 3: Hasta 047', 'Arda gözlerini fayanslı bir odada açtı. Kapının dışında bir hemşire dosyasını okuyordu: “047. Yeniden yatış.”\nDosyayı yerinde bırakmıştı. O da Arda\'yı.'],
  sobe: ['Son 4: Sobe', 'Saklambaç yirmi iki yıl sonra bitti. Karalama, onu çizen çocuk hatırlayınca çizgi çizgi çözüldü.\nSabah üç mekânın da kapısı açıktı. Kasette yalnızca iki çocuk vardı ve ikisi de gülüyordu.'],
};
