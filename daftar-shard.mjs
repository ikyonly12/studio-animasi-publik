import fs from 'node:fs';import{chrome}from'./alat/_umum.mjs';const k=+process.argv[2],D=JSON.parse(fs.readFileSync('tugas.json')).daftar,e=D[k];fs.mkdirSync('keluar',{recursive:true});if(!e){fs.writeFileSync('keluar/kosong.txt','-');process.exit(0)}
if(e.perintah){const{spawnSync}=await import('node:child_process');const r=spawnSync('node',e.perintah,{encoding:'utf8',maxBuffer:1<<27});fs.writeFileSync('keluar/'+e.nama+'.txt',r.stdout+r.stderr);process.exit(0)}
const d='keluar/'+(e.nama||e.film);const q=e.m=='patung'?`m=patung&film=${e.film}&w=${e.w||1100}&vox=${e.vox||.024}&f=${e.f}&out=zz`:`m=render&film=${e.film}&klip=1&w=${e.w||1080}&ss=${e.ss||1.5}&bingkai=${e.f}&out=zz`;
await chrome(q,d,1200000);fs.rmSync(d+'/zz.jpg',{force:true});
