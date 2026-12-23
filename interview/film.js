import {Matrix4} from 'three';
import {clamp,lerp,ease,V} from './lib.js';
export const FPS=30;const END=55.2;
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const u=ease((t-k[i-1][0])/(k[i][0]-k[i-1][0])),a=k[i-1][1],b=k[i][1];return Array.isArray(a)?a.map((v,j)=>lerp(v,b[j],u)):lerp(a,b,u)}return k.at(-1)[1]};
const back=u=>{u=clamp(u);const c=1.9;return 1+(c+1)*(u-1)**3+c*(u-1)**2};
const N=(t,s)=>Math.sin(t*1.7+s*3.1)*.5+Math.sin(t*2.9+s*7.7)*.3+Math.sin(t*.8+s)*.4;
// captions: from, to, who, text (*…* = highlight)
const CAP=[[0,2.55,'A','Жаңы жыл тосуу|*адатпы же адат эмеспи?*',1.35],[3.35,5.2,'B','Ассалому алейкум,|*кыргыз элим!*',4.1],[5.4,6.95,'B','Апа, *кандайсыз?*'],[7.1,9.2,'B','Мен шаардан *салам*|*жолдойм* сизге…',8.0],[10.1,11.2,'B','Ошол…'],
[12.3,15.3,'A','Жаңы жыл менен да|*куттуктап коёсузбу?*',14.45],[16.1,18.6,'B','Апа, *жаңы жылыңыз менен!*|*Бир туугандарым,*',17.7],[18.9,20.1,'B','жаңы жылыңар менен!'],[21.1,22.6,'B','*Адилет,* жаңы жылың менен!'],
[23.35,25.9,'A','Жаңы жылды *тососузбу*|же *тоспойсузбу?*',24.95],[26.15,27.5,'B','Жаңы жылды *күтөм.*'],[28.15,29.4,'B','Жаңы жылды *күтөм…*'],[29.65,34.5,'A','Бул… бул|мусулманчылыктан негизи|болбойт деп айтып атат да.|*Оюңуз кандай ошого?*',30.65,32.05,33.35],
[36.05,37.5,'B','Оюм… *төрт бурчтук.*'],[38.2,39.4,'B','*Квадрат* да.'],[40.35,46.3,'A','*2022-жылды*|тосконтабыз, буюрса.|Ошол эмне болгондо|*2022-жыл болду?*',41.7,43.45,44.85],
[47.5,48.3,'B','Билбейм.'],[48.5,51.6,'B','Санап келатат эле,|*2021* болду го,|*2022* болду го дейм, ээ…',49.25,50.25]];
export function build(X){const {env,A,B,P,K1,K2,K3,sq,home,cam,mic}=X;const shots=[];
 const S=(t0,t1,o)=>shots.push({t0,dur:t1-t0,...o});
 const E=(w,T)=>{const v=env[w],i=T*FPS;if(i<0||i>=v.length-1)return 0;return lerp(v[i|0],v[(i|0)+1],i%1)};
 const talk=(p,e,t,em=1)=>{e=clamp(e*1.15);const w=.92+.22*Math.sin(t*19)+.12*Math.sin(t*31);return{...p,open:Math.max(p.open||0,e*.62*em),wide:(p.wide??1)*lerp(1,w,e),hx:(p.hx||0)-e*.045*em,hy:(p.hy||0)+Math.sin(t*3.1)*.03*e,browY:(p.browY||0)+e*.012,squash:(p.squash||0)-e*.05}};
 const blink=(p,t,s)=>{const c=(t+s*1.37)%(2.6+s*.4);let b=c<.14?Math.sin(c/.14*Math.PI):0;const f=l=>lerp(l,1.35,b);return{...p,lid:Array.isArray(p.lid)?p.lid.map(f):f(p.lid??-.35)}};
 const life=(p,t,s)=>({...p,bodyY:(p.bodyY??.52)+Math.sin(t*2.4+s)*.0035,hx:(p.hx||0)+N(t,s)*.018,hy:(p.hy||0)+N(t,s+4)*.03,hz:(p.hz||0)+N(t,s+9)*.018,twist:(p.twist||0)+N(t*.6,s+2)*.02});
 const two=(a,b)=>u=>{u=ease(u);const l=i=>lerp(a[i],b[i],u);return[[l(0),l(1),l(2)],[l(3),l(4),l(5)],l(6)]};
 // rest poses
 const pk={armL:[.27,.07,.16],armR:[-.27,.07,.16],curlL:.8,curlR:.8,poleL:[1,-.1,-.5],poleR:[-1,-.1,-.5]};
 const MO=[.14,.36,.38],EX=[.5,.38,.36];
 const An={...pk,lid:-.3,lidLo:-.6,brow:.02,smile:.15,wide:.85,armL:EX,curlL:.75,rotL:[0,1.4,0],poleL:[.5,-1,-.1]};
 const Bn={...pk,lid:-.12,lidLo:-.5,brow:-.04,smile:0,wide:.85};
 const ask=(T,k)=>({armL:kf(T,k.map(([t,m])=>[t,m?MO:EX])),mo:kf(T,k)});
 const Alisten=(T)=>({...An,mo:0,lx:.3,hy:.22,lid:-.05});
 const Lp=[-.37,0,0],Rp=[.37,0,.02];
 const W1=two([.0,1.35,4.3,0,1.08,0,37],[0,1.33,3.75,0,1.1,0,37]);
 const Bcu=(z=0)=>two([.18,1.32,2.45-z,.36,1.17,.05,34],[.22,1.32,2.2-z,.37,1.19,.05,34]);
 const Acu=(z=0)=>two([-.16,1.34,2.45-z,-.35,1.2,.05,34],[-.19,1.34,2.2-z,-.36,1.21,.05,34]);
 // ── 0: question
 S(0,3.25,{set:'sq',cam:two([.0,1.75,6.0,0,1.5,-1,38],[0,1.36,4.25,0,1.1,0,37]),sticker:['АЛА-ТОО АЯНТЫ','#ffd23f','#222',.25],
  A:T=>talk({...An,...ask(T,[[2.45,1],[2.95,0]]),lx:kf(T,[[.3,0],[.6,.35]]),hy:.18,brow:-.12},E('A',T),T),B:T=>({...Bn,lx:-.35,hy:-.25,lid:0})});
 // ── 1: greeting
 S(3.25,5.3,{set:'sq',cam:Bcu(-.1),A:Alisten,B:(T,t)=>talk({...Bn,smile:.7,lid:-.4,brow:-.15,browY:.012,hy:-.05,wide:1,armL:kf(t,[[.05,[.27,.07,.16]],[.4,[.4,.52,.2]],[1.5,[.4,.52,.2]],[1.95,[.1,.3,.3]]]),curlL:.05,rotL:[0,kf(t,[[.3,1.4],[1.6,1.4]]),Math.sin(t*13)*.35*clamp((t-.3)*4)*clamp((1.6-t)*4)]},E('B',T),T)});
 S(5.3,7.02,{set:'sq',cam:Bcu(.25),hearts:1,A:Alisten,B:(T,t)=>talk({...Bn,smile:.35,lid:-.35,brow:-.42,browY:.02,hz:.08,armL:[.07,.3,.3],curlL:.15,rotL:[0,1.5,0],poleL:[1,-.4,-.2]},E('B',T),T)});
 // ── 2: mother at home
 S(7.02,9.45,{set:'home',cam:two([.05,1.5,4.3,0,1.05,0,35],[.02,1.42,3.75,0,1.08,0,35]),tv:1,sticker:['АПАМ','#ff7fa8','#fff',.2],hearts:2,P:(T,t)=>({lid:kf(t,[[0,-.5],[.7,.1]]),lidLo:kf(t,[[0,-.6],[.8,-.1]]),brow:-.35,browY:.02,smile:1,wide:1.15,open:kf(t,[[.2,.1],[.6,.35],[1.6,.15]]),hz:Math.sin(t*3)*.07,armL:kf(t,[[0,[.16,.24,.32]],[.5,[.09,.36,.33]]]),armR:kf(t,[[0,[-.16,.24,.32]],[.5,[-.09,.36,.33]]]),curlL:.3,curlR:.3,blush:.8,hx:-.05})});
 // ── 3: awkward silence
 S(9.45,12.15,{set:'sq',cam:two([0,1.33,4.4,0,1.12,0,36],[0,1.33,4.1,0,1.13,0,36]),dots:[10.75,12.1],A:(T,t)=>({...An,mo:0,lx:kf(t,[[1.5,.35],[1.7,-.02],[2.3,-.02],[2.45,.35]]),hy:kf(t,[[1.5,.22],[1.75,.0],[2.3,0],[2.5,.2]]),lid:.12,smile:-.1}),B:(T,t)=>talk({...Bn,smile:kf(t,[[.9,.5],[1.5,-.1]]),lx:kf(t,[[1.2,0],[1.5,-.4]]),hy:kf(t,[[1.2,0],[1.55,-.25]]),lid:-.2,browAsym:kf(t,[[1.2,0],[1.6,.012]])},E('B',T),T)});
 // ── 4: reminder
 S(12.15,15.75,{set:'sq',cam:Acu(.05),A:(T,t)=>talk({...An,...ask(T,[[15.15,1],[15.55,0]]),lx:.25,hy:.16,brow:-.2,browY:.012,browAsym:-.012,smile:.2,hx:kf(t,[[1.8,0],[2.1,.08],[2.4,0]])},E('A',T),T),B:()=>({...Bn,lx:-.35,hy:-.25})});
 S(15.75,17.45,{set:'sq',cam:Bcu(.12),hearts:1,A:Alisten,B:(T,t)=>talk({...Bn,smile:.75,lid:kf(t,[[0,-.75],[.5,-.3]]),brow:-.32,browY:kf(t,[[0,.035],[.5,.015]]),armL:kf(t,[[.1,[.27,.07,.16]],[.45,[.33,.42,.3]]]),curlL:.06,rotL:[0,1.3,0],hz:-.06},E('B',T),T)});
 // ── 5: relatives
 S(17.45,20.75,{set:'home',cam:two([0,1.5,4.1,0,1.1,0,37],[0,1.55,4.9,0,1.03,0,37]),sticker:['ТУУГАНДАР','#2bb6a8','#fff',.35],K:(T,t)=>{const w=clamp((t-.7)*3),q=Math.sin(t*12)*.4*w;const b={lid:.12,lidLo:-.35,smile:.5,wide:1,brow:.03};return[{...b,armR:kf(t,[[.5,[-.27,.07,.16]],[.85,[-.38,.52,.16]]]),curlR:.05,rotR:[0,-1.4,q],bodyY:.52+Math.abs(Math.sin(t*6))*.012*w},{...b,armL:kf(t,[[.5,[.27,.07,.16]],[.85,[.38,.52,.16]]]),curlL:.05,rotL:[0,1.4,q],bodyY:.52+Math.abs(Math.sin(t*6))*.012*w},null]}});
 // ── 6: Adilet
 S(20.75,23.05,{set:'home',cam:u=>two([0,1.35,3.0,0,1.1,0,36],[0,1.1,3.0,0,.86,.25,36])(clamp(u*2.4)),sticker:['АДИЛЕТ','#ffd23f','#222',.65],K:(T,t)=>{const up=back((t-.35)/.4)*(t>.35),b={lid:.1,lidLo:-.35,smile:.3,ly:kf(t,[[.5,0],[.8,-.45]]),hx:kf(t,[[.5,0],[.8,.2]])};return[{...b,lx:.35},{...b,lx:-.35},{_y:-.95*(1-up),lid:-.8,lidLo:-.75,brow:-.2,browY:.03,smile:1,wide:1.2,open:.45,teeth:.3,armL:[.36,.62,.12],armR:[-.36,.62,.12],curlL:.05,curlR:.05,rotL:[0,1.4,Math.sin(t*15)*.4],rotR:[0,-1.4,-Math.sin(t*15)*.4],bodyY:.52+Math.abs(Math.sin(t*9))*.035,blush:.9}]}});
 // ── 7: will you celebrate
 S(23.05,26.0,{set:'sq',cam:two([0,1.34,4.4,0,1.12,0,36],[-.03,1.34,4.0,-.02,1.14,0,36]),A:(T,t)=>talk({...An,...ask(T,[[23.0,0],[23.25,1],[25.65,1],[25.95,0]]),lx:.32,hy:.2,brow:.08,browAsym:-.014,smile:.1,armR:kf(t,[[.2,[-.27,.07,.16]],[.6,[-.24,.36,.3]],[1.6,[-.38,.38,.24]],[2.6,[-.27,.07,.16]]]),curlR:.15},E('A',T),T),B:(T,t)=>({...Bn,lx:-.35,hy:-.25,lid:.05,hx:kf(t,[[1.2,0],[1.5,.06],[1.8,0]])})});
 S(26.0,27.75,{set:'sq',cam:Bcu(.1),A:Alisten,B:T=>talk({...Bn,smile:.2,lid:.12,brow:.05,lx:-.05,hx:.03},E('B',T),T,.9)});
 // ── 8: waiting… (snowed in)
 S(27.75,29.55,{set:'sq',cam:two([.03,1.36,3.9,.04,1.17,0,36],[.06,1.36,3.6,.08,1.18,0,36]),storm:1,sticker:['3 СААТ ӨТТҮ…','#59b7ff','#fff',.08],snow:1,A:()=>({...An,mo:0,lid:.35,lx:.3,hy:.2,smile:-.4,brow:-.2,hz:-.05}),B:(T,t)=>talk({...Bn,lid:.2,lidLo:-.3,smile:-.15,blue:1,_x:Math.sin(t*55)*.0045,hz:Math.sin(t*60)*.006,brow:-.05},E('B',T),T,.8)});
 // ── 9: the serious question
 S(29.55,32.5,{set:'sq',cam:two([-.16,1.34,2.4,-.35,1.2,.05,34],[-.24,1.32,2.0,-.35,1.2,.05,34]),dark:.5,A:(T,t)=>talk({...An,mo:1,armL:MO,lx:kf(t,[[0,.3],[.5,-.3],[1,.25]]),hy:kf(t,[[.2,.2],[.6,-.12],[1.1,.14]]),lid:.0,brow:.22,smile:-.35,lean:.04},E('A',T),T,.85),B:()=>({...Bn,lx:-.35,hy:-.2,lid:-.5})});
 S(32.5,34.85,{set:'sq',cam:two([0,1.33,4.0,.02,1.14,0,36],[.12,1.33,2.9,.22,1.17,0,36]),dark:.5,sweat:1,A:T=>talk({...An,...ask(T,[[34.35,1],[34.7,0]]),lx:.35,hy:.25,brow:.2,lean:.05,smile:-.2},E('A',T),T),B:(T,t)=>({...Bn,lx:kf(t,[[.2,-.35],[.4,.3],[.9,.3],[1.1,-.35],[1.6,-.35],[1.8,0]]),hy:-.1,lid:-.85,lidLo:-.8,brow:-.38,browY:.025,smile:-.5,wide:.6})});
 // ── 10: thinking
 S(34.85,37.85,{set:'sq',cam:two([.28,1.42,2.65,.32,1.32,0,38],[.3,1.42,2.35,.35,1.34,0,38]),think:36.0,A:Alisten,B:(T,t)=>talk({...Bn,lx:kf(t,[[.1,0],[.4,.3]]),ly:kf(t,[[.1,0],[.4,.42]]),hy:.12,hz:.1,hx:-.08,lid:[-.05,-.35],browAsym:.018,smile:-.2,wide:.7,armL:kf(t,[[.1,[.27,.07,.16]],[.45,[.23,.46,.36]]]),curlL:.75,pointL:1,poleL:[1,-.8,0]},E('B',T),T,.8)});
 // ── 11: SQUARE
 S(37.85,40.2,{set:'sq',cam:u=>two([.3,1.33,2.4,.38,1.2,.05,34],[.3,1.31,2.85,.35,1.17,.05,34])(clamp(u*2.5)),shake:[.3,.03,.35],A:(T,t)=>({...Alisten(T),lid:-.9,brow:-.4,browY:.03}),B:(T,t)=>talk({...Bn,sq:t>.28,squash:kf(t,[[.1,0],[.27,1.2],[.36,-1],[.48,.35],[.6,0]]),lid:.18,lidLo:-.35,brow:.02,smile:.12,lx:0},E('B',T),T,.8)});
 // ── 12: 2022
 S(40.2,43.3,{set:'sq',cam:Acu(.12),A:(T,t)=>talk({...An,mo:1,armL:MO,lx:kf(t,[[0,.5],[.8,.2]]),hy:.12,lid:kf(t,[[0,.4],[.6,-.3]]),brow:-.05,smile:.3,armR:kf(t,[[.3,[-.27,.07,.16]],[.7,[-.36,.42,.24]],[2,[-.36,.42,.24]],[2.5,[-.27,.07,.16]]]),curlR:.05,rotR:[0,-1.3,0],hx:kf(t,[[1.6,0],[1.9,.1],[2.2,0]])},E('A',T),T),B:()=>({...Bn,lx:-.35,hy:-.25})});
 S(43.3,47.35,{set:'sq',cam:two([0,1.36,4.4,0,1.2,0,37],[0,1.34,4.0,0,1.2,0,37]),flip:44.8,A:(T,t)=>talk({...An,...ask(T,[[46.2,1],[46.6,0]]),lx:.35,hy:.24,brow:-.15,browAsym:-.015},E('A',T),T),B:(T,t)=>({...Bn,lx:kf(t,[[0,-.35],[1.4,-.35],[1.6,0]]),hy:kf(t,[[0,-.25],[1.4,-.25],[1.7,0]]),lid:kf(t,[[1.5,0],[2,.25],[3.3,.25],[3.5,-.4]]),brow:-.1,smile:-.15})});
 // ── 13: counting
 S(47.35,48.45,{set:'sq',cam:two([.22,1.33,3.35,.3,1.15,0,35],[.24,1.33,3.15,.32,1.16,0,35]),A:Alisten,B:(T,t)=>{const k=kf(t,[[.02,0],[.25,1],[.75,1],[1.0,0]]);return talk({...Bn,armL:[.27+.13*k,.07+.32*k,.16+.08*k],armR:[-.27-.13*k,.07+.32*k,.16+.08*k],curlL:.05,curlR:.05,rotL:[0,1.3,0],rotR:[0,-1.3,0],bodyY:.52+.0*k,hz:.1*k,squash:.35*k,lid:-.45,brow:-.3,browY:.025*k,smile:-.45},E('B',T),T)}});
 S(48.45,52.35,{set:'sq',cam:two([.22,1.4,2.75,.32,1.28,0,38],[.26,1.38,2.35,.35,1.27,0,38]),count:1,A:Alisten,B:(T,t)=>talk({...Bn,armL:[.27,.42+Math.abs(Math.sin(t*7))*.025*(t<2.9),.36],curlL:.8,pointL:1,lx:kf(t,[[.1,0],[.4,.2],[2.6,.2],[2.9,0]]),ly:kf(t,[[.1,0],[.4,.35],[2.6,.35],[2.9,0]]),lid:kf(t,[[2.6,-.2],[3,.1]]),brow:-.08,browAsym:.012,smile:kf(t,[[2.6,-.1],[3.1,.4]]),hx:-.03},E('B',T),T)});
 // ── 14: end
 S(52.35,END,{set:'sq',horse:1,end:.5,cam:two([0,1.36,3.9,0,1.16,0,37],[0,1.38,4.3,0,1.2,0,37]),A:(T,t)=>({...An,mo:0,lid:.2,lx:kf(t,[[.2,.3],[.4,0]]),hy:kf(t,[[.2,.2],[.5,0]]),smile:-.05,armL:kf(t,[[.3,EX],[.8,[.3,.2,.3]]])}),B:(T,t)=>({...Bn,lid:.15,lx:0,smile:.2})});

 const all={A,B,P,K1,K2,K3},vt=V(0,0,0);const blue=B.skin.color.clone(),skin0=B.skin.color.clone();blue.set('#8fb4dc');
 function frame(T){T=Math.min(T,END-.001);const s=shots.findLast(s=>T>=s.t0-1e-6)||shots[0],t=T-s.t0,u=clamp(t/s.dur);
  sq.visible=s.set==='sq';home.visible=!sq.visible;for(const k in all)all[k].root.visible=false;
  const put=(C,p,pos,ry,sd,sc=1)=>{if(!p)return;C.root.visible=true;p=life(blink(p,T,sd),T,sd);C.root.position.set(pos[0]+(p._x||0),pos[1]+(p._y||0),pos[2]);C.root.rotation.y=ry;C.root.scale.setScalar(sc);C.set(p);C.p=p};
  if(s.A)put(A,s.A(T,t),Lp,.24,1);if(s.B)put(B,s.B(T,t),Rp,-.16,2);if(s.P)put(P,s.P(T,t),[0,0,.12],0,3);if(s.K){const k=s.K(T,t);put(K1,k[0],[-.42,0,-.1],.12,4);put(K2,k[1],[.42,0,-.1],-.12,4);put(K3,k[2],[0,0,.42],0,6,.62)}
  if(A.root.visible){const h=A.arms[1].h,m=A.p.mo??0,ax=V(lerp(.3,-.5,m),1,lerp(.12,-.05,m)).normalize(),d=V(0,-1,0).applyQuaternion(h.quaternion);d.addScaledVector(ax,-d.dot(ax)).normalize();
   const X=ax.clone().negate(),Y=d.clone().negate(),Z=X.clone().cross(Y);h.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(X,Y,Z));h.curl(.62,0);h.th.rotation.x=-.95;mic.position.copy(h.position).add(V(0,-.084,.048).applyQuaternion(h.quaternion));mic.quaternion.setFromUnitVectors(V(0,1,0),ax)}
  const b=B.p||{};B.sq.visible=!!b.sq;B.hair.visible=!b.sq;B.skin.color.copy(skin0);if(b.blue)B.skin.color.lerp(blue,.75);
  for(const C of[A,B])C.snow?.forEach(g=>{g.visible=!!s.snow;const k=lerp(.65,1.1,u);g.scale.setScalar(k)});A.capSnow&&(A.capSnow.visible=!!s.snow);
  home.tv.visible=home.tvl.visible=!!s.tv;home.table.visible=!!s.P;if(s.tv)home.tvl.intensity=2.2+Math.sin(T*23)*.35+Math.sin(T*9)*.4;
  if(sq.visible){sq.snow(T,s.storm?3.2:1);sq.ppl.forEach((p,i)=>{p.position.x=((p.u.x+p.u.v*T+4)%8+8)%8-4;p.position.y=Math.abs(Math.sin(T*5+i))*.03;p.rotation.z=Math.sin(T*5+i)*.04;p.rotation.y=p.u.v>0?1.2:-1.2});sq.bl.forEach((m,i)=>m.emissiveIntensity=1.5+Math.sin(T*3+i*1.3)*.8);sq.star.rotation.y=T*.7;
   const h=sq.horse;h.visible=!!(s.horse||s.count);const hx=s.horse?.95-t*.62:0;h.position.set(s.horse?1.5-t*.75:1.75-t*.18,0,-1.35);const g=T*5.2;h.legs.forEach((l,i)=>l.rotation.z=Math.sin(g+[0,Math.PI,Math.PI*1.5,Math.PI*.5][i])*.38);h.position.y=Math.abs(Math.sin(g))*.02;h.head.rotation.z=Math.sin(g)*.06}
  let[p,q,f]=s.cam(u);cam.position.set(...p);vt.set(...q);cam.position.x+=N(T*.5,1)*.008;cam.position.y+=N(T*.5,5)*.007;
  if(s.shake){const[a,amp,len=.4]=s.shake,k=t-a;if(k>0&&k<len){const m=amp*(1-k/len);vt.x+=Math.sin(k*83)*m;vt.y+=Math.sin(k*97+1)*m}}
  cam.fov=f;cam.updateProjectionMatrix();cam.lookAt(vt);return{s,t,u}}
 const proj=(o,x,y,z)=>{const v=V(x,y,z);o.updateWorldMatrix(true,false);o.localToWorld(v);v.project(cam);return[(v.x+1)*540,(1-v.y)*960]};
 function sticker(x,tx,bg,fg,k,X,Y,z=84,r=-.045){if(k<=0)return;x.save();x.translate(X,Y);x.rotate(r);x.scale(k,k);x.textAlign='center';x.font=`900 ${z}px Rubik`;const w=x.measureText(tx).width+z*.8,h=z*1.5;x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=24;x.shadowOffsetY=10;x.fillStyle='#fffaf0';x.beginPath();x.roundRect(-w/2-12,-h/2-12,w+24,h+24,34);x.fill();x.shadowColor='transparent';x.fillStyle=bg;x.beginPath();x.roundRect(-w/2,-h/2,w,h,26);x.fill();x.fillStyle=fg;x.fillText(tx,0,z*.36);x.restore()}
 const heart=(x,X,Y,r,a,c='#ff4d78')=>{x.save();x.translate(X,Y);x.rotate(a);x.scale(r,r);x.beginPath();x.moveTo(0,.9);x.bezierCurveTo(-1.6,-.2,-.9,-1.3,0,-.45);x.bezierCurveTo(.9,-1.3,1.6,-.2,0,.9);x.strokeStyle='#fffaf0';x.lineWidth=.38;x.lineJoin='round';x.stroke();x.fillStyle=c;x.fill();x.restore()};
 function overlay(x,{s,t,u},T){x.textAlign='center';x.textBaseline='alphabetic';
  if(s.dark){const g=x.createRadialGradient(540,860,330,540,960,1250);g.addColorStop(0,'rgba(8,8,30,0)');g.addColorStop(1,`rgba(8,8,30,${s.dark*1.5*ease(t/.5)})`);x.fillStyle=g;x.fillRect(0,0,1080,1920)}
  if(s.storm){x.fillStyle='rgba(190,215,255,.16)';x.fillRect(0,0,1080,1920);x.strokeStyle='rgba(255,255,255,.75)';x.lineCap='round';for(let i=0;i<60;i++){const k=(t*1.5+i*.37)%1,X=(i*197)%1300-100-k*260,Y=k*2100-90+(i*71)%100;x.lineWidth=3+i%5;x.beginPath();x.moveTo(X,Y);x.lineTo(X-9,Y+30);x.stroke()}}
  if(s.hearts){const o=s.hearts===2?P.H:B.H;const[a,b]=proj(o,0,.62,.1);for(let i=0;i<6;i++){const k=(t*.55+i/6)%1;if(t<k/.55-.01+.1)continue;x.globalAlpha=Math.min(1,(1-k)*2.2);heart(x,a+Math.sin(i*2.3)*210+Math.sin(t*3+i)*18,b-k*330+60,24+i%3*9,Math.sin(t*2+i)*.25,['#ff4d78','#ff8a3d','#ff4d78'][i%3])}x.globalAlpha=1}
  if(s.sweat)for(let i=0;i<5;i++){const k=(t*1.1+i*.2)%1,[a,b]=proj(B.H,(i%2?1:-1)*(.26+k*.12),.52-k*k*.45+k*.1,.22),r=17*(1-k*.3);x.globalAlpha=1-k*k;x.fillStyle='#9fdcff';x.strokeStyle='#3f93d6';x.lineWidth=3;x.beginPath();x.moveTo(a,b-r*1.9);x.bezierCurveTo(a+r*1.3,b,a+r,b+r,a,b+r);x.bezierCurveTo(a-r,b+r,a-r*1.3,b,a,b-r*1.9);x.fill();x.stroke();x.globalAlpha=1}
  if(s.dots&&T>s.dots[0])for(let i=0;i<3;i++){const k=back((T-s.dots[0]-i*.3)/.2)*(T>s.dots[0]+i*.3);x.save();x.translate(460+i*80,430);x.scale(k,k);x.fillStyle='#2a2438';x.beginPath();x.arc(0,0,30,0,7);x.fill();x.fillStyle='#fffaf0';x.beginPath();x.arc(0,0,22,0,7);x.fill();x.restore()}
  if(s.think){const[a,b]=proj(B.H,-.12,.74,0),k=back((t-.25)/.35)*(t>.25);const cx=440,cy=350;for(let i=0;i<3;i++){const q=back((t-.05-i*.09)/.2)*(t>.05+i*.09),f=(i+.6)/3.6;x.fillStyle='#fffaf0';x.beginPath();x.arc(lerp(a,cx,f),lerp(b,cy+150,f),(14+i*9)*q,0,7);x.fill()}
   x.save();x.translate(cx,cy);x.scale(k,k);x.shadowColor='rgba(0,0,0,.3)';x.shadowBlur=26;x.shadowOffsetY=8;x.fillStyle='#fffaf0';x.beginPath();for(let i=0;i<9;i++){const g=i/9*6.283;x.moveTo(Math.cos(g)*170+100,Math.sin(g)*95);x.arc(Math.cos(g)*170,Math.sin(g)*95,100,0,7)}x.rect(-150,-80,300,160);x.fill();x.shadowColor='transparent';
   const r=T-s.think;if(r<0){x.fillStyle='#8a8398';for(let i=0;i<10;i++){const g=i/10*6.283;x.globalAlpha=((i/10-t*1.3)%1+1)%1;x.beginPath();x.arc(Math.cos(g)*58,Math.sin(g)*58,13,0,7);x.fill()}x.globalAlpha=1}else{const q=back(r/.3);x.rotate((1-q)*2.5);x.scale(q,q);x.fillStyle='#ff6a2e';x.strokeStyle='#2a2438';x.lineWidth=11;x.lineJoin='miter';x.beginPath();x.rect(-88,-88,176,176);x.fill();x.stroke();x.lineWidth=6;for(const[c,d]of[[-1,-1],[1,-1],[1,1],[-1,1]])x.strokeRect(c*88-(c>0?30:0),d*88-(d>0?30:0),30,30)}x.restore()}
  if(s.flip){const k=T-s.flip,q=back((T-s.t0-.3)/.3);if(T>s.t0+.3){x.save();x.translate(540,390);x.scale(q,q);x.rotate(-.03);x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=26;x.shadowOffsetY=10;x.fillStyle='#fffaf0';x.beginPath();x.roundRect(-250,-150,500,310,30);x.fill();x.shadowColor='transparent';x.fillStyle='#d8322a';x.beginPath();x.roundRect(-250,-150,500,84,[30,30,0,0]);x.fill();x.fillStyle='#fffaf0';for(const c of[-140,140]){x.beginPath();x.arc(c,-108,17,0,7);x.fill()}const f=clamp((k)/.5),sy=Math.abs(Math.cos(f*Math.PI));x.save();x.translate(0,48);x.scale(1,Math.max(.03,sy));x.font='900 158px Rubik';x.fillStyle=f>.5?'#d8322a':'#2a2438';x.fillText(f>.5?'2022':'2021',0,56);x.restore();if(k>.3){x.font='900 150px Rubik';x.strokeStyle='#fffaf0';x.lineWidth=22;x.lineJoin='round';x.fillStyle='#ffb21e';const j=back((k-.3)/.3);x.save();x.translate(290,-120);x.rotate(.2+Math.sin(t*6)*.06);x.scale(j,j);x.strokeText('?',0,50);x.fillText('?',0,50);x.restore()}x.restore()}}
  if(s.count){const L=[[.12,'2018'],[.3,'2019'],[.52,'2020'],[.95,'2021'],[1.9,'2022']];let i=-1;L.forEach((q,j)=>{if(t>=q[0])i=j});if(i>=0){const a=t-L[i][0];sticker(x,L[i][1],i===4?'#ffd23f':i===3?'#2bb6a8':'#5b6fae',i===4?'#222':'#fff',.7+.3*back(a/.2),540,350,i>2?150:110,(i%2?.05:-.05))}}
  if(s.sticker&&t>s.sticker[3])sticker(x,s.sticker[0],s.sticker[1],s.sticker[2],back((t-s.sticker[3])/.25)*clamp((s.dur-.35-t)/.15+1),540,235);
  const c=CAP.find(c=>T>=c[0]-.06&&T<c[1]);if(c&&!s.end){const parts=c[3].split('|');let i=0;for(let j=1;j<parts.length;j++)if(T>=(c[3+j]??0)-.05)i=j;cap(x,parts[i],Math.min(1,(T-(i?c[3+i]-.05:c[0]-.06))/.1+.3))}
  if(s.end!=null&&t>s.end){const a=t-s.end;x.fillStyle=`rgba(16,14,44,${.28*ease(a/.35)})`;x.fillRect(0,0,1080,1920);sticker(x,'ЖАҢЫ ЖЫЛЫҢЫЗ','#d8322a','#fff',back(a/.28),540,300,80,-.04);if(a>.18)sticker(x,'МЕНЕН!','#ffd23f','#222',back((a-.18)/.28),540,470,112,.035);}}
 function cap(x,str,k){const words=[];str.split('*').forEach((p,i)=>p.split(' ').forEach(w=>w&&words.push([w,i%2])));x.font='800 66px Rubik';const sp=18,max=900;const lines=[[]];let W=0;for(const w of words){const m=x.measureText(w[0]).width;if(W+m>max){lines.push([]);W=0}lines.at(-1).push([...w,m]);W+=m+sp}
  x.save();x.translate(540,1530);const z=lerp(.9,1,ease(k));x.scale(z,z);x.globalAlpha=clamp(k);x.textAlign='left';lines.forEach((l,i)=>{let X=-(l.reduce((a,w)=>a+w[2]+sp,-sp))/2;for(const[w,h,m]of l){x.shadowColor='rgba(0,0,0,.75)';x.shadowBlur=14;x.shadowOffsetY=5;x.lineJoin='round';x.strokeStyle='#15101a';x.lineWidth=13;x.strokeText(w,X,i*82);x.shadowColor='transparent';x.fillStyle=h?'#ffe14d':'#fff';x.fillText(w,X,i*82);X+=m+sp}});x.restore()}
 return{shots,cues:[],dur:END,frame,overlay}}
