import {V,sm,clamp,rng} from './pahat.js'
import {point,socket} from './duel.js'
import {part,rod,puppet} from './boneka.js'
import {U,gambar} from './lampu.js'
import * as T from './three/three.module.js'
import {atap,ATAP} from './atap.js'
import {battle} from './regu.js'
import {elements} from './taktik.js'
import {bolt} from './palu.js'
import {optik} from './optik.js'
import {actors} from './combat.js'
import {TOKOH} from './tokoh.js'
import {rangka} from './rangka.js'
export const views='weapon fist shoulder ground low high dutch orbit whip snap crash dolly time rotate follow projectile debris wipe match breathe rack'.split(' ')
export function framing(C,key,{a,b,tip,fist},u,shock=0){
 if(!views.includes(key))throw Error('view')
 const eye=w=>point(w,w.j.O).add(V(0,.57,0)),A=eye(a),B=eye(b),aim=A.clone().lerp(B,.5)
 const span=Math.max(4,A.distanceTo(B)),d=(span+3)/(.84*C.aspect),e=sm(0,1,u)
 let lens=46,az=.13,height=2.1,dist=d,roll=0,origin
 const dir=B.clone().sub(A).normalize()
 switch(key){
 case 'weapon':case 'fist':origin=(key==='weapon'?tip:fist).clone().add(V(-.24,.48,.3));aim.copy(B);lens=68;break
 case 'shoulder':origin=A.clone().addScaledVector(dir,-2.7).add(V(0,.68,1.42));aim.copy(B);break
 case 'ground':height=.11;aim.y=.92;az=-.35+e*.47;break
 case 'low':height=.16;dist*=.72;aim.y+=1.4;break
 case 'high':height=d;dist*=.37;break
 case 'dutch':roll=-.25+.11*e;break
 case 'orbit':az=(e-.5)*2.37;break
 case 'whip':aim.copy(A).lerp(B,sm(.39,.61,u));dist=7;break
 case 'snap':dist*=1-.5*sm(.37,.48,u);break
 case 'crash':aim.lerp(B,e);dist*=1-.69*e;break
 case 'dolly':dist*=1-.45*e;lens=360*Math.atan(d*Math.tan(46*Math.PI/360)/dist)/Math.PI;break
 case 'time':az=1.88*e;dist*=.8;break
 case 'rotate':roll=1.2*e;az=-.9*e;break
 case 'follow':aim.copy(B);dist=9;az=.5;break
 case 'projectile':aim.copy(tip);origin=tip.clone().add(V(-1.2,1,3));break
 case 'debris':height=.34+5*e;dist=3+9*e;az=1-e;break
 case 'wipe':az=-.87+1.71*e;dist=8;break
 case 'match':aim.copy(fist);dist=5;break
 case 'breathe':lens+=Math.sin(6.28*u)*1.4;break
 case 'rack':az=1;dist=10;break
 }
 aim.y+=shock*.25;roll+=shock*.075
 C.position.copy(origin||V(aim.x+dist*Math.sin(az),height,aim.z+dist*Math.cos(az)))
 C.fov=lens;C.updateProjectionMatrix();C.lookAt(aim);C.rotateZ(roll);C.updateMatrixWorld(true)
 return {aim,dist,focus:A.lerp(B,e).project(C)}
}
export function rack(cv,focus,u){
 const ctx=cv.getContext('2d'),w=cv.width,h=cv.height,o=document.createElement('canvas')
 o.width=w;o.height=h;const c=o.getContext('2d')
 c.filter='blur('+Math.max(2,w*.009)+'px)';c.drawImage(cv,0,0)
 const x=w*(1+focus.x)/2,y=h*(1-focus.y)/2
 const g=c.createRadialGradient(x,y,w*.14,x,y,w*.49)
 g.addColorStop(0,'#000');g.addColorStop(1,'#0000')
 c.globalCompositeOperation='destination-out';c.fillStyle=g;c.fillRect(0,0,w,h);ctx.drawImage(o,0,0)
}
const colors=['#58caff','#ff5b12','#76edff','#a15afe','#ff4265','#5622cc','#aaaaff','#f55efd','#72ffe4','#ec8f2a','#ffe956','#36eaff','#ffbd57','#fff594','#80ff3c','#ff4499']
export function ability(S,name,start,end,f,amount=1){
 const i=elements.indexOf(name),color=colors[i],r=rng(838+i)
 if(i<0)throw Error(name)
 const q=clamp(amount,.1,3),axis=end.clone().sub(start).normalize()
 U.lamp.value[0].set(...start.toArray(),q*1.8);U.lampC.value[0].set(color)
 const line=(a,b,w)=>rod(S,w,color,2,.007,6).place(a,b)
 for(let j=0;j<7;j++){
  const t=(f*.05+j/7)%1,p=start.clone().lerp(end,t),a=f*.21+j*.9
  const v=V(Math.cos(a),Math.sin(a),Math.sin(a*.4)).multiplyScalar(q*.42)
  if(i===0||i===4){if(j<3)bolt(S,start,end,f+j,color);if(i===4)line(p,p.clone().add(v),.043)}
  else if([1,2,9,14].includes(i)){
   const m=part(S,i===9?new T.BoxGeometry(.53,1,.53):i===14?new T.DodecahedronGeometry(.26):new T.ConeGeometry(.19,.9,5),color,i===9?0:1.2)
   m.position.copy(p).add(v)
   if(i===9){m.position.y=.23;m.scale.y=.83+2.1*t}
   else if(i===1){m.position.y+=t;m.scale.setScalar(1.3-t)}
   else m.rotation.z=-1.57
  }else if([5,11,15].includes(i)){
   line(start.clone().add(v),end.clone().addScaledVector(v,i===11?-1:.19),.035*q)
  }else{
   const m=part(S,new T.TorusGeometry((.27+t*.72)*q,.028,6,30),color,2)
   m.position.copy(i===7?(j%2?start:end):p)
   m.quaternion.setFromUnitVectors(V(0,0,1),axis)
   if(i===3)m.rotateX(1.4)
   if(i===6)line(p,p.clone().add(v),.05)
   if(i===8)m.rotateY(t)
   if(i===10)m.scale.x=.49
  }
 }
}
export function actFace(id,world,target,f,{hp=100,stress=0,pain=false,winner=false}={}){
 const gaze=clamp((target.z-world.z)/5,-1,1)
 const turn=clamp(Math.atan2(target.x-world.x,target.z-world.z)-world.yaw,-.54,.54)
 const blink=(f+Object.keys(actors).indexOf(id)*13)%79<2
 const fear=hp<27&&stress<.72
 const face={emosi:winner?'nyengir':pain?'sakit':fear?'takut':stress>.68?'marah':hp<45?'babak':'tenang',lirik:Math.round(gaze*5)*.008,pupil:fear?1.28:stress>.68?.78:1,merem:blink?1:0,bruise:hp<66,scar:hp<41}
 const p=structuredClone(world.j.P)
 p.kep[1]+=turn*38;p.kep[0]+=(winner?-12:0)+(100-hp)*.08
 p.dada[0]+=(1-hp*.01)*7+Math.sin(f*.22*actors[id].speed)*2
 if(winner){p.tR=[.42,.82,.12];p.put[1]+=actors[id].mass*8}
 world.j=rangka(TOKOH[id].K,p)
 return face
}
export default async function stage(q){
 const ids=Object.keys(actors),n=Number(q.get('n')||3),left=+q.get('left')||1
 const team=battle(ids.slice(0,left),ids.slice(left,left+n))
 const f=+q.get('t')||0,rows=team.at(f),W=432,H=768
 const S=new T.Scene(),R=new T.WebGLRenderer({preserveDrawingBuffer:true}),C=new T.PerspectiveCamera(46,W/H,.1,120)
 R.outputColorSpace=T.LinearSRGBColorSpace
 const a=rows[0].world,b=rows[left].world
 for(const [i,row] of rows.entries()){
  const o=puppet(row.id,2.22),target=i<left?b:a
  const hp=100-team.events.filter(e=>e.contacts.includes(row.id)&&e.hit<=f).reduce((a,e)=>a+e.damage,0)
  o.pose(row.world,actFace(row.id,row.world,target,f,{hp,stress:row.face.emosi==='marah'?.9:.3,pain:row.face.emosi==='sakit'}));S.add(o)
 }
 atap(S,f)
 U.gaya.value=2;U.amb.value.set('#a5a0ff');U.kab.value.set(.34,.19,.29,.72)
 const fist=socket(a,a.j,'R'),tip=fist.clone().lerp(point(b,b.j.O),.42)
 const mode=q.get('view')||'high',u=(f%48)/48
 const {dist,focus}=framing(C,mode,{a,b,tip,fist},u)
 if(mode==='high'){C.position.set(0,23,11);C.lookAt(0,1,0);C.updateMatrixWorld(true)}
 if(q.has('power'))ability(S,q.get('power'),fist,point(b,b.j.O),f,1)
 U.kab0.value=mode==="high"?26:dist
 const cv=gambar(R,S,C,W,H,{langit:ATAP.langit,ss:1,garis:0,tinta:ATAP.tinta,pusat:[0,2,0],luas:9,mekar:.3,vinyet:.3,shadow:1024})
 if(mode==='rack')rack(cv,focus,u)
 if(q.has('fx'))optik(cv,C,{fist},f,q.get('fx'))
 return cv
}
