// Wrapper shard 40 GitHub Actions gaya-lukis, pipeline suara tersambung.
// Suara dibuat lokal (adapter TTS Muse) lalu di-commit: folder uji berisi
// suara/1.wav.. dialog.srt timing.json. Render hanya di Actions.
//   node shard.mjs plan cerita.txt suaraDir
//   node shard.mjs frame cerita.txt suaraDir 3 40 out/frame
//   node shard.mjs audio cerita.txt suaraDir out/campur.wav
//   node shard.mjs join out/frame hasil.mp4 campur.wav dialog.srt totalFrame
import {spawnSync} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {susun} from './w/rantai.js';
const A=path.dirname(new URL(import.meta.url).pathname),[,,cmd,berkas,a1,a2,a3,a4]=process.argv,ff=process.env.FFMPEG||'ffmpeg';
const DF=JSON.parse(fs.readFileSync(A+'/daftar.json','utf8'));
const pcm=f=>{const b=spawnSync(ff,['-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],{maxBuffer:2e9}).stdout;return new Float32Array(b.buffer,b.byteOffset,Math.floor(b.length/4)).slice()};
// Sama persis logika S/W di cerita.mjs: durasi+envelope dari WAV, timing VO menggerakkan film.
function susunSuara(cerita,suaraDir){
  const teks=fs.readFileSync(cerita,'utf8'),sd=path.resolve(suaraDir);
  const F0=susun(teks,{tempat:DF.tempat,warga:Object.keys(DF.warga).filter(n=>n!=='utama')});
  if(F0.salah.length){console.error(F0.salah.join('\n'));process.exit(2)}
  const S=[],W=[];
  F0.ucap.forEach((u,i)=>{const f=['wav','mp3','m4a','ogg'].map(e=>path.join(sd,`${i+1}.${e}`)).find(fs.existsSync);
    if(!f){console.error(`WAV kalimat ${i+1} (${u.siapa}) tidak ada di ${sd}`);process.exit(2)}
    let x=pcm(f),a=0,z=x.length;const th=.012;
    while(a<z&&Math.abs(x[a])<th)a++;while(z>a&&Math.abs(x[z-1])<th)z--;
    a=Math.max(0,a-960);z=Math.min(x.length,z+1920);x=x.slice(a,z);
    const n=2000,e=[];for(let k=0;k+n<=x.length;k+=n){let s=0;for(let j=0;j<n;j++)s+=x[k+j]**2;e.push(Math.sqrt(s/n))}
    const p=[...e].sort((q,w)=>q-w)[Math.floor(e.length*.92)]||1;
    S.push({dur:+(x.length/48000).toFixed(3),env:e.map(v=>{const q=Math.min(1,v/p)**.6;return q<.16?0:+q.toFixed(2)})});W.push(x)});
  const uk=Object.fromEntries(Object.entries(F0.orang).map(([n,o])=>[n,{H:DF.warga[o.jadi]||1.4}]));
  const R=susun(teks,{tempat:DF.tempat,warga:Object.keys(DF.warga).filter(n=>n!=='utama'),suara:S,ukuran:uk});
  if(R.salah.length){console.error(R.salah.join('\n'));process.exit(2)}
  return {R,S,W,sd};
}
if(cmd==='plan'){const {R}=susunSuara(berkas,a1);console.log(JSON.stringify({durasi:R.durasi,frame:Math.round(R.durasi*24),kalimat:R.ucap.length}))}
else if(cmd==='frame'){
  const suaraDir=a1,i=+a2,n=+a3,dir=a4,{R,S}=susunSuara(berkas,suaraDir),m=Math.round(R.durasi*24);
  const sj=path.join(os.tmpdir(),'lukis-suara.json');fs.writeFileSync(sj,JSON.stringify(S));
  fs.mkdirSync(dir,{recursive:true});
  const r=spawnSync(process.execPath,[A+'/mesin.mjs','render',berkas,'/tmp/tidak-dipakai.mp4'],
    {stdio:'inherit',env:{...process.env,SUARAJS:sj,BISU:'1',TANPA_DIALOG:'1',BAGIAN:[i,n,path.resolve(dir),m].join(',')}});
  if(r.status)process.exit(r.status);
  const a=Math.floor(i*m/n),z=Math.floor((i+1)*m/n);
  for(let f=a;f<z;f++)if(!fs.existsSync(`${dir}/${String(f).padStart(5,'0')}.jpg`)){console.error('frame hilang',f);process.exit(3)}
  console.log('shard',i,'dari',n,'frame',a,'-',z-1,'total',m);
}
else if(cmd==='audio'){
  const {R,S,W,sd}=susunSuara(berkas,a1),out=path.resolve(a2);
  fs.mkdirSync(path.dirname(out),{recursive:true});
  const sj=path.join(os.tmpdir(),'lukis-suara.json');fs.writeFileSync(sj,JSON.stringify(S));
  const {campur}=await import('./campur.mjs');
  await campur(R,W,out,{berkas:path.resolve(berkas),mesin:A,env:{...process.env,SUARAJS:sj,BISU:'1',TANPA_DIALOG:'1'},dir:sd});
  console.log('audio campur jadi',out,R.durasi.toFixed(2),'detik');
}
else if(cmd==='join'){
  const dir=berkas,out=a1,wav=a2,srt=a3,total=+a4;
  if(!total){console.error('totalFrame wajib');process.exit(1)}
  const ada=new Set(fs.readdirSync(dir).filter(f=>/^\d+\.jpg$/.test(f)).map(f=>+f.slice(0,5)));
  const hilang=[];for(let f=0;f<total;f++)if(!ada.has(f))hilang.push(f);
  if(hilang.length){console.error(`CELAH FRAME: ${hilang.length} hilang dari ${total}, contoh ${hilang.slice(0,20).join(',')}`);process.exit(3)}
  for(const f of [wav,srt])if(!fs.existsSync(f)){console.error('tidak ada',f);process.exit(1)}
  fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});
  const srtAbs=path.resolve(srt).replace(/\\/g,'/').replace(/:/g,'\\:').replace(/'/g,"\\'");
  const vf=`subtitles='${srtAbs}':force_style='FontName=DejaVu Sans,FontSize=10,Outline=1,Shadow=0,MarginV=54,MarginL=12,MarginR=12'`;
  const args=['-y','-loglevel','error','-framerate','24','-i',dir+'/%05d.jpg','-i',wav,
    '-vf',vf,'-map','0:v','-map','1:a','-c:v','libx264','-preset','medium','-crf','17',
    '-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',String(total/24),'-movflags','+faststart',out];
  const r=spawnSync(ff,args,{stdio:'inherit'});if(r.status)process.exit(r.status);
  console.log(total,'frame + audio campur + subtitle jadi',out);
}
else{console.log('node shard.mjs plan|frame|audio|join ...');process.exit(1)}
