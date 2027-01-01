'use strict';
// Oyun sesleri: kaydedilmiş efektler ve Web Audio sentezi.
const SND = (() => {
  let c, master, out, rev, noise, drone, hbT = 0, lp;
  const samples = {};
  let talon = 0, foot = 0, lastCry = -10, cry = 0;
  const clips = ['boot','rush','faint','sole0','sole1','sole2','sole3','weight','wail'];
  // Long recordings are decoded on chapter load. Short effects have procedural fallbacks.
  const rooms={giris:'rain',hastane:'ward',okul:'hall',ev:'rain',bolum2:'ward',bolum3:'hall'};
  const hums=new Map();
  const banks={giris:['jingle'],bolum2:['chalk'],bolum3:['chalk','giggle'],hastane:['jingle'],okul:['giggle','schoolbell','chalk'],ev:['groan']};
  const common=['dehset','korku0','korku1','korku2','korku3','korku5','korku6','gills','talon0','talon1','talon2','bellow','screech','pant','rasp','shriek','rage','impact','hinge','groan','page','folder','handle','shut','bolt','switch','jingle','pursuit'];
  const pending=new Map(), layers=new Map();
  let chapter, room, ambience=0, music=true, clock=0, effort=0, tension=0;
  let effects, beds, score, duckBus, reverbGain, playing=false, buried=false;
  let fxLevel=.87, scoreLevel=.8, lastSting=-5;
  const cap=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
  function acquire(id) {
    if(samples[id])return Promise.resolve(samples[id]);
    if(!pending.has(id)){
      const path=typeof id==='number'?'fx-'+id+'.mp3':'audio/'+id+'.mp3';
      const task=fetch(path).then(res=>{
        if(!res.ok)throw Error(res.status);
        return res.arrayBuffer();
      }).then(raw=>c.decodeAudioData(raw)).then(b=>samples[id]=b).catch(()=>null)
        .finally(()=>pending.delete(id));
      pending.set(id,task);
    }
    return pending.get(id);
  }
  // A moving emitter is expressed in camera coordinates, with the WebAudio listener at rest.
  function emitter(){
    const p=c.createPanner();
    p.panningModel='HRTF';p.distanceModel='inverse';p.rolloffFactor=0;
    return p;
  }
  function point(p,side,front,height=0){
    if(p.positionX){
      p.positionX.setTargetAtTime(side,c.currentTime,.038);
      p.positionY.setTargetAtTime(height,c.currentTime,.038);
      p.positionZ.setTargetAtTime(-front,c.currentTime,.038);
    }else p.setPosition(side,height,-front);
  }
  function stopLayer(id){
    const old=layers.get(id);if(!old)return;
    layers.delete(id);
    old.gain.gain.setTargetAtTime(0,c.currentTime,.075);
    old.source.stop(c.currentTime+.5);
  }
  function bed(id,v,rate=1,where=null){
    let layer=layers.get(id);
    if(!layer){
      if(!samples[id]||v<.001)return;
      const source=c.createBufferSource(),gain=c.createGain(),filter=c.createBiquadFilter();
      filter.type='lowpass';filter.frequency.value=15500;
      const pan=where?emitter():null;
      source.buffer=samples[id];source.loop=true;gain.gain.value=0;
      source.connect(filter);
      if(pan){filter.connect(pan);pan.connect(gain)}else filter.connect(gain);
      gain.connect(id==='pursuit'?score:beds);
      if(pan){const send=c.createGain();send.gain.value=.23;gain.connect(send);send.connect(rev)}
      layer={source,filter,gain,pan,quiet:0};
      layers.set(id,layer);source.start();
    }
    if(v<.001){
      if(!layer.quiet)layer.quiet=c.currentTime+.95;
      if(c.currentTime>layer.quiet){stopLayer(id);return}
    }else layer.quiet=0;
    if(where && layer.pan){
      point(layer.pan,where.side,where.front,where.y);
      layer.filter.frequency.setTargetAtTime(where.cut,c.currentTime,.08);
    }
    layer.gain.gain.setTargetAtTime(v,c.currentTime,id==='pursuit'?.14:id===room?.42:.13);
    layer.source.playbackRate.setTargetAtTime(rate,c.currentTime,.25);
  }
  function reset(){
    for(const id of layers.keys())stopLayer(id);
    for(const h of hums.values())h.g.gain.setTargetAtTime(0,c.currentTime,.2);
    effort=clock=hbT=ambience=tension=0;lastCry=lastSting=-5;
  }
  function mix(){
    if(!c)return;
    const visible=!document.hidden,now=c.currentTime;
    effects.gain.setTargetAtTime(fxLevel,now,.035);
    beds.gain.setTargetAtTime(playing&&visible?1:buried&&visible?.2:0,now,.055);
    score.gain.setTargetAtTime(playing&&visible&&music?scoreLevel:0,now,.055);
    master.gain.setTargetAtTime(visible?S.vol:0,now,.035);
  }
  function respond(dt){
    if(!c || !playing || !room || !ambience)return;
    const sprint=G.sprinting&&!G.dying;
    effort=cap(effort+dt*(sprint?.35:-.2));
    clock-=dt;
    if(clock>0)return;
    clock=.055;
    const actor=E3.ent, fear=cap(G.fear||0);
    const near=actor?.visible?G.prox||0:0;
    const stunned=G.ent.stun>0;
    const panic=G.chasing&&!G.dying;
    const danger=panic?(stunned?.19:.57+.2*near):0;
    bed('pursuit',music?danger:0,stunned?.92:1);
    bed('dehset',G.unarmed?ambience*.16:ambience*(G.dying?.1:.52+.30*fear+.3*tension),1-.05*fear);
    bed(room,ambience*(G.dying?.08:panic?.33:.68-.19*fear),1);
    bed('pant',G.dying?0:cap(effort*.31+fear*.105-.052,0,.345),.9+effort*.22);
    let v=0,pos;
    if(near>.015&&!G.dying){
      const e=actor.position,x=e.x-G.pos.x,z=e.z-G.pos.z,y=e.y-G.pos.y;
      const sa=Math.sin(G.yaw),ca=Math.cos(G.yaw);
      const side=x*ca-z*sa,front=-z*ca-x*sa;
      const wall=!G.sees(G.ent.head());
      pos={side,front,y,cut:wall?780:front<0?4500:6800+near*7000};
      v=(.052+.39*near**1.6)*(wall?.24:1)*(stunned?.25:1);
    }
    bed('gills',v*(panic?1.14:.91),stunned?.63:.82+near*.12+(panic?.21:0),pos);
    bed('rasp',v*(samples.gills?(stunned?.63:.25):1),.74+near*.21,pos);
    const open=chapter!=='ev'&&Math.abs(G.pos.x)<2.1;
    reverbGain.gain.setTargetAtTime(open?.81:chapter==='ev'?.32:.5,c.currentTime,.19);
    lp.frequency.setTargetAtTime(185+fear*440+near*165+tension*230,c.currentTime,.3);
  }
  const S = {
    vol: .8,
    init() {
      if (c) { S.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
      c = new AC();
      for(const id of [1,2,...clips])acquire(id);
      S.resume();
      master=c.createGain(); master.gain.value=S.vol;
      duckBus=c.createGain();duckBus.connect(master);
      effects=c.createGain();effects.gain.value=fxLevel;effects.connect(duckBus);
      score=c.createGain();score.gain.value=0;score.connect(duckBus);
      beds=c.createGain();beds.gain.value=0;beds.connect(effects);
      out=c.createGain();out.connect(effects);
      const cmp=c.createDynamicsCompressor();
      cmp.threshold.value=-13; cmp.knee.value=14; cmp.ratio.value=7;
      cmp.attack.value=.004; cmp.release.value=.19;
      master.connect(cmp); cmp.connect(c.destination);
      noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ir = c.createBuffer(2, c.sampleRate * 2.8, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); let l = 0; for (let i = 0; i < q.length; i++) { l += ((Math.random() * 2 - 1) - l) * .35; q[i] = l * Math.pow(1 - i / q.length, 3.2); } } rev = c.createConvolver(); rev.buffer = ir; const rg = reverbGain = c.createGain(); rg.gain.value = .9; rev.connect(rg); rg.connect(out);
      drone = c.createGain(); drone.gain.value = 0; lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; drone.connect(lp); lp.connect(beds); for (const [f, g] of [[36.7, .5], [37.1, .5], [55.3, .22], [73.9, .12]]) { const o = c.createOscillator(), a = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; a.gain.value = g * .16; o.connect(a); a.connect(drone); o.start(); }
      const w = c.createBufferSource(); w.buffer = noise; w.loop = true; const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 190; wf.Q.value = .8; const wg = c.createGain(); wg.gain.value = .16; const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .07; lg.gain.value = 90; lfo.connect(lg); lg.connect(wf.frequency); lfo.start(); w.connect(wf); wf.connect(wg); wg.connect(drone); w.start();
    },
    resume() {
      if (c && (c.state === 'suspended' || c.state === 'interrupted')) c.resume().catch(() => {});
    },
    get context() { return c; },
    get master() { return master; },
    duck(speaking) {
      if(duckBus)duckBus.gain.setTargetAtTime(speaking?.52:1,c.currentTime,speaking?.04:.22);
    },
    setVol(v){S.vol=v;mix()},
    balance(fx,track){
      fxLevel=fx;scoreLevel=track;mix();
    },
    setMusic(on){music=on;mix()},
    chapter(ch){
      if(!c)return;
      reset();chapter=ch;room=rooms[ch];
      for(const key of Object.values(rooms))if(key!==room)delete samples[key];
      for(const id of new Set([room,...banks[ch],...common,...clips]))acquire(id);
    },
    state(s){
      playing=s==='play';buried=['phone','doc','arch','choice','lock'].includes(s);
      if(!c)return;
      if(['menu','end','off','load','mail'].includes(s))reset();
      mix();
    },
    visibility:mix,
    respond,
    recover:mix,
    ambient(v) {
      if(!c)return;
      ambience=v;
      drone.gain.setTargetAtTime(v*.55,c.currentTime,.9);
      if(!v)for(const id of layers.keys())stopLayer(id);
    },
    tension(v) {
      tension=v;
    },
    pan(p) { const n = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (n.pan) n.pan.value = p || 0; return n; },
    n(o) { if (!c) return; const t = c.currentTime + (o.at || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = S.pan(o.pan); s.buffer = noise; s.playbackRate.value = o.rate || 1; f.type = o.type || 'lowpass'; f.frequency.setValueAtTime(o.f || 800, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.d); f.Q.value = o.q || .7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + o.d); s.connect(f); f.connect(g); g.connect(p); p.connect(out); if (o.r !== 0) { const r = c.createGain(); r.gain.value = o.r ?? .5; p.connect(r); r.connect(rev); } s.start(t, Math.random() * 1.5); s.stop(t + o.d + .05); },
    o(o) { if (!c) return; const t = c.currentTime + (o.at || 0), s = c.createOscillator(), g = c.createGain(), p = S.pan(o.pan); s.type = o.type || 'sine'; s.frequency.setValueAtTime(o.f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + o.d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + o.d); s.connect(g); g.connect(p); p.connect(out); if (o.r !== 0) { const r = c.createGain(); r.gain.value = o.r ?? .5; p.connect(r); r.connect(rev); } s.start(t); s.stop(t + o.d + .05); },
    step(surface, running, soft) {
      if (!c) return;
      const wood = surface === 'wood', side = foot++ % 2;
      const pan = side ? .13 : -.13, v = soft ? .17 : running ? .68 : .46;
      const rate = (running ? 1.09 : .96) * (wood ? .87 : 1) + .075*Math.random();
      const take = side + 2 * (Math.random() < .5 ? 0 : 1);
      if (!S.sample('sole'+take, v, pan, rate, wood ? .08 : .24))
        S.n({f:1500, f2:360, d:.13, v:v*.5, pan});
      S.o({f:wood?128:102,f2:wood?76:57,d:wood?.15:.085,v:v*.19,pan,r:.25});
      S.n({f:wood?620:3400,type:'bandpass',d:.088,v:v*.12,at:.046,pan,r:.16});
      if (wood) {
        S.n({f:350,f2:145,d:.18,v:v*.56,pan});
        if (Math.random()<.17) S.creak(.045,pan);
      }
    },
    crack(v=.3,pan=0) { // boyun ve parmak çıtırtısı
      if(!c)return;
      for(let i=0,at=0;i<4;i++,at+=.018+Math.random()*.05){S.n({f:2600+Math.random()*2200,f2:900,type:'bandpass',q:4,at,d:.035,v:v*(1-.18*i),pan,r:.35});S.o({f:210+Math.random()*120,f2:70,at,d:.05,v:v*.5,pan,r:.2})}
    },
    pursuer(distance, pan, chase, surface, obstruction=false, drag=false) {
      if(!c || distance>24) return;
      const v = (obstruction?.28:1) * (chase ? .93 : .7) / (1+Math.pow(distance/6,1.45));
      const rate = (chase ? 1.08 : .78) + .085*Math.random();
      talon=(talon+1+(Math.random()<.5?1:0))%3;
      const cutoff=obstruction?780:Math.max(2150,14500-distance*1150);
      const landed=S.sample('talon'+talon,v*.86,pan,rate*(surface==='wood'?.86:1),.33,cutoff);
      S.sample('weight',v*(landed?.39:.76),pan,rate*.86,.45,cutoff);
      S.o({f:102,f2:39,d:.32,v:v*.29,pan,r:.72});
      if(drag&&!chase)S.n({f:620,f2:240,type:'bandpass',q:2.2,at:.16,a:.12,d:.62,v:v*.42,pan,r:.5});
      S.n({f:520,f2:120,d:.24,v:v*.29,pan,r:.6});
      S.n({f:surface==='wood'?780:2100,f2:270,type:'bandpass',q:1.8,at:.1,d:.32,v:v*.29,pan,r:.66});
    },
    dial() {
      S.n({f:2800, f2:700, d:.055, v:.24, r:.12});
      S.o({f:1040, f2:630, d:.055, v:.075, type:'triangle'});
    },
    unlock() {
      if(S.sample('bolt',.63,.12,1.12,.16))return;
      S.dial();
      S.n({at:.07, type:'bandpass', f:3600, f2:690, q:1.4, d:.22, v:.34});
      S.o({at:.18, f:320, f2:110, d:.17, v:.23, type:'triangle'});
      S.n({at:.18, f:1800, d:.12, v:.38});
      S.o({at:.19, f:1830, d:.29, v:.047});
    },
    click() { S.n({ f: 3500, type: 'highpass', d: .03, v: .22, r: .1 }); S.o({ f: 1400, f2: 700, d: .025, v: .06, r: .1, type: 'square' }); }, paper(closing=false) {
      if(S.sample(closing?'folder':'page',.6,closing?.08:-.08,.97+Math.random()*.12,.085))return;
      S.n({type:'bandpass', f:950, f2:4900, d:.37, a:.085, v:.23, r:.12});
      S.n({type:'bandpass', f:3500, f2:700, at:.12, d:.26, v:.17, r:.12});
      for (let i = 0; i < 4; i++) S.n({ f: 4200, type: 'bandpass', q: .5, d: .08, v: .12, at: i * .05, r: .15 }); }, key() { if(S.sample('jingle',.49,.08,1,.17))return; for (let i = 0; i < 5; i++) S.o({ f: 2600 + Math.random() * 2200, d: .16, v: .04, at: i * .06, type: 'triangle' }); },
    creak(v = .12, pan=0) {
      if (!c)return;
      if(S.sample(Math.random()>.5?'hinge':'groan',v*1.68,pan,.77+.41*Math.random(),.46))return; const t = c.currentTime, s = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), p = S.pan(pan); s.type = 'sawtooth'; s.frequency.setValueAtTime(70, t); for (let i = 1; i < 14; i++) s.frequency.linearRampToValueAtTime(55 + Math.random() * 110, t + i * .08); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 5; g.gain.setValueAtTime(0, t); for (let i = 1; i < 12; i++) g.gain.linearRampToValueAtTime(v * Math.random() * 1.6, t + i * .09); g.gain.linearRampToValueAtTime(0, t + 1.15); s.connect(f); f.connect(g); g.connect(p); p.connect(out); p.connect(rev); s.start(t); s.stop(t + 1.2); },
    slam(v = .8, pan) {
      if(S.sample('shut',v*.87,pan,.81+Math.random()*.22,.48)||S.sample(2,v*.86,pan,.83+Math.random()*.24)) {
        S.o({f:85,f2:32,d:.42,v:v*.31,r:.6,pan});return;
      } S.n({ f: 500, f2: 90, d: .5, v, r: 1, pan }); S.o({ f: 80, f2: 32, d: .45, v: v * .9, r: 1, pan }); S.n({ f: 2200, d: .06, v: v * .5, pan }); }, locked() { if(S.sample('handle',.59,.1,.93+Math.random()*.11,.24))return; for (let i = 0; i < 3; i++) S.n({ f: 1500, type: 'bandpass', d: .06, v: .3, at: i * .11 }); },
    sample(id,v,pan=0,rate=1,room=0,cut=0) {
      if(!c || !samples[id]) return false;
      const player=c.createBufferSource(),volume=c.createGain(),p=S.pan(pan);
      player.buffer=samples[id]; player.playbackRate.value=rate;
      volume.gain.value=v;
      if(cut){
        const filter=c.createBiquadFilter();filter.frequency.value=cut;
        player.connect(filter);filter.connect(volume);
      }else player.connect(volume);
      volume.connect(p);p.connect(out);
      if(room) {
        const send=c.createGain();send.gain.value=room;
        p.connect(send);send.connect(rev);
      }
      player.start();
      return true;
    },
    flashlight(on){
      if(!S.sample('switch',.56,.18,on?1.12:.86,.09))S.click();
    },
    opening(){
      if(!S.sample('boot',.62,0,.92,.2))S.camera(true);
    },
    blackout(){
      if(!c)return;
      const t=c.currentTime;
      for(const bus of [beds,score]){
        bus.gain.cancelScheduledValues(t);
        bus.gain.setTargetAtTime(.015,t,.025);
      }
      if(!S.sample('faint',.83,0,1,.09)){
        S.o({f:134,f2:46,d:.58,v:.52});
        S.o({f:1760,f2:1710,d:.8,v:.034});
      }
    },
    rush(v,pan=0){
      if(!S.sample('rush',v,pan,1.12,.19))S.n({f:230,f2:2700,d:.24,a:.08,v:v*.65,r:.3});
    },
    camera(on){
      if(on&&S.sample('boot',.38,-.1,1.26,.08))return;
      S.sample('switch',.27,-.12,on?.76:.63,.06);
      S.n({f:on?430:1700,f2:on?1900:370,type:'bandpass',d:.32,v:.11,q:4,r:.1});
      S.beep(on?2050:1140);
    },
    // Süren sesler: kedi mırlaması, otobüs motoru, pencereye vuran yağmur.
    hum(kind,v,tc=.35){
      if(!c)return;
      let h=hums.get(kind);
      if(!h){
        if(!v)return;
        const g=c.createGain(),f=c.createBiquadFilter();g.gain.value=0;f.type='lowpass';
        const nz=c.createBufferSource();nz.buffer=noise;nz.loop=true;nz.connect(f);
        const osc=(type,fr,gain,to)=>{const o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.value=fr;a.gain.value=gain;o.connect(a);a.connect(to);o.start();return o};
        if(kind==='purr'){
          f.frequency.value=420;const am=c.createGain();am.gain.value=.5;f.connect(am);am.connect(g);
          osc('sine',25.5,.5,am.gain);osc('triangle',25.5,.22,g);osc('sine',.42,.2,g.gain);
        }else if(kind==='bus'){
          f.frequency.value=230;f.Q.value=.9;f.connect(g);
          const lp2=c.createBiquadFilter();lp2.type='lowpass';lp2.frequency.value=170;lp2.connect(g);
          for(const [q,a] of [[38,.5],[38.6,.4],[76.5,.2],[114,.1]])osc('sawtooth',q,a,lp2);
          osc('sine',7.1,.1,g.gain);
        }else{f.type='bandpass';f.frequency.value=2600;f.Q.value=.35;f.connect(g);}
        nz.start();g.connect(effects);h={g};hums.set(kind,h);
      }
      h.g.gain.setTargetAtTime(v,c.currentTime,tc);
    },
    ping(){for(const [f,at] of [[1174,0],[1568,.13]]){S.o({f,d:.5,v:.10,at,r:.3});S.o({f:f*2,d:.3,v:.03,at,r:.3})}},
    bite(){for(let i=0;i<4;i++)S.n({f:1900+Math.random()*1800,f2:700,type:'bandpass',q:1.2,d:.07,v:.15-.02*i,at:i?.16+i*.27:0,r:.05})},
    sip(){S.n({f:900,f2:2300,type:'bandpass',q:2.5,d:.5,a:.16,v:.10,r:.05});S.o({f:210,f2:120,d:.12,v:.05,at:.62,r:.05})},
    glass(v=.07){for(const f of [2350,3710])S.o({f,d:.28,v,r:.25})},
    cloth(){for(let i=0;i<5;i++)S.n({f:900+Math.random()*900,f2:400,type:'bandpass',q:.5,d:.3,a:.1,v:.13,at:i*.16,r:.1})},
    air(){S.n({f:5200,f2:1800,type:'bandpass',q:.5,d:.9,a:.02,v:.34,r:.2});S.n({f:300,d:.25,v:.3,at:.75,r:.2})},
    brake(){S.n({f:2600,f2:1500,type:'bandpass',q:9,d:1.5,a:.3,v:.16,r:.4});S.o({f:1480,f2:1130,d:1.3,a:.3,v:.012,type:'sawtooth',r:.4});S.air()},
    meow(v=.2){
      if(!c)return;
      const t=c.currentTime,d=.52+Math.random()*.2,g=c.createGain(),p=.94+Math.random()*.14;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.09);g.gain.setValueAtTime(v*.85,t+d*.6);g.gain.exponentialRampToValueAtTime(.0005,t+d);
      const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(430*p,t);o.frequency.linearRampToValueAtTime(690*p,t+d*.3);o.frequency.linearRampToValueAtTime(470*p,t+d);
      for(const [f0,f1,f2,q,a] of [[500,1150,620,4,1],[1700,2500,1900,7,.5],[3300,3700,3300,8,.16]]){const f=c.createBiquadFilter(),a2=c.createGain();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.linearRampToValueAtTime(f1,t+d*.4);f.frequency.linearRampToValueAtTime(f2,t+d);a2.gain.value=a;o.connect(f);f.connect(a2);a2.connect(g)}
      g.connect(out);const s=c.createGain();s.gain.value=.16;g.connect(s);s.connect(rev);o.start(t);o.stop(t+d+.05);
    },
    // Ensede nefes: hırıltılı, iki vuruşlu.
    breath(pan=0){
      if(S.sample('korku5',.6,pan,.92+Math.random()*.12,.12))return;
      for(const [at,f,v] of [[0,900,.20],[.75,520,.26]]){S.n({f,f2:f*.55,type:'bandpass',q:1.1,d:.85,a:.28,v,at,pan,r:.12});S.n({f:f*3.1,type:'bandpass',q:.7,d:.7,a:.3,v:v*.3,at,pan,r:.1})}
      S.o({f:54,f2:41,d:1.5,a:.4,v:.10,pan,r:.1});
    },
    // Uzaktan gelen tekil sesler: mırıldanan çocuk, sürtünme, hıçkırık, metal kapı.
    eerie(pan=0){
      const pool=[0,1,2,3,6].filter(i=>samples['korku'+i]&&i!==S.lastEerie);if(!pool.length)return false;
      const i=S.lastEerie=pool[Math.random()*pool.length|0];
      return S.sample('korku'+i,.42,pan,.93+Math.random()*.1,.55,5200);
    },
    // Korkudan hemen önce yükselen uğultu.
    swell(d=1){
      if(!c)return;
      S.n({f:240,f2:2600,type:'bandpass',q:1.2,d:d+.05,a:d*.96,v:.20,r:.35});
      for(const [f,p] of [[110,-.4],[116.6,.4],[233,0]])S.o({f,f2:f*1.5,d:d+.05,a:d*.96,v:.055,type:'sawtooth',pan:p,r:.3});
    },
    // Vuruştan hemen önceki boşluk: bütün ortam bir anda susar.
    hush(d=.35){
      if(!c)return;
      const g=beds.gain,t=c.currentTime;
      g.cancelScheduledValues(t);g.setTargetAtTime(.02,t,.03);
      g.setTargetAtTime(playing?1:0,t+d,.5);
    },
    // Ani korkutma: çarpma, çığlık, alt frekans düşüşü, ardından kulak çınlaması.
    hit(v=.9,pan=0,kind='rage'){
      if(!c)return;
      lastSting=lastCry=c.currentTime;
      const r=()=>.95+Math.random()*.1;
      S.sample('impact',v,0,1.12*r());
      S.sample('screech',v*.9,pan*.5,1.18*r(),.1);
      S.sample('bellow',v*.85,-pan*.5,1.3*r(),.12);
      S.sample(kind,v*.7,pan,1.12*r(),.15);
      S.sample('rush',v*.8,pan,1.25);
      for(const f of [392,415,554,587])S.o({f:f*2,f2:f*1.86,d:.5,v:v*.07,type:'sawtooth',pan,r:.35});
      S.n({f:5200,f2:600,type:'bandpass',q:.6,d:.4,v:v*.7,r:.3});
      S.o({f:128,f2:24,d:1.25,v:v*.75,r:.2});
      S.o({f:5900,d:2.6,a:.25,at:.35,v:.016,r:0});
      for(let i=0;i<5;i++)S.o({f:82,f2:38,d:.2,v:.26-i*.035,at:.75+i*.48,r:0});
    },
    sting(v=.5) {
      if(!c||c.currentTime-lastSting<.57)return;
      lastSting=c.currentTime;
      if(S.sample('impact',v*.97,0,.93+.14*Math.random()))return;
      S.n({f:3400,f2:130,type:'bandpass',q:1.7,d:.45,v:v*.68,r:.72});
      S.o({f:103,f2:29,d:1.05,v:v*.54,r:.6});
    },
    scream(v=.64,pan=0,kind) {
      if(!c || c.currentTime-lastCry<.63)return;
      lastCry=c.currentTime;
      const id=kind||['shriek','wail','rage'][cry++%3];
      const rate=(id==='wail'?.75:id==='rage'?.89:.94)+Math.random()*.1;
      const high=id==='shriek', rush=id==='rage';
      const beast=S.sample(high?'screech':'bellow',v*.94,pan,rate*(rush?1.16:1.07),rush?.16:.38);
      const sound=S.sample(id,beast?v*.34:v,pan,rate,.34)||beast||S.sample('wail',v,pan,.86,.33);
      if(rush)S.sample('screech',v*.48,-pan,1.21,.18);
      S.o({f:107,f2:29,v:v*.32,d:.68,pan,r:.39});
      S.n({f:2300,f2:420,type:'bandpass',v:v*(sound?.27:.65),d:.52,r:.54,pan});
      if(!sound)S.sting(.38);
    },
    stat(d = .4, v = .25) { S.n({ f: 2400, type: 'highpass', d, v, r: 0 }); S.o({ f: 118, d, v: v * .25, type: 'square', r: 0 }); }, whisper(pan = 0) {
      if(S.sample(1,.53,pan,.83+Math.random()*.25)) return; for (let i = 0; i < 9; i++) S.n({ f: 1500 + Math.random() * 2600, type: 'bandpass', q: 4, d: .10 + Math.random() * .16, a: .04, v: .13, at: i * .15 + Math.random() * .06, pan, r: .8 }); }, beep(f = 1900) { S.o({ f, d: .09, v: .07, type: 'square', r: 0 }); }, flick() { S.n({ f: 6000, type: 'highpass', d: .05, v: .05 }); S.o({ f: 100, d: .12, v: .03, type: 'sawtooth' }); }, drip() { S.o({ f: 1100 + Math.random() * 700, f2: 2300, d: .07, v: .035, r: 1, pan: Math.random() * 2 - 1 }); }, distant() { const p = Math.random() * 2 - 1, k = Math.random(); if (k < .35) S.creak(.05, p); else if (k < .6) S.slam(.07, p); else if (k < .75) S.whisper(p); else if(k<.87) S.drip(); else S.n({ f: 300, d: 1.6, a: .6, v: .10, r: 1, pan: p }); }, bell() { if(S.sample("schoolbell",.41,.48,.88,.63))return; for (let i = 0; i < 26; i++) S.o({ f: 1250, d: .09, v: .05, type: 'square', at: i * .045, r: .9 }); }, laugh() { if(S.sample("giggle",.46,.73,.87,.58))return; for (let i = 0; i < 6; i++) S.o({ f: 620 + (i % 2) * 90, f2: 440, d: .13, v: .07, type: 'triangle', at: i * .16, r: 1 }); },
    heart(level,dt) {
      if(!c||level<.16)return;
      hbT-=dt;
      if(hbT>0)return;
      hbT=1.04-level*.6;
      for(const at of [0,.19-.069*level]){
        const v=level*(at?.151:.24);
        S.o({f:at?91:79,f2:39,d:.18,v,at,r:0});
        S.n({f:at?241:192,f2:69,d:.13,v:v*1.8,at,r:0});
      }
    },
  }; return S;
})();
