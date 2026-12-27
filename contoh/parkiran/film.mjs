// Adegan uji penyusun koreografi: tidak ada satu pun kunci pose yang ditulis tangan
const DIMAS={rambut:'panjang',seed:31,warnaRambut:'#201a2c',alis:'#17121f',warna:'#d98a2b',celana:'#3c4668',sepatu:'#f1e7d2',kulit:'#c98a5c',seragam:{jaket:'hoodie',buka:.7},wajah:{rahang:.92,dagu:.85},raut:{plester:1,lid:[.5,.95],ay:[.05,.09],mulut:'datar'}};
const BAGAS={rambut:'cepak',seed:17,warnaRambut:'#2b1c2c',alis:'#24141f',warna:'#4b3f5e',celana:'#2f3a3a',sepatu:'#2a2436',kulit:'#9c5f3d',seragam:{jaket:'gakuran',buka:.5},wajah:{rahang:1.4,dagu:1.6},raut:{lid:[.42,.72],ay:[.03,.07],ta:.034,mulut:'datar',jenggot:1}};
function dunia(D){const{M,kt,tb,tanah,motor,papan,kabel,rumah,r,add,THREE}=D;tanah(70,60,M({c:'#8a7d86',c2:'#4a3a56',tp:11,sk:.42}),-10);for(let i=-3;i<4;i++)kt(.22,.04,6,'#e9dcc0',i*4.6,.0,-7);
 kt(50,9,2,M({c:'#c98f6a',c2:'#7a3f3a',tp:12,sk:.5}),0,0,-14);kt(50,.8,3,'#7d3a34',0,9,-14);for(const[x,c]of[[-9,'#2f7d78'],[0,'#b5482f'],[9,'#39568f']]){kt(6.4,6.2,.3,M({c,c2:'#241a30',tp:3,sk:1}),x,0,-12.9);kt(7,.5,2.4,M({c,c2:'#f3e2bd',tp:21}),x,6.8,-12,0,.25)}papan('PASAR|SENTOSA','#f0dfb2','#a8322a',6,2.6,0,11.2,-12.8,0,0);
 motor(-7.2,-8.4,1.3,'#b5313a');motor(-4.4,-9,1.45,'#2a66a8');kabel([-16,16,-13],[16,14,-13],2.6);for(const x of[-16,16]){tb(.26,.34,20,'#4a3a52',x,10,-13)}for(let i=0;i<8;i++)rumah(-24+i*7,3+r()*4,-26-r()*14,7,8,['#b98a86','#8f7a9c','#c49a78'][i%3],['#8f3448','#a83e36'][i%2],1)}
const ketuk=[
 {t:.45,a:'BAGAS',aksi:'pegang',anggota:'tanganR',ke:'kerah',lama:.95,niat:'menagih dengan memperkecil badan Dimas',unggul:'BAGAS'},
 {t:1.62,a:'DIMAS',aksi:'serang',anggota:'tanganL',ke:'wrR',lintasan:'samping',tenaga:.4,hasil:'kena',akibat:'goyah',mundur:0,jarak:2.6,niat:'melepaskan diri tanpa mau berkelahi',unggul:'DIMAS'},
 {t:2.5,a:'BAGAS',aksi:'serang',jarak:3.15,anggota:'tanganR',ke:'pipiL',lintasan:'samping',tenaga:1.4,hasil:'luput',hindar:[.3,1,.2],niat:'menghukum karena ditepis',unggul:'DIMAS'},
 {t:3.5,a:'BAGAS',aksi:'serang',jarak:3.16,anggota:'tanganL',ke:'perut',lintasan:'naik',tenaga:1.2,hasil:'kena',akibat:'lutut',niat:'membungkam sebelum Dimas berdiri tegak',unggul:'BAGAS'},
 {t:4.9,a:'DIMAS',aksi:'bangkit',lama:.8,sikap:'siaga',niat:'menolak tetap di bawah',unggul:'seimbang'},
 {t:5.8,a:'DIMAS',aksi:'pindah',putar:-40,jarak:3.4,lama:.62,niat:'mencari sisi yang tidak dijaga'},
 {t:6.95,a:'DIMAS',aksi:'serang',anggota:'kakiR',ke:'pahaL',lintasan:'samping',tenaga:.9,hasil:'kena',akibat:'goyah',mundur:.35,niat:'mengambil tumpuan orang yang lebih berat',unggul:'DIMAS'},
 {t:8.0,a:'DIMAS',aksi:'serang',ruang:'tumpukan keranjang di belakang Bagas',anggota:'kakiR',ke:'ulu',lintasan:'lurus',tenaga:2,hasil:'kena',akibat:'jatuh',lempar:3.6,niat:'mengakhiri supaya tidak perlu diulang besok',unggul:'DIMAS'},
 {t:9.6,a:'DIMAS',aksi:'sikap',sikap:'santai',lama:.6,niat:'menahan diri untuk tidak merayakan'},
 {t:10.4,a:'DIMAS',aksi:'sikap',sikap:'santai',lama:.35,o:{tR:[.12,-.75,.75],sR:[-1,-.5,.1],jR:'genggam',kep:[10,0,0]},niat:'merapikan harga diri, bukan baju'}];
