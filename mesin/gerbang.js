import {V,sm,clamp} from './pahat.js'
import {track,point} from './duel.js'
import {body,hand,sole,equip,stride,near,transfer,directDuel,motion} from './duelist.js'
import {weapons} from './combat.js'
export const plan=directDuel()
const deflect=new Set(['guard','bind','disarm'])
export const hits=plan.events.filter(e=>deflect.has(e.response)).map(e=>({...e,f:e.hit,hold:e.m.hold+1}))
const paths=[
 [[0,-3.55],[12,-3.55],[21,-2.85],[27,-2.85],[35,-3.41],[43,-2.75],[50,-2.75],[61,-3.07],[65,-3.07],[73,-3.57],[82,-3.57],[97,-3.19],[106,-2.68],[112,-2.68],[120,-3.68],[139,-3.68],[149,-3.24],[158,-3.24],[171,-2.64],[174,-2.64],[181,-3.34],[198,-2.99],[206,-2.99],[216,-2.49],[239,-2.49]],
 [[0,3.65],[14,3.65],[23,3.13],[30,3.13],[41,2.93],[51,2.93],[61,3],[70,3],[83,2.6],[93,2.6],[104,3.23],[114,3.23],[127,2.66],[136,2.66],[145,3.29],[157,3.29],[170,3.06],[178,3.06],[193,3.62],[202,3.02],[206,3.02],[217,2.74],[221,2.74],[232,3.82],[239,3.82]]]
