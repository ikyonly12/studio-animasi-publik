import {stock,spec,swing} from './arsenal.js'
import {strikePath,hammerBeats} from './kombo.js'
import {profile} from './bobot.js'
import {kickFlight} from './langkah.js'
import {overlap} from './luwes.js'
// Combat library. All values are in model units and output frames, never wall time.
import {blend,root,point,socket} from './duel.js'
import {V,sm,lerp,clamp} from './pahat.js'
import {ready,load,strike,defend,recoil,slump} from './gerak.js'
import {rangka} from './rangka.js'
import {TOKOH} from './tokoh.js'
import {cermin} from './karakter.js'
export const actors={
 hero:{mass:1,speed:1,style:'redirect',moves:['parry','cross','uppercut','dash'],counter:'uppercut',power:'spring',limit:2},
 rival:{mass:1.14,speed:1.08,style:'pressure',moves:['jab','hook','elbow','cross'],counter:'hook',power:'echo',limit:2},
 jarum:{mass:.69,speed:1.32,style:'flank',moves:['sidestep','dash','sweep','spin'],counter:'roundhouse',power:'thread',limit:3},
 benteng:{mass:1.65,speed:.85,style:'guard',moves:['block','grapple','throw','knee'],counter:'throw',power:'foam',limit:2},
 titan:{mass:2.4,speed:.73,style:'weight',moves:['frontkick','slam','hook','wall'],counter:'slam',power:'anchor',limit:1},
 bos:{mass:.91,speed:1.11,style:'bait',moves:['feint','perfect','sidestep','aerial'],counter:'dash',power:'redirect',limit:2}
}
export const timing={light:[3,2,1,4],medium:[5,4,2,6],heavy:[10,5,4,12],charged:[20,5,5,17],barrage:[1,2,0,2],counter:[2,3,2,6],critical:[6,4,4,12],breaker:[9,5,4,14],launcher:[7,4,3,11],ultimate:[30,6,7,21]}
export const weapons={
 ...Object.fromEntries(Object.keys(stock).map(id=>[id,spec(id)])),
 hammer:{reach:1.64,...profile('hammer'),material:'steel',grips:1,arc:109},
 baton:{reach:1.28,...profile('baton'),material:'vinyl',grips:1,arc:146},
 staff:{reach:2.05,...profile('staff'),material:'wood',grips:2,arc:115},
 shield:{reach:.38,...profile('shield'),material:'steel',grips:1,arc:55}
}
const entry=(type,part,pose,meta={})=>({type,part,pose:{...ready,...pose},...meta})
const punch={...strike,kep:[-19,-71,4]}
const leg={...ready,pel:[.13,.735,.05],dada:[-13,4,0],kep:[13,19,0],tL:[.5,-.46,.16],tR:[.3,-.48,.32]}
export const moves={
 jab:entry('light','wrR',{...punch,put:[4,15,1],tR:[-.04,.14,.96],tL:[.15,-.53,.46]}),
 cross:entry('medium','wrR',punch),
 hook:entry('heavy','wrR',{...punch,put:[4,46,0],tR:[-.31,.22,.67],sR:[1,.2,-.2],dR:[-.48,.18,.7]},{arc:.52}),
 uppercut:entry('launcher','wrR',{...punch,put:[-5,24,0],tR:[.03,.47,.74],dR:[-.06,.94,.2],sR:[.5,-1,0]},{lift:1.7}),
 elbow:entry('breaker','elR',{...punch,tR:[.12,-.18,.32],sR:[-.1,.2,1],dR:[.6,.31,-.43]}),
 knee:entry('medium','knR',{...leg,kR:[.18,.65,.28,0,38],lR:[.1,.4,1]}),
 frontkick:entry('heavy','anR',{...leg,kR:[.17,.65,.91,2,-25]}),
 roundhouse:entry('heavy','anR',{...leg,kR:[.36,.8,.85,58,12],put:[0,41,9],kep:[19,-51,0]},{arc:.38}),
 spin:entry('critical','anR',{...leg,kR:[.22,.79,.85,81,2]},{spin:360}),
 sweep:entry('light','anR',{...leg,pel:[.09,.51,0],kR:[.36,.14,.75,54,12]},{arc:.36}),
 aerial:entry('heavy','anR',{...leg,kL:[.24,.42,-.29,11,21],kR:[.15,.42,.82,16,-5]},{jump:1.37}),
 slam:entry('charged','wrR',{...punch,pel:[0,.56,.11],put:[24,18,1],tR:[.21,-.64,.68],dR:[0,-.87,.28]},{drop:true}),
 grapple:entry('medium','wrR',{...punch,tR:[.15,-.2,.74],tL:[.15,-.21,.72],jR:'buka',jL:'buka'},{grip:true}),
 throw:entry('breaker','wrR',{...punch,put:[17,63,8],tR:[-.43,-.23,.51],tL:[.31,-.3,.57]},{lift:1.31,grip:true}),
 dash:entry('counter','wrR',{...punch,dada:[16,24,2]},{advance:1.6}),
 wall:entry('critical','anR',{...leg,kR:[.29,.57,.88,25,-18],kL:[.21,.32,-.61,10,22]},{jump:1.09,advance:1.24}),
 block:entry('light','wrR',{...defend,tR:[-.12,-.19,.78],tL:[-.09,-.23,.75]},{guard:.77}),
 parry:entry('counter','wrR',{...strike,tR:[.12,.03,.76],dR:[.12,.88,.3]},{guard:.95,arc:.34}),
 perfect:entry('counter','wrR',{...defend,tR:[-.15,-.06,.71],jR:'buka'},{guard:1}),
 dodge:entry('light','pel',{...ready,put:[-16,-20,8],dada:[-19,-12,8]},{avoid:true}),
 sidestep:entry('counter','pel',{...ready,put:[5,23,18],tL:[.4,-.54,.3]},{avoid:true,side:1.3}),
 duck:entry('light','pel',{...load,pel:[.03,.47,.01],dada:[31,-9,7]},{avoid:true}),
 break:entry('heavy','pel',recoil,{reaction:true}),
 recover:entry('medium','pel',slump,{reaction:true}),
 feint:entry('light','wrR',{...load,tR:[.21,-.14,.68]},{avoid:true}),
 swing:entry('heavy','wrR',{...punch,tR:[.16,-.28,.76],dR:[.13,-.37,.71]},{weapon:true}),
 thrust:entry('medium','wrR',{...punch,tR:[.1,.02,.86]},{weapon:true})
}
export function compile({id='hero',name='jab',type=moves[name]?.type,force=3,weapon=null,outcome='hit',hand='R',fatigue=0,dimensions=null,variant=null}){
 const a=actors[id],m=moves[name],tool=stock[weapon]?spec(weapon,dimensions?.scale??1):dimensions&&weapons[weapon]?{...weapons[weapon],...profile(weapon,dimensions)}:weapons[weapon]
 if(!a||!m||!timing[type]||force<1||force>10||!Number.isInteger(force)||!['L','R'].includes(hand))throw Error('Invalid action')
 if((weapon&&!tool)||(m.weapon&&!tool))throw Error('Invalid weapon')
 if(variant&&!stock[weapon]&&(weapon!=='hammer'||name!=='swing'||!hammerBeats.some(b=>b.move===variant)))throw Error('Invalid hammer variant')
 const [wind,drive,hold,reset]=timing[type],k=(tool?.weight||1)*(1+fatigue*.38)/a.speed
 const start=Math.max(1,Math.round(wind*k)),impact=start+Math.max(1,Math.round(drive*Math.sqrt(k)))
 const miss=outcome==='miss'||m.avoid||m.reaction||m.guard
 const freeze=miss?0:hold+(tool?Math.round(2*tool.drag):0),finish=impact+freeze+Math.max(2,Math.round(reset*k))
 const K=TOKOH[id].K
 return {variant,tool,id,name,type,hand,weapon,force,outcome,start,impact,freeze,finish,part:hand==='L'?m.part.replace(/R$/,'L'):m.part,
  sample(frame){
   const t=clamp(frame,0,finish)
   const prep=sm(0,start,t),back=sm(impact+freeze,finish,t),drive=sm(start,impact,t),amount=drive*(1-back)
   const span=finish-impact-freeze
   const phase=(from,to,x,d)=>overlap(blend(from,to,sm(0,d,x)),from,to,clamp(x/d),d)
   const reach=t<start?phase(ready,load,t,start):t<impact?phase(load,m.pose,t-start,impact-start):phase(m.pose,ready,t-impact-freeze,span)
   // Settle the free hand and upper spine after the impact hold.
   const inertia=clamp((t-impact-freeze)/span)
   const settle=Math.sin(inertia*Math.PI*2)*Math.exp(-inertia*2.1)*Math.min(1.2,a.mass)
   reach.kep[2]+=6*settle
   reach.dada[0]+=5*settle
   if(!m.grip&&!tool)reach.tL[1]+=.06*settle
   if(['staff','shield'].includes(weapon))reach.tR=reach.tR.map((n,i)=>lerp(n,(weapon==='staff'?[-.4,.1,.53]:[.1,.25,.74])[i],amount))
   // Hips lead the shoulders, hands overshoot on a miss.
   const lead=sm(start-1.5,impact-1,t)*(1-sm(impact+freeze,finish-1,t))
   reach.put=blend(load,m.pose,lead).put.map((n,i)=>lerp(reach.put[i],n,.54*prep*(1-back)))
   const arc=(m.arc||0)*Math.sin(Math.PI*drive)
   if(m.part==='anR')reach.kR[0]+=arc
   else reach.tR[0]+=arc
   if(miss&&!m.avoid)reach.dada[0]+=13*sm(impact-1,impact+2,t)*(1-back)
   const tw=weapon?tool.arc*(amount-.54-tool.drag*.16*Math.sin(Math.PI*amount)):0
   const grip=tool?.grips===2
   if(grip){reach.tL=[.04,-.31,.64];reach.jL='kepal'}
   const toolDir=stock[weapon]?swing(weapon,reach,hand,prep,drive,back,variant):variant?strikePath(variant,reach,prep,drive,back,hand):null
   const spin=variant==='corkscrew'
   const pose=hand==='L'?cermin(reach):reach
   const altitude=spin?kickFlight(pose,K,hand,t,Math.max(2,Math.ceil(start*.64)),Math.max(2,Math.round(start*.86)),0,impact+3,1.35):m.jump?kickFlight(pose,K,hand,t,start,impact,freeze,finish,m.jump):0
   const j=rangka(K,pose)
   const w=root(id,(m.advance||0)*sm(0,impact,t),altitude,1.35+(m.spin||0)*drive*Math.PI/180)
   if(spin)w.yaw+=(hand==='R'?1:-1)*2*Math.PI*drive
   w.depth=(m.side||0)*sm(0,impact,t)
   const body=measure(j,a.mass),contact=!miss&&t>=impact&&t<impact+Math.max(1,freeze)
   const toolOrigin=weapon?socket(w,j,hand):null
   return {toolDir,pose,j,w,body,contact,phase:t<start?'prepare':t<impact?'drive':t<impact+freeze?'stop':'reset',toolOrigin,toolAngle:tw,amount,side:w.depth}
  }}
}
export function measure(j,mass){
 const center=V()
 for(const [p,weight] of [[j.pel,.23],[j.pin,.16],[j.leh,.15],[j.O,.24],[j.wrL,.045],[j.wrR,.045],[j.anL,.065],[j.anR,.065]])center.addScaledVector(p,weight)
 const span=j.anL.clone().sub(j.anR);span.y=0
 const pressure=clamp(center.clone().sub(j.anR).dot(span)/Math.max(.001,span.lengthSq()))
 return {center,pressure:[pressure,1-pressure],mass}
}
export function resolve({id,target,force,speed=1,guard=0,normal=V(1,0,0),restitution=.22,material=1,lift=0}){
 const m=actors[id].mass,n=actors[target].mass
 const impulse=(1+restitution)*speed*force*material*(1-clamp(guard))/(1/m+1/n)
 const direction=normal.clone().normalize(),v=direction.clone().multiplyScalar(impulse/n)
 const recoil=direction.clone().multiplyScalar(-impulse/m)
 return {impulse,v,recoil,sample(t){
  const seconds=t/24
  const h=impulse>0&&guard===0?Math.max(0,lift*seconds-4.905*seconds**2):0,r=1+.014*impulse*Math.exp(-seconds*8)*Math.cos(seconds*28)
  return {shift:v.clone().multiplyScalar((1-Math.exp(-3.1*seconds))/3.1).add(V(0,h,0)),scale:[r,1/(r*r),r]}
 }}
}
