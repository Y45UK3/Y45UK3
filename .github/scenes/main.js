import * as T from 'three';
import {TTFLoader} from 'three/examples/jsm/loaders/TTFLoader.js';
import {FontLoader} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
const RED=0xe30118,YEL=0xffc906,BLU=0x5b82ff,PAP=0xf3f6ff,NAV=0x0b1640,TAU=Math.PI*2;
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*x*(x*(x*6-15)+10)};
let W,H,ren,scene,cam,comp,out,ctx,upd=[],labels=[],font;
const lit=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.35,metalness:.45,...o});
const glow=(c,i=1.6,o={})=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),...o});
const M=(g,m,p=[0,0,0])=>{const x=new T.Mesh(g,m);x.position.set(...p);return x};
function base(w,h,fov=32,z=22,y=0){
  W=w;H=h;scene=new T.Scene();scene.background=new T.Color(0x0b1640);scene.fog=new T.Fog(0x0b1640,z,z+34);
  cam=new T.PerspectiveCamera(fov,w/h,.1,200);cam.position.set(0,y,z);cam.lookAt(0,0,0);
  scene.add(new T.HemisphereLight(0xaec2ff,0x10194a,1.1));
  const k=new T.DirectionalLight(0xffffff,2);k.position.set(-6,9,12);scene.add(k);
  const r=new T.PointLight(RED,260,40);r.position.set(12,-3,5);scene.add(r);
  const b=new T.PointLight(BLU,300,50);b.position.set(-12,6,-4);scene.add(b);
  ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setSize(w,h);ren.toneMapping=T.NoToneMapping;
  const rt=new T.WebGLRenderTarget(w,h,{samples:4,type:T.HalfFloatType});
  comp=new EffectComposer(ren,rt);comp.addPass(new RenderPass(scene,cam));
  comp.addPass(new UnrealBloomPass(new T.Vector2(w/2,h/2),.34,.45,.9));comp.addPass(new OutputPass());
  out=document.createElement('canvas');out.width=w;out.height=h;ctx=out.getContext('2d');
}
function floor(y,speed=1){ // grid scrolls by whole cells, so it loops
  const n=60,s=2,v=[];for(let i=-n/2;i<=n/2;i++){v.push(i*s,0,-60,i*s,0,20)}
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(v,3));
  const m=new T.LineBasicMaterial({color:0x2a4399,transparent:true,opacity:.75});
  const a=new T.LineSegments(g,m);a.position.y=y;scene.add(a);
  const u=[];for(let i=0;i<40;i++)u.push(-60,0,-60+i*s,60,0,-60+i*s);
  const c=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(u,3)),m);c.position.y=y;scene.add(c);
  
}
function text(s,size,depth,face=PAP,side=RED){
  const g=new TextGeometry(s,{font,size,depth,curveSegments:8,bevelEnabled:true,bevelThickness:size*.03,bevelSize:size*.018,bevelSegments:2});
  g.computeBoundingBox();g.translate(0,0,-depth/2);
  return new T.Mesh(g,[new T.MeshBasicMaterial({color:new T.Color(face).multiplyScalar(.86)}),lit(side,{emissive:side,emissiveIntensity:.5})]);
}
const up=new T.Vector3(0,1,0),tmp=new T.Vector3();
function rod(m,r){const x=new T.Mesh(new T.CylinderGeometry(r,r,1,8),m);x.span=(a,b)=>{tmp.subVectors(b,a);const l=tmp.length();x.position.copy(a).addScaledVector(tmp,.5);x.scale.set(1,l||.001,1);x.quaternion.setFromUnitVectors(up,tmp.normalize())};return x}
function system(scale=1){ // 31 nodes: tournament bracket <-> network
  const G=new T.Group(),N=[],lv=[];let id=0;
  for(let l=0;l<5;l++){const n=16>>l,row=[];for(let i=0;i<n;i++){
    const A=new T.Vector3(4-l*2,(i-(n-1)/2)*.58*(1<<l),0);
    const k=id,ph=Math.acos(1-2*(k+.5)/31),th=k*2.39996;
    const B=new T.Vector3(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th)).multiplyScalar(4.1);
    const win=i===(5>>l);
    const m=M(new T.SphereGeometry(l===4?.42:.15+.035*l,20,14),l===4?glow(YEL,1.3):win?glow(RED,1.9):lit(0x9db4ff,{emissive:BLU,emissiveIntensity:.8}));
    G.add(m);N.push({A,B,m,p:new T.Vector3(),win,l,i});row.push(id++)}lv.push(row)}
  {const free=N.map(n=>n.B),take=p=>{let b=0,d=1e9;free.forEach((q,i)=>{const e=p.distanceTo(q);if(e<d){d=e;b=i}});return free.splice(b,1)[0]};
   N[30].B=take(new T.Vector3(0,4.1,0));for(let l=3;l>=0;l--)lv[l].forEach((a,i)=>{N[a].B=take(N[lv[l+1][i>>1]].B)})}
  const E=[];const em=lit(0x5f7fe8,{emissive:BLU,emissiveIntensity:.55}),wm=glow(RED,1.7);
  for(let l=0;l<4;l++)lv[l].forEach((a,i)=>{const b=lv[l+1][i>>1],w=N[a].win&&N[b].win,r=rod(w?wm:em,w?.075:.035);G.add(r);E.push({a,b,r,w,l})});
  const xm=lit(0x3d5bc9,{emissive:BLU,emissiveIntensity:.4,transparent:true});const X=[];
  for(let a=0;a<31;a++)for(let b=a+1;b<31;b++)if(N[a].B.distanceTo(N[b].B)<2.25){const r=rod(xm,.022);G.add(r);X.push({a,b,r})}
  const P=E.map(e=>{const m=M(new T.SphereGeometry(e.w?.15:.085,12,8),glow(e.w?YEL:PAP,1.8));G.add(m);return m});
  G.scale.setScalar(scale);
  upd.push(t=>{const s=sm(.3,.48,t)-sm(.82,1,t);
    N.forEach((n,k)=>{const d=Math.sin(s*Math.PI);n.p.lerpVectors(n.A,n.B,s);n.p.z+=d*Math.sin(k*1.7)*1.6;n.m.position.copy(n.p)});
    E.forEach((e,k)=>{e.r.span(N[e.a].p,N[e.b].p);const f=((t*4-e.l*.25+(e.w?0:(k*.37)%1))%1+1)%1;P[k].position.lerpVectors(N[e.a].p,N[e.b].p,f);P[k].scale.setScalar(Math.sin(f*Math.PI))});
    X.forEach(e=>e.r.span(N[e.a].p,N[e.b].p));xm.opacity=s*.9;X.forEach(e=>e.r.visible=s>.02);
    G.rotation.y=-.5+.12*Math.sin(TAU*t)+TAU*sm(.25,1,t);G.rotation.x=.12*Math.sin(TAU*t)});
  return G;
}
function dust(n,sx,sy,sz){const p=[];let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n;i++)p.push((r()-.5)*sx,(r()-.5)*sy,-r()*sz);
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3));scene.add(new T.Points(g,new T.PointsMaterial({color:0x7f9bff,size:.07,transparent:true,opacity:.7})))}
function pedestal(x,y,c){const g=new T.Group();g.position.set(x,y,0);
  g.add(M(new T.CylinderGeometry(2.1,2.35,.35,6),lit(0x1b2c70)));const r=M(new T.TorusGeometry(2.12,.045,8,6),glow(c,1.7),[0,.2,0]);r.rotation.x=Math.PI/2;r.rotation.z=Math.PI/6;g.add(r);
  for(let i=0;i<2;i++){const q=M(new T.TorusGeometry(1.7,.022,6,60),glow(c,1.5,{transparent:true}));q.rotation.x=Math.PI/2;g.add(q);upd.push(t=>{const f=(t*2+i/2)%1;q.position.y=.3+f*3.6;q.material.opacity=Math.sin(f*Math.PI)*.8;q.scale.setScalar(1-.25*f)})}
  scene.add(g);return g}
