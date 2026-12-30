import {V,clamp,sm,lerp} from './pahat.js'
import {point,socket,root,track} from './duel.js'
import {actors,resolve} from './combat.js'
import {ready} from './gerak.js'
import {rangka,qe} from './rangka.js'
import {support} from './langkah.js'
import {hand,stride} from './duelist.js'
import {TOKOH} from './tokoh.js'
export const cast=['hero','titan']
export const impacts=[
 [14,0,'jab','guard',2,1],[23,0,'cross','body',4,2],[33,0,'hook','face',5,2],
 [47,1,'uppercut','face',9,4],[101,0,'airkick','face',10,4],[178,0,'stop','field',0,0],[222,0,'uppercut','face',10,4]
].map(([f,side,key,zone,force,hold])=>({f,side,key,zone,force,hold}))
export const breaks=[{f:90,x:-6,type:'street'},{f:111,x:-8,type:'glass'},{f:127,x:-16,type:'street'},{f:141,x:-22.98,type:'car'}]
const tau=2*Math.PI
export const win=(f,a,b,c,d)=>sm(a,b,f)*(1-sm(c,d,f))
export const arc=(f,a,b)=>{const t=clamp((f-a)/(b-a));return 4*t*(1-t)}
const footpath=[
 [[0,-14],[4,-13.6],[13,-3.53],[18,-3.53],[23,-2.99],[26,-2.99],[32,-2.93],[38,-2.93],[45,-2.57],[51,-2.57],[70,-8],[81,-7],[88,-6],[89,8.7],[94,8.3],[101,3.29],[105,3.29],[119,2.1],[145,2.1],[151,1.8],[178,-16.8],[203,-16.8],[211,-16.4],[212,-28],[215,-27.6],[222,-25.34],[239,-25.34]],
 [[0,0],[25,0],[30,.4],[35,.4],[41,.93],[47,1.48],[51,1.48],[73,1.13],[81,1.13],[92,0],[105,0],[113,-8],[127,-16],[141,-22],[153,-22],[171,-21.65],[196,-21.65],[207,-22.02],[226,-22.02],[239,-17.33]]
]
export const centre=w=>point(w,w.j.O.clone().add(V(0,.5*w.j.K.kp,0).applyQuaternion(w.j.qk)))
export const sole=(w,c)=>point(w,w.j['an'+c].clone().add(V(0,-w.j.K.mata,0).applyQuaternion(w.j['qf'+c])))
export function launch(frame,ids=cast){
 const e=impacts.find(v=>v.f===frame)
 if(!e||e.zone!=='face')return 0
 const get=pair=>resolve({id:pair[e.side],target:pair[1-e.side],force:e.force,normal:V(1,1)}).v.length()
 return clamp(get(ids)/get(cast),.6,1.35)
}
function fighter(i,f,id){
 const W=(...q)=>win(f,...q),P=(a,b,c)=>W(a,b,b,c),A=(a,b)=>arc(f,a,b),k=(...a)=>track(f,a)
 const dir=(f<89||f>=212?1:-1)*(i?-1:1),K=TOKOH[id].K
 let x=track(f,footpath[i]),y=0,rot=0,air=null
 const fly=(a,b,h,style='drive',thrown=false)=>{if(f>a&&f<b){y=h;air={u:(f-a)/(b-a),air:h,dir:1,style,thrown}}}
 if(!i){
  if(f>4&&f<13)x=lerp(-13.6,-3.53,1-((13-f)/9)**1.55)
  if(f>=51&&f<=88){
   const u=clamp((f-51)/27)
   x=-2.57-6.2*(2*u-u*u)+2.77*sm(78,88,f)
   const rise=launch(47)*10*(2*u-u*u)
   fly(51,89,rise*(1-.86*sm(77,90,f)),'vault',true)
   rot=-tau*sm(51,77,f)+.52*P(51,55,69)-.72*sm(78,90,f)
  }
  fly(88.99,119,2.58*A(89,119),'bound')
  fly(152,209,(1.15+.36*Math.sin((f-170)*.17))*W(152,173,203,209),'drive')
  if(f>151&&f<178)x=lerp(1.8,-16.8,sm(151,178,f))
  if(f>=178&&f<204)x=-16.8
 }else{
  if(f>105&&f<142){
   x=f<113?lerp(0,-8,(f-105)/8):f<127?lerp(-8,-16,(f-113)/14):lerp(-16,-22,clamp((f-127)/14))
   fly(105,142,f<=127?launch(101)*3*A(105,127):1.15*A(127,142),'vault',true)
   rot=tau*sm(105,126,f)+.5*P(106,110,122)+1.25*P(127,137,152)
  }
  if(f>=142)rot=1.03*(1-sm(142,154,f))
  if(f>226){const u=(f-226)/13;fly(226,250,launch(222)*12*(2*u-u*u),'vault',true);rot=-3.5*u;x=-22.02+6*u}
 }
 const shock=impacts.reduce((s,e)=>s+(e.side!==i&&e.force?e.force*.1*P(e.f,e.f+e.hold+1,e.f+e.hold+10):0),0)
 const sprint=i?0:W(0,4,10,14)+W(144,151,166,178)+W(211,214,217,222)
 const charge=i?P(35,43,47)+P(71,78,87)+P(201,211,222):P(16,20,23)+P(26,30,33)+P(139,148,156)+P(211,217,222)
 const crouch=i?W(126,134,147,161)+.55*P(17,25,31):P(112,120,138)+P(201,209,213)
 const hit=impacts.find(e=>e.side===i&&f>=e.f-(e.key==='airkick'?12:7)&&f<=e.f+e.hold+7)
 const punch=hit?W(hit.f-(hit.key==='airkick'?9:5),hit.f,hit.f+Math.max(1,hit.hold),hit.f+7):0
 const high=hit?.key==='uppercut'?punch:0,kick=hit?.key==='airkick'?punch:0
 const guard=i?W(5,13,16,21):0,gravity=i?W(53,67,78,88)+W(153,175,199,212):0
 const turn=dir*(i?-1:1)
 const yaw=i?-1.36+2.72*sm(86,96,f)-2.72*sm(211,220,f):dir*1.36
 const w=root(id,x,y,yaw,rot,1-.089*shock-.064*crouch+.055*sprint)
 w.z=i?0:.12;w.mass=actors[id].mass;w.dir=dir;w.air=air;w.punch=punch;w.shock=shock;w.gravity=gravity;w.sprint=sprint
 const p=structuredClone(ready)
 const recoil=shock*(i&&f<31?-.27:1)
 const spin=dir*(-15-25*charge+45*punch-29*shock+8*Math.sin(.22*f))
 p.pel=[0,.93-.22*charge-.32*crouch-.092*shock-.13*sprint,.07+.1*sprint-.13*charge]
 p.put=[3+10*sprint+5*crouch-9*recoil,spin,4*shock]
 p.dada=[5+24*sprint+21*crouch-22*recoil+13*charge+9*punch-21*high-31*kick,spin*.28,dir*(12*shock+4*Math.sin(.27*f))]
 p.kep=[-7-26*sprint-17*crouch+6*recoil-10*charge-15*high+13*kick,-spin*1.18-dir*(11+22*shock),dir*14*shock]
 if(f>=16&&f<=31){const room=W(16,21,25,31);p.dada[0]-=23*room;p.kep[0]+=9*room}
 const run=Math.sin(f*.94),front=dir>0?'R':'L',back=dir>0?'L':'R'
 const steps=stride(f,footpath[i],dir);if(!air&&((!i&&f>4&&f<13)||(!i&&f>151&&f<178)))w.x=steps.root
 for(const c of ['R','L']){
  const s=c===front?1:-1,step=steps.feet[c==='R'?1:0]
  const z=air||!i&&(f>=88&&f<=89||f>=211&&f<=212)?0:step.local
  p['k'+c]=[.22,air?0:step.lift/(K.paha+K.betis),s*.31+z/(K.paha+K.betis),s>0?5:24,0]
  p['t'+c]=[.24+.23*shock,-.46-.28*shock+.22*guard,.49+.16*guard-.57*shock+s*.48*sprint*run]
  p['s'+c]=[.57,-1,-.33];p['d'+c]=[-.1,.81,.67];p['j'+c]='kepal'
 }
 p['t'+front]=[.32+.18*shock,-.43-.24*charge+.35*guard+.91*gravity+.23*punch,.45-.81*charge+.23*guard+.29*gravity+.41*punch-.51*shock+.32*sprint*run]
 p['d'+front]=[0,.7-.9*punch+.23*gravity,.65+.35*punch]
 if(kick){p.kL=[.22,.26+.64*kick,.28+.61*kick,4,-24];p.kR=[.25,.16,-.59,7,19]}
 if(air&&!kick)p.flight=air
 if(!air&&(!i&&f>10&&f<20||i&&f>87&&f<97||i&&f>211&&f<220||!i&&f>212&&f<222)){
   const u=i?(f<100?(f-86)/10:(f-210)/9):f<20?(f-10)/10:(f-212)/10
   const c=p.kL[1]>=p.kR[1]?'L':'R'
   p['k'+c][1]+=i?.16*Math.sin(Math.PI*u)**2:.12*Math.sin(2*Math.PI*u)**2
   p['k'+c][4]+=16*Math.sin(2*Math.PI*u)**2
  }
 if(!i&&f>=219&&f<222){const u=sm(219,221,f);p.kL[2]=lerp(p.kL[2],-.31,u);p.kR[2]=lerp(p.kR[2],.31,u)}
 if(!air)support(p,K)
 if(i&&f>=140&&f<=161)p.pel[1]-=.15*W(140,146,150,161)
 w.j=rangka(K,p)
 w.h=front
 w.expr={emosi:shock>.15||crouch>.7?'sakit':i&&f>210||!i&&f>=178&&f<=199?'takut':i&&gravity>.45?'nyengir':sprint+punch+charge>.3?'marah':'tenang',merem:shock>.61?1:0,scar:i?f>=110:f>=53}
 if(rot){
  const h=2.1
  w.x+=h*Math.sin(rot);w.y+=h*(1-Math.cos(rot))
  const low=Math.min(...['R','L'].map(c=>sole(w,c).y),centre(w).y-K.kp*.5)
  w.y-=!air?low:Math.min(0,low)
 }
 return w
}
export function scene(f,ids=cast,raw=false){
 const stop=impacts.find(e=>f>=e.f&&f<e.f+e.hold);if(stop)f=stop.f
 const a=fighter(0,f,ids[0]),b=fighter(1,f,ids[1])
 const e=impacts.find(e=>f>=e.f-5&&f<e.f+e.hold+5&&e.force)
 let spot=V(),gap=null
 
 if(e){
  const [u,v]=e.side?[b,a]:[a,b],s=u.dir,c=u.h,j=u.j,K=j.K
  const g=win(f,e.f-5,e.f,e.f+e.hold-1+.001,e.f+e.hold+5)
  const head=centre(v),d=e.zone==='face'?head.add(V(-s*.433*v.j.K.kp,-.19,.32)):e.zone==='guard'?socket(v,v.j,v.h,.37).add(V(-s*.27,0,0)):point(v,v.j.pin).add(V(-s*.42,-.15,.27))
  const foot=e.key==='airkick'
  if(foot){
   const toe=point(u,j.anL.clone().add(V(0,-.14,.68*K.sepatu).applyQuaternion(j.qfL)))
   u.x+=(d.x-toe.x)*g;u.y+=(d.y-toe.y)*g;u.z+=(d.z-toe.z)*g
   spot=point(u,j.anL.clone().add(V(0,-.14,.68*K.sepatu).applyQuaternion(j.qfL)))
  }else{
   const sh=point(u,j['sh'+c]),reach=K.lengan+K.hasta+K.tangan*.574
   const dv=d.clone().sub(sh),dz=clamp(dv.z,-.43,.43)
   const dy=clamp(dv.y,-reach*.78,reach*.78)
   if(!raw){
    const anchor=scene(e.f,ids,true)[e.side?'b':'a']
    u.x=lerp(u.x,anchor.x,g)
    u.z=lerp(u.z,anchor.z,g)
   }else{
   u.x+=(dv.x-s*Math.sqrt((reach-.035)**2-dy*dy-dz*dz))*g
   u.z+=(dv.z-dz)*g;u.y+=(dv.y-dy)*g
   }
   const aim=socket(u,j,c,.574).lerp(d,g)
   const n=aim.clone().sub(point(u,j['sh'+c])).normalize()
   hand(u,c,aim.addScaledVector(n,-.254*K.tangan),V(.36,-1,-.6))
   spot=socket(u,j,c,.574)
  }
  gap=spot.distanceTo(d)
 }
 return {a,b,fist:socket(a,a.j,a.h),spot,gap,e}
}
export const cuts=[0,9,20,29,39,53,64,78,97,107,119,132,146,157,172,184,201,219,228,240]
export function camera(C,f,s){
 const i=cuts.findIndex(v=>v>f)-1,t=clamp((f-cuts[i])/(cuts[i+1]-cuts[i])),{a,b}=s
 const A=centre(a),B=centre(b),X=(A.x+B.x)/2,Y=(A.y+B.y)/2
 let [x,y,d,r,h,z,F=48]=[
 [A.x+.92,2.15,9+t*3,.81-t*.69,1.3,-.105],
 [X,2.51,12.2-1.6*t,-.57+t*.8,2,.032],
 [X,2.02,11.6-t,-.46+.19*t,2.13,.11],
 [X,3.3,11.36,.43-.5*t,2.7,-.07],
 [X,2.86,15.2-1.6*t,.78-.64*t,.56,.065],
 [A.x+.62,A.y-.74,11+t*4,-.35+.81*t,Math.max(.86,A.y-6),.12],
 [X,7.2,22-3*t,.39-.37*t,1.5,-.045,59],
 [1,4,34,.07,14,0,51],
 [X,3.49,13.2-t*1.8,.24-.5*t,2.38,.12],
 [B.x-.45,B.y-.72,14.2,-.37+.26*t,3.74,-.095],
 [B.x-1,B.y-.31,15.7,.88-.41*t,6.9,.067],
 [B.x-1.6,2.24,17.8,.24-.33*t,1.01,-.037],
 [A.x-1,2.56,10.13,-.95+.52*t,1.23,-.11],
 [A.x-1.3,A.y-.42,13.3,.37-.74*t,2.76,.1],
 [X,2.9,15.9,.19-.28*t,1.03,-.044],
 [X,3.58,19+5*t,-.86+1.65*t,2.15+5*t,.11],
 [-22,3,27,-.09,7,0,49],
 [X,2.97,15.2-1*t,.71-.91*t,.76,-.071],
 [B.x,B.y-1.32,14+9*t,.33-.58*t,1.34,.035,57]][i]
 for(const e of [...impacts,...breaks]){
  const q=f-e.f
  if(q<0||q>8)continue
  const n=(e.force??6)*.042*Math.exp(-q*.39)*Math.cos(q*2.3)
  x+=n*.67;y+=n*.52;z+=n*.091;d-=n*1.56
 }
 C.fov=F;C.updateProjectionMatrix();C.position.set(x+Math.sin(r)*d,h,Math.cos(r)*d);C.lookAt(x,y,0);C.rotateZ(z);C.updateMatrixWorld(true)
 return {i,x,y,d}
}
