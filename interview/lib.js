import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export function mat(c,o={}){return new THREE.MeshPhysicalMaterial({color:c,roughness:.55,...o})}
export function mesh(g,m,p,parent,r){const a=new THREE.Mesh(g,m);if(p)a.position.set(...p);if(r)a.rotation.set(...r);a.castShadow=a.receiveShadow=true;parent&&parent.add(a);return a}
export const rbox=(w,h,d,r=.02,s=5)=>new RoundedBoxGeometry(w,h,d,s,Math.min(r,w/2.01,h/2.01,d/2.01));
export function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.redraw=f=>{f(x,w,h);t.needsUpdate=true};return t}
const fabric=(()=>{const t=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=4)for(let j=0;j<h;j+=4){const v=100+((i/4+j/4)%2)*60+rnd()*50|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i,j,3,3)}});t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t})();
export const cloth=(c,o={})=>mat(c,{roughness:.92,bumpMap:fabric,bumpScale:.8,sheen:.5,sheenColor:new THREE.Color(c).lerp(new THREE.Color('#fff'),.4),sheenRoughness:.6,...o});

// segment between two points
function seg(m,a,b){m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}
function ik(S,T,l1,l2,pole){const d=T.clone().sub(S);let L=d.length();const mx=(l1+l2)*.998;if(L>mx){d.multiplyScalar(mx/L);L=mx}const n=d.clone().normalize();const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a));const p=pole.clone().addScaledVector(n,-pole.dot(n)).normalize();return[S.clone().addScaledVector(n,a).addScaledVector(p,h),S.clone().add(d)]}

function makeHand(skin,side){const g=new THREE.Group();mesh(rbox(.1,.105,.055,.026),skin,[0,-.045,0],g);g.f=[];
 for(let i=0;i<4;i++){const k=new THREE.Group();k.position.set(-.036+i*.024,-.09,0);g.add(k);const L=[.034,.042,.04,.03][i];mesh(new THREE.CapsuleGeometry(.0135,L,5,10),skin,[0,-L/2,0],k);const k2=new THREE.Group();k2.position.y=-L;k.add(k2);mesh(new THREE.CapsuleGeometry(.0125,L*.75,5,10),skin,[0,-L*.42,0],k2);g.f.push([k,k2])}
 const t=new THREE.Group();t.position.set(-side*.045,-.03,.008);t.rotation.z=-side*.75;g.add(t);mesh(new THREE.CapsuleGeometry(.0155,.045,5,10),skin,[0,-.03,0],t);g.th=t;
 g.curl=(c,point)=>g.f.forEach(([a,b],i)=>{const q=(point&&i===(side>0?0:3))?0:c;a.rotation.x=-q*1.35;b.rotation.x=-q*1.5});g.curl(.25);return g}

