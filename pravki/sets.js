import * as THREE from 'three';
import {V,mat,mesh,rbox,canvasTex,cloth,rnd} from './lib.js';
const plane=(w,h,m,p,g,r)=>{const q=mesh(new THREE.PlaneGeometry(w,h),m,p,g,r);q.castShadow=false;return q};
const glow=(c,i=1)=>new THREE.MeshStandardMaterial({color:'#000',emissive:c,emissiveIntensity:i});
const noiseTex=(base,vars,w=512,h=512,n=9000)=>canvasTex(w,h,(x)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){x.fillStyle=vars[rnd()*vars.length|0];x.globalAlpha=.08+rnd()*.14;const s=2+rnd()*22;x.beginPath();x.ellipse(rnd()*w,rnd()*h,s,s*(.4+rnd()*.6),rnd()*3,0,7);x.fill()}x.globalAlpha=1});
export function wood(c='#8a5a34'){const t=canvasTex(1024,256,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);for(let i=0;i<170;i++){x.strokeStyle=rnd()<.5?'rgba(50,25,10,.22)':'rgba(255,205,150,.13)';x.lineWidth=.6+rnd()*2.4;const y=rnd()*h;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+rnd()*16-8,w*.6,y+rnd()*16-8,w,y+rnd()*8-4);x.stroke()}});return mat('#fff',{map:t,roughness:.5,clearcoat:.2})}
export function laptop(){const g=new THREE.Group(),b=mat('#2b2f3a',{metalness:.5,roughness:.35});mesh(rbox(.52,.022,.36,.01),b,[0,.011,0],g);const lid=new THREE.Group();lid.position.set(0,.02,.18);g.add(lid);mesh(rbox(.52,.34,.016,.008),b,[0,.17,0],lid);
 const s=canvasTex(520,340,(x,w,h)=>{x.clearRect(0,0,w,h);const st=(t,c,f,u,v,r,z)=>{x.save();x.translate(u,v);x.rotate(r);x.font=`900 ${z}px Rubik`;const m=x.measureText(t).width;x.fillStyle='#fff';x.beginPath();x.roundRect(-m/2-16,-z*.72,m+32,z*1.44,16);x.fill();x.fillStyle=c;x.beginPath();x.roundRect(-m/2-10,-z*.63,m+20,z*1.26,12);x.fill();x.fillStyle=f;x.textAlign='center';x.textBaseline='middle';x.fillText(t,0,4);x.restore()};st('THIS IS FINE','#ff5a2e','#fff',190,90,-.1,42);st('FINAL_v7','#ffd23f','#222',355,185,.09,44);st('coffee > sleep','#2bb6a8','#fff',190,265,.05,34)});
 plane(.51,.333,new THREE.MeshStandardMaterial({map:s,transparent:true,roughness:.4}),[0,.17,.0085],lid);
 const sc=plane(.49,.31,glow('#a9c8ff',1.3),[0,.17,-.0085],lid,[0,Math.PI,0]);
 for(let r=0;r<4;r++)for(let i=0;i<12;i++)mesh(rbox(.032,.008,.032,.003,2),mat('#15171d'),[-.21+i*.038,.025,-.0-r*.038+.09],g);
 lid.rotation.x=.22;g.lid=lid;g.screen=sc;return g}
export function mug(c,txt,tc='#fff'){const g=new THREE.Group();const m=mat(c,{roughness:.25,clearcoat:.8});if(txt)m.map=canvasTex(1024,360,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);x.fillStyle=tc;x.textAlign='center';txt.forEach((t,i)=>{x.font='900 76px Rubik';for(const u of[.25,.75])x.fillText(t,w*u,150+i*84)})}),m.color.set('#fff');
 const b=mesh(new THREE.CylinderGeometry(.052,.047,.115,28,1,true),m,[0,.058,0],g,[0,Math.PI/2,0]);m.side=2;mesh(new THREE.CylinderGeometry(.049,.049,.004,24),mat('#2a140a',{roughness:.1}),[0,.1,0],g);mesh(new THREE.TorusGeometry(.034,.009,10,20),mat(c,{clearcoat:.8}),[.06,.058,0],g);return g}
