import {akting} from '../mesin/akting.js'
import {rangka} from '../mesin/rangka.js'
import {TOKOH} from '../mesin/tokoh.js'
import {cermin} from '../mesin/karakter.js'
import assert from 'node:assert/strict'
function check(id,d,p){
 const j=rangka(d.K,p)
 for(const [name,error] of Object.entries(j.errors))assert(error<.01,id+' '+name+' '+error)
 const flip=rangka(d.K,cermin(p))
 for(const k of ['wr','el','an','kn'])for(const side of ['L','R']){
  const v=j[k+side].clone();v.x*=-1
  assert(v.distanceTo(flip[k+(side==='L'?'R':'L')])<.001,id+' '+k+side)
 }
}
for(const [id,d] of Object.entries(TOKOH))check(id,d,akting(id,d,'diri'))
for(const emosi of ['marah','takut','nangis','sakit','nyengir','babak']){
 const d={...TOKOH.hero,ekspresi:{emosi}}
 check(emosi,d,akting('hero',d,'siaga',true))
}
console.log('OK • pose karakter dan ekspresi')
