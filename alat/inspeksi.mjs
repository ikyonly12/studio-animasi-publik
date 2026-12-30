import {scene,camera,cuts,hits} from '../mesin/retur.js'
import {point} from '../mesin/duel.js'
import {PerspectiveCamera} from '../mesin/three/three.module.js'
import {collision} from '../mesin/taktik.js'
import {V} from '../mesin/pahat.js'
const C=new PerspectiveCamera(45,9/16,.1,120)
export function inspect(){
 const reports={slide:[],floor:[],occlusion:[],self:[],edge:[],length:[]}
 let prev
 for(let f=0;f<240;f++){
  const s=scene(f);camera(C,f,s)
  const ha=point(s.a,s.a.j.O),hb=point(s.b,s.b.j.O)
  const a=ha.clone().project(C),b=hb.clone().project(C)
  if(!s.a.hidden&&Math.abs(a.x-b.x)<.34&&Math.abs(a.y-b.y)<.21)reports.occlusion.push(f)
  if(!s.a.hidden&&![0,6,13,17].includes(cuts.findIndex(x=>x>f)-1)&&Math.max(Math.abs(a.x),Math.abs(b.x))>.87)reports.edge.push(f)
  if(prev&&collision(prev.tip,s.tip,point(prev.b,prev.b.j.O),hb,1.15))reports.self.push(f)
  for(const k of ['a','b']){
   const w=s[k],j=w.j
   if(w.hidden)continue
   for(const side of ['R','L']){
    const p=point(w,j['an'+side]),base=point(w,j['an'+side].clone().add(V(0,-j.K.mata,0).applyQuaternion(j['qf'+side])))
    if(base.y<-.065)reports.floor.push(f)
    if(Math.abs(j['wr'+side].distanceTo(j['el'+side])-j.K.hasta)>.01)reports.length.push(f)
    if(prev&&!prev[k].hidden&&base.y<.04&&w.y===0&&prev[k].y===0){
     const q=point(prev[k],prev[k].j['an'+side])
     if(Math.abs(q.y-p.y)<.035&&Math.hypot(p.x-q.x,p.z-q.z)>.24)reports.slide.push(f)
    }
   }
  }
  prev=s
 }
 for(const k in reports)reports[k]=[...new Set(reports[k])]
 return reports
}
console.log(JSON.stringify(inspect()))
