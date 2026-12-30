import * as T from './three/three.module.js'
import {part,rod} from './boneka.js'
import {V,sm,rng,clamp} from './pahat.js'
import {scene,centre,breaks,impacts,win} from './rush.js'
import {bolt,breakFloor} from './palu.js'
import {U} from './lampu.js'
import {point,socket} from './duel.js'
export const sky='vec3 langit(vec2 u){float k=distance(u,vec2(.65,.67));return mix(vec3(1.,.49,.23),vec3(.042,.12,.42),smoothstep(.45,.98,u.y))+vec3(1.,.62,.34)*(.48*exp(-8.*k)+1.7*(1.-smoothstep(.044,.047,k)));}'
const cyan='#41f7ff',violet='#ba71ff',ink='#162340',gold='#ffc344'
const box=(S,x,y,z,w,h,l,c,e=0)=>{const m=part(S,new T.BoxGeometry(w,h,l),c,e);m.position.set(x,y,z);return m}
function hoop(S,p,r,c,rot=0,e=.035){
 const m=part(S,new T.TorusGeometry(r,e,5,48),c,2.9);m.position.copy(p);m.rotation.set(rot,.21,0);return m
}
function car(S,x,z,h,rot,c){
 let g=new T.Group();S.add(g);g.position.set(x,.02+h,z);g.rotation.z=rot
 const b=(...a)=>box(g,...a)
 b(0,.96,0,6.3,1.1,2.9,c);b(-.23,1.91,0,3.79,1.01,2.57,'#17284a')
 b(-.2,2.46,0,3.89,.14,2.69,c);b(.03,1.92,0,.17,1.13,2.66,c)
 for(const k of [-1,1]){
  b(k*3,.91,0,.52,.36,3,k>0?'#ffe8a6':'#ff2919',1.9)
  b(k*1.44,1.22,1.46,.48,.09,.055,ink)
  for(const u of [-1,1]){
   const w=part(g,new T.CylinderGeometry(.62,.62,.55,12),ink);w.rotation.x=1.571;w.position.set(2*k,.61,u*1.33)
   const hub=part(g,new T.CylinderGeometry(.335,.335,.59,10),'#9aacca');hub.position.copy(w.position);hub.rotation.x=1.571
  }
 }
}
export function city(S,f,x){
 const random=rng(628),lift=win(f,174,202,222,239)
 box(S,0,-.21,0,170,.4,135,'#373956')
 for(const side of [-1,1]){
  box(S,0,0,side*5.7,160,.03,.13,gold)
  box(S,0,.09,side*9,160,.23,3.7,'#676483')
  for(let j=-8;j<6;j++)box(S,j*6,.017,side*2.62,3.31,.018,.12,'#ffd692')
 }
 for(let j=-6;j<7;j++)box(S,6,.012,j,.0+3.3,.023,.51,'#adadbe')
 for(let i=-12;i<=9;i++){
  const X=i*7.2,H=8+random()*16,Z=-14-random()*4
  const c=['#34476b','#755270','#15536a','#514369'][Math.abs(i)%4]
  box(S,X,H/2,Z,6.98,H,7,c)
  box(S,X+1,H+1,Z,3,2,4,ink)
  box(S,X,H,Z,7.23,.29,7.3,'#f59671')
  if(Math.abs(X-x)>32)continue
  for(let j=0;j<5;j++){
   const y=6+j*3.11
   if(y+1>H)continue
   box(S,X,y,Z+3.52,6.13,1.98,.09,random()>.59?'#fbac69':'#182e52',random()*.22)
   box(S,X,y-1,Z+3.62,6.36,.12,.49,'#9292ac')
  }
  for(let j=-1;j<2;j++)box(S,X+j*1.57,H*.59,Z+3.64,.116,H*.74,.2,c)
  box(S,X,2,Z+3.74,6.01,4,.3,ink)
  box(S,X,4,Z+4,6.93,1.3,.91,i%2?'#ef5048':'#1aabb4',.45)
  for(let j=0;j<8;j++)box(S,X-2.6+j*.74,4,Z+4.49,.43,random()*.71+.21,.05,'#ffd897',1.25)
  if(i%2===0){
   box(S,X,4,-7.71,.15,8,.15,ink);box(S,X,7.94,-6.5,.15,.15,2.45,ink)
   box(S,X,7.87,-5.25,.75,.21,1.65,'#ffdf9c',1.4)
  }
 }
 for(let j=0;j<30;j++){const h=random()*38+11;box(S,random()*130-65,h/2,-27-random()*33,6.73,h,8,'#36436b')}
 for(let j=-2;j<3;j++)rod(S,.038,ink).place(V(-70,8+j*.25,-7.72),V(70,8+j*.25,-7.72))
 car(S,-25.14-3.62*sm(141,155,f),-.88,.15+4.15*lift+.22*win(f,141,144,145,153),.55*lift+.22*win(f,141,144,145,153),'#ee542e')
 car(S,-14,-5.13,5.1*lift,-.71*lift,'#f6b530')
 car(S,5,-4.81,0,0,'#2784cb')
 // Shelter beside the curb. The front panel fractures only on the return flight.
 for(const k of [-1,1])box(S,-8,3.58,-2.1+k*1.6,.19,7.2,.2,ink)
 box(S,-8,7.25,-2.1,4.6,.23,3.66,'#f98332')
 box(S,-8,6.74,-.3,4.46,.86,.17,'#194f65')
 for(let j=0;j<6;j++)box(S,-9.63+.64*j,6.74,-.18,.38,.19,.09,cyan,.82)
 if(f<111)box(S,-8,5.32,-1.18,.11,2.46,3.16,'#4294ad')
 else for(let j=0;j<49;j++){
  const t=clamp((f-111)/(11+random()*17)),y=random()*5+.8,z=random()*2-1
  const m=part(S,new T.OctahedronGeometry(.15+random()*.47),j%2?'#aeebff':'#2981aa',.24)
  m.position.set(-8-t*(2+random()*9),y*(1-t)+6*t*(1-t)+.16,z+t*(random()-.5)*8)
  m.scale.set(.18,1,.65);m.rotation.set(7*t,4*t,j+t*5)
 }
 for(const e of breaks)if(e.type==='street'&&f>=e.f&&Math.abs(x-e.x)<16)breakFloor(S,e.x,0,f-e.f,1.68)
 if(f>=127)for(let i=0;i<23;i++){
  const u=i/22,t=sm(126+14*u,130+14*u,f)
  if(t>0)box(S,-16-u*6.2,.04+.16*t,random()-.5,.39,.43*t,.51,'#191c36').rotation.z=.58
 }
}
export function effects(S,s,f,clean){
 if(clean)return
 const {a,b}=s,A=centre(a),B=centre(b),p=socket(a,a.j,a.h,.42),q=socket(b,b.j,b.h,.42)
 if(f>150&&f<239){
  const u=sm(164,195,f)*(1-sm(222,239,f))
  for(let i=0;i<34;i++){
   const l=i*2.4+f*.034,rad=3.55+(i%5)*.84
   const m=part(S,new T.DodecahedronGeometry(.09+.083*(i%4)),i%2?'#312c51':'#6a5c88')
   m.position.set(-20+Math.cos(l)*rad,.15+u*(1.65+(i%7)+.52*Math.sin(f*.15+i)),Math.sin(l)*rad-2)
   m.rotation.set(l,i,f*.1)
  }
 }
 for(const [at,end,start,dx] of [[5,17,-13.6,10],[105,128,0,-16],[127,150,-16,-6],[151,174,2,-16],[226,240,-22,4]]){
  if(f<at||f>=end+6)continue
  for(let j=0;j<15;j++){
   const t=(f-at-(end-at)*j/18)/9
   if(t<=0||t>=1)continue
   const m=part(S,new T.IcosahedronGeometry((1-t)*(.22+j%3*.19)),j%2?'#887997':'#b29991')
   m.position.set(start+dx*j/18,.15+t*(j%4)*.64,-.66+(j%3)*.51)
   m.rotation.x=t*4
  }
 }
 const random=rng(40+Math.floor(f))
 const aura=win(f,0,3,13,19)+win(f,85,89,103,111)+win(f,144,154,192,207)+win(f,210,212,225,239)
 for(const [i,g,t,c] of [[0,aura,p,cyan],[1,b.gravity,q,violet]]){
  U.lamp.value[i].set(...t.toArray(),2.7*g);U.lampC.value[i].set(c)
  if(g<.09)continue
  if(i){
   for(let j=0;j<4;j++){const m=hoop(S,t,.46+g*j*.26,c,j*.54+f*.04);m.rotation.y+=j*.46}
   for(let j=0;j<13;j++){
    const r=.56+j*.1,l=f*.17+2.4*j
    const m=box(S,t.x+r*Math.cos(l),t.y+r*Math.sin(l),t.z+Math.sin(l),.16,.24,.16,ink);m.rotation.z=l
   }
  }else{
   for(let j=0;j<3;j++)bolt(S,p,p.clone().add(V(-a.dir*(1+random()*3),random()*3-1.5,random()*1.3)),f+j,c)
   if(a.sprint>.18||f>=89&&f<101)for(let j=0;j<5;j++){
    const u=point(a,a.j[['pin','wrR','anL','anR','wrL'][j]])
    rod(S,.1,c,2.1,.001,6).place(u,u.clone().add(V(-a.dir*(2+random()*5),random()-.5,0)))
   }
  }
 }
 if(f>=70&&f<94){
  const t=sm(73,90,f),v=V(-6,13-13*t,0)
  for(let j=0;j<4;j++)hoop(S,v.clone().add(V(0,.44*j,0)),1.77+.36*j,violet,1.45,.074)
  if(f>=79)for(let j=0;j<6;j++)bolt(S,v.clone().add(V(j*.6-1.5,7,0)),v,f+j,violet)
 }
 for(const [time,x] of [[87,-6],[89,8],[210,-16.8],[212,-28]]){
  const u=(f-time)/7
  if(u>=0&&u<1)for(let j=0;j<2;j++)hoop(S,V(x,2+j,0),2*(1-u)+.13,cyan,1.55,.045)
 }
 if(f>=176&&f<=200){
  const m=hoop(S,V(-18.5,2.96,.62),1.7+Math.sin(f*.51)*.11,violet,.24,.084)
  m.rotation.y=1.39
  for(let j=0;j<3;j++)bolt(S,p,q,f+j,violet)
 }
 for(const e of [...impacts,...breaks]){
  const t=f-e.f
  if(t<0||t>11)continue
  const o=e.type?V(e.x,e.type==='glass'?4:e.type==='car'?2.4:.16,0):e.force?scene(e.f).spot:p
  const g=(e.force??8)*.075+.41
  if(t<6)hoop(S,o,.3+t*.43*g,e.side?violet:'#ffd35d',.14,.062*(1-t/6))
  const r=rng(e.f+78)
  for(let j=0;j<34;j++){
   const v=V(r()-.5,r()-.5,r()-.35).normalize(),u=clamp((t+.3)/(4+r()*8))
   if(u>=1)continue
   const l=g*(r()*3.8+.88),start=o.clone().addScaledVector(v,l*u)
   rod(S,.083*(1-u)*g,j%2?'#fff8bc':'#ff8733',3,.002,5).place(start,o.clone().addScaledVector(v,l*(u+.32*(1-u))))
  }
 }
}
