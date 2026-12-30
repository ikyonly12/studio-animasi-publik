import assert from 'node:assert/strict'
import {chain,decide,collision,reaction,elements,power,powerUser,status,collidePowers} from '../mesin/taktik.js'
import {battle,damage,materials} from '../mesin/regu.js'
import {fighter} from '../mesin/director.js'
import {V} from '../mesin/pahat.js'
import {actors,compile} from '../mesin/combat.js'
import {arm,stock,model,spec} from '../mesin/arsenal.js'
import {scene,camera,hits} from '../mesin/retur.js'
import {PerspectiveCamera} from '../mesin/three/three.module.js'
import {socket} from '../mesin/duel.js'
const hero=fighter('hero'),boss=fighter('rival','hammer')
assert.equal(chain(hero,boss,8,{defense:Array(8).fill('dodge')}).filter(e=>e.name!=='feint').length,8)
const beats=chain(boss,hero,4,{defense:['dodge','dodge','perfect','none']})
assert(beats.some(e=>e.name==='feint'));assert.equal(beats.at(-1).actor,'hero')
assert.equal(chain(hero,boss,5,{interruptAt:2}).length,3)
assert.equal(decide({...hero,stamina:5},boss).why,'recover')
assert.equal(decide({...hero,health:15},boss).why,'lastStand')
assert(Math.abs(collision(V(-2),V(2),V(),V(),.4).u-.4)<1e-7)
assert(!collision(V(-2,2),V(2,2),V(),V(),.4))
const reactionTest=reaction({id:'titan',target:'hero',force:9,wall:1,armor:2,guard:.5})
assert(reactionTest.wallHit&&reactionTest.broken&&reactionTest.at(6).pain&&reactionTest.at(reactionTest.span).landing)
for(const id in stock){
 const o=model(id)
 for(const variant of spec(id).moves){
  const a=compile({id:'hero',name:'swing',weapon:id,variant})
  for(let f=0;f<=a.finish;f++){
   const s=a.sample(f)
   o.set({grip:s.toolOrigin,dir:s.toolDir})
   assert(o.children.every(p=>p.matrixWorld.elements.every(Number.isFinite)))
  }
 }
 const a=arm(id)
 assert(a.command('throw',0,V(),V(2)))
 assert(a.command('recall',39,V(2),V()))
 assert(a.command('catch',100,V()))
 assert(a.command('charge',100,null,null,3)&&a.command('awaken',101))
 assert(a.command('clash',102,null,null,400)&&!a.state.owner)
}
for(const el of elements){
 const A=powerUser('hero',el),B=powerUser('rival','fire',3)
 const e=power(A,B,1,{charge:3})
 assert(e.ultimate&&e.hit===16&&!power(A,B,2))
 assert(collidePowers(e,e,18).clash)
 assert(status(A,e.until).speed===1&&status(B,e.until).vision===1)
}
const x=powerUser('hero','ice'),y=powerUser('rival','fire')
assert(power(x,y,0,{counter:true}).blocked)
assert(power(x,y,100,{interrupt:true}).interrupt)
assert(power(x,y,200));assert(status(y,208).immobile)
const ids=Object.keys(actors)
for(const [a,b] of [[1,2],[1,3],[1,5],[2,2],[3,3]]){
 const r=battle(ids.slice(0,a),ids.slice(a,a+b))
 assert(r.events.length>=a+b)
 for(let f=0;f<240;f+=3)assert(r.at(f).every(p=>Number.isFinite(p.world.yaw+p.world.x)))
}
const set=Object.keys(materials).map((kind,id)=>({kind,id,pos:V(0,2,0),links:id===0?[1]:[]}))
const z=damage(set,[{id:0,f:1,axis:V(1),energy:20}])
assert(z.at(0).every(e=>e.op==='intact')&&!z.at(4)[1].visible)
for(const n of set)assert.equal(damage(set,[{id:n.id,f:2,axis:V(1),energy:20}]).at(21)[n.id].op,materials[n.kind][2])
const C=new PerspectiveCamera(45,9/16,.1,120)
for(let f=0;f<240;f+=.5){
 const s=scene(f)
 assert(s.tip.y>.66&&Math.abs(s.grip.distanceTo(s.tip)-1.64)<1e-6)
 assert(Math.max(...Object.values(s.a.j.errors),...Object.values(s.b.j.errors))<.01)
 if(f>=49&&f<=54)assert(s.fist.distanceTo(socket(s.b,s.b.j,'R',.5))<.68)
 if(hits.some(e=>e.f===f)){
  camera(C,f,s)
  const p=([146,208].includes(f)?s.tip:f===70?V(-7,3,.5):s.fist).clone().project(C)
  assert(Math.abs(p.x)<.9&&Math.abs(p.y)<.88)
 }
}
console.log('Tactics, reaction, swept contact, 27 prop variants, 16 powers, 5 formations, 10 materials, 480 scene samples OK')
import {episode,assist,retime} from '../mesin/episode.js'
import {views,framing,ability} from '../mesin/panggung.js'
import {Scene} from '../mesin/three/three.module.js'
const demo=episode({goal:'save',conflict:'debt'})
const sequel=episode({goal:'escape',conflict:'debt',history:[demo]})
assert.notEqual(sequel.events[0].name,demo.events[0].name)
for(const view of views)for(let i=0;i<=10;i++){
 const u=i/10
 framing(C,view,scene(105),u)
 assert(C.matrixWorld.elements.every(Number.isFinite))
 if(i)assert(retime(u,'bullet')>retime(u-.1,'bullet'))
}
for(const name of elements){
 const S=new Scene()
 ability(S,name,V(),V(3,1),10);assert(S.children.length)
}
for(const mode of ['pincer','rescue','launch','dodge','tag','combo'])assert(assist(mode,V(),V(3),V(7),13).A.length()>0)
console.log('Episode continuity, 21 camera modes, 16 effect builders, 6 paired movement paths OK')