export function makeChar(o){
 const root=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();root.add(body);
 const skin=mat(o.skin,{roughness:.5,sheen:.35,sheenColor:new THREE.Color('#ff9070'),sheenRoughness:.5,clearcoat:.12,clearcoatRoughness:.6});
 const top=o.top, sl=o.sleeve||top;
 body.position.y=.52;
 // torso
 const tg=rbox(.46,.5,.3,.11,8),pa=tg.attributes.position;for(let i=0;i<pa.count;i++){const y=pa.getY(i);const k=1-.16*clamp((y+.25)/.5)+(o.belly?.12*Math.exp(-((y+.08)**2)/.02):0);pa.setX(i,pa.getX(i)*k);pa.setZ(i,pa.getZ(i)*(k+(o.belly?.08:0)))}tg.computeVertexNormals();
 mesh(tg,top,[0,.25,0],body);
 mesh(new THREE.CylinderGeometry(.075,.085,.12,20),skin,[0,.52,0],body);
 head.position.set(0,.55,0);body.add(head);
 const H=new THREE.Group();head.add(H);
 const hw=.58,hh=.56,hd=.5;
 const hg=rbox(hw,hh,hd,.13,10),hp=hg.attributes.position;for(let i=0;i<hp.count;i++){const y=hp.getY(i);const k=1+(o.jaw||.05)*(-y/.28);hp.setX(i,hp.getX(i)*k)}hg.computeVertexNormals();
 mesh(hg,skin,[0,.28,0],H);
 for(const s of[-1,1]){const e=mesh(new THREE.SphereGeometry(.075,20,16),skin,[s*.295,.26,-.01],H);e.scale.set(.45,1,.75);mesh(new THREE.TorusGeometry(.036,.011,8,16),skin,[s*.327,.265,.004],H,[0,Math.PI/2,0])}
 // face
 const F=new THREE.Group();F.position.z=hd/2;H.add(F);
 mesh(new THREE.CapsuleGeometry(.036,.075,8,16),skin,[0,.235,.03],F,[-.28,0,0]);const nb=mesh(new THREE.SphereGeometry(.05,20,16),mat(new THREE.Color(o.skin).lerp(new THREE.Color('#d0402c'),.22),{roughness:.45}),[0,.19,.05],F);nb.scale.set(1.1,.85,.95);
 const lidM=mat(new THREE.Color(o.skin).multiplyScalar(.82),{roughness:.6,side:THREE.DoubleSide}),bagM=mat(new THREE.Color(o.skin).lerp(new THREE.Color('#6a2b52'),.38),{roughness:.7});
 const eyes=[];
 for(const s of[-1,1]){const g=new THREE.Group();g.position.set(s*.125,.315,-.012);g.scale.set(1.08,1,.62);F.add(g);const r=.088;
  const bg=mesh(new THREE.SphereGeometry(r*1.1,24,16),bagM,[0,-.014,-.04],g);
  const ball=new THREE.Group();g.add(ball);mesh(new THREE.SphereGeometry(r,28,20),mat('#fbf7ee',{roughness:.18,clearcoat:.8}),null,ball).castShadow=false;
  const look=new THREE.Group();ball.add(look);
  const cap=(ang,rr,m)=>{const q=mesh(new THREE.SphereGeometry(rr,24,10,0,7,0,ang),m,null,look,[Math.PI/2,0,0]);q.castShadow=false;return q};
  cap(.5,r*1.012,mat(o.iris,{roughness:.2,clearcoat:1,emissive:o.irisGlow||'#000',emissiveIntensity:.5}));const pu=cap(.29,r*1.022,mat('#0a0708',{roughness:.08,clearcoat:1}));
  const gl=mesh(new THREE.SphereGeometry(.0085,8,8),new THREE.MeshBasicMaterial({color:'#fff'}),[.022,.03,r*.985],g);gl.castShadow=false;
  const half=new THREE.SphereGeometry(r*1.075,28,14,0,7,0,Math.PI/2);
  const up=mesh(half,lidM,null,g),lo=mesh(half,lidM,null,g);
  const brow=new THREE.Group();brow.position.set(s*.125,.44,.03);F.add(brow);const bm=mesh(new THREE.CapsuleGeometry(.021,.12,6,12),o.browM,[0,0,0],brow,[0,0,Math.PI/2]);bm.scale.set(1,1,1.1);
  // wrinkles
  for(let k=0;k<2;k++)mesh(new THREE.TorusGeometry(.07+k*.02,.0035,6,16,1.3),bagM,[s*.125,.3-k*.008,-.0+.002],F,[0,0,-Math.PI/2-.65]).castShadow=false;
  eyes.push({g,look,up,lo,brow,s,gl})}
 // mouth canvas
 const mt=canvasTex(320,240,()=>{});const mm=mesh(new THREE.PlaneGeometry(.3,.225),new THREE.MeshStandardMaterial({map:mt,transparent:true,depthWrite:false,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}),[0,.082,.0025],F);mm.castShadow=false;mm.renderOrder=3;
 // face decal
 if(o.decal){const d=mesh(new THREE.PlaneGeometry(.56,.54),new THREE.MeshStandardMaterial({map:canvasTex(560,540,o.decal),transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-1}),[0,.28,.0012],F);d.castShadow=false}
 const slap=mesh(new THREE.PlaneGeometry(.5,.2),new THREE.MeshBasicMaterial({map:canvasTex(250,100,(x)=>{for(const u of[50,200]){const g=x.createRadialGradient(u,50,0,u,50,49);for(let i=0;i<=10;i++)g.addColorStop(i/10,`rgba(235,50,40,${.62*(Math.cos(i/10*Math.PI)*.5+.5)**1.3})`);x.fillStyle=g;x.fillRect(u-50,0,100,100)}}),transparent:true,opacity:.35,depthWrite:false}),[0,.17,.002],F);slap.castShadow=false;slap.renderOrder=2;
 // limbs
 const arms=[],legs=[];const l1=.2,l2=.19;
 for(const s of[-1,1]){const u=mesh(new THREE.CapsuleGeometry(.064,l1,8,16),sl,null,body),f=mesh(new THREE.CapsuleGeometry(.055,l2,8,16),sl,null,body),c=mesh(new THREE.TorusGeometry(.047,.018,10,20),o.cuff||sl,null,body),h=makeHand(skin,s);body.add(h);arms.push({u,f,c,h,s})}
 for(const s of[-1,1]){const u=mesh(new THREE.CapsuleGeometry(.082,.2,8,16),o.pants,null,root),f=mesh(new THREE.CapsuleGeometry(.072,.17,8,16),o.pants,null,root),sh=new THREE.Group();root.add(sh);mesh(rbox(.15,.1,.27,.05,6),o.shoe,[0,.055,.04],sh);mesh(rbox(.16,.035,.285,.017),mat('#e9e4da'),[0,.018,.04],sh);legs.push({u,f,sh,s})}
 const C={root,body,head,H,F,eyes,arms,legs,skin,slap};
 const def={bodyY:.52,lean:0,twist:0,sway:0,hx:0,hy:0,hz:0,lx:0,ly:0,lid:-.35,lidLo:-.75,brow:0,browY:0,browAsym:0,open:0,wide:1,smile:0,teeth:0,armL:[.32,.06,.06],armR:[-.32,.06,.06],curlL:.25,curlR:.25,pointR:0,pointL:0,rotL:[0,0,0],rotR:[0,0,0],poleL:[.6,-.5,-.6],poleR:[-.6,-.5,-.6],footL:[.13,0,0],footR:[-.13,0,0],sit:0,blush:.3,squash:0};
 let mkey='';
 C.set=p=>{p={...def,...p};body.position.y=p.bodyY;body.rotation.set(p.lean,p.twist,p.sway);head.rotation.set(p.hx,p.hy,p.hz);H.scale.set(1+p.squash*.12,1-p.squash*.15,1+p.squash*.1);slap.material.opacity=p.blush;
  for(const e of eyes){e.look.rotation.set(-p.ly,p.lx,0);e.gl.position.x=.022+p.lx*.05;const L=typeof p.lid==='object'?p.lid[e.s<0?0:1]:p.lid;e.up.rotation.x=L;e.lo.rotation.x=Math.PI-p.lidLo;e.gl.visible=L<-.15;e.brow.position.y=.445+p.browY+(e.s*p.browAsym);e.brow.rotation.z=e.s*p.brow;e.brow.visible=true}
  // mouth
  const k=[p.open,p.wide,p.smile,p.teeth].map(v=>v.toFixed(2)).join();if(k!==mkey){mkey=k;mt.redraw((x,w,h)=>{x.clearRect(0,0,w,h);const cx=w/2,cy=h*.42,W=62*p.wide,O=p.open*78,S=p.smile*30;x.lineCap='round';
   if(p.open<.06){x.strokeStyle='#4a1418';x.lineWidth=9;x.beginPath();x.moveTo(cx-W,cy-S*.6);x.quadraticCurveTo(cx,cy+S,cx+W,cy-S*.6);x.stroke();x.strokeStyle='rgba(255,220,200,.25)';x.lineWidth=5;x.beginPath();x.moveTo(cx-W*.5,cy+20+S*.5);x.quadraticCurveTo(cx,cy+24+S*.5,cx+W*.5,cy+20+S*.5);x.stroke();return}
   const P=()=>{x.beginPath();x.moveTo(cx-W,cy-S*.6);x.bezierCurveTo(cx-W*.6,cy-O*.42+S*.2,cx+W*.6,cy-O*.42+S*.2,cx+W,cy-S*.6);x.bezierCurveTo(cx+W*.95,cy+O*1.15+S*.6,cx-W*.95,cy+O*1.15+S*.6,cx-W,cy-S*.6);x.closePath()};
   P();x.fillStyle='#3a0a10';x.fill();x.save();P();x.clip();x.fillStyle='#d4555a';x.beginPath();x.ellipse(cx,cy+O*.95+S*.4,W*.62,O*.42,0,0,7);x.fill();x.fillStyle='#fbf4e6';const th=10+O*.16+p.teeth*14;x.beginPath();x.roundRect(cx-W*.82,cy-O*.42-8+S*.1,W*1.64,th+10,7);x.fill();if(p.teeth>.4){x.beginPath();x.roundRect(cx-W*.7,cy+O*.62+S*.4,W*1.4,30,7);x.fill();x.strokeStyle='rgba(90,50,40,.35)';x.lineWidth=2;for(let i=-3;i<4;i++){x.beginPath();x.moveTo(cx+i*W*.24,cy-60);x.lineTo(cx+i*W*.24,cy+90);x.stroke()}}x.restore();P();x.strokeStyle='#7c2b2c';x.lineWidth=7;x.stroke()})}
  for(const a of arms){const L=a.s>0,S=V(a.s*.205,.4,0),T=V(...(L?p.armL:p.armR)),[E,W]=ik(S,T,l1,l2,V(...(L?p.poleL:p.poleR)));seg(a.u,S,E);seg(a.f,E,W);const d=W.clone().sub(E).normalize();a.c.position.copy(W).addScaledVector(d,.045);a.c.quaternion.setFromUnitVectors(V(0,0,1),d);a.h.position.copy(W).addScaledVector(d,.055);a.h.quaternion.setFromUnitVectors(V(0,-1,0),d);const r=L?p.rotL:p.rotR;a.h.rotateY(r[1]);a.h.rotateX(r[0]);a.h.rotateZ(r[2]);a.h.curl(L?p.curlL:p.curlR,L?p.pointL:p.pointR)}
  for(const a of legs){const L=a.s>0,ft=V(...(L?p.footL:p.footR)),S=V(a.s*.115,p.bodyY+.02,0),T=ft.clone().add(V(0,.11,0)),[E,W]=ik(S,T,.22,.21,V(a.s*.1,0,1));seg(a.u,S,E);seg(a.f,E,W);a.sh.position.copy(ft);a.sh.rotation.y=a.s*.18}};
 C.set({});return C}


