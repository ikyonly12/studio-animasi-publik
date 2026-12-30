import {chrome,J} from './_umum.mjs'
const [out='frames',list='all',extra='w=540&v=1.8&ss=1']=process.argv.slice(2)
const w=Number(new URLSearchParams(extra).get("w")||432);if(!Number.isInteger(w)||w<18||w%18)throw Error("Lebar harus kelipatan 18")
const frames=list==='all'?Array.from({length:240},(_,i)=>i):list.split(',').map(Number)
if(!frames.every(i=>Number.isInteger(i)&&i>=0&&i<240))throw Error('Nomor frame 0..239')
await Promise.all([0,1].map(async k=>{
 const batch=frames.filter((_,i)=>i%2===k)
 if(batch.length)await chrome(('m='+(extra.includes('lab=1')?'backlot':extra.includes('rush=1')?'thunder':extra.includes('summit=1')?'summit':extra.includes('retur=1')?'balas':'fight')+'&list=')+batch.join(',')+'&'+extra,J(out))
}))
