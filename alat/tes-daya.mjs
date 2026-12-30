import assert from 'node:assert/strict'
import {profile,specs} from '../mesin/bobot.js'
import {compile} from '../mesin/combat.js'
import {sample,point} from '../mesin/duel.js'
import {fighter,exchange,direct} from '../mesin/director.js'
import {dodges,planDodge} from '../mesin/hindar.js'
import {pair} from '../mesin/latih.js'
for(const weapon in specs){
 const a=compile({name:'swing',weapon})
 const s=profile(weapon),scaled=profile(weapon,{scale:1.4})
 assert(Math.abs(scaled.inertia/s.inertia-1.4**5)<1e-8)
 assert(Math.abs(scaled.kg/s.kg-1.4**3)<1e-8)
 assert(scaled.weight>s.weight)
 assert(compile({name:'swing',weapon,dimensions:{scale:1.4}}).finish>a.finish)
 console.log(weapon,s.kg,s.inertia.toFixed(3),a.start,a.impact,a.freeze,a.finish)
}
assert(profile('hammer',{grip:.4}).inertia<profile('hammer').inertia)
assert(profile('staff',{kg:2}).weight>profile('staff').weight)
assert.throws(()=>profile('hammer',{kg:-1}))
assert.equal(profile('custom',{parts:[[2,1,0],[2,-1,0]]}).inertia,4)
for(const mode in dodges){
 const cast=[fighter('rival','hammer'),fighter('hero')]
 const e=exchange(...cast,{name:'swing',response:mode},0)
 assert(e.escape&&e.outcome==='miss'&&e.impulse===0&&e.stop===0)
 const d=pair('rival','hero','swing','hammer',mode)
 const p=d.at(d.a.impact)
 assert(Number.isFinite(p.gap))
 assert.equal(p.B.hidden,mode==='blink')
 assert.equal(p.B.ghost,mode==='phase')
 assert(!planDodge(mode,0,0,1,2,10,[-10,10]))
 assert(!planDodge(mode,0,0,1,2,0,[-.1,.1]))
 if(dodges[mode][4])assert(!planDodge(mode,0,0,1,0,0,[-10,10]))
 const script=direct('rival palu berat hero hindar '+mode,[fighter('rival','hammer'),fighter('hero')])
 assert.equal(script.events[0].escape.mode,mode)
}
for(let f=0;f<240;f++)assert.equal(!!sample(f).a.hidden,[133,134].includes(f))
for(const [a,b] of [[42,52],[74,83],[128,141]]){
 let min=Infinity
 for(let f=a;f<=b;f+=.25){
  const s=sample(f)
  if(!s.a.hidden)min=Math.min(min,s.tip.distanceTo(point(s.a,s.a.j.O.clone().add({x:0,y:.52,z:0}))))
 }
 console.log('distance to head center',a,min.toFixed(3))
 assert(min>1.29)
}
