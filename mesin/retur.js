import {sample as old,point,socket,track,blend} from './duel.js'
import {sm,V,clamp} from './pahat.js'
import {rangka,ik,qe} from './rangka.js'
import {TOKOH} from './tokoh.js'
import {support} from './langkah.js'

export const beats=[
 [0,'drag',1],[21,'dash',2],[30,'jab',3],[39,'cross',5],[49,'catch',1],[60,'kick',8],[70,'wall',8],[80,'rebound',4],[90,'counter',6],[103,'feint',2],[110,'vault',2],[119,'sweep',4],[146,'lift',8],[165,'charge',3],[177,'bounce',2],[183,'launch',4],[201,'blink',2],[208,'crater',10],[220,'return',3]
].map(([f,n,power])=>({f,n,power}))
export const hits=beats.filter(b=>['jab','cross','kick','wall','counter','lift','crater'].includes(b.n))
const frameMap=[[0,30],[14,30],[19,42],[27,52],[30,55],[34,59],[39,65],[40,66],[44,61],[49,65],[52,66],[58,69],[70,69],[78,69],[83,61],[87,52],[90,65],[91,66],[96,70],[103,71],[110,71],[119,77],[131,83],[137,87],[146,93],[149,95],[159,105],[170,113],[183,120],[196,130],[202,134],[205,135],[208,137],[213,141],[224,146],[239,151]]
function clock(f){
 let i=frameMap.findIndex(([k])=>k>f)
 if(i<1)return f<0?30:151
 const [a,b]=frameMap[i-1],[c,d]=frameMap[i]
 return b+(d-b)*(f-a)/(c-a)
}
const pulse=(f,a,b,c)=>sm(a,b,f)*(1-sm(b,c,f))
export function scene(f){
 const t=clock(f),s=old(t),{a,b,p,q}=s
 const k=(...keys)=>track(f,keys),P=(...args)=>pulse(f,...args)
 const arc=(l,r,h)=>h*Math.max(0,1-((2*f-l-r)/(r-l))**2)
 if(f>23&&f<27)a.y+=.21*arc(23,27,1)
 if(f>112&&f<116){const w=P(112,114,116);q.kR[2]-=.19*w;q.kR[1]+=.09*w}
 const shift=k([0,1.88],[15,.12],[20,0])
 if(f<19){b.x+=shift;a.x=-3.65;a.y=0;Object.assign(p,blend(old(12).p,p,sm(14,19,f)));p.kep[1]+=14*P(2,11,18);q.kep[1]-=19*P(0,11,18)}
 if(f>=41&&f<90){
  const hold=sm(41,48,f)*(1-sm(54,58,f))
  const brace=sm(51,57,f)*(1-sm(65,76,f)),release=sm(54,57,f)
  
  const pivot=sm(50,60,f)*(1-sm(63,78,f))
  b.x=k([41,1.97],[49,1.77],[52,1.77],[58,.64],[64,.64],[72,1.25],[81,1.97])
  b.z=0;b.yaw=-1.35-.21*brace
  Object.assign(q,blend(q,movesFrom(55,'q'),sm(41,46,f)*(1-sm(86,89,f))))
  Object.assign(q,blend(q,{...q,tR:[-.11,.12,.94],dR:[-.12,.13,.98],jR:'buka',put:[8,28,-4],dada:[6,20,-3],kep:[-8,-65,0]},hold))
  q.put[1]-=31*pivot;q.dada[0]-=23*brace;q.kep[0]+=20*brace
  q.tL[0]+=.07*brace;q.tL[1]-=.17*brace;q.tL[2]-=.54*brace
  q.pel[1]-=.12*P(49,53,57)+.11*P(64,68,75)
  q.kR[1]+=.13*P(66,69,73)
  q.kR[2]+=.53*sm(50,53,f)*(1-sm(53,58,f))
  q.kL[1]+=.13*P(73,76,80)
  a.x=k([41,-1.74],[49,-2.42],[53,-2.49],[54,-2.44],[57,-2.16],[61,-2.16],[70,-4.51],[72,-4.51],[76,-4.11],[81,-4.82],[86,-3.51],[90,-1.757])
  a.z=0
  if(f>61&&f<=70)a.x=-2.16-(f-61)*2.35/9
  a.y=f<=61?0:f<=70?1.26*(f-61)/9+arc(61,70,.68):1.26*(1-sm(70,78,f))+arc(80,90,1.36)
  a.roll=.79*sm(61,70,f)*(1-sm(70,78,f))-.32*P(81,85,90)
  a.y+=Math.sin(a.roll)**2*.6
  if(f>48&&f<=54)Object.assign(p,blend(p,movesFrom(65,'p'),sm(48,49,f)))
  if(f>54&&f<81){
   const state=blend(movesFrom(65,'p'),movesFrom(52,'p'),release)
   state.dada[0]+=15*P(58,61,64);state.kep[0]-=16*P(58,61,64)
   state.tR=[.4,-.51,.12].map((x,i)=>state.tR[i]*(1-release)+release*x)
   state.tL[0]+=.46*release
   Object.assign(p,blend(p,blend(state,movesFrom(164,'q'),sm(61,66,f)),1-sm(74,81,f)))
  }
  if(f<80){p.kep[2]+=18*P(70,72,77);p.dada[0]-=21*P(70,73,78)}
  if(f>=80&&f<88)p.dada[0]+=11*P(80,85,88)
 }
 if(f>96&&f<114){
  let u=P(96,104,114)
  Object.assign(q,blend(q,movesFrom(23,'q'),u))
  s.angle+=( -.17-s.angle)*u
  p.pel[1]-=.18*P(99,107,113);a.x-=.53*P(99,108,114)
 }
 if(f>=132){
  a.x=k([132,-2.26],[145,-2.24],[146,-2.135],[147,-2.19],[148,-2.16],[149,-2.14],[159,-3.85],[172,-3.86],[185,-3.4],[198,-2.2],[202,-2.2],[206,4.98],[222,4.98],[239,4.35])
  a.hidden=f>=202&&f<=205
  a.y=arc(148,177,2.56)+arc(177,184,.37)+arc(206,220,.77)
  a.roll=.83*P(149,160,176)
  a.yaw=1.35-2.7*sm(202,206,f)
  a.scale=1-.06*P(146,147,149)-.11*P(174,178,184)
  s.charge=f>=206?2:0
  if(f>=149)Object.assign(p,blend(p,movesFrom(165,'q'),P(149,154,179)))
  if(f>=172)Object.assign(p,blend(p,blend(movesFrom(84,'p'),movesFrom(62,'p'),sm(178,195,f)),sm(172,178,f)))
  if(f>207){b.y=0;b.x=1.16;Object.assign(q,blend(movesFrom(137,'q'),movesFrom(181,'q'),sm(214,239,f)));q.kep[1]-=36*sm(222,238,f)}
 }
 for(const [w,r] of [[a,p],[b,q]]){
  if(w===a&&(f>=41&&f<90||f>=148)){
   delete r.flight
   if(w.y>.01)r.flight={u:f<78?clamp((f-61)/17):f<90?(f-80)/10:f<177?(f-148)/29:f<184?(f-177)/7:(f-206)/14,air:w.y,dir:1,style:'vault'}
  }
  const K=TOKOH[w.id].K
  support(r,K);w.j=rangka(K,r)
 }
 if(f>51&&f<71){
  const j=b.j,K=j.K,u=sm(51,56,f)*(1-sm(66,71,f))
  const v=sm(56,60,f)*(1-sm(62,66,f))
  const ankle=j.anL.clone().lerp(j.hpL.clone().add(V(.14,-.12+.21*v,.34+.99*v)),u)
  const leg=ik(j.hpL,ankle,K.paha,K.betis,V(.1,1,.42))
  j.knL=leg.m;j.anL=leg.e;j.qfL.slerp(qe(22-33*v,0,0),u)
 }
 s.toe=point(b,b.j.anL.clone().add(V(0,-.16,.95).applyQuaternion(b.j.qfL)))
 s.chest=point(a,a.j.pin)
 s.grip=socket(b,b.j,'L')
 s.guard=socket(a,a.j,'R',.42);s.fist=socket(a,a.j,'R',.58)
 if(f>=44&&f<=59){
  const j=b.j,K=j.K,u=sm(44,49,f)*(1-sm(54,57,f))
  const target=s.fist.clone().add(V(.242,0,-.05)).sub(V(b.x,b.y,b.z||0)).applyAxisAngle(V(0,1,0),-b.yaw)
  const axis=V(-1,.12,.13).normalize().applyAxisAngle(V(0,1,0),-b.yaw)
  const arm=ik(j.shR,j.wrR.clone().lerp(target.addScaledVector(axis,-.61),u),K.lengan,K.hasta,V(.2,-1,0))
  j.wrR=arm.e;j.elR=arm.m;j.dfR.lerp(axis,u).normalize()
 }
 if(f>=49&&f<90||f>=96&&f<114||f>=208){
  const angle=f<90?k([49,-1.53],[59,-1.84],[72,-1.45],[90,-1.62]):f>=208?k([208,1.612],[218,1.612],[239,2.1]):s.angle
  s.dir.lerp(V(-Math.sin(angle),Math.cos(angle),0),f<90?sm(49,54,f):f>=208?1:P(96,104,114)).normalize()
 }
 if(f>=138&&f<155){
  const offset=track(f,[[138,-1.23],[143,-1.19],[146,-.13],[148,-.13],[152,1.44],[155,.33]])
  s.dir.lerp(s.guard.clone().add(V(0,offset,.03)).sub(s.grip).normalize(),sm(138,143,f)*(1-sm(151,155,f))).normalize()
 }
 if(f>120&&f<132)s.dir.lerp(V(-.85,-.2,-.48).normalize(),sm(120,124,f)*(1-sm(127,132,f))).normalize()
 if(s.grip.y+1.64*s.dir.y<.667){
  s.dir.y=0;s.dir.normalize()
  const y=(.667-s.grip.y)/1.64
  s.dir.multiplyScalar(Math.sqrt(1-y*y));s.dir.y=y
 }
 s.tip=s.grip.clone().addScaledVector(s.dir,1.64)
 s.face=point(b,b.j.O.clone().add(V(0,.58,0).applyQuaternion(b.j.qk)))
 s.faceA=f<18?{emosi:'takut'}:f<49?{emosi:'marah'}:f<60?{mulut:'o'}:f<79||f>=146&&f<183?{emosi:'sakit',merem:f===70||f===71?1:0}:f>222?{emosi:'nyengir',scar:true}:{emosi:'marah',scar:f>=79}
 s.faceB=f<24||f>=49&&f<77||f>=155&&f<180?{emosi:'nyengir'}:f>212?{emosi:'takut',bruise:true}:f>=30&&f<42||f>=90&&f<97?{emosi:'sakit'}:{emosi:'marah',bruise:f>=42}
 return s
}
const cache=new Map()
function movesFrom(f,k){if(!cache.has(f))cache.set(f,old(f));return cache.get(f)[k]}
export const cuts=[0,13,21,35,45,63,67,79,87,98,111,132,144,154,177,194,212,222,240]
export function camera(C,f,s){
 const i=cuts.findIndex(t=>t>f)-1,u=(f-cuts[i])/(cuts[i+1]-cuts[i]),mid=(s.a.x+s.b.x)/2
 let [x,y,d,az,h,r,fov]=[
 [s.tip.x+.4,1.12,6.2,-.57+.3*u,.43,-.08,43],[mid,2,17.9,.18,2,0,48],
 [mid,2.1,15.2-2*u,-.32+.42*u,1.5,.05,47],[0,2.53,11.9,.35-.23*u,4.3,-.06,43],
 [-.59,2.06,13.28+.75*u,-.12+.19*u,1.12,.03,47],[mid-.92,2.85,21.3,.27-.33*u,6.1,.09,52],
 [-5.62+1.3*u,2.63,11.5,.39,1.65,-.08,45], [mid,2.42,19.7-4*u,-.27+.27*u,1.1,.05,46],
 [-.27,2.36,13.56,-.19,1.1,.07,45],[mid+.39,2.95,14.45,.42-.2*u,.49,.07,46],
 [mid,2.76,16.45,.46-.63*u,7.4-5.5*u,-.035,47],[mid,2.02,17,.23,1.05,0,48],
 [mid-.45,3.17,19.5,-.15,1.4,.09,47],[s.a.x-1,2.14+s.a.y,13.8,.42-.48*u,3.1,-.11,42],
 [mid,3.09,19,.17-.28*u,1.2,.03,46],[1,2.71,20.2,-.15+.32*u,6.6-5.7*u,.04,49],
 [mid-.57,2.15,16.8,-.12,1.4,.07,45],[3.88,2.27,10.8-2.5*u,-.12-.85*u,1.65,-.05,44]
 ][i]
 for(const e of hits){
  const t=f-e.f
  if(t<0||t>9)continue
  const m=e.power*.062*Math.exp(-t*.39)*Math.cos(t*2.5)
  if(e.n==='crater'||e.n==='lift')y+=m
  else x+=(e.n==='wall'?-1:1)*m
  d-=1.2*m;r+=.061*m
 }
 C.fov=fov;C.updateProjectionMatrix();C.position.set(x+d*Math.sin(az),h,d*Math.cos(az));C.lookAt(x,y,0);C.rotateZ(r);C.updateMatrixWorld(true)
 return {i,x,d}
}
