import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');import fs from 'fs';
// node sheet.mjs out scale u1,u2 [shotFrom-shotTo]
const [,,out,s='.3',us='.6',rg]=process.argv;fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>m.type()=='error'&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html?s='+s);await p.waitForFunction('window.ready',null,{timeout:60000});const f=await p.evaluate('film');console.log('dur',f.dur,'shots',f.shots.length);fs.writeFileSync('cues.json',JSON.stringify(f));
let k=0;const[a,z]=rg?rg.split('-').map(Number):[0,99];for(let i=a;i<=Math.min(z,f.shots.length-1);i++)for(const u of us.split(',')){const d=await p.evaluate(t=>shot(t),f.shots[i].t0+f.shots[i].dur*u);fs.writeFileSync(`${out}/${String(k++).padStart(3,'0')}.jpg`,Buffer.from(d,'base64'))}await b.close();
