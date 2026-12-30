import {scene} from '../mesin/retur.js'
import {hammer} from '../mesin/palu.js'
import {point} from '../mesin/duel.js'
import {V} from '../mesin/pahat.js'
import {tangan} from '../mesin/bagian.js'
import assert from 'node:assert/strict'
const tool=hammer(),v=V()
function gap(f){
 const s=scene(f),{a}=s,j=a.j
 tool.set(s)
 const all=['L','R'].flatMap(side=>tangan({...j,jnL:"kepal",jnR:"kepal"},side,j.K.tangan,{gemuk:1.12,jari:3}))
 let d=Infinity
 for(const m of tool.children){
  const p=m.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
   v.sub(V(a.x,a.y,a.z||0)).applyAxisAngle(V(0,0,1),-a.roll).applyAxisAngle(V(0,1,0),-a.yaw).multiply(V(Math.sqrt(a.scale),1/a.scale,Math.sqrt(a.scale)))
   for(const op of all)d=Math.min(d,op.d(v.x,v.y,v.z))
  }
 }
 return d
}
for(let f=146;f<=149;f++)assert(Math.abs(gap(f))<.014,'hammer contact F'+f)
assert(gap(144)>.15&&gap(150)>.25)
console.log('PASS rising hammer versus clenched hands F146..149')
