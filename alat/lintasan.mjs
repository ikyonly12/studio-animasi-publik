import {sample,weapon} from '../mesin/duel.js'
import {hammer} from '../mesin/palu.js'
import {V} from '../mesin/pahat.js'
import assert from 'node:assert/strict'
const tool=hammer(),P=V()
let worst=100,floor=100
for(let f=69;f<=142;f+=.25){
 const s=sample(f);tool.set(weapon(f,s))
 let min=100
 for(const obj of tool.children){
  const pos=obj.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   P.fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld)
   floor=Math.min(floor,P.y)
   if(f<73||f>81)continue
   for(const side of ['L','R']){
    const w=s.a,j=w.j,k=j.K
    const v=P.clone().sub(V(w.x,w.y,0)).applyAxisAngle(V(0,1,0),-w.yaw).sub(j['an'+side]).applyQuaternion(j['qf'+side].clone().invert())
    const d=Math.max(Math.abs(v.x)-.37,Math.abs(v.y+.135)-.23,Math.abs(v.z-.25)-.71)
    min=Math.min(min,d)
   }
  }
 }
 worst=Math.min(worst,min)
 if(min<0)console.log(f,min.toFixed(3))
}
console.log({worst,floor})
assert(worst>0&&floor>-.003)
const tip=f=>weapon(f).tip
assert(tip(73).z-tip(79).z>2&&sample(77).a.y>2)
assert(tip(93).y-tip(88).y>1.7)
assert(tip(102).x-tip(105).x>2&&Math.abs(tip(102).y-tip(105).y)<.12)
assert(sample(127).b.y>1.6&&sample(127).b.yaw-sample(118).b.yaw>3)
