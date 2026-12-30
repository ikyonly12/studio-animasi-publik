import {arcDirection,choreography} from './kombo.js'
import {mallet} from './bobot.js'
import {evadeAt} from './hindar.js'
import {stance,support} from './langkah.js'
import {overlap,flex} from './luwes.js'
import {plant} from './tumpu.js'
// Absolute frame evaluation. Character-local +Z is forward. All time intervals are integer frames.
import {ready,load,strike,defend,recoil,slump} from './gerak.js'
import {sm,lerp,V,clamp} from './pahat.js'
import {rangka} from './rangka.js'
import {TOKOH} from './tokoh.js'
import {Vector3,Quaternion} from './three/three.module.js'

export const events=[
 {f:30,n:'slam',force:7,hold:3,owner:'rival',material:'concrete'},
 {f:55,n:'jab',force:2,hold:1,owner:'hero',material:'vinyl'},
 {f:65,n:'cross',force:4,hold:2,owner:'hero',material:'vinyl'},
 {f:93,n:'block',force:6,hold:3,owner:'rival',material:'steel'},
 {f:105,n:'echo',force:7,hold:3,owner:'rival',material:'spring'},
 {f:137,n:'breach',force:8,hold:2,owner:'rival',material:'concrete'},
 {f:155,n:'release',force:9,hold:5,owner:'hero',material:'vinyl'},
 {f:175,n:'landing',force:7,hold:2,owner:'rival',material:'concrete'},
 {f:186,n:'drop',force:6,hold:2,owner:'rival',material:'steel'}]
