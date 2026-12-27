// node alat/boneka.mjs <id> [--frame 0-287:12] [--kolom 8] [--lebar 230] : lembar pose dan kamera asli, hitungan detik
import{argumen,buka,chrome,keluaran,daftarFrame}from'./_umum.mjs';const a=argumen(),id=a._[0],{N}=await buka(id),F=a.frame?daftarFrame(a.frame,N):Array.from({length:32},(_,i)=>Math.round(i*(N-1)/31));
await chrome(`m=boneka&film=${id}&f=${F}&kol=${a.kolom||8}&lw=${a.lebar||230}&out=boneka`,keluaran(id),120000);console.log(`cerita/${id}/hasil/boneka.jpg  frame ${F}`);
