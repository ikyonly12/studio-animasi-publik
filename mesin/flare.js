import * as T from './three/three.module.js'
import {V,sm,rng} from './pahat.js'
import {part,rod} from './boneka.js'
import {sample,weapon,point} from './duel.js'
const cyan='#20e7ff',white='#e8ffff',blue='#225cff',gold='#ff8b23'
function rope(S,ps,r,c,e){
 const o=part(S,new T.TubeGeometry(new T.CatmullRomCurve3(ps),30,r,6,false),c,e)
 o.userData.tanpaBayang=true
}
const arc=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1)))
export function flare(S,s,f){
 if(f>=74&&f<=82||f>=89&&f<=93||f>=123&&f<136){
  for(let i=0;i<2;i++)rope(S,arc(13,u=>{const {tip,grip}=weapon(f-u*(i?3.7:2.8));return tip.clone().lerp(grip,.08+.19*i)}),i?.018:.037,i?gold:"#ffdf8c",2.1)
 }
 if(f>=93&&f<155&&!s.a.hidden){
  const l=s.charge,x=s.fist,origin=point(s.a,s.a.j.elR),d=x.clone().sub(origin)
  const b=V(0,0,1).cross(d).normalize(),a=d.clone().normalize().cross(b)
  for(let i=0;i<l;i++){
   const ps=arc(24,t=>{
    const angle=t*8.3+f*.49+i*Math.PI
    const rad=.34+.27*t
    return origin.clone().addScaledVector(d,t).addScaledVector(b,rad*Math.sin(angle)).addScaledVector(a,rad*Math.cos(angle))
   })
   rope(S,ps,.058,i?cyan:blue,2.3)
   rope(S,ps.map(v=>v.clone().add(V(0,0,.047))),.026,white,3.6)
  }
  if(f>=109){
   const k=sm(109,119,f)*(1-sm(151,155,f))
   for(let i=0;i<3;i++){
    const theta=f*.22+i*2.094
    rope(S,arc(18,t=>{
     const a=theta+1.56*t,r=(.74+.2*Math.sin(f*.45)+.37*t)*k
     return x.clone().add(V(Math.cos(a)*r,Math.sin(a)*r,.52-t))
    }),.033*k,cyan,2.2)
   }
  }
 }
 if(f>=155&&f<169){
  const t=f-155,origin=sample(155).fist
  for(let i=0;i<3;i++){
   const age=t-i*1.6
   if(age<0||age>9)continue
   const r=.72+age*.36
   const ring=part(S,new T.TorusGeometry(r,.087*(1-age/10),6,52),i===1?white:cyan,2.8)
   ring.position.copy(origin).add(V(age*.31,0,0));ring.rotation.y=1.14;ring.rotation.z=.2
  }
 }
 if(f>=129&&f<=142){
  const r=rng(692)
  for(let i=0;i<2;i++){
   const k=f-129-i*4
   if(k<0||k>8)continue
   const x=i?-4.23:-1.57,opacity=Math.sin((k+.3)/9*Math.PI)
   for(const side of [-1,1]){
    rope(S,arc(18,t=>V(x+side*(.35+Math.sin(t*Math.PI)*.86)*opacity,.11+t*4.33,-.18+.58*Math.sin(t*6.28+k*.6))),.085*opacity,i?cyan:'#9d7bff',2.8)
   }
   for(let j=0;j<19;j++){
    const y=.28+r()*3.75,z=.72+r()*.5,px=x+r()-.5
    rod(S,.034,cyan,3,.007,5).place(V(px,y,z),V(px-opacity*(.28+r()*1.93),y+.16,z))
   }
  }
 }
 if(f>=43&&f<=51||f>=146&&f<=154){
  const k=f>=146?f-146:f-43
  for(let i=0;i<6;i++){
   const x=s.a.x-.31,y=.29+i*.37+s.a.y,z=(s.a.z??0)-.21+.18*i
   const L=.27+(1+i%3)*.74*Math.sin((k+.3)*.34)
   rod(S,.039,i%2?cyan:white,1.6,.004,5).place(V(x,y,z),V(x-L,y+.15+.16*i,z))
  }
 }
 for(const at of [30,137,186]){
  const dt=f-at
  if(dt<0||dt>10)continue
  const p=weapon(at).tip
  for(let i=0;i<2;i++){
   const age=dt-2*i
   if(age<0)continue
   const o=part(S,new T.TorusGeometry(.54+age*.32,.063*(1-age/11),5,48),i?gold:'#ffe297',1.86)
   o.rotation.x=1.571;o.position.set(p.x,.067,p.z)
  }
 }
}
