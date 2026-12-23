// node at.mjs out.jpg scale cols t1,t2,... : contact sheet of given times
import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');import fs from 'fs';import {execFileSync} from 'child_process';
const [,,out,s,cols,ts]=process.argv,d=fs.mkdtempSync('/tmp/at');
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>m.type()=='error'&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.stack));
await p.goto('http://localhost:8765/index.html?s='+s);await p.waitForFunction('window.ready',null,{timeout:60000});let k=0;
for(const t of ts.split(',')){const q=await p.evaluate(t=>shot(t),+t);fs.writeFileSync(`${d}/${String(k++).padStart(3,'0')}.jpg`,Buffer.from(q,'base64'))}await b.close();
execFileSync('ffmpeg',['-v','error','-y','-i',d+'/%03d.jpg','-vf',`tile=${cols}x${Math.ceil(k/cols)}`,'-frames:v','1',out]);fs.rmSync(d,{recursive:true});
