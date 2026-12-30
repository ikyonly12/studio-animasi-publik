import {V,sm,clamp} from './pahat.js'
import {root,point,socket,track} from './duel.js'
import {ready} from './gerak.js'
import {ik,rangka} from './rangka.js'
import {support} from './langkah.js'
import {TOKOH} from './tokoh.js'
import {actors,weapons,measure} from './combat.js'
import {technique,invoke,adept} from './mastery.js'
import {impactPolicy} from './sebab.js'
const Y=V(0,1,0)
export function strategy({id,tool,enemy,range,history=[],air=false,edge=5,stamina=100,previous=[]}){
 const reach=weapons[tool].reach+1.6,opp=weapons[enemy].reach+1.6,style=actors[id].style
 const recent=history.slice(-2),habit=recent.length===2&&recent.every(x=>x.response===recent[0].response)?recent[0].response:null
 const reason=stamina<16?'rest':air?'intercept':habit==='vault'?'bait landing':habit==='guard'?'attack feet':edge<1?'corner':range>reach+.9?'close':opp>reach?'inside':'keep distance'
 const sets={'rest':['guard'],'intercept':['rising','counter'],'bait landing':['feint','thrust'],'attack feet':['sweep','slide'],corner:['pivot','counter'],close:['sprint','leap'],inside:['counter','slide','chain'],'keep distance':['thrust','tap','crush']}
 const choices=sets[reason],avoid=[...previous,...history.map(h=>h.key)].slice(-2)
 const key=choices.find(k=>!avoid.includes(k))||choices.at(-1)
 const response=reason==='rest'?'guard':style==='flank'&&edge>1?'vault':'bind'
 return {key,response,reason,range:reach,style,rest:stamina<16,tech:technique(id,tool,key,{fatigue:1-stamina/100})}
}
export function directDuel({left='jarum',right='benteng',leftTool='katana',rightTool='spear',history=[],powers=['lightning','earth']}={}){
 const ids=[left,right],tools=[leftTool,rightTool],P=powers.map((p,i)=>adept(p,i?3:-3)),events=[],casts=[],log=[[],[]],stamina=[100,100]
 function action(side,hit,request,response,range=3,air=false){
  const id=ids[side],tool=tools[side]
  const plan=strategy({id,tool,enemy:tools[1-side],range,air,history:log[side],stamina:stamina[side],previous:history.filter(e=>e.id===id).map(e=>e.key)})
  const key=request||plan.key,m=technique(id,tool,key,{fatigue:1-stamina[side]/100})
  const e={side,id,tool,hit,key,response,reason:request?'script':plan.reason,m,from:hit-m.impact,to:hit+m.end-m.impact}
  log[side].push(e);stamina[side]=Math.max(0,stamina[side]-m.energy*2)
  events.push(e)
 }
 function cast(i,key,f){const e=invoke(P[i],P[1-i],key,f);if(!e)throw Error('cast '+key);casts.push({...e,side:i})}
 action(1,24,null,'guard')
 action(0,43,'counter','bind')
 action(1,62,'thrust','guard')
 action(1,87,null,'vault')
 action(0,105,'leap','bind')
 action(1,128,'crush','vault')
 action(1,151,null,'read')
 action(0,171,'sprint','bind')
 action(1,202,'ultimate','bind')
 action(0,218,'finish','disarm')
 cast(0,'passive',4);cast(1,'infuse',64);cast(0,'move',94);cast(1,'awaken',130);cast(0,'awaken',138);cast(1,'ultimate',178);cast(0,'ultimate',192)
 return {ids,tools,events,casts,stamina}
}
export function motion(plan,side,f){
 const list=plan.events.filter(e=>e.side===side&&f>=e.from&&f<=e.to)
 const e=list.sort((a,b)=>Math.abs(f-a.hit)-Math.abs(f-b.hit))[0]
 if(!e)return null
 return {...e,...e.m.at(f-e.from)}
}
export function sole(w,c){
 const j=w.j
 return point(w,j['an'+c].clone().add(V(0,-j.K.mata,0).applyQuaternion(j['qf'+c])))
}
// Keep the supporting foot fixed in world coordinates while its partner passes.
export function stride(f,keys,s){
 const i=Math.max(0,keys.findLastIndex(k=>k[0]<=f)),[a,x]=keys[i],[b,y]=keys[i+1]||[a+1,x]
 const n=Math.max(1,Math.ceil(Math.abs(y-x)/1.11)),phase=clamp((f-a)/(b-a))*n,k=Math.min(n-1,Math.floor(phase)),u=phase-k
 const from=x+(y-x)*k/n,to=x+(y-x)*(k+1)/n,root=from+(to-from)*sm(0,1,u)
 const feet=['L','R'].map((c,j)=>{
  const t=sm(0,1,clamp(2*u-((j+k)%2)))
  return {local:s*(from+(to-from)*t-root),lift:Math.min(.24,Math.abs(to-from)*.33)*Math.sin(Math.PI*t)}
 })
 return {root,feet}
}
export function body({id,side,f,steps,stance,flight,move,guard=0,flinch=0,duck=0,tilt=0,turn=0,lean=0}){
 const sign=side?-1:1,K=TOKOH[id].K,L=K.paha+K.betis
 const w=root(id,stance.root,flight?.air||0,sign*(side?1.38:1.38)),p=structuredClone(ready)
 const v=move?.thrust||0,tension=move?.tension||0
 const spin=(move?.twist||0)*.48
 p.put=[3+lean,sign*(turn+spin),2*sign*guard]
 p.dada=[4+duck*26+tilt+v*9-19*flinch,sign*(spin*.52+turn*.4),-sign*guard*7]
 p.kep=[-p.dada[0]*.74-6,sign*(-12-turn*1.31-spin*1.5),sign*flinch*11]
 p.pel=[0,.916-.19*duck-.11*guard-.09*flinch-(move?.crouch||0)+.012*Math.sin(f*.26),clamp(v*.12-.1*flinch,-.14,.14)]
 const h=side?'L':'R',other=side?'R':'L'
 for(let j=0;j<2;j++){
  const c=j?'R':'L',foot=stance.feet[j],front=c===h
  p['k'+c]=[.21,foot.lift/L,(front?.34:-.34)+foot.local/L,front?6:23,foot.lift*33]
  p['s'+c]=[.6,-1,-.26]
 }
 p['t'+h]=[.07,-.33+.21*guard,.52];p['t'+other]=[.26,-.35-.11*v,.42-.48*v]
 if(flight&&flight.air>.001)p.flight=flight
 else support(p,K)
 w.j=rangka(K,p)
 w.tension=tension;w.h=h;w.mass=actors[id].mass
 return w
}
export function hand(w,c,target,pole=V(.12,-1,0)){
 const j=w.j,K=j.K,local=target.clone().sub(V(w.x,w.y,w.z||0)).applyAxisAngle(Y,-w.yaw)
 const sh=j['sh'+c],axis=local.clone().sub(sh).normalize()
 const goal=local.addScaledVector(axis,-K.tangan*.32)
 const arm=ik(sh,goal,K.lengan,K.hasta,pole)
 j['df'+c]=axis;j['el'+c]=arm.m;j['wr'+c]=arm.e;j.errors['arm'+c]=arm.error
 return socket(w,j,c)
}
export function equip(w,tool,goal,vector,dual=false){
 const h=w.h,s=h==='R'?1:-1,j=w.j,K=j.K
 const grip=hand(w,h,goal,V(-s*.7,-1,-.34))
 const dir=vector.clone().normalize(),reach=weapons[tool].reach
 let grip2=null
 if(dual){
  const c=h==='R'?'L':'R'
  const t=grip.clone().addScaledVector(dir,-.84)
  grip2=hand(w,c,t,V(-.91,-1,.03))
 }
 const tip=grip.clone().addScaledVector(dir,reach)
 w.balance=measure(j,w.mass)
 return {grip,dir,tip,grip2,reach,tool}
}
// Closest points between two finite shaft segments, including parallel and end-cap cases.
export function near(a,b,c,d){
 const v=b.clone().sub(a),w=d.clone().sub(c),r=a.clone().sub(c)
 const A=v.dot(v),B=v.dot(w),C=w.dot(w),D=v.dot(r),E=w.dot(r),det=A*C-B*B
 let u=det>1e-9?clamp((B*E-C*D)/det):0
 let t=clamp((B*u+E)/Math.max(1e-8,C))
 u=clamp((B*t-D)/Math.max(1e-8,A))
 const p=a.clone().lerp(b,u),q=c.clone().lerp(d,t)
 return {distance:p.distanceTo(q),p,q,u,t,center:p.clone().lerp(q,.5)}
}
export function transfer(a,b,velocity,normal,{grip=false,friction=.7,restitution=.17}={}){
 const n=normal.clone().normalize(),closing=Math.max(0,velocity.dot(n))
 const j=grip?0:(1+restitution)*closing/(1/a.mass+1/b.mass)
 const initial=j/b.mass
 return {impulse:j,recoil:-j/a.mass,speed:initial,at(f){
  const t=Math.min(Math.max(f/24,0),initial/(9.81*friction))
  return n.clone().multiplyScalar(initial*t-4.905*friction*t*t)
 }}
}

