// Procedural charge preview. The fist-local axis also orients the two spring coils.
import * as T from './three/three.module.js'
import {bahan,U} from './lampu.js'
import {rng} from './pahat.js'
export function isiDaya(actor,side,level){
 if(![1,2].includes(level))throw Error('Muatan harus 1 atau 2')
 const j=actor.userData.j,dir=j['df'+side],origin=j['wr'+side].clone().addScaledVector(dir,.21*j.K.tangan)
 const root=new T.Group()
 root.position.copy(origin)
 root.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir)
 actor.add(root)
 const add=(geo,c,em)=>{
  geo.setAttribute('p0',geo.attributes.position)
  geo.setAttribute('ao',new T.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(1),1))
  const m=new T.Mesh(geo,bahan({c,em,jenis:4}))
  m.userData.tanpaBayang=true;root.add(m);return m
 }
 for(let i=0;i<2;i++){
  const radius=.54+i*.114
  for(let k=0;k<3;k++){
   const m=add(new T.TorusGeometry(radius,.052,8,42,1.75),i<level?'#34edff':'#3673b6',i<level?2.8:.12)
   m.rotation.z=k*2*Math.PI/3+i*.66
   m.position.z=-.13+i*.29
  }
 }
 const rand=rng(235)
 for(let k=0;k<level*13;k++){
  const a=rand()*Math.PI*2,r=.67+rand()*.23
  const shard=add(new T.OctahedronGeometry(.043),'#c6ffff',1.6)
  shard.position.set(Math.cos(a)*r,Math.sin(a)*r,rand()*.54-.28)
  shard.scale.x=1+rand()*3;shard.rotation.z=a+1.2
 }
 actor.updateMatrixWorld(true)
 const p=root.getWorldPosition(new T.Vector3())
 U.lamp.value[1].set(p.x,p.y,p.z+.21,.91*level)
 U.lampC.value[1].set('#36efff')
}
