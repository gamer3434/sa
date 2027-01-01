'use strict';
// Karalama. The mouth and throat are concentric sections of a single deforming organ.
const Patient=(()=>{
  const T=THREE,{sin,cos,PI,pow,abs}=Math,tau=2*PI;
  const signed=(x,n)=>Math.sign(x)*pow(abs(x),n);
  let seed=47,materials;
  const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
  function preload(){
    if(materials)return;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
    const c=canvas.getContext('2d'),data=c.createImageData(512,512);
    const grids=[4,8,16,32,64,128,256].map(n=>Float32Array.from({length:n*n},()=>rand()-.5));
    function noise(g,x,y){
      const n=Math.sqrt(g.length),i=Math.floor(x*n),j=Math.floor(y*n),u=x*n-i,v=y*n-j;
      const at=(a,b)=>g[(a&(n-1))+n*(b&(n-1))];
      return (1-v)*((1-u)*at(i,j)+u*at(i+1,j))+v*((1-u)*at(i,j+1)+u*at(i+1,j+1));
    }
    for(let p=0;p<512*512;p++){
      const u=(p%512)/512,v=(p>>9)/512;
      let f=0;
      for(let i=0;i<7;i++)f+=noise(grids[i],u,v)/(1+i*.32);
      const vein=Math.max(0,1-abs(f)*14),pore=rand()<.055?55:0;
      const value=159+f*131+rand()*51-pore;
      data.data.set([value-18*vein,value-68*vein,value-49*vein,255],p*4);
    }
    c.putImageData(data,0,0);
    const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;
    const surface=(color,roughness,bumpScale,emissive=0)=>new T.MeshStandardMaterial({color,roughness,map,bumpMap:map,bumpScale,emissive,side:T.DoubleSide});
    materials={
      hide:surface(0x35085a,.5,.02,0x07010c),ridge:surface(0x2a0747,.46,.008),ink:new T.MeshStandardMaterial({color:0x0b0212,roughness:.55}),
      gum:surface(0x4a0d2c,.24,.006),inside:surface(0x1c0630,.79,.002),lip:new T.MeshStandardMaterial({color:0x030203,roughness:.5,side:T.DoubleSide}),
      bone:surface(0xe2d2b5,.42,.0006,0x110b04),socket:surface(0x0d0413,.29,.001),
      red:new T.MeshStandardMaterial({color:0x870209,emissive:0xc00602,roughness:.13}),
      spark:new T.MeshBasicMaterial({color:0xffc68f}),
      void:new T.MeshBasicMaterial({color:0x080208,side:T.DoubleSide}),
      wet:new T.MeshStandardMaterial({color:0xaa8386,transparent:true,opacity:.33,depthWrite:false,roughness:.16})
    };
    // Güçlü fener moru açık lilaya çevirmesin: parlaklık sınırlanır, renk korunur.
    const hold=(mat,cap,tint)=>{
      mat.onBeforeCompile=o=>{o.fragmentShader=o.fragmentShader.replace('#include <tonemapping_fragment>',`{vec3 c=gl_FragColor.rgb*vec3(${tint});float m=max(c.r,max(c.g,c.b));gl_FragColor.rgb=c*(m>0.?${cap}*(1.-exp(-m/${cap}))/m:1.);}
#include <tonemapping_fragment>`)};
      mat.customProgramCacheKey=()=>'mor'+cap+tint;
    };
    hold(materials.hide,'.21','.72,.24,1.');hold(materials.ridge,'.10','.72,.24,1.');hold(materials.gum,'.10','1.,.3,.62');hold(materials.inside,'.05','.8,.3,1.');hold(materials.lip,'.012','1.,1.,1.');
  }
  function make(){
    preload();seed=483;
    const m=materials,root=new T.Group(),V=(...a)=>new T.Vector3(...a);
    function group(parent,x=0,y=0,z=0){const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
    // Batch parametric patches per joint and material, including teeth and folds.
    const batches=new Map();
    function patch(parent,mat,w,h,fn){
      if(!batches.has(parent))batches.set(parent,new Map());
      const layer=batches.get(parent);
      if(!layer.has(mat))layer.set(mat,{p:[],uv:[],ix:[]});
      const {p,uv,ix}=layer.get(mat),base=p.length/3;
      for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
        const a=i/w,b=j/h,r=fn(a,b);p.push(...r);uv.push(a,b);
        const k=base+j*(w+1)+i;
        if(i<w&&j<h)ix.push(k,k+1,k+w+1,k+1,k+w+2,k+w+1);
      }
    }
    // Deri: kas yumruları, derin kırışıklar ve ince büzüşme.
    const flesh=(x,y,z)=>.0085*sin(11*x+3*sin(7*y+z*4))*sin(9*y+2*sin(8*z+x*3))+.0035*sin(31*x+4*sin(13*y))*sin(27*y+3*sin(17*z))
      -.012*pow(1-abs(sin(15*y+2.2*sin(9*x)+1.7*sin(12*z))),9)-.006*pow(1-abs(sin(21*x+2.6*sin(14*y+z*6))),11);
    function bulb(o,mat,x,y,z,w,h,d,angle=0,power=1){
      const big=(mat===m.hide||mat===m.ridge)&&w>.1;
      patch(o,mat,big?84:24,big?56:14,(u,v)=>{
        const t=tau*u,a=PI*(v-.5),r=signed(cos(a),power);
        const dx=w*r*signed(sin(t),power),dy=h*signed(sin(a),power);
        const q=[x+dx*cos(angle)-dy*sin(angle),y+dy*cos(angle)+dx*sin(angle),z+d*r*signed(cos(t),power)];
        if(big){const f=flesh(q[0]*1.3+x,q[1]*1.3,q[2]*1.3),l=Math.hypot((q[0]-x)/w,(q[1]-y)/h,(q[2]-z)/d)||1;q[0]+=f*(q[0]-x)/w/l;q[1]+=f*(q[1]-y)/h/l;q[2]+=f*(q[2]-z)/d/l}
        return q;
      });
    }
    function tendon(o,mat,path,r,end=.02,n=12,sides=8){
      const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)));
      const frame=curve.computeFrenetFrames(n,false);
      patch(o,mat,sides,n,(u,v)=>{
        const j=Math.round(v*n),a=u*tau,R=r*(1+(end-1)*v);
        return curve.getPointAt(v).addScaledVector(frame.normals[j],R*cos(a)).addScaledVector(frame.binormals[j],R*sin(a)).toArray();
      });
    }
    // Karalama çizgileri: aynı yerden defalarca geçen kalem, yer yer yüzeyden kopar.
    function scrawl(o,[x,y,z],[w,h,d],power,count,loose=1){
      for(let i=0;i<count;i++){
        let t=rand()*tau,a=(rand()-.5)*2.3;const dir=rand()<.5?-1:1,slant=(rand()-.5)*.5,pts=[],n=5+(rand()*5|0),lift=rand()<.3?.05*loose:.012;
        for(let j=0;j<n;j++){
          const r=signed(cos(a),power),k=1.015+rand()*lift/Math.max(.1,w)*1.6;
          pts.push([x+w*r*signed(sin(t),power)*k,y+h*signed(sin(a),power)*k,z+d*r*signed(cos(t),power)*k]);
          t+=dir*(.22+rand()*.42);a+=slant*.3+(rand()-.5)*.35*(j%2?1:-1);a=Math.max(-1.35,Math.min(1.35,a));
        }
        tendon(o,rand()<.62?m.ink:m.ridge,pts,.0016+rand()*.0042,.25,26,5);
      }
    }
    const body=group(root,0,1.37),maw=group(body,0,0,.015),arms=[],legs=[];
    // A thick mantle tapers beneath the jaw. The skull flares at eye level.
    bulb(body,m.hide,0,-.035,-.143,.344,.565,.208,0,.78);
    bulb(body,m.hide,0,.478,-.074,.305,.178,.184,.022,.3);
    bulb(body,m.ridge,0,-.643,-.128,.273,.318,.184,0,.74);
    scrawl(body,[0,.478,-.074],[.305,.178,.184],.3,34);scrawl(body,[0,-.035,-.143],[.344,.565,.208],.78,46);scrawl(body,[0,-.643,-.128],[.273,.318,.184],.74,26);
    for(const k of [-1,1]){
      scrawl(body,[k*.307,.297,-.012],[.228,.128,.143],.3,16);
      bulb(body,m.hide,k*.307,.297,-.012,.228,.128,.143,k*.055,.3);
      bulb(body,m.hide,k*.248,.14,-.068,.138,.272,.147,k*.49);
      bulb(body,m.socket,k*.203,.328,.135,.108,.047,.033,k*.11);
      bulb(body,m.red,k*.207,.326,.162,.069,.0135,.014,k*.12);
      bulb(body,m.spark,k*.188,.328,.176,.007,.005,.004);
      for(let j=0;j<5;j++){
        const y=.35+j*.016;
        tendon(body,j%2?m.ridge:m.hide,[[k*.095,y,.142],[k*.203,y+.025,.17-j*.008],[k*.331,y+.017,.119-j*.012],[k*.499,y-.023,.071-j*.008]],.016-j*.002,.08);
      }
      for(let j=0;j<30;j++){
        const x=.147+rand()*.26,y=.258+rand()*.10;
        tendon(body,m.ridge,[[k*x,y,.137],[k*(x+.025),y-.025,.134],[k*(x+.079),y-.032,.126]],.001+rand()*.003,.02,6,5);
      }
      for(let j=0;j<13;j++){
        const x=.017+j*.018;
        tendon(body,m.ridge,[[k*x,.382,.128],[k*(x+.008),.444,.113],[k*(x+.037),.535,.095],[k*(x+.043),.599,.023]],.005+rand()*.007,.04,9,6);
      }
      for(let j=0;j<9;j++){
        const y=.22-j*.06;
        tendon(body,m.ridge,[[k*.178,y-.06,.106],[k*.278,y,.095],[k*.354,y+.035,.007],[k*.34,y+.06,-.118]],.018,.17);
      }
      const arm=group(body,k*.337,.088,-.086);arms.push([k,arm]);
      bulb(arm,m.hide,k*.123,-.228,0,.122,.342,.149,k*.47);scrawl(arm,[k*.17,-.2,.02],[.16,.33,.15],.9,26,1.3);
      // Dört parmak, her biri kendi ekleminden açılıp kapanır.
      const fingers=[];
      for(let j=0;j<4;j++){
        const x=.115+j*.052,len=.98+.15*sin(j*2+k)-(j===3?.16:0),f=group(arm,k*x,-.36,.03),n=group(f,k*.05,-.30,.05);
        tendon(f,m.hide,[[0,.13,-.02],[k*.03,-.06,.012],[k*.05,-.19,.035],[k*.05,-.31,.05]],.07,.42,16,12);
        bulb(f,m.ridge,k*.05,-.30,.05,.036,.042,.036);
        tendon(n,m.hide,[[0,.02,0],[k*.012,-.13,.035],[0,-(len-.66)*.8,.075],[-k*.012,-(len-.66),.125]],.032,.12,18,11);
        tendon(n,m.bone,[[k*.004,-(len-.66)*.72,.066],[-k*.01,-(len-.66)*.95,.115],[-k*.045,-(len-.66)*1.13,.205]],.0125,.05,10,8);
        fingers.push([j,f,n]);
      }
      arm.userData.fingers=fingers;
      // Pelerin gibi açılan kol: altta iki sivri uç.
      patch(arm,m.hide,40,18,(u,v)=>{
        const t=tau*u,c=cos(t),q=pow(v,.8),tip=Math.exp(-pow((abs(c)-.7)/.25,2));
        const w=.07+.145*q*(1-.25*v*v),x=.07+.16*q+w*c*(1-.3*v*tip),y=.07-v*(.60+.33*tip);
        return [k*x,y,.012+.10*v+(.105-.088*v)*sin(t)];
      });
      for(let j=0;j<7;j++)tendon(arm,m.ridge,[[k*.035,.026,.067],[k*(.112+j*.017),-.22,.144],[k*(.174+j*.018),-.518,.092]],.007,.08);
      const leg=group(root,k*.139,.738,-.13);legs.push([k,leg]);
      tendon(leg,m.hide,[[0,.17,0],[k*.018,-.06,.03],[k*.026,-.22,.03],[k*.03,-.36,.0]],.139,.66,18,16);
      const shin=group(leg,k*.03,-.33,.0);leg.userData.shin=shin;
      bulb(shin,m.ridge,0,0,.02,.092,.095,.09);
      tendon(shin,m.hide,[[0,.05,.01],[-k*.006,-.12,-.035],[-k*.024,-.25,-.02],[-k*.03,-.36,.015]],.092,.66,18,14);
      bulb(shin,m.ridge,-k*.03,-.335,.068,.089,.07,.139);
      for(let j=-1;j<=1;j++)tendon(shin,m.ridge,[[.04*j-k*.03,-.317,.124],[.049*j-k*.03,-.34,.204],[.055*j-k*.03,-.397,.25]],.031);
    }
    function edge(t,r,z=0){
      const b=signed(cos(t),.83),a=signed(sin(t),.85);
      const fold=1+.017*sin(7*t)+.012*cos(11*t);
      return [.188*r*a*(1-.27*b)*fold,.383*r*b,z+r*(.014*sin(3*t)-.019*b)];
    }
    // radial profile from the dark oesophagus, over the gingiva to the face
    const rings=[[0,.072],[.28,.081],[.5,.11],[.64,.128],[.78,.167],[.86,.19],[.92,.199],[1,.211],[1.095,.181],[1.22,.139],[1.33,.081]];
    for(let j=0;j<rings.length-1;j++){
      const [a,b]=rings[j],[c,d]=rings[j+1];
      patch(maw,j<3?m.void:j<5?m.inside:j<7?m.gum:j<9?m.lip:m.hide,120,5,(u,v)=>{
        const t=u*tau,r=a+(c-a)*v;
        const p=edge(t,r,b+(d-b)*v+r*(.005*sin(42*t+v*.5)+.002*cos(77*t)));
        if(j>=8)p[0]*=1+.31*(r-1.095)/.235;
        if(r>1.11)p[1]*=1-.11*(r-1.11)/.22;
        return p;
      });
    }
    for(let row=0;row<2;row++){
      const count=row?17:31;
      for(let i=0;i<count;i++){
        const t=tau*(i+.21*rand()+row*.54)/count,r=row?.71:.917;
        const [x,y,z]=edge(t,r,row?.143:.202);
        const size=(row?.038:.064)*(.42+rand()*1.25)*(i%5===0?1.45:1);
        const dx=-sin(t)*size+(rand()-.5)*.023,dy=-cos(t)*size*.94-.016+(rand()-.5)*.02;
        tendon(maw,m.bone,[[x,y,z-.011],[x+dx*.24,y+dy*.23,z+.017],[x+dx*.76,y+dy*.71,z+.013],[x+dx,y+dy,z-.019]],row?.008:.0115+rand()*.0065,.012,11,9);
        if(!row&&i%4===1)tendon(maw,m.wet,[[x,y,z],[x*.95,y-.05,z+.005],[x*.96,y-.078-rand()*.079,z-.013]],.002,.32);
      }
    }
    for(const [t,r] of [[.9,.8],[2.0,.78],[2.75,.74],[3.35,.8],[4.2,.77],[4.95,.84]]){const [x,y,z]=edge(t,r,.185);bulb(maw,m.bone,x,y,z,.0095,.0095,.007)}
    for(const [o,layer] of batches)for(const [mat,{p,uv,ix}] of layer){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
      const mesh=new T.Mesh(g,mat);mesh.castShadow=mat!==m.wet&&mat!==m.ink;mesh.receiveShadow=true;o.add(mesh);
    }
    // ---- Hareket ----
    // Yürürken bir bacağını sürükler, başı kopuk kopuk seğirir. Koşarken öne yıkılıp pençeleriyle havayı tırmalar.
    let phase=0,lastTime,run=0,walk=0,leap=0,hit=0,snapped=-1;
    const ease=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,chance=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
    root.userData.tick=(t,speed=0,attack=0,stun=0)=>{
      const dt=Math.min(.065,Math.max(0,t-(lastTime??t)));lastTime=t;
      const soft=1-Math.exp(-dt*9),grab=root.userData.grab||0,reach=root.userData.reach||0;
      run+=(ease(speed,2.4,3.6)-run)*soft;walk+=(Math.min(1,speed/1.1)*(1-run)-walk)*soft;leap+=(ease(speed,4.9,6.2)-leap)*soft;
      hit+=(attack-hit)*(1-Math.exp(-dt*(attack>hit?34:7)));if(!dt)hit=attack;
      phase+=dt*Math.min(speed,8)*PI/(speed>3?1.35:.96);
      const c=phase,limp=walk*(1-run),breath=sin(t*2.3),idle=(1-walk)*(1-run);
      const wind=ease(hit,.04,.36)*(1-ease(hit,.46,.82)),strike=ease(hit,.46,.9);
      // Seğirme: 2 saniyede bir, bir anlığına boynu kırılır gibi yana atar.
      const cell=Math.floor(t/2.1),u=(t-cell*2.1-chance(cell)*1.5)/.17,tic=u>0&&u<1?(u<.3?u/.3:pow(1-(u-.3)/.7,.6))*(chance(cell+9)<.5?-1:1)*(1-.8*hit):0;
      if(u>0&&u<1&&snapped!==cell){snapped=cell;root.userData.onSnap&&root.userData.onSnap()}
      const tilt=idle*(1-hit)*.20*Math.max(-1,Math.min(1,2.4*sin(t*.43+1)))+tic*.34;
      const drop=.035*limp*(.6+.9*Math.max(0,sin(c)))+run*(.115+.055*cos(2*c))+.07*wind+.10*stun-.03*leap;
      const bend=Math.acos(Math.max(.3,1-Math.max(0,drop)/.67));
      body.position.set(.055*limp*sin(c+.5)+.012*tic,1.37-drop+.01*breath,-.03+.07*run+.16*strike-.10*wind+.14*leap);
      body.rotation.set(.10*limp+.47*run+.20*leap-.30*wind*(1-.5*run)+.24*strike*(1-run)-.26*stun+.03*breath,
        .19*limp*sin(c)+.21*run*sin(c)+.05*sin(t*1.3)*idle+tic*.25,
        tilt+limp*(.13*sin(c+.3)+.05)+run*.07*sin(c)+.06*hit*sin(t*31)+.16*stun*sin(t*5));
      const gape=.10*Math.max(0,sin(2*c))*run+.05*abs(sin(t*19))*hit;
      maw.rotation.set(.03*breath-.10*wind-.05*run,0,.03*sin(t*3)-tilt*.45);
      maw.scale.set(.80+.05*breath+.16*run+.14*wind+.34*strike+gape-.21*stun+.30*grab,.93+.03*breath+.08*run+.10*wind+.19*strike+gape*.6+.22*grab,1+.12*strike);
      maw.position.z=.011+.05*strike+.03*grab;
      for(const [k,arm] of arms){
        const g=c+(k>0?PI:0),far=k>0?1:.35;
        let x=-.10-limp*(.34*far+.20*sin(g))-run*(1.28+.62*sin(g)+.25*leap)+.05*breath,z=k*(.07+.05*limp+.10*run*(1+cos(g))+.035*sin(t*1.9+k)),y=k*-.10*run;
        x=mix(x,-2.35-.12*k,wind);z=mix(z,k*.72,wind);x=mix(x,-1.52,strike);z=mix(z,k*(.20-.34*grab),strike);y=mix(y,-k*(.30+.28*grab),strike);
        arm.rotation.set(x+tic*.2*k,y,z);
        // Kapı aralığından uzanan kol: uzar, boşluğu tırmalar. Öteki el pervaza tutunur.
        const far2=abs(reach)*(Math.sign(reach)===k?1:0),hold=abs(reach)*(Math.sign(reach)===-k?1:0),claw=.5+.5*sin(t*15);
        if(reach){
          arm.rotation.set(mix(mix(x,-1.50+.10*sin(t*11),far2),-2.0,hold),mix(mix(y,.10*sin(t*8.3),far2),0,hold),mix(mix(z,-k*.30+.07*sin(t*6.1),far2),k*.42,hold));
        }
        arm.scale.set(1,1+.42*far2,1);
        for(const [j,f,n] of arm.userData.fingers){
          const twitch=.11*pow(Math.max(0,sin(t*(2.1+j*.37)+j*2+k)),6),s=(j-1.5)*.13;
          f.rotation.set(-.10*wind+.12*limp+twitch+run*(.10+.28*Math.max(0,sin(g)))+strike*(.18+.34*grab),0,k*s*(.5+1.9*wind+.7*strike+.5*run));
          n.rotation.x=.10+twitch*2-.30*wind+run*(.35+.35*Math.max(0,sin(g)))+strike*(.45+.55*grab);
          if(far2){f.rotation.x=mix(f.rotation.x,-.25+.7*claw,far2);f.rotation.z=mix(f.rotation.z,k*(j-1.5)*.24*(1.3-claw),far2);n.rotation.x=mix(n.rotation.x,.15+.9*claw,far2)}
        }
      }
      for(const [k,leg] of legs){
        const g=c+(k>0?0:PI),lame=k<0?limp:0,sw=Math.max(0,cos(g));
        const A=(.46*walk)*(1-.5*lame)+.92*run;
        leg.position.y=.738-drop;
        leg.rotation.set(-bend-A*sin(g)-.18*run*sw,lame*-.35,k*(.03+.07*wind)-lame*.07);
        leg.userData.shin.rotation.x=2*bend+(.62*walk*(1-.85*lame)+1.28*run)*sw+.10*run;
      }
      m.red.emissiveIntensity=.8+.35*sin(t*7.3)*sin(t*2.9)+1.5*hit;
    };
    // Yalnızca kollar: gizli kasette kamerayı tutan o.
    root.userData.armsOnly=v=>{const keep=new Set(arms.map(a=>a[1]));for(const c of body.children)c.visible=!v||keep.has(c);for(const [,l] of legs)l.visible=!v};
    root.userData.tick(0);return root;
  }
  return {preload,make};
})();
