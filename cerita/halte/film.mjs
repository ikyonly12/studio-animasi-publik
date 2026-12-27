// Dirancang dari naskah.md: adik menahan kakak. Kekuatan adik ada di dekatnya, bukan di tenaganya.
const TEGAR={rambut:'sisir',seed:44,warnaRambut:'#33241f',alis:'#241815',warna:'#e6dcc4',celana:'#3a4256',sepatu:'#2b2734',kulit:'#c08158',seragam:{jaket:'blazer',buka:.4},wajah:{rahang:1.15,dagu:1.1},raut:{lid:[.46,.76],ay:[.04,.08],mulut:'datar'}};
const NILA={rambut:'panjang',seed:52,warnaRambut:'#2a1c30',alis:'#1e1424',warna:'#f0e4cc',celana:'#5a4a72',sepatu:'#e8d8c0',kulit:'#d39a6e',seragam:{jaket:'hoodie',buka:.3},wajah:{rahang:.85,dagu:.85,lebar:.95},raut:{lid:[.5,.9],ay:[.09,.04],mulut:'datar'}};
function dunia(D){const{M,kt,tb,tanah,pohon,kabel,papan,rumah,kota,r}=D;
 tanah(70,60,M({c:'#5c6a78',c2:'#2a2e48',tp:11,sk:.4}),-8);
 kt(16,.5,6,M({c:'#8a8f94',c2:'#4c4a62',tp:2}),-5,-.05,-6.5);                     // lantai halte
 kt(17,.5,7,M({c:'#c8553a',c2:'#5e2438',tp:3}),-5,11,-6.5,0,0,.02);              // atap: tempat pulang
 for(const x of[-12.4,2.4])tb(.22,.26,11,'#3d4a58',x,5.5,-4);
 kt(14.5,7,.25,M({c:'#7fa39c',c2:'#3d5662',tp:2,sk:.6}),-5,5.4,-9.3);kt(8,.4,1.8,'#a8683c',-6,2.1,-8);
 kt(6,.35,.7,M({c:'#ffe2a0',em:1.5}),-5,10.5,-5.4);papan('HALTE MAWAR','#f0dfb2','#7a2a3a',6.4,1.5,-5,12.2,-2.8);
 pohon(12,-10,1.2);kabel([-20,17,-12],[18,15,-13],3);
 for(let i=0;i<7;i++)rumah(-24+i*8,4+r()*4,-24-r()*10,7,8,['#6c7f8e','#7a6c8c'][i%2],['#5e2f48','#7a3a3e'][i%2],1)}
const baru={
 // tenaga dari bahu yang berbalik: lengan ditarik ke badan, bukan memukul
 sentak(q,s,A){const l=A.lawan(s.n);s.th=A.hadap(s,l);A.kunci(s.n,q.t-.22,'s',{...A.badan(s,{condong:8,putar:14}),tL:[.1,-1.5,.9],jL:'kepal'});A.kunci(s.n,q.t+.12,'a',{...A.badan(s,{condong:-5,putar:-34}),tL:[.75,-1.0,-.35],sL:[1,-.4,-.8]});A.kunci(s.n,q.t+.6,'s',{...A.badan(s,{putar:-8}),...A.jaga(s)});A.desau?.(q.t);s.bebas=q.t+.6},
 // tenaga dari tumit: badan kecil jatuh ke depan, dua telapak menahan
 dorong(q,s,A){const l=A.lawan(s.n),h=A.hadap(s,l),a=h*Math.PI/180;s.th=h;A.kunci(s.n,q.t-.28,'s',{...A.badan(s,{condong:-5,dh:-.03}),tL:[.1,-.55,.75],tR:[-.1,-.55,.75],jL:'buka',jR:'buka'});A.kunci(s.n,q.t,'a',{...A.badan(s,{condong:11,dx:Math.sin(a)*.05,dz:Math.cos(a)*.05}),tL:[-.05,-.35,1.9],tR:[.05,-.35,1.9],sL:[.8,-.8,-.3],sR:[-.8,-.8,-.3]});A.kunci(s.n,q.t+.6,'s',{...A.badan(s,{condong:4}),tL:[.05,-1.2,1.1],tR:[-.05,-1.2,1.1]});for(const c of['L','R'])A.kontak.push({a:s.n,c,b:l.n,ke:c=='L'?'tapakKanan':'tapakKiri',t:[q.t-.2,q.t,q.t+.06,q.t+.25],tekan:0,...(c=='L'?{hantam:.5,stop:.05}:{})});s.bebas=q.t+.65;A.reaksi(l,{t:q.t,ke:'dada',tenaga:.9,dari:s,akibat:'goyah',mundur:1.3})}};
