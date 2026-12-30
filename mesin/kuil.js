import * as T from './three/three.module.js'
import {part,rod} from './boneka.js'
import {V,sm,rng,clamp} from './pahat.js'
import {bolt,breakFloor} from './palu.js'
import {plan,hits,stage} from './gerbang.js'
import {U} from './lampu.js'
export const sky='vec3 langit(vec2 u){float k=distance(u,vec2(.61,.69));return mix(vec3(1.0,.47,.24),vec3(.058,.17,.43),smoothstep(.39,1.,u.y))+vec3(1.,.61,.27)*(.85*exp(-8.*k)+1.5*(1.-smoothstep(.051,.053,k)));}'
const gold='#ffb349',bright='#ffe4aa',red='#ae2821',ink='#1c2237',wood='#552235'
function box(S,x,y,z,X,Y,Z,c,e=0){
 const m=part(S,new T.BoxGeometry(X,Y,Z),c,e);m.position.set(x,y,z);return m
}
function pole(S,x,y,z,r,h,c,e=0){
 const m=part(S,new T.CylinderGeometry(r*.92,r,h,12),c,e);m.position.set(x,y,z);return m
}
function lantern(S,x,y,z){
 pole(S,x,y,z,.036,1.2,ink)
 const g=part(S,new T.SphereGeometry(.365,12,8),'#ff4c21',1.3);g.position.set(x,y-.67,z);g.scale.y=1.26
 for(let k=-2;k<=2;k++)pole(S,x,y-.67+k*.19,z,.374-.029*k*k,.026,wood)
 pole(S,x,y-1.16,z,.14,.16,gold,.43);pole(S,x,y-1.43,z,.044,.4,red)
}
function gate(S,x,y,z,r){
 const b=(a,h,d,w,t,l,c)=>box(S,x+a*r,y+h*r,z+d*r,w*r,t*r,l*r,c)
 for(const side of [-1,1]){
  const X=x+side*4.47*r
  pole(S,X,y+4.3*r,z,.38*r,8.6*r,red)
  for(const [h,t,radius,c] of [[.4,.79,.56,ink],[.91,.19,.48,gold],[6.1,.14,.45,wood],[7.82,.32,.55,gold]])pole(S,X,y+h*r,z,radius*r,t*r,c)
  b(side*4.47,8.12,0,1.85,.45,1.31,wood)
  for(let j=0;j<4;j++)b(side*(3.06+j*1.12),8.58+j*j*.062,0,1.26,.51,1.63,ink).rotation.z=side*(.03+.09*j)
 }
 b(0,6.63,0,11.56,.34,.49,red);b(0,8.12,0,12.88,.53,1.08,red);b(0,8.57,0,5.85,.52,1.61,ink)
 b(0,7.34,.35,1.31,1.71,.21,gold);b(0,7.34,.49,1.12,1.51,.15,ink)
 b(0,7.34,.61,.61,.61,.06,gold).rotation.z=.785
}
function pagoda(S,x,z,h){
 for(let i=0;i<5;i++){
  const y=h+2.57*i,w=5.34-i*.64
  box(S,x,y,z,w,2.55,w,wood)
  for(let j=-1;j<=1;j++)box(S,x+j*w*.31,y,z+w*.51,w*.19,1.2,.1,gold,.69)
  const g=part(S,new T.ConeGeometry(w*1.19,1.98,4),ink)
  g.position.set(x,y+1.62,z);g.rotation.y=.785
  box(S,x,y+.68,z,w*1.64,.18,w*1.64,red)
 }
 pole(S,x,h+14,z,.12,4,gold)
}
export function temple(S,f){
 const r=rng(823)
 box(S,0,-.385,0,54,.74,54,'#263147')
 for(let j=4;j<=14;j++){
  box(S,0,-.118,j*1.92,53,.236,1.896,j%3===0?"#37445f":"#455371")
  for(let k=-6;k<=6;k++)box(S,k*3.84,.014,j*1.92,.022,.005,1.9,"#232f47")
  if(j===5||j===8)for(const d of [-.08,.08])box(S,0,.024,j*1.92+d,53,.013,.033,gold,.2)
 }
 for(let i=-7;i<=7;i++)for(let j=-3;j<=3;j++)
  box(S,i*2.12+(j%2)*1.06,-.118,j*1.92,2.096,.236,1.896,['#57647a','#637285','#505d76','#626b83'][Math.floor(r()*4)])
 for(const rad of [4.65,4.75,5.14]){
  const o=part(S,new T.TorusGeometry(rad,.022,4,100),gold,.32);o.position.y=.016;o.rotation.x=1.571
 }
 for(const side of [-1,1]){
  for(let j=0;j<6;j++){
   const x=side*(2.9+j*2.1)
   box(S,x,.8,-5.78,.31,1.58,.31,red)
   box(S,x,1.61,-5.78,.42,.12,.42,gold)
  }
  for(const h of [.43,1.32])box(S,side*8,h,-5.78,10.7,.145,.21,red)
  for(let j=0;j<3;j++)lantern(S,side*(3.93+j*2.21),6.49,-6.36)
  pagoda(S,side*16,-27,-3.7)
  pagoda(S,side*28,-40,-.2)
 }
 gate(S,0,0,-6.66,1);gate(S,-1,-1.65,-17,.87)
 for(let i=0;i<19;i++){
  const x=r()*118-59,h=r()*14+9,z=-41-r()*28
  const m=part(S,new T.ConeGeometry(5+r()*13,h,7),i%2?'#405273':'#415e75')
  m.position.set(x,h*.5-6,z)
 }
 for(let i=0;i<19;i++){
  const x=(i%2?1:-1)*(5+r()*16),h=r()*7+3,z=-9-r()*14
  pole(S,x,h*.43-1,z,.135,h,wood)
  for(let j=0;j<3;j++){
   const g=part(S,new T.ConeGeometry(2.2-.44*j,3.8-j*.51,8),j%2?'#174456':'#243549')
   g.position.set(x,h*.51+1.15*j,z)
  }
 }
 for(let i=0;i<9;i++){
  const x=(i%2?1:-1)*(7.5+r()*6),z=-5-r()*6
  pole(S,x,2.7,z,.21,6.8,wood)
  for(let j=0;j<8;j++){
   const o=part(S,new T.DodecahedronGeometry(.95+r()*.92),['#ff8c75','#cf3855','#f15f63'][j%3])
   o.position.set(x+r()*4-2,4.6+r()*2.45,z+r()*2);o.scale.y=.55
  }
 }
 for(let i=0;i<62;i++){
  const x=r()*27-13.5,y=r()*10,z=r()*9-5
  const t=f*.026+r()*5,fall=(y+20-t*.65)%10
  const o=part(S,new T.OctahedronGeometry(.041+.047*r()),i%2?'#ff996c':'#ff607b',.31)
  o.position.set(x+Math.sin(t)+f*.012,fall,z);o.scale.set(1.5,.23,.77);o.rotation.set(t,t*1.7,t*2)
 }
}
export function magic(S,s,f,clean){
 const p=stage(128).R.tip
 if(f>=128)breakFloor(S,p.x,p.z,f-128,1.48)
 if(clean)return
 const colors=['#45fcff','#ff8c28']
 for(const [i,w] of [s.a,s.b].entries()){
  const tool=i?s.R:s.L
  for(const e of plan.casts.filter(e=>e.side===i&&f>=e.frame&&f<e.until&&!e.blocked)){
   const a=e.at(f)
   if(a.glow<.06)continue
   for(const [j,v] of a.paths.entries()){
    const start=tool.grip.clone().lerp(tool.tip,(j+1)/(e.count+1)),end=start.clone().addScaledVector(v,.58).add(V(0,.15*Math.cos(j+f),.23))
    rod(S,.022*a.glow,e.color,2,.001,5).place(start,end)
   }
  }
  if(w.power>.01){
   const tint=colors[i],g=Math.min(1.5,w.power)
   U.lamp.value[i].set(...tool.grip.toArray(),g*2.45);U.lampC.value[i].set(tint)
   if(!tool.free)for(let j=0;j<3;j++){
    const a=j*2.094+f*.18
    const m=part(S,new T.TorusGeometry(.63+g*.18,.023,5,22,1.56),tint,2)
    m.position.set(w.x,w.y+1.66,w.z||0);m.rotation.set(1.25,.21,a)
   }
   if(i){
    for(let j=0;j<6;j++){
     const a=j*1.047+f*.124
     const m=part(S,new T.OctahedronGeometry(.107+g*.092),j%2?'#70352b':tint,j%2?0:1.6)
     m.position.copy(tool.grip).lerp(tool.tip,j/6).add(V(0,.34*Math.sin(a),.34*Math.cos(a)));m.rotation.y=a
    }
   }else for(let j=0;j<2;j++)bolt(S,tool.grip,tool.tip.clone().add(V(0,.13*Math.sin(f+j*3),.12*j)),f+j,tint)
  }
 }
 for(const event of plan.events){
  const dt=f-event.hit
  if(dt< -4||dt>2||event.key==='feint')continue
  const key=event.side?'R':'L'
  let last=s[key].tip
  for(let j=1;j<=7;j++){
   const q=stage(f-j*.37)[key].tip
   if(last.distanceTo(q)>.026)rod(S,.071*(1-j/8),colors[event.side],2,.01,5).place(last,q)
   last=q
  }
 }
 for(const e of [...hits,{f:128}]){
  const t=f-e.f
  if(t<0||t>8)continue
  const at=e.f===128?p:stage(e.f).focus,random=rng(27+e.f)
  const size=e.f>=200?1.65:1
  for(let j=0;j<27;j++){
   const a=random()*6.28,v=V(Math.cos(a),Math.sin(a),random()*.74),u=clamp((t+.36)/(3+random()*6)),l=(.54+random()*1.63)*size
   if(u>=1)continue
   const start=at.clone().addScaledVector(v,l*u)
   if(start.y<0)continue
   rod(S,.044*size*(1-u),j%2?'#ffca58':'#ffffe6',3.5,.001,4).place(start,at.clone().addScaledVector(v,l*(u+.31*(1-u))))
  }
  if(t<5){
   const g=part(S,new T.TorusGeometry((.22+t*.32)*size,.032,4,40),t%2?bright:gold,2)
   g.position.copy(at);g.rotation.y=.79
  }
 }
}
