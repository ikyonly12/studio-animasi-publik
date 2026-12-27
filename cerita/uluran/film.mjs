// Dirancang dari naskah.md dan arahan.json. Bukan pola untuk film lain.
import mulut from './mulut.mjs';
const WIRA={rambut:'kribo',seed:21,warnaRambut:'#2c2233',alis:'#201826',warna:'#e9e3d2',celana:'#56627f',sepatu:'#f1e7d2',kulit:'#a9683f',seragam:{jaket:'hoodie',buka:.5},wajah:{rahang:1.0,dagu:1.0},raut:{lid:[.5,.8],ay:[.07,.07],mulut:'datar'}};
const LARAS={rambut:'panjang',seed:9,warnaRambut:'#3a1f2a',alis:'#2a141d',warna:'#2f7f8c',celana:'#3a3a58',sepatu:'#d8433a',kulit:'#d79b70',seragam:{jaket:'blazer',buka:.8},wajah:{rahang:.85,dagu:.8},raut:{lid:[.8,.9],ay:[.06,.075],ta:.024,mulut:'datar',iris:'#5a6a3a',iris2:'#b0c080'}};
const duduk={kL:[.55,0,.50,-8,0],kR:[.40,0,-.42,8,0]};
const G_WIRA=[
 [0,'s',{pel:[-1.55,.150,0],put:[-10,0,0],dada:[20,0,4],kep:[22,8,4],...duduk,tL:[.25,-.95,1.55],tR:[-.25,-1.0,1.5],sL:[1,-.3,-.2],sR:[-1,-.3,-.2],jL:'santai',jR:'santai'}],
 [2.4,'s',{dada:[18,0,4],kep:[18,8,4]}],[2.9,'d',{dada:[10,4,2],kep:[-14,14,0]}],[3.6,'s',{dada:[10,4,2],kep:[-14,14,0]}],
 [4.05,'d',{dada:[16,-14,2],kep:[12,-34,6]}],[4.75,'s',{dada:[16,-12,2],kep:[12,-30,6]}],[5.15,'d',{dada:[10,6,0],kep:[-6,14,0]}],
 [5.5,'s',{pel:[-1.55,.150,0],put:[-10,0,0],dada:[14,18,0],kep:[-10,0,0],tR:[-.1,.0,2.2],tL:[.3,-1.0,1.5],...duduk}],
 [6.1,'s',{pel:[-1.35,.19,0],put:[14,0,0],dada:[24,16,0],kep:[-20,0,0],tL:[.6,-1.7,.9]}],
 [6.7,'s',{pel:[-.45,.55,0],put:[24,0,0],dada:[22,14,0],kep:[-24,0,0],tR:[-.1,-.5,2.0]}],
 [7.3,'d',{pel:[.12,1.04,.02],put:[4,0,0],dada:[6,6,0],kep:[-2,0,0],tL:[.4,-2.05,.3],tR:[-.2,-1.3,1.4],sL:[.7,0,-1]}],
 [10,'s',{pel:[.14,1.04,.02],put:[2,0,0],dada:[2,2,0],kep:[2,0,0],tR:[-.42,-2.03,.3],sR:[-.7,0,-1]}]];
