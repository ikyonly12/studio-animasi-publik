import {beat} from '../mesin/gerak.js'
import {rangka} from '../mesin/rangka.js'
import {TOKOH} from '../mesin/tokoh.js'
import assert from 'node:assert/strict'
for(const miss of [false,true]){
 let err=0,drift=0,ref=[],stops=[]
 for(let i=0;i<48;i++){
  const {p,q,hit}=beat(i,miss)
  if(hit)stops.push(i)
  for(const [k,[D,P]] of [[TOKOH.hero,p],[TOKOH.rival,q]].entries()){
   const j=rangka(D.K,P)
   err=Math.max(err,...Object.values(j.errors))
   for(const side of ['L','R']){
    const foot=j['an'+side]
    ref[k+side]??=foot
    drift=Math.max(drift,foot.distanceTo(ref[k+side]))
   }
  }
 }
 console.log({miss,err,drift,stops})
 assert(err<.01&&drift<.01)
 assert.deepEqual(stops,miss?[]:[21,22])
}
