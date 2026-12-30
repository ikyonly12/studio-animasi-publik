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
// WAV PCM murni JS (tanpa ffmpeg di job plan): dukung PCM16/24/32 + float32, resample linear ke 48k mono
const pcm=f=>{if(!/\.wav$/i.test(f)){const b=spawnSync(ff,['-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],{maxBuffer:2e9}).stdout;return new Float32Array(b.buffer,b.byteOffset,Math.floor(b.length/4)).slice()}
 const b=fs.readFileSync(f);let fmt=null,data=null;for(let o=12;o+8<=b.length;){const id=b.toString('ascii',o,o+4),sz=b.readUInt32LE(o+4);if(id==='fmt ')fmt={audio:b.readUInt16LE(o+8),ch:b.readUInt16LE(o+10),rate:b.readUInt32LE(o+12),bits:b.readUInt16LE(o+22)};if(id==='data')data=b.subarray(o+8,o+8+sz);o+=8+sz+(sz%2)}
 if(!fmt||!data)throw new Error('WAV tidak terbaca: '+f);const bps=fmt.bits/8,n=Math.floor(data.length/(bps*fmt.ch)),x=new Float32Array(n);
 for(let i=0;i<n;i++){let v=0;for(let c=0;c<fmt.ch;c++){const p=(i*fmt.ch+c)*bps;v+=fmt.audio===3?data.readFloatLE(p):fmt.bits===16?data.readInt16LE(p)/32768:fmt.bits===24?data.readIntLE(p,3)/8388608:data.readInt32LE(p)/2147483648}x[i]=v/fmt.ch}
 if(fmt.rate===48000)return x;const m=Math.round(n*48000/fmt.rate),y=new Float32Array(m);for(let i=0;i<m;i++){const q=i*fmt.rate/48000,j=Math.floor(q);y[i]=x[j]+(x[Math.min(n-1,j+1)]-x[j])*(q-j)}return y};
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
function rentangBerbobot(R,n=40){const m=Math.round(R.durasi*24),w=new Float64Array(m).fill(1);
  for(const mo of R.momen||[]){const a=Math.max(0,Math.floor((mo.t0??mo.t??0)*24)),z=Math.min(m,Math.ceil((mo.t1??(mo.t??0)+1)*24));for(let f=a;f<z;f++)w[f]+=.35}
  const total=w.reduce((x,y)=>x+y,0),out=[];let f=0,acc=0;
  for(let i=0;i<n;i++){const target=total*(i+1)/n;let z=f;while(z<m-(n-i-1)&&acc+w[z]<=target){acc+=w[z];z++}if(z===f&&f<m){acc+=w[f];z=f+1}out.push([f,z]);f=z}
  out[n-1][1]=m;return out}
if(cmd==='plan'){const {R,S}=susunSuara(berkas,a1);const dir=process.env.PLAN_DIR;const rentang=rentangBerbobot(R,40);
  if(dir){fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/suara.json',JSON.stringify(S));fs.writeFileSync(dir+'/rentang.json',JSON.stringify(rentang))}
  console.log(JSON.stringify({durasi:R.durasi,frame:Math.round(R.durasi*24),kalimat:R.ucap.length,rentang}))}
else if(cmd==='frame'){
  const suaraDir=a1,i=+a2,n=+a3,dir=a4;
  let m,sj=process.env.SUARAJS;
  if(sj&&fs.existsSync(sj)&&process.env.TOTAL_FRAME){m=+process.env.TOTAL_FRAME}
  else{const {R,S}=susunSuara(berkas,suaraDir);m=Math.round(R.durasi*24);sj=path.join(os.tmpdir(),'lukis-suara.json');fs.writeFileSync(sj,JSON.stringify(S))}
  fs.mkdirSync(dir,{recursive:true});
  let a=Math.floor(i*m/n),z=Math.floor((i+1)*m/n),rentang='';
  if(process.env.RENTANG&&fs.existsSync(process.env.RENTANG)){const rr=JSON.parse(fs.readFileSync(process.env.RENTANG,'utf8'));if(rr[i]){[a,z]=rr[i];rentang=a+':'+z}}
  const r=spawnSync(process.execPath,[A+'/mesin.mjs','render',berkas,'/tmp/tidak-dipakai.mp4'],
    {stdio:'inherit',env:{...process.env,SUARAJS:sj,BISU:'1',TANPA_DIALOG:'1',BAGIAN:rentang?[0,1,path.resolve(dir),m,rentang].join(','):[i,n,path.resolve(dir),m].join(',')}});
  if(r.status)process.exit(r.status);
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
  const dir=berkas,out=a1,wav=a2,srt=a3,total=+a4,targetSisi=+process.argv[8]||0;
  if(!total){console.error('totalFrame wajib');process.exit(1)}
  const ada=new Set(fs.readdirSync(dir).filter(f=>/^\d+\.jpg$/.test(f)).map(f=>+f.slice(0,5)));
  const hilang=[];for(let f=0;f<total;f++)if(!ada.has(f))hilang.push(f);
  if(hilang.length){console.error(`CELAH FRAME: ${hilang.length} hilang dari ${total}, contoh ${hilang.slice(0,20).join(',')}`);process.exit(3)}
  for(const f of [wav,srt])if(!fs.existsSync(f)){console.error('tidak ada',f);process.exit(1)}
  fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});
  const srtAbs=path.resolve(srt).replace(/\\/g,'/').replace(/:/g,'\\:').replace(/'/g,"\\'");
  const sub=`subtitles='${srtAbs}':force_style='FontName=DejaVu Sans,FontSize=10,Outline=1,Shadow=0,MarginV=54,MarginL=12,MarginR=12'`;
  const vf=targetSisi?`scale=-2:${targetSisi}:flags=lanczos,`+sub:sub;
  const args=['-y','-loglevel','error','-framerate','24','-i',dir+'/%05d.jpg','-i',wav,
    '-vf',vf,'-map','0:v','-map','1:a','-c:v','libx264','-preset','medium','-crf','17',
    '-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',String(total/24),'-movflags','+faststart',out];
  const r=spawnSync(ff,args,{stdio:'inherit'});if(r.status)process.exit(r.status);
  console.log(total,'frame + audio campur + subtitle jadi',out);
}
else{console.log('node shard.mjs plan|frame|audio|join ...');process.exit(1)}