export function track(t,keys){
 let i=0;while(i<keys.length-2&&t>=keys[i+1][0])i++
 const [a,x]=keys[i],[b,y]=keys[i+1]
 return lerp(x,y,sm(a,b,t))
}
export function blend(a,b,u){
 let p={}
 for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
  let x=a[k]??b[k],y=b[k]??x
  p[k]=Array.isArray(x)?Array.from({length:Math.max(x.length,y.length)},(_,i)=>lerp(x[i]||0,y[i]||0,u)):u<.5?x:y
 }
 return p
}
function act(t,keys){
 let i=0;while(i<keys.length-2&&t>=keys[i+1][0])i++
 const [f,a]=keys[i],[end,b]=keys[i+1]
 return overlap(blend(a,b,sm(f,end,t)),a,b,clamp((t-f)/(end-f)),end-f)
}
const block={...ready,pel:[0,.74,-.04],put:[6,18,3],dada:[4,17,3],kep:[-10,-45,0],tR:[.12,.04,.69],dR:[-.05,.95,.31],tL:[-.01,-.29,.71],dL:[-.03,.92,.26]}
const bend={...block,pel:[0,.60,-.16],put:[-5,9,4],dada:[-7,11,1],kep:[9,-31,0],tR:[.19,.03,.64]}
const duck={...load,pel:[0,.54,-.10],dada:[29,-6,8],kep:[-30,28,-4]}
const evade={...ready,pel:[0,.79,-.13],dada:[-18,-11,3],kep:[7,17,2],tR:[.61,-.48,.16],kL:[.15,.41,.38,-6,-19],kR:[.2,.23,-.45,12,29]}
const jump={...ready,dada:[22,5,3],kep:[-19,10,1],kL:[.15,.4,.46,-7,-13],kR:[.23,.16,-.56,17,38],tR:[.39,-.42,-.35]}
const jab={...strike,put:[6,20,1],dada:[10,24,-4],kep:[-12,-59,2],tR:[-.05,.16,.966],tL:[.08,-.46,.47],dL:[0,.8,.47]}
const hold={...defend,wL:1,tL:[.48,-.36,.47],dL:[.23,.01,.97],tR:[.25,-.54,.54],dR:[-.18,.86,.34],sL:[.8,-1,0]}
const raise={...hold,pel:[0,.819,-.11],put:[-8,-19,1],dada:[-10,-6,3],kep:[15,43,0],tL:[.57,.59,.42],dL:[.14,.7,.65],tR:[.21,-.46,.66]}
const down={...hold,pel:[0,.57,.13],put:[14,-15,5],dada:[24,-17,1],kep:[-26,47,1],tL:[.3,-.52,.78],dL:[0,-.54,.83],tR:[.32,-.6,.03]}
const clash={...hold,pel:[0,.76,.1],put:[6,-21,3],dada:[7,-18,0],kep:[-9,52,-3],tL:[.18,.08,.84],dL:[0,.1,1],tR:[.21,-.73,.36]}
const low={...hold,pel:[0,.73,.09],put:[12,-12,0],dada:[18,-7,3],kep:[-21,32,0],tL:[.24,-.48,.78],tR:[.18,-.36,.42]}
const scoop={...low,pel:[0,.69,.01],put:[15,12,-8],dada:[11,8,0],kep:[-18,-5,5],tL:[.52,-.48,.34]}
const chamber={...hold,pel:[0,.79,-.1],put:[-4,13,0],dada:[-9,-4,-4],kep:[6,4,0],tL:[.58,.12,.04],tR:[.28,-.16,.65]}
const jolted={...hold,dada:[-9,-12,4],kep:[-15,39,13],tL:[.57,-.26,.23]}
const stunned={...hold,pel:[0,.78,-.07],dada:[-7,8,-3],kep:[-9,27,-7],tL:[.55,-.18,-.14],tR:[.58,-.39,.12]}
const fly={...recoil,kL:[.22,.4,.36,9,-20],kR:[.13,.19,-.34,40,5],dL:[.36,.67,.5],jL:'buka',jR:'buka'}
const kneel={...slump,pel:[0,.525,0],put:[18,-20,-7],dada:[28,3,6],kep:[-20,35,2],tL:[.29,-.72,.14],dL:[.08,-.62,.72],jL:'buka',kR:[.23,0,-.47,8,46]}
const weary={...slump,pel:[0,.675,0],kep:[-24,29,4],tL:[.26,-.82,.16],jL:'santai'}
const axis=V(0,1,0)
export function root(id,x,y=0,yaw=(id==='hero'?1:-1)*1.35,roll=0,scale=1){
 return {id,x,y,yaw,roll,scale}
}
export function point(w,v){
 return v.clone().multiply(V(1/Math.sqrt(w.scale),w.scale,1/Math.sqrt(w.scale))).applyAxisAngle(axis,w.yaw).applyAxisAngle(V(0,0,1),w.roll).add(V(w.x,w.y,w.z??0))
}
export function socket(w,j,c,len=.32){
 return point(w,j['wr'+c].clone().addScaledVector(j['df'+c],j.K.tangan*len))
}
export function state(f){
 const t=f, k=(...a)=>track(t,a), pulse=(a,b,c)=>sm(a,b,t)*(1-sm(b,c,t))
 const p=act(t,[[0,ready],[14,load],[20,duck],[29,evade],[35,evade],[41,duck],[47,{...load,dada:[28,12,1],tR:[.24,-.18,-.61],tL:[.16,-.11,.59]}],[52,ready],[55,jab],[59,ready],[62,load],[64,blend(load,strike,.52)],[65,strike],[66,strike],[74,ready],[84,duck],[91,block],[95,block],[99,bend],[105,block],[107,block],[111,bend],[119,ready],[129,load],[136,load],[141,duck],[145,duck],[151,jump],[155,strike],[159,strike],[164,{...strike,dada:[20,38,-6]}],[178,duck],[199,ready],[217,{...ready,tR:[.22,-.72,.38]}],[239,ready]])
 const q=act(t,[[0,hold],[7,hold],[14,{...hold,dada:[22,-5,8],tL:[.4,-.53,.58]}],[23,raise],[25,raise],[28,blend(raise,down,.31)],[30,down],[32,down],[43,down],[47,{...down,tL:[.29,-.24,.67]}],[53,hold],[55,hold],[57,jolted],[65,hold],[66,hold],[69,stunned],[72,chamber],[76,low],[80,low],[85,scoop],[88,scoop],[93,clash],[95,clash],[100,chamber],[102,chamber],[105,clash],[107,clash],[115,stunned],[118,low],[124,chamber],[130,chamber],[134,raise],[135,blend(raise,down,.36)],[137,down],[141,down],[149,stunned],[155,hold],[159,hold],[163,fly],[169,fly],[173,slump],[175,kneel],[181,kneel],[194,weary],[206,hold],[213,duck],[220,kneel],[239,weary]])
 const air=(a,b,h)=>h*Math.max(0,1-((2*t-a-b)/(b-a))**2)
 const ax=k([0,-2.05],[19,-2.05],[35,-3.65],[42,-3.65],[52,-1.65],[55,-1.750],[58,-1.78],[65,-1.757],[66,-1.734],[74,-1.85],[86,-2.26],[95,-2.26],[102,-2.62],[107,-2.62],[117,-3.68],[129,-3.68],[140,-4.16],[145,-4.16],[151,-2.88],[155,-.918],[169,-.918],[184,-.71])
 const bx=k([0,2.25],[20,2.25],[30,1.97],[65,1.97],[74,2.48],[93,3.74],[95,3.74],[99,3.6],[105,3.38],[107,3.38],[110,3.25],[125,2.81],[131,2.81],[137,1.16],[141,1.16],[151,2.81],[159,2.81],[163,4.99],[168,6.09],[175,6.63],[182,6.94],[197,6.94])
 const a=root('hero',ax,air(20,38,.91)+air(145,155,.57),1.35,0,1-.04*pulse(36,40,44)-.06*pulse(108,112,118)-.074*pulse(145,146,151)+.05*pulse(151,153,155))
 const b=root('rival',bx,air(159,175,1.41),-1.35,-1.03*pulse(159,166,175),1-.044*pulse(66,69,75)-.085*pulse(159,162,168)-.16*pulse(174,177,185))
 flex(p,t,true);flex(q,t,false)
 // A rapid snap through the torso, followed by a slower involuntary recovery.
 q.kep[1]+=29*pulse(55,57,63)+39*pulse(66,68,76)
 q.kep[2]-=16*pulse(55,57,63)+25*pulse(66,68,75)
 q.dada[0]-=14*pulse(56,59,64)+23*pulse(66,70,77)
 p.dada[0]-=12*pulse(95,98,103)+15*pulse(107,110,118)
 p.kep[0]-=20*pulse(95,97,102)+26*pulse(107,109,115)
 p.put[1]+=17*pulse(60,63,65)+19*pulse(148,152,155)
 if(f>=212)a.yaw-=.51*sm(212,237,f)
 if(f<20) b.yaw+=.26*(1-sm(10,19,f))
 const heave=mallet.drag*(pulse(1,13,23)+pulse(43,47,53)+pulse(69,72,75)+pulse(110,117,126))
 q.dada[0]+=13*heave;q.dada[2]-=11*heave;q.kep[0]-=11*heave
 q.tR[2]+=.13*heave
 stance(p,TOKOH.hero.K,t,true);stance(q,TOKOH.rival.K,t,false)
 q.pel[1]-=.141*heave
 if(t>=42&&t<=52){
  const z=evadeAt('dash',t-42),u=(t-42)/10,r=Math.sin(Math.PI*u)**2
  a.z=-1.68*sm(42,46,t)*(1-sm(49,52,t))
  a.x=-3.65+z.dx*(2/2.4)
  p.pel[1]-=.24*r;p.dada[0]+=z.lean*.54;p.kep[0]-=z.lean*.48
  p.put[1]+=z.twist
  p.kR[2]-=.24*r;p.kL[2]+=.19*r;p.kR[4]+=21*r
  p.kL[1]+=.125*pulse(42,45,48);p.kR[1]+=.16*pulse(46,49,52)
 }
 b.x-=1.05*pulse(72,77,85)
 choreography(t,p,q,a,b)
 if(t>=118&&t<=144){
  const z=evadeAt('blink',t-129,-1)
  a.x+=2.06*sm(118,128,t)+z.dx*.95+.48*sm(129,140,t)
  a.hidden=z.hidden
  p.dada[2]+=z.lean;p.put[1]+=z.twist
 }
 if(t>144)a.x-=.006*(1-sm(144,147,t))
 if(p.flight)p.flight.air=a.y/a.scale;plant(f,a,p,TOKOH.hero.K);plant(f,b,q,TOKOH.rival.K);support(p,TOKOH.hero.K);support(q,TOKOH.rival.K);if(f>184)q.dada[0]+=4*Math.sin((f-192)*.33)
 if(f>211)p.kep[1]+=22*sm(211,233,t)
 const faceA=f<15?{emosi:'takut'}:f<48?{mulut:'geram'}:f<70?{emosi:'marah'}:f<92?{mulut:'geram'}:f<114?{emosi:'sakit'}:f<131?{mulut:'o',lirik:.044}:f<142?{emosi:'nyengir'}:f<175?{emosi:'marah'}:f<218?{mulut:'geram'}:{mulut:'datar',lirik:.035}
 const faceB=f<14?{emosi:'nyengir'}:f<42?{emosi:'marah'}:f<56?{emosi:'takut'}:f<74?{emosi:'sakit'}:f<112?{emosi:'marah'}:f<142?{mulut:'geram'}:f<155?{emosi:'takut'}:f<178?{merem:1,mulut:'teriak'}:{emosi:'babak'}
 const angle=k([0,.89],[11,1.32],[16,1.25],[23,-.22],[25,-.29],[28,.32],[30,1.612],[43,1.612],[47,1.38],[53,-1.26],[55,-1.53],[60,-1.39],[65,-1.62],[73,1.39],[80,1.64],[85,1.96],[88,1.98],[93,1.28],[95,1.28],[100,1.44],[102,1.44],[105,1.28],[107,1.28],[118,1.41],[124,1.17],[131,.93],[134,-.24],[135,.44],[137,1.612],[141,1.612],[149,-.77],[155,-1.59],[159,-1.59])+mallet.drag*(.132*pulse(1,7,13)+.11*pulse(78,81,85)+.095*pulse(120,125,130))-.135*pulse(14,19,25)+.18*pulse(75,82,88)-.17*pulse(115,121,130)
 if([12,13,39,113,114,221,222].includes(Math.floor(f)))faceA.merem=1
 if([10,69,70,116,201,202].includes(Math.floor(f)))faceB.merem=1
 if(f>=66)faceB.bruise=true; if(f>=105)faceA.scar=true;return {a,b,p,q,faceA,faceB,angle,charge:t<93?0:t<105?1:t<155?2:0}
}
export function sample(f){
 const s=state(f)
 for(const [w,P] of [[s.a,s.p],[s.b,s.q]])w.j=rangka(TOKOH[w.id].K,P)
 const grip=socket(s.b,s.b.j,'L')
 const dir=arcDirection(f,s.angle)
 const tip=grip.clone().addScaledVector(dir,1.64)
 const guard=socket(s.a,s.a.j,'R',.42)
 const fist=socket(s.a,s.a.j,'R',.58)
 const face=point(s.b,s.b.j.O.clone().add(V(0,.58,0).applyQuaternion(s.b.j.qk)))
 return {...s,grip,dir,tip,guard,fist,face}
}
export function weapon(f,s=sample(f)){
 let {grip,dir,tip}=s
 if(f>=160){
  const init=sample(159),t=clamp((f-159)/27)
  const spin=-1.59+Math.PI*2.006*t
  dir=V(-Math.sin(spin),Math.cos(spin),0)
  tip=init.tip.clone().lerp(V(3.88,.658,.96),t)
  tip.y+=4*t*(1-t)*2.98
  tip.x-=.62*Math.sin(t*Math.PI)
  if(f>186)tip.y+=Math.max(0,Math.sin((f-186)*.75))*.095*Math.exp(-(f-186)*.32)
  if(f>=183)dir.lerp(V(1,0,0),sm(183,186,f)).normalize()
  grip=tip.clone().addScaledVector(dir,-1.64)
 }
 return {tip,grip,dir}
}