export default{id:'parkiran',detik:12,cahaya:'senja',dunia,
 tokoh:{DIMAS:{rupa:DIMAS,arah:78,tubuh:{s:.94}},BAGAS:{rupa:BAGAS,arah:-78,tubuh:{s:1.06,bahu:1.16,tebal:1.22,tangan:1.2}}},
 koreo:{mulai:{DIMAS:{x:-1.35,sikap:'santai'},BAGAS:{x:1.35,sikap:'angkuh'}},ketuk},
 raut:{DIMAS:[[0,'kaget'],[1.1,'geram'],[2.1,'kaget'],[2.7,'geram'],[3.34,'sakit'],[4.5,'geram'],[6.8,'teriak'],[7.3,'geram'],[7.8,'teriak'],[8.6,'geram'],[9.8,'tenang']],BAGAS:[[0,'seringai'],[1.62,'kaget'],[1.9,'geram'],[2.3,'teriak'],[2.7,'geram'],[3.2,'teriak'],[3.8,'seringai'],[6.95,'sakit'],[7.4,'geram'],[8.0,'kaget'],[8.7,'sakit']]},
 lambat:[[7.93,7.995,.5],[8.16,8.42,.5]],
 rapuh:{t:8.42,sejak:-1,oleh:'BAGAS',u:1.2,letak:[[5.9,0,2.4],[6.0,0,3.8],[7.2,0,3.0],[5.95,1.2,3.0],[7.1,1.2,3.9]],pusat:[5.2,2.4,2.4],dorong:[2.4,2.4,1.4],warna:['#d9a441','#c98a3a','#e0b45e','#a8702f']},
 guncang:[[8.42,.6]],benturan:[{t:8.42,g:1.1,p:[5.8,1.8,3]}],debu:[0,1,2,3].map(i=>({t:8.42+.02*i,p:[5.6+i*.5,2.4+(i%2)*1.2],lama:.9,k:1.2,arah:.5})),
 shot:[
  {t:[0,1.45],subjek:'DIMAS',p:[[2.4,3.9,9.8],[1.9,4.3,8.4]],l:[[.1,4.4,0],[0,4.7,0]],f:[42,40]},
  {t:[1.45,2.2],subjek:'BAGAS',mata:'DIMAS',p:[[-2.6,4.6,8.4],[-2.3,4.7,7.8]],l:[[.1,4.9,0],[.1,4.8,0]],f:[42,41],r:[-3,-5]},
  {t:[2.2,3.12],subjek:'DIMAS',p:[[1.6,3.0,10.8],[1.4,2.4,10.0]],l:[[.1,3.9,0],[0,3.5,0]],f:[43,42],r:[3,-4]},
  {t:[3.12,4.15],ps:[0,0,0],subjek:'DIMAS',p:[[5.6,2.7,7.6],[5.0,2.3,6.9]],l:[[.3,4.3,0],[.0,3.7,0]],f:[45,43],r:[-4,4]},
  {t:[4.15,5.15],ikut:'DIMAS',p:[[2.3,-.6,3.1],[1.9,-.45,2.5]],l:[[0,-.2,0],[0,-.1,0]],f:[40,38]},
  {t:[5.15,6.65],ps:[0,0,0],subjek:'DIMAS',p:[[2.4,6.3,12.4],[1.97,6.1,10.6]],l:[[-.1,4.2,-.4],[-.1,4.6,-.4]],f:[43,43]},
  {t:[6.65,7.55],ps:[0,0,0],subjek:'DIMAS',p:[[-1.0,2.3,6.9],[-.7,2.5,6.0]],l:[[.35,4.4,-1.2],[.35,4.5,-1.2]],f:[45,44],r:[-5,5]},
  {t:[7.55,9.0],ps:[0,0,0],subjek:'DIMAS',mata:'BAGAS',p:[[2.4,4.9,12.6],[3.4,5.6,16.6]],l:[[1.3,4.1,0],[3.5,3.0,1.0]],f:[43,43]},
  {t:[9.0,11.23],ps:[0,0,0],subjek:'DIMAS',p:[[1.9,5.0,2.9],[1.36,5.03,1.93]],l:[[-.15,5.55,-1.6],[-.23,5.6,-1.65]],f:[41,39]}],
 suara:{ruang:'luar',gema:.2,musik:[{t:[0,3.4],nada:[55,82.4,110],kuat:.14,denyut:84,naik:1,keluar:.15},{t:[4.9,7.95],nada:[65.4,98,130.8],kuat:.16,denyut:126,naik:1,keluar:.06}],hening:[[3.42,3.5]],bunyi:[{t:3.95,jenis:'jatuh',kuat:.35},{t:4.2,jenis:'napas',kuat:.7,lama:.6},{t:5.0,jenis:'kain',kuat:.4,lama:.5},{t:5.0,jenis:'seret',kuat:.25},...[8.42,8.45,8.49,8.55,8.63,8.74,8.9,9.05].map((t,i)=>({t,jenis:'kayu',f:240+i*70,kuat:.6-i*.06,pan:.4})),{t:8.42,jenis:'jatuh',kuat:.8,pan:.3},{t:9.5,jenis:'napas',kuat:.6,lama:.7},{t:10.5,jenis:'kain',kuat:.45,lama:.35}]}};
