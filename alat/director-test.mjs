import assert from 'node:assert/strict'
import {fighter,exchange,direct,castPower,queueAttackers,bounce} from '../mesin/director.js'
import {actors,timing,weapons,compile} from '../mesin/combat.js'
import {V} from '../mesin/pahat.js'
for(const id in actors){
 const A=fighter(id),B=fighter(id==='hero'?'rival':'hero')
 assert(!castPower(A,B,0,1));A.charge=actors[id].limit
 assert(castPower(A,B,4,1));assert(!castPower(A,B,5,1))
 for(const type in timing)for(const weapon in weapons){
  const attack=compile({id,type,name:'swing',weapon,force:4})
  assert(attack.sample(attack.impact).contact)
  assert(attack.sample(attack.impact).toolOrigin.length()>0)
 }
}
const cast=[fighter('hero'),fighter('rival','hammer')]
const result=direct('rival palu berat hero hindar\nhero jab cepat rival combo\nhero cross rival\nrival palu hero tangkis\nrival palu hero blok\nhero uppercut ultimate daya rival',cast)
assert.deepEqual(result.events.map(a=>a.outcome),['miss','hit','hit','block','break','hit'])
assert.equal(result.events.at(-1).power.name,'spring')
assert.equal(exchange(...cast,{name:'jab',response:'perfect',delta:0},0).counter,'hook')
assert(bounce(V(1,-3,0),V(0,1,0)).y>0)
assert.equal(queueAttackers(Object.keys(actors),'hero').length,5)
console.log('profiles, timing, props, counter, queue, bounce OK')
