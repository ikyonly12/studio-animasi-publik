import {V,clamp,sm} from './pahat.js'
export const hammerBeats=[
 {from:7,hit:30,move:'overhead',plane:'vertical',response:'backstep'},
 {from:69,hit:77,move:'sweepLow',plane:'lateral',response:'vault'},
 {from:82,hit:93,move:'scoop',plane:'rising',response:'brace'},
 {from:96,hit:105,move:'ram',plane:'linear',response:'yield'},
 {from:114,hit:137,move:'corkscrew',plane:'turn',response:'blink'}
]
export function selectStrike({weapon,history=[],distance=3,ceiling=6,side=3,guard='high',air=false}){
 const variants={
  hammer:['overhead','sweepLow','scoop','ram','corkscrew'],
  staff:['sweepLow','ram','scoop','overhead'],baton:['scoop','overhead','ram'],shield:['ram','scoop']
 }[weapon]
 if(!variants)throw Error('weapon')
 let valid=variants.filter(m=>!(ceiling<5&&['overhead','corkscrew'].includes(m))&&!(side<1.8&&['sweepLow','corkscrew'].includes(m))&&!(m==='sweepLow'&&air)&&!(m==='corkscrew'&&distance<3))
 if(!valid.length)return null
 const score=m=>(guard==='high'&&m==='sweepLow'||guard==='low'&&m==='overhead'||distance<2.4&&m==='ram'||distance>=4&&m==='corkscrew'||air&&m==='scoop'?3:0)-(history.at(-1)===m?12:history.slice(-4).includes(m)?8:0)
 return valid.sort((a,b)=>score(b)-score(a))[0]
}
export function arcDirection(f,angle){
 const dir=V(-Math.sin(angle),Math.cos(angle),0)
 if(f>69&&f<84){
  const az=1.14-2.44*sm(71,80,f)
  dir.lerp(V(-Math.cos(az),-.17-.125*sm(73,75,f)*(1-sm(76,78,f))+.29*sm(77,79,f),Math.sin(az)).normalize(),sm(69,74,f)*(1-sm(80,84,f))).normalize()
 }
 if(f>118&&f<135){
  const a=2*Math.PI*sm(118,135,f)
  dir.lerp(V(-Math.cos(a),.18,Math.sin(a)).normalize(),sm(118,122,f)*(1-sm(131,135,f))).normalize()
 }
 return dir
}
export function choreography(t,p,q,a,b){
 const pulse=(x,y,z)=>sm(x,y,t)*(1-sm(y,z,t))
 const sweep=sm(69,75,t)*(1-sm(79,85,t)),turn=sm(70,82,t)
 const jump=clamp((t-71)/12),arc=4*jump*(1-jump)
 if(sweep){
  q.put[1]+=(-38+86*turn)*sweep
  q.dada[1]+=(-16+31*turn)*sweep
  q.kep[1]+=(54-117*turn)*sweep
  q.tR[2]-=.48*sweep
  q.pel[1]-=.091*sweep;b.z=-.58*pulse(71,77,84)
 }
 if(t>69&&t<86){
  const crouch=pulse(69,71,73)+pulse(81,84,86)
  p.pel[1]-=.17*crouch
  p.dada[0]+=21*arc;p.kep[0]-=17*arc;p.tL[0]+=.36*arc;p.tR[2]-=.32*arc
  a.y=2.42*arc
  if(arc>0){p.flight={u:jump,dir:-1,style:'vault'};p.pel[1]=.875}
 }
 const upper=pulse(80,87,93)
 q.dada[2]+=12*upper;q.tR[0]+=.24*upper
 const ram=pulse(95,100,105)
 q.pel[2]-=.09*ram;q.kep[0]+=9*ram
 p.dada[0]-=13*pulse(107,110,116)
 const r=clamp((t-120)/17),lift=4*r*(1-r)
 if(t>=114&&t<137){
  b.y=lift*1.67
  b.yaw+=Math.PI*2*sm(118,135,t)
  q.pel[1]-=.2*pulse(114,118,121)
  q.tR[0]+=.49*lift;q.tR[2]-=.44*lift
  q.kep[1]+=22*Math.sin(r*6.283)
  if(lift>0)q.flight={u:r,dir:1,style:'vault',air:b.y}
 }
}
// Local attacking direction is +X. Root & wrist unwind at different rates.
export function strikePath(move,p,prep,drive,back,hand){
 const wind=prep*(1-drive),push=drive*(1-back),active=wind+push
 const sign=hand==='R'?1:-1
 const [az,tilt,twist,drop,extend]={
  overhead:[0,1.92*wind-.42*push,14,.06,.04],
  sweepLow:[-1.48*wind+.28*push,-.32*active,54,.18,.09],
  scoop:[-.42*wind,-.77*wind+.52*push,26,.23,.14],
  ram:[.28*wind,.08*wind,8,.09,.29],
  corkscrew:[2*Math.PI*drive,.39*wind-.35*push,33,.15,.1]
 }[move]
 p.put[1]+=twist*(wind-.65*push)
 p.kep[1]-=.75*twist*(wind-.65*push)
 p.pel[1]-=drop*wind
 p.tR[2]+=extend*(push-wind)
 p.dada[0]+=move==='ram'?15*push:move==='scoop'?18*wind:-8*wind
 const pitch=tilt+.95*(1-active)
 return V(Math.cos(az)*Math.cos(pitch),Math.sin(pitch),sign*Math.sin(az)*Math.cos(pitch))
}
