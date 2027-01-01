// All times refer to the decoded chapter files, in seconds.
const DIALOGUE = (() => {
  const lines = {
  "Selam arkadaşlar. Bugün çok uzun zamandır kapalı olan eski bir hastanedeyiz.": [
    "a",
    0.18,
    4.8667
  ],
  "Burada geceleri garip sesler duyulduğu söyleniyor. Bakalım gerçekten bir şey var mı?": [
    "a",
    5.0467,
    10.1033
  ],
  "Deniz... Bu ismi neden biliyorum?": [
    "a",
    10.2833,
    13.24
  ],
  "Duydunuz mu? İleride bir kapı kapandı.": [
    "a",
    13.42,
    16.5185
  ],
  "Arşiv kilitli. Anahtarı personelden birinde olmalı.": [
    "a",
    16.6985,
    19.9352
  ],
  "Koridordan biri geçti. Yemin ederim biri geçti.": [
    "a",
    20.1152,
    23.4236
  ],
  "Bir dakika... Benim ismim burada ne arıyor?": [
    "a",
    23.6036,
    27.5126
  ],
  "Bunu burada bırakmam. İçinde benim adım var.": [
    "a",
    27.6926,
    30.7693
  ],
  "Dokunmamalıyım. Bazı şeyler yerinde kalsın.": [
    "a",
    30.9492,
    33.9859
  ],
  "Hey! Kim var orada?": [
    "a",
    34.1659,
    36.4098
  ],
  "Kayboldu. Gözümün önünde... Kamera, hayır, şimdi olmaz.": [
    "a",
    36.5898,
    39.6265
  ],
  "Pil bitti. Yenisini takmalıyım.": [
    "a",
    39.8065,
    42.7231
  ],
  "Pil bitti... Kameranın gece görüşü hâlâ çalışıyor.": [
    "a",
    42.9031,
    45.9398
  ],
  "Kayıt koptu... Hâlâ buradayım.": [
    "a",
    46.1198,
    48.5965
  ],
  "Işık! Işıktan kaçıyor!": [
    "a",
    48.7765,
    51.4056
  ],
  "İkinci konumdayız. Karaağaç İlkokulu. Yıllardır kimsenin girmediği söyleniyor.": [
    "b",
    0.18,
    4.9067
  ],
  "Ama ben bu koridoru tanıyorum. Sanki daha önce koşmuşum burada.": [
    "b",
    5.0867,
    9.3822
  ],
  "3-B. Kilitli. İçeride tebeşir sesi var.": [
    "b",
    9.5622,
    12.652
  ],
  "Çocuk gülüşü mü o?": [
    "b",
    12.832,
    14.0486
  ],
  "Zil... Elektrik yokken zil çaldı.": [
    "b",
    14.2286,
    17.0653
  ],
  "Açıldı. Benim numaram, bir başkasının kilidi.": [
    "b",
    17.2453,
    20.712
  ],
  "Olmadı. Doğru numara kayıtlarda olmalı.": [
    "b",
    20.892,
    23.5786
  ],
  "Tahtaya bakın. Bunu kayda almalıyım.": [
    "b",
    23.7586,
    27.0153
  ],
  "“Arda'yı buraya göndermeyin.” Kim yazdı bunu? Kime yazdı?": [
    "b",
    27.1953,
    31.232
  ],
  "Deniz... Sen misin?": [
    "b",
    31.412,
    33.9018
  ],
  "Kim var orada?!": [
    "b",
    34.0818,
    35.7248
  ],
  "Koş!": [
    "b",
    35.9048,
    37.1727
  ],
  "Kapıda yazı var... “Sıradaki durak: ev.”": [
    "b",
    37.3527,
    40.4793
  ],
  "Kapı! Hadi, açıl!": [
    "b",
    40.6593,
    43.1395
  ],
  "Son konum. Çınar Sokak, 47. Yıllardır kimse yaşamıyormuş.": [
    "c",
    0.18,
    4.2732
  ],
  "Kırk yedi. Yine o numara.": [
    "c",
    4.4532,
    7.1516
  ],
  "Kilitli değil. Biri içeriden tutuyor.": [
    "c",
    7.3316,
    10.4482
  ],
  "Bu... Bu nasıl mümkün olabilir?": [
    "c",
    10.6282,
    14.1035
  ],
  "Fotoğraftaki çocuk benim.": [
    "c",
    14.2835,
    16.9838
  ],
  "Televizyon kendi kendine açıldı.": [
    "c",
    17.1638,
    19.8573
  ],
  "Bu hastane. Bu benim, içeri ilk girdiğim an.": [
    "c",
    20.0373,
    23.7292
  ],
  "Arkamda... Başından beri arkamdaymış.": [
    "c",
    23.9092,
    27.8193
  ],
  "Işıklar gitti. Fener de çalışmıyor.": [
    "c",
    27.9993,
    31.0919
  ],
  "Kamera... kendi kendine açıldı.": [
    "c",
    31.2719,
    34.1699
  ],
  "Arkadaşlar... Sanırım yalnız değilim.": [
    "c",
    34.3499,
    38.4517
  ],
  "Kayıttayız. Hâlâ kayıttayız.": [
    "c",
    38.6317,
    41.1379
  ],
  "Kimse izlemiyorsa... sen de yoksun.": [
    "c",
    41.3179,
    44.4129
  ],
  "Deniz. Önüm, arkam, sağım, solum...": [
    "c",
    44.5929,
    48.3021
  ],
  "Sobe. Seni buldum. Artık çıkabilirsin.": [
    "c",
    48.4821,
    52.3863
  ],
  "Arda... Sen neden geri geldin?": [
    "d",
    0.18,
    4.0433
  ],
  "Beni hâlâ aramadın. Koş, o seni duydu.": [
    "d",
    4.2233,
    8.3383
  ],
  "Sonunda eve döndün Arda.": [
    "d",
    8.5183,
    11.7833
  ],
  "Geciktin Arda. Ama geldin.": [
    "d",
    11.9633,
    14.9883
  ],
  "Hmm... Tamam, uyandım Boncuk.": ["e", 0.18, 2.835],
  "Saat ikiyi geçiyor. Kim yazar ki bu saatte?": ["e", 3.015, 5.925],
  "Ben yokken evi sen bekliyorsun, anlaştık mı?": ["e", 6.105, 8.685],
  "Karaağaç... Bu adı bir yerden biliyorum.": ["e", 8.865, 11.645],
  "Pil dolu, kaset takılı. Hastaneyle başlayalım.": ["e", 11.825, 15.005],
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
  "O zaman burası yine aynı gece.": ["g", 29.1812, 31.9713]
};
  const paths = {"a": "audio/voice-a-7667faf8.mp3", "b": "audio/voice-b-5c410a5c.mp3", "c": "audio/voice-c-68433b80.mp3", "d": "audio/voice-d-c73af893.mp3", "e": "audio/voice-e-f5c64d41.mp3", "f": "audio/voice-f-01f6db54.mp3", "g": "audio/voice-g-70ebee0b.mp3"};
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
    const group = {giris:['e'],hastane:['a'],okul:['b'],ev:['c'],bolum2:['f','g']}[chapter]||[];
    for (const id of new Set(['a',...group,'d'])) load(id);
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
