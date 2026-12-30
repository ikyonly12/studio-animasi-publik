import {V,sm,clamp} from './pahat.js'
import {weapons,actors} from './combat.js'
import {elements} from './taktik.js'
// Entry, active and recovery in frames. Arc values are elevation and azimuth in radians.
const actions={
 tap:[4,3,5,.3,.2,.14,.14,0,1],
 crush:[11,5,12,1.58,.04,-.64,.15,0,2.4],
 charge:[17,6,13,1.06,1.18,-.3,-.23,0,2.8],
 sprint:[6,4,8,-.24,.68,.18,.05,0,1.55],
 leap:[9,6,10,1.52,.42,-.61,-.34,1.84,2.25],
 slide:[6,5,9,-.15,1.36,-.48,-.49,0,1.27],
 counter:[3,3,6,-.89,-.52,.44,.31,0,1.72],
 guard:[4,2,7,.26,.76,1.09,.28,0,.23],
 opener:[5,4,5,-.39,.81,.31,-.08,0,1.19],
 chain:[3,4,4,.67,-.6,-.12,.69,0,1.34],
 finish:[12,5,14,-.83,1.03,1.03,-.26,0,2.67],
 bind:[5,4,10,.95,.5,.36,-.39,0,.6],
 feint:[5,2,6,1.39,.31,.45,.96,0,0],
 pivot:[7,5,9,.05,1.73,.02,-1.07,0,1.9],
 ultimate:[19,7,17,1.76,.51,-.76,-.27,1.33,3.4],
 thrust:[6,4,7,.03,.13,0,.02,0,1.65],
 sweep:[8,5,9,-.26,1.13,-.39,-.64,0,1.53],
 rising:[7,4,8,-.94,.27,.93,-.14,0,1.87]
}
export const forms=Object.keys(actions)
// Width, extension, rest angle, grip offset. Short tools use shoulder travel.
const geometry={
 sword:[1,.94,.78,.03],katana:[1.17,.97,.38,.06],spear:[.52,1.14,.24,.27],axe:[.9,.86,1.01,.08],
 chain:[1.32,.84,-.28,.04],glove:[.43,1.25,.52,.02],twin:[1.16,.83,.97,.02],giant:[.77,.76,1.23,.18],
 energy:[1.03,1.08,.72,.13],hammer:[.83,.84,1.14,.22],baton:[1.24,.97,.8,.08],staff:[.94,1.08,.13,.31],shield:[.27,1.17,.09,.02]
}
export function technique(id,tool,key,{fatigue=0,gravity=1}={}){
 const w=weapons[tool],actor=actors[id]
 if(!actor||!w||!Object.hasOwn(actions,key)||!(gravity>0))throw Error('unknown technique')
 const [prep,drive,recovery,el,az,exit,turn,height,force]=actions[key]
 const [width,arm,rest,slide]=geometry[tool]
 const weight=Math.sqrt(w.weight*gravity),speed=actor.speed/(1+clamp(fatigue)*.42)
 const load=Math.max(2,Math.round(prep*(.53+.47*weight)/speed))
 const impact=load+Math.max(2,Math.round(drive*(.77+.23*weight)/speed))
 const hold=force>2?3:force===0?0:1,end=impact+hold+Math.ceil(recovery*weight/speed)
 const energy=force*w.weight*gravity*speed,reach=w.reach+arm*1.42
 return {id,tool,key,load,impact,hold,end,energy,reach,material:w.material,pitch:w.pitch/Math.sqrt(gravity),at(frame){
  const t=clamp(frame,0,end),wind=sm(0,load,t),fire=sm(load,impact,t),reset=sm(impact+hold,end,t)
  const follow=sm(impact+hold,impact+hold+(end-impact-hold)*.48,t)
  const windup=wind*(1-fire),active=fire*(1-reset),lift=clamp((t-load*.45)/(end-2-load*.45))
  const jump=4*height*lift*(1-lift)
  const aim=key==='guard'?exit:key==='sweep'||key==='slide'?-.33:key==='rising'?.51:key==='bind'?.55:0
  const pitch=rest*(1-active-windup)+el*windup+active*(aim+(exit-aim)*follow)
  const yaw=width*(az*windup+turn*follow*active)
  const thrust=arm*(active*(1-.48*follow)-.53*windup)
  const travel=({sprint:2.3,slide:1.76,thrust:.85,pivot:.49,leap:1.53,feint:.13})[key]??.33
  const tension=clamp(windup*weight+active*.91)
  return {pitch,yaw,dir:V(Math.cos(pitch)*Math.cos(yaw),Math.sin(pitch),Math.cos(pitch)*Math.sin(yaw)),jump,
   travel:travel*sm(0,impact,t)*(1-reset),thrust,grip:slide*(windup-active),twist:width*(az*windup-turn*active)*28,
   crouch:(key==='slide'?.36:.12)*windup+.065*weight*active,tension,guard:key==='guard'||key==='bind',
   active:t>=impact&&t<=impact+hold&&force>0,phase:t<load?'load':t<impact?'drive':t<=impact+hold?'contact':'recover'}
 }}
}
const spells={
 lightning:['#58f4ff','earth','stun',930,'arc'],fire:['#ff6325','ice','burn',133,'ember'],ice:['#aeffff','fire','freeze',1280,'shard'],
 gravity:['#bf75ff','space','weight',52,'orbit'],magnet:['#ff3261','wind','disarm',256,'poles'],shadow:['#7249de','light','swap',86,'veil'],
 time:['#adc6ff','light','slow',588,'clock'],space:['#ea54ff','time','redirect',383,'gate'],wind:['#55ffda','gravity','launch',453,'vortex'],
 earth:['#ff963e','sound','wall',72,'stone'],elastic:['#ffff60','ice','rebound',280,'coil'],kinetic:['#28b5ff','elastic','absorb',112,'pulse'],
 sound:['#ffac66','shadow','break',192,'wave'],light:['#fff8ae','earth','blind',1520,'ray'],summon:['#a9ff60','fire','helper',306,'satellite'],transform:['#ff42ac','time','form',97,'shell']
}
const modes={bolt:[1,3,6,1],volley:[2,5,10,3],field:[3,8,17,1],burst:[2,4,13,1],infuse:[2,6,11,1],defend:[1,2,8,1],move:[1,2,9,1],passive:[0,0,22,1],awaken:[4,10,25,1],ultimate:[5,13,35,5]}
export const skills=Object.keys(modes)
export function adept(element,x=0){
 if(!elements.includes(element))throw Error('element')
 return {element,x,energy:12,ready:0,awakened:false,ward:0,passive:0,marks:[],terrain:[]}
}
export function invoke(a,b,key,frame,{counter=false,contact=true}={}){
 if(!Object.hasOwn(modes,key))throw Error('ability')
 const [cost,wind,delay,count]=modes[key],[color,weak,op,tone,shape]=spells[a.element]
 if(a.energy<cost||frame<a.ready||key==='ultimate'&&!a.awakened)return null
 const hit=frame+wind,until=hit+delay,scale=(1+cost*.32)*(a.awakened?1.35:1)
 const blocked=counter&&b.element===weak
 const event={element:a.element,key,color,weak,op,tone,shape,frame,hit,until,count,scale,blocked,contact,
  at(t){const u=clamp((t-hit)/delay),p=sm(frame-1,hit,t)*(1-sm(hit,until,t))
   return {u,glow:p*scale,ring:scale*u*3,paths:Array.from({length:count},(_,i)=>V(u,Math.sin(Math.PI*u)*(i-(count-1)/2)*.31,Math.sin(u*6.28+i)*.21))}}}
 a.energy-=cost;a.ready=until
 if(blocked)return event
 if(key==='move')a.x+=Math.sign(b.x-a.x)*Math.min(Math.abs(b.x-a.x)*.46,2.1)
 else if(key==='defend')a.ward=until
 else if(key==='passive')a.passive=until
 else if(key==='awaken')a.awakened=true
 else if(key==='infuse')a.infused=until
 else if(contact){
  if(key==='field'||key==='burst'||key==='ultimate')a.terrain.push({x:b.x,op,hit,until,scale})
  if(b.ward>hit)event.blocked=true
  else b.marks.push(event)
 }
 return event
}
export function influence(user,f){
 const active=user.marks.filter(e=>e.hit<=f&&f<e.until),get=op=>active.find(e=>e.op===op)?.scale||0
 return {speed:get('stun')||get('freeze')?0:get('slow')?.33:1,gravity:1+get('weight'),weapon:!get('disarm'),burn:get('burn'),lift:get('launch'),opacity:get('blind')?.2:1,
  armor:user.ward>f?1:0,bonus:(user.passive>f?1.12:1)*(user.infused>f?1.28:1),form:user.awakened?1.3:1,active:active.map(e=>e.op)}
}
