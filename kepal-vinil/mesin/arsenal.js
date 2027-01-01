import * as T from './three/three.module.js'
import {V,sm,clamp} from './pahat.js'
import {part,rod} from './boneka.js'
import {profile} from './bobot.js'
// Design masses in kg and metres. Shapes describe equivalent mass distributions.
export const stock={
 sword:[1.2,1.05,2.15,'steel','cut thrust reverse'],
 katana:[1.07,1.02,2.05,'steel','draw cut reverse'],
 spear:[1.82,2.25,2.64,'wood','thrust sweep cut'],
 axe:[2.14,.86,1.56,'steel','chop hook reverse'],
 chain:[1.92,1.8,2.5,'steel','sweep hook reverse'],
 glove:[.4,.29,.43,'vinyl','thrust hook upper'],
 twin:[.63,.53,1.26,'steel','cross reverse cut'],
 giant:[8,1.6,2.6,'steel','chop sweep upper'],
 energy:[.55,.78,2.28,'plasma','draw thrust sweep']
}
export function spec(id,scale=1){
 const [kg,L,reach,material,m]=stock[id],mass=kg*scale**3,length=L*scale
 const head=['axe','giant'].includes(id)?.71:.14
 const params=profile('custom',{parts:[[mass*(1-head),length*.32,length**2/12],[mass*head,length*.84,length**2*.01]]})
 return {...params,reach:reach*scale,material,moves:m.split(' '),arc:135,grips:1}
}
export function swing(id,p,hand,prep,drive,back,move){
 const {moves,drag}=spec(id)
 const variant=move||moves[0]
 if(!moves.includes(variant))throw Error('Invalid weapon move')
 const [x,y,z,h]={
  cut:[1.46,.94,29,.08],reverse:[-1.48,-.39,-39,.12],thrust:[.21,.09,9,.36],
  draw:[-1.88,-.49,-49,.18],sweep:[1.84,-.25,47,.12],chop:[.1,1.96,14,.08],
  hook:[-1.81,.13,-54,-.12],upper:[-.33,-.84,-17,.21],cross:[1.21,.5,48,.03]
 }[variant]
 const w=prep*(1-drive),u=drive*(1-back),s=hand==='L'?-1:1
 p.put[1]+=z*(w-u*.68);p.kep[1]-=z*(w-u*.68)*.83
 p.tR[2]+=h*(u-w);p.tR[1]+=w*y*.19
 const length=Math.hypot(...p.tR);if(length>.996)p.tR=p.tR.map(x=>x*.996/length)
 p.pel[1]-=(.05+drag*.14)*w;p.dada[0]+=drag*16*u
 if(id==='twin')p.tL=[.52-.55*u,.21-.31*u,.23+u*.58]
 const az=x*(w-u*.14),pitch=.76*(1-w-u)+y*(w-u*.12)
 return V(Math.cos(az)*Math.cos(pitch),Math.sin(pitch),s*Math.sin(az)*Math.cos(pitch))
}
export function model(id){
 const g=new T.Group(),{reach:L}=spec(id)
 const dark='#242337',edge='#d6ecff',gold='#ffb32a',hot='#4afaff'
 const bar=(a,b,r,c,e=0,end=r)=>rod(g,r,c,e,end).place(V(0,a,0),V(0,b,0))
 const slab=(x,y,w,h,d,c,e=0)=>{
  const m=part(g,new T.BoxGeometry(w,h,d),c,e);m.position.set(x,y,0);return m
 }
 const links=[]
 if(id==='glove'){
  const m=part(g,new T.SphereGeometry(.54,20,14),'#cd1e39');m.position.y=.19
  bar(-.43,-.22,.39,dark);bar(-.32,-.27,.4,gold)
 }else{
  bar(-.44,.29,.087,dark);bar(-.49,-.4,.12,gold)
  for(let j=0;j<7;j++)bar(j*.075-.31,j*.075-.283,.093,'#97503b')
  if(id==='chain'){
   for(let i=0;i<15;i++)links.push(part(g,new T.TorusGeometry(.088,.032,6,12),i%3?edge:gold))
   const m=part(g,new T.DodecahedronGeometry(.24),dark);m.position.y=L
  }else if(id==='axe'){
   bar(.17,L,.095,'#763037');slab(0,L-.2,.86,.36,.22,dark)
   for(const k of [-1,1])slab(.46*k,L-.22,.21,.68,.13,edge).rotation.z=k*.09
  }else if(id==='spear'){
   bar(-1.21,L-.5,.071,'#874231');bar(L-.68,L-.49,.12,gold);bar(L-.49,L,.154,edge,0,.002)
  }else{
   slab(0,.27,.68,.097,.23,gold)
   const w=id==='giant'?.56:id==='katana'?.137:.2
   for(let i=0;i<9;i++){
    const u=i/9,x=id==='katana'?u*u*.25:0,y=.28+(L-.28)*(i+.5)/9
    const m=slab(x,y,w*(1-u*.4),(L-.28)/9+.009,.088,id==='energy'?hot:'#abbad5',id==='energy'?2:0)
    m.rotation.z=-x
    slab(x+.42*w*(1-u*.4),y,w*.2,(L-.28)/9+.009,.092,edge,.48).rotation.z=-x
   }
  }
 }
 g.set=({grip,dir,bend=.28,charge=0})=>{
  g.position.copy(grip);g.quaternion.setFromUnitVectors(V(0,1,0),dir)
  links.forEach((m,i)=>{const u=i/14;m.position.set(Math.sin(Math.PI*u)*bend,.24+u*(L-.24),0);m.rotation.y=i%2*1.57})
  if(id==='energy')g.scale.y=1+.4*charge
  g.updateMatrixWorld(true)
 }
 return g
}
export function arm(id,hand='R'){
 const item=stock[id]?spec(id):profile(id)
 const state={id,hand,owner:true,charge:0,hp:100,shift:0,form:id}
 let path=null
 return {state,command(action,f,from,to,k=1){
  if(!state.hp)return false
  if(action==='switch')state.hand=state.hand==='R'?'L':'R'
  else if(action==='slide')state.shift=clamp(k,-.4,.4)
  else if(action==='charge')state.charge=clamp(state.charge+k,0,3)
  else if(action==='awaken'&&state.charge>=2){state.form='energy';state.charge-=2}
  else if(action==='clash'){state.hp=Math.max(0,state.hp-k*item.weight);if(!state.hp)state.owner=false}
  else if(['throw','drop','recall'].includes(action)){
   if(state.owner===(action==='recall'))return false
   path={from:from.clone(),to:to.clone(),start:f,n:Math.ceil((action==='recall'?7:12)*item.weight),action}
   state.owner=false
  }else if(action==='catch'&&path&&f>=path.start+path.n&&from.distanceTo(path.to)<.45){state.owner=true;path=null}
  else return false
  return true
 },at(f,grip,dir){
  if(!path)return grip.clone().addScaledVector(dir,state.shift)
  const u=clamp((f-path.start)/path.n),t=Math.max(0,f-path.start-path.n)
  const p=path.from.clone().lerp(path.to,path.action==='recall'?sm(0,1,u):u)
  p.y+=4*u*(1-u)*(path.action==='drop'?.3:1.8)+Math.abs(Math.sin(.55*t))*.19*Math.exp(-.2*t)
  return p
 }}
}
