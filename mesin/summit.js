import * as T from './three/three.module.js'
import {V,sm} from './pahat.js'
import {U,gambar} from './lampu.js'
import {temple,magic,sky} from './kuil.js'
import {puppet,part} from './boneka.js'
import {model} from './arsenal.js'
import {stage,camera,plan,hits,cuts} from './gerbang.js'
import {shutter} from './rana.js'
import {windAt} from './lanjut.js'
import {volume} from './volume.js'
const send=(n,b)=>fetch('/save/'+n,{method:'POST',body:b})
const impacts=[...hits,{f:128,hold:3}]
const dispose=s=>s.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
function steel(id){
 const g=model(id)
 // Curve the back of the katana along the physical centre line.
 if(id==='katana')for(const m of g.children)if(m.position.y>.3){
  const u=(m.position.y-.28)/1.77
  m.position.x-=.25*Math.max(0,u-.0556)**2
  m.position.x+=.045*Math.sin(Math.PI*u);m.rotation.z=-.078*Math.cos(Math.PI*u)
 }
 if(id==='spear'){
  for(let j=0;j<9;j++){
   const m=part(g,new T.CylinderGeometry(.087,.087,.052,10),j%2?'#7e1c26':'#f4b144')
   m.position.y=1.23+j*.084
  }
  const fin=part(g,new T.OctahedronGeometry(.18),'#fcd785',.21)
  fin.position.y=2.28;fin.scale.set(1.03,1.92,.43)
 }
 return g
}
export default async function render(q){
 const W=Number(q.get('w')||540),H=W*16/9,v=Number(q.get('v')||1.8),clean=q.has('clean')
 const R=new T.WebGLRenderer({preserveDrawingBuffer:true});R.outputColorSpace=T.LinearSRGBColorSpace
 const dolls=plan.ids.map(id=>puppet(id,v)),weapons=plan.tools.map(steel)
 for(const f of q.get('list').split(',').map(Number)){
  const s=stage(f),S=new T.Scene(),C=new T.PerspectiveCamera(45,W/H,.1,160)
  const {i,x,d}=camera(C,f,s)
  const burn=sm(137,166,f)*(1-sm(218,239,f))
  U.gaya.value=2;U.sunD.value.set(-.46,.72,.53).normalize();U.rimD.value.set(.64,.28,-.76).normalize()
  U.sun.value.set('#ffdda6').multiplyScalar(1.49-.67*burn)
  U.rim.value.set('#ffbc82').multiplyScalar(2.13)
  U.amb.value.set('#94acff');U.kab.value.set(.265,.218,.358,.65);U.kab0.value=d+1.4
  U.lamp.value.forEach(l=>l.w=0)
  temple(S,f)
  for(const [j,w] of [s.a,s.b].entries()){
   const o=dolls[j],p=weapons[j]
   const gust=windAt(f-128,stage(128).R.tip,w,1.72)+.16*Math.sin(f*.36+j)
   o.pose(w,w.expression,.065*w.shock,.047*Math.sin(f*.33+j)-w.shock*.114,gust)
   p.set(j?s.R:s.L)
   S.add(o,p)
  }
  magic(S,s,f,clean)
  const cv=gambar(R,S,C,W,H,{langit:sky,ss:Number(q.get('ss')||1),garis:0,tinta:'#171531',pusat:[x,2,0],luas:8.7,mekar:.285,vinyet:.34,shadow:1536})
  const blur=clean?0:shutter(cv,C,f,s,.68,stage,camera,cuts,impacts,(_,z)=>z.R)
  if(!clean&&f>=202&&f<=210)volume(cv,C,stage(202).focus,f-202)
  if(!clean&&[105,128,202,218].includes(f)){
   const c=cv.getContext('2d')
   c.globalCompositeOperation='screen';c.fillStyle=f===218?'#105468':'#692a13';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'
  }
  const name=String(f).padStart(3,'0')
  await send(name+'.jpg',await new Promise(resolve=>cv.toBlob(resolve,'image/jpeg',.96)))
  await send(name+'.json',JSON.stringify({f,i,blur,gap:s.cross.distance,grip:s.L.grip.toArray(),tip:s.R.tip.toArray(),width:W}))
  S.remove(...dolls,...weapons);dispose(S)
 }
 R.dispose()
}
