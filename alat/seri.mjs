import {spawn} from 'node:child_process'
import {J} from './_umum.mjs'
const groups={
 muka:['marah','takut','sakit','nangis','nyengir','babak'].map(x=>x+':s=dekat&mood='+({marah:'ngamuk',nangis:'sedih',takut:'tegang',babak:'sedih'}[x]||'senja')+'&yaw=9&emosi='+x+'&w=540&h=540&v=1.85'),
 tahap:['culun','bangkit','latihan','petarung','jagoan'].map(x=>x+':s=satu&yaw=12&siapa='+x+'&w=432&h=648&v=1.85'),
 geng:['rival','jarum','benteng','titan','bos'].map(x=>x+':s=satu&yaw=-13&siapa='+x+'&w=432&h=648&v=1.85'),
 cek:['duo:s=diri','laga:s=laga','bersih:s=laga&fx=0','potret:s=satu&pose=siaga&yaw=14&w=540&h=960','vertikal:s=laga&w=540&h=960'].map(x=>x+'&v=1.6'+(x.includes('w=')?'':'&w=720&h=800'))
}
const jobs=process.argv.slice(2).flatMap(key=>{if(!groups[key])throw Error(key);return groups[key]})
if(!jobs.length)throw Error('Pilih cek, muka, tahap atau geng')
const codes=await Promise.all([0,1].map(k=>new Promise(done=>spawn(process.execPath,[J('alat','foto.mjs'),'hasil',...jobs.filter((_,i)=>i%2===k)],{stdio:'inherit'}).on('close',done))))
process.exitCode=codes.every(x=>x===0)?0:1
