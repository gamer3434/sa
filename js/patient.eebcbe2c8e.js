'use strict';
// Karalama. Çocuk çizimindeki figür: üst üste binen kalem çizgileri, uzun kollar, oyuk bir yüz.
const Patient=(()=>{
  const T=THREE,{sin,cos,PI,abs,min,max,floor}=Math,tau=2*PI;
  let seed=47,materials;
  const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),off=k=>(rand()-.5)*2*k;
  // Çizgiler saniyede birkaç kez yeniden çizilmiş gibi yer değiştirir.
  function boil(mat,amount){
    mat.onBeforeCompile=s=>{
      s.uniforms.uT=MODELS.uT;
      s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        float bf=floor(mod(uT,60.)*8.);
        transformed+=${amount.toFixed(4)}*vec3(sin(position.y*23.+position.z*31.+bf*12.9),sin(position.x*29.+position.z*17.+bf*7.3),sin(position.y*19.+position.x*27.+bf*4.7));`);
      // Fenerin dibindeki çizgiler bile kalem karası kalsın.
      if(mat.isMeshLambertMaterial)s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(.008));\n#include <tonemapping_fragment>');
    };
    mat.customProgramCacheKey=()=>'karalama'+amount;
    return mat;
  }
  function preload(){
    if(materials)return;
    materials={
      ink:boil(new T.MeshLambertMaterial({color:0x17171a,side:T.DoubleSide}),.0042),
      core:new T.MeshLambertMaterial({color:0x040405}),
      pale:boil(new T.MeshBasicMaterial({color:0xa9a08a,side:T.DoubleSide}),.0016),
      void:new T.MeshBasicMaterial({color:0x000000})
    };
  }
  function make(){
    preload();seed=483;
    const light=E3.q?.low; // Telefonda daha seyrek çizgi
    const m=materials,root=new T.Group(),V=a=>new T.Vector3(...a),batches=new Map();
    const group=(parent,x=0,y=0,z=0)=>{const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o};
    function layer(parent,mat){
      if(!batches.has(parent))batches.set(parent,new Map());
      const l=batches.get(parent);
      if(!l.has(mat))l.set(mat,{p:[],n:[],ix:[]});
      return l.get(mat);
    }
    // Uçlarda incelen tek bir kalem darbesi.
    function stroke(parent,mat,pts,r,n=14,sides=5,closed=false){
      const curve=new T.CatmullRomCurve3(pts.map(V),closed),f=curve.computeFrenetFrames(n,closed),{p,n:nn,ix}=layer(parent,mat),base=p.length/3;
      for(let j=0;j<=n;j++){
        const v=j/n,c=curve.getPoint(v),R=r*(closed?1:.25+.75*sin(PI*min(1,max(0,v*.94+.03))));
        for(let i=0;i<sides;i++){
          const a=i/sides*tau,N=f.normals[j].clone().multiplyScalar(cos(a)).addScaledVector(f.binormals[j],sin(a));
          p.push(c.x+N.x*R,c.y+N.y*R,c.z+N.z*R);nn.push(N.x,N.y,N.z);
          if(j<n){const k=base+j*sides+i,q=base+j*sides+(i+1)%sides;ix.push(k,q,k+sides,q,q+sides,k+sides)}
        }
      }
    }
    function bulb(parent,mat,x,y,z,w,h,d){
      const g=new T.SphereGeometry(1,22,16);g.scale(w,h,d);g.translate(x,y,z);
      const o=new T.Mesh(g,mat);o.castShadow=mat===m.core;parent.add(o);return o;
    }
    // İki nokta arasında gidip gelen karalama demeti.
    function scrawl(parent,a,b,wa,wb,count,r=.006,wild=1){
      if(light){count=Math.ceil(count*.5);r*=1.3}
      for(let i=0;i<count;i++){
        const pts=[],K=4,bow=off(1)*wild,bz=off(1)*wild;
        for(let k=0;k<=K;k++){
          const t=k/K,w=wa+(wb-wa)*t,e=sin(PI*t)*w*.65,over=(k===0?-1:k===K?1:0)*rand()*.05;
          pts.push([0,1,2].map(q=>a[q]+(b[q]-a[q])*(t+over)+off(w)*(q===2?.7:1)+(q===0?bow*e:q===2?bz*e*.7:0)));
        }
        stroke(parent,m.ink,pts,r*(.45+rand()*.95));
      }
    }
    const body=group(root,0,1.04),head=group(body,0,.66,.045),arms=[],legs=[];
    // Gövde: geniş omuz, çökük karın.
    bulb(body,m.core,0,.40,-.01,.115,.20,.075);bulb(body,m.core,0,.13,0,.062,.20,.05);
    scrawl(body,[0,.60,0],[0,.22,0],.15,.075,70,.0062);scrawl(body,[0,.34,0],[0,-.06,0],.085,.07,46,.006);
    scrawl(body,[-.19,.53,0],[.19,.54,0],.05,.05,30,.006);scrawl(body,[0,.56,0],[0,.72,.03],.04,.035,20,.005);
    for(let i=0;i<9;i++){const y=.50-i*.037,w=.135-i*.007;stroke(body,m.ink,[[-w,y+off(.02),-.02],[-w*.6,y-.02,.085],[0,y-.005+off(.015),.1],[w*.6,y-.02,.085],[w,y+off(.02),-.02]],.0052)}
    // Kafa: aynı yerin üstünden defalarca geçilmiş halkalar.
    bulb(head,m.core,0,.165,0,.088,.135,.09);
    for(let i=0;i<(light?50:86);i++){
      const tilt=off(.75),turn=rand()*PI,s=.92+rand()*.24,pts=[];
      for(let k=0;k<8;k++){
        const a=k/8*tau,x=cos(a)*cos(turn),z=cos(a)*sin(turn),y=sin(a);
        pts.push([.098*s*(x*cos(tilt)-y*sin(tilt))+off(.007),.165+.146*s*(y*cos(tilt)+x*sin(tilt))+off(.009),.096*s*z+off(.006)]);
      }
      stroke(head,m.ink,pts,.0022+rand()*.0032,26,5,true);
    }
    // Kâğıttan taşan başıboş çizgiler.
    for(let i=0;i<26;i++){
      const a=rand()*tau,x=.08*cos(a),z=.07*sin(a)-.02,y=.20+rand()*.11,l=.07+rand()*.15;
      stroke(head,m.ink,[[x,y,z],[x*1.5+off(.03),y+l*.55,z*1.4-.02],[x*1.9+off(.06),y+l*(.2+rand()*.8),z*1.6-.04]],.003,10);
    }
    // Gözler birbirinin eşi değil.
    for(const [k,x,y,R] of [[-1,-.039,.198,.0205],[1,.041,.189,.0275]]){
      bulb(head,m.void,x,y,.088,R*1.35,R*1.3,.021);
      for(let q=0;q<3;q++){
        const pts=[];for(let i=0;i<=13;i++){const a=i*.95+q*2.1,r=R*(.24+.74*i/13);pts.push([x+cos(a)*r+off(.0015),y+sin(a)*r*.92+off(.0015),.111-r*.16+q*.0008])}
        stroke(head,m.pale,pts,.00125,44,4);
      }
      for(let i=0;i<5;i++)stroke(head,m.ink,[[x+off(.014),y-R,.108],[x+off(.018),y-R-.03,.107],[x+off(.022),y-R-.055-rand()*.05,.100]],.0021,8);
    }
    // Ağız dinlenirken tek çizgi, saldırırken dikey bir yırtık.
    const maw=group(head,0,.092,.083);
    bulb(maw,m.void,0,0,0,.058,.092,.024);
    for(let i=0;i<5;i++){const pts=[];for(let k=0;k<12;k++){const a=k/12*tau;pts.push([.061*cos(a)+off(.005),.096*sin(a)+off(.005),.014+off(.003)])}stroke(maw,m.ink,pts,.0036,30,5,true)}
    for(const s of [-1,1])for(let i=0;i<13;i++){
      const u=(i-6)/6.6,x=.053*u,e=.088*Math.sqrt(max(.02,1-u*u)),l=(.022+rand()*.034)*(1-.35*abs(u));
      stroke(maw,m.pale,[[x+off(.002),s*e,.019],[x+off(.005),s*(e-l*.5),.026],[x+off(.006),s*(e-l),.023]],.0017,8,4);
    }
    for(const k of [-1,1]){
      const arm=group(body,k*.185,.53,0);arm.rotation.order='ZXY';
      bulb(arm,m.core,0,-.20,0,.021,.21,.021);
      scrawl(arm,[0,.03,0],[k*.012,-.43,0],.034,.024,34,.0052);
      const fore=group(arm,k*.012,-.42,0);
      bulb(fore,m.core,0,-.23,0,.015,.24,.015);
      scrawl(fore,[0,.03,0],[0,-.50,.01],.026,.018,32,.0048);
      for(let j=0;j<5;j++){
        const s=(j-2)*.019,l=.19+.05*sin(j*1.7+k)+(j===0?-.06:0);
        for(let q=0;q<4;q++)stroke(fore,m.ink,[[s*.5+off(.004),-.47,.01],[s*1.5+off(.006),-.47-l*.45,.03+off(.006)],[s*1.7+off(.006),-.47-l*.8,.022],[s*1.5+off(.005),-.47-l,-.008]],.0046,12);
      }
      arms.push([k,arm,fore]);
      const leg=group(root,k*.066,1.03,0);
      bulb(leg,m.core,0,-.24,0,.03,.26,.03);
      scrawl(leg,[0,.05,0],[k*.014,-.52,.012],.044,.030,34,.0056);
      const shin=group(leg,k*.014,-.51,.012);
      bulb(shin,m.core,0,-.24,0,.017,.25,.017);
      scrawl(shin,[0,.03,0],[k*.006,-.49,-.012],.030,.018,30,.005);
      scrawl(shin,[0,-.485,-.03],[k*.02,-.505,.15],.016,.014,14,.0045);
      legs.push([k,leg,shin]);
    }
    for(const [o,l] of batches)for(const [mat,{p,n,ix}] of l){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);
      const mesh=new T.Mesh(g,mat);mesh.castShadow=mat===m.ink;o.add(mesh);
    }
    let stride=0,lastTime,jerk=0,jerkT=0;
    root.userData.tick=(t,speed=0,attack=0,stun=0)=>{
      const dt=min(.065,max(0,t-(lastTime??t)));lastTime=t;
      stride+=dt*(speed>.1?2.4+min(6.2,speed*1.75):0);
      // Kare kare çizilmiş gibi tutuk yürür, saldırırken akıcılaşır.
      const q=floor(t*12)/12,run=min(speed/3.8,1),walk=min(speed/.6,1),c=floor(stride*3.2)/3.2*(1-run)+stride*run,breath=sin(q*1.7);
      if((jerkT-=dt)<0){jerkT=.5+Math.random()*2.6;jerk=(Math.random()-.5)*.95}
      jerk*=Math.exp(-dt*5);
      const scene=G.ent.mode==='scene',calmA=1-attack;
      body.position.y=1.04+.006*breath+walk*.03*abs(sin(c))-.09*stun-.13*attack;
      body.position.z=-.03*attack;
      body.rotation.set(.06+.20*run+.36*attack-.42*stun,.10*sin(c)*walk,.03*breath+.05*sin(c)*walk);
      head.rotation.set(.10-.16*run-.40*attack+.35*stun,jerk*.35*calmA,.17*calmA+jerk*calmA+.05*sin(q*9)*attack);
      const open=max(.05,attack,stun*.75);
      maw.scale.set(1.15-.25*open,open*1.12,.55+.45*open);maw.position.y=.095-.012*open;
      for(const [k,arm,fore] of arms){
        arm.rotation.x=k*walk*(.28+.38*run)*sin(c)-.06-(scene?.75:1.22)*attack-.9*stun;
        arm.rotation.z=k*(.07+.02*breath+.16*attack+.3*stun);
        fore.rotation.x=-.10-.50*run-.34*attack-1.15*stun;
      }
      for(const [k,leg,shin] of legs){
        const a=-k*sin(c)*walk*(.34+.42*run);leg.rotation.x=a-.12*attack;
        shin.rotation.x=.05+walk*(.25+.65*run)*max(0,k*cos(c))+.16*attack;
      }
    };
    root.userData.tick(0);return root;
  }
  return {preload,make};
})();
