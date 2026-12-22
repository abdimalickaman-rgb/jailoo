// node render.mjs from to out.mp4 [scale]
import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');import {spawn} from 'child_process';
const [,,a,b,out,s='1']=process.argv;
const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/index.html?s='+s);await p.waitForFunction('window.ready',null,{timeout:120000});
const n=await p.evaluate('film.n'),z=Math.min(+b,n);const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-vf','scale=1080:1920:flags=lanczos','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-r','30',out],{stdio:['pipe','inherit','inherit']});
const t0=Date.now();for(let i=+a;i<z;i++){const d=await p.evaluate(t=>shot(t),(i+.5)/30);if(!ff.stdin.write(Buffer.from(d,'base64')))await new Promise(r=>ff.stdin.once('drain',r));if((i-a)%30==29)console.log(i-a+1,'/',z-a,((Date.now()-t0)/(i-a+1)).toFixed(0)+'ms')}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await br.close();console.log('done',z-a);
