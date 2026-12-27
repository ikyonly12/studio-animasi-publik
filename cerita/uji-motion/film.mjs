// Uji motion: ancang, terulur, squash, jeda + getar, terseret, melayang, mendarat. Bukan episode.
import {TAHAP} from '../desain/rupa.mjs';import {KELASAN} from '../desain/rupa.mjs';
const J=TAHAP[3],L={...KELASAN[3].rupa,rambut:'jambul',seed:8,warnaRambut:'#d9a03a',alis:'#8a5a1c',warna:'#8c2f3c',kerah:'#a8404c',kaos:'#2a2733',celana:'#33304e',sepatu:'#f1e7d2',seragam:{jaket:'hoodie',buka:.9,celana:[.38,.33,.30,.21]},raut:{iris:'#3f7a68',iris2:'#8fd0a8',lid:[.5,.7]},wajah:{rahang:1.25,dagu:1.3}};
const dunia=D=>{const{M,kt,tb,tanah,pohon,rumah,kota,kabel,r}=D;tanah(80,70,M({c:'#8f7f74',c2:'#463a58',tp:11,sk:.4}),-6);kt(60,4.2,.6,M({c:'#b9a184',c2:'#6a5470',tp:2,sk:.5}),0,0,-9);kt(60,.5,.9,'#7a4a3e',0,4.2,-9);for(let i=0;i<6;i++)rumah(-26+i*10,5+r()*4,-22-r()*6,7,8,['#8c7f8e','#a08c7c'][i%2],['#7a3a3e','#5e2f48'][i%2],1);pohon(11,-12,1.1);kabel([-24,19,-13],[22,17,-14],3)};
export default{id:'uji-motion',detik:9,cahaya:'senja',dunia,
 tokoh:{RAKIT:{kelas:'kekar',rupa:J.rupa,seragam:J.rupa.seragam,arah:90,tubuh:{s:.95}},LAWAN:{kelas:'atletis',rupa:L,seragam:L.seragam,arah:-90,tubuh:{s:.97}}},
 koreo:{mulai:{RAKIT:{x:-1.75,sikap:'siaga'},LAWAN:{x:1.75,sikap:'siaga'}},ketuk:[
  {t:1.0,a:'RAKIT',aksi:'serang',anggota:'tanganR',lintasan:'samping',ke:'pipiL',tenaga:1.1,hasil:'kena',akibat:'goyah',niat:'membuka',unggul:'RAKIT'},
  {t:2.9,a:'RAKIT',aksi:'pindah',jarak:3.2,lama:.5,niat:'mengejar',unggul:'RAKIT'},
  {t:3.9,a:'RAKIT',aksi:'serang',anggota:'kakiR',lintasan:'lurus',ke:'ulu',tenaga:1.3,hasil:'kena',akibat:'seret',niat:'mendorong keluar',unggul:'RAKIT'},
  {t:5.4,a:'RAKIT',aksi:'pindah',jarak:3.3,lama:.6,lari:1,niat:'menutup jarak',unggul:'RAKIT'},
  {t:6.6,a:'RAKIT',aksi:'serang',anggota:'tanganR',lintasan:'naik',ke:'dagu',tenaga:1.5,hasil:'kena',akibat:'jatuh',lambat:1,niat:'menyudahi',unggul:'RAKIT'}]},
 raut:{RAKIT:[[0,'geram'],[3.8,'teriak'],[4.6,'geram'],[6.4,'teriak'],[7.2,'geram']],LAWAN:[[0,'seringai'],[1.0,'sakit'],[2.0,'geram'],[3.9,'sakit'],[5,'kaget'],[6.6,'sakit']]},
 shot:[{t:[0,3.2],subjek:'RAKIT',muka:0,p:[[.8,4.6,13],[.9,4.6,12.6]],l:[[.1,4.3,0],[.4,4.3,0]],f:[42,42]},{t:[3.2,5.6],subjek:'LAWAN',p:[[-4.4,4.2,13.5],[-3.0,4.0,14]],l:[[1.0,3.9,0],[2.6,3.8,0]],f:[42,42]},{t:[5.6,9],subjek:'LAWAN',p:[[2.0,2.8,15.5],[4.0,2.8,17]],l:[[3.6,4.4,0],[6.2,3.4,0]],f:[46,46]}]};
