import {sample,weapon,point,events} from '../mesin/duel.js'
import {clamp} from '../mesin/pahat.js'
// Continuous air and cloth levels from world motion, not camera travel.
function points(f){
 const s=sample(f)
 return [weapon(f,s).tip,s.fist,point(s.a,s.a.j.pin),point(s.b,s.b.j.pin)]
}
let last=points(0)
const samples=[]
for(let f=0;f<240;f++){
 const pts=points(f)
 const hit=events.some(e=>f>=e.f&&f<e.f+e.hold)
 samples.push(pts.map((p,i)=>[hit?0:clamp((p.distanceTo(last[i])-.083)/(i<2?1.8:.47)),clamp(p.x/7,-.74,.74)]))
 last=pts
}
console.log(JSON.stringify(samples))