const stripe=(kind)=>{const t=canvasTex(256,256,(x,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i+=2){let v;if(kind==='puff')v=Math.pow(Math.abs(Math.sin(j/h*Math.PI*4)),.45);else v=Math.pow(Math.abs(Math.sin((i+j)/w*Math.PI*4))*Math.abs(Math.sin((i-j)/w*Math.PI*4)),.35);v=v*225+25|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i,j,2,1)}});t.colorSpace=THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const puffT=stripe('puff'),quiltT=stripe('quilt');quiltT.repeat.set(2,2);
const jacket=(c,b,s=5)=>mat(c,{roughness:.62,bumpMap:b,bumpScale:s,sheen:.6,sheenColor:new THREE.Color(c).lerp(new THREE.Color('#fff'),.35),sheenRoughness:.5,clearcoat:.12,clearcoatRoughness:.5});
const zip=(C,m)=>{mesh(rbox(.012,.46,.012,.004),m,[0,.26,.152],C.body,[-.05,0,0])};
const hairM=mat('#241a1a',{roughness:.88,sheen:.5,sheenColor:new THREE.Color('#7a6258')});

// interviewer: black cap, grey puffer with hood, backpack straps, jeans
export function makeA(){
 const J=jacket('#5c636b',puffT),dk=mat('#1b1e25',{roughness:.75});
 const c=makeChar({skin:'#e2a884',iris:'#4a2c1a',top:J,cuff:cloth('#23262d'),pants:cloth('#4a76b5'),shoe:mat('#f1efe9',{roughness:.5}),browM:hairM,jaw:.04});
 for(let i=0;i<4;i++)mesh(rbox(.5-Math.abs(i-1)*.022-(i==3?.03:0),.135,.335-(i==3?.03:0),.062,6),J,[0,.065+i*.118,0],c.body);
 const hood=mesh(new THREE.TorusGeometry(.175,.07,14,30),J,[0,.475,-.06],c.body,[Math.PI/2+.25,0,0]);hood.scale.set(1.15,1,1);
 zip(c,mat('#c9ced6',{metalness:.6,roughness:.3}));for(const s of[-1,1]){mesh(rbox(.062,.44,.02,.01),cloth('#9aa1ab'),[s*.155,.3,.168],c.body,[-.06,0,s*.04]);mesh(rbox(.03,.44,.024,.01),dk,[s*.155,.3,.17],c.body,[-.06,0,s*.04]);mesh(new THREE.CapsuleGeometry(.007,.12,4,8),mat('#e9e6df'),[s*.045,.4,.19],c.body)}
 mesh(rbox(.4,.46,.17,.07,6),cloth('#30353f'),[0,.27,-.24],c.body);
 // cap
 const cap=mat('#1d2029',{roughness:.8,sheen:.7,sheenColor:new THREE.Color('#7d88a8')});
 const dome=rbox(.615,.3,.55,.145,8);mesh(dome,cap,[0,.575,-.01],c.H);const v=mesh(rbox(.5,.024,.25,.012,5),cap,[0,.492,.345],c.H,[.1,0,0]);const vp=v.geometry.attributes.position;for(let i=0;i<vp.count;i++){const X=vp.getX(i),Z=vp.getZ(i);vp.setY(i,vp.getY(i)-X*X*.55);vp.setX(i,X*(1-.28*clamp((Z+.02)/.14)))}v.geometry.computeVertexNormals();
 mesh(new THREE.SphereGeometry(.02,12,8),cap,[0,.73,-.01],c.H);for(const a of[-.55,0,.55])mesh(new THREE.TorusGeometry(.288,.0035,5,30,Math.PI),mat('#3b4050'),[0,.44,-.01],c.H,[0,a,0]);
 for(const s of[-1,1])mesh(rbox(.03,.17,.17,.014),hairM,[s*.292,.4,-.02],c.H);mesh(rbox(.59,.26,.12,.05),hairM,[0,.34,-.215],c.H);
 return c}