// Standalone rehearsal. Adapt the target to arm length and stop the tip above the floor.
export function drill(id,tool,key,f,side=0,opts={}){
 const m=technique(id,tool,key,opts),t=clamp(f,0,m.end),move=m.at(t),s=side?-1:1
 const dist=s*m.at(m.impact).travel
 const stance=stride(t,[[0,0],[m.impact,dist],[m.impact+m.hold+.001,dist],[m.end,0]],s)
 const flight=move.jump>0?{u:clamp((t-.45*m.load)/(m.end-2-.45*m.load)),air:move.jump,dir:1,style:'drive'}:null
 const w=body({id,side,f:t,stance,flight,move,guard:key==='guard'?move.tension:0,duck:key==='slide'?.69*move.tension:0})
 const j=w.j,K=j.K,shoulder=point(w,j['sh'+w.h])
 const arm=K.lengan+K.hasta,extension=arm*clamp(.62+.23*move.thrust,.35,.96)+K.tangan*.32
 const goal=shoulder.addScaledVector(V(s,-.22+.28*Math.sin(move.pitch),.37).normalize(),extension)
 const dir=move.dir.clone();dir.x*=s
 const minY=(.045-goal.y)/weapons[tool].reach
 if(dir.y<minY){
  dir.y=0;dir.normalize().multiplyScalar(Math.sqrt(1-minY*minY));dir.y=minY
 }
 const item=equip(w,tool,goal,dir)
 return {w,item,m,move}
}