const spin=(o,y,k=1,ph=0)=>{o.position.y=y;upd.push(t=>{o.rotation.y=TAU*t*k+ph;o.position.y=y+.14*Math.sin(TAU*t*2+ph)});return o};
const sway=(o,y,a=.75,ph=0)=>{upd.push(t=>{o.rotation.y=a*Math.sin(TAU*t+ph);o.position.y=y+.14*Math.sin(TAU*t*2+ph)});return o};
const obj={
 cards(){const g=new T.Group();[[YEL,-.45,.25,.22],[RED,.45,-.25,-.16]].forEach(([c,x,z,r])=>{const m=M(new RoundedBoxGeometry(1.45,2.1,.16,4,.08),lit(c,{emissive:c,emissiveIntensity:.55,metalness:0}),[x,0,z]);m.rotation.z=r;g.add(m)});return g},
 trophy(){const g=new T.Group(),m=lit(YEL,{metalness:.65,roughness:.22,emissive:0xb87900,emissiveIntensity:.35});
  const p=[[0,-1.2],[.85,-1.2],[.85,-.95],[.28,-.8],[.2,-.3],[.55,-.05],[.95,.5],[1.05,1.25],[.92,1.25],[.8,.55],[0,.1]].map(a=>new T.Vector2(...a));const l=new T.Mesh(new T.LatheGeometry(p,40),m);m.side=T.DoubleSide;g.add(l);
  [-1,1].forEach(s=>{const h=M(new T.TorusGeometry(.42,.09,10,28,Math.PI*1.25),m,[s*1.02,.65,0]);h.rotation.z=s>0?-Math.PI*.62:Math.PI*.37;g.add(h)});return g},
 rack(){const g=new T.Group();for(let i=0;i<4;i++){g.add(M(new RoundedBoxGeometry(2.5,.5,1.7,3,.07),lit(0x3656c4,{emissive:BLU,emissiveIntensity:.15}),[0,-.95+i*.64,0]));
  for(let j=0;j<5;j++)[1,-1].forEach(s=>{const c=j===4?YEL:j%2?RED:0x8fb0ff,d=M(new T.BoxGeometry(.2,.13,.05),glow(c,1.6,{transparent:true}),[-.9+j*.4,-.95+i*.64,s*.87]);g.add(d);upd.push(t=>{d.material.opacity=.25+.75*(Math.sin(TAU*(t*(2+(i+j)%3)+i*.31+j*.17))>0?1:0)})})}return g},
 invoice(){const g=new T.Group();for(let k=0;k<3;k++){const z=-k*.42,s=M(new RoundedBoxGeometry(1.9,2.5,.1,3,.05),k?lit(0x4a66c9,{metalness:.05,emissive:BLU,emissiveIntensity:.2}):new T.MeshLambertMaterial({color:0xc6cfee}),[k*.2,k*.14,z]);g.add(s)}
  [[-.35,.85,.9,RED],[0,.4,1.4,0x4a66c9],[0,.1,1.4,0x4a66c9],[0,-.2,1.4,0x4a66c9],[.4,-.8,.6,RED]].forEach(([x,y,w,c],i)=>{const b=M(new T.BoxGeometry(w,.13,.06),lit(c,{emissive:c,emissiveIntensity:.5,metalness:0}),[x,y,.08]);g.add(b);upd.push(t=>{const f=sm(.04+i*.06,.14+i*.06,t)-sm(.86,.96,t);b.scale.x=Math.max(.02,f);b.position.x=x-w/2*(1-f)})});return g},
 assistant(){const g=new T.Group();const c=M(new T.IcosahedronGeometry(.72,1),lit(RED,{emissive:RED,emissiveIntensity:.9,flatShading:true}));g.add(c);const w=M(new T.IcosahedronGeometry(1.02,1),glow(0x8fb0ff,1,{wireframe:true,transparent:true,opacity:.55}));g.add(w);
  [[1.35,.05,0],[1.35,.05,1.05],[1.35,.05,2.1]].forEach(([r,q,a],i)=>{const h=new T.Group(),o=M(new T.TorusGeometry(r,.035,8,70),glow(i?BLU:YEL,1.5)),s=M(new T.SphereGeometry(.11,12,8),glow(PAP,1.8));h.add(o,s);h.rotation.set(a,a*.6,0);g.add(h);upd.push(t=>{const f=TAU*(t*2+i/3);s.position.set(Math.cos(f)*r,Math.sin(f)*r,0)})});
  upd.push(t=>{c.scale.setScalar(1+.09*Math.sin(TAU*t*3));w.rotation.set(TAU*t,-TAU*t,0)});return g},
 bars(){const g=new T.Group();[.8,1.35,1.05,1.8,2.45].forEach((h,i)=>{const m=M(new RoundedBoxGeometry(.4,1,.62,3,.05),lit(i===4?RED:0x4f74f0,{emissive:i===4?RED:BLU,emissiveIntensity:.45}));g.add(m);upd.push(t=>{const k=h*(1+.2*Math.sin(TAU*(t*2+i*.21)));m.scale.y=k;m.position.set(-1.1+i*.55,-1.25+k/2,0)})});
  const c=M(new T.CylinderGeometry(.42,.42,.12,32),lit(YEL,{emissive:YEL,emissiveIntensity:.4,metalness:.5}));c.rotation.x=Math.PI/2;const h=new T.Group();h.add(c);h.position.set(-.75,1.15,.1);g.add(h);upd.push(t=>{h.rotation.y=TAU*t*2});return g}};
