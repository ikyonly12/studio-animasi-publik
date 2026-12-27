// node alat/doktor.mjs : apakah komputer ini siap?
import fs from 'node:fs';import{spawnSync}from'node:child_process';import{J,cariChrome,chrome}from'./_umum.mjs';import os from 'node:os';import path from 'node:path';
let salah=0;const c=(n,ok,k)=>{console.log((ok?'OK    ':'KURANG')+' '+n+(k?': '+k:''));if(!ok)salah++};const v=+process.versions.node.split('.')[0];c('Node 20 ke atas',v>=20,process.version);
for(const p of['ffmpeg','ffprobe']){const r=spawnSync(p,['-version'],{encoding:'utf8'});c(p,r.status==0,r.status==0?r.stdout.split('\n')[0].slice(0,40):'pasang ffmpeg')}
c('three lokal',fs.existsSync(J('mesin/three/three.module.js')));const ch=cariChrome();c('Chrome atau Chromium',!!ch,ch||'pasang, atau isi CHROME');
if(ch){const d=fs.mkdtempSync(path.join(os.tmpdir(),'dok-'));try{const h=await chrome('m=doktor&out=dok',d,60000);c('WebGL2 menggambar',h.length>0)}catch(e){c('WebGL2 menggambar',false,e.message.slice(0,200))}fs.rmSync(d,{recursive:true,force:true})}
console.log(salah?`${salah} hal perlu dibereskan`:'Siap dipakai');process.exit(salah?1:0);
