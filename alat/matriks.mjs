import assert from 'node:assert/strict'
import {fighter,exchange} from '../mesin/director.js'
import {actors,compile,weapons} from '../mesin/combat.js'
import {decide,reaction,status,power,powerUser,collidePowers,elements} from '../mesin/taktik.js'
import {episode,retime} from '../mesin/episode.js'
import {battle,damage,materials} from '../mesin/regu.js'
import {arm} from '../mesin/arsenal.js'
import {V} from '../mesin/pahat.js'
import {actFace} from '../mesin/panggung.js'
import {scene} from '../mesin/retur.js'
const ids=Object.keys(actors)
let count=0
for(const id of ids)for(const target of ids)if(id!==target){
 const opts={id,target,force:5,normal:V(-1,.45,0)}
 const hit=other=>reaction({...opts,...other})
 const m=hit({}).at(4)
 assert(m.shift.x<0&&m.shift.y>=0&&hit({force:10,speed:2}).at(4).shift.y>0)
 assert(hit({zone:'legs'}).at(4).shift.y===0)
 assert(hit({zone:'body'}).at(4).torso>m.torso)
 assert(hit({speed:2}).span>=hit({speed:.5}).span)
 assert(hit({balance:1}).span<=hit({balance:.1}).span)
 assert(!hit({}).at(2).pain&&m.pain)
 assert(!hit({}).at(5).limp&&hit({damage:70}).at(70).limp)
 const a=fighter(id),b=fighter(target)
 assert(decide(a,b,[],{threatIn:1}).response==='block')
 assert(decide(a,b,[],{distance:10}).nav===2)
 assert(decide({...a,stamina:1},b,[],{left:4,right:.5}).nav<0)
 assert(decide(a,{...b,armor:0}).target==='guard')
 assert(decide({...a,fatigue:1},b).ready>decide(a,b).ready)
 const p=compile({id,name:'jab'}).sample(1)
 assert(Math.abs(p.body.pressure.reduce((s,x)=>s+x,0)-1)<1e-5)
 const c=exchange(a,b,{name:'cross',response:'block',force:1},0)
 assert(c.impulse>0&&c.outcome==='block'&&!b.air)
 const e=episode({hero:id,rival:target,goal:'protect',conflict:'rivalry',sacrifice:'armor',ending:'resolved'})
 assert(e.events.some(x=>x.beat==='sacrifice')&&e.events.at(-2).beat==='payoff')
 count++
}
for(const w of Object.keys(weapons)){
 const a=arm(w)
 a.command('switch');assert.equal(a.state.hand,'L')
 a.command('slide',1,null,null,.24);assert.equal(a.at(1,V(),V(1)).x,.24)
 a.command('drop',2,V(1,3),V(2));assert(a.at(9).y>0)
 assert(a.command('clash',12,V(),V(),2)&&a.state.hp<100)
}
for(const el of elements){
 const x=powerUser('hero',el),y=powerUser('rival','shadow'),z=powerUser('jarum','earth')
 const first=power(x,y,0,{partner:z})
 assert(first.amount>1&&z.energy===8&&x.energy<10)
 assert(!power(x,y,1))
 x.energy=20
 const big=power(x,y,100,{charge:3})
 assert(big.ultimate&&big.amount>first.amount)
 power(x,y,200);assert.equal(x.level,2)
 assert(!power({...x,energy:0},y,300))
 const a={...first,amount:3},b={...first,amount:1}
 assert(collidePowers(a,b,a.hit).winner==='a')
}
for(const [k,v] of Object.entries(materials)){
 const set=[{id:1,kind:k,pos:V(1,1,1)}]
 const fx=damage(set,[{id:1,f:7,axis:V(1),energy:30}])
 assert.equal(fx.at(6)[0].op,'intact')
 assert.deepEqual(fx.at(20),fx.at(20))
 assert.equal(fx.at(21)[0].op,v[2])
}
const d=scene(12)
assert(actFace('hero',d.a,d.b,8,{hp:11}).pupil>1)
assert(actFace('hero',d.a,d.b,8,{hp:11}).bruise)
for(let i=1;i<=200;i++)assert(retime(i/200)>retime((i-1)/200))
console.log('PASS',count,'pairs, weapon state, power cost and evolution, persistent stage, gaze, retime')
