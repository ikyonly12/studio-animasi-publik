// node alat/foto.mjs <folder> "<nama>:<alamat>" ...   contoh: node alat/foto.mjs hasil "berdiri:s=diri&w=1080&h=1200&v=1.15"
import {chrome,J} from './_umum.mjs';
const [,,out,...L]=process.argv;let gagal=0;
if(!out||!L.length){console.error('Pakai: node alat/foto.mjs hasil "berdiri:s=diri&v=2"');process.exit(1)}
for(const x of L){const i=x.indexOf(':'),nama=x.slice(0,i),alamat=x.slice(i+1),t=Date.now();
 if(i<1||!/^[a-z0-9-]+$/.test(nama)){console.log('nama salah: '+x);gagal++;continue}
 try{await chrome(`m=still&out=${nama}&${alamat}`,J(out),600000);console.log(nama+' jadi, '+((Date.now()-t)/1000|0)+' detik')}catch(e){gagal++;console.log(nama+' GAGAL: '+String(e.message).slice(0,600))}}
process.exitCode=gagal?1:0;
