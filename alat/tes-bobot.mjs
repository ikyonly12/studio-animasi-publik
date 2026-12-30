import {hits,impulse} from '../mesin/reaksi.js'
import {weapon,sample,point} from '../mesin/duel.js'
import assert from 'node:assert/strict'
const frames=Object.fromEntries(hits.map(e=>[e.n,e.f]))
assert.equal(hits.length,9)
for(const e of hits){
 const f=e.f
 const pos=t=>e.n==='landing'?point(sample(t).b,sample(t).b.j.pel):e.block||e.ground?weapon(t).tip:sample(t).fist
 const path=Array.from({length:5},(_,i)=>pos(f-4+i).distanceTo(pos(f-5+i)))
 const vmax=Math.max(...path)
 assert(Number.isFinite(vmax)&&vmax>.12,e.n+' no approach')
 assert(e.base.y<.04&&Number.isFinite(e.p.length()))
 if(e.n==='breach')assert(e.p.distanceTo(hits[0].p)<1)
 console.log(e.n,f,'peak travel',vmax.toFixed(3))
}
const a=frames.block,b=frames.echo
const pull=Math.max(...Array.from({length:b-a},(_,i)=>weapon(a+i).tip.distanceTo(weapon(a).tip)))
assert(weapon(100).tip.x-weapon(a).tip.x>2&&weapon(102).tip.x-weapon(b).tip.x>2,'missing pull or thrust')
assert(weapon(b).tip.distanceTo(sample(b).guard)<1.1)
assert(sample(163).b.x-sample(159).b.x>2)
assert(sample(175).b.y===0)
assert(impulse(0,0,20)===0&&impulse(0,0,34)!==0)
console.log('pull',pull.toFixed(3))
