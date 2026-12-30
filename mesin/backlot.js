import * as T from './three/three.module.js'
import {V,rng,clamp,sm} from './pahat.js'
import {part,rod} from './boneka.js'
import {elements,modes,user,cast,draw} from './flux.js'
import {perform} from './stunt.js'
import {socket,point} from './duel.js'
import {puppet} from './boneka.js'
import {U,gambar} from './lampu.js'
import {sky} from './avenue.js'
const cube=(S,x,y,z,w,h,l,c,e=0)=>{const o=part(S,new T.BoxGeometry(w,h,l),c,e);o.position.set(x,y,z);return o}
export function lot(S,key,f,{alarm=0,weather=0}={}){
 const r=rng(99),water=key==='water',roof=key==='roof'
 if(!['water','roof','hall'].includes(key))throw Error('arena')
 if(water){
  for(let j=-8;j<10;j++){
   const y=Math.sin(f*.18+j)*.29
   cube(S,0,-.68+y,j*1.6,64,.58,1.62,j%2?'#2ca0ab':'#287994')
   cube(S,0,-.37+y,j*1.6,64,.034,.087,'#84def4')
  }
  for(let j=-5;j<6;j++)cube(S,0,-.16,j*.57,14,.31,.55,'#9e5638')
 }else{
  cube(S,0,-.25,0,45,.48,36,'#414567')
  for(let j=-9;j<10;j++)cube(S,j*2.4,.001,0,.034,.008,34,'#8487a3')
 }
 for(let j=-5;j<6;j++){
  const h=r()*17+6
  cube(S,j*5,h/2-(roof?9:0),-19-r()*8,4.99,h,6,'#34365e')
  if(!water)cube(S,j*2.83,roof?.59:4,-6,.23,roof?1.15:8,.23,'#bc805b')
  if(!water)cube(S,j*2.83,roof?1.15:7.83,-6,2.9,.13,.27,'#fcb357',.48)
 }
 if(key==='hall'){
  cube(S,0,8.22,0,36,.44,28,'#513658')
  for(let z=-5;z<7;z+=3)cube(S,0,7.9,z,18,.17,.16,'#ffcf83',1.82)
 }
 if(!water)for(let i=0;i<6;i++){
  const dir=i%2?1:-1,x=dir*(2+i+alarm*6),y=.08*Math.abs(Math.sin(f*.61+i))
  const c=i%3?'#c75538':'#304588'
  cube(S,x,1.12+y,-5,.73,1.19,.46,c)
  cube(S,x,2.11+y,-5,.92,.88,.84,'#8b5947')
  for(let j of [-1,1])rod(S,.12,'#182046').place(V(x+j*.18,.7,-5),V(x+j*.18+.45*Math.sin(.61*f+j)*alarm,y,-5))
 }
 for(let i=0;i<80&&weather>0;i++){
  const x=r()*22-11,y=(r()*24+120-f*.49%24)%12,z=r()*12-6
  rod(S,.016,'#a9ccff',.7).place(V(x,y,z),V(x+.1,y+weather*.68,z))
 }
}
export function demo(index){
 const el=Object.keys(elements)[Math.floor(index/10)],mode=Object.keys(modes)[index%10],a=user(el,-2),b=user('earth',2)
 if(mode==='ultimate')cast(a,b,'awakening',0)
 const e=cast(a,b,mode,22,{incoming:true})
 return {e,el,mode}
}
export default async function render(q){
 const W=+q.get('w'),H=W*16/9,R=new T.WebGLRenderer({preserveDrawingBuffer:true})
 R.outputColorSpace=T.LinearSRGBColorSpace
 const dolls=['jarum','rival'].map(id=>puppet(id,1.75))
 const send=(n,b)=>fetch('/save/'+n,{method:'POST',body:b})
 for(const index of q.get('list').split(',').map(Number)){
  const {e,el,mode}=demo(index),S=new T.Scene(),C=new T.PerspectiveCamera(45,W/H,.1,160)
  const key=['roof','water','hall'][Math.floor(index/10)%3],f=e.hit+Math.round((e.end-e.hit)*.36)
  lot(S,key,f,{alarm:.35,weather:el==='water'||el==='lightning'?.56:0})
  const a=perform('jarum',mode==='defense'?'high':'cross'),b=perform('rival','high')
  const u=a.at(a.hit),v=b.at(b.hit)
  u.x=-2.35;v.x=2.35;v.yaw=-1.37
  if(mode==='movement')u.x=-.63
  const p=socket(u,u.j,'R'),d=point(v,v.j.pin)
  U.sunD.value.set(-.4,.86,.59).normalize();U.sun.value.set('#ffdea3');U.rim.value.set('#f48062')
  U.amb.value.set('#a9bbfc');U.lamp.value[0].set(...p.toArray(),2.75);U.lampC.value[0].set(e.color)
  dolls.forEach((m,i)=>{m.pose(i?v:u,{emosi:i?'takut':'marah'});S.add(m)})
  draw(S,e,f,p,d)
  C.position.set(3,2.8,15.3);C.lookAt(0,2,0)
  const cv=gambar(R,S,C,W,H,{langit:sky,ss:1,garis:0,tinta:'#282442',pusat:[0,2,0],luas:9,mekar:.32,vinyet:.29,shadow:512})
  const n=String(index).padStart(3,'0')
  await send(n+'.jpg',await new Promise(done=>cv.toBlob(done,'image/jpeg',.94)))
  await send(n+'.json',JSON.stringify({index,el,mode,f,key,hz:e.hz}))
  S.remove(...dolls);S.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
 }
 R.dispose()
}
