// Timeline adapter for edited instructions. Evaluate every shot from absolute time.
import {direct,fighter} from './director.js'
import {pair} from './latih.js'
import {moves,actors} from './combat.js'
import {V,clamp,sm} from './pahat.js'
import {socket,point} from './duel.js'
import {impactPolicy} from './sebab.js'
import {chain} from './taktik.js'
export function plan({hero='hero',rival='rival',weapon='hammer',script,history=[],defense=['catch','none','block'],count=3}={}){
 const A=fighter(hero),B=fighter(rival,weapon)
 const sequence=script?direct(script,[A,B],history):{events:chain(A,B,count,{defense,history}),unresolved:[]}
 if(sequence.unresolved.length)throw Error(sequence.unresolved.join('\n'))
 const segments=[]
 for(const event of sequence.events){
  const {actor,target,name,hand,variant,frame}=event
  const tool=moves[name].weapon?(event.weapon||weapon):null
  const response=event.outcome==='miss'?(event.escape?.mode||'duck'):event.outcome==='catch'?'catch':event.outcome==='counter'?'perfect':'block'
  const d=pair(actor,target,name,tool,response,hand||'R',variant)
  const hit=event.hit??Math.round((frame+event.end)/2)
  const kick=['frontkick','sweep'].includes(name)
  const toe=w=>point(w,w.j['an'+hand].clone().add(V(0,-.14,.78).applyQuaternion(w.j['qf'+hand])))
  const pose=d.at(d.a.impact)
  const zone={uppercut:['O',1.27],frontkick:['pel',.61],sweep:['knL',.62],knee:['knR',.63]}[name]
  function anchor(p){
   if(kick)p.tip=toe(p.A.w)
   if(zone)p.guard=point(p.B.w,p.B.j[zone[0]])
  }
  for(const v of [pose.A,pose.B])v.w.z=v.side
  anchor(pose)
  const lateral=zone?pose.tip.z-pose.guard.z:0
  const dy=pose.guard.y-pose.tip.y
  const adjust=zone?clamp(pose.guard.x-pose.tip.x-Math.sqrt(Math.max(0,zone[1]**2-dy*dy)),-.4,Math.min(.88,pose.B.w.x-pose.A.w.x-1.48)):0
  const sample=f=>{
   const t=f<=hit?d.a.impact*clamp((f-frame)/Math.max(1,hit-frame)):d.a.impact+(d.a.finish-d.a.impact)*clamp((f-hit)/Math.max(1,event.end-hit))
   const p=d.at(t)
   for(const s of [p.A,p.B])s.w.z=s.side
   if(zone&&event.outcome!=='miss'){
    const e=sm(frame,hit,f)
    p.B.w.z+=lateral
    p.A.w.x+=adjust*e*.7;p.B.w.x-=adjust*e*.3
    p.tip.x+=adjust*e*.7;p.grip.x+=adjust*e*.7
    anchor(p)
    p.gap=p.tip.distanceTo(p.guard)-zone[1]
   }
   return p
  }
  const m=sample(hit),prev=sample(hit-2)
  const distance=p=>p.tip.distanceTo(p.guard)
  const close=distance(prev)-distance(m)
  const ok=event.outcome!=='miss'&&Math.abs(m.gap)<.08&&close>.012
  const result=impactPolicy({outcome:ok?event.outcome:'miss',impulse:event.impulse||0,normal:V(1,moves[name].lift?.6:0,0)})
  segments.push({event,hit,tool,ok,close,result,at(f){
   const p=sample(f),t=f-hit
   if(t>=0&&ok){
    const u=clamp(t/Math.max(1,event.end-hit))
    const push=result.held?result.push:clamp(result.push*.16,0,1.3)
    p.B.w.x=m.B.w.x+push*(1-(1-u)**2)
    if(result.airborne)p.B.w.y+=4*u*(1-u)*Math.min(1.6,result.velocity.y*.52)
    if(!result.held)p.B.w.roll=-.17*Math.sin(u*Math.PI)
   }
   const a=p.A.w,b=p.B.w
   return {a,b,guard:p.guard,radius:zone?.[1]??(tool==='hammer'?.81:.49),hidden:p.B.hidden,ghost:p.B.ghost,tip:p.tip,grip:p.grip,dir:p.dir,fist:socket(a,a.j,hand||'R'),tool,cue:ok&&t===0?result.cue:null,beat:event,affected:ok&&!result.held&&t>=0}
  }})
 }
 if(!segments.length)throw Error('empty timeline')
 return {segments,frames:segments.at(-1).event.end,at(f){
  const k=segments.filter(s=>s.event.frame<=f).at(-1)||segments[0]
  return k.at(f)
 }}
}