export function phone(){const g=new THREE.Group();mesh(rbox(.1,.2,.014,.007),mat('#14151a',{roughness:.25,clearcoat:1}),null,g);g.tex=canvasTex(400,800,(x,w,h)=>{x.fillStyle='#111';x.fillRect(0,0,w,h)});g.scr=plane(.09,.188,new THREE.MeshBasicMaterial({map:g.tex,toneMapped:false}),[0,0,.0076],g);for(let i=0;i<3;i++)mesh(new THREE.CylinderGeometry(.01,.01,.006,14),mat('#333',{clearcoat:1}),[-.03+.0*i,.075-i*.024,-.009],g,[Math.PI/2,0,0]);return g}

export function makeRoom(scene){const g=new THREE.Group();scene.add(g);
 const wt=noiseTex('#4b5f86',['#3a4b70','#5a70a0','#435680'],512,512,2500);plane(6,4,mat('#fff',{map:wt,roughness:.95}),[0,2,-1.5],g);plane(5,4,mat('#fff',{map:wt,roughness:.95}),[-2.3,2,0],g,[0,Math.PI/2,0]);plane(5,4,mat('#fff',{map:wt,roughness:.95}),[2.3,2,0],g,[0,-Math.PI/2,0]);
 const fl=wood('#5d3d2a');fl.map.wrapS=fl.map.wrapT=1000;fl.map.repeat.set(2,6);plane(6,6,fl,[0,0,0],g,[-Math.PI/2,0,0]);
 // window with city
 const ct=canvasTex(700,800,(x,w,h)=>{const s=x.createLinearGradient(0,0,0,h);s.addColorStop(0,'#101a44');s.addColorStop(1,'#46508c');x.fillStyle=s;x.fillRect(0,0,w,h);x.fillStyle='#fff';for(let i=0;i<60;i++)x.fillRect(rnd()*w,rnd()*h*.5,2,2);x.fillStyle='#fdf3cf';x.beginPath();x.arc(520,150,58,0,7);x.fill();for(let i=0;i<9;i++){const bw=70+rnd()*60,bh=200+rnd()*300,u=i*80-20;x.fillStyle=['#161d3d','#1b2447','#11183a'][i%3];x.fillRect(u,h-bh,bw,bh);for(let a=0;a<bw-24;a+=22)for(let b=20;b<bh;b+=30)if(rnd()<.28){x.fillStyle=rnd()<.7?'#ffc862':'#8fd0ff';x.fillRect(u+12+a,h-bh+b,11,15)}}});
 plane(1.15,1.35,new THREE.MeshBasicMaterial({map:ct}),[.78,1.75,-1.49],g);const fm=mat('#d9dbe4',{roughness:.5});for(const[x,y,w,h]of[[.78,2.44,1.27,.07],[.78,1.06,1.35,.09],[.18,1.75,.07,1.4],[1.38,1.75,.07,1.4],[.78,1.75,.045,1.35]])mesh(rbox(w,h,.09,.015),fm,[x,y,-1.46],g);
 // poster
 const po=(txt,bg,fg,p,r,w=.6,h=.8)=>{const t=canvasTex(480,640,(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle=fg;x.textAlign='center';txt.forEach(([s,z,y])=>{x.font=`900 ${z}px Rubik`;x.fillText(s,W/2,y)})});plane(w,h,mat('#fff',{map:t,roughness:.7}),p,g,r)};
 po([['JUST',150,210],['ONE MORE',84,330],['tweak',120,470]],'#f3e3c0','#d8462f',[-.75,1.95,-1.485],[0,0,.03]);po([['Aa',290,380],['do not touch',58,520]],'#2bb6a8','#fff',[-1.42,1.6,-1.485],[0,0,-.05],.5,.66);
 // sticky notes
 for(let i=0;i<14;i++){const c=['#ffd84d','#ff8f6b','#8fe388','#7fd0ff'][i%4];const t=canvasTex(100,100,(x)=>{x.fillStyle=c;x.fillRect(0,0,100,100);x.fillStyle='#333';x.font='700 24px Rubik';x.textAlign='center';x.fillText(['v2','v3','v5!','ALO','v11','ok?','ASAP'][i%7],50,58,88)});plane(.12,.12,mat('#fff',{map:t}),[-.98+(i%5)*.15+rnd()*.03,1.35-(i/5|0)*.15,-1.483],g,[0,0,rnd()*.3-.15])}
 // neon strip
 mesh(rbox(3.6,.03,.03,.012),glow('#ff3fa0',2.4),[-.2,2.62,-1.45],g).castShadow=false;const nl=new THREE.PointLight('#ff4aa8',1.3,4);nl.position.set(-.4,2.4,-1.1);g.add(nl);
 // desk
 const dw=wood('#a06a3c');mesh(rbox(1.7,.06,.8,.02),dw,[0,.72,.55],g);for(const s of[-1,1])mesh(rbox(.07,.7,.7,.02),dw,[s*.78,.35,.55],g);
 const L=laptop();L.position.set(.04,.75,.62);g.add(L);g.laptop=L;
 const sl=new THREE.PointLight('#a8ccff',.22,1.6);sl.position.set(.04,.95,.52);g.scrLight=sl;g.add(sl);
 const m1=mug('#d8462f',['DEADLINE']);m1.position.set(-.38,.75,.72);m1.rotation.y=.2;g.add(m1);const m2=mug('#f3e3c0');m2.position.set(-.52,.75,.52);g.add(m2);const m3=mug('#2bb6a8');m3.position.set(-.45,.75,.34);g.add(m3);
 // noodle box
 const nb=new THREE.Group();nb.position.set(.55,.75,.5);g.add(nb);mesh(new THREE.CylinderGeometry(.09,.065,.13,4),mat('#f7f3ea'),[0,.065,0],nb,[0,.6,0]);for(const s of[0,.03])mesh(new THREE.CylinderGeometry(.005,.004,.28,8),mat('#c08a4a'),[.02+s,.2,0],nb,[.2,0,-.35]);
 const lamp=new THREE.Group();lamp.position.set(.72,.75,.32);g.add(lamp);const lm=mat('#ffb52e',{roughness:.3,clearcoat:.8});mesh(new THREE.CylinderGeometry(.08,.09,.02,24),lm,[0,.01,0],lamp);mesh(new THREE.CylinderGeometry(.009,.009,.38,10),lm,[0,.2,0],lamp);mesh(new THREE.CylinderGeometry(.035,.1,.13,24,1,true),mat('#ffb52e',{side:2,clearcoat:.8}),[-.05,.4,.03],lamp,[.3,0,-.5]);mesh(new THREE.SphereGeometry(.033,16,12),glow('#ffe2a0',4),[-.07,.365,.045],lamp).castShadow=false;const ll=new THREE.PointLight('#ffc070',.7,2.4);ll.position.set(.58,1.05,.5);g.add(ll);
 const P=phone();P.position.set(.36,.758,.82);P.rotation.set(-Math.PI/2,0,-.15);g.add(P);g.phone=P;
 // chair
 mesh(rbox(.5,.62,.09,.05,6),cloth('#2f3650'),[0,.85,-.3],g);mesh(rbox(.5,.08,.46,.04),cloth('#2f3650'),[0,.44,-.06],g);mesh(new THREE.CylinderGeometry(.03,.03,.4,12),mat('#333'),[0,.22,-.06],g);
 // shelf
 mesh(rbox(.8,.03,.22,.01),dw,[-1.35,2.1,-1.38],g);for(let i=0;i<9;i++)mesh(rbox(.05+rnd()*.03,.2+rnd()*.1,.15,.006),mat(['#d8462f','#ffd23f','#2bb6a8','#eee','#7a5cc0'][i%5]),[-1.68+i*.078,2.25,-1.38],g,[0,0,i==8?-.25:0]);
 const amb=new THREE.HemisphereLight('#7f9ae8','#3a2838',.95);g.add(amb);const key=new THREE.SpotLight('#ffd9b0',9,7,.6,.7);key.position.set(1.6,2.7,2.4);key.target.position.set(0,1,0);key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.radius=6;key.shadow.bias=-.0004;key.shadow.normalBias=.015;g.add(key,key.target);const rim=new THREE.SpotLight('#6fa0ff',14,6,.7,.8);rim.position.set(-1.7,2.4,-1);rim.target.position.set(0,1.1,0);g.add(rim,rim.target);
 return g}

