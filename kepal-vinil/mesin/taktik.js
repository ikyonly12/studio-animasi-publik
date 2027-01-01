import {impactPolicy} from './sebab.js'
import {actors,moves,compile,resolve} from './combat.js'
import {fighter,exchange} from './director.js'
import {V,sm,clamp,rng} from './pahat.js'
import {selectStrike} from './kombo.js'
import {stock,spec} from './arsenal.js'
// Pressure, caution, response delay, commitment, preferred range.
export const styles={hero:[.59,.67,3,.59,3],rival:[.91,.2,5,.88,4],jarum:[.8,.44,2,.49,2.8],benteng:[.32,.95,6,.26,2],titan:[.86,.43,9,.96,3.6],bos:[.64,.89,2,.61,3.2]}
export function decide(A,B,history=[],space={}){
 const [aggression,guard,delay,risk,range]=styles[A.id]
 const past=history.filter(e=>e.actor===A.id).slice(-6),last=past.at(-1)
 const repeated=!last?.baited&&past.length>=2&&past.slice(-2).every(e=>e.outcome==='miss'&&e.response===last.response)
 const d=space.distance??range,panic=A.health<21&&A.stamina<22
 const desperate=A.health<25&&!panic
 const side=(space.left??4)>(space.right??4)?-1:1
 const dx=side*Math.min(2,Math.max(space.left??4,space.right??4))
 const retreat=A.stamina<15||panic
 const ready=delay+Math.round(6*A.fatigue)
 const nav=retreat?dx:Math.sign(d-range)*Math.min(2,Math.abs(d-range))
 const weak=B.armor<10?'guard':B.stamina<23?'legs':B.health<25?'finish':'open'
 const why=retreat?'recover':repeated?'bait':desperate?'lastStand':weak
 const force=retreat?1:Math.min(9,Math.round(1+aggression*3+risk*2+(desperate?3:0)))
 const variant=A.weapon==='hammer'?selectStrike({...space,distance:d,weapon:A.weapon,history:past.map(e=>e.variant),air:repeated&&last.response==='vault',guard:repeated?'high':space.guard??'low'}):stock[A.weapon]?spec(A.weapon).moves[past.length%3]:null
 const choices=actors[A.id].moves.filter(n=>!moves[n].guard&&!moves[n].avoid)
 const name=retreat?'sidestep':A.weapon?'swing':d>range+1?'dash':weak==='guard'?'elbow':weak==='legs'?'sweep':desperate?actors[A.id].counter:choices.find(n=>n!==last?.name)??'cross'
 const response=space.threatIn<ready?'block':guard>.8?'parry':risk>.7?'dash':'slip'
 return {why,name,variant,force,nav,response,ready,lead:repeated?'feint':null,target:weak,stance:retreat?'low':aggression>.75?'forward':'square'}
}
export function chain(A,B,n=5,options={}){
 if(!Number.isInteger(n)||n<3||n>8)throw RangeError('3..8')
 let a={...A},b={...B},f=options.start??0,out=[]
 const history=[...options.history||[]],seen=new Set()
 for(let i=0;i<n&&a.health>0&&b.health>0;i++){
  const step=decide(a,b,history,options)
  if(step.lead){out.push({actor:a.id,name:'feint',frame:f,end:f+5,cancel:true});f+=5}
  let name=step.name
  if(options.combo?.[i]&&Object.hasOwn(moves,options.combo[i]))name=options.combo[i]
  const response=options.defense?.[i]??'none'
  const cmd={...step,name,response,variant:name==='swing'?step.variant:null,delta:0,hand:i%2?'L':'R',chain:i<n-1,distance:options.distance??2.6}
  const e=exchange(a,b,cmd,Math.max(f,a.stun))
  Object.assign(e,{response,baited:!!step.lead,why:step.why,stance:step.stance,nav:step.nav})
  if(step.why==='recover'){a.stamina=Math.min(100,a.stamina+24);a.fatigue=1-a.stamina/100}
  if(name==='sidestep')e.after[0]={...a}
  out.push(e);history.push(e);f=e.end
  if(options.interruptAt===i){e.interrupted=true;break}
  if(e.outcome==='counter'||e.outcome==='catch'||e.outcome==='miss'&&options.punish){
   ;[a,b]=[b,a]
   if(!options.combo?.[i+1])options={...options,combo:{...options.combo,[i+1]:e.outcome==='catch'?'frontkick':actors[a.id].counter}}
  }
 }
 return out
}
export function collision(a0,a1,b0,b1,r){
 const p=a0.clone().sub(b0),d=a1.clone().sub(b1).sub(p)
 const t=clamp(-p.dot(d)/Math.max(1e-9,d.lengthSq()))
 const gap=p.clone().addScaledVector(d,t).length()-r
 if(gap>0)return null
 const q=p.dot(d),s=d.lengthSq(),c=p.lengthSq()-r*r
 const u=c<=0?0:clamp((-q-Math.sqrt(Math.max(0,q*q-s*c)))/s)
 return {u,gap,point:a0.clone().lerp(a1,u)}
}
export function reaction({id,target,force,speed=1,zone='head',normal=V(1,.2,0),balance=.7,armor=0,guard=0,damage=0,wall=5,outcome=null}){
 const pressure=force*speed*(1-clamp(guard)),broken=outcome==='break'||(!outcome&&guard>0&&guard<1&&force*speed>armor)
 const power=resolve({id,target,force,speed,normal,guard:broken?guard*.3:guard})
 const k=power.v.length()*(1.35-.65*clamp(balance))*(1+damage*.005)
 const M=impactPolicy({outcome:outcome??(broken?'break':guard?'block':'hit'),impulse:k,normal,zone})
 const dir=normal.clone().normalize(),fly=M.airborne?Math.min(3.4,M.push*dir.y):0
 const dist=M.held?M.push:M.push*1.26,wallHit=dist>wall,span=Math.round(7+Math.min(k,10)*1.8)
 return {broken,pressure,span,wallHit,kind:M.held?'held':broken?'guardBreak':k>5?'knockdown':zone==='legs'?'trip':k>2?'stagger':'flinch',
 at(t){
  if(M.held||t<0)return {shift:dir.clone().setY(0).multiplyScalar(t>0?dist*sm(0,span,t):0),scale:V(1,1,1),head:0,torso:0,roll:0,pain:false,limp:false,breath:0,landing:false}
  const u=clamp(t/span),raw=dist*(1-(1-u)**2),land=clamp((t-span)/7)
  const head=sm(0,2,t)*(1-sm(3,span,t)),body=sm(1,5,t)*(1-sm(span,span+12,t))
  const shift=dir.clone().multiplyScalar(raw<=wall?raw:wall-(raw-wall)*.4)
  shift.y=4*(fly*u*(1-u)+fly*.24*land*(1-land))
  const compression=1-.21*Math.min(1,k/4)*Math.exp(-.46*Math.max(0,t))*Math.cos(.91*t)
  return {shift,scale:V(1/Math.sqrt(compression),compression,1/Math.sqrt(compression)),head:head*k*(zone==='head'?7:2),torso:body*k*(zone==='body'?6:3),roll:k>5?u*6.283:body*(zone==='legs'?1.2:.22),pain:t>=3&&t<span+12,limp:damage>45&&t>span,breath:Math.sin(t*.26)*.04,landing:fly>0&&t===span}
 }}
}
const effects={
 lightning:['stun','earth',2,15],fire:['burn','ice',4,25],ice:['freeze','fire',3,24],gravity:['weight','space',3,26],
 magnet:['disarm','wind',2,17],shadow:['swap','light',3,24],time:['slow','light',5,41],space:['redirect','time',4,37],
 wind:['launch','gravity',2,19],earth:['wall','sound',3,21],elastic:['rebound','ice',2,18],kinetic:['absorb','elastic',2,19],
 sound:['break','shadow',3,26],light:['blind','earth',3,19],summon:['helper','fire',5,43],transform:['form','time',5,52]
}
export const elements=Object.keys(effects)
export function powerUser(id,element,x=0){
 if(!elements.includes(element))throw Error('element')
 return {id,element,x,energy:10,level:1,ready:0,casts:0,stored:0,effects:[],form:1}
}
export function power(A,B,f,{charge=1,interrupt=false,counter=false,partner=null}={}){
 if(!Number.isInteger(charge)||charge<1||charge>3)throw RangeError('charge')
 const [op,opposite,base,cool]=effects[A.element],cost=base+charge-1
 if(f<A.ready||A.energy<cost||A.effects.some(e=>['stun','freeze'].includes(e.op)&&f<e.until))return null
 if(partner&&(partner===A||partner===B||partner.energy<2||partner.ready>f))return null
 const hit=f+charge*5,blocked=counter&&B.element===opposite
 A.energy-=interrupt?1:cost;A.ready=hit+cool
 const amount=(1+.25*(A.level-1))*charge*(partner?1.45:1)
 const duration=Math.ceil(10+amount*6)
 const event={op,anticipate:f,hit,until:hit+duration,blocked,interrupt,amount,ultimate:charge===3,overload:A.energy===0,stages:[f,hit-3,hit,hit+duration]}
 if(interrupt||blocked)return event
 if(partner){partner.energy-=2;partner.ready=hit+10}
 A.casts++;if(A.casts%3===0)A.level=Math.min(3,A.level+1)
 const receiver=['form','helper','absorb','rebound','wall'].includes(op)?A:B
 receiver.effects.push(event)
 if(op==='swap')[A.x,B.x]=[B.x,A.x]
 if(op==='disarm')B.weapon=null
 if(op==='launch')B.x+=Math.sign(B.x-A.x)*amount
 if(op==='break')B.armor=0
 if(op==='absorb')A.stored+=amount
 if(op==='form')A.form=1+.22*amount
 return event
}
export function status(A,f){
 const active=A.effects.filter(e=>e.hit<=f&&f<e.until)
 const has=k=>active.find(e=>e.op===k)
 return {immobile:!!(has('freeze')||has('stun')),speed:has('slow')?.3:1,vision:has('blind')?.1:1,gravity:1+(has('weight')?.amount||0),burn:has('burn')?.amount||0,helper:!!has('helper'),form:has('form')?A.form+(has('form').overload?.12*Math.sin((f-has('form').hit)*1.7):0):1,reflect:!!(has('redirect')||has('rebound')),barrier:!!has('wall')}
}
export function collidePowers(a,b,t){
 if(a.interrupt||b.interrupt||a.blocked||b.blocked||t<Math.max(a.hit,b.hit)||t>=Math.min(a.until,b.until))return null
 const x=a.amount/(a.amount+b.amount)
 return {x,clash:Math.abs(x-.5)<.06,winner:x>.5?'a':x<.5?'b':null,burst:(a.amount+b.amount)*.65}
}
