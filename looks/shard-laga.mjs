// node shard-laga.mjs K -> parameter render shard K dari 40. tugas.json: {mode:'cek'} satu frame tiap shard; {mode:'penuh'} semua frame, tiap frame posenya sendiri
import fs from 'node:fs';const k=+process.argv[2],g=JSON.parse(fs.readFileSync(import.meta.dirname+'/tugas.json')),N=g.n||288;
if(process.argv[3]=='uji'){const a=[];for(let f=k;f<N;f+=40)a.push(f);console.log(a.join())}
else if(g.mode=='cek'){const L=g.frame||Array.from({length:40},(_,i)=>Math.round(i*(N-1)/39));const B=L.filter((_,i)=>i%40==k);console.log(B.length?`w=${g.w||540}&ss=2&bingkai=${B}`:'KOSONG')}
else{const a=[];for(let f=k;f<N;f+=40)a.push(f);console.log(`w=1080&ss=2&bingkai=${a}`)}
