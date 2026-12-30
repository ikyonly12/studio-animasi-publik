import * as T from './three/three.module.js'
import {V,rng,clamp,sm} from './pahat.js'
import {scene,hits} from './retur.js'
import {part,rod} from './boneka.js'
import {bolt,breakFloor} from './palu.js'
import {U} from './lampu.js'
const blue='#40ecff',gold='#ffa02a'
const boxes=(S,p,w,h,d,c,e=0)=>{
 const m=part(S,new T.BoxGeometry(w,h,d),c,e);m.position.copy(p);return m
}
const ray=(S,p,q,r,c,e=1)=>rod(S,r,c,e,.002,5).place(p,q)
function ring(S,p,r,c,z=0){
 const m=part(S,new T.TorusGeometry(r,.037,5,50),c,2)
 m.position.copy(p);m.rotation.x=z;return m
}
function wall(S,f){
 const random=rng(785)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  const pos=V(-7.34,i*.72+.36,(j-4)*1.11+(i%2)*.55)
  const d=Math.hypot(pos.y-3.4,pos.z)
  const t=clamp((f-70-d*.46)/(11+random()*11)),p=pos.clone()
  if(d<2.01){
   p.x-=t*(.81+random()*2.1);p.y=(1-t)*p.y+.24*t+t*(1-t)*random()*6;p.z+=t*(p.z+random()-.5)
  }
  const m=boxes(S,p,.48,.687,1.074,i===7?'#d4b9ae':(i+j)%3?'#6d4657':'#925567')
  if(d<2.01)m.rotation.set(t*5,t*4,t*7)
 }
 for(const z of [-4.8,4.71]){
  boxes(S,V(-7.34,2.97,z),.89,5.94,.57,'#29324c')
  boxes(S,V(-7.34,5.94,z),.9,.13,.59,gold,2)
 }
}
function burst(S,p,t,n,color,k=1){
 const rnd=rng(911)
 for(let i=0;i<n;i++){
  const u=clamp(t/(3+rnd()*8)),a=rnd()*6.28,l=(.8+rnd()*2.1)*k
  const dir=V(Math.cos(a),Math.sin(a),rnd()-.18).multiplyScalar(l)
  if(u>=1)continue
  const q=p.clone().addScaledVector(dir,u)
  if(q.y<0)continue
  ray(S,q,p.clone().addScaledVector(dir,u+.31*(1-u)),.053*(1-u)*k,i%3?color:'#fff8d0',2.6)
 }
}
export function arena(S,s,f,clean){
 wall(S,f)
 const t=f-208
 if(t>=0){
  const c=scene(208).tip;c.y=.05;breakFloor(S,c.x,c.z,t,1.78)
  const rnd=rng(972)
  for(let i=0;i<18;i++){
   const a=i*.349,l=1.36+rnd()*.65,u=sm(0,5,t),v=sm(6,21,t)
   const p=c.clone().add(V(l*Math.cos(a),.08+u*(.34+rnd()*.93)*(1-v*.78),l*Math.sin(a)))
   const m=boxes(S,p,.63,.28,.52,'#424061');m.rotation.set(.23*u,-a,-u*(.6+rnd()))
   ray(S,c,p,.048,gold,1.7)
  }
  if(!clean&&t<10)ring(S,c,1+t*.65,gold,1.55)
 }
 const scar=V(.29,.036,.95),end=V(scene(Math.min(15,f)).tip.x,.036,.95)
 if(f>0)ray(S,end,scar,.049,'#281724',0)
 if(clean)return
 if(f<16)burst(S,end,f%4+1,19,gold,.48)
 for(const e of hits){
  const age=f-e.f
  if(age<0||age>=10)continue
  const z=scene(e.f)
  const p=e.n==='kick'?z.toe:e.n==='wall'?V(-7,3.55,.53):['crater','lift'].includes(e.n)?z.tip:z.fist
  const c=['kick','wall','lift','crater'].includes(e.n)?gold:blue
  burst(S,p,age+.8,12+e.power*3,c,e.power/(e.n==='kick'?8:5))
  if(age<5&&e.n!=='crater')ring(S,p,.36+age*.35,c).rotation.y=.83
  U.lamp.value[1].set(...p.toArray(),e.power*.65*(1-age/10)**3);U.lampC.value[1].set(c)
 }
 if(f>=162&&f<=215){
  const p=s.tip,k=sm(162,200,f)*(1-sm(208,216,f))
  for(let i=0;i<4;i++){
   const a=f*.44+i*1.57
   bolt(S,p,p.clone().add(V(Math.sin(a),Math.cos(a),.4).multiplyScalar(2.45*k)),f+i,gold)
  }
  if(k>.04)ring(S,p,k*.97,gold).rotation.y=f*.44
  U.lamp.value[0].set(...p.toArray(),5*k);U.lampC.value[0].set('#ff6a23')
 }
 for(const [l,h,key,c] of [[23,30,'fist',blue],[37,39,'fist',blue],[58,60,'toe',gold],[82,90,'fist',blue],[115,126,'tip',gold],[140,146,'tip',gold],[188,208,'tip',gold]]){
  if(f<l||f>h)continue
  let a=s[key]
  for(let i=1;i<8;i++){
   const b=scene(f-.49*i)[key]
   ray(S,a,b,.119*(1-i/8),c,2);a=b
  }
 }
 if(f>=199&&f<217)for(const [x,start] of [[-2.2,199],[4.98,204]]){
  const u=clamp((f-start)/11)
  if(u>0&&u<1){
   const p=V(x,2,0)
   const m=ring(S,p,2.36,blue);m.scale.x=.56*Math.sin(u*Math.PI);m.rotation.y=.49
   burst(S,p,u*8,26,blue)
  }
 }
 if(f>=206){
  U.lamp.value[1].set(...s.fist.toArray(),2.3);U.lampC.value[1].set(blue)
  for(let j=0;j<3;j++)bolt(S,s.fist,s.fist.clone().add(V(Math.sin(f*.29+j*2),Math.cos(f*.29+j*2),.35).multiplyScalar(1.16)),f+j,blue)
 }
}
