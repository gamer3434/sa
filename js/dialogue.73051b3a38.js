// All times refer to the decoded chapter files, in seconds.
const DIALOGUE = (() => {
  const lines = {
  "Selam arkadaşlar. Bugün çok uzun zamandır kapalı olan eski bir hastanedeyiz.": ["h", 0.18, 4.9],
  "Burada geceleri garip sesler duyulduğu söyleniyor. Bakalım gerçekten bir şey var mı?": ["h", 5.08, 9.49],
  "Deniz... Bu ismi neden biliyorum?": ["h", 9.67, 11.87],
  "Duydunuz mu? İleride bir kapı kapandı.": ["h", 12.05, 14.39],
  "Arşiv kilitli. Anahtarı personelden birinde olmalı.": ["h", 14.57, 17.77],
  "Koridordan biri geçti. Yemin ederim biri geçti.": ["h", 17.95, 20.67],
  "Bir dakika... Benim ismim burada ne arıyor?": ["h", 20.85, 23.16],
  "Bunu burada bırakmam. İçinde benim adım var.": ["h", 23.34, 25.5],
  "Dokunmamalıyım. Bazı şeyler yerinde kalsın.": ["h", 25.68, 28.0999],
  "Hey! Kim var orada?": ["h", 28.2799, 29.5299],
  "Kayboldu. Gözümün önünde... Kamera, hayır, şimdi olmaz.": ["h", 29.7099, 33.1599],
  "Pil bitti. Yenisini takmalıyım.": ["h", 33.3399, 35.1199],
  "Pil bitti... Kameranın gece görüşü hâlâ çalışıyor.": ["h", 35.2999, 38.3099],
  "Kayıt koptu... Hâlâ buradayım.": ["h", 38.4899, 41.3599],
  "Işık! Işıktan kaçıyor!": ["h", 41.5399, 43.2499],
  "İkinci konumdayız. Karaağaç İlkokulu. Yıllardır kimsenin girmediği söyleniyor.": ["h", 43.4299, 47.8599],
  "Ama ben bu koridoru tanıyorum. Sanki daha önce koşmuşum burada.": ["h", 48.0399, 51.4299],
  "3-B. Kilitli. İçeride tebeşir sesi var.": ["h", 51.6099, 54.7899],
  "Çocuk gülüşü mü o?": ["h", 54.9699, 55.9699],
  "Zil... Elektrik yokken zil çaldı.": ["h", 56.1499, 58.3699],
  "Açıldı. Benim numaram, bir başkasının kilidi.": ["h", 58.5499, 61.2099],
  "Olmadı. Doğru numara kayıtlarda olmalı.": ["h", 61.3899, 63.7799],
  "Tahtaya bakın. Bunu kayda almalıyım.": ["h", 63.9599, 65.8599],
  "“Arda'yı buraya göndermeyin.” Kim yazdı bunu? Kime yazdı?": ["h", 66.0399, 69.2599],
  "Deniz... Sen misin?": ["h", 69.4399, 70.8399],
  "Kim var orada?!": ["h", 71.0199, 71.9699],
  "Koş!": ["h", 72.1499, 72.7999],
  "Kapıda yazı var... “Sıradaki durak: ev.”": ["h", 72.9799, 75.6899],
  "Kapı! Hadi, açıl!": ["h", 75.8699, 77.385],
  "Son konum. Çınar Sokak, 47. Yıllardır kimse yaşamıyormuş.": ["h", 77.565, 81.785],
  "Kırk yedi. Yine o numara.": ["h", 81.965, 83.745],
  "Kilitli değil. Biri içeriden tutuyor.": ["h", 83.925, 86.075],
  "Bu... Bu nasıl mümkün olabilir?": ["h", 86.255, 88.295],
  "Fotoğraftaki çocuk benim.": ["h", 88.475, 89.805],
  "Televizyon kendi kendine açıldı.": ["h", 89.985, 91.675],
  "Bu hastane. Bu benim, içeri ilk girdiğim an.": ["h", 91.855, 94.635],
  "Arkamda... Başından beri arkamdaymış.": ["h", 94.815, 97.355],
  "Işıklar gitti. Fener de çalışmıyor.": ["h", 97.535, 99.655],
  "Kamera... kendi kendine açıldı.": ["h", 99.835, 101.675],
  "Arkadaşlar... Sanırım yalnız değilim.": ["h", 101.855, 104.105],
  "Kayıttayız. Hâlâ kayıttayız.": ["h", 104.285, 107.345],
  "Kimse izlemiyorsa... sen de yoksun.": ["h", 107.525, 109.805],
  "Deniz. Önüm, arkam, sağım, solum...": ["h", 109.985, 112.855],
  "Sobe. Seni buldum. Artık çıkabilirsin.": ["h", 113.035, 115.825],
  "Önce sıcak. Listeye yeniden bakmalıyım.": ["h", 116.005, 118.265],
  "Kazan dairesinin anahtarı.": ["h", 118.445, 120.105],
  "Kutuda bir yazıyor.": ["h", 120.285, 121.395],
  "Son kutu. Selim'in adı var.": ["h", 121.575, 123.525],
  "Kutunun altı çizilmiş.": ["h", 123.705, 125.06],
  "Hastaneden çıktım. Okuldaki kapı hâlâ kapalı.": ["h", 125.24, 128.25],
  "Bu kez nerede kaldığını bulacağım.": ["h", 128.43, 130.28],
  "Oynatıcı boş. Üç kutu da lazım.": ["h", 130.46, 132.82],
  "Üç rakam. Depoda kilidin notu var.": ["h", 133.0, 135.3],
  "D anahtarı depoda olmalı.": ["h", 135.48, 137.11],
  "Başımı çevirince yürüdü.": ["h", 137.29, 138.86],
  "Bakınca duruyor. Geri geri.": ["h", 139.04, 140.91],
  "Eşiğin dışında kaldı.": ["h", 141.09, 142.47],
  "Saklanan benmişim.": ["h", 142.65, 144.02],
  "Deniz kapının öbür tarafında kalmış.": ["h", 144.2, 146.3],
  "Selim duymuş. Bizi bir kişi diye yazmış.": ["h", 146.48, 149.27],
  "Kapıdan geçti.": ["h", 149.45, 151.23],
  "Bakarak geri çekil. Sığınak en uçta.": ["h", 151.41, 154.26],
  "Aynı dolap. Aynı çizikler.": ["h", 154.44, 156.52],
  "Kâğıt hâlâ altında.": ["h", 156.7, 158.08],
  "Kapak açıkken de ses geliyordu.": ["h", 158.26, 160.03],
  "İçinde değildin.": ["h", 160.21, 161.26],
  "Dolabın arkasına bir kapı çizmiş.": ["h", 161.44, 163.27],
  "Boş. Ses arkasından geliyor.": ["h", 163.45, 165.46],
  "İki kapıyı da kapattım.": ["h", 165.64, 168.14],
  "Kapağına bakmışım.": ["h", 168.32, 169.49],
  "Kapını şimdi açıyorum.": ["h", 169.67, 171.0],
  "Arda... Sen neden geri geldin?": ["d", 0.18, 2.85],
  "Beni hâlâ aramadın. Koş, o seni duydu.": ["d", 3.03, 6.15],
  "Sonunda eve döndün Arda.": ["d", 6.33, 8.27],
  "Geciktin Arda. Ama geldin.": ["d", 8.45, 10.79],
  "Arda, sıranın yanına geç. Kamerayı ver.": ["d", 10.97, 14.14],
  "Ben Deniz. Arda'yı aldınız. Beni de alın.": ["d", 14.32, 17.29],
  "Dolabı çektim. Sana gelemez. Ağlama.": ["d", 17.47, 20.65],
  "Kapağı açtın mı? Orada değilim.": ["d", 20.83, 23.17],
  "Hmm... Tamam, uyandım Boncuk.": ["e", 0.18, 2.835],
  "Saat ikiyi geçiyor. Kim yazar ki bu saatte?": ["e", 3.015, 5.925],
  "Ben yokken evi sen bekliyorsun, anlaştık mı?": ["e", 6.105, 8.685],
  "Karaağaç... Bu adı bir yerden biliyorum.": ["e", 8.865, 11.645],
  "Pil dolu, kaset takılı. Hastaneyle başlayalım.": ["e", 11.825, 15.005],
  "Gecenin ikisinde kahvaltı. Annem görse kızardı.": ["k", 0.18, 4.01],
  "Tamam, karnım doydu.": ["k", 4.19, 5.81],
  "Kamerasız çıkmam.": ["e", 15.185, 16.255],
  "Önce şu e-postaya bir bakayım.": ["e", 16.435, 18.045],
  "Bu yağmurda sokakta bir tek ben varım.": ["e", 18.225, 20.255],
  "İşte geldi. Saniyesi saniyesine.": ["e", 20.435, 22.855],
  "Karaağaç son durak. Benden başka yolcu yok.": ["e", 23.035, 25.6901],
  "Annem bu hattan hep nefret ederdi. Hiç söylemedi neden.": ["e", 25.8701, 29.3401],
  "Yolun kenarında biri mi duruyordu?": ["e", 29.5201, 31.2801],
  "Aynı kişi. Bu imkânsız.": ["e", 31.4601, 33.4601],
  "Yok. Kimse yok. Uykum açılmamış, o kadar.": ["e", 33.6401, 38.0501],
  "Karaağaç Devlet Hastanesi. Geldik.": ["e", 38.2301, 40.5901],
  "Kendi adresim. Bu kez gizlememiş.": ["f", 0.18, 2.47],
  "Bu koridora geldiğimi hatırlamıyorum.": ["f", 2.65, 4.48],
  "Tarihi şifre yapmışlar. Gün, sonra ay.": ["f", 4.66, 7.68],
  "B odası. Anahtarı nöbet masasında.": ["f", 7.86, 10.33],
  "Üzerinde B yazıyor.": ["f", 10.51, 11.84],
  "Ses, görüntü, bitiş. Her biri bir rakam.": ["f", 12.02, 15.13],
  "Olmadı. Nöbet kâğıdındaki tarihe bakmalıyım.": ["f", 15.31, 17.97],
  "Olmadı. Bölümlerin sırasına bakmalıyım.": ["f", 18.15, 20.46],
  "Resimdeki koridor bu. Bizim durduğumuz yer boş.": ["f", 20.64, 23.86],
  "E-postayı ben hazırlamışım. Dosyaya da ben yazmışım.": ["f", 24.04, 27.12],
  "Sen çıkmak istemişsin. Kaydını oradan kesmişler.": ["f", 27.3, 30.38],
  "Koridorun sonunda. Kapı açık.": ["f", 30.56, 32.59],
  "İki sandalye. Birinde benim adım var.": ["f", 32.77, 35.06],
  "Kayıt, söylediğin son cümleyi duymamış.": ["f", 35.24, 37.83],
  "Deniz çıksın. Onun yerine ben beklerim.": ["f", 38.01, 40.2],
  "Bu kayıt burada kalsın. Ben çıkıyorum.": ["f", 40.38, 42.43],
  "Deniz oyundan çıktı. Kimse yerine geçmeyecek.": ["f", 42.61, 45.21],
  "Televizyondaki isim değişti.": ["f", 45.39, 47.15],
  "Sana yeni bir söz vermeyeceğim.": ["f", 47.33, 48.97],
  "Çıkmak için bulunman gerekmiyordu.": ["f", 49.15, 51.02],
  "Biliyorum. Saymayı bıraktım.": ["f", 51.2, 52.99],
  "Biraz önce de öyle dedin.": ["g", 0.18, 1.8913],
  "Cümlemin sonunu burada bıraktılar.": ["g", 2.0713, 4.4013],
  "Resme bak. Dün ne bıraktığını göreceksin.": ["g", 4.5812, 7.4313],
  "Ben artık oynamıyorum.": ["g", 7.6113, 9.3613],
  "Bunu söyledim. Sonra yine saklanıyordum.": ["g", 9.5412, 12.4313],
  "Dışarıda bittiyse bile burada aynı yerdeyim.": ["g", 12.6113, 15.5612],
  "Resimdeki kapı açıldı. D odasına koş.": ["g", 15.7413, 18.7312],
  "Ötekine oturman gerekmiyor.": ["g", 18.9112, 21.0413],
  "Bana sobe dersen yine saklandığım yere dönüyorum.": ["g", 21.2213, 24.4213],
  "Bu kez sonuna kadar söyle.": ["g", 24.6013, 26.6612],
  "Ben senden bunu istemedim.": ["g", 26.8412, 29.0012],
  "O zaman burası yine aynı gece.": ["g", 29.1812, 31.9713],
  "Çekiyorum. Kırmızı ışık yanıyor.": ["t", 0.18, 2.54],
  "Kırk dört... kırk beş...": ["t", 2.72, 5.32],
  "Kırk altı...": ["t", 5.5, 6.66],
  "Kırk yedi.": ["t", 6.84, 7.6],
  "Önüm, arkam, sağım, solum... sobe!": ["t", 7.78, 10.92],
  "Deniz? Seni gördüm.": ["t", 11.1, 12.92],
  "Kolların niye uzadı?": ["t", 13.1, 14.75],
  "Çekiyor musun?": ["t", 14.93, 15.92],
  "Kırk yediye kadar say. Ben saklanacağım.": ["t", 16.1, 18.34],
  "Arda, ben buradayım.": ["t", 18.52, 20.521],
  "Arda?": ["t", 20.701, 21.311],
  "Kamerayı sen mi tutuyorsun?": ["t", 21.491, 22.891]
};
  const paths = {"t": "audio/voice-t-ef335441.mp3", "k": "audio/voice-k-6d9e189f.mp3", "e": "audio/voice-e-f5c64d41.mp3", "f": "audio/voice-f-01f6db54.mp3", "g": "audio/voice-g-70ebee0b.mp3", "h": "audio/voice-h-59fd4250.mp3", "d": "audio/voice-d-0ec3bb0f.mp3"};
  const banks = new Map();
  let active = null, serial = 0, paused = false, volume = .94;
  function load(id) {
    const ctx = SND.context;
    if (!ctx || !paths[id]) return;
    if (!banks.has(id)) {
      const pending = fetch(paths[id]).then(res=>{
        if(!res.ok) throw Error(res.status);
        return res.arrayBuffer();
      }).then(raw=>ctx.decodeAudioData(raw)).catch(()=>{banks.delete(id);return null;});
      banks.set(id,pending);
    }
    return banks.get(id);
  }
  function preload(chapter) {
    const group = {giris:['e','k'],bolum2:['f','g'],kaset:['t']}[chapter]||[];
    for (const id of new Set(['h',...group,'d'])) load(id);
  }
  function stop() {
    serial++;
    if (active) {
      if(active.utterance) { window.speechSynthesis.cancel(); window.speechSynthesis.resume(); }
      if(active.source) {
        const now=SND.context.currentTime;
        active.gain.gain.setTargetAtTime(0,now,.012);
        active.source.stop(now+.065);
      }
    }
    active=null;
    SND.duck(false);
  }
  function startClip(a) {
    if(paused || active!==a || !a.buffer || volume===0)return;
    const ctx=SND.context, now=ctx.currentTime;
    const source=ctx.createBufferSource(), gain=ctx.createGain();
    source.buffer=a.buffer;
    source.playbackRate.value=a.rate;
    source.connect(gain);gain.connect(SND.master);
    gain.gain.value=volume;
    a.gain=gain;a.source=source;a.started=now;
    source.onended=()=>{
      if(active===a && a.source===source) {
        active=null;SND.duck(false);
      }
    };
    SND.duck(true);
    source.start(now,a.offset,Math.max(.01,a.end-a.offset));
  }
  function nativeSpeech(a) {
    const synth=window.speechSynthesis;
    if(!synth || !window.SpeechSynthesisUtterance || paused || !volume)return;
    const voices=synth.getVoices().filter(v=>/^tr([-_]|$)/i.test(v.lang));
    if(!voices.length)return;
    const u=a.utterance=new SpeechSynthesisUtterance(a.text);
    u.voice=voices[a.ghost && voices.length>1?1:0];
    u.lang='tr-TR';u.pitch=a.ghost?1.09:.9;u.rate=a.ghost?.90:1.04;u.volume=SND.vol*volume;
    u.onend=u.onerror=()=>{if(active===a){active=null;SND.duck(false);}};
    SND.duck(true);synth.speak(u);
  }
  async function say(text,ghost,dur) {
    stop();
    if (!SND.context || !volume || paused) return;
    const ticket=serial;
    const a=active={text,ghost};
    const entry=lines[text];
    if(!entry){active=null;return;} // Kaydı olmayan replik yalnızca altyazıdır.
    const when=SND.context.currentTime;
    const [id,start,end]=entry;
    const bank=await load(id);
    if(ticket!==serial || active!==a) return;
    if(!bank){nativeSpeech(a);return;}
    const late=paused?0:SND.context.currentTime-when;
    if(late>dur*.55) return;
    Object.assign(a,{buffer:bank,offset:start,end,rate:Math.min(1.12,Math.max(1,(end-start)/Math.max(.2,dur-late)))});
    startClip(a);
  }
  function state(s) {
    paused=s!=='play';
    if(['load','menu','mail','off','end'].includes(s)) {stop();return;}
    const a=active;
    if(!a)return;
    if(paused && a.source){
      a.offset+=(SND.context.currentTime-a.started)*a.rate;
      a.source.stop();a.source=null;SND.duck(false);
    } else if(!paused && a.buffer && !a.source && a.offset<a.end) startClip(a);
    if(a.utterance) paused?window.speechSynthesis.pause():window.speechSynthesis.resume();
  }
  function setVolume(v) {
    volume=v;
    if(!volume)stop();
    else if(active?.gain)active.gain.gain.setTargetAtTime(volume,SND.context.currentTime,.015);
  }
  return {say,stop,state,preload,setVolume};
})();
