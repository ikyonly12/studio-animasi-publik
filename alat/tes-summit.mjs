import assert from 'node:assert/strict'
import {V} from '../mesin/pahat.js'
import {PerspectiveCamera} from '../mesin/three/three.module.js'
import {stage,plan,hits,camera,cuts} from '../mesin/gerbang.js'
import {drill,sole,near,transfer,strategy} from '../mesin/duelist.js'
import {technique,forms,skills,invoke,adept,influence} from '../mesin/mastery.js'
import {actors,weapons} from '../mesin/combat.js'
import {elements} from '../mesin/taktik.js'
import fs from 'node:fs'
let n=0
for(const tool in weapons)for(const id in actors){
 const paths=new Set()
 for(const key of forms){
  const m=technique(id,tool,key)
  const p=m.at(m.load)
  for(const side of [0,1])for(const t of [0,m.load,m.impact,m.end]){
   const {w,item}=drill(id,tool,key,t,side)
   assert(item.tip.y>.03&&Number.isFinite(w.x)&&w.j.errors['arm'+w.h]<.001,id+' '+tool+' '+key+' '+t)
  }
  for(let f=0;f<=m.end;f++)assert(Math.abs(m.at(f).dir.length()-1)<1e-6)
  paths.add([p.dir.x,p.dir.y,p.dir.z,p.thrust,m.impact,m.end].join())
  assert(m.at(0).jump===0&&m.at(m.end).jump===0)
  assert(m.end>m.impact&&m.impact>m.load)
  n++
 }
 assert.equal(paths.size,forms.length)
}
for(const e of elements)for(const skill of skills){
 const a=adept(e),b=adept('earth',6)
 if(skill==='ultimate')invoke(a,b,'awaken',0)
 const event=invoke(a,b,skill,45)
 assert(event&&event.at(event.hit).paths.length===event.count)
 assert(!invoke(a,b,skill,46))
 assert(Number.isFinite(influence(a,50).bonus))
 if(skill==='move')assert(a.x>0)
 if(skill==='defend')assert(influence(a,event.hit).armor===1)
 if(skill==='awaken')assert(a.awakened)
 const x=invoke(adept(e),adept(event.weak),'bolt',0,{counter:true})
 assert(x.blocked)
}
assert.equal(plan.events.find(e=>e.hit===87).key,'sweep')
assert.equal(plan.events.find(e=>e.hit===151).key,'feint')
const C=new PerspectiveCamera(45,9/16,.1,160)
let prev=null,contacts=[],worst=0,grip=0,edge=0
for(let i=0;i<960;i++){
 const f=i/4,s=stage(f),{a,b,L,R}=s
 for(const [w,o] of [[a,L],[b,R]]){
  for(const c of ['L','R'])assert(sole(w,c).y>-.004,'floor '+f)
  worst=Math.max(worst,...Object.values(w.j.errors))
  const p=o.grip.clone().addScaledVector(o.dir,o===R?-1.21:-.49)
  assert(near(p,o.tip,w.eye,w.eye).distance>1.01,'head '+f)
  assert(Math.min(p.y,o.tip.y)>-.001,'tool '+f)
 }
 if(R.grip2)grip=Math.max(grip,R.grip.clone().addScaledVector(R.dir,-R.span).distanceTo(R.grip2))
 if(f%1===0){
  const {i:shot}=camera(C,f,s)
  if(s.cross.distance<.15&&prev?.cross.distance>=.15)contacts.push(f)
  if(hits.some(e=>e.f===f)){
   const p=s.focus.clone().project(C)
   edge=Math.max(edge,Math.abs(p.x),Math.abs(p.y))
  }
  if(process.argv[2]){
   const path=process.argv[2]+'/'+String(f).padStart(3,'0'),j=JSON.parse(fs.readFileSync(path+'.json'))
   assert(j.f===f&&j.i===shot&&j.width===540&&fs.statSync(path+'.jpg').size>5000)
   assert(Math.abs(j.gap-s.cross.distance)<1e-7&&R.tip.distanceTo(V(...j.tip))<1e-6&&L.grip.distanceTo(V(...j.grip))<1e-6)
   if(cuts.includes(f)||contacts.at(-1)===f)assert.equal(j.blur,0)
  }
  prev=s
 }
}
console.log({n,skills:elements.length*skills.length,contacts,worst,grip,edge})
assert.deepEqual(contacts,hits.map(e=>e.f))
assert(worst<.01&&grip<.01&&edge<.82)
assert(stage(128).R.tip.y<.06&&stage(87).a.y>1.9)
assert(!stage(219).R.free&&stage(220).R.free)
const {a,b}=stage(24)
assert(transfer(a,b,V(4),V(1),{grip:true}).at(20).length()===0)
assert(transfer(a,b,V(4),V(1)).at(20).x>0)