// guest: short dark hair, navy quilted jacket
export function makeB(o={}){
 const J=jacket(o.col||'#2b4070',quiltT,4);
 const c=makeChar({skin:'#eab08c',iris:'#3d2517',top:J,cuff:J,pants:cloth('#7b818c'),shoe:mat('#2a2523',{roughness:.4}),browM:hairM,jaw:.075});
 mesh(new THREE.CylinderGeometry(.125,.15,.11,28),J,[0,.515,0],c.body);mesh(new THREE.TorusGeometry(.122,.012,8,28),J,[0,.57,0],c.body,[Math.PI/2,0,0]);mesh(rbox(.475,.05,.315,.024,6),J,[0,.02,0],c.body);
 zip(c,mat('#d5d9e2',{metalness:.7,roughness:.25}));for(const s of[-1,1])mesh(rbox(.1,.014,.012,.005),mat('#18243f'),[s*.13,.15,.156],c.body,[0,0,s*.5]);
 c.hair=new THREE.Group();c.H.add(c.hair);
 mesh(rbox(.592,.15,.49,.07,8),hairM,[0,.54,-.02],c.hair);mesh(rbox(.606,.3,.27,.1,8),hairM,[0,.39,-.14],c.hair);
 for(const s of[-1,1])mesh(rbox(.025,.15,.1,.012),hairM,[s*.292,.4,.06],c.hair);
 for(let r=0;r<5;r++)for(let i=0;i<7;i++){const q=mesh(new THREE.ConeGeometry(.075,.17,9,3),hairM,[-.235+i*.078+(r%2)*.02,.605-Math.abs(i-3)*.012,.185-r*.092],c.hair,[.95-r*.2+rnd()*.25,0,-(i-3)*.13+.35+rnd()*.25]);q.scale.z=.75}for(let i=0;i<8;i++){const q=mesh(new THREE.ConeGeometry(.05,.12,8),hairM,[-.25+i*.071,.5,.232],c.hair,[Math.PI-.12,0,.3+rnd()*.3]);q.scale.z=.5}
 if(o.hat==='kalpak'){c.hair.visible=false;const w=mat('#fbf7ee',{roughness:.95,sheen:.5}),b=cloth('#1d1a22');const g=new THREE.Group();g.position.set(0,.45,0);c.H.add(g);const cg=new THREE.CylinderGeometry(.09,.335,.46,4,6);mesh(cg,w,[0,.3,0],g,[0,Math.PI/4,0]).scale.set(1.22,1,1.08);mesh(rbox(.66,.085,.57,.03),b,[0,.045,0],g);for(const a of[0,1,2,3])mesh(rbox(.02,.45,.02,.008),b,[Math.cos(a*Math.PI/2+Math.PI/4)*.2,.3,Math.sin(a*Math.PI/2+Math.PI/4)*.185],g,[Math.sin(a*Math.PI/2+Math.PI/4)*-.45,0,Math.cos(a*Math.PI/2+Math.PI/4)*.5]);mesh(new THREE.SphereGeometry(.04,14,10),b,[0,.55,0],g)}
 if(o.hat==='ushanka'){c.hair.visible=false;const f=mat('#7a5236',{roughness:1,sheen:1,sheenColor:new THREE.Color('#e0b48a')}),l=cloth('#3b4a3a');mesh(rbox(.63,.26,.55,.12,8),l,[0,.6,-.01],c.H);mesh(rbox(.6,.15,.1,.045),f,[0,.545,.265],c.H);for(const s of[-1,1])mesh(rbox(.09,.42,.26,.04),f,[s*.335,.36,-.02],c.H,[0,0,s*.09])}
 if(o.hat==='beanie'){c.hair.visible=false;const h=cloth('#d8462f');mesh(rbox(.63,.3,.55,.15,8),h,[0,.58,-.01],c.H);mesh(rbox(.655,.1,.585,.045),cloth('#fff3df'),[0,.475,-.01],c.H);mesh(new THREE.IcosahedronGeometry(.09,3),cloth('#fff3df'),[0,.78,0],c.H)}
 // square head gag
 const sq=c.sq=new THREE.Group();c.H.add(sq);mesh(new THREE.BoxGeometry(.7,.66,.494),c.skin,[0,.3,0],sq);mesh(new THREE.BoxGeometry(.73,.13,.53),hairM,[0,.62,-.005],sq);mesh(new THREE.BoxGeometry(.73,.3,.2),hairM,[0,.45,-.17],sq);sq.visible=false;
 // snow piles
 const sn=mat('#f4f8ff',{roughness:.9,sheen:1});c.snow=[];const pile=(p,s,par)=>{const g=new THREE.Group();g.position.set(...p);par.add(g);for(let i=0;i<9;i++){const a=i*2.4,r=i?.62:0;const q=mesh(new THREE.SphereGeometry(.5,18,12),sn,[Math.cos(a)*r*s[0],-.0,Math.sin(a)*r*s[2]],g);q.scale.set(s[0]*(i?.95:1.5),s[1]*(i?.8:1.35),s[2]*(i?.95:1.5))}g.visible=false;c.snow.push(g)};
 pile([0,.63,0],[.32,.24,.27],c.H);for(const s of[-1,1])pile([s*.19,.47,0],[.12,.1,.14],c.body);
 return c}

