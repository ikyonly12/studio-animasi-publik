import {impulse} from './reaksi.js'
import * as T from './three/three.module.js'
import {part,rod} from './boneka.js'
import {V,rng,clamp,sm} from './pahat.js'
export function hammer(){
 const g=new T.Group()
 const steel='#263046',light='#fddd8b',hot='#ff5319'
 const tube=(y,h,r,c,e=0)=>part(g,new T.CylinderGeometry(r,r,h,12),c,e).position.y=y
 tube(.62,2.48,.09,steel);tube(-.52,.14,.15,light);tube(.58,.12,.158,light)
 for(let i=0;i<4;i++)tube(.75+i*.12,.052,.103,hot,1.1)
 const core=part(g,new T.BoxGeometry(.67,.61,.63),'#822136')
 core.position.y=1.64
 for(let i of [-1,1]){
  for(const [x,r,w,color,e] of [[.32,.408,.235,steel,0],[.45,.414,.054,hot,2.2],[.52,.4,.11,light,0],[.61,.362,.095,steel,0]]){
   const p=part(g,new T.CylinderGeometry(r,r,w,10),color,e)
   p.rotation.z=1.571;p.position.set(i*x,1.64,0)
  }
 }
 const disk=part(g,new T.CylinderGeometry(.25,.25,.74,8),light);disk.rotation.x=1.571;disk.position.y=1.64
 const gem=part(g,new T.OctahedronGeometry(.212),hot,1.6)
 gem.position.set(0,1.64,.385);gem.scale.z=.36
 g.set=({grip,dir})=>{g.position.copy(grip);g.quaternion.setFromUnitVectors(V(0,1,0),dir);g.updateMatrixWorld(true)}
 return g
}
export function breakFloor(scene,x,z,t,force){
 if(t<0)return
 const r=rng(731+Math.round(force)),s=sm(-1,5,t)
 for(let i=0;i<11;i++){
  const a=i*2.4
  let p=V(x,.024,z)
  for(let k=0;k<4;k++){
   const b=a+r()*.84-.42
   const to=p.clone().addScaledVector(V(Math.sin(b),0,Math.cos(b)),(.25+r()*.34)*s*force)
   rod(scene,.035-k*.007,'#1a1328',0,.027-k*.007,5).place(p,to)
   p=to
  }
 }
 for(let i=0;i<33;i++){
   const a=r()*6.28,h=r()*2.08+.21,l=r()*2.15+.32,dt=clamp(t/(8+11*r()))
   const size=.045+r()*.155
   const m=part(scene,new T.DodecahedronGeometry(size,0),i%2?'#4f5371':'#81839b')
   m.position.set(x+Math.sin(a)*l*dt*force,.024+size*.4+4*h*dt*(1-dt),z+Math.cos(a)*l*dt*force)
   m.scale.y=.48;m.rotation.set(dt*a,a,dt*9)
 }
}
export function bolt(group,a,b,f,c){
 const r=rng(567+f),d=b.clone().sub(a)
 let p=a
 for(let i=1;i<=12;i++){
  const to=a.clone().addScaledVector(d,i/12)
  if(i<12)to.add(V(r()-.5,r()-.5,r()-.5).multiplyScalar(.43))
  rod(group,.044,c,3.6,.026,5).place(p,to).userData.tanpaBayang=true
  p=to
 }
}

// Retained rubble, panel dropped by the second ground impact, rail reaction, rooftop wind.
