// Menyusun tokoh berjajar untuk lembar desain. Bukan adegan cerita.
export function lembar(id,isi,{jarak=2.9,tengah=3.72,lebar=1.0}={}){const tokoh={},gerak={},raut={};
 isi.forEach((t,i)=>{const n=t.nama,x0=(i-(isi.length-1)/2)*jarak,s=t.tubuh?.s||.95,g=(t.arah||0)*Math.PI/180,P={pel:[0,1.04,0],put:[2,0,0],dada:[2,0,0],kep:[-1,0,0],tL:[.24,-2.46,.16],tR:[-.24,-2.46,.16],sL:[.4,0,-1],sR:[-.4,0,-1],kL:[.4*s,0,0,12,0],kR:[-.4*s,0,0,-12,0],jL:'santai',jR:'santai',...t.pose?.(s)},put=(x,z)=>[x0+x*Math.cos(g)+z*Math.sin(g),-x*Math.sin(g)+z*Math.cos(g)];
  for(const c of['kL','kR']){const[x,y,z,yw=0,p=0]=P[c],q=put(x,z);P[c]=[q[0],y,q[1],yw,p]}{const q=put(P.pel[0],P.pel[2]);P.pel=[q[0],P.pel[1],q[1]]}
  tokoh[n]={kelas:t.kelas,rupa:t.rupa,seragam:t.rupa.seragam,arah:t.arah||0,tubuh:t.tubuh||{}};gerak[n]=[[0,'s',P],[1,'s',P]];raut[n]=[[0,t.raut||'tenang']]});
 const dunia=D=>{const{M,kt,tanah}=D;tanah(90,60,M({c:'#8d8478',c2:'#4c4358',tp:2,sk:.35}),-10);kt(70,30,.4,M({c:'#c4b394',c2:'#8f7d80',tp:2,sk:.25}),0,0,-7);kt(70,2.2,.5,M({c:'#7a4a3e',c2:'#4a2c3a',tp:2,sk:.4}),0,0,-6.8)};
 const L=isi.length*jarak*lebar,f=16,z=4.5/Math.tan(f/2*Math.PI/180);
 return{id,detik:1,cahaya:'siang',dunia,angin:[0,0,0],tokoh,gerak,raut,rasio:9.0/L,shot:[{t:[0,1],p:[[0,tengah+.6,z],[0,tengah+.6,z]],l:[[0,tengah,0],[0,tengah,0]],f:[f,f]}]}}