export function makeApa(){
 const vel=mat('#7a1f3d',{roughness:.6,sheen:1,sheenColor:new THREE.Color('#ff8fb0'),sheenRoughness:.4}),sc=mat('#fbf6ea',{roughness:.85,sheen:.6}),dress=cloth('#2f7f78');
 const c=makeChar({skin:'#dda07c',iris:'#4a2c1a',top:dress,pants:dress,shoe:mat('#1d1a1c',{clearcoat:1}),browM:mat('#b9b0aa'),jaw:.03,belly:true,
  decal:(x,w,h)=>{x.strokeStyle='rgba(120,60,40,.4)';x.lineWidth=4;x.lineCap='round';for(const s of[-1,1]){for(let i=0;i<3;i++){x.beginPath();x.moveTo(w/2+s*(212),h*.42+i*13);x.lineTo(w/2+s*(240),h*.4+i*20);x.stroke()}x.beginPath();x.moveTo(w/2+s*68,h*.66);x.quadraticCurveTo(w/2+s*105,h*.74,w/2+s*98,h*.84);x.stroke()}for(let i=0;i<2;i++){x.beginPath();x.moveTo(w/2-60,h*.12+i*16);x.quadraticCurveTo(w/2,h*.1+i*16,w/2+60,h*.12+i*16);x.stroke()}}});
 const vg=mesh(rbox(.49,.46,.34,.11,8),vel,[0,.2,0],c.body);
 for(let i=0;i<4;i++)mesh(new THREE.SphereGeometry(.016,12,8),mat('#f0c040',{metalness:.8,roughness:.25}),[0,.08+i*.085,.172],c.body);for(const s of[-1,1])mesh(rbox(.025,.4,.012,.005),mat('#f0c040',{metalness:.5,roughness:.4}),[s*.05,.22,.168],c.body);
 for(let i=0;i<15;i++){const a=(i/14-.5)*2.4;mesh(new THREE.SphereGeometry(.021,12,8),mat(i%2?'#ff6a4a':'#f6e2b8',{clearcoat:1,roughness:.2}),[Math.sin(a)*.125,.46-Math.cos(a)*.05,Math.cos(a)*.15],c.body)}
 // headscarf
 mesh(rbox(.67,.3,.59,.14,8),sc,[0,.555,-.02],c.H);mesh(rbox(.69,.62,.38,.14,8),sc,[0,.33,-.14],c.H);const bd=mesh(rbox(.685,.055,.605,.026),mat('#d8462f',{roughness:.8}),[0,.47,-.018],c.H);
 for(const s of[-1,1])mesh(rbox(.075,.44,.24,.035),sc,[s*.315,.25,.06],c.H,[0,0,s*-.06]);mesh(rbox(.34,.07,.2,.033),sc,[0,-.012,.12],c.H);mesh(new THREE.SphereGeometry(.05,16,12),sc,[0,-.03,.235],c.H);for(const s of[-1,1])mesh(new THREE.ConeGeometry(.045,.13,10),sc,[s*.05,-.09,.24],c.H,[0,0,s*.45]);
 return c}