export default{id:'halte',titik:{tapakKanan:{di:'dada',p:[-.24,.72,.44]},tapakKiri:{di:'dada',p:[.24,.72,.44]}},detik:7.5,cahaya:'hujan',hujan:1,pantul:1,dunia,
 lampu:[[-5,9.6,-3,1,.78,.42,12]],
 tokoh:{TEGAR:{rupa:TEGAR,arah:90,tubuh:{s:1.04,bahu:1.1}},NILA:{rupa:NILA,arah:-90,tubuh:{s:.88,bahu:.86,tebal:.86,tangan:.92}}},
 koreo:{mulai:{TEGAR:{x:-4.1,sikap:'santai'},NILA:{x:1.5,sikap:'santai'}},baru,ketuk:[
  {t:.02,a:'TEGAR',aksi:'pindah',ke:[-1.5,0],lama:.85,niat:'mendatangi suara tawuran'},
  {t:1.12,a:'NILA',aksi:'pegang',anggota:'tanganR',ke:'wrL',lama:.8,niat:'menahan kakaknya tanpa berani memohon',unggul:'NILA'},
  {t:2.15,a:'TEGAR',aksi:'sentak',niat:'membuktikan ia tidak bisa ditahan anak kecil',unggul:'TEGAR'},
  {t:3.75,a:'NILA',aksi:'dorong',niat:'mengembalikan kakaknya ke tempat pulang',unggul:'NILA',ruang:'lampu halte di belakang Tegar'},
  {t:5.5,a:'TEGAR',aksi:'sikap',sikap:'santai',lama:.7,o:{jL:'buka',jR:'buka',kep:[14,0,0]},niat:'menyerah kepada orang yang benar',unggul:'seimbang'}]},
 raut:{TEGAR:[[0,'geram'],[.8,'kaget'],[1.3,'geram'],[2.0,'teriak'],[2.6,'geram'],[3.72,'kaget'],[4.8,'sedih']],NILA:[[0,'takut'],[.7,'geram'],[2.15,'kaget'],[2.9,'sedih'],[3.5,'teriak'],[4.3,'sedih']]},
 narasi:[{t:[.3,1.9],teks:'Kakak mau ke mana?'},{t:[4.9,6.9],teks:'Pulang, Kak.'}],
 shot:[
  {t:[0,1.6],subjek:'TEGAR',p:[[1.6,4.6,12.6],[2.2,4.7,9.6]],l:[[-1.2,4.2,0],[0,4.5,0]],f:[43,41]},
  {t:[1.6,2.95],subjek:'NILA',mata:'NILA',p:[[-3.6,5.2,7.2],[-3.2,5.2,6.6]],l:[[.3,4.6,0],[.3,4.7,0]],f:[42,41],r:[0,3]},
  {t:[2.95,4.6],subjek:'TEGAR',p:[[3.2,3.4,11.4],[2.4,3.8,12.4]],l:[[-.2,4,0],[-.9,4.1,0]],f:[43,42]},
  {t:[4.6,7.4],subjek:'TEGAR',p:[[2.0,4.6,5.2],[1.2,4.9,4.4]],l:[[-2.5,5.7,0],[-2.6,5.8,0]],f:[41,38]}],
 suara:{ruang:'luar',gema:.25,musik:[{t:[4.2,7.4],nada:[110,164.8,220],kuat:.12,denyut:0,naik:1,keluar:.6}],hening:[[3.62,3.72]],bunyi:[{t:.1,jenis:'tapak',kuat:.5},{t:.2,jenis:'kayu',kuat:.25,jauh:1,pan:.7},{t:2.9,jenis:'napas',kuat:.5,lama:.6},{t:5.6,jenis:'napas',kuat:.6,lama:.9}]}};