const jl=(x,z,y=0)=>[x,y,z,0,y?14:0];
const G_LARAS=[
 [0,'s',{pel:[5.78,1.04,0],put:[3,0,0],dada:[4,0,0],kep:[-2,0,0],kL:jl(6.08,-.38),kR:jl(5.28,.38),tL:[.4,-2.0,-.2],tR:[-.4,-1.95,.5],sL:[.7,0,-1],sR:[-.7,0,-1],jL:'santai',jR:'santai'}],
 [.45,'s',{pel:[4.88,1.05,0],kL:jl(5.08,-.38,.35),kR:jl(5.28,.38),tL:[.4,-2.0,.2],tR:[-.4,-2.0,.1]}],
 [.75,'s',{pel:[4.28,1.04,0],kL:jl(3.98,-.38),kR:jl(5.28,.38),tL:[.4,-1.95,.5],tR:[-.4,-2.0,-.2]}],
 [1.15,'s',{pel:[3.58,1.05,0],kL:jl(3.98,-.38),kR:jl(3.68,.38,.35)}],
 [1.45,'s',{pel:[2.98,1.04,0],kL:jl(3.98,-.38),kR:jl(2.58,.38),tL:[.4,-2.0,-.1],tR:[-.4,-1.95,.4]}],
 [1.70,'s',{kL:jl(3.4,-.40,.3),kR:jl(2.58,.38)}],
 [1.95,'s',{pel:[2.73,1.04,0],kL:jl(2.93,-.42),kR:jl(2.58,.38),kep:[14,0,0],tL:[.4,-2.05,.2],tR:[-.4,-2.05,.2]}],
 [2.35,'s',{pel:[2.73,1.04,0],put:[4,0,0],dada:[6,0,0],kep:[14,0,0],tR:[-.4,-2.0,.3]}],
 [2.75,'d',{pel:[2.58,.93,0],put:[16,0,0],dada:[16,-12,0],kep:[2,8,0],tR:[-.2,-1.35,2.0],sR:[-1,-.4,-.3],jR:'buka'}],
 [4.8,'s',{pel:[2.58,.93,0],put:[16,0,0],dada:[17,-12,0],kep:[4,8,0],tR:[-.2,-1.38,1.98]}],
 [5.5,'s',{pel:[2.53,.90,0],put:[20,0,0],dada:[18,-14,0],kep:[2,8,0],tR:[-.2,-1.40,2.05],kL:jl(2.93,-.42),kR:jl(2.58,.38),jR:'genggam'}],
 [6.1,'s',{pel:[2.83,.85,0],put:[2,0,0],dada:[6,-10,0],kep:[10,6,0],kL:jl(2.93,-.42),tR:[-.2,-1.75,1.65],tL:[.7,-1.5,-.5]}],
 [6.7,'s',{pel:[3.00,.88,0],put:[-6,0,0],dada:[0,-8,0],kep:[10,4,0],tR:[-.2,-1.7,1.6]}],
 [7.3,'d',{pel:[2.76,1.04,0],put:[1,0,0],dada:[2,-4,0],kep:[0,0,0],tR:[-.25,-1.6,1.5],tL:[.4,-2.05,.2]}],
 [10,'s',{pel:[2.74,1.04,0],put:[1,0,0],dada:[1,-2,0],kep:[2,0,0],tR:[-.4,-2.0,.4]}]];
function dunia(D){const{M,kt,tb,tanah,pagarKawat,kabel,rumah,pohon,add,THREE,r}=D;
 tanah(70,60,M({c:'#c9b79a',c2:'#8f7a86',tp:11,sk:.4}),-10);
 // kotak semen tempat bersandar, pintu tangga, tandon, pagar rendah
 kt(2.6,3.6,4.2,M({c:'#b9a7a0',c2:'#7a6076',tp:12,sk:.6}),-3.75,0,-.4);kt(3,.35,4.6,'#8d7c84',-3.75,3.6,-.4);
 kt(10,11,7,M({c:'#e2b98e',c2:'#b5513b',tp:12,sk:.5}),-12,0,-11);kt(3,7.6,.3,'#2f7d78',-10.4,0,-7.4);kt(11,.7,8,'#c4502f',-12,11,-11);
 for(const x of[7.5,11.5]){tb(1.7,1.7,3.6,'#e88a2e',x,5.4,-12);tb(.5,1.75,.7,'#c86f22',x,7.5,-12);for(const s of[-1,1])kt(.3,3.6,.3,'#4a3a52',x+s*1.1,0,-12)}
 kt(60,1.5,.9,M({c:'#d9c6ae',c2:'#8f7a86',tp:12,sk:.6}),0,0,-16);pagarKawat(56,5,0,1.5,-16);
 kabel([-12,12,-9],[14,10,-13],2.4);for(const[x,c]of[[-6,'#e2483d'],[-2,'#f3e6c8'],[2.4,'#2fa7a0']])kt(1.7,2.2,.08,c,x,8.0,-10.2,0,0,.05);
 for(let i=0;i<9;i++)rumah(-26+i*6.6,-9+r()*5,-30-r()*16,7,9,['#d8a184','#8fb0c0','#e2c48e','#a8b98a'][i%4],['#c4502f','#a83e36','#8f3448'][i%3],0);pohon(-19,-21,1.1);pohon(17,-22,1.2);
 // kertas ujian: awalnya menghadap penonton, di akhir terinjak bayangan mereka berdua
 kt(1.5,.05,1.1,'#fff8e6',.9,.02,1.9,.35);for(let i=0;i<3;i++)kt(.9,.03,.07,'#8a90a8',.8,.07,1.65+i*.2,.35);kt(.34,.04,.3,'#d8231c',1.35,.07,1.75,.35)}
