import * as T from './three/three.module.js'
import {point} from './duel.js'
const V=(...a)=>new T.Vector3(...a)
const neck=x=>V(0,.26*x.j.K.kp,-.12*x.j.K.kp)
const eye=x=>point(x,x.j.O.clone().add(V(0,.49*x.j.K.kp,.22*x.j.K.kp).applyQuaternion(x.j.qk)))
const clamp=(v,k)=>Math.max(-k,Math.min(k,v))
// Use the same root transform as puppet.pose. Reconstruct the skull about the atlas.
export function fokus(s,aim={}){
 if(s.hidden)return []
 const pair=[s.a,s.b],base=pair.map(x=>x.j.qk.clone()),result=[]
 for(let pass=0;pass<3;pass++){
  const eyes=pair.map(eye)
  pair.forEach((x,i)=>{
   const target=aim[x.id]??eyes[1-i]
   if(!target?.isVector3||!target.toArray().every(Number.isFinite))throw Error('Invalid gaze '+x.id)
   const d=target.clone().sub(eyes[i]).applyAxisAngle(V(0,0,1),-x.roll).applyAxisAngle(V(0,1,0),-x.yaw)
   d.multiply(V(Math.sqrt(x.scale),1/x.scale,Math.sqrt(x.scale))).normalize()
   const local=d.clone().applyQuaternion(base[i].clone().invert())
   const y=clamp(Math.atan2(local.x,local.z),1.12),p=clamp(-Math.atan2(local.y,Math.hypot(local.x,local.z)),.55)
   const atlas=x.j.O.clone().add(neck(x).applyQuaternion(x.j.qk))
   x.j.qk=base[i].clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(p,y,0,'YXZ')))
   x.j.O=atlas.sub(neck(x).applyQuaternion(x.j.qk))
   result[i]=Math.round(V(0,0,1).applyQuaternion(x.j.qk).angleTo(d)*180/Math.PI)
  })
 }
 return result
}
