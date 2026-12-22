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
 const mt=canvasTex(320,240,()=>{});const mm=mesh(new THREE.PlaneGeometry(.3,.225),new THREE.MeshStandardMaterial({map:mt,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}),[0,.082,.0025],F);mm.castShadow=false;
 // face decal
 if(o.decal){const d=mesh(new THREE.PlaneGeometry(.56,.54),new THREE.MeshStandardMaterial({map:canvasTex(560,540,o.decal),transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-1}),[0,.28,.0012],F);d.castShadow=false}
 const slap=mesh(new THREE.PlaneGeometry(.5,.2),new THREE.MeshBasicMaterial({map:canvasTex(250,100,(x)=>{for(const u of[50,200]){const g=x.createRadialGradient(u,50,2,u,50,45);g.addColorStop(0,'rgba(235,50,40,.65)');g.addColorStop(1,'rgba(235,50,40,0)');x.fillStyle=g;x.fillRect(0,0,250,100)}}),transparent:true,opacity:.35,depthWrite:false}),[0,.17,.002],F);slap.castShadow=false;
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

const tuft=(m,p,r,s,parent)=>{const g=new THREE.ConeGeometry(.085,.2,7,3);const a=g.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i)+.1;a.setX(i,a.getX(i)+y*y*1.6)}g.computeVertexNormals();const q=mesh(g,m,p,parent,r);q.scale.setScalar(s);return q};

export function makeLyoha(){
 const hairM=mat('#c2561f',{roughness:.6,sheen:.6,sheenColor:new THREE.Color('#ffb060')});
 const kn=cloth('#e0a526'),c=makeChar({skin:'#eeb08e',iris:'#3f7d5a',top:kn,cuff:cloth('#b97f12'),pants:cloth('#35507e'),shoe:mat('#d8462f',{roughness:.5}),browM:hairM,jaw:.07,
  decal:(x,w,h)=>{for(let i=0;i<1500;i++){const u=rnd()*w,v=h*.6+rnd()*h*.4,d=Math.abs(u-w/2)/w;if(v<h*(.86-d*.5)&&Math.hypot((u-w/2)/1.5,v-h*.83)<62)continue;if(v<h*.68&&d<.25)continue;x.fillStyle=`rgba(150,70,35,${.25+rnd()*.35})`;x.fillRect(u,v,2.2,3.4)}for(let i=0;i<34;i++){const s=rnd()<.5?-1:1;x.fillStyle='rgba(190,90,50,.55)';x.beginPath();x.arc(w/2+s*(70+rnd()*110),h*(.55+rnd()*.1),2+rnd()*2,0,7);x.fill()}}});
 // beanie + curls
 const hat=cloth('#1f7f86'),hat2=cloth('#17646b');
 const hg=new THREE.Group();hg.position.set(0,.45,-.01);hg.rotation.x=-.12;c.H.add(hg);
 const dome=rbox(.62,.3,.55,.15,8);mesh(dome,hat,[0,.12,0],hg);const rim=rbox(.655,.1,.585,.05,6);mesh(rim,hat2,[0,.015,0],hg);
 for(let i=0;i<30;i++){const a=i/30*Math.PI*2;const x=Math.sign(Math.cos(a))*Math.min(.327,Math.abs(Math.cos(a))*.42),z=Math.sign(Math.sin(a))*Math.min(.292,Math.abs(Math.sin(a))*.4);mesh(new THREE.CapsuleGeometry(.009,.07,4,6),hat,[x,.015,z],hg)}
 mesh(new THREE.IcosahedronGeometry(.075,3),cloth('#f0e4c8'),[.03,.32,0],hg);
 for(const s of[-1,1])for(let i=0;i<7;i++){const b=mesh(new THREE.TorusKnotGeometry(.036,.02,40,8,1,2),hairM,[s*(.285+rnd()*.02),.4-i*.028+rnd()*.02,.14-i*.045],c.H,[rnd()*3,rnd()*3,0])}
 for(let i=0;i<9;i++)mesh(new THREE.TorusKnotGeometry(.045,.026,40,8,1,2),hairM,[-.26+i*.065,.2+rnd()*.12,-.25],c.H,[rnd()*3,rnd()*3,0]);
 for(let i=0;i<4;i++)tuft(hairM,[-.17+i*.075,.42,.25],[2.5+rnd()*.3,0,.5-i*.3],.62+rnd()*.15,c.H);
 // round glasses
 const gm=mat('#22262e',{roughness:.25,clearcoat:1});for(const s of[-1,1]){mesh(new THREE.TorusGeometry(.112,.0105,10,36),gm,[s*.127,.31,.058],c.F);mesh(rbox(.012,.012,.3,.005),gm,[s*.247,.33,-.09],c.F)}mesh(new THREE.TorusGeometry(.022,.008,8,16,Math.PI),gm,[0,.315,.062],c.F);
 // collar, chunky knit stripes, stain, lanyard
 mesh(new THREE.TorusGeometry(.1,.036,12,28),kn,[0,.5,0],c.body,[Math.PI/2,0,0]);
 mesh(rbox(.475,.06,.315,.03,6),cloth('#b97f12'),[0,.035,0],c.body);
 const st=canvasTex(256,256,(x,w,h)=>{x.font='900 92px Rubik';x.textAlign='center';x.fillStyle='#5a2f12';x.save();x.translate(w/2,h/2);x.fillText('Ctrl',0,0);x.fillText('+ Z',0,86);x.restore()});
 const sp=mesh(new THREE.PlaneGeometry(.23,.23),new THREE.MeshStandardMaterial({map:st,transparent:true,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2}),[0,.27,.153],c.body,[-.07,0,0]);sp.castShadow=false;
 return c}

