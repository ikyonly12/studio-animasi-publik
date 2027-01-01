import {selectStrike} from './kombo.js'
import {dodges,planDodge} from './hindar.js'
// Independent planning API. It produces an editable beat track, not a final film.
import {actors,compile,moves,weapons,resolve} from './combat.js'
import {V,clamp,sm} from './pahat.js'
export const powerRules={
 spring:{cost:2,range:3.8,beats:['absorb','hold','return'],cool:40,losesTo:'thread',mark:'rings'},
 echo:{cost:1,range:5.2,beats:['brand','echo'],cool:12,losesTo:'spring',mark:'double'},
 thread:{cost:2,range:7,beats:['hook','bind','reel'],cool:29,losesTo:'redirect',mark:'line'},
 foam:{cost:1,range:2,beats:['expand','brake'],cool:33,losesTo:'echo',mark:'cells'},
 anchor:{cost:1,range:3,beats:['plant','sink'],cool:44,losesTo:'foam',mark:'tiles'},
 redirect:{cost:2,range:8,beats:['observe','bend'],cool:35,losesTo:'anchor',mark:'corner'}
}
export function fighter(id,weapon=null){
 const a=actors[id]
 if(!a||(weapon&&!weapons[weapon]))throw Error('Unknown cast or prop')
 return {id,weapon,health:100,armor:30*a.mass,stamina:100,evadeEnergy:2,evadeReady:0,charge:0,bruise:0,tear:0,fatigue:0,ready:0,level:1,air:0,stun:0,streak:0,markedUntil:-1}
}
export function castPower(me,target,frame,distance,activeCounter=false){
 const a=actors[me.id],r=powerRules[a.power]
 if(me.charge<r.cost||frame<me.ready||distance>r.range||me.stamina<15)return null
 me.charge-=r.cost;me.ready=frame+r.cool;me.stamina-=15
 const blocked=activeCounter&&actors[target.id].power===r.losesTo
 const multiplier=blocked?.12:1+.25*me.level
 if(a.power==='echo')target.markedUntil=frame+12
 if(!blocked)me.level=Math.min(3,me.level+1)
 return {name:a.power,mark:r.mark,beats:r.beats,blocked,multiplier,level:me.level,exhausted:me.stamina<18}
}
export function exchange(A,B,cmd,frame){
 const {name,type,force=3,hand='R',distance=2.7,response='none',delta=20}=cmd
 const m=moves[name]
 if(!m||A.stun>frame||A.health<=0||B.health<=0)throw Error('Illegal turn at '+frame)
 const reach=2.55+actors[A.id].mass*.38+(m.advance||0)+(m.weapon?weapons[A.weapon]?.reach||0:0)
 const special=Object.hasOwn(dodges,response)
 let escape=null
 if(special){
  const launch=compile({variant:cmd.variant,id:A.id,name,type,force,hand,weapon:m.weapon?A.weapon:null,dimensions:cmd.dimensions,fatigue:A.fatigue})
  const t=frame+launch.impact-Math.floor(dodges[response][0]/2)
  if(t>=frame&&B.stun<=t)escape=planDodge(response,t,cmd.origin??0,cmd.direction??1,B.evadeEnergy,B.evadeReady,cmd.bounds??[-8,8])
  if(escape){B.evadeEnergy=escape.energy;B.evadeReady=escape.ready}
 }
 const contact=!m.guard&&!m.reaction&&!escape&&distance<=reach&&!m.avoid&&!['dodge','duck','sidestep'].includes(response)
 const caught=contact&&(response==='catch'||name==='grapple')
 const perfect=contact&&response==='perfect'&&Math.abs(delta)<=1
 const guard=caught||perfect?1:contact?moves[response]?.guard||0:0
 const breakGuard=guard>0&&!caught&&!perfect&&B.armor<=force*5
 const outcome=!contact?'miss':caught?(name==='grapple'?'hold':'catch'):perfect?'counter':breakGuard?'break':guard?'block':'hit'
 const action=compile({variant:cmd.variant,id:A.id,name,type,force,hand,weapon:m.weapon?A.weapon:null,dimensions:cmd.dimensions,outcome,fatigue:A.fatigue})
 const hit=frame+action.impact
 const power=cmd.power?castPower(A,B,hit,distance,!!guard):null
 const tool=action.tool
 const physics=resolve({id:A.id,target:B.id,force,speed:actors[A.id].speed*(1-.3*A.fatigue)*(power?.multiplier||1),guard:!contact?1:breakGuard?.25:guard,material:tool?.weight||1,lift:contact&&(!guard||breakGuard)&&m.lift?m.lift*3:0})
 if(contact&&guard&&!caught){
  B.charge=Math.min(actors[B.id].limit,B.charge+1)
  if(!perfect&&!caught)B.armor=Math.max(0,B.armor-force*5)
 }
 if(perfect)A.stun=hit+9
 if(contact&&!perfect&&!caught){
  const d=physics.impulse;B.health=Math.max(0,B.health-d*2);B.bruise+=d*.08;B.tear+=Math.max(0,d-2)*.14
  B.stun=hit+Math.round(d*1.6)+action.freeze
  if((!guard||breakGuard)&&d>0&&(m.lift||B.air>=hit))B.air=hit+Math.ceil(7+2*d)
  A.streak++
 }else A.streak=0
 A.stamina=clamp(A.stamina-force*1.65,0,100);A.fatigue=1-A.stamina/100
 if(B.health<18&&force>5&&contact&&!perfect&&!caught)B.weapon=null
 const cancel=contact&&!guard&&cmd.chain&&A.stamina>10
 const end=Math.max(escape?.frames.at(-1).f??0,frame+action.finish-(cancel?Math.floor((action.finish-action.impact-action.freeze)*.55):0))
 const responseAt=hit+(contact?1:0)
 return {variant:action.variant,escape,actor:A.id,target:B.id,frame,hit,end,responseAt,force,hand,name,outcome,power,type:action.type,stop:action.freeze,impulse:physics.impulse,cancel:!!cancel,
  counter:perfect?actors[B.id].counter:null,weapon:action.weapon,after:[{...A},{...B}],camera:perfect?'insert':distance>4?'wide':force>6?'low':'profile',cue:!contact?'air':caught?'catch':guard?'parry':tool?.material||'vinyl'}
}
// Compact Indonesian/English stage directions. Unknown lines remain explicit.
const lexicon=[[/palu|hammer/i,'swing'],[/sodok|thrust/i,'thrust'],[/tinju cepat|jab/i,'jab'],[/pukul|cross/i,'cross'],[/uppercut/i,'uppercut'],[/sapu|sweep/i,'sweep'],[/tendang|kick/i,'frontkick'],[/banting|throw/i,'throw'],[/tipu|feint/i,'feint'],[/sikut/i,'elbow'],[/lutut/i,'knee'],[/lompat/i,'aerial'],[/dash|melesat/i,'dash']]
export function direct(script,cast,history=[]){
 const byId=Object.fromEntries(cast.map(a=>[a.id,{...a}]))
 const events=[],unresolved=[]
 let frame=0
 for(const line of script.trim().split(/\n/)){
  const ids=line.toLowerCase().split(/[^a-z]+/).filter(s=>Object.hasOwn(byId,s))
  const A=byId[ids[0]],B=byId[ids[1]]
  let name=lexicon.find(([re])=>re.test(line))?.[1]
  if(!A||!B||A===B){unresolved.push(line);continue}
  if(!name&&/duel|combo/i.test(line)){
   const choices=actors[A.id].moves.filter(z=>!moves[z].guard&&!moves[z].avoid)
   name=choices.find(z=>![...history,...events].slice(-3).some(e=>e.name===z))||actors[A.id].counter
  }
  if(!name||moves[name].weapon&&!A.weapon){unresolved.push(line);continue}
  const mode=line.match(/hindar +(slip|dash|blink|phase|gust|vault)/i)?.[1]?.toLowerCase()
  const response=mode?mode:/tangkap|catch/i.test(line)?'catch':/sempurna/i.test(line)?'perfect':/tangkis/i.test(line)?'parry':/blok/i.test(line)?'block':/hindar|\bmiss\b/i.test(line)?'dodge':'none'
  const force=/ultimate/i.test(line)?9:/berat/i.test(line)?6:/cepat/i.test(line)?2:4
  let variant=null
  if(name==='swing'&&A.weapon==='hammer'){
   const prev=[...history,...events].filter(e=>e.actor===A.id&&e.variant).map(e=>e.variant)
   const explicit=[[/putar|corkscrew/i,'corkscrew'],[/sapu|sweep/i,'sweepLow'],[/dorong|sodok|ram\b/i,'ram'],[/naik|scoop/i,'scoop'],[/atas|overhead/i,'overhead']].find(([re])=>re.test(line))
   variant=explicit?.[1]??selectStrike({weapon:A.weapon,history:prev,guard:prev.length?'high':'low',air:B.air>frame})
  }
  const event=exchange(A,B,{name,variant,force,response,delta:0,chain:/combo/i.test(line),power:/daya/i.test(line),type:force>7?'ultimate':force===6?'heavy':undefined},Math.max(frame,A.stun))
  events.push(event);frame=event.end
 }
 return {events,frames:frame,unresolved,cast:byId}
}
export function queueAttackers(ids,target){
 return ids.filter(id=>id!==target).map((id,i)=>({id,target,angle:(i%2?1:-1)*(.32+.47*Math.floor(i/2)),enter:i*11,end:i*11+10}))
}
export function bounce(v,normal,restitution=.42){
 const n=normal.clone().normalize()
 return v.clone().addScaledVector(n,-(1+restitution)*Math.min(0,v.dot(n)))
}
