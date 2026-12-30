// Semua still acuan, dua sekaligus. node alat/semua.mjs [cepat]
import {spawn} from 'node:child_process';import {J} from './_umum.mjs';
const A=process.argv[2]=='cepat'?'w=540&h=600&v=2.2':'w=1080&h=1200&v=1.15',B=['berdiri:s=diri','pukul:s=laga','dekat:s=dekat','jagoan-depan:s=satu&yaw=0','jagoan-samping:s=satu&yaw=90','jagoan-belakang:s=satu&yaw=180','lawan-depan:s=satu&siapa=rival&yaw=0','lawan-samping:s=satu&siapa=rival&yaw=90'].map(x=>x+'&'+A);
const r=await Promise.all([0,1].map(k=>new Promise(z=>spawn(process.execPath,[J('alat','foto.mjs'),'hasil',...B.filter((_,i)=>i%2==k)],{stdio:'inherit'}).on('close',z))));process.exitCode=Math.max(...r);
