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
      for(let j=0;j<3;j++){
        const x=.135+j*.064,len=.86+.14*sin(j*2+k);
        tendon(arm,m.hide,[[k*x,-.24,.014],[k*(x+.073),-.487,.044],[k*(x+.114),-.69,.11],[k*(x+.085),-len,.186]],.082,.095,22,13);
        tendon(arm,m.ridge,[[k*(x+.108),-.705,.126],[k*(x+.085),-len,.186],[k*(x+.041),-len-.06,.244]],.026);
      }
      // Pelerin gibi açılan kol: altta iki sivri uç.
      patch(arm,m.hide,40,18,(u,v)=>{
        const t=tau*u,c=cos(t),q=pow(v,.8),tip=Math.exp(-pow((abs(c)-.7)/.25,2));
        const w=.07+.145*q*(1-.25*v*v),x=.07+.16*q+w*c*(1-.3*v*tip),y=.07-v*(.60+.33*tip);
        return [k*x,y,.012+.10*v+(.105-.088*v)*sin(t)];
      });
      for(let j=0;j<7;j++)tendon(arm,m.ridge,[[k*.035,.026,.067],[k*(.112+j*.017),-.22,.144],[k*(.174+j*.018),-.518,.092]],.007,.08);
      const leg=group(root,k*.139,.738,-.13);legs.push([k,leg]);
      tendon(leg,m.hide,[[0,.17,0],[k*.018,-.126,.045],[k*.032,-.47,-.044],[0,-.681,.017]],.139,.51,22,16);
      bulb(leg,m.ridge,0,-.665,.068,.089,.07,.139);
      for(let j=-1;j<=1;j++)tendon(leg,m.ridge,[[.04*j,-.647,.124],[.049*j,-.67,.204],[.055*j,-.727,.25]],.031);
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
    let stride=0,lastTime;
    root.userData.tick=(t,speed=0,attack=0,stun=0)=>{
      const dt=Math.min(.065,Math.max(0,t-(lastTime??t)));lastTime=t;
      stride+=dt*(4+Math.min(7,speed*1.7));
      const run=Math.min(speed/3.8,1),cycle=stride,breath=sin(t*2.82);
      body.position.y=1.37+.012*breath+run*.052*abs(sin(cycle))-.073*stun;
      body.position.z=-.043*(1-attack)*run+.034*attack;
      body.rotation.set(.076*run-.24*stun+.095*attack,.083*sin(cycle)*run+.044*sin(t*2.1),.04*sin(t*1.8)+attack*.082);
      maw.rotation.z=.024*sin(t*3)+attack*.048;
      maw.rotation.x=.028*breath-.065*attack;
      maw.scale.set(.82+.056*breath+.25*attack-.21*stun,.947+.027*breath+.056*attack,1+.083*attack);
      maw.position.z=.011+.021*attack;
      for(const [k,arm] of arms){
        arm.rotation.x=k*run*.54*sin(cycle)-attack*(G.ent.mode==="scene"?.62:.96)-.11+.057*breath;
        arm.rotation.y=k*(.115*sin(t*3.1)-.22*attack);
        arm.rotation.z=k*((G.ent.mode==="scene"?-.31+.245*attack:.055+.13*attack)+.037*sin(t*2.7+k));
      }
      for(const [k,leg] of legs)leg.rotation.x=-k*run*.79*sin(cycle);
    };
    root.userData.tick(0);return root;
  }
  return {preload,make};
})();
