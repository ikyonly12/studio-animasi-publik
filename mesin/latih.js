import {stock,model} from './arsenal.js'
import {dodges,evadeAt} from './hindar.js'
import * as T from './three/three.module.js'
import {puppet,part} from './boneka.js'
import {hammer} from './palu.js'
import {U,gambar} from './lampu.js'
import {atap,ATAP} from './atap.js'
import {compile,weapons,actors,moves} from './combat.js'
import {socket,point} from './duel.js'
import {ik} from './rangka.js'
import {V,sm,clamp} from './pahat.js'
export function prop(name){
 if(name==='hammer')return hammer()
 if(stock[name])return model(name)
 if(!weapons[name])throw Error(name)
 const g=new T.Group()
 function tube(a,b,r,color,em=0){
  const o=part(g,new T.CylinderGeometry(r,r,b-a,16),color,em)
  o.position.y=(a+b)/2
 }
 const dark='#302443',gold='#ffc34f',blue='#4d9eee'
 if(name==='shield'){
  for(const [y,r,c] of [[.18,.82,dark],[.245,.77,gold],[.31,.68,blue],[.38,.26,gold]])tube(y-.05,y+.05,r,c)
 }else{
  const staff=name==='staff',end=weapons[name].reach,start=staff?-1.34:-.46
  tube(start,end,.084,staff?'#c97534':dark)
  for(const x of [start+.1,end-.1]){
   tube(x-.11,x+.11,.129,gold)
   tube(x-.047,x+.047,.14,blue,1)
  }
  for(let i=-3;i<=3;i++)tube(i*.082,i*.082+.07,.105,dark)
 }
 g.set=({grip,dir})=>{g.position.copy(grip);g.quaternion.setFromUnitVectors(V(0,1,0),dir);g.updateMatrixWorld(true)}
 return g
}
// Synchronized blocking preview. The pivot is a named joint, not a mesh collision.
export function pair(id,target,name,weapon=null,response='block',hand='R',variant=null){
 const caught=response==='catch'
 if(caught)response='perfect'
 const mode=Object.hasOwn(dodges,response)?response:null
 if(mode)response=mode==='slip'?'duck':'dodge'
 if(id===target||!actors[target]||!moves[response])throw Error('Invalid pair')
 const a=compile({variant,id,name,weapon,hand,outcome:moves[response].avoid?'miss':'hit'})
 const b=compile({id:target,name:response,hand:'L'})
 function pose(t){
  const A=a.sample(t),lag=t-a.impact
  const B=b.sample(b.impact+Math.min(0,lag)*Math.min(1,b.impact/a.impact)+Math.max(0,lag-a.freeze))
  for(const [s,sign] of [[A,1],[B,-1]]){
   s.w.j=s.j;s.w.yaw*=sign;s.w.x*=sign;s.w.depth=s.side
  }
  const grip=socket(A.w,A.j,hand),other=socket(A.w,A.j,hand==='R'?'L':'R')
  const angle=weapon==='shield'?1.4:1.24+A.toolAngle*.01745
  const dir=A.toolDir??(weapon==='staff'?grip.clone().sub(other).normalize():V(Math.sin(angle),Math.cos(angle),0))
  const tip=weapon?grip.clone().addScaledVector(dir,weapons[weapon].reach):point(A.w,A.j[a.part]||A.j.pel)
  if(['shield','glove','twin'].includes(weapon)&&response==='block'){
   const j=B.j,K=j.K,sh=j.shL
   const v=j.wrL.clone()
   const delta=grip.y-socket(B.w,j,'L').y
   v.y+=clamp(delta,weapon==='glove'?-1.1:-.48,.48)*sm(a.start,a.impact,t)*(1-sm(a.impact+a.freeze,a.finish,t))
   if(weapon==='glove')v.sub(sh).clampLength(.01,(K.lengan+K.hasta)*.999).add(sh)
   const arm=ik(sh,v,K.lengan,K.hasta,V(0,-1,0))
   j.wrL=arm.e;j.elL=arm.m;j.errors.armL=arm.error
  }
  const targetJoint={uppercut:'leh',elbow:'O',knee:'pel',frontkick:'pin',sweep:'anL',roundhouse:'O',spin:'anL',aerial:'O',slam:'pin',wall:'pin'}[name]
  const guard=targetJoint?point(B.w,B.j[targetJoint]):socket(B.w,B.j,'L')
  return {A,B,grip,dir,tip,guard}
 }
 const peak=pose(a.impact)
 const start=weapon?peak.grip:peak.tip
 const dy=peak.guard.y-start.y
 // Contact surface: horizontal standoff .34 from target centre, so a taller/shorter
 // opponent does not make contact geometrically impossible. Radius grows with |dy|.
 const radius=weapon==='hammer'?.81:weapon?.49:Math.hypot(dy,.34)
 const len=(weapons[weapon]?.reach||0)+radius
 const dx=Math.max(weapon?2.28:0.2,start.x-peak.guard.x+Math.sqrt(Math.max(0,len*len-dy*dy)))
 const dz=start.z-peak.guard.z
 return {a,b,at(t){
  const p=pose(t),u=sm(a.impact+a.freeze,a.finish,t),push=moves[response].avoid||['perfect','parry','catch'].includes(response)?0:clamp((weapons[weapon]?.weight||1)/actors[target].mass)*(moves[response].guard?.11:.55)*u
  p.A.w.x-=dx/2;p.B.w.x+=dx/2+push
  p.grip.x-=dx/2;p.tip.x-=dx/2;p.guard.x+=dx/2+push
  p.B.side+=dz;p.guard.z+=dz
  if(weapon){
   const aim=p.guard.clone().sub(p.grip).normalize()
   const approach=sm(a.start,a.impact,t)*(1-sm(a.impact+a.freeze,a.finish,t))
   p.dir.lerp(aim,variant||stock[weapon]?(moves[response].avoid?0:approach**4):approach).normalize()
   p.tip.copy(p.grip).addScaledVector(p.dir,weapons[weapon].reach)
   if(weapon==='staff'){
    const c=hand==='R'?'L':'R',j=p.A.j,w=p.A.w,K=j.K
    const local=p.grip.clone().addScaledVector(p.dir,-.81).sub(V(w.x,w.y,0)).applyAxisAngle(V(0,1,0),-w.yaw)
    const shoulder=j['sh'+c],target=local.clone().sub(shoulder)
    const axis=target.clone().normalize()
    const arm=ik(shoulder,local.addScaledVector(axis,-K.tangan*.32),K.lengan,K.hasta,V(0,-1,0))
    j['df'+c]=axis;j['wr'+c]=arm.e;j['el'+c]=arm.m;j.errors['arm'+c]=arm.error
   }
  }
  if(mode){
   const z=evadeAt(mode,t-a.impact+Math.floor(dodges[mode][0]/2))
   p.B.w.x+=z.dx;p.B.w.y+=z.y;p.B.w.roll=-z.lean*Math.PI/180;p.B.w.yaw+=z.twist*Math.PI/180
   p.B.w.scale*=1-z.sink*.49;p.B.hidden=z.hidden;p.B.ghost=z.ghost
   p.guard.copy(socket(p.B.w,p.B.j,'L'));p.guard.z+=p.B.side
  }
  p.gap=p.tip.distanceTo(p.guard)-radius
  return p
 }}
}
export default async function latih(q){
 const id=q.get('id')||'hero',target=q.get('target')||'rival',weapon=q.get('weapon')||null
 const d=pair(id,target,q.get('name')||(weapon?'swing':'jab'),weapon,q.get('response')||'block',q.get('hand')||'R',q.get('variant'))
 const t=q.has('t')?+q.get('t'):d.a.impact,p=d.at(t)
 const S=new T.Scene(),R=new T.WebGLRenderer({preserveDrawingBuffer:true}),C=new T.PerspectiveCamera(43,1,.1,120)
 R.outputColorSpace=T.LinearSRGBColorSpace
 for(const [who,s] of [[id,p.A],[target,p.B]]){
  const o=puppet(who,2);o.pose(s.w,s===p.A?{emosi:'marah'}:{mulut:'geram'});o.position.z=s.side;o.visible=!s.hidden;S.add(o)
  if(s.ghost){U.lamp.value[1].set(o.position.x,1.8,1,4);U.lampC.value[1].set('#63faff')}
 }
 if(weapon){const o=prop(weapon);o.set({...p,bend:.49*(1-p.A.amount),charge:p.A.amount});S.add(o)
  if(weapon==='twin'){
   const second=prop(weapon)
   second.set({grip:socket(p.A.w,p.A.j,d.a.hand==='R'?'L':'R'),dir:V(p.dir.x,-p.dir.y,-p.dir.z)})
   S.add(second)
  }}
 atap(S,t);C.position.set(1,3,10.5);C.lookAt(0,2,0);U.gaya.value=2;U.kab0.value=11
 U.sunD.value.set(-.36,.64,.74).normalize();U.sun.value.set('#ffdeb5').multiplyScalar(1.32)
 U.amb.value.set('#999aff');U.kab.value.set(.34,.19,.29,.72)
 return gambar(R,S,C,480,480,{langit:ATAP.langit,ss:1,garis:0,tinta:ATAP.tinta,pusat:[0,2,0],luas:7,mekar:.31,vinyet:.34,shadow:768})
}
