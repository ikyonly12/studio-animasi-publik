import {V,sm,lerp,clamp} from './pahat.js'
import {Euler,Quaternion} from './three/three.module.js'
const qe=(x,y,z)=>new Quaternion().setFromEuler(new Euler(x*rad,y*rad,z*rad,'YXZ'))
const rad=Math.PI/180
export const hops=[[20,38,-1],[145,155,1]]
const window=(t,a,b,c,d)=>sm(a,b,t)*(1-sm(c,d,t))
function curve(u,keys){
 let i=0;while(i<keys.length-2&&u>keys[i+1][0])i++
 const [a,x]=keys[i],[b,y]=keys[i+1]
 return lerp(x,y,sm(a,b,u))
}
function height(P,K,weight,target){
 P.pel[1]=lerp(P.pel[1],target,weight)
}
export function stance(P,K,t,hero){
 const lock=(a,b)=>window(t,a-4,a,b,b+5)
 const safe=hero?1-lock(54,56)-lock(65,66)-lock(92,95)-lock(105,107)-lock(155,159):
  1-lock(29,43)-lock(54,56)-lock(65,66)-lock(92,95)-lock(105,107)-lock(136,141)-lock(155,159)
 const resp=hero?.5+.5*Math.sin(.24*t):.5+.5*Math.sin(.186*t+1.5)
 const rest=hero?1-sm(9,17,t)+window(t,68,74,78,84)+window(t,111,120,123,128)+sm(177,199,t):
  1-sm(17,29,t)+window(t,41,49,55,64)+window(t,69,77,86,93)+window(t,112,123,129,136)+window(t,182,202,206,215)
 const weight=clamp(safe)*clamp(rest)
 height(P,K,weight,.979+.012*resp)
 for(const c of ['L','R']){
  const a=P['k'+c]
  a[2]=lerp(a[2],c==='L'?.204:-.21,weight)
  a[4]=lerp(a[4]||0,c==='R'?1.6:0,weight)
  a[0]=lerp(a[0],.23,weight)
 }
 if(hero){
  // Compress before push-off. Settle only after reaching the ground.
  const h=curve(t,[[0,.97],[12,.9],[16,.706],[20,.961],[26,.94],[33,.91],[38,.953],[40,.69],[43,.958],[49,.94],[52,.87],[55,.76],[56,.79],[59,.89],[62,.74],[65,.76],[69,.83],[75,.96],[84,.76],[91,.8],[98,.64],[106,.74],[111,.66],[120,.96],[126,.78],[130,.951],[138,.93],[141,.91],[143,.672],[145,.946],[151,.92],[155,.76],[159,.76],[166,.925],[175,.735],[184,.88],[200,.98],[239,.98]])
  height(P,K,clamp(safe)*(1-weight),h)
  // Keep the rear heel near the ground in guard. Leave the upper contact pose intact.
  const heel=P.kR[4]||0
  P.kR[4]=lerp(heel,Math.min(heel,3),.89)
  for(const [a,b,dir] of hops){
   if(t<a-3||t>b+2)continue
   const u=clamp((t-a)/(b-a)),g=window(t,a-3,a,b,b+2)
   for(const c of ['L','R']){
    const v=P['k'+c],front=(c==='L')===(dir>0)
    v[1]*=1-g
    v[2]=lerp(v[2],dir*(front?.29:-.27),g)
    v[4]=lerp(v[4]||0,0,g)
   }
   if(t>a&&t<b){
    const reach=Math.sin(u*Math.PI)**2
    if(a===145){
     P.dada[0]+=12*reach;P.kep[0]-=10*reach
     P.tL[2]+=.2*reach;P.tR[2]-=.15*reach
    }
    if(a===130){
     P.put[1]-=13*reach;P.kep[1]+=15*reach;P.tL[0]+=.19*reach
    }
    P.flight={u,dir,style:a===130?'slip':a===145?'drive':a===43?'bound':'evade'}
   }
  }
 }else if(t>159&&t<175)P.flight={u:(t-159)/16,dir:-1,thrown:true}
}
// Choose leg length from the requested knee bend. Evaluate feet in hip space in air.
export function airborne(j,K,P,ik){
 if(!P.flight)return
 const {u,dir,thrown}=P.flight
 const g=window(u,0,.18,.78,1)
 for(const c of ['L','R']){
  const s=c==='L'?1:-1,lead=P.flight.kick?c===P.flight.kick:thrown?c==='R':(s===dir)
  const bend=P.flight.kick&&lead?curve(u,[[0,22],[.21,66],[.5,12],[.74,43],[1,25]]):curve(u,lead?[[0,20],[.23,33],[.5,41],[.74,17],[1,20]]:[[0,18],[.25,12],[.49,19],[.72,38],[1,26]])
  const ang=P.flight.kick&&lead?curve(u,[[0,12],[.2,43],[.5,93],[.75,50],[1,12]]):dir*curve(u,lead?[[0,14],[.38,39],[.62,33],[1,13]]:[[0,-17],[.35,-33],[.65,-23],[1,-14]])
  const shape=Math.sin(u*Math.PI)**2
  const [bendDelta,angleDelta,toe]=({
   vault:lead?[30,9,-5]:[14,-14,0],
   slip:lead?[14,-13,-6]:[-4,9,4],
   drive:lead?[11,17,-8]:[-7,-16,12],
   bound:lead?[-5,3,0]:[5,-6,4]
  })[P.flight.style]||[0,0,0]
  const kneeAngle=bend+bendDelta*shape
  const swing=ang+angleDelta*shape
  const distance=Math.sqrt(K.paha**2+K.betis**2+2*K.paha*K.betis*Math.cos(kneeAngle*rad))
  const offset=V(.14*s,-Math.cos(swing*rad),Math.sin(swing*rad)).setLength(distance)
  const hip=j['hp'+c],ankle=j['an'+c]
  const goal=ankle.clone().lerp(hip.clone().add(offset),g)
  const rot=qe((lead?-8*dir:13*dir)+toe*shape,9*s,3*s)
  j['qf'+c].slerp(rot,g)
  const floor=Math.max(...[-.32,.35,.74].map(z=>-V(0,-K.mata+K.sepatu*.072*Math.max(0,z-.35),z*K.sepatu).applyQuaternion(j['qf'+c]).y))
  if(!thrown)goal.y=Math.max(goal.y,floor-P.flight.air+.025*g)
  const a=ik(hip,goal,K.paha,K.betis,V(.21*s,.07,1))
  j['kn'+c]=a.m;j['an'+c]=a.e;j.errors['leg'+c]=a.error
 }
}
// Lower the pelvis only as far as needed to keep the authored support and a small bend.
export function support(P,K){
 if(P.flight)return
 const q=qe(...P.put),span=K.paha+K.betis
 let maxY=Infinity
 for(const c of ['L','R']){
  const s=c==='L'?1:-1,[x,y,z,yaw=12,pitch=0,roll=0]=P['k'+c]
  const offset=V(s*K.pinggul,-.04,0).applyQuaternion(q)
  const ankle=V(0,K.mata,0).applyQuaternion(qe(pitch,s*yaw,s*roll)).add(V(s*x*span,y*span,z*span))
  ankle.y+=K.sepatu*Math.max(...[-.32,.35,.74].map(d=>d*Math.sin(pitch*rad)-.072*Math.max(0,d-.35)*Math.cos(pitch*rad)))
  const r2=(ankle.x-P.pel[0]*span-offset.x)**2+(ankle.z-P.pel[2]*span-offset.z)**2
  maxY=Math.min(maxY,ankle.y-offset.y+Math.sqrt(Math.max(.001,(span*.994)**2-r2)))
 }
 P.pel[1]=Math.min(P.pel[1],(maxY-.02)/(span+K.mata))
}
// Aerial library attacks use their own striking leg and timing.
export function kickFlight(p,K,hand,t,start,impact,freeze,finish,amplitude){
 const launch=Math.max(1,start-2),land=finish-3
 const up=clamp((t-launch)/(impact-launch)),down=clamp((t-impact-freeze)/(land-impact-freeze))
 const h=amplitude*(1-(1-up)**2)*(1-down**2)
 const press=window(t,0,launch*.53,launch*.58,launch)
 const absorb=window(t,land-1,land+1,land+1,finish)
 const phase=(up+down)/2
 p.pel[1]=.947-.235*press-.226*absorb
 for(const c of ['L','R']){
  p['k'+c]=[.215,0,c===hand?.23:-.23,c===hand?3:12,0]
 }
 if(h>0)p.flight={u:phase,dir:1,air:h,kick:hand}
 else support(p,K)
 return h
}
