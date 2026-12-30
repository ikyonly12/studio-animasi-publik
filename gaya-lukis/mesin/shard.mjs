// Wrapper shard 40 untuk GitHub Actions, tanpa mengubah engine inti.
// Engine sudah mendukung BAGIAN=i,n,dir,totalFrame di mesin.mjs.
// Pakai:
//   node shard.mjs plan cerita.txt            -> cetak total frame (JSON)
//   node shard.mjs frame cerita.txt 3 40 out/frame   -> render shard 3 dari 40
//   node shard.mjs join out/frame hasil.mp4 [suara.wav] -> gabung frame jadi mp4
// Batas jujur: join hanya menggabung frame (+wav bila diberi). Pencampuran
// bunyi suasana/ducking milik jalur render penuh tidak ikut di sini; untuk
// master berdialog pakai wav hasil campur dari seri.py/cerita.mjs.
import {spawnSync} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';
const A=path.dirname(new URL(import.meta.url).pathname),[,,cmd,berkas,a1,a2,a3]=process.argv;
const run=(args,env={})=>{const r=spawnSync(process.execPath,args,{stdio:'inherit',env:{...process.env,...env}});if(r.status)process.exit(r.status)};
if(cmd==='plan'){const t='/tmp/lukis-manifest.json';run([A+'/cerita.mjs','manifest',berkas,t]);const m=JSON.parse(fs.readFileSync(t,'utf8'));console.log(JSON.stringify({durasi:m.durasi,frame:Math.round(m.durasi*24)}))}
else if(cmd==='frame'){const i=+a1,n=+a2,dir=a3;const t='/tmp/lukis-manifest.json';run([A+'/cerita.mjs','manifest',berkas,t]);const m=Math.round(JSON.parse(fs.readFileSync(t,'utf8')).durasi*24);fs.mkdirSync(dir,{recursive:true});run([A+'/mesin.mjs','render',berkas,'/tmp/tidak-dipakai.mp4'],{BAGIAN:[i,n,path.resolve(dir),m].join(','),BISU:'1'});console.log('shard',i,'dari',n,'total frame',m)}
else if(cmd==='join'){const dir=berkas,out=a1,wav=a2;const frames=fs.readdirSync(dir).filter(f=>/^\d+\.jpg$/.test(f)).length;if(!frames){console.error('tidak ada frame');process.exit(1)}const args=['-y','-loglevel','error','-framerate','24','-i',dir+'/%05d.jpg',...(wav?['-i',wav,'-map','0:v','-map','1:a','-c:a','aac','-b:a','192k','-shortest']:[]),'-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',out];const r=spawnSync(process.env.FFMPEG||'ffmpeg',args,{stdio:'inherit'});if(r.status)process.exit(r.status);console.log(frames,'frame jadi',out)}
else{console.log('node shard.mjs plan|frame|join ...');process.exit(1)}
