// node shard-laga.mjs K -> parameter render shard K dari 40. tugas.json: {mode:'cek',geser} satu frame kunci tiap shard; {mode:'penuh'} 240 frame
import fs from 'node:fs';const k=+process.argv[2],g=JSON.parse(fs.readFileSync(import.meta.dirname+'/tugas.json'));
if(g.mode=='cek'){const L=g.frame||Array.from({length:40},(_,i)=>i*6);console.log(k<L.length?`w=${g.w||540}&ss=2&bingkai=${L[k]}`:'KOSONG')}
else{const a=[];for(let p=k;p<120;p+=40)a.push(p*2,p*2+1);console.log(`w=1080&ss=2&bingkai=${a}`)}