export default{id:'uluran',detik:10,cahaya:'siang',dunia,
 tokoh:{WIRA:{rupa:WIRA,arah:72,tubuh:{s:.96}},LARAS:{rupa:LARAS,arah:-72,tubuh:{s:.95,bahu:.88,tebal:.88}}},
 gerak:{WIRA:G_WIRA,LARAS:G_LARAS},
 kontak:[{a:'WIRA',c:'R',b:'LARAS',ke:'wrR',t:[5.05,5.5,8.3,9.0],cengkeram:1,tekan:.02}],
 raut:{WIRA:[[0,{dari:'sedih'}],[2.9,'tenang'],[4.0,{dari:'geram',lid:[.3,.75]}],[5.15,{mulut:'datar',lid:[1.0,1.05],ay:[.09,.07]}],[7.4,{mulut:'datar',lid:[.9,1],ay:[.08,.07]}],[8.6,'senyum']],LARAS:[[0,'tenang'],[6.0,'geram'],[7.2,'tenang'],[8.2,'senyum']]},
 dialog:[{n:'LARAS',t:[2.75,3.25],teks:'Naik.',berkas:'naik.wav',...mulut[0]}],
 napas:{WIRA:[[0,2.6,1.4],[7.3,1.4,1.6]]},
 shot:[
  {t:[0,2.05],subjek:'WIRA',mata:'LARAS',p:[[2.2,2.6,12.6],[2.0,2.7,12.0]],l:[[.35,3.1,0],[.75,3.5,0]],f:[44,44]},
  {t:[2.05,3.4],ikut:'LARAS',p:[[-1.9,-2.0,4.5],[-1.75,-1.8,3.9]],l:[[.05,-.95,0],[-.10,-.95,0]],f:[42,41]},
  {t:[3.4,5.2],ikut:'WIRA',p:[[1.7,.35,3.7],[1.4,.25,2.9]],l:[[-.02,-.25,0],[-.02,-.15,0]],f:[40,38]},
  {t:[5.2,7.2],subjek:'WIRA',p:[[.8,1.5,11.6],[1.2,2.4,11.6]],l:[[.45,3.1,0],[1.45,3.9,0]],f:[43,43]},
  {t:[7.2,10],subjek:'WIRA',p:[[-3.6,5.3,6.9],[-2.9,5.5,6.6]],l:[[1.15,5.2,0],[1.15,5.3,0]],f:[44,42],muka:0}],
 suara:{ruang:'luar',gema:.12,musik:[{t:[5.5,10],nada:[196,246.9,293.7,392],kuat:.10,masuk:1.6,keluar:1.2,naik:1}],bunyi:[{t:.75,jenis:'tapak',kuat:.35,pan:.6},{t:1.45,jenis:'tapak',kuat:.42,pan:.4},{t:1.95,jenis:'tapak',kuat:.35,pan:.35},{t:2.5,jenis:'kain',kuat:.3,pan:.3},{t:4.05,jenis:'kain',kuat:.3,lama:.35,pan:-.2},{t:4.2,jenis:'napas',kuat:.5,lama:.7,pan:-.2},{t:6.1,jenis:'kain',kuat:.45,lama:.8},{t:6.6,jenis:'seret',kuat:.25,lama:.35},{t:7.25,jenis:'tapak',kuat:.4}]}};
