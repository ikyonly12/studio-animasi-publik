import {audit} from '../mesin/sebab.js'
import {scene,beats} from '../mesin/retur.js'
import {reaction} from '../mesin/taktik.js'
import {fighter,exchange} from '../mesin/director.js'
import {resolve} from '../mesin/combat.js'
import {V} from '../mesin/pahat.js'
import assert from 'node:assert/strict'
assert.deepEqual(audit(scene,beats),[])
for(const kind of ['kick','lift','blink','vault','launch']){
 assert(audit(scene,beats.filter(b=>b.n!==kind)).length>0)
}
assert(audit(t=>{const s=scene(t);if(t===60)s.toe.x+=4;return s},beats).length)
assert(audit(t=>{const s=scene(t);if(t===53)s.a.y=.05;return s},beats).length)
for(const outcome of ['miss','block','catch','parry','perfect','counter','grapple']){
 const r=reaction({id:'titan',target:'hero',force:10,speed:2,normal:V(-1,1,0),outcome})
 for(let t=0;t<40;t++){const p=r.at(t);assert(p.shift.y===0&&p.shift.length()<=.14&&!p.pain&&!p.landing)}
}
for(const response of ['catch','block','perfect','dodge']){
 const b=fighter('hero'),a=fighter('rival')
 const e=exchange(a,b,{response,name:'uppercut',force:2,delta:0},0)
 assert.equal(b.air,0)
 if(response==='catch')assert(e.outcome==='catch'&&b.health===100&&e.impulse===0)
}
assert.equal(resolve({id:'hero',target:'rival',force:5,lift:6,guard:1}).sample(4).shift.length(),0)
console.log('PASS grounded blocks, contact timing, missing strikes, launch direction and height')
import {sequence,weaponCatch,field,transition,windAt,finishers} from '../mesin/lanjut.js'
import {powerUser,power,status} from '../mesin/taktik.js'
import {tangan} from '../mesin/bagian.js'
for(const id in finishers)for(const mode of ['finish','slide','air','skid']){
 const d=sequence(id,mode,{launch:true})
 for(let t=0;t<=d.end;t++){
  const s=d.at(t)
  assert(Number.isFinite(s.w.x+s.w.y+s.w.j.O.length()))
 }
}
assert.throws(()=>sequence('hero','air'))
for(const x of [0,.4,.8])assert.equal(weaponCatch({prev:V(.5),palm:V(.5),grip:V(),tip:V(1),speed:x}).ok,x<.46)
assert.equal(field(29,{copies:16}).length,32)
assert.equal(transition(20,2,'roof','hall').location,'hall')
assert.notEqual(windAt(10,V(),scene(0).a),0)
const A=powerUser('hero','transform'),B=powerUser('rival','ice')
A.energy=7
power(A,B,1,{charge:3})
assert.notEqual(status(A,18).form,status(A,19).form)
const j=scene(58).a.j
j.jnR='buka'
const baseline=tangan(j,'R').map(o=>o.hi)
j.P.curlR=[1,.1,.3,.8]
assert.notDeepEqual(tangan(j,'R').map(o=>o.hi),baseline)
console.log('PASS extended movement, catch, field, transition, wind, overload, finger controls')
import {battle} from '../mesin/regu.js'
import {chain} from '../mesin/taktik.js'
for(const name of ['grapple','parry','block','recover','perfect','feint']){
 const target=fighter('hero')
 const e=exchange(fighter('rival'),target,{name,force:9},0)
 assert.equal(target.health,100);assert.equal(e.impulse,0);assert.equal(target.air,0)
}
const trap=chain(fighter('hero'),fighter('rival','hammer'),3,{combo:['jab'],defense:['catch']})
assert.equal(trap[0].impulse,0);assert.equal(trap[1].actor,'rival');assert.equal(trap[1].name,'frontkick')
const r=battle(['hero'],['rival','jarum','benteng','titan','bos'])
for(const e of r.events){
 if(e.outcome==='miss'||e.outcome==='hold')assert.equal(e.damage,0)
 if(e.damage)assert(e.contacts.length>0)
}
for(const row of r.tracks)assert.equal(row.hp,Math.max(0,100-r.events.reduce((d,e)=>d+(e.contacts.includes(row.id)?e.damage:0),0)))
console.log('PASS no damage on hold, idle, feint, recovery or missed team attack')
import {plan} from '../mesin/rencana.js'
const d=plan()
assert.deepEqual(d.segments.map(e=>e.result.cue),['catch','impact','block'])
for(let i=0;i<=d.frames;i++)assert(Number.isFinite(d.at(i).a.x+d.at(i).b.y))
const held=plan({script:'hero jab rival tangkap'})
assert(held.segments.every(s=>!s.result.airborne))
console.log('PASS timeline adapter from attack, defense and geometry')
