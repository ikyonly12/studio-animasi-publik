// node alat/uji.mjs : uji regresi. Tiap cacat yang pernah lolos disuntikkan lagi; pemeriksa wajib menemukannya
import fs from 'node:fs';import{spawnSync}from'node:child_process';import{J}from'./_umum.mjs';const bg=process.argv.find(x=>x.startsWith('--bagian='))?.slice(9);if(!bg){const{spawn}=await import('node:child_process');const h=await Promise.all(['dasar','koreo','lain','bedah','badan'].map(b=>new Promise(r=>{let o='';const p=spawn(process.execPath,[J('alat/uji.mjs'),'--bagian='+b,...process.argv.slice(2)]);p.stdout.on('data',x=>o+=x);p.stderr.on('data',x=>o+=x);p.on('close',k=>r([k,o]))})));for(const[,o]of h)process.stdout.write(o);const n=h.filter(x=>x[0]).length;console.log(n?n+' bagian gagal':'semua uji lolos');process.exit(n?1:0)}const id='uji-'+bg,d=J('cerita',id);let g=0;const jalan=(a,...x)=>{const r=spawnSync(process.execPath,[J('alat',a+'.mjs'),id,...x],{encoding:'utf8'});return{k:r.status,o:r.stdout+r.stderr}},c=(n,ok)=>{console.log((ok?'OK    ':'GAGAL ')+n);if(!ok)g++};
const F=fs.readFileSync(J('contoh/uluran/film.mjs'),'utf8'),A=fs.readFileSync(J('contoh/uluran/arahan.json'),'utf8'),pasang=(f=F,a=A)=>{fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/film.mjs',f);fs.writeFileSync(d+'/arahan.json',typeof a=='string'?a:JSON.stringify(a));for(const x of['naskah.md','mulut.mjs'])fs.copyFileSync(J('contoh/uluran',x),d+'/'+x)},ganti=(a,b)=>{if(!F.includes(a))throw Error('uji usang: '+a);return F.replace(a,b)},ar=f=>{const B=JSON.parse(A);f(B);return B};
try{
 if(bg=='dasar'){pasang();c('film sehat lolos pemeriksa',jalan('periksa').k==0);const r=jalan('arahan');c('menyalin alasan kamera dari contoh ditolak',r.k==1&&/SALIN/.test(r.o));
 pasang(F,ar(B=>B.ketukan[0].kata_kerja='sedih'));c('perasaan sebagai arahan akting ditolak',/AKTING/.test(jalan('arahan').o));
 pasang(F,ar(B=>B.shot[1].kenapa_kamera='biar sinematik'));c('alasan kamera umum ditolak',/UMUM|KOSONG/.test(jalan('arahan').o));
 pasang(F,ar(B=>B.ketukan[2].kutipan='kalimat yang tidak ada'));c('kutipan karangan ditolak',/KUTIPAN/.test(jalan('arahan').o));
 pasang(F,ar(B=>B.kritik=[]));c('tanpa kritik lima peran ditolak',/KRITIK/.test(jalan('arahan').o));
 pasang(F.replace(/pel:\[2\.(\d+),/g,(m,x)=>`pel:[3.${x},`).replace(/jl\(2\./g,'jl(3.'));c('tangan tidak sampai ditemukan',/kurang|KONTAK/.test(jalan('periksa').o));
 const dn=x=>F.replace(/dunia\(D\)\s*\{|dunia:\s*D\s*=>\s*\{/,m=>m+x);if(!/dunia\(D\)\s*\{/.test(F))throw Error('uji usang: dunia');pasang(dn("D.kt(3,2,'#aa0000',1,0,0);"));c('isian alat tempat yang salah ditemukan',/SALAH \[DUNIA\] kt: isian ke-3/.test(jalan('periksa').o));
 pasang(dn("D.kt(30,20,4,'#aa0000',0,0,3.4);"));c('benda yang menutup muka ditemukan',/MUKA_TERTUTUP_BENDA|KAMERA_DALAM_BENDA/.test(jalan('periksa').o));pasang(dn("D.kt(6,9,6,'#aa0000',0,0,0);"));c('badan masuk benda ditemukan',/MASUK_BENDA/.test(jalan('periksa').o));
 pasang(ganti("[1.70,'s',{kL:jl(3.4,-.40,.3),kR:jl(2.58,.38)}],",''));c('kaki geser ditemukan',/SALAH \[KAKI_GESER/.test(jalan('periksa').o));
 pasang(ganti("p:[[-3.6,5.3,6.9],[-2.9,5.5,6.6]]","p:[[1.2,5.3,-9],[1.2,5.5,-9]]"));c('garis aksi terseberangi ditemukan',/GARIS_AKSI/.test(jalan('periksa').o));
 pasang(ganti("ikut:'WIRA',p:[[1.7,.35,3.7],[1.4,.25,2.9]]","ikut:'WIRA',p:[[-3.7,.35,-.6],[-3,.25,-.6]]"));c('muka membelakangi ditemukan',/MEMBELAKANGI/.test(jalan('periksa').o));
 pasang(ganti("[2.9,'d',{dada:[10,4,2]","[2.4,'d',{dada:[10,4,2]"));c('kunci pose kembar menghentikan mesin',/kembar/.test(jalan('periksa').o));
 pasang(ganti("{t:[2.05,3.4]","{t:[2.2,3.4]"));c('celah antar shot menghentikan mesin',/menyambung/.test(jalan('periksa').o));
 pasang(ganti("...mulut[0]",""));c('dialog tanpa gerak mulut ditemukan',/MULUT/.test(jalan('periksa').o));
 }
 // ---- koreografi: penyusun dan penilainya
 const KF=fs.readFileSync(J('contoh/parkiran/film.mjs'),'utf8'),gk=(a,b)=>{if(!KF.includes(a))throw Error('uji usang: '+a);return KF.replace(a,b)},pk=f=>{pasang(f);fs.copyFileSync(J('contoh/parkiran/naskah.md'),d+'/naskah.md')};
 if(bg=='koreo'){pk(KF);c('koreografi contoh bersih secara fisik',jalan('periksa').k==0);{const o=jalan('koreografi').o;c('menyalin koreografi contoh ditolak',/MIRIP/.test(o))}
 pk(KF.replace(/unggul:'[A-Za-z]+'/g,"unggul:'BAGAS'"));c('pertarungan satu arah ditolak',/SATU_ARAH/.test(jalan('koreografi').o));
 pk(gk("niat:'mencari sisi yang tidak dijaga'","niat:''"));c('gerak tanpa niat ditolak',/TANPA_NIAT/.test(jalan('koreografi').o));
 pk(gk("aksi:'pindah',putar:-40","aksi:'salto',putar:-40"));c('aksi tak dikenal memberi jalan membuat gerak baru',/Gerak baru boleh ditulis/.test(jalan('koreografi').o));
 }
 // pertarungan yang sama sekali lain, dengan gerak yang belum ada di mesin: harus tersusun dan bersih
 if(bg=='lain'){const i=KF.indexOf('const ketuk=['),j=KF.indexOf('export default'),lain=`const ketuk=[
 {t:.9,a:'DIMAS',aksi:'serang',anggota:'tanganL',ke:'pipiR',lintasan:'lurus',tenaga:.6,hasil:'tahan',niat:'menguji seberapa cepat Bagas bereaksi',unggul:'seimbang'},
 {t:2.0,a:'BAGAS',aksi:'dorong',niat:'membuang orang yang mengganggunya',unggul:'BAGAS'},
 {t:3.6,a:'DIMAS',aksi:'pindah',putar:30,jarak:3.3,lama:.7,niat:'keluar dari jangkauan lalu masuk lagi'},
 {t:4.9,a:'DIMAS',aksi:'serang',anggota:'tanganR',ke:'dagu',lintasan:'naik',tenaga:1.3,hasil:'kena',akibat:'goyah',niat:'masuk dari bawah penjagaannya',unggul:'DIMAS'},
 {t:6.4,a:'BAGAS',aksi:'sikap',sikap:'siaga',lama:.5,niat:'mengakui lawannya bukan mainan',unggul:'seimbang'}];
const baru={dorong(q,s,A){const l=A.lawan(s.n),h=A.hadap(s,l),r=h*Math.PI/180;s.th=h;A.kunci(s.n,q.t-.25,'s',{...A.badan(s,{condong:-6}),tL:[.1,-.5,.7],tR:[-.1,-.5,.7],jL:'buka',jR:'buka'});A.kunci(s.n,q.t,'a',{...A.badan(s,{condong:16,dx:Math.sin(r)*.25,dz:Math.cos(r)*.25}),tL:[-.05,-.3,1.9],tR:[.05,-.3,1.9]});A.kunci(s.n,q.t+.45,'s',{...A.badan(s),...A.jaga(s),jL:'kepal',jR:'kepal'});for(const c of['L','R'])A.kontak.push({a:s.n,c,b:l.n,ke:'dada'+c,t:[q.t-.2,q.t,q.t+.05,q.t+.2],tekan:0,...(c=='L'?{hantam:.6,stop:.04}:{})});s.bebas=q.t+.45;A.reaksi(l,{t:q.t,ke:'dada',tenaga:1,dari:s,akibat:'goyah',mundur:1})}};
`;pk((KF.slice(0,i)+lain+KF.slice(j)).replace(',ketuk}',',ketuk,baru}'));const r=jalan('periksa'),k=jalan('koreografi');c('koreografi lain dengan gerak baru tersusun',/nilai gangguan/.test(k.o)&&!/MIRIP/.test(k.o));c('koreografi lain bebas cacat fisik',/\d+ SALAH, \d+ LIHAT/.test(r.o)&&!/SALAH \[(TEMBUS|KAKI_GESER|MELAYANG|KONTAK)/.test(r.o));if(process.argv.includes('--rinci'))console.log(r.o+k.o);
  pk(KF.slice(0,i)+`const ketuk=[{t:.6,a:'BAGAS',aksi:'pegang',anggota:'tanganR',ke:'wrR',lama:1,tarik:[1.6,0],niat:'menyeret lawannya keluar',unggul:'BAGAS'}];`+KF.slice(j));c('pegangan yang menarik tidak lepas',!/SALAH \[(KONTAK|TEMBUS)/.test(jalan('periksa').o))}
 if(bg=='bedah'){const B=JSON.parse(A);const t=f=>{const Z=structuredClone(B);f(Z);pasang(F,Z);return jalan('arahan').o};c('kalimat naskah tanpa gambar ditolak',/BELUM_DIBEDAH/.test(t(z=>z.bedah.splice(2,1))));c('gambar yang hanya mengulang naskah ditolak',/MENGULANG/.test(t(z=>z.bedah[2].lihat=z.bedah[2].kalimat)));c('perasaan yang tidak bisa difoto ditolak',/BATIN/.test(t(z=>z.bedah[5].lihat='Wira merasa malu dan ragu di sana')))}
 if(bg=='badan')(await import('./_uji-badan.mjs')).default(c);
}catch(e){console.log(e.message);g++}
fs.rmSync(d,{recursive:true,force:true});process.exit(g?1:0);
