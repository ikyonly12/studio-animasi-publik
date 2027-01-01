// Data tokoh Vinil. Ubah ukuran, warna, muka di sini. Ukuran dalam satuan kepala dasar, kp = pembesar kepala.
import * as H from './kepala.js';
const kepTegas=(kep,rb,cr,mk,o)=>D=>[{n:'kepala',ops:kep(),b:{c:D.warna.kulit,s:'#b9788e',jenis:1,map:H.mukaTegas({kulit:D.warna.kulit,...o,...(D.ekspresi||{})}),mk},vox:.012},{n:'rambut',ops:rb(),b:{c:cr,s:'#4a4080',jenis:2},vox:.0125}];
export const UKURAN={paha:.72,betis:.65,mata:.36,lengan:.66,hasta:.62,bahu:.55,pinggul:.25,batang:1.10,leher:.0,turun:.20,kp:1.78,tangan:1.22,sepatu:1.36,sepatuGemuk:1.12,b:1};
const Kv=UKURAN;
export const TOKOH={hero:{K:Kv,warna:{jaket:'#2458d8',kaos:'#fff6e6',celana:'#22243e',kerah:'#ff4632',kulit:'#ffc296',sepatu:'#ff4632'},perban:1,kepala:kepTegas(H.kepalaVinil,H.rambutVinilHero,'#2a2146',[.50,.92,.04,.05],{jx:.205,ey:.44,w:.100,h:.135,mulut:'geram',my:.19,ms:.85,plester:[-.32,.22]})},rival:{K:{...Kv,b:1.16,bahu:.60,batang:1.18},warna:{jaket:'#e02c44',kaos:'#2a2036',celana:'#4a3a62',kerah:'#ffb52a',kulit:'#d98a58',sepatu:'#fff0d8'},kepala:kepTegas(H.kepalaVinil,H.rambutVinilRival,'#ffb82a',[.50,.92,.04,.05],{jx:.205,ey:.44,w:.095,h:.105,mulut:'seringai',my:.19,ms:.95,alis:'#8a4a10',iris:'#2a7aa8',at:.065})}};

const fase=[
 ['culun',.88,.48,'#6079b5','#dae7fa','takut',10],
 ['bangkit',.94,.51,'#3963bd','#f5ede2','marah',6],
 ['latihan',.98,.54,'#254784','#ff8051','sakit',3],
 ['petarung',1,.55,'#2458d8','#fff6e6','marah',0],
 ['jagoan',1.09,.59,'#183e92','#ffeab5','nyengir',-4]
]
fase.forEach(([id,b,bahu,jaket,kaos,emosi,tilt],n)=>{
 const hero=TOKOH.hero
 TOKOH[id]={...hero,K:{...Kv,b,bahu,batang:1.04+n*.032},
 warna:{...hero.warna,jaket,kaos},tilt,ekspresi:{emosi},
 kepala:d=>hero.kepala(d).map(p=>p.n==='rambut'?{...p,ops:H.fase(n)}:p)}
})
const geng=[
 ['jarum',.78,.46,1.35,1.56,1.14,'#3ca5a2','#14364c','#f5b782','marah'],
 ['benteng',1.39,.73,.98,1.82,1.24,'#de7423','#722339','#945336','tenang'],
 ['titan',1.46,.81,1.45,1.93,1.62,'#553585','#21213d','#ae6343','marah'],
 ['bos',.98,.54,1.03,1.63,1.01,'#302d4a','#d7e4f9','#ecb188','nyengir']
]
for(const [id,b,bahu,batang,kp,tangan,jaket,rambut,kulit,emosi] of geng){
 const l=id==='jarum'?1.15:id==='titan'?1.25:id==='benteng'?.91:.93
 TOKOH[id]={
 K:{...Kv,b,bahu,batang,kp,tangan,paha:.72*l,betis:.65*l,pinggul:.25*b,
 lengan:.66*l,hasta:.62*l,sepatu:1.36*Math.sqrt(l),sepatuGemuk:1.12*Math.sqrt(b)},
 warna:{...TOKOH.rival.warna,jaket,kulit,sepatu:jaket},ekspresi:{emosi},
 kepala:kepTegas(H.kepalaVinil,()=>H.potongan(id),rambut,[.50,.92,.04,.05],
 {jx:.207,ey:.44,w:.089,h:.116,my:.19,ms:.86,alis:'#311b30',siku:id==='titan'?.023:0})}
}

// Garment cut and contrasting sleeve color, kept separate from identity.
for (const [id,d] of Object.entries(TOKOH)) {
 const styles={
  hero:[1,'#2049ba'],rival:[2,'#a61e42'],jarum:[3,'#13283a'],benteng:[4,'#662741'],
  titan:[5,'#292339'],bos:[6,'#202033'],culun:[7,'#879ed0'],bangkit:[8,'#263e85'],
  latihan:[9,'#263455'],petarung:[1,'#2049ba'],jagoan:[10,'#eee8d5']
 }
 ;[d.cut,d.sleeve]=styles[id]
}
