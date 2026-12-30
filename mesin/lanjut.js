import {V,sm,clamp} from './pahat.js'
import {actors,compile} from './combat.js'
import {socket,point} from './duel.js'
import {battle} from './regu.js'
import {rangka} from './rangka.js'
import {TOKOH} from './tokoh.js'
export const finishers={hero:['parry','uppercut','aerial'],rival:['hook','knee','slam'],jarum:['sidestep','sweep','spin'],benteng:['block','grapple','throw'],titan:['frontkick','hook','slam'],bos:['feint','dash','roundhouse']}
export function sequence(id,mode,{launch=false,dir=1,speed=1}={}){
 if(!actors[id]||!['air','slide','finish','skid'].includes(mode))throw Error('actor or sequence')
 if(mode==='air'&&!launch)throw Error('air combo requires takeoff')
 const names=mode==='air'?['jab','cross','frontkick']:mode==='slide'?['sweep']:mode==='skid'?['recover']:finishers[id]
 let end=0
 const actions=names.map((name,i)=>{
  const a=compile({id,name,hand:i%2?'L':'R',type:mode==='air'?'light':undefined})
  const start=end;end+=a.finish
  return {a,start,end,hit:start+a.impact}
 })
 return {actions,end,at(f){
  const u=clamp(f/end),e=actions.find(e=>e.end>f)||actions.at(-1)
  const s=e.a.sample(f-e.start),p=s.pose
  if(mode==='slide'||mode==='skid'){
   const v=1-(1-u)**2
   s.w.x=dir*speed*(mode==='slide'?3.1:2.4)*v
   p.pel[1]-=.14*Math.sin(Math.PI*u)
   p.dada[0]+=(mode==='skid'?-28:16)*(1-u)
   p.kL[2]+=.22*(1-u)
  }
  if(mode==='air'){
   s.w.y=4*u*(1-u)*2.42;s.w.x=dir*2.1*u
   if(s.w.y>.01)p.flight={air:s.w.y,u,dir,kick:e.a.name==='frontkick'?'R':undefined}
  }
  s.w.j=rangka(TOKOH[id].K,p)
  return {...s,name:e.a.name}
 }}
}
export function weaponCatch({prev,grip,tip,palm,speed,maxSpeed=.46}){
 const axis=tip.clone().sub(grip),u=clamp(palm.clone().sub(grip).dot(axis)/Math.max(.001,axis.lengthSq()))
 const contact=grip.clone().addScaledVector(axis,u)
 const near=contact.distanceTo(palm)<.22
 const ok=near&&u>.12&&u<.77&&speed<=maxSpeed&&prev.distanceTo(contact)<.72
 return {ok,contact,grip:ok?grip.clone().add(palm).sub(contact):grip,tip:ok?tip.clone().add(palm).sub(contact):tip}
}
export function field(f,{copies=6,lanes=3}={}){
 const ids=Object.keys(actors),all=[]
 for(let i=0;i<copies;i++){
  const a=ids[i%6],b=ids[(i+1)%6],t=(f+i*13)%200
  const frame=battle([a],[b],{spacing:2.6,sync:1}).at(t)
  for(const row of frame){
   row.world.x+=((i%lanes)-(lanes-1)/2)*10
   row.world.z-=6+Math.floor(i/lanes)*7
   all.push({...row,key:i+'-'+row.id})
  }
 }
 return all
}
export function transition(f,breakAt,location,exit){
 const u=sm(breakAt,breakAt+14,f)
 return {location:u<.5?location:exit,drop:-6*u,cover:Math.sin(Math.PI*u)**2}
}
export function windAt(f,source,world,power=1){
 const x=world.x-source.x,z=(world.z||0)-source.z
 const d=Math.hypot(x,z),t=f-d*1.8
 return t<0?0:Math.sign(x||1)*power*Math.sin(.78*t)*Math.exp(-.19*t)/(1+.18*d)
}
