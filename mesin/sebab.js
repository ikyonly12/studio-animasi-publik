// A planned reaction is never evidence for a hit. Measure relative travel first.
import {V,clamp} from './pahat.js'
import {point,socket} from './duel.js'
const quiet=new Set(['catch','block','parry','counter','miss','grapple','hold','perfect'])
export function impactPolicy({outcome='hit',impulse=0,normal=V(1,0,0),zone='body',grounded=true}){
 if(!Number.isFinite(impulse)||impulse<0||!Number.isFinite(normal.lengthSq()))throw Error('invalid impulse')
 const n=normal.clone().normalize()
 const held=quiet.has(outcome)||n.lengthSq()===0||impulse<=0
 const push=held?(outcome==='block'?Math.min(.14,impulse*.035):0):impulse
 const airborne=!held&&zone!=='legs'&&(!grounded||n.y>.12&&impulse>=2.1)
 if(!airborne)n.y=0
 return {held,airborne,push,velocity:n.multiplyScalar(push),cue:held?outcome:'impact'}
}
export const flights=[
 ['a',24,27,'dash',21],['a',62,78,'kick',60],['a',81,90,'rebound',80],
 ['a',111,131,'vault',110],['a',149,177,'lift',146],['a',178,184,'bounce',177],
 ['b',184,208,'launch',183],['a',207,220,'blink',201]
]
const contact={
 kick:s=>s.toe.distanceTo(s.chest),
 lift:s=>s.tip.distanceTo(s.guard),
 catch:s=>s.fist.distanceTo(socket(s.b,s.b.j,'R',.5)),
 wall:s=>point(s.a,s.a.j.O).x+7.1,
 crater:s=>s.tip.y
}
export function audit(scene,beats,flightsToCheck=flights){
 const issues=[],seen=new Set(),sample=new Map()
 const at=f=>{if(!sample.has(f))sample.set(f,scene(f));return sample.get(f)}
 const fault=(f,msg)=>issues.push({f,msg})
 for(const [key,start,end,cause,trigger] of flightsToCheck){
  const event=beats.find(e=>e.f===trigger&&e.n===cause)
  if(!event||trigger>=start||start-trigger>6)fault(start,'missing or late '+cause)
  if(at(start-1)[key].y>.001||at(end)[key].y>.001)fault(start,'bad launch boundary')
  for(let i=start;i<end;i++){
   if(at(i)[key].y<.001)fault(i,'air interrupted')
   seen.add(key+i)
  }
  if(['kick','lift'].includes(cause)){
   const measure=contact[cause],limit=cause==='kick'?.54:.86
   const closing=measure(at(trigger-3))-measure(at(trigger))
   if(measure(at(trigger))>limit||closing<.31)fault(trigger,'miss or static '+cause)
   const s=at(trigger),delta=at(start+2).a.x-at(start-1).a.x
   if((s.a.x-s.b.x)*delta<=0)fault(start,'wrong reaction direction')
   if(event?.power<5)fault(start,'insufficient force')
   if(cause==='lift'&&at(trigger).tip.y-at(trigger-3).tip.y<.53)fault(trigger,'no upward drive')
  }
 }
 for(let i=0;i<240;i++){
  const s=at(i)
  for(const k of ['a','b'])if(s[k].y>.001&&!seen.has(k+i))fault(i,'unmotivated flight '+k)
 }
 for(const e of beats){
  if(e.n==='catch'){
   for(let t=e.f;t<=e.f+5;t+=.5)if(contact.catch(at(t))>.68||at(t).a.y>.001)fault(t,'catch disconnected')
   if(e.power>2)fault(e.f,'catch cue too strong')
  }
  if(e.n==='wall'&&contact.wall(at(e.f))>1.15)fault(e.f,'wall out of range')
  if(e.n==='crater'&&(contact.crater(at(e.f))>.69||at(e.f-1).tip.y<1.3))fault(e.f,'floor miss')
 }
 return issues
}