export function makeHell(scene){const g=new THREE.Group();scene.add(g);
 // lava panorama
 const sky=canvasTex(1600,900,(x,w,h)=>{const s=x.createLinearGradient(0,0,0,h);s.addColorStop(0,'#7a1420');s.addColorStop(.55,'#c5341a');s.addColorStop(.72,'#ffa02e');s.addColorStop(1,'#ff6a1a');x.fillStyle=s;x.fillRect(0,0,w,h);for(let l=0;l<3;l++){x.fillStyle=['#7d1a1a','#4f0f18','#2c0912'][l];x.beginPath();x.moveTo(0,h);let y=h*(.5+l*.1);for(let i=0;i<=26;i++){x.lineTo(i*w/26,y-(i%2?60+rnd()*150:rnd()*30)*(1-l*.2))}x.lineTo(w,h);x.fill();if(l<2)for(let i=0;i<4;i++){const u=rnd()*w,gr=x.createLinearGradient(0,h*.5,0,h);gr.addColorStop(0,'rgba(255,220,90,.95)');gr.addColorStop(1,'rgba(255,90,20,.9)');x.fillStyle=gr;x.fillRect(u,h*(.55+l*.08),12+rnd()*20,h)}}const lg=x.createLinearGradient(0,h*.86,0,h);lg.addColorStop(0,'#ffdf6a');lg.addColorStop(1,'#ff7a1c');x.fillStyle=lg;x.fillRect(0,h*.88,w,h)});
 plane(8,4.5,new THREE.MeshBasicMaterial({map:sky,toneMapped:false,color:'#ffffff'}),[0,1.35,-4.2],g);
 // rock back wall w/ window
 const rk=noiseTex('#6b2a2c',['#4a1a22','#8a3a34','#561f28','#9b4a3c']);const rm=mat('#fff',{map:rk,bumpMap:rk,bumpScale:3,roughness:.95});
 mesh(new THREE.BoxGeometry(8,.9,.3),rm,[0,.3,-2.6],g);mesh(new THREE.BoxGeometry(8,1.5,.3),rm,[0,3.25,-2.6],g);for(const x of[-3.4,3.4])mesh(new THREE.BoxGeometry(1.6,4,.3),rm,[x,2,-2.6],g);
 const fm=mat('#2b2229',{metalness:.6,roughness:.35});for(let i=-3;i<=3;i++)mesh(rbox(.06,1.8,.1,.01),fm,[i*.86,1.62,-2.5],g);for(const y of[.76,2.5])mesh(rbox(5.4,.07,.14,.01),fm,[0,y,-2.5],g);
 for(const s of[-1,1])plane(8,4.5,rm,[s*2.9,2,0],g,[0,-s*Math.PI/2,0]);plane(8,8,rm,[0,3.3,0],g,[Math.PI/2,0,0]);
 for(let i=0;i<26;i++){const h=.2+rnd()*.5;mesh(new THREE.ConeGeometry(.06+rnd()*.1,h,7),rm,[-2.6+rnd()*5.2,3.3-h/2,-2.3+rnd()*2.6],g,[Math.PI,rnd()*3,0])}
 // floor
 const ft=canvasTex(512,512,(x,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#5e2a3a':'#6d3344';x.fillRect(i*128,j*128,128,128);for(let k=0;k<700;k++){x.fillStyle=rnd()<.5?'rgba(0,0,0,.14)':'rgba(255,170,150,.09)';x.fillRect(i*128+rnd()*126,j*128+rnd()*126,2,3)}}x.strokeStyle='rgba(20,0,8,.5)';for(let i=0;i<5;i++){x.strokeRect(i*128,-1,128,600);x.strokeRect(-1,i*128,600,128)}});ft.wrapS=ft.wrapT=1000;ft.repeat.set(4,4);plane(8,8,mat('#fff',{map:ft,roughness:.85}),[0,0,0],g,[-Math.PI/2,0,0]);
 // hanging sign
 const st=canvasTex(1400,400,(x,w,h)=>{x.fillStyle='#1c1218';x.fillRect(0,0,w,h);x.shadowColor='#ff7a2a';x.shadowBlur=22;x.fillStyle='#ffd9b0';x.textAlign='center';x.font='900 172px Rubik';x.fillText('HELL',300,262);x.shadowBlur=0;x.fillStyle='#ff6a2e';x.fillRect(560,70,10,260);x.fillStyle='#ffd9b0';x.font='800 84px Rubik';x.textAlign='left';x.fillText('Revisions Dept.',620,185);x.font='700 56px Rubik';x.fillStyle='#e58a62';x.fillText('no lunch, no weekends',620,275)});
 const sg=new THREE.Group();sg.position.set(0,2.28,-1.55);g.add(sg);g.sign=sg;mesh(rbox(1.7,.5,.09,.03),mat('#3a2a2e',{metalness:.6,roughness:.4}),null,sg);plane(1.6,.43,new THREE.MeshStandardMaterial({color:'#000',emissive:'#fff',emissiveMap:st,emissiveIntensity:1.15}),[0,0,.047],sg);for(const s of[-1,1])mesh(new THREE.CylinderGeometry(.012,.012,.8,8),fm,[s*.7,.6,0],sg);
 // poster on rock columns / board
 const bt=canvasTex(700,900,(x,w,h)=>{x.fillStyle='#f6efe0';x.fillRect(0,0,w,h);x.fillStyle='#c8321f';x.fillRect(0,0,w,150);x.fillStyle='#fff';x.textAlign='center';x.font='900 72px Rubik';x.fillText('SINNER OF THE MONTH',w/2,104,650);x.fillStyle='#d9cfba';x.fillRect(150,200,400,430);x.fillStyle='#8a7c66';x.beginPath();x.arc(350,370,100,0,7);x.fill();x.fillRect(210,490,280,140);x.fillStyle='#222';x.font='900 64px Rubik';x.fillText('Kevin',w/2,725);x.font='700 44px Rubik';x.fillText('“make it pop”',w/2,800)});
 mesh(rbox(.78,.98,.04,.015),fm,[-1.62,1.5,-1.9],g,[0,.35,0]);plane(.72,.92,mat('#fff',{map:bt}),[-1.612,1.5,-1.876],g,[0,.35,0]);
 // back desks with crt monitors + imps
 const dm=mat('#8d8078',{roughness:.6}),imp=mat('#b9382c',{roughness:.5}),hornm=mat('#f0d9a8');g.imps=[];
 for(const[x,z,r]of[[-1.15,-1.35,.25],[1.2,-1.5,-.25],[1.95,-.6,-.6],[-2.1,-.5,.6]]){const d=new THREE.Group();d.position.set(x,0,z);d.rotation.y=r;g.add(d);mesh(rbox(.95,.05,.5,.015),dm,[0,.6,0],d);for(const s of[-1,1])mesh(rbox(.05,.6,.45,.01),dm,[s*.43,.3,0],d);mesh(rbox(.95,.4,.03,.01),cloth('#7a4552'),[0,.42,.25],d);mesh(rbox(.36,.3,.26,.04),mat('#cfc5b2',{roughness:.5}),[.12,.79,.06],d);
  const im=new THREE.Group();im.position.set(-.2,.62,-.12);d.add(im);mesh(rbox(.26,.25,.22,.06,6),imp,[0,.34,0],im);mesh(rbox(.2,.24,.15,.05),mat('#dfe3ea'),[0,.1,0],im);for(const s of[-1,1]){mesh(new THREE.SphereGeometry(.036,14,10),mat('#fff',{roughness:.2}),[s*.058,.37,.1],im);mesh(new THREE.SphereGeometry(.016,10,8),mat('#111'),[s*.058+.01,.365,.131],im);mesh(new THREE.ConeGeometry(.024,.08,10),hornm,[s*.085,.49,0],im);mesh(rbox(.08,.03,.05,.01),imp,[s*.058,.4,.1],im)}mesh(rbox(.09,.012,.01,.004),mat('#300'),[0,.28,.11],im);g.imps.push(im);
  for(let i=0;i<3;i++)mesh(rbox(.2,.02,.15,.003),mat('#f4f0e6'),[-.3+.0*i,.635+i*.021,.12],d,[0,rnd()*.5,0])}
 // lava cooler
 const co=new THREE.Group();co.position.set(1.42,0,-.75);g.add(co);mesh(rbox(.3,.85,.3,.04),mat('#e8e2d8',{roughness:.35}),[0,.43,0],co);mesh(new THREE.CylinderGeometry(.13,.13,.34,28),new THREE.MeshPhysicalMaterial({color:'#ff7a1c',emissive:'#ff5a10',emissiveIntensity:1.5,roughness:.1,clearcoat:1}),[0,1.05,0],co);mesh(new THREE.SphereGeometry(.13,24,12,0,7,0,1.57),mat('#ffb070',{transparent:true,opacity:.6}),[0,1.22,0],co);mesh(rbox(.05,.05,.05,.01),mat('#d8462f'),[-.05,.68,.16],co);mesh(rbox(.05,.05,.05,.01),mat('#7a1010'),[.05,.68,.16],co);
 const cl=new THREE.PointLight('#ff6a20',1.6,1.8);cl.position.set(1.3,1.1,-.4);g.add(cl);
 // ceiling office lamps
 for(const[x,z]of[[-.9,-.5],[.9,-.5]]){mesh(rbox(.7,.05,.2,.015),glow('#fff0d8',2.2),[x,2.95,z],g).castShadow=false}
 // hero desk
 const hd=new THREE.Group();hd.position.set(-.05,0,.75);g.add(hd);g.desk=hd;mesh(rbox(1.5,.05,.55,.02),wood('#7c4a3a'),[0,.6,0],hd);for(const s of[-1,1])mesh(rbox(.05,.6,.5,.01),fm,[s*.7,.3,0],hd);mesh(rbox(1.45,.45,.03,.01),mat('#3b2430'),[0,.36,.24],hd);
 // big CRT on hero desk
 const mon=new THREE.Group();mon.position.set(0,.63,-.02);hd.add(mon);const mc=mat('#cfc5b2',{roughness:.45});mesh(rbox(.86,.66,.4,.05,6),mc,[0,.42,-.06],mon);mesh(rbox(.76,.55,.03,.02),mat('#22191c'),[0,.44,.14],mon);mesh(rbox(.4,.09,.3,.02),mc,[0,.045,-.04],mon);
 g.monTex=canvasTex(1040,750,()=>{});g.monScr=plane(.72,.52,new THREE.MeshBasicMaterial({map:g.monTex,toneMapped:false}),[0,.44,.157],mon);for(let i=0;i<3;i++)mesh(new THREE.CylinderGeometry(.012,.012,.01,12),mat(['#d8462f','#ffd23f','#777'][i]),[.27+i*.04,.128,.142],mon,[Math.PI/2,0,0]);
 mesh(rbox(.62,.03,.2,.01),mc,[0,.64,.2],hd);for(let r=0;r<4;r++)for(let i=0;i<14;i++)mesh(rbox(.032,.016,.032,.005,2),mat('#efe7d6'),[-.26+i*.04,.66,.14+r*.039],hd);
 for(let i=0;i<4;i++)mesh(rbox(.16,.16,.006,.002),mat(['#ffd84d','#ff8f6b','#8fe388','#7fd0ff'][i]),[-.49,.98-i*.13,.1],hd,[0,0,.1-i*.07]);
 const amb=new THREE.HemisphereLight('#ffb8a0','#7a2018',1.0);g.add(amb);g.amb=amb;const key=g.key=new THREE.SpotLight('#fff0dc',21,9,.6,.7);key.position.set(1.3,3.1,3);key.target.position.set(0,.9,0);key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.radius=6;key.shadow.bias=-.0004;key.shadow.normalBias=.015;g.add(key,key.target);
 for(const s of[-1,1]){const rim=new THREE.SpotLight('#ff7a2c',26,7,.7,.8);rim.position.set(s*1.9,2.2,-2);rim.target.position.set(0,1.1,.1);g.add(rim,rim.target)}
 return g}
