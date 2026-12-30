import {bekal} from '../tools/_bekal.mjs'
import {jadwal} from '../engine/director/jadwal.js'
import {gambar} from '../tools/_gambar.mjs'
import assert from 'node:assert/strict'
const t=Date.now(), D=bekal('payung','uji-10','tests/seri-uji'), E=D.episode
D.seri.characters.naya.siluet={kepala:[.93,1.1,.88],badan:[1.1,1,.9],rusuk:14,lipat:8}
D.seri.koleksi={penanda:{parts:[{shape:"box",size:[.08,.12,.03],color:"#9c502a"},{shape:"ring",size:[.028,.005],at:[0,.08,0]}]}}
Object.assign(E.props[0],{type:"@penanda"})
E.frames=1440
for(const s of E.shots){if(s.id==="d")Object.assign(s,{size:"sedang",on:"naya",az:-14,el:12});if(s.id==="e"){s.az=4;delete s.exact;delete s.frame;delete s.lens}}
for(const list of [E.beats,E.shots,E.actions,E.sounds,E.music]) for(const x of list) if(typeof x.at==='number')x.at*=6
const {W,F,galat}=jadwal(D)
assert.deepEqual(galat,[])
const own=[]
for(let f=0;f<F.frames;f++){
 const q=W.B.payung, a=W.pemilik(q,f)?.who??null
 if(a!==own.at(-1))own.push(a)
 assert(W.taruh(q,f).p.toArray().every(Number.isFinite))
 for(const c of Object.values(W.A))assert(c.akar(f).p.toArray().every(Number.isFinite))
}
assert.deepEqual(own,['bimo','naya','bimo'])
console.log(F.frames,own,W.peringatan.slice(0,3),Date.now()-t)
const step=Number(process.argv[2]||0)
if(step){
 assert(Number.isInteger(step)&&step>=1)
 const frames=[...new Set([...Array.from({length:Math.ceil(F.frames/step)},(_,i)=>i*step),1439])]
 await gambar(D,{frames,ukur:[0,1439,1],max:Math.max(300,frames.length*10),s:1,k:1,ukuran:[144,256],out:'out/menit'})
 console.log(frames.length,'gambar, total ms',Date.now()-t)
}