function trio(items,track){base(1200,430,27.6,19.4,3);cam.lookAt(0,-.55,0);floor(-2.6);dust(160,50,24,30);
  const xs=[-8.7,0,8.7];items.forEach((it,i)=>{const p=pedestal(xs[i],-2.2,it.c),o=obj[it.o]();o.scale.setScalar(1.28);p.add(o);(it.full?spin:sway)(o,2.3,it.full?1:.7,i*1.1);labels.push({x:200+i*400,...it})});
  if(track){const r=M(new T.BoxGeometry(17.4,.06,.1),glow(RED,1.1),[0,-2.2,-1.2]);scene.add(r);for(let i=0;i<4;i++){const s=M(new T.SphereGeometry(.16,12,8),glow(YEL,1.9));scene.add(s);upd.push(t=>{const f=(t*1+i/4)%1;s.position.set(-8.7+17.4*f,-2.2,-1.2);s.scale.setScalar(Math.min(1,Math.sin(f*Math.PI)*4))})}}}
const defs={
 hero(){base(1200,460);floor(-5.2);dust(260,60,30,30);const g=new T.Group();
  const a=text('Thumula',2.35,.75),b=text('\u201cY45UK3\u201d',2.35,.75,PAP),c=text('Kulajitha',2.35,.75);a.position.y=2.15;b.position.y=-1.1;c.position.y=-4.35;g.add(a,b,c);g.position.set(-14.1,0,0);
  const piv=new T.Group();piv.position.x=-7;g.position.x=-7.1;piv.add(g);scene.add(piv);upd.push(t=>{piv.rotation.y=.2+.26*Math.sin(TAU*t);piv.rotation.x=.07*Math.cos(TAU*t);piv.position.y=.25+.12*Math.sin(TAU*t*2)});
  const s=system(1.08);s.position.set(8.8,.1,-1);scene.add(s)},
 path(){trio([{o:'cards',c:YEL,a:'Game referee',b:'from 2022'},{o:'trophy',c:RED,full:1,a:'Esports operations',b:'InGame Esports, Gamer.LK'},{o:'rack',c:BLU,a:'Network engineering',b:'Diploma at NIBM'}],1)},
 projects(){trio([{o:'invoice',c:RED,a:'Invoice Platform',b:'Invoicing for InGame Esports'},{o:'assistant',c:YEL,full:1,a:'YASUKE',b:'My Windows assistant'},{o:'bars',c:BLU,a:'FlowTrack',b:'Spending, bills, budgets'}])},
 button(label,c,icon){base(480,150,24,9);const g=new T.Group(),s=M(new RoundedBoxGeometry(14.6,3.9,.9,5,.4),lit(0x1b2f80,{roughness:.3,metalness:.5}));g.add(s);
  const e=M(new RoundedBoxGeometry(14.75,4.05,.5,5,.4),glow(c,1.1),[0,0,-.3]);g.add(e);const x=text(label,1.45,.4,PAP,c);x.geometry.computeBoundingBox();const bb=x.geometry.boundingBox;x.position.set(-(bb.max.x+bb.min.x)/2,-(1.45*.73)/2,.75);g.add(x);
  const l=new T.PointLight(0xffffff,90,12);scene.add(l);scene.add(g);upd.push(t=>{g.rotation.y=.2*Math.sin(TAU*t);g.rotation.x=.13*Math.cos(TAU*t);l.position.set(-17+34*((t*2)%1),1,3.4)});g.scale.setScalar(.72)}};
window.setup=async(name,args=[])=>{font=new FontLoader().parse(new TTFLoader().parse(await (await fetch('any.ttf')).arrayBuffer()));
  const f=new FontFace('Any','url(any.ttf)'),n=new FontFace('Inter','url(inter.woff2)',{weight:'100 900'});for(const q of [f,n]){await q.load();document.fonts.add(q)}
  upd=[];labels=[];defs[name](...args);document.body.style.margin=0;document.body.append(out)};
window.frame=(t,q)=>{upd.forEach(u=>u(t));comp.render();ctx.drawImage(ren.domElement,0,0);
  for(const l of labels){ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='25px Any';ctx.fillText(l.a,l.x,H-66);ctx.fillStyle='#b9c8ff';ctx.font='500 24px Inter';ctx.fillText(l.b,l.x,H-30)}
  return q?out.toDataURL('image/jpeg',q):null};
