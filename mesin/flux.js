import * as T from './three/three.module.js'
import {part,rod} from './boneka.js'
import {V,clamp,sm,rng} from './pahat.js'
import {bolt} from './palu.js'
// One profile per element. Each profile has its own trajectory, receiver and environment effect.
export const elements={
 lightning:['#36efff',963,'earth','stun','scorch'],fire:['#ff592b',120,'water','burn','ignite'],
 ice:['#a2edff',1610,'fire','freeze','frost'],water:['#3798ff',245,'ice','wash','wave'],
 earth:['#ff9b43',83,'sound','wall','crater'],wind:['#aaffd8',625,'gravity','launch','vortex'],
 gravity:['#ab64ff',47,'space','pin','lift'],magnet:['#ff2845',315,'earth','disarm','pull'],
 shadow:['#7254dc',97,'light','swap','eclipse'],light:['#fffabc',1423,'shadow','blind','flash'],
 time:['#4cfbc3',511,'light','slow','pause'],space:['#ff82de',389,'time','redirect','portal'],
 sound:['#ffad37',181,'shadow','break','shatter'],elastic:['#edff52',294,'ice','rebound','bounce'],
 kinetic:['#2ddafe',163,'elastic','absorb','pulse'],transform:['#fa5387',82,'time','form','quake']
}
export const modes={passive:[0,0,36,1],basic:[1,3,8,1],enhanced:[2,6,13,3],ranged:[2,5,18,1],defense:[2,2,15,1],movement:[1,1,9,1],area:[3,11,23,8],counter:[2,2,12,2],awakening:[4,12,31,3],ultimate:[5,18,40,12]}
export function user(el,x=0){
 if(!Object.hasOwn(elements,el))throw Error('element')
 return {el,x,energy:12,ready:0,stored:0,hp:100,weapon:true,armor:8,events:[],status:[],terrain:[]}
}
export function state(a,f){
 const keys=a.status.filter(e=>e.hit<=f&&f<e.end),get=k=>keys.find(e=>e.op===k)?.strength||0
 return {speed:get('pin')||get('freeze')||get('stun')?0:get('slow')?.27:1,blind:get('blind'),guard:get('wall')+get('defense'),reflect:get('redirect')+get('rebound'),absorb:get('absorb'),scale:get('form')?1.24:1,boost:1+get('passive')*.14+get('awakening')*.32,burn:get('burn'),active:keys.map(e=>e.op)}
}
export function cast(a,b,mode,f,opt={}){
 if(!Object.hasOwn(modes,mode)||a===b||!Number.isFinite(f))throw Error('spell')
 const [cost,charge,duration,n]=modes[mode], [color,hz,weak,op,land]=elements[a.el],s=state(a,f)
 if(f<a.ready||!s.speed||cost>a.energy||mode==='ultimate'&&!s.active.includes('awakening')||mode==='counter'&&!opt.incoming)return null
 const hit=f+charge,end=hit+duration
 const mate=opt.partner
 if(mate&&(mate===a||mate===b||mate.energy<2||mate.ready>f))return null
 const interrupted=Boolean(opt.interrupt),blocked=Boolean(opt.counter&&b.el===weak)
 const strength=(1+cost*.44+a.stored*.22)*s.boost*(mate?1.51:1)
 a.energy-=interrupted?Math.min(1,cost):cost;a.ready=hit+Math.ceil(duration*.21)
 const e={el:a.el,mode,f,hit,end,op,land,color,hz,n,blocked,interrupted,strength,overload:a.energy===0,origin:a.x,target:b.x,duo:mate?.el}
 a.events.push(e)
 if(blocked||interrupted)return e
 if(mate){mate.energy-=2;mate.ready=hit+3}
 if(mode==='movement'){a.x+=Math.sign(b.x-a.x)*Math.min(6,Math.abs(b.x-a.x)*.75);e.target=a.x;return e}
 if(['passive','defense','awakening'].includes(mode)){a.status.push({...e,op:mode});return e}
 if(opt.contact===false){e.miss=true;return e}
 if(mode==='area'||mode==='ultimate')a.terrain.push(e)
 const guard=state(b,hit)
 if(guard.guard||guard.absorb){e.blocked=true;if(guard.absorb)b.stored+=strength;return e}
 const self=['form','absorb','rebound','wall','redirect'].includes(op)
 const target=self||guard.reflect?a:b
 if(guard.reflect)e.reflected=true
 target.status.push(e)
 if(!self){target.hp=Math.max(0,target.hp-4*strength);a.stored=0}
 if(op==='swap')[a.x,b.x]=[b.x,a.x]
 if(op==='wash'||op==='launch')target.x+=Math.sign(e.target-e.origin)*strength
 if(op==='disarm')target.weapon=false
 if(op==='break')target.armor=0
 if(e.overload){a.ready=end+12;a.hp=Math.max(1,a.hp-5)}
 return e
}
export function beam(a,b,f){
 if([a,b].some(e=>!e||e.interrupted||e.blocked||e.miss||f<e.hit||f>=e.end))return null
 const u=(f-Math.max(a.hit,b.hit))/(Math.min(a.end,b.end)-Math.max(a.hit,b.hit))
 const k=a.strength/(a.strength+b.strength)
 return {x:a.origin+(b.origin-a.origin)*clamp(.5+(k-.5)*1.9*u+.054*Math.sin(f*1.2)*(1-u)),winner:k===.5?null:k>.5?a.el:b.el,burst:u>.91}
}
export function path(e,t,start,end){
 if(!e||t<e.f||t>=e.end||e.interrupted)return []
 const u=clamp((t-e.hit)/(e.end-e.hit)),g=sm(e.f-1,e.hit,t)*(1-sm(.73,1,u)),base=t*.23
 const forward=start.clone().lerp(end,sm(0,e.mode==='ranged'?.9:.38,u))
 return Array.from({length:e.n},(_,j)=>{
  const a=base+6.283*j/e.n,r=.44+u*e.strength,orbit=V(Math.cos(a),Math.sin(a),Math.sin(a*2)*.52)
  let pos=forward.clone()
  if(e.mode==='passive'||e.mode==='awakening')pos=start.clone().addScaledVector(orbit,r)
  if(e.mode==='area')pos=end.clone().add(V(Math.cos(a)*r,0,Math.sin(a)*r))
  if(e.mode==='defense')pos=start.clone().lerp(end,.14)
  if(e.mode==='counter')pos=end.clone().lerp(start,1-Math.abs(2*u-1))
  if(e.mode==='enhanced'||e.mode==='ultimate')pos.addScaledVector(orbit,Math.sin(u*Math.PI)*r*.66)
  const phase=a+u*13
  const q=({
   lightning:V(0,Math.cos(phase*7)*.22,Math.sin(phase*9)*.15),fire:V(.18*Math.sin(a),u*u*2,0),ice:V(0,2*(1-u)**3,0),water:V(0,Math.sin(phase)*.6,Math.cos(phase)),
   earth:V(0,-1.6*(1-u)**5,0),wind:V(Math.cos(phase),u,Math.sin(phase)),gravity:V(0,Math.sin(a)*.8-2*u*u,0),magnet:V(0,0,Math.sin(phase)*1.4),
   shadow:V(0,-u*1.1,.1),light:V(0,.04*Math.cos(phase),0),time:V(Math.round(Math.sin(phase)*4)*.13,0,0),space:V(0,u<.5?.66:-.66,0),
   sound:V(0,.18*Math.sin(phase*4),0),elastic:V(0,Math.abs(Math.sin(phase))*1.3,0),kinetic:orbit.clone().multiplyScalar((1-u)*.45),transform:orbit.clone().multiplyScalar(u*.65)
  })[e.el]
  return {pos:pos.add(q),r,g,a,hz:e.hz*(1+.24*u)}
 })
}
export function draw(S,e,f,p,q){
 const t=clamp((f-e.hit)/(e.end-e.hit)),rnd=rng(f+e.n)
 const link=(a,b,c,r=.046)=>rod(S,r,c,2.3,r*.46,6).place(a,b)
 for(const {pos,r,g,a} of path(e,f,p,q)){
  const c=e.blocked?'#b2becf':e.color
  if(g<.001)continue
  function shape(geo,at=pos,color=c,em=1.72){
   const m=part(S,geo,color,em*g);m.position.copy(at);m.scale.setScalar(g);return m
  }
  function ring(radius,arc=6.283){
   const m=shape(new T.TorusGeometry(radius,.047,5,30,arc));m.rotation.z=a;return m
  }
  if(e.mode==='defense')ring(1.36).rotation.y=1.19
  if(e.mode==='movement')for(let j=-1;j<=1;j++)link(p.clone().add(V(0,j*.31,0)),pos,c)
  if(e.mode==='counter')link(q,pos,c)
  switch(e.el){
   case 'lightning':bolt(S,p,pos,f,c);bolt(S,pos,pos.clone().add(V(.42,.66,.31)),f+2,'#c8fcff');break
   case 'fire':
    for(let j=0;j<4;j++){
     const m=shape(new T.ConeGeometry(.21,.72+rnd()*.71,6),pos.clone().add(V(rnd()-.5,rnd()*.52,rnd()-.5)),j%2?c:'#ffbf3c')
     m.rotation.z=-.43+rnd()*.86
    }break
   case 'ice':
    for(let j=-1;j<=1;j++){
     const m=shape(new T.OctahedronGeometry(.26),pos.clone().add(V(j*.32,0,.11*j)));m.scale.y*=3.4;m.rotation.z=-.88-j*.43
    }break
   case 'water':
    for(let j=0;j<8;j++){
     const k=j*.31;shape(new T.IcosahedronGeometry(.13+j*.041),pos.clone().add(V(-.83*Math.sin(k),.83*Math.cos(k),.21*Math.sin(k))),j<2?'#c4fcff':c,.93)
    }break
   case 'earth':
    for(let j=0;j<5;j++){const m=shape(new T.DodecahedronGeometry(.36+rnd()*.29),pos.clone().add(V(rnd()-.5,-j*.62,0)),j%2?'#7d4235':'#c4804c',.25);m.rotation.x=a}
    link(pos,pos.clone().setY(.06),c,.081);break
   case 'wind':
    for(let j=0;j<4;j++){const m=ring(.41+j*.19,4.1);m.position.y+=j*.33-.54;m.rotation.set(1.13,j*.22,a+j)}break
   case 'gravity':
    shape(new T.SphereGeometry(.37,14,9),pos,'#0c0c2e',0)
    for(let j=0;j<3;j++)ring(.54+.17*j).rotation.x=a*.42+j
    break
   case 'magnet':
    for(const j of [-1,1]){
     const m=ring(.69,3.14);m.rotation.z=j*1.57;m.position.x+=.17*j
     link(pos.clone().add(V(j*.2,.69,0)),pos.clone().add(V(j*.2,-.69,0)),j===1?'#53bcff':c,.08)
    }break
   case 'shadow':for(let j=0;j<3;j++){const m=shape(new T.OctahedronGeometry(.54),pos.clone().add(V(-.21*j,0,.12*j)),j===0?c:'#211542',.21);m.scale.set(.36,2.45,.61);m.rotation.z=-.29*j}break
   case 'light':for(let j=0;j<6;j++)link(pos,pos.clone().add(V(1.2*Math.cos(j*1.047),1.2*Math.sin(j*1.047),.08)),c);link(p,pos,c,.117);break
   case 'time':
    ring(.91)
    for(let j=0;j<12;j++){const u=V(Math.cos(.524*j),Math.sin(.524*j),0);link(pos.clone().addScaledVector(u,.83),pos.clone().addScaledVector(u,.72),c)}
    for(const d of [a,a*.1])link(pos,pos.clone().add(V(.68*Math.cos(d),.68*Math.sin(d),0)),c);break
   case 'space':for(const j of [-1,1]){const m=ring(.81);m.position.x+=j*.48;m.scale.y*=1.67;m.rotation.set(0,.87,0)}break
   case 'sound':for(let j=0;j<4;j++){const m=ring(.23+j*.24);m.position.x-=j*.39;m.rotation.y=1.24}break
   case 'elastic':{let last=p;for(let j=1;j<=25;j++){const v=p.clone().lerp(pos,j/25).add(V(0,.21*Math.sin(j),.21*Math.cos(j)));link(last,v,c);last=v}break}
   case 'kinetic':for(let j=-1;j<2;j++){const m=shape(new T.ConeGeometry(.17,1.4,4),pos.clone().add(V(0,j*.34,0)));m.rotation.z=-1.57}break
   case 'transform':{const m=shape(new T.OctahedronGeometry(.9),pos,c,.87);m.rotation.y=a;m.scale.y*=1.5;ring(1.22,4.7);break}
  }
 }
}
