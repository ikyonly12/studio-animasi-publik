import {V,clamp,sm} from './pahat.js'
import {measure,actors,weapons} from './combat.js'
import {near,hand} from './duelist.js'
import {point,socket} from './duel.js'
import {centre} from './rush.js'
import {perform} from './stunt.js'
import {pair,breach,crater} from './partner.js'
// Verlet proxy for a short fall. Preserve segment lengths and stop points at the floor.
export function fall(w,velocity,frames=36,{gravity=9.81,friction=.73}={}){
 const bones=[['pel','pin'],['pin','leh'],['leh','O']]
 for(const s of ['L','R'])for(const chain of [['leh','sh','el','wr'],['pel','hp','kn','an']])
  for(let i=1;i<4;i++)bones.push([chain[i-1]+(i>1?s:''),chain[i]+s])
 const P=Object.fromEntries([...new Set(bones.flat())].map(k=>[k,k==='O'?centre(w):point(w,w.j[k])]))
 const L=bones.map(([a,b])=>P[a].distanceTo(P[b])),old={},samples=[]
 for(const k in P)old[k]=P[k].clone().addScaledVector(velocity,-(k==='O'?1.18:.92)/48)
 for(let t=0;t<frames*2;t++){
  for(const k in P){
   const v=P[k].clone().sub(old[k]).multiplyScalar(.995)
   old[k].copy(P[k]);P[k].add(v);P[k].y-=gravity/2304
  }
  for(let j=0;j<12;j++){
   bones.forEach(([a,b],i)=>{
    const d=P[b].clone().sub(P[a]);d.multiplyScalar(.5*(1-L[i]/Math.max(.0001,d.length())))
    P[a].add(d);P[b].sub(d)
   })
   for(const k in P){
    const r=k==='O'?w.j.K.kp*.48:k.startsWith('an')?.36:.23
    if(P[k].y<r){
     const v=P[k].clone().sub(old[k]);P[k].y=r;old[k].copy(P[k]).add(V(-friction*v.x,.21*v.y,-friction*v.z))
    }
   }
  }
  if(t%2)samples.push(Object.fromEntries(Object.entries(P).map(([k,v])=>[k,v.clone()])))
 }
 return samples
}
export function supportLoad(w){
 const m=measure(w.j,actors[w.id].mass)
 const lift=['L','R'].map(c=>w.j['an'+c].y-w.j.K.mata)
 if(w.air||Math.min(...lift)>.1)return [0,0]
 const ratio=lift[0]>.1?0:lift[1]>.1?1:m.pressure[0]
 return [ratio,1-ratio].map(x=>x*m.mass*9.81)
}
export function follow(key,f,ids=['hero','rival']){
 const {a,b,attached,grip}=pair(key,Math.min(f,10),ids)
 if(f<=10)return {a,b,attached,grip}
 const u=clamp((f-10)/17),turn=sm(0,1,u)
 if(key==='disarm'){
  const p=socket(b,b.j,'L'),q=socket(a,a.j,'R')
  return {a,b,item:p.lerp(q,turn),owner:u>=1?a.id:null}
 }
 if(key==='tackle'||key==='wallSlam'){
  const dist=key==='tackle'?4.25:2.7
  a.x+=dist*turn;b.x+=dist*turn
  return {a,b,wall:u===1&&key==='wallSlam',grip:socket(a,a.j,'R')}
 }
 if(key==='reversal'||key==='shoulder'||key==='bodySlam'){
  const victim=key==='reversal'?a:b,dir=key==='reversal'?1:-1
  const theta=dir*turn*Math.PI*.5
  victim.roll=theta;victim.x+=dir*4.73*turn+Math.sin(theta)*1.7;victim.z+=Math.sin(Math.PI*u)*1.41
  victim.y+=Math.sin(Math.PI*u)*3.92+(1-Math.cos(theta))*1.7
  const y=centre(victim).y-victim.j.K.kp*.49
  if(u===1)victim.y-=y
  return {a,b,landed:u===1}
 }
 return pair(key,f,ids)
}
export function finisher(key,attacker,victim,t){
 const w=perform(attacker,key==='ground'?'ground':key==='meteor'?'meteor':'uppercut')
 const u=clamp(t/32),a=w.at(u*w.end)
 const b=perform(victim,'break').at(0)
 b.x=2.7;b.yaw=-1.39
 const hits=[]
 if(key==='ground'){
  b.roll=1.57;b.y=b.j.K.kp*.48-centre(b).y
  const d=centre(b);a.x=d.x-1.36;a.z=d.z-.4
  a.y=0
  const pulse=Math.sin(Math.PI*3*u)**2
  const goal=d.clone().add(V(-.41,.62+1.17*(1-pulse),.08))
  const shoulder=point(a,a.j.shR)
  const max=a.j.K.lengan+a.j.K.hasta+.32*a.j.K.tangan
  const delta=goal.clone().sub(shoulder)
  if(delta.length()>max)a.x+=Math.max(0,delta.x-.54)
  const gap=hand(a,'R',goal).distanceTo(d)
  if(pulse>.97&&gap<1)hits.push('pound')
 }else{
  const h=key==='meteor'?7*(1-u*u):Math.abs(Math.sin(u*2*Math.PI))*4
  b.y=h;a.y=key==='meteor'?h+2:h+.29
  const dest=point(b,b.j.pin)
  a.x=dest.x-1.16;a.z=dest.z-.36
  if(key==='meteor')a.y=h+.7
  const gap=hand(a,'R',dest.clone().add(V(-.4,.17,0))).distanceTo(dest)
  if(gap<.63&&(key==='meteor'?t===32:t===0||t===16))hits.push(key)
 }
 return {a,b,hits}
}
export function armBeat(a,b,key,t,{pommel=false,kick=false}={}){
 const u=sm(0,10,t),span=pommel?.34:weapons[key].reach
 const target=point(b,b.j.pin),dir=V(1,0,0)
 const desired=target.clone().addScaledVector(dir,-span)
 const base=point(a,a.j.shR)
 a.x+=desired.x-base.x-.68;a.z+=desired.z-base.z+.34
 const p=socket(a,a.j,'R').lerp(desired,u),g=hand(a,'R',p)
 const q=g.clone().addScaledVector(dir,-.49)
 const rear=hand(a,'L',q)
 if(kick&&t>12){
  const r=perform(a.id,'frontkick'),leg=r.at(t-12)
  for(const k of ['anR','knR','qfR'])a.j[k]=leg.j[k]
 }
 const tip=g.clone().addScaledVector(dir,span)
 return {a,b,tip,grip:g,rear,gap:target.distanceTo(tip),rearGap:q.distanceTo(rear),axis:dir.multiplyScalar(pommel?-1:1)}
}
export function world(e,frame,people=[]){
 const age=frame-e.hit,active=age>=0&&!e.interrupted&&!e.blocked&&!e.miss
 const weather=({water:'rain',wind:'gust',ice:'hail',lightning:'storm',fire:'embers'})[e.el]||'calm'
 const x=e.target
 return {weather:active&&frame<e.end?weather:'calm',terrain:active&&e.mode==='ultimate'?crater(V(x),V(Math.sign(x-e.origin)),e.strength,age):null,
  people:people.map((p,i)=>{const d=p-x,dir=Math.sign(d)||1;return active?p+dir*e.strength*sm(3+i,17+i,age)/(1+Math.abs(d)*.21):p})}
}
export function maskRatio(base,fx,face){
 const {x,y,r}=face
 if(r<=0||base.length!==fx.length)throw Error('mask')
 let n=0,occluded=0
 for(let i=0;i<base.length;i++)if(Math.hypot(base[i].x-x,base[i].y-y)<r){
  n++;if(Math.abs(base[i].value-fx[i].value)>.35)occluded++
 }
 return n?occluded/n:null
}
export function clipping(w,weapon){
 const capsule=[['shL','elL'],['elL','wrL'],['shR','elR'],['elR','wrR'],['hpR','knR'],['hpL','knL']]
 const a=point(w,w.j.pel),b=point(w,w.j.leh)
 return {arms:capsule.slice(0,4).filter(([i,j])=>near(point(w,w.j[i]),point(w,w.j[j]),a,b).distance<.27),
  weapon:weapon&&near(weapon.grip,weapon.tip,centre(w),centre(w)).distance<w.j.K.kp*.44}
}
// Contested handoff. Ownership changes only after a recorded grip, then a successful pull.
export function stripAndKick(t,tool='baton',ids=['hero','rival'],blocked=false){
 const q=pair('disarm',Math.min(10,t),ids),{a,b}=q
 const caught=t>=8&&q.attached&&!blocked
 const from=socket(b,b.j,'L'),grip=socket(a,a.j,'R')
 const u=caught?sm(10,17,t):0
 if(caught){
  const goal=grip.clone().add(V(-.64*u,.13*u,.28*u))
  hand(a,'R',goal)
  hand(b,'L',from.clone().add(V(.52*u,-.31*u,0)))
 }
 const g=caught?socket(a,a.j,'R'):from
 const tip=g.clone().addScaledVector(V(.17-.56*u,1,.36).normalize(),weapons[tool].reach)
 let gap=null
 if(caught&&t>=17){
  const k=perform(ids[0],'frontkick'),pose=k.at(t-17)
  for(const key of ['anR','knR','qfR'])a.j[key]=pose.j[key]
  const toe=point(a,a.j.anR.clone().add(V(0,-.08,.61*a.j.K.sepatu).applyQuaternion(a.j.qfR)))
  const goal=point(b,b.j.pel).add(V(-.36,-.1,.17))
  gap=toe.distanceTo(goal)
 }
 return {a,b,g,tip,gap,caught,owner:u>=1?a.id:caught?null:b.id}
}
