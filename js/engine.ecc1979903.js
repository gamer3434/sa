'use strict';
// Görüntü motoru, oyuncu, etkileşim, varlık
const $ = i => document.getElementById(i);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('sketcher.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('sketcher.' + k, JSON.stringify(v)); } catch (e) { } } };
const G = {
  state: 'menu', t: 0, touch: matchMedia('(pointer:coarse) and (hover:none)').matches && !matchMedia('(any-pointer:fine)').matches, keys: {}, mv: { x: 0, y: 0 }, pos: V3(0, 0, 0), vel: V3(), yaw: 0, pitch: 0, eye: 1.62, bob: 0, bat: 1, spare: 1, light: true, cam: false, camT: 0, fear: 0, glitchA: 0, glitchT: 0, stam: 1, freeze: false,
  acts: [], anoms: [], zones: [], timers: [], subs: [], docs: [], ev: [], items: {}, flags: {}, opt: Object.assign({ sens: 1, vol: .8, speech: .94, fxLevel:.87, chaseLevel:.80, bri: 1, gfx: 'auto', zor: 'normal' }, store.get('opt', {})), recT: 0, scale: 1, selfie: 0, playTime: 0,
};
const VTX = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const E3 = {
  init() {
    const ultra = G.opt.gfx === 'ultra', low = G.opt.gfx === 'low' || (G.opt.gfx === 'auto' && G.touch), high = ultra || G.opt.gfx === 'high' || (G.opt.gfx === 'auto' && !G.touch); E3.q = { low, high, lamps: ultra ? 4 : low ? 2 : 3, sh: high ? 2048 : 1024, msaa: low ? 0 : 4, dust: ultra ? 700 : low ? 140 : 420 }; TEX.res = ultra ? 1280 : low ? 512 : 1024; E3.initialQuality = G.opt.gfx;
    const r = E3.r = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); r.shadowMap.enabled = true; r.shadowMap.type = low ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = true; TEX.aniso = Math.min(low ? 4 : 16, r.capabilities.getMaxAnisotropy());
    E3.max = low ? 1 : high ? 1.75 : 1.25; E3.scene = new THREE.Scene(); E3.scene.background = new THREE.Color(0x020303); E3.scene.fog = new THREE.FogExp2(0x060b0a, .034); E3.cam = new THREE.PerspectiveCamera(70, 1, .03, 80); E3.cam.rotation.order = 'YXZ'; E3.scene.add(E3.cam); E3.lcdCam = new THREE.PerspectiveCamera(48, 1.56, .05, 80); E3.lcdCam.rotation.order = 'YXZ';
    E3.hemi = new THREE.HemisphereLight(0x9fc0bb, 0x4a4436, .075); E3.scene.add(E3.hemi);
    const f = E3.flash = new THREE.SpotLight(0xfff3d6, 0, 30, .60, .8, 1.45); f.castShadow = true; f.shadow.mapSize.set(E3.q.sh, E3.q.sh); f.shadow.camera.near = .12; f.shadow.camera.far = 24; f.shadow.bias = -.0006; f.shadow.normalBias = .02; f.shadow.radius = 3;
    const ck = document.createElement('canvas'); ck.width = ck.height = 512; const g = ck.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); const q = g.createRadialGradient(256, 256, 0, 256, 256, 250); for (const [p, v] of [[0, 255], [.14, 250], [.25, 190], [.33, 128], [.40, 118], [.47, 84], [.72, 46], [.92, 16], [1, 0]]) q.addColorStop(p, `rgb(${v},${v},${v * .97 | 0})`); g.fillStyle = q; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(${i % 2 ? '255,255,245' : '0,0,0'},.035)`; g.lineWidth = 1 + Math.random() * 7; g.beginPath(); g.arc(256 + Math.random() * 12 - 6, 256 + Math.random() * 12 - 6, 30 + Math.random() * 200, 0, 7); g.stroke(); } f.map = new THREE.CanvasTexture(ck); E3.scene.add(f, f.target);
    E3.bounce = new THREE.PointLight(0xdfe2c4, 0, 7, 1.8); E3.scene.add(E3.bounce); E3.handL = new THREE.PointLight(0xffe2b8, .02, .9, 2); E3.scene.add(E3.handL); E3.acc = [0, 1].map(() => { const l = new THREE.PointLight(0xffffff, 0, 10, 1.6); E3.scene.add(l); return l; });
    E3.pool = Array.from({ length: E3.q.lamps }, () => { const l = new THREE.SpotLight(0xffffff, 0, 9.5, 1.28, .8, 1.5); l.castShadow = true; l.shadow.mapSize.set(low ? 512 : 1024, low ? 512 : 1024); l.shadow.camera.near = .1; l.shadow.bias = -.0012; l.shadow.normalBias = .03; l.shadow.radius = 4; l.shadow.autoUpdate = false; E3.scene.add(l, l.target); return l; });
    // hacimsel koniler
    E3.coneMat = c => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: 2, uniforms: { k: { value: 1 }, c: { value: new THREE.Color(c) } }, vertexShader: 'varying float h;varying vec3 n,v;void main(){h=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float h;varying vec3 n,v;uniform float k;uniform vec3 c;void main(){float e=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(c,pow(e,2.6)*h*h*k);}' });
    E3.cones = E3.pool.map(() => { const m = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.75, 32, 1, true), E3.coneMat(0xf6ecc6)); m.renderOrder = 5; E3.scene.add(m); return m; }); const fc = new THREE.ConeGeometry(1.9, 6.5, 40, 1, true); fc.translate(0, -3.25, 0); fc.rotateX(Math.PI / 2); E3.beam = new THREE.Mesh(fc, E3.coneMat(0xe9f2dc)); E3.beam.renderOrder = 6; E3.beam.frustumCulled = false; E3.scene.add(E3.beam);
    // toz
    const n = E3.q.dust, dp = new Float32Array(n * 3); for (let i = 0; i < dp.length; i++) dp[i] = Math.random() * 8; const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); E3.dust = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, o: { value: V3() }, fp: { value: V3() }, fd: { value: V3(0, 0, -1) }, on: { value: 1 }, px: { value: 1 } }, vertexShader: 'uniform float t,on,px;uniform vec3 o,fp,fd;varying float a;void main(){vec3 p=position+vec3(sin(t*.13+position.y*3.)*.4+t*.03,-t*.035+sin(t*.2+position.x)*.1,cos(t*.11+position.x*2.)*.4);p=mod(p-o+4.,8.)-4.+o;vec3 d=p-fp;float l=length(d);float c=smoothstep(.86,.985,dot(d/l,fd));a=(c*on*1.2/(1.+l*l*.35)+.012)*smoothstep(4.,2.6,l)*smoothstep(.25,.7,l);vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=px*(3.+fract(position.x*7.)*5.)/max(.4,-q.z);}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.95,.93,.8),a*smoothstep(.5,.05,d));}' })); E3.dust.frustumCulled = false; E3.scene.add(E3.dust);
    // son işlem
    const T = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, ...o }); E3.rt = T(4, 4, { samples: E3.q.msaa }); if (!low) { E3.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); E3.ao = T(4, 4, { depthBuffer: false }); } E3.b0 = T(4, 4, { depthBuffer: false }); E3.b1 = T(4, 4, { depthBuffer: false }); E3.lcd = T(low ? 384 : 640, low ? 246 : 410); E3.tv = T(384, 288); E3.fs = new THREE.Scene(); E3.fsc = new THREE.Camera(); E3.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); E3.quad.frustumCulled = false; E3.fs.add(E3.quad); const sm = (f, u) => new THREE.ShaderMaterial({ vertexShader: VTX, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
    E3.mDown = sm('varying vec2 vUv;uniform sampler2D a;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2)c+=min(texture2D(a,vUv+vec2(i,j)*p).rgb,vec3(14.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.55,1.9,l),1.);}', { a: { value: null }, p: { value: new THREE.Vector2() } });
    E3.mBlur = sm('varying vec2 vUv;uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,vUv).rgb*.1964;c+=(texture2D(a,vUv+d*1.41).rgb+texture2D(a,vUv-d*1.41).rgb)*.2969;c+=(texture2D(a,vUv+d*3.29).rgb+texture2D(a,vUv-d*3.29).rgb)*.0945;c+=(texture2D(a,vUv+d*5.18).rgb+texture2D(a,vUv-d*5.18).rgb)*.0104;gl_FragColor=vec4(c,1.);}', { a: { value: null }, d: { value: new THREE.Vector2() } });
    E3.mFin = sm(`varying vec2 vUv;uniform float hit;uniform sampler2D a,b,ao;uniform vec2 px;uniform float t,g,br,fear,asp,useAo;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=vUv,c=u-.5;float r=dot(c,c);u=.5+c*(1.-.055*(.5-r));
float ln=floor(u.y*90.),T=floor(t*18.);if(g>0.){float q=h(vec2(ln,T));u.x+=(q-.5)*g*.22*step(1.-g*.7,h(vec2(ln*.31,T+3.)));u.y+=g*.02*sin(t*60.);}
float nb=pow(.5+.5*sin(t*(5.2+fear*3.4)),6.)*fear;u+=c*r*(-.10*nb-.05*fear);float ca=.00035+r*.0019+g*.014+fear*.0026+nb*r*.012+hit*.020;vec3 o;o.r=texture2D(a,u+c*ca*2.).r;o.g=texture2D(a,u).g;o.b=texture2D(a,u-c*ca*2.).b;
if(g<.05){vec3 m=(texture2D(a,u+vec2(px.x,0.)).rgb+texture2D(a,u-vec2(px.x,0.)).rgb+texture2D(a,u+vec2(0.,px.y)).rgb+texture2D(a,u-vec2(0.,px.y)).rgb)*.25;o=max(o+clamp(o-m,-.12,.12)*.55,0.);}
if(useAo>.5){vec2 q=px*2.;float s=0.;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++)s+=texture2D(ao,u+(vec2(i,j)-.5)*q).r;o*=mix(1.,s/16.,.85);}
o+=texture2D(b,u).rgb*.46;o*=br*1.32;o=aces(o);float l=dot(o,vec3(.3,.59,.11));o=mix(vec3(l),o,1.06-fear*.42);o=mix(o*vec3(.90,1.04,1.0),o*vec3(1.04,1.0,.92),smoothstep(.05,.5,l));
o=pow(max(o,0.),vec3(1./2.2));float v=1.-smoothstep(.12,.62,r*(1.+fear*.5+nb*.9))*(.82+.14*nb);o*=v;o=mix(o,vec3(l*1.25+.10,l*.10,l*.07),hit*(.35+r*1.1));
float n=h(u*vec2(1311.,917.)+fract(t)*61.7);o+=(n-.5)*(.029+g*.32)*(1.15-l);o*=1.-.007*step(.5,fract(u.y*300.));
if(g>.25){float s=h(vec2(floor(u.y*14.),T));o=mix(o,vec3(n),step(.86,s)*g*.7);}
gl_FragColor=vec4(o,1.);}`, { a: { value: null }, b: { value: null }, t: { value: 0 }, g: { value: 0 }, br: { value: 1 }, fear: { value: 0 }, hit: { value: 0 }, asp: { value: 1 }, ao: { value: null }, useAo: { value: 0 }, px: { value: new THREE.Vector2() } });
    E3.mAo = sm(`varying vec2 vUv;uniform sampler2D d;uniform mat4 pi,pr;uniform float t;
