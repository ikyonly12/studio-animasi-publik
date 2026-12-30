import {V,clamp} from './pahat.js'
import {strategy,transfer} from './duelist.js'
import {actors} from './combat.js'
import {impactPolicy} from './sebab.js'
import {battle,damage} from './regu.js'
import {influence} from './mastery.js'

// Resolve a measured crossing once. A request to hit is insufficient.
export function contact(a,b,{gap,before,velocity,axis,kind,zone='body',threshold=.15,armor=0}){
 if(![gap,before,threshold,armor,velocity.length(),axis.length()].every(Number.isFinite)||gap<0||threshold<=0)throw Error('measurement')
 if(!['guard','bind','parry','catch','disarm','hit','miss','break','hold'].includes(kind))throw Error('kind')
 const closing=velocity.dot(axis.clone().normalize())
 const touch=gap<threshold&&before>=threshold&&closing>0&&kind!=='miss'
 const strike=touch&&(kind==='hit'||kind==='break')
 const force=transfer(a,b,velocity,axis,{grip:!strike})
 const strength=Math.max(0,force.speed-armor)
 const outcome=!touch?'miss':strike?kind:kind==='guard'?'block':'hold'
 const policy=impactPolicy({outcome,normal:axis,impulse:strength,zone})
 const loose=touch&&kind==='disarm'&&closing>armor
 return {touch,loose,policy,damage:strike?strength:0,delta(t){
  if(!strike||strength<=0||t<0)return V()
  const n=policy.velocity.clone().setY(0)
  const v=n.length(),s=Math.min(t/24,v/6.867)
  const dy=policy.velocity.y
  return n.normalize().multiplyScalar(v*s-3.4335*s*s).setY(policy.airborne?Math.max(0,dy*t/24-4.905*(t/24)**2):0)
 }}
}
export function judge(sample,e){
 const p=sample(e.f-1),q=sample(e.f),a=e.side?'b':'a',b=e.side?'a':'b'
 const v=p.cross.distance-q.cross.distance
 const axis=V(e.side?-1:1)
 const result=contact(q[a],q[b],{gap:q.cross.distance,before:p.cross.distance,velocity:axis.clone().multiplyScalar(24*v),axis,kind:e.response})
 if(!result.touch)throw Error('missing crossing '+e.f)
 if(result.loose!==Boolean(sample(e.f+2)[e.side?'L':'R'].free))throw Error('weapon state '+e.f)
 return result
}
// Inputs are story beats, never preapproved impacts. Wait for recovery unless a confirmed counter interrupts.
export function score(pair,beats,{start=0,spacing=4,history=[],effects=[]}={}){
 const state=pair.map(p=>({...p,stamina:100,ready:start,log:history.filter(e=>e.id===p.id)}))
 const events=[]
 let next=start
 for(const beat of beats){
  const a=state[beat.side],b=state[1-beat.side]
  if(!a||!b||!Number.isFinite(beat.range)||!['pressure','reverse','finish','recover'].includes(beat.intent))throw Error('beat')
  const from=Math.max(next,a.ready)
  const fx=effects[beat.side]?influence(effects[beat.side],from):null
  const slow=fx?.speed??1
  const tactic=strategy({...a,history:a.log,enemy:b.tool,edge:beat.edge,air:beat.air,range:beat.range,stamina:beat.intent==='recover'||!slow?0:a.stamina})
  const tech=tactic.tech,rest=tactic.rest||fx?.weapon===false
  const hit=from+(rest?9:Math.ceil(tech.impact/slow))
  const end=hit+(rest?6:Math.ceil((tech.end-tech.impact)/slow))
  const key=rest?'recover':tech.key
  const response=rest?'wait':beat.response??(actors[b.id].style==='flank'?'vault':'guard')
  const energy=rest?0:tech.energy*(fx?.bonus||1)*(fx?.form||1)
  a.stamina=clamp(a.stamina+(rest?27:-energy*2),0,100)
  const shot=rest?'breath':beat.intent==='finish'?'low-wide':beat.intent==='reverse'?'over-shoulder':beat.range>tactic.range?'track-wide':events.at(-1)?.shot==='paired'?'high-wide':'paired'
  const e={id:a.id,side:beat.side,from,hit,end,key,response,energy,reason:tactic.reason,shot,stamina:a.stamina,cue:rest?'breath':'swing',pending:!rest}
  a.log.push(e);events.push(e);a.ready=end;next=hit+spacing
 }
 return events
}
// Team previz. Group simultaneous blows and attach material events only to measured contacts.
export function coverage(left,right,props=[],options={}){
 const fight=battle(left,right,options),cuts=[],strikes=[]
 const team=new Map(fight.tracks.map(t=>[t.id,t.team]))
 for(const e of fight.events){
  if(!e.outcome)continue
  let cut=cuts.at(-1)
  if(!cut||cut.f!==e.hit){cut={f:e.hit,actors:new Set(),calls:[],friendly:[],shot:'pair'};cuts.push(cut)}
  cut.actors.add(e.actor);cut.actors.add(e.target)
  for(const target of e.contacts){
   cut.actors.add(target)
   if(team.get(target)===team.get(e.actor))cut.friendly.push(target)
   const pos=fight.at(e.hit).find(x=>x.world.id===target)?.world
   if(!pos)continue
   for(const obj of props)if(obj.pos.distanceTo(V(pos.x,pos.y,pos.z||0))<(obj.radius??1))
    strikes.push({id:obj.id,f:e.hit,axis:e.axis,energy:e.damage})
  }
  cut.calls.push({actor:e.actor,cue:e.outcome,target:e.target,phase:e.boss})
  if(cut.calls.length>1||cut.actors.size>2)cut.shot='group-wide'
 }
 return {fight,cuts,arena:damage(props,strikes)}
}
