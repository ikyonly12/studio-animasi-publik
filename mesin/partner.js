import {V,clamp,sm} from './pahat.js'
import {point,socket,blend} from './duel.js'
import {actors,weapons} from './combat.js'
import {body,stride,hand,near} from './duelist.js'
import {rangka} from './rangka.js'
import {perform,holds,travelAt} from './stunt.js'
import {centre,sole} from './rush.js'
import {support} from './langkah.js'
// Two actor rehearsal in local metres. Recompute each sample so shards need no mutable state.
function stance(id,i,x,f,duck=0,lean=0){
 const w=body({id,side:i,f,stance:stride(f,[[0,x]],i?-1:1),duck,lean})
 w.z=0;return w
}
export function pair(key,f,ids=['hero','rival']){
 const [joint,,distance,height]=holds[key],u=clamp((f-10)/13),k=sm(0,1,u),g=sm(0,7,f)
 const escape=key==='escape',flip=key==='reversal'||key==='shoulder',s=flip||key==='pull'?-1:1
 const a=stance(ids[0],0,-1.3-.52*(1-g)+(key==='tackle'?2.75*k:0),f,joint==='anR'?.83:.06,-11)
 const b=stance(ids[1],1,1.3,f,.04,-10)
 if(key==='catchKick'){
  const r=perform(ids[1],'frontkick'),p=r.at(r.hit*g);b.j=p.j
 }
 const anchor=point(a,a.j.shR).add(V(joint==='pel'?1.36:1.46,-.31,.27))
 const pt=joint==='wrR'?socket(b,b.j,'L'):point(b,b.j[joint])
 const dx=anchor.clone().sub(pt)
 b.x+=dx.x*g;b.z+=dx.z*g; if(['leh','pin','pel'].includes(joint))b.x+=.37*g
 if(joint==='anR')b.y+=Math.max(0,dx.y)*g
 const release=['escape','reversal','shoulder','bodySlam','tackle','wallSlam'].includes(key)
 if(release){
  b.x+=s*distance*k;b.y+=height*4*u*(1-u)
  if(flip||key==='bodySlam'){
   b.roll=-s*Math.PI*sm(0,.86,u)
   b.x+=Math.sin(b.roll)*1.84;b.y+=(1-Math.cos(b.roll))*1.84
   b.y-=Math.min(0,sole(b,'R').y,sole(b,'L').y,centre(b).y-.97)
  }
 }else if(key==='pull')b.x-=k*.29
 const target=joint==='wrR'?socket(b,b.j,'L'):point(b,b.j[joint]);if(['leh','pin','pel'].includes(joint))target.x-=.37*g
 const reach=socket(a,a.j,'R').lerp(target,g*(release?1-sm(10,15,f):1))
 const grip=hand(a,'R',reach)
 const error=grip.distanceTo(target)
 return {a,b,grip,target,error,attached:g===1&&error<.06&&(!release||f<=10),weaponOwner:key==='disarm'&&f>=12?0:1}
}
export function bridge(a,b,u){
 const p=blend(a.j.P,b.j.P,sm(0,1,u))
 delete p.flight
 const w={...a}
 for(const k of ['x','y','yaw','roll','scale'])w[k]=a[k]+(b[k]-a[k])*sm(0,1,u)
 support(p,a.j.K);w.j=rangka(a.j.K,p);return w
}
export function torque(a,b,velocity,hit,normal,{grip=false,friction=.64}={}){
 const m=actors[a.id].mass,n=actors[b.id].mass,N=normal.clone().normalize()
 const impulse=grip?0:Math.max(0,velocity.dot(N))*1.14/(1/m+1/n)
 const r=hit.clone().sub(point(b,b.j.pel)),omega=V().crossVectors(r,N).multiplyScalar(impulse/(n*1.71))
 return t=>{
  const sec=Math.max(0,t/24),w=1-Math.exp(-2.4*sec)
  const d=Math.min(sec,impulse/n/(9.81*friction))
  const weight={head:.17,chest:.33,pelvis:.31,legs:.19}
  return {rotation:omega.clone().multiplyScalar(w/2.4),offset:N.clone().multiplyScalar(d*(impulse/n-4.905*friction*d)),
   recoil:N.clone().multiplyScalar(-impulse/m),joint:Object.fromEntries(Object.entries(weight).map(([k,v])=>[k,impulse*v]))}
 }
}
export function propAim(a,b,tool,front='R',dual=false,pommel=false){
 const target=point(b,b.j.pin),back=front==='R'?'L':'R',arm=point(a,a.j['sh'+front])
 const axis=target.clone().sub(arm).normalize()
 const span=pommel?.32:weapons[tool].reach
 const grip=hand(a,front,target.clone().addScaledVector(axis,-span))
 const dir=target.clone().sub(grip).normalize()
 const rear=grip.clone().addScaledVector(dir,-.55)
 const second=dual?hand(a,back,rear):null
 const tip=grip.clone().addScaledVector(dir,span)
 return {grip,dir:dir.multiplyScalar(pommel?-1:1),second,tip,error:tip.distanceTo(target),rearGap:second?.distanceTo(rear)??0}
}
export function wall(key,t,plane){
 const r=travelAt(key,t)
 if(key==='wallRun')r.z=plane-.43
 else if(key==='wallJump')r.z=plane-.43-3.1*sm(0,1,r.u)
 else throw Error(key)
 return r
}
export function response(t,{guard=0,force=0,miss=false,dodge=false,contact=false}={}){
 if(dodge&&miss)return t<8?'step':'counter'
 if(!contact||miss)return 'miss'
 return guard>0?(force>guard?'break':'block'):'hit'
}
export function crater(position,axis,energy,frame){
 const a=axis.clone().setY(0).normalize(),side=V(-a.z,0,a.x)
 const radius=Math.sqrt(Math.max(energy,0))*sm(0,6,frame)
 return Array.from({length:24},(_,i)=>{
  const v=6.283*i/24,d=Math.sin(v),k=Math.cos(v),length=radius*(1+.45*k+.11*Math.sin(17*v))
  return [0,.36,.71,1].map(u=>position.clone().addScaledVector(a,k*length*u).addScaledVector(side,d*u*length).add(V(0,-radius*.19*(1-u*u),0)))
 })
}
export function breach(previous,current,wall,health,energy){
 const n=wall.normal.clone().normalize(),d=previous.clone().sub(wall.p).dot(n),h=current.clone().sub(wall.p).dot(n)
 if(d*h>0||Math.abs(d-h)<1e-6)return null
 const point=previous.clone().lerp(current,d/(d-h))
 if(point.distanceTo(wall.p)>wall.radius)return null
 const broken=energy>=health
 return {point,broken,location:broken?wall.next:wall.here,remaining:Math.max(0,energy-health)}
}