export function makeDevil(){
 const hairM=mat('#1d1518',{roughness:.28,clearcoat:.7}),horn=mat('#f0d9a8',{roughness:.35,clearcoat:.5});
 const shirt=cloth('#e9edf5'),vest=cloth('#33303f');
 const c=makeChar({skin:'#d23a2c',iris:'#ffb52e',irisGlow:'#ff8a00',top:shirt,pants:cloth('#2a2834'),shoe:mat('#161318',{roughness:.2,clearcoat:1}),browM:hairM,jaw:-.03,belly:true});
 // vest shell
 const vg=rbox(.475,.43,.325,.11,8),p=vg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)-.04;const k=1-.16*clamp((y+.25)/.5)+.13*Math.exp(-((y+.06)**2)/.02);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*(k+.08))}vg.computeVertexNormals();mesh(vg,vest,[0,.2,0],c.body);
 for(let i=0;i<4;i++)mesh(new THREE.CylinderGeometry(.011,.011,.01,14),mat('#e0b040',{metalness:.8,roughness:.3}),[.055,.09+i*.075,.196-Math.abs(i-1.2)*.006],c.body,[Math.PI/2,0,0]);
 // collar + tie
 for(const s of[-1,1])mesh(rbox(.1,.05,.02,.008),shirt,[s*.052,.485,.1],c.body,[-.3,s*.35,s*-.5]);
 mesh(new THREE.TorusGeometry(.088,.022,10,24),shirt,[0,.49,0],c.body,[Math.PI/2,0,0]);
 const tie=mat('#f08a1d',{roughness:.5,sheen:1});mesh(rbox(.05,.045,.03,.012),tie,[0,.465,.13],c.body);
 const ts=new THREE.Shape();ts.moveTo(-.018,0);ts.lineTo(.018,0);ts.lineTo(.045,-.21);ts.lineTo(0,-.26);ts.lineTo(-.045,-.21);const tm=mesh(new THREE.ExtrudeGeometry(ts,{depth:.012,bevelSize:.004,bevelThickness:.004}),tie,[0,.45,.142],c.body,[-.2,0,0]);
 // badge
 const bt=canvasTex(300,200,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#d23a2c';x.fillRect(0,0,w,58);x.fillStyle='#fff';x.font='900 40px Rubik';x.textAlign='center';x.fillText('HELL',w/2,44);x.fillStyle='#222';x.font='900 58px Rubik';x.fillText('Greg',w/2,120);x.font='700 32px Rubik';x.fillStyle='#777';x.fillText('manager',w/2,168)});
 mesh(rbox(.125,.085,.008,.004),[mat('#fff')].concat()[0],[-.125,.33,.16],c.body,[-.12,-.12,0]);const bp=mesh(new THREE.PlaneGeometry(.118,.078),new THREE.MeshStandardMaterial({map:bt,roughness:.4}),[-.1256,.3305,.1655],c.body,[-.12,-.12,0]);bp.castShadow=false;
 // horns
 for(const s of[-1,1]){const cv=new THREE.CatmullRomCurve3([V(0,0,0),V(s*.06,.06,0),V(s*.075,.14,.01),V(s*.045,.2,.03)]);const g=new THREE.TubeGeometry(cv,24,.046,14);const a=g.attributes.position;const N=24;for(let i=0;i<=N;i++){const ct=cv.getPointAt(i/N),k=Math.pow(1-i/N,.7)*(1+.08*Math.sin(i*2.4))+.03;for(let j=0;j<=14;j++){const id=i*15+j;const q=V(a.getX(id),a.getY(id),a.getZ(id)).sub(ct).multiplyScalar(k).add(ct);a.setXYZ(id,q.x,q.y,q.z)}}g.computeVertexNormals();mesh(g,horn,[s*.2,.52,.08],c.H)}
 // slick hair
 mesh(rbox(.6,.16,.5,.075,8),hairM,[0,.52,-.02],c.H);mesh(rbox(.606,.34,.25,.1,8),hairM,[0,.39,-.16],c.H);
 for(let i=0;i<13;i++){const u=-.255+i*.0425,cv=new THREE.CatmullRomCurve3([V(u*.96,.5,.225),V(u,.585-.25*u*u,.19),V(u*1.0,.612-.4*u*u,.02),V(u*.98,.575-.4*u*u,-.2),V(u*.9,.42,-.29)]);mesh(new THREE.TubeGeometry(cv,24,.027,10),hairM,null,c.H);mesh(new THREE.SphereGeometry(.027,12,10),hairM,[u*.96,.5,.225],c.H)}
 const wp=mesh(new THREE.ConeGeometry(.075,.11,20),hairM,[0,.462,.238],c.H,[Math.PI+.05,0,0]);wp.scale.z=.32;
 for(const s of[-1,1])mesh(rbox(.03,.19,.09,.014),hairM,[s*.292,.37,.08],c.H);
 // goatee + mustache
 for(const s of[-1,1])mesh(new THREE.CapsuleGeometry(.013,.075,6,10),hairM,[s*.05,.142,.014],c.F,[0,0,s*(Math.PI/2-.35)]);
 const gt=mesh(new THREE.CapsuleGeometry(.032,.05,8,14),hairM,[0,.012,-.002],c.F);gt.scale.set(1.15,1,.95);const g2=mesh(new THREE.ConeGeometry(.033,.09,14),hairM,[0,-.045,-.002],c.F,[Math.PI,0,0]);g2.scale.set(1.1,1,.8);
 // tail
 const tc=new THREE.CatmullRomCurve3([V(0,.05,-.15),V(.15,-.1,-.35),V(.38,.05,-.36),V(.42,.32,-.3)]);mesh(new THREE.TubeGeometry(tc,30,.02,10),c.skin,null,c.body);const tp=mesh(new THREE.ConeGeometry(.06,.11,4),c.skin,[.42,.36,-.3],c.body);tp.scale.z=.4;
 return c}
