import {V,sm,clamp,rng} from './pahat.js'
import {actors,compile} from './combat.js'
import {collision} from './taktik.js'
import {point,socket} from './duel.js'

export function battle(left,right,{rounds=3,spacing=5.4,sync=2,health=100}={}){
 const roster=[...left,...right]
 if(!left.length||!right.length||new Set(roster).size!==roster.length||roster.some(x=>!actors[x]))throw Error('distinct roster')
 const tracks=[],events=[]
 for(const [i,list] of [left,right].entries())list.forEach((id,j)=>{
  const a=(j-(list.length-1)/2)*Math.min(.91,Math.PI*1.32/list.length)
  const base=list.length===1&&roster.length>3?V(-1,0,0):list.length>2&&Math.min(left.length,right.length)===1?V(4.95*Math.cos((j-(list.length-1)/2)*1.22)-1,0,6.6*Math.sin((j-(list.length-1)/2)*1.22)):V((2*i-1)*spacing*Math.cos(a),0,spacing*Math.sin(a))
  tracks.push({id,team:i,pos:base,hp:health,busy:0})
 })
 if(!(spacing>0&&sync>=1&&rounds>=1))throw Error('formation range')
 const byId=new Map(tracks.map(t=>[t.id,t]))
 function pose(t,f){
  const beat=events.find(e=>e.actor===t.id&&f>=e.start&&f<e.end)
  const travel=beat?sm(beat.start,beat.hit-beat.action.impact,f)*(1-sm(beat.end-7,beat.end,f)):0
  const pos=t.pos.clone()
  if(beat)pos.lerp(beat.to,travel)
  const action=beat?.action??compile({id:t.id})
  const s=action.sample(beat?f-beat.hit+action.impact:0)
  const hit=events.filter(e=>e.contacts?.includes(t.id)&&e.hit<=f).at(-1)
  const dt=hit?f-hit.hit:1e3
  if(dt<18)pos.addScaledVector(hit.axis,Math.sin(dt*Math.PI/18)*hit.damage*.07)
  const target=beat?byId.get(beat.target).pos:V()
  Object.assign(s.w,{x:pos.x,z:pos.z,yaw:Math.atan2(target.x-pos.x,target.z-pos.z),j:s.j})
  return {id:t.id,world:s.w,face:{emosi:dt<7?'sakit':beat?'marah':'takut'}}
 }
 const scheduled=(e,f)=>{
  const a=pose(byId.get(e.actor),f).world,part=e.action.part
  if(part.startsWith('wr'))return socket(a,a.j,part.at(-1),.48)
  if(part.startsWith('an'))return point(a,a.j[part].clone().add(V(0,-.12,.59).applyQuaternion(a.j['qf'+part.at(-1)])))
  return point(a,a.j[part])
 }
 let floor=0
 for(let phase=0;phase<rounds;phase++){
  const order=tracks.filter(x=>x.hp>0).sort((a,b)=>actors[b.id].speed-actors[a.id].speed)
  const current=[]
  for(const [i,A] of order.entries()){
   const choices=order.filter(b=>b.team!==A.team&&b.hp>0)
   if(!choices.length||A.hp<=0)continue
   const B=choices[(phase+i)%choices.length],style=actors[A.id],boss=A.id==='bos'?1+(A.hp<health*.7)+(A.hp<health*.35):1
   const pool=style.moves.filter(x=>!['block','perfect','parry','feint','sidestep'].includes(x))
   const name=boss===3?'aerial':pool[(phase+i)%pool.length],action=compile({id:A.id,name})
   const hit=Math.max(A.busy+action.impact+7,floor+30+Math.floor(i/sync)*20)
   const start=hit-action.impact-7,end=hit+action.finish-action.impact+7
   const from=A.pos.clone(),to=B.pos.clone().lerp(from,Math.min(1,3.25/from.distanceTo(B.pos)))
   const axis=B.pos.clone().sub(from).normalize()
   const event={actor:A.id,target:B.id,name,from,to,start,hit,end,phase,boss,damage:0,axis,action,collateral:[],contacts:[],side:axis.x<0?-1:1}
   A.busy=end;events.push(event);current.push(event)
  }
  current.sort((a,b)=>a.hit-b.hit)
  for(const e of current){
   const A=byId.get(e.actor)
   if(A.hp<=0)continue
   const start=scheduled(e,e.hit-1),end=scheduled(e,e.hit)
   for(const B of order){
    if(A===B||B.hp<=0)continue
    const a=pose(B,e.hit-1).world,b=pose(B,e.hit).world
    for(const [zone,r] of [['O',1.29],['pin',.79],['pel',.77],['knL',.54],['knR',.54]]){
     const result=collision(start,end,point(a,a.j[zone]),point(b,b.j[zone]),r)
     if(!result)continue
     if(e.name==='grapple'||e.name==='throw'){e.hold=B.id;break}
     e.damage=e.boss*actors[e.actor].mass*5
     e.contacts.push(B.id)
     if(B.id!==e.target)e.collateral.push(B.id)
     B.hp=Math.max(0,B.hp-e.damage);break
    }
   }
   e.outcome=e.contacts.length?'hit':e.hold?'hold':'miss'
   floor=Math.max(floor,e.end)
  }
 }
 events.sort((a,b)=>a.hit-b.hit)
 return {events,tracks,at:f=>tracks.map(t=>pose(t,f))}
}
export const materials={
 concrete:[7,1.5,'fracture'],glass:[1,3,'shatter'],pillar:[13,1,'collapse'],roof:[10,1,'fall'],rail:[5,.5,'bend'],vehicle:[17,.25,'slide'],water:[0,2,'splash'],lamp:[2,.33,'flicker'],floor:[9,2,'sink'],crate:[3,1,'split']
}
export function damage(set,attacks){
 const nodes=set.map(n=>({...n,hp:materials[n.kind][0]})),events=[]
 const pending=attacks.map(a=>({...a})),visited=new Set()
 while(pending.length){
  pending.sort((a,b)=>a.f-b.f)
  const a=pending.shift(),o=nodes.find(n=>n.id===a.id)
  if(!o)throw Error(a.id)
  if(visited.has(o.id)&&o.kind!=='water')continue
  const [limit,factor,op]=materials[o.kind]
  o.hp-=a.energy
  const broken=o.hp<=0
  events.push({...a,op:broken?op:'dent',bits:Math.ceil(factor*a.energy),hp:o.hp})
  if(broken){
   visited.add(o.id)
   if(o.kind!=='water')for(const id of o.links||[])pending.push({id,f:a.f+3,energy:a.energy*.62,axis:a.axis})
  }
 }
 return {events,at(f){
  return nodes.map(n=>{
   const e=events.filter(e=>e.id===n.id&&e.f<=f).at(-1)
   if(!e)return {...n,hp:materials[n.kind][0],op:'intact'}
   const t=f-e.f,u=sm(0,12,t),p=n.pos.clone()
   if(e.op==='slide')p.addScaledVector(e.axis,e.energy*u*.14)
   if(e.op==='sink')p.y-=6*u*u
   if(e.op==='fall')p.y*=1-u*u
   return {...n,pos:p,hp:e.hp,op:e.op,rotation:e.op==='bend'?u*.74:e.op==='collapse'?u*1.57:0,visible:!['shatter','split'].includes(e.op),light:e.op==='flicker'?Number(t<12&&t%3===1):1,particles:Array.from({length:e.bits},(_,i)=>{
    const r=rng(91+i),v=clamp(t/(8+r()*15))
    return n.pos.clone().addScaledVector(e.axis,v*r()*3).add(V((r()-.5)*v*3,4*v*(1-v)*r()*3,v*(r()-.5)*3))
   })}
  })
 }}
}
