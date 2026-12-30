import {actors} from './combat.js'
import {fighter} from './director.js'
import {decide} from './taktik.js'
import {perform,chains,combo} from './stunt.js'
import {V,clamp,sm} from './pahat.js'
import {centre} from './rush.js'
export function plan({script,ids=['hero','titan'],past=[],goal,arena='street',count=6}){
 if(!script||ids.length!==2||ids[0]===ids[1]||ids.some(id=>!actors[id]))throw Error('script/cast')
 const twist=/betray|khianat|jebakan|trap|palsu|decoy/i.test(script)
 const purpose=goal||(/protect|save|selamat|lindung/i.test(script)?'protect':/kabur|escape|lolos/i.test(script)?'escape':/ambil|rebut|steal/i.test(script)?'recover':'win')
 const history=past.flatMap(e=>e.beats||[]),pair=ids.map(id=>fighter(id)),beats=[]
 const places=script.match(/roof|atap|street|jalan|water|air laut|hall|lorong/ig)||[arena]
 let side=purpose==='protect'?1:0,clock=0
 for(let i=0;i<count;i++){
  const a=pair[side],b=pair[1-side],env=places[Math.min(places.length-1,Math.floor(i*places.length/count))]
  const choice=decide(a,b,history,{distance:i?3:6,left:3,right:2})
  const last=history.filter(e=>e.actor===a.id).slice(-2)
  const reveal=twist&&i===count-2
  const opts=reveal?['counter','bounce']:i===count-1?purpose==='escape'?['chase','counter']:['signature','launcher','bounce']:choice.why==='bait'?['counter','mixed']:choice.why==='recover'?['light','counter']:/roof|atap/.test(env)?['aerial','chase','launcher']:/hall|lorong/.test(env)?['wall','heavy','mixed']:a.id==='titan'?['heavy','bounce','wall']:['mixed','light','chase','counter']
  const old=past.at(-1)?.beats?.[i]?.key
  const key=opts.find(x=>x!==old&&!last.some(e=>e.key===x))||opts.find(x=>x!==old)||opts[i%opts.length]
  const sequence=combo(a.id,key),reversal=i===Math.floor(count/2)||choice.why==='recover'||i===count-2
  const e={actor:a.id,target:b.id,key,env,why:reveal?'trap':choice.why,from:clock,end:clock+sequence.end,stamina:a.stamina,
   outcome:reversal?'miss':'pending',response:reversal?'slip':choice.response,shot:reversal?'orbit':key==='wall'?'victim':key==='aerial'?'low':i%2?'chase':'shoulder',
   strikes:sequence.list.map(r=>({f:clock+r.hit,key:r.act.key,verify:true}))}
  a.stamina=Math.max(0,a.stamina-18);b.stamina=Math.min(100,b.stamina+12)
  a.fatigue=1-a.stamina/100
  beats.push(e);history.push(e);clock=e.end+4
  if(reversal||i%3===1)side=1-side
 }
 return {purpose,beats,end:clock,at(t){
  const e=beats.findLast(a=>a.from<=t)||beats[0]
  return {e,w:combo(e.actor,e.key).at(t-e.from)}
 }}
}
export function lens(C,key,s,u,projectile=s.spot){
 const a=centre(s.a),b=centre(s.b),c=a.clone().lerp(b,.5)
 const focus={chase:a,projectile,victim:b,shoulder:b,low:c,top:c,orbit:c,whip:a.clone().lerp(b,sm(.33,.62,u)),impact:projectile,wide:c}[key]
 const d=({impact:5,wide:31,top:21,shoulder:8,low:14})[key]||13
 const yaw=key==='orbit'?u*5.64:key==='shoulder'?-1.18:key==='whip'?.63-1.4*sm(.33,.62,u):.31
 C.position.copy(focus).add(V(d*Math.sin(yaw),1,d*Math.cos(yaw)))
 if(key==='low')C.position.y=.43
 if(key==='top')C.position.copy(c).add(V(0,d,.2))
 C.lookAt(focus);C.updateMatrixWorld(true);return focus
}
