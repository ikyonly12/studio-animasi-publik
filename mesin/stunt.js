import {V,clamp,sm,lerp} from './pahat.js'
import {actors,moves,compile,resolve,weapons} from './combat.js'
import {fighter} from './director.js'
import {contact} from './wasit.js'
import {point,socket} from './duel.js'
import {drill} from './duelist.js'
import {technique} from './mastery.js'
import {rangka} from './rangka.js'
import {TOKOH} from './tokoh.js'
import {reaction} from './taktik.js'
export const chains={
 light:['jab','jab','cross'],heavy:['hook','frontkick','slam'],mixed:['jab','body','knee','spin'],launcher:['body','uppercut','aerial'],
 aerial:['uppercut','pursuit','airPunch','airKick','meteor'],wall:['tackle','wallSlam','elbow'],bounce:['throw','ground','uppercut'],
 chase:['frontkick','dash','hook'],counter:['parry','elbow','roundhouse'],signature:['feint','hook','spin','slam']
}
export const holds={
 catch:['wrR','block',0,0],catchKick:['anR','grapple',0,0],pull:['leh','grapple',1.12,0],shoulder:['leh','throw',3.4,2.1],
 bodySlam:['pel','slam',1.85,1.5],tackle:['pin','dash',3.24,.25],wallSlam:['pin','grapple',3,0],escape:['wrL','sidestep',1,0],
 reversal:['elR','throw',4,2.55],disarm:['wrR','parry',0,0]
}
export const defense={high:['block',0,0,.5],low:['block',0,0,-.42],parry:['perfect',0,0,.13],step:['sidestep',0,1.72,0],
 slip:['dodge',-.52,.46,0],duck:['duck',0,0,0],back:['dodge',-2,0,0],roll:['duck',-3,.7,0],counter:['sidestep',1.2,1.72,0],break:['break',-.72,0,0]}
export const travel={
 dash:[9,6,0],airDash:[11,7,1.8],zigzag:[16,8,0],blink:[8,9,0],flicker:[14,7,0],teleport:[10,6,0],wallRun:[18,6,5],wallJump:[18,-6,5],slide:[15,4,0],turn:[19,5,4],
 takeoff:[12,1.8,4],pursuit:[14,6,6],airPunch:[15,4,2],airKick:[17,5,2.45],intercept:[16,3,4],meteor:[15,4,7],recover:[21,3,4],dive:[19,6,6],double:[26,5,5],land:[16,1,3]}