vec3 P(vec2 u){vec4 q=pi*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.);return q.xyz/q.w;}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 p=P(vUv);float z=-p.z;if(z<.75||z>26.){gl_FragColor=vec4(1.);return;}
vec3 n=normalize(cross(dFdx(p),dFdy(p)));float a=h(gl_FragCoord.xy)*6.283,o=0.;
for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,g=a+float(i)*2.4;vec2 e=vec2(cos(g),sin(g))*sqrt(f)*.46/z*vec2(pr[0][0],pr[1][1])*.5;
vec3 v=P(vUv+e)-p;float l=length(v);o+=max(0.,dot(n,v/max(l,.001))-.12)*smoothstep(.62,.12,l);}
gl_FragColor=vec4(vec3(clamp(1.-o/14.*2.3,0.,1.)),1.);}`, { d: { value: null }, pi: { value: new THREE.Matrix4() }, pr: { value: new THREE.Matrix4() }, t: { value: 0 } });
    E3.mLcd = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vUv;uniform sampler2D a;uniform float t,g,rec;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}void main(){vec2 u=vUv;u.x+=(h(vec2(floor(u.y*50.),floor(t*20.)))-.5)*g*.25;vec3 c=texture2D(a,u).rgb;float l=dot(c,vec3(.35,.5,.15));l=1.-exp(-l*3.4);l+=(h(vUv*vec2(413.,257.)+fract(t)*31.)-.5)*.16;l*=.9+.1*sin(vUv.y*620.);l*=1.-dot(vUv-.5,vUv-.5)*.9;vec3 o=vec3(.10,.95,.24)*l*1.05+vec3(.5,.7,.5)*pow(max(l,0.),4.);vec2 e=abs(vUv-.5);float fr=step(.40,e.x)*step(e.x,.412)*step(.28,e.y)*step(e.y,.40)+step(.39,e.y)*step(e.y,.40)*step(.33,e.x)*step(e.x,.412);o+=fr*.8;if(rec>.5&&fract(t*.9)>.4&&length((vUv-vec2(.075,.90))*vec2(1.56,1.))<.022)o=vec3(2.,.1,.05);gl_FragColor=vec4(o*.62,1.);}', uniforms: { a: { value: E3.lcd.texture }, t: { value: 0 }, g: { value: 0 }, rec: { value: 0 } } });
    E3.mTv = new THREE.ShaderMaterial({ vertexShader: E3.mLcd.vertexShader, fragmentShader: 'varying vec2 vUv;uniform sampler2D a;uniform float t,on,s;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}void main(){float n=h(vUv*vec2(311.,217.)+fract(t)*31.);vec2 u=vUv;u.x+=(h(vec2(floor(u.y*60.),floor(t*20.)))-.5)*.02;vec3 c=texture2D(a,u).rgb;float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,.45)*3.2;c=mix(c,vec3(n)*.7,s);c+=(n-.5)*.12;c*=.8+.2*sin(vUv.y*500.);float roll=smoothstep(.06,0.,abs(fract(t*.13)-vUv.y));c+=roll*.12;gl_FragColor=vec4(max(c,0.)*vec3(.8,.95,1.1)*on,1.);}', uniforms: { a: { value: E3.tv.texture }, t: { value: 0 }, on: { value: 0 }, s: { value: 1 } } });
    addEventListener('resize', E3.size); E3.quality();
  },
  models() { const h = E3.hand = MODELS.hand(); E3.cam.add(h); const c = E3.cc = MODELS.camcorder(); c.userData.scr.material = E3.mLcd; E3.cam.add(c); E3.ent = MODELS.shadow(); E3.ent.visible = false; E3.scene.add(E3.ent); },
  quality() {
    const mode = G.opt.gfx, ultra = mode === 'ultra';
    G.scale = { low:.75, mid:.9, high:1, ultra:1.15, auto:1 }[mode] || 1;
    E3.max = { low:1, mid:1.25, high:1.75, ultra:2, auto:G.touch ? 1.25 : 1.75 }[mode] || 1;
    const shadow = E3.flash.shadow;
    const resolution = Math.min(E3.r.capabilities.maxTextureSize,
      ultra ? 4096 : mode === 'high' || (mode === 'auto' && !G.touch) ? 2048 : 1024);
    if (shadow.mapSize.x !== resolution) {
      if (shadow.map) shadow.map.dispose();
      shadow.map = null;
      shadow.mapSize.set(resolution, resolution);
      shadow.needsUpdate = true;
    }
    const lcd = ultra ? 960 : mode === 'low' || (mode === 'auto' && G.touch) ? 384 : 640;
    E3.lcd.setSize(lcd, Math.round(lcd / 1.56));
    E3.size();
  },
  size() { const w = innerWidth, h = innerHeight, s = Math.min(Math.min(devicePixelRatio || 1, E3.max) * G.scale,
      Math.sqrt((G.touch ? 3200000 : 8300000) / Math.max(1, w * h))); E3.r.setPixelRatio(1); E3.r.setSize(Math.max(2, w * s | 0), Math.max(2, h * s | 0), false); const W = E3.r.domElement.width, H = E3.r.domElement.height; E3.rt.setSize(W, H); if (E3.ao) E3.ao.setSize(W >> 1, H >> 1); E3.b0.setSize(W >> 2, H >> 2); E3.b1.setSize(W >> 2, H >> 2); E3.cam.aspect = w / h; E3.cam.updateProjectionMatrix(); E3.dust.material.uniforms.px.value = H / 420; },
  pass(m, to) { E3.quad.material = m; E3.r.setRenderTarget(to); E3.r.render(E3.fs, E3.fsc); },
  render() {
    const r = E3.r, L = G.level; if (E3.tvs && L && L.tvOn) { r.setRenderTarget(E3.tv); r.render(E3.tvs.scene, E3.tvs.cam); }
    if (G.camT > .3 && (!E3.q.low || (E3.fr & 1))) { // kamera LCD görüntüsü
      const hi = E3.hemi.intensity, hv = E3.hand.visible, c = E3.lcdCam, fog = E3.scene.fog.density, bm = E3.beam.visible, hl = E3.handL.intensity; E3.hemi.intensity = G.selfie ? 5 : 1.1; E3.scene.fog.density = .02; E3.hand.visible = E3.cc.visible = E3.beam.visible = false; E3.handL.intensity = 0;
      c.position.copy(E3.cam.position); c.rotation.set(E3.cam.rotation.x, E3.cam.rotation.y, E3.cam.rotation.z); if (G.selfie) { c.rotation.y += Math.PI; c.rotation.x = -.02; const d = V3(0, 0, -.5).applyEuler(E3.cam.rotation); c.position.add(d.setY(0)); }
      for (const o of L.nv || []) o.visible = true; const ev = E3.ent.visible; if (G.entNv) E3.ent.visible = true; r.shadowMap.autoUpdate = false; r.setRenderTarget(E3.lcd); r.render(E3.scene, c); r.shadowMap.autoUpdate = true; for (const o of L.nv || []) o.visible = false; E3.ent.visible = ev; E3.hemi.intensity = hi; E3.scene.fog.density = fog; E3.hand.visible = hv; E3.beam.visible = bm; E3.handL.intensity = hl; E3.cc.visible = true;
    }
    r.setRenderTarget(E3.rt); r.render(E3.scene, E3.cam); const W = E3.rt.width, H = E3.rt.height; E3.mDown.uniforms.a.value = E3.rt.texture; E3.mDown.uniforms.p.value.set(1 / W, 1 / H); E3.pass(E3.mDown, E3.b0);
    for (let i = 0; i < (E3.q.low ? 1 : 3); i++) { const s = 1 + i * 1.6; E3.mBlur.uniforms.a.value = E3.b0.texture; E3.mBlur.uniforms.d.value.set(s / E3.b0.width, 0); E3.pass(E3.mBlur, E3.b1); E3.mBlur.uniforms.a.value = E3.b1.texture; E3.mBlur.uniforms.d.value.set(0, s / E3.b0.height); E3.pass(E3.mBlur, E3.b0); }
    if (E3.ao) { const q = E3.mAo.uniforms; q.d.value = E3.rt.depthTexture; q.pi.value.copy(E3.cam.projectionMatrixInverse); q.pr.value.copy(E3.cam.projectionMatrix); E3.pass(E3.mAo, E3.ao); E3.mFin.uniforms.ao.value = E3.ao.texture; }
    E3.mFin.uniforms.useAo.value = E3.ao ? 1 : 0; E3.mFin.uniforms.px.value.set(1 / W, 1 / H);
    const u = E3.mFin.uniforms; u.a.value = E3.rt.texture; u.b.value = E3.b0.texture; u.t.value = G.t % 100; u.g.value = Math.min(1, G.glitchA); u.br.value = G.opt.bri; u.fear.value = G.fear; u.hit.value = G.punch || 0; E3.pass(E3.mFin, null);
  },
  // ışık havuzu
  lights(dt) {
    const L = G.level; if (!L) return; const near = L.b.lamps.map(l => { const o = l.on * l.k * (l.off ? 0 : 1); if (l.flick) l.f = (Math.sin(G.t * 31 + l.pos.z) * Math.sin(G.t * 7.3 + l.pos.x) > l.flickT ? .12 : 1); else l.f = 1; if (l.flick && Math.random() < dt * 1.5) l.flickT = .9 - Math.random() * l.flick; l.now = TEX.lerp(l.now ?? o, G.black > 0 ? 0 : o * l.f, .5); l.bulb.color.copy(l.color).multiplyScalar(.03 + l.now * 5); return { l, d: l.now < .01 ? 1e3 : l.pos.distanceToSquared(G.pos) + (Math.abs(l.pos.y - 3 - G.pos.y) > 2 ? 200 : 0) }; }).sort((a, b) => a.d - b.d);
    const want = near.slice(0, E3.pool.length).filter(n => n.d < 900).map(n => n.l); for (const p of E3.pool) if (p.userData.l && !want.includes(p.userData.l)) p.userData.l = null; for (const l of want) if (!E3.pool.some(p => p.userData.l === l)) { const p = E3.pool.find(p => !p.userData.l); if (p) { p.userData.l = l; p.position.copy(l.pos); p.target.position.set(l.pos.x, l.pos.y - 3, l.pos.z); p.target.updateMatrixWorld(); p.shadow.needsUpdate = true; } }
    const moving = E3.ent.visible || L.b.doors.some(d => Math.abs(d.t - d.want) > .001); E3.pool.forEach((p, i) => { const l = p.userData.l, c = E3.cones[i]; if (moving) p.shadow.needsUpdate = true; p.intensity = l ? l.int * l.now : 0; if (l) { p.color.copy(l.color); c.position.set(l.pos.x, l.pos.y - 1.4, l.pos.z); c.material.uniforms.k.value = l.now * .042; } c.visible = !!l && l.now > .02; });
    const ac = [...L.b.accents].sort((a, b) => a.pos.distanceToSquared(G.pos) - b.pos.distanceToSquared(G.pos)); E3.acc.forEach((l, i) => { const a = ac[i]; if (a) { l.position.copy(a.pos); l.color.copy(a.color); l.intensity = a.int * a.on; l.distance = a.dist; } else l.intensity = 0; });
  }
};

// ---- Zorluk ---- sik: pusu ve takip sıklığı, sure: kaçış payı, hiz: kovalama farkı (m/sn), sayma: Bölüm 3 yürüyüşü, pil: tüketim, olay: ürpertici olay sıklığı, ipucu: yardımın gelme hızı
const ZOR = {
  kolay: { ad: 'Kolay', sik: .5, sure: 1.3, hiz: -.3, sayma: .85, pil: .7, kapi: .25, olay: .65, ipucu: 1.4, not: 'Yaratık seyrek saldırır, kaçmak için daha çok vaktin olur.' },
  normal: { ad: 'Normal', sik: 1, sure: 1, hiz: 0, sayma: 1, pil: 1, kapi: .5, olay: 1, ipucu: 1, not: 'Oyunun asıl dengesi.' },
  kabus: { ad: 'Kabus', sik: 2.2, sure: .8, hiz: .1, sayma: 1.1, pil: 1.4, kapi: 1, olay: 1.35, ipucu: .6, not: 'Yaratık iki kat sık saldırır, daha hızlıdır. Baştan sona bitirene gizli bir kaset var.' },
};
Object.defineProperty(G, 'Z', { get: () => ZOR[G.opt.zor] || ZOR.normal });

// ---- Işın / çarpışma (yalnızca duvar katıları) ----
G.ray = (o, d, max = 30, wallsOnly = true) => {
  let best = max; for (const s of G.level.b.solids) { if (!s.on || (wallsOnly && !s.wall)) continue; const y0 = s.y, y1 = s.y + s.h; let a = 0, b = best; for (const [p, v, lo, hi] of [[o.x, d.x, s.x0, s.x1], [o.y, d.y, y0, y1], [o.z, d.z, s.z0, s.z1]]) { if (Math.abs(v) < 1e-6) { if (p < lo || p > hi) { a = 1; b = 0; break; } } else { let m = (lo - p) / v, n = (hi - p) / v; if (m > n) [m, n] = [n, m]; a = Math.max(a, m); b = Math.min(b, n); } } if (a <= b && a > 0 && a < best) best = a; }
  if (d.y < 0) best = Math.min(best, (G.pos.y - o.y) / d.y); if (d.y > 0) best = Math.min(best, (G.pos.y + 3 - o.y) / d.y); return best;
};
G.sees = p => { const o = E3.cam.position, d = p.clone().sub(o), l = d.length(); d.divideScalar(l); let hit = l; for (const s of G.level.b.solids) { if (!s.on || !s.wall) continue; let a = 0, b = l - .35; for (const [q, v, lo, hi] of [[o.x, d.x, s.x0, s.x1], [o.y, d.y, s.y, s.y + s.h], [o.z, d.z, s.z0, s.z1]]) { if (Math.abs(v) < 1e-6) { if (q < lo || q > hi) { a = 1; b = 0; break; } } else { let m = (lo - q) / v, n = (hi - q) / v; if (m > n) [m, n] = [n, m]; a = Math.max(a, m); b = Math.min(b, n); } } if (a <= b) return false; } return hit > 0; };
G.fwd = () => V3(0, 0, -1).applyEuler(E3.cam.rotation);
G.ang = p => G.fwd().angleTo(p.clone().sub(E3.cam.position));
function collide(p, r) { for (let k = 0; k < 3; k++) for (const s of G.level.b.solids) { if (!s.on || Math.abs(s.y - p.y) > 1.6) continue; const cx = TEX.clamp(p.x, s.x0, s.x1), cz = TEX.clamp(p.z, s.z0, s.z1), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz); if (d >= r) continue; if (d > 1e-5) { p.x = cx + dx / d * r; p.z = cz + dz / d * r; } else { const e = [p.x - s.x0, s.x1 - p.x, p.z - s.z0, s.z1 - p.z], m = e.indexOf(Math.min(...e)); if (m === 0) p.x = s.x0 - r; else if (m === 1) p.x = s.x1 + r; else if (m === 2) p.z = s.z0 - r; else p.z = s.z1 + r; } } }

// ---- Oyuncu ----
G.player = dt => {
  const k = G.keys; let x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + G.mv.x, y = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + G.mv.y; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } const still = G.freeze || G.seated; if (still) x = y = 0; const mov = Math.min(1, l) * (still ? 0 : 1);
  if (still || G.dying || G.chasing) G.crouch = false; let run = (k.ShiftLeft || k.ShiftRight || G.runHeld) && mov > .3 && G.stam > 0 && !G.cam; if (run && G.crouch) G.crouch = false; G.duck = TEX.lerp(G.duck || 0, G.crouch ? 1 : 0, 1 - Math.exp(-dt * (G.dying ? 30 : 9))); if (G.tired) { run = false; if (G.stam > .35) G.tired = false; } G.stam = TEX.clamp(G.stam + (run ? -dt / (G.chasing ? 9.5 : 6.5) : dt / 5)); if (G.stam <= 0) G.tired = true;
  const sp = (run ? 4.5 : G.cam ? 1.35 : 1.85) * (y < 0 ? .75 : 1) * (1 - .46 * G.duck), s = Math.sin(G.yaw), c = Math.cos(G.yaw), tx = (x * c - y * s) * sp, tz = (-x * s - y * c) * sp, a = 1 - Math.exp(-dt * 10); G.vel.x += (tx - G.vel.x) * a; G.vel.z += (tz - G.vel.z) * a;
  const ox = G.pos.x, oz = G.pos.z; G.pos.x += G.vel.x * dt; G.pos.z += G.vel.z * dt; if (!G.seated) collide(G.pos, .27); const gy = G.level.ground ? G.level.ground(G.pos.x, G.pos.z, G.pos.y) : 0; G.pos.y += (gy - G.pos.y) * (1 - Math.exp(-dt * 14)); const v = Math.hypot(G.pos.x - ox, G.pos.z - oz) / Math.max(dt, .001);
  const ob = G.bob; G.bob += v * dt * (run ? 2.22 : 3.46); G.sprinting=!!run && v>2.2; if (Math.floor(ob / Math.PI) !== Math.floor(G.bob / Math.PI) && v > .2 && mov > .05) SND.step(G.level.step, run, G.duck > .5); G.amp = TEX.lerp(G.amp || 0, Math.min(1, v / 2.2) * (run ? 1.5 : 1), 1 - Math.exp(-dt * 6));
  const C = E3.cam, tr = G.fear * .0035 + .0012; C.position.set(G.pos.x + Math.cos(G.bob) * .014 * G.amp * c, G.pos.y + G.eye - .70 * G.duck + Math.abs(Math.sin(G.bob)) * .035 * G.amp - .02 + Math.sin(G.t * 1.3) * .006, G.pos.z - Math.cos(G.bob) * .014 * G.amp * s); C.rotation.set(G.pitch + Math.sin(G.t * 1.7) * tr + Math.sin(G.t * 2.9) * tr, G.yaw + Math.sin(G.t * 1.1) * tr * 1.3, Math.cos(G.bob) * .0045 * G.amp + Math.sin(G.t * .8) * .002); G.level.camera && G.level.camera(C, dt); C.fov = TEX.lerp(C.fov, (run ? 76 : 70) - G.camT * 8, 1 - Math.exp(-dt * 6)); if (C.aspect > 2) C.fov = Math.min(C.fov, 64); C.updateProjectionMatrix(); C.updateMatrixWorld();
  // fener ve pil
  if (G.light && !G.unarmed && G.bat > 0) { G.bat = Math.max(0, G.bat - dt / 260 * G.Z.pil); if (!G.bat) { SND.click(); G.say('Arda', G.spare ? 'Pil bitti. Yenisini takmalıyım.' : 'Pil bitti... Kameranın gece görüşü hâlâ çalışıyor.', 3); } } const on = G.light && !G.unarmed && G.bat > 0 ? 1 : 0; let fl = on; if (on && G.bat < .16) fl *= Math.sin(G.t * 23) * Math.sin(G.t * 7.7) > .35 ? .25 : .8; if (on && G.disturb > 0) fl *= Math.random() > G.disturb ? 1 : .15; if (G.dread > 0) fl *= 1 - .84 * Math.sin(Math.PI * G.dread);
  if (G.black > 0) fl = 0;
  if (G.stut > 0) { G.stut -= dt; fl *= Math.sin(G.t * 47) * Math.sin(G.t * 19.3) > -.15 ? 1 : .05; }
  G.fl = TEX.lerp(G.fl || 0, fl, .5);
  // Ani korkuda görüş bir anda daralır, kovalamacada hafifçe açılır.
  G.punch = Math.max(0, (G.punch || 0) - dt * 2.6); G.rush = TEX.lerp(G.rush || 0, G.chasing ? 1 : 0, 1 - Math.exp(-dt * 2)); const fov = 70 - 13 * G.punch * G.punch + 7 * G.rush + Math.sin(G.t * 1.9) * G.fear * 1.1; if (Math.abs(C.fov - fov) > .02) { C.fov = fov; C.updateProjectionMatrix(); }
  G.lag ||= { y: G.yaw, p: G.pitch }; const la = 1 - Math.exp(-dt * 13); G.lag.y += (G.yaw - G.lag.y) * la; G.lag.p += (G.pitch - G.lag.p) * la; const fd = V3(0, 0, -1).applyEuler(new THREE.Euler(G.lag.p - .03 + Math.sin(G.bob) * .006 * G.amp, G.lag.y + .035 + Math.cos(G.bob) * .008 * G.amp, 0, 'YXZ')), fp = V3(.085, -.08, -.30).applyEuler(C.rotation).add(C.position); const F = E3.flash; F.position.copy(fp); F.target.position.copy(fp).add(fd); F.target.updateMatrixWorld(); const near = G.ray(fp, fd, 16, false); G.ad = TEX.lerp(G.ad ?? 1, TEX.clamp(Math.pow(near / 5.6, 1.35), .04, 1), .18); F.intensity = 110 * G.fl * G.ad * (1 - G.camT * .4);
  if(E3.ent.visible){
    const aim=G.ent.head().sub(fp), dist=aim.length();
    if(dist<6 && aim.normalize().dot(fd)>.89){
      F.intensity*=.09+.91*THREE.MathUtils.smoothstep(dist,0,6);
    }
  } E3.beam.position.copy(fp); E3.beam.lookAt(fp.clone().sub(fd)); E3.beam.material.uniforms.k.value = .030 * G.fl * (1 - G.camT); E3.beam.visible = G.fl > .02;
  const hit = near, bp = fp.clone().addScaledVector(fd, Math.max(.1, hit - .45)); E3.bounce.position.lerp(bp, .35); E3.bounce.intensity = G.fl * (1 - G.camT * .6) * Math.min(1.5, 4 / (1 + hit * hit * .16)) * TEX.clamp(hit / 1.6, .18, 1); E3.handL.position.copy(V3(.02, .06, -.10).applyEuler(C.rotation).add(C.position)); E3.handL.intensity = .004 + G.fl * .015 + G.camT * .012;
  const D = E3.dust.material.uniforms; D.t.value = G.t; D.o.value.copy(C.position); D.fp.value.copy(fp); D.fd.value.copy(fd); D.on.value = G.fl;
  // el / kamera pozları
  G.camT = TEX.clamp(G.camT + (G.cam ? dt : -dt) * 3.4); const e = G.camT * G.camT * (3 - 2 * G.camT), bx = Math.cos(G.bob) * .007 * G.amp, by = Math.abs(Math.sin(G.bob)) * .009 * G.amp, sx = TEX.clamp((G.lag.y - G.yaw) * .10, -.05, .05), sy = TEX.clamp((G.lag.p - G.pitch) * .10, -.04, .04), ar = Math.min(1, C.aspect / 1.6), H = E3.hand; H.scale.setScalar(.58); H.position.set(.115 * ar + bx * .38 + sx * .3 + e * .06, -.106 - by * .36 - sy * .32 - e * .17, -.251); H.rotation.set(.14 + sy*.48, .24 + sx*.56, -.07 + bx); H.visible = e < .98 && !G.unarmed; H.userData.lens.visible = G.fl > .05; H.userData.glow.material.opacity = Math.min(1, G.fl) * .62; H.userData.glow.visible = G.fl > .03;
  const K = E3.cc; K.visible = e > .02; K.scale.setScalar(.62); const zz = G.selfie ? -.102 : -.142; K.position.set((G.selfie ? .0 : .028) * ar + bx * .4 + sx * .3, -.012 - by * .3 - sy * .3 - (1 - e) * .15, zz); K.rotation.set((1 - e) * .7, -.05, bx); E3.mLcd.uniforms.t.value = G.t % 100; E3.mLcd.uniforms.g.value = G.glitchA; E3.mLcd.uniforms.rec.value = 1; K.userData.led.visible = G.t % 1 > .4;
};
E3.fr = 0;

// ---- Yol bulma ----
// Yol kapalıysa oyuncudan dışa doğru bir uzaklık alanı kurulur, varlık bu alanda aşağı iner.
const NAV = {
  c:.2, t:0, at:null,
  open(a,b,y){
    const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.12);
    const near=G.level.b.solids.filter(s=>s.on&&Math.abs(s.y-y)<=1.6);
    for(let i=1;i<n;i++){
      const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;
      for(const s of near)if(Math.hypot(x-TEX.clamp(x,s.x0,s.x1),z-TEX.clamp(z,s.z0,s.z1))<.215)return false;
    }
    return true;
  },
  build(p){
    const c=this.c,m=7,x0=Math.min(p.x,G.pos.x)-m,z0=Math.min(p.z,G.pos.z)-m;
    const w=Math.ceil((Math.max(p.x,G.pos.x)+m-x0)/c),h=Math.ceil((Math.max(p.z,G.pos.z)+m-z0)/c),f=new Int32Array(w*h).fill(-1),r=.24;
    for(const s of G.level.b.solids){
      if(!s.on||Math.abs(s.y-p.y)>1.6)continue;
      const i1=Math.min(w-1,Math.ceil((s.x1+r-x0)/c)),j1=Math.min(h-1,Math.ceil((s.z1+r-z0)/c));
      for(let j=Math.max(0,Math.floor((s.z0-r-z0)/c));j<=j1;j++)for(let i=Math.max(0,Math.floor((s.x0-r-x0)/c));i<=i1;i++){
        const x=x0+(i+.5)*c,z=z0+(j+.5)*c;
        if(Math.hypot(x-TEX.clamp(x,s.x0,s.x1),z-TEX.clamp(z,s.z0,s.z1))<r)f[j*w+i]=-2;
      }
    }
    const k=Math.floor((G.pos.z-z0)/c)*w+Math.floor((G.pos.x-x0)/c),q=[k];f[k]=0;
    for(let a=0;a<q.length;a++){
      const n=q[a],i=n%w;
      for(const o of [i>0?n-1:-1,i<w-1?n+1:-1,n-w,n+w])if(o>=0&&o<f.length&&f[o]===-1){f[o]=f[n]+1;q.push(o)}
    }
    this.grid={f,w,h,x0,z0};
  },
  next(p,dt){
    if(this.open(p,G.pos,p.y)){this.at=null;this.t=0;return G.pos}
    if((this.t-=dt)<=0){
      this.t=.3;this.build(p);
      const {f,w,h,x0,z0}=this.grid,c=this.c,ci=Math.floor((p.x-x0)/c),cj=Math.floor((p.z-z0)/c);
      let n=-1,best=1e9;
      for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
        const u=ci+i,v=cj+j;if(u<0||v<0||u>=w||v>=h)continue;
        const g=f[v*w+u];if(g>=0&&g+2*Math.hypot(i,j)<best){best=g+2*Math.hypot(i,j);n=v*w+u}
      }
      this.at=null;
      if(n>=0){
        const P=k=>({x:x0+(k%w+.5)*c,z:z0+(Math.floor(k/w)+.5)*c});
        this.at=P(n);
        // Görünen en uzak basamağı hedefle.
        for(let s=0;s<14&&f[n]>0;s++){
          const nb=[n-1,n+1,n-w,n+w].find(o=>f[o]>=0&&f[o]<f[n]);if(nb===undefined)break;
          n=nb;const o=P(n);if(!this.open(p,o,p.y))break;this.at=o;
        }
      }
    }
    return this.at;
  }
};

// ---- Varlık ----
G.ent = {
  mode:'off', t:0, lit:0,
  show(x,z,y=0,face=true) {
    const e=E3.ent;
    e.userData.armsOnly(false);e.visible=true; e.position.set(x,y,z);
    e.rotation.set(0,e.rotation.y,0,'YXZ');e.userData.reach=0;
    if(face)this.face();
    e.userData.grab=0;e.userData.onSnap=()=>{if(G.state!=='play'||G.dying||this.still)return;const q=e.position,X=q.x-G.pos.x,Z=q.z-G.pos.z,D=Math.max(1,Math.hypot(X,Z));if(D<14)SND.crack(.5/(1+D*.16),.9*(X*Math.cos(G.yaw)-Z*Math.sin(G.yaw))/D)};
    Object.assign(this,{mode:'stand',lastX:x,lastZ:z,stride:.42,t:0,lit:0,stun:0,blind:0,seen:false,script:null});
  },
  hide() {
    E3.ent.visible=false;this.mode='off';this.lit=0;this.script=null;G.chasing=false;
  },
  head(){return E3.ent.position.clone().add(V3(0,E3.ent.rotation.z>2?-1.5:1.6,0))},
  face(){
    const p=E3.ent.position;
    E3.ent.rotation.y=Math.atan2(G.pos.x-p.x,G.pos.z-p.z);
  },
  chase(speed){
    NAV.t=0;NAV.at=null;
    this.mode='chase';this.sp=speed+G.Z.hiz;this.surge=2.4;this.gap=2.1+Math.min(2.4,.8*(G.tries||0));this.t=this.lit=this.stun=this.blind=0;
    G.chasing=true;G.cam=false;G.selfie=0;
  },
  tick(dt){
    const e=E3.ent,p=e.position;
    MODELS.uT.value=G.t;
    if(!e.visible && this.mode!=='scene'){
      if(G.stalk && !G.freeze && !G.dying && G.state==='play')this.spawn(dt);
      G.prox=0;return;
    }
    this.t+=dt;if(this.mode!=='hold')e.userData.grab=0;
    const d=Math.max(.001,Math.hypot(p.x-G.pos.x,p.z-G.pos.z));
    G.prox=TEX.clamp(1-d/11);
    if(G.state!=='play')return;
    let attack=0;
    if(this.mode==='hold'){
      // Yakalama: yüzüne döner, kollarını açar, kapanır, ağzına doğru kaldırır.
      const S=THREE.MathUtils.smootherstep,snap=S(this.t,.10,.27),pull=S(this.t,.42,this.end||.98);
      const aim=Math.atan2(G.pos.x-p.x,G.pos.z-p.z);
      const diff=aim-G.yaw;
      G.yaw+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*23));
      G.pitch+=(.05-.16*pull-G.pitch)*(1-Math.exp(-dt*18));
      const gap=Math.min(this.room||9,1.30-.42*snap-.40*pull)/d;
      // Tavandan kaptıysa baş aşağı kalır ve yukarı çeker.
      const up=e.rotation.z>2;
      p.set(G.pos.x+(p.x-G.pos.x)*gap,G.pos.y+(up?3.0+.10*pull:.02+.06*snap+.13*pull),G.pos.z+(p.z-G.pos.z)*gap);if(!up)e.rotation.z=0;e.rotation.x=0;e.userData.reach=0;
      this.face();attack=.20+.10*S(this.t,0,.09)+.70*snap;e.userData.grab=pull;
    } else if(this.script){
      attack=this.script(this.t,dt)||0;
      if(!e.visible){G.prox=0;return;}
    } else if(this.mode==='chase'||this.mode==='stalk'){
      const hunt=this.mode==='chase',head=this.head(),a=G.ang(head),clear=G.sees(head);
      this.face();
      if(!this.seen && a<.54 && clear){
        this.seen=true;
        if(!hunt){SND.sting(.27);G.note('Feneri yüzüne tut.',2.2)}
      }
      this.stun=Math.max(0,this.stun-dt);this.blind=Math.max(0,this.blind-dt);
      const beam=clear && a<.25 && G.fl>.43 && d<14 && !G.cam && !this.blind;
      this.lit=Math.max(0,this.lit+(beam?dt:-dt*2.1));
      if(this.lit>(hunt?.83:1.05)){
        if(!hunt)return this.vanish();
        this.lit=0;this.stun=1.85;this.blind=5;
        SND.sting(.24);SND.scream(.29,0,'shriek');G.bat=Math.max(0,G.bat-.045);
        if(G.phase==='isik')return G.level.repel(true);
        G.note('Sendeledi! Çıkışa koş.',1.5);
      }
      if(!hunt&&(!clear||this.t>13||G.freeze))return this.vanish(true);
      let v=this.seen?1.65:2.22;
      if(hunt){
        // Ense takibi: temiz koşan kurtulur, duraksayan yakalanır. Ara sıra öne atılır, sonra soluklanır.
        v=this.sp-.2+Math.min(2.1,Math.max(0,d-this.gap)*.45);
        this.surge-=dt;
        if(this.surge<0&&!this.stun){
          if(this.surge>-.42)v+=2.1;else if(this.surge>-.85)v-=1.5;else this.surge=2.1+Math.random()*1.5;
          if(!this.roar){this.roar=1;const x=p.x-G.pos.x,z=p.z-G.pos.z;SND.scream(.34,Math.max(-1,Math.min(1,(x*Math.cos(G.yaw)-z*Math.sin(G.yaw))/d)),'rage');G.shake=Math.max(G.shake,.16)}
        }else this.roar=0;
      }
      if(!this.stun && this.t>(hunt?.55:1.2)){
        const to=NAV.next(p,dt);
        if(to){
          const l=Math.max(.001,Math.hypot(to.x-p.x,to.z-p.z)),m=Math.min(v*dt,l)/l;
          p.x+=(to.x-p.x)*m;p.z+=(to.z-p.z)*m;
        }
        collide(p,.22);
      }
      if(d<.94 && clear && !this.stun && !G.dying && !G.freeze)return G.caught();
      attack=this.stun?0:1-THREE.MathUtils.smoothstep(d,1,3);
    }
    const travel=Math.hypot(p.x-this.lastX,p.z-this.lastZ);
    this.lastX=p.x;this.lastZ=p.z;
    const speed=travel<.9&&this.mode!=='hold'&&!(this.mode==='scene'&&attack>0)?travel/Math.max(.001,dt):0;
    e.userData.tick(this.still||G.t,speed,attack,Math.min(1,this.stun*3));
    if(speed>.15){
      this.stride+=travel;
      const stride=speed>3?1.35:.96;
      if(this.stride>=stride){
        this.stride-=stride;
        const dx=p.x-G.pos.x,dz=p.z-G.pos.z;
        const pan=.9*(dx*Math.cos(G.yaw)-dz*Math.sin(G.yaw))/Math.max(.1,Math.hypot(dx,dz));
        SND.pursuer(d,pan,speed>3,G.level.step,!G.sees(this.head()),this.foot=!this.foot);
      }
    }
  },
  vanish(quiet){
    if(!quiet){SND.stat(.23,.16);SND.whisper();G.glitch(.24,.25)}
    this.hide();G.stalkT=32;G.noise=0;
  },
  // Running draws attention. A closed door or a different floor breaks contact.
  spawn(dt){
    G.stalkT=Math.max(0,G.stalkT-dt*G.Z.sik);
    G.noise=Math.max(0,(G.noise||0)+(G.sprinting?dt:G.stalkT<=0&&Math.hypot(G.vel.x,G.vel.z)>1?dt*.05:-dt*.7));
    if(G.noise<2.6||G.stalkT>0||G.phase)return;
    const ran=G.sprinting;
    const point=G.stalk.find(([x,z,y=0])=>{
      const d=Math.hypot(x-G.pos.x,z-G.pos.z),p=V3(x,y+1.6,z);
      return d>7&&d<15&&Math.abs(y-G.pos.y)<.5&&G.ang(p)>1.4&&G.sees(p);
    });
    if(!point)return;
    this.show(...point);this.mode='stalk';G.noise=0;
    SND.pursuer(6,0,false,G.level.step);G.note(ran?'Koşarken seni duydu. Feneri yüzüne tut.':'Arkanda biri var.',3.3);
  }
};