const window=(t,a,b,c,d)=>sm(a,b,t)*(1-sm(c,d,t))
const pulse=(t,a,b,c)=>window(t,a,b,b,c)
function flight(f,i){
 for(const [a,b,h,style] of (i?[[188,202,1.89,'drive']]:[[79,95,2.11,'vault'],[98,109,1.38,'drive'],[119,139,2.51,'bound'],[163,170,.57,'drive']])){
  if(f>a&&f<b){const u=(f-a)/(b-a);return {u,air:4*u*(1-u)*h,dir:1,style}}
 }
}
const targets={24:[0,2.53,1.04],43:[.05,1.74,1.12],62:[-.21,2.26,1.2],105:[.32,2.85,1.13],171:[.06,1.84,1.27],202:[.12,1.53,1.08],218:[.18,2.49,1.24]}
export const cuts=[0,13,31,51,72,94,113,137,159,180,193,212,224,240]
export function stage(f){
 const k=(...a)=>track(f,a),P=(...a)=>pulse(f,...a),W=(...a)=>window(f,...a)
 const event=hits.find(e=>f>=e.f-9&&f<e.f+8)
 const lock=event?W(event.f-6,event.f,event.f+event.hold-1,event.f+6):0
 const target=event?V(...targets[event.f]):V()
 const states=[],arms=[]
 for(let i=0;i<2;i++){
  const sign=i?-1:1,tool=plan.tools[i],id=plan.ids[i],move=motion(plan,i,f),jump=flight(f,i)
  const stance=stride(f,paths[i],sign)
  const defending=event&&event.side!==i
  const guard=defending?lock:0
  const flinch=hits.reduce((n,e)=>n+(e.side!==i?P(e.f,e.f+3,e.f+10)*Math.min(1,e.m.energy/4):0),0)
  const duck=i?P(72,84,93)+P(180,187,192)+P(200,203,213):P(74,78,81)+P(93,96,100)+P(113,118,121)+P(137,140,145)+P(156,161,165)
  const turn=i?20*P(67,77,84)-19*P(83,88,96)+16*P(140,151,160):17*P(29,36,43)-15*P(43,46,50)+23*P(202,212,218)
  const tilt=i?19*P(120,128,137)-18*P(218,225,233):19*P(157,165,171)+10*P(195,202,208)
  const w=body({id,side:i,f,stance,flight:jump,move,guard,flinch,duck,tilt,turn})
  const y=w.y,load=move?.thrust||0,tension=move?.tension||0
  const base=V(w.x+sign*(.99+.31*load),y+(i?1.66:1.99)+.12*Math.sin(.15*f+i)-.31*duck,i?.85:.97)
  const swing=i?k([0,.21],[14,.14],[21,.09],[34,.66],[45,-.04],[56,.11],[71,.52],[78,-.25],[87,-.21],[94,.71],[107,-.04],[116,1.29],[121,1.33],[128,-.39],[135,-.41],[145,.8],[151,1.16],[155,.45],[168,.66],[179,.74],[194,1.41],[198,1.16],[202,-.33],[211,.15],[218,.28],[222,.88],[239,1.05]):k([0,-.4],[11,-.22],[19,1.1],[32,1.16],[39,-.49],[46,.66],[52,.85],[60,.78],[72,.98],[81,-.16],[88,-.52],[94,.3],[100,1.11],[107,-.39],[116,.65],[130,-.19],[140,.01],[151,1.07],[163,-.37],[173,.71],[184,1.13],[195,.74],[205,.83],[213,-.41],[219,.89],[227,1.31],[239,.62])
  const elevation=clamp(swing*.76+(move?.pitch??swing)*.24,-.66,1.48)
  let az=i?.91*P(69,79,87)-.53*P(87,92,98):(move?.yaw||0)*.47
  if(!i)az+=.39*P(150,162,170)
  let dir=V(sign*Math.cos(elevation)*Math.cos(az),Math.sin(elevation),Math.sin(az))
  if(i){
   base.y-=.48*P(75,87,94)+.48*W(124,128,131,138)
   base.y+=.65*P(109,119,127)+.47*P(182,192,201)
   if(f>=121&&f<=135){
    const floor=V(-.89,.048,.84)
    dir.lerp(floor.sub(base).normalize(),W(121,128,131,135)).normalize()
   }
  }
  if(event){
   const angle=({24:[.81,.08],43:[-.13,.69],62:[.78,.1],105:[-.62,.34],171:[.12,.82],202:[.74,-.36],218:[.86,.12]})[event.f][i]
   const d=i?2.04:1.56
   const goal=target.clone().sub(V(sign*Math.cos(angle),Math.sin(angle),0).multiplyScalar(d))
   goal.y=clamp(goal.y,y+.88,y+2.48)
   base.lerp(goal,lock)
   dir.lerp(target.clone().sub(base).normalize(),lock).normalize()
  }
  // Alternate both arm constraints, then re-aim the shared weapon.
  const shoulder=c=>point(w,w.j['sh'+c])
  const r=w.j.K.lengan+w.j.K.hasta+w.j.K.tangan*.32-.024
  const fix=(c,goal)=>{
   const sh=shoulder(c),delta=goal.clone().sub(sh)
   if(delta.length()>r)base.addScaledVector(delta,r/delta.length()-1)
  }
  const separate=event?Math.min(1,Math.max(0,event.f-f,f-event.f-event.hold+1)):1
  if(!i){
   dir.z+=separate*(.31*lock+.42*W(135,140,145,149))
   dir.normalize()
  }
  const raw=dir.clone()
  const face=point(w,w.j.O.clone().add(V(0,.51,0)))
  const span=.87-.27*Math.abs(dir.y)
  for(let iter=0;iter<32;iter++){
   const test=near(base.clone().addScaledVector(dir,i?-1.21:-.46),base.clone().addScaledVector(dir,weapons[tool].reach),face,face)
   if(test.distance<1.14){const diff=test.p.clone().sub(face).normalize();base.addScaledVector(diff,1.14-test.distance)}
   fix(w.h,base)
   if(i&&f<=219&&!(f>68&&f<100||f>113&&f<141))fix('R',base.clone().addScaledVector(dir,-span))
   dir.copy(raw)
   if(event){
    const pointOfContact=target.clone()
    if(!i)pointOfContact.z+=.125+.39*separate
    dir.lerp(pointOfContact.sub(base).normalize(),lock).normalize()
   }
   if(dir.y*weapons[tool].reach+base.y<.045){
    const h=(.045-base.y)/weapons[tool].reach
    dir.setY(0).setLength(Math.sqrt(1-h*h)).setY(h)
   }
  }
  const a=equip(w,tool,base,dir,false)
  a.span=span
  a.tip.copy(a.grip).addScaledVector(a.dir,a.reach)
  if(i&&f<=219&&!(f>68&&f<100||f>113&&f<141)){
   a.grip2=hand(w,'R',a.grip.clone().addScaledVector(a.dir,-span),V(-.91,-1,.03))
  }
  w.eye=point(w,w.j.O).add(V(0,.51,0))
  w.expression={emosi:i?(f>218?'takut':f>175?'marah':f>134?'nyengir':'tenang'):(f>221?'nyengir':f>=147?'marah':f>104&&f<117?'sakit':'tenang'),merem:[30,31,109,110,134,225].includes(Math.floor(f)+i*2)?1:0,lirik:i?-.024:.023,scar:!i&&f>=108}
  const wake=plan.casts.find(e=>e.side===i&&e.key==="awaken")
  w.power=W(wake.frame,wake.hit+5,i?202:218,i?218:238)
  w.shock=flinch;states.push(w);arms.push(a)
 }
 const [a,b]=states,[L,R]=arms
 if(f>219){
  const t=clamp((f-219)/19),initial=stage(219).R
  const ang=Math.atan2(initial.dir.y,-initial.dir.x)+t*Math.PI*2.97
  R.dir=V(-Math.cos(ang),Math.sin(ang),initial.dir.z*(1-t)).normalize()
  R.grip=initial.grip.clone().lerp(V(6.25,.12,2.55),t)
  R.grip.z+=1.85*Math.sin(Math.PI*t);R.grip.y+=4*t*(1-t)*3.65
  R.grip.y=Math.max(R.grip.y,.1+Math.max(1.21*R.dir.y,-R.reach*R.dir.y))
  R.tip=R.grip.clone().addScaledVector(R.dir,R.reach);R.free=true
 }
 const cross=near(L.grip,L.tip,R.grip,R.tip)
 return {a,b,L,R,tip:R.tip,grip:R.grip,fist:L.grip,cross,focus:cross.center,event}
}
export function camera(C,f,s){
 const i=cuts.findIndex(n=>n>f)-1,u=(f-cuts[i])/(cuts[i+1]-cuts[i]),mid=(s.a.x+s.b.x)/2
 let [x,y,d,az,h,r,F]=[
 [-.45,2.24,19-2*u,.35-.28*u,5.3-3*u,-.04,48],
 [mid,2.2,16.8-1.3*u,-.6+.59*u,1.15,.022,48],
 [0,2.09,16.7,.38-.42*u,4.8-2.1*u,-.043,47],
 [mid,2.14,17.2,-.22+.45*u,1.06,.052,49],
 [0,2.67,18.65,.88-.94*u,11.8-10*u,-.025,47],
 [mid,2.93,18.6,-.37+.48*u,1.12,.052,47],
 [-.7,2.32,18.9,-.83+.95*u,9.9-8.7*u,-.075,47],
 [s.a.x+.64,2.69,8.8-1.35*u,.91-.43*u,2.09,.05,43],
 [0,2.35,18.5-1.24*u,.45-.61*u,1.19,-.04,46],
 [s.b.x-.7,3.53,12.6,-.88+.46*u,1.11,-.11,46],
 [mid,2.63,20.6,-.34+.46*u,3.3-2.2*u,.031,45],
 [0,2.34,15.62,.45-.32*u,1.37,-.049,48],
 [1.5,2.53,20.3,-.19-.21*u,4.7-2*u,.02,48]][i]
 for(const e of [...hits,{f:128,m:{energy:5}}]){
  const t=f-e.f
  if(t<0||t>8)continue
  const n=Math.min(.36,.061*e.m.energy)*Math.exp(-.41*t)*Math.cos(2.3*t)
  x+=e.side?n:-n;y+=.4*n;r+=.08*n;d-=1.37*n
 }
 C.fov=F;C.updateProjectionMatrix();C.position.set(x+d*Math.sin(az),h,d*Math.cos(az));C.lookAt(x,y,0);C.rotateZ(r);C.updateMatrixWorld(true)
 return {i,x,d}
}