export function travelAt(key,t){
 const [n,dx,h]=travel[key],u=clamp(t/n),p=sm(0,1,u),z=Math.sin(Math.PI*u),jump=h*4*u*(1-u)
 let x=dx*p,y=jump,depth=0,roll=0,hide=false
 if(key==='zigzag')depth=Math.sin(4*Math.PI*p)*1.57
 if(key==='blink'||key==='teleport'){x=u<.5?0:dx;hide=u>.32&&u<.62}
 if(key==='flicker'){x=dx*Math.round(3*p)/3;hide=Math.abs(3*p-Math.round(3*p))>.34}
 if(key==='turn')x=dx*Math.sin(Math.PI*p)
 if(key==='wallRun'){y=h*p;depth=2.2*z;roll=-.86*z}
 if(key==='wallJump')y=h*(1-u)+jump*.44
 if(key==='takeoff'||key==='pursuit')y=h*(2*u-u*u)
 if(key==='meteor'||key==='dive'||key==='land')y=h*(1-u*u)
 if(key==='airDash')y=h+.31*z
 if(key==='double')y=h*Math.abs(Math.sin(2*Math.PI*u))
 if(key==='recover')roll=2*Math.PI*p
 return {x,y,z:depth,roll,hide,u,n}
}
const extra={body:'cross',ground:'slam',airPunch:'cross',airKick:'aerial',meteor:'slam',intercept:'uppercut',dive:'aerial',slide:'sweep'}
export function perform(id,key,hand='R'){
 const def=defense[key],movement=travel[key],h=holds[key]
 const name=extra[key]||def?.[0]||h?.[1]||(moves[key]?key:'dash')
 if(!def&&!h&&!movement&&!moves[key]&&!extra[key])throw Error(key)
 const action=compile({id,name,hand}),end=movement?.[0]||action.finish
 return {key,end,hit:Math.round(action.impact*end/action.finish),at(t){
  const phase=clamp(t/end),p=sm(0,1,phase),pulse=Math.sin(Math.PI*phase)
  const r=action.sample(phase*action.finish),{w,pose}=r
  w.z=0
  if(def){
   w.x=def[1]*p;w.z=def[2]*p
   for(const c of ['L','R'])pose['t'+c][1]+=def[3]*pulse
   if(key==='roll'){w.roll=-6.283*p;w.y=1.77*(1-Math.cos(w.roll))}
  }
  if(movement){
   const a=travelAt(key,t);Object.assign(w,a)
   if(a.y>.01)pose.flight={air:a.y,dir:1,u:a.u,style:'drive',kick:key==='airKick'?hand:undefined}
   if(key==='teleport'&&phase>=.5)w.yaw*=-1
   if(key==='land')pose.pel[1]-=.28*sm(.8,1,phase)
  }
  if(key==='body'||key==='ground'){
   pose.pel[1]-=.23*pulse;pose.dada[0]+=26*pulse;pose['t'+hand][1]-=.27*pulse
  }
  w.j=rangka(TOKOH[id].K,pose)
  return w
 }}
}
export function combo(id,mode){
 let offset=0
 const list=chains[mode].map((key,i)=>{
  const act=perform(id,key,i%2?'L':'R'),start=offset,hit=start+act.hit
  offset=hit+Math.max(2,Math.ceil((act.end-act.hit)*.63))
  return {act,start,hit}
 })
 return {list,end:list.at(-1).start+list.at(-1).act.end,at(t){
  const step=list.findLast(e=>e.start<=t)||list[0]
  return step.act.at(t-step.start)
 }}
}
export function grapple(key,a,b,{grip=false,wall=3}={}){
 const [part,,travel,height]=holds[key],joint=point(b,b.j[part]),palm=socket(a,a.j,a.h||'R')
 const connected=palm.distanceTo(joint)<=.58
 if(!connected||['escape','reversal'].includes(key)&&!grip)return null
 const dir=Math.sign(b.x-a.x)||1
 return {released:key==='escape'||key==='reversal',disarm:key==='disarm',at(t){
  const u=clamp(t/18),k=sm(.3,1,u),arc=4*k*(1-k)
  const dx=(key==='pull'||key==='shoulder'||key==='reversal'?-1:1)*Math.min(wall,travel)*k
  return {hand:palm.clone().lerp(joint,sm(0,.22,u)),shift:V(dir*dx,arc*height,0),roll:height?k*Math.PI:0,hold:u<.35||key.startsWith('catch'),wall:key==='wallSlam'&&dx>=wall}
 }}
}
export function prop(tool,id){
 const x={tool,id,hand:'R',mode:'held',hp:weapons[tool].weight*10,grip:1,point:null}
 return {x,command(key,{touch=false,power=false,force=0,origin=V(),target=V()}={}){
  if(key==='kick')return perform(id,'roundhouse')
  if(!x.tool)return perform(id,'cross')
  if(key==='swap')x.hand=x.hand==='R'?'L':'R'
  if(key==='grip')x.grip=3-x.grip
  if(key==='break'||key==='disarm'){
   if(touch)x.hp-=key==='break'?force:x.hp
   if(x.hp<=0){x.tool=null;x.mode=key}
  }
  if(key==='throw'||key==='recall'){
   if(key==='recall'&&(!power||x.mode!=='throw'))return null
   x.mode=key
   return t=>{const u=clamp(t/16);return {pos:origin.clone().lerp(target,u).add(V(0,5*u*(1-u),0)),spin:u*12.566,free:key==='throw'||u<1}}
  }
  if(key==='strike'||key==='pommel'){
   const k=key==='strike'?'thrust':'bind',m=technique(id,tool,k),hand=x.hand
   return {m,at(t){
    const r=drill(id,tool,k,t,hand==='R'?0:1)
    r.item.strike=key==='pommel'?r.item.grip.clone().addScaledVector(r.item.dir,-.35):r.item.tip
    return r
   }}
  }
  return x
 }}
}
export function consequence(id,target,measurement,{zone='body',damage=0,wall=6}={}){
 const impact=contact(actors[id],actors[target],{...measurement,zone})
 const r=reaction({id,target,zone,damage,wall,force:impact.damage,outcome:impact.damage?'hit':'hold',normal:measurement.axis})
 return {impact,at(t){
  const u=r.at(t),v=impact.delta(t),x=Math.abs(v.x)
  if(x>wall)v.x=Math.sign(v.x)*Math.max(0,wall-.23*(x-wall))
  return {...u,shift:v,stun:r.span+Math.floor(damage*.24),wall:x>=wall,grounded:v.y<=0,roll:impact.damage?u.roll:0}
 }}
}
