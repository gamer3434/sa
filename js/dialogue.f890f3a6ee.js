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
  ]
};
  const paths = {"a": "audio/voice-a-7667faf8.mp3", "b": "audio/voice-b-5c410a5c.mp3", "c": "audio/voice-c-68433b80.mp3", "d": "audio/voice-d-c73af893.mp3"};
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
    const group = {hastane:'a',okul:'b',ev:'c'}[chapter];
    for (const id of new Set(['a',group,'d'])) load(id);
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
