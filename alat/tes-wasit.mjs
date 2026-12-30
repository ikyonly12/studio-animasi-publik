import assert from 'node:assert/strict'
import {contact,score,coverage,judge} from '../mesin/wasit.js'
import {stage,hits,plan} from '../mesin/gerbang.js'
import {actors} from '../mesin/combat.js'
import {V} from '../mesin/pahat.js'
import {adept,invoke} from '../mesin/mastery.js'
for(const e of hits){
 const r=judge(stage,e)
 assert(r.touch&&r.damage===0&&!r.policy.airborne&&r.delta(4).length()===0)
 assert.throws(()=>judge(f=>{const s=stage(f);s.cross.distance=2;return s},e),/missing crossing/)
}
assert.throws(()=>judge(f=>{const s=stage(f);s.R.free=false;return s},hits.at(-1)),/weapon state/)
const opts={gap:.1,before:.3,velocity:V(14,10),axis:V(1,.82),kind:'hit'}
let n=0
for(const a of Object.values(actors))for(const b of Object.values(actors)){
 for(const kind of ['guard','bind','parry','catch','hold','disarm','miss']){
  const r=contact(a,b,{...opts,kind})
  assert(!r.policy.airborne&&r.damage===0&&r.delta(3).length()===0)
  n++
 }
 for(const change of [{gap:.2},{before:.1},{velocity:V(-11,-5)},{axis:V()}]){
  const r=contact(a,b,{...opts,...change})
  assert(!r.touch&&r.damage===0&&!r.loose)
 }
 assert(contact(a,b,{...opts,zone:'legs'}).delta(2).y===0)
}
const shot=t=>contact(actors.titan,t,opts)
assert(shot(actors.jarum).damage>shot(actors.titan).damage)
assert(shot(actors.jarum).delta(3).y>0)
assert.equal(shot(actors.jarum).delta(240).y,0)
let pairs=0
for(const id in actors)for(const other in actors)if(id!==other){
 const pair=[{id,tool:'katana'},{id:other,tool:'spear'}]
 const beats=Array.from({length:15},(_,i)=>({side:i%2,range:i%3+2,intent:['pressure','reverse','recover','finish'][i%4]}))
 const queue=score(pair,beats)
 for(const [i,e] of queue.entries()){
  if(i>=2)assert(e.from>=queue[i-2].end)
  assert(e.from<e.hit&&e.hit<e.end&&e.stamina>=0)
 }
 const a=adept('ice'),b=adept('fire')
 invoke(a,b,'bolt',0)
 assert.equal(score(pair,beats,{start:4,effects:[b]})[0].key,'recover')
 pairs++
}
const demo=coverage(['hero','jarum'],['bos','titan'],[{id:'tile',pos:V(),kind:'floor',radius:20}])
assert(demo.cuts.some(c=>c.shot==='group-wide'))
assert(demo.arena.events.length>0)
for(const e of demo.arena.events)assert(demo.fight.events.some(a=>a.hit===e.f&&a.contacts.length))
console.log('PASS',n,'quiet reactions,',pairs,'pair scores, contact removal, missing disarm, team coverage')
