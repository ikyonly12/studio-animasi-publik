import * as T from './three/three.module.js'
import {beat} from './gerak.js'
import {tokoh} from './karakter.js'
import {TOKOH} from './tokoh.js'
import {ATAP,atap} from './atap.js'
import {U,gambar} from './lampu.js'
import {kontak} from './kontak.js'
import {isiDaya} from './daya.js'
import {efek} from './efek.js'
import {sm} from './pahat.js'
import {kepalaVinil} from './kepala.js'
const post=(path,data)=>fetch('/save/'+path,{method:'POST',body:data})
const cache=new Map()
function actor(id,pose,face,v){
 const d=TOKOH[id],key=id+JSON.stringify(face)
 const g=tokoh({...d,ekspresi:face,...(cache.has(key)?{kepala:()=>[]}: {})},pose,v)
 const j=g.userData.j
 if(!cache.has(key))cache.set(key,g.children.filter(m=>['kepala','rambut'].includes(m.name)))
 else for(const m of cache.get(key)){
  const head=m.clone();head.position.copy(j.O);head.quaternion.copy(j.qk);g.add(head)
 }
 g.rotation.y=(id==='hero'?1:-1)*1.35
 g.updateMatrixWorld(true)
 return g
}
function cast(f,v,miss){
 const {p,q,faceA,faceB}=beat(f,miss)
 const a=actor('hero',p,faceA,v),b=actor('rival',q,faceB,v)
 return {a,b}
}
function clear(obj){
 obj.traverse(m=>{
  if(!m.geometry||['kepala','rambut'].includes(m.name))return
  m.geometry.dispose();m.material.dispose()
 })
}
export default async function clip(params){
 const W=+params.get('w')||432,H=W*16/9,v=+params.get('v')||2.35,miss=params.has('miss'),clean=params.has('clean')
 const R=new T.WebGLRenderer({preserveDrawingBuffer:true});R.outputColorSpace=T.LinearSRGBColorSpace
 const {a:A,b:B}=cast(21,v,false)
 B.position.x=4.1
 const anchor=kontak(A,B,'R'),base=B.position.x, surface=kepalaVinil()[0]
 clear(A);clear(B)
 const temp=new T.Vector3(),inv=new T.Matrix4()
 const list=params.get('list').split(',').map(Number)
 for(const f of list){
  const S=new T.Scene(),C=new T.PerspectiveCamera(45,W/H,.1,110)
  atap(S,f)
  const {a,b}=cast(f,v,miss),{shift,hit}=beat(f,miss)
  b.position.x=base+shift
  const spring=miss?0:sm(22,24,f)*(1-sm(24,28,f))
  b.scale.set(1+.03*spring,1-.058*spring,1+.03*spring)
  S.add(a,b);S.updateMatrixWorld(true)
  const fist=a.getObjectByName('tanganR')
  inv.copy(b.getObjectByName('kepala').matrixWorld).invert().multiply(fist.matrixWorld)
  const attr=fist.geometry.attributes.position
  let gap=Infinity
  for(let i=0;i<attr.count;i++){
   temp.fromBufferAttribute(attr,i).applyMatrix4(inv)
   gap=Math.min(gap,surface.d(temp.x,temp.y,temp.z)*TOKOH.rival.K.kp)
  }
  if(hit?Math.abs(gap)>.002:gap<-.002)throw Error('gap '+f+' '+gap)
  U.gaya.value=2;U.sunD.value.set(-.35,.57,.74).normalize();U.rimD.value.set(.63,.26,-.65).normalize()
  U.sun.value.set('#ffdfbd').multiplyScalar(1.36);U.rim.value.set('#7cdcff').multiplyScalar(1.74);U.amb.value.set('#899af3')
  U.kab.value.set(.43,.23,.36,.79)
  U.lamp.value.forEach(l=>l.w=0)
  if(!clean&&f>=6&&f<21){
    isiDaya(a,'R',f<13?1:2)
    a.children.at(-1).rotateZ(f*.27)
  }
  if(!clean&&!miss&&f>=21&&f<26){
   U.lamp.value[0].set(anchor.x,anchor.y,anchor.z+.62,.93*(26-f)/5)
   U.lampC.value[0].set('#a7fbff')
  }
  const shake=clean||miss?0:f<22?0:.085*Math.cos((f-22)*2.7)*Math.exp(-(f-22)*.44)
  const cx=base/2+shift*.58,dist=15.1-.7*sm(0,21,f)+2.2*sm(21,29,f)
  C.position.set(cx-.44+f*.019,1.33-.59*sm(0,21,f),dist)
  C.lookAt(cx+shake,2.37+shake*.56,0);C.rotateZ(.02-shake*.12)
  C.updateMatrixWorld(true);U.kab0.value=dist+.9
  const point=anchor.clone().project(C)
  const cv=gambar(R,S,C,W,H,{langit:ATAP.langit,ss:+params.get('ss')||1,garis:0,tinta:ATAP.tinta,pusat:[cx,2,0],luas:6,mekar:.32,vinyet:.28})
  if(!clean&&!miss)residu(cv,f,anchor,C,base+shift)
  if(hit&&!clean)efek(cv,[(point.x+1)*W/2,(1-point.y)*H/2],-.17,W,H,7)
  const name=String(f).padStart(3,'0')
  await post(name+'.jpg',await new Promise(done=>cv.toBlob(done,'image/jpeg',.96)))
  await post(name+'.json',JSON.stringify({f,base,gap,hit,shift,miss}))
  clear(S)
 }
 R.dispose()
}

function residu(cv,f,point,camera,x){
 const ctx=cv.getContext('2d'),dt=f-21
 if(dt<1||dt>16)return
 const u=cv.width/432
 const px=v=>{v.project(camera);return [(v.x+1)*cv.width/2,(1-v.y)*cv.height/2]}
 ctx.save()
 ctx.lineCap='round'
 for(let i=0;i<24;i++){
  let a=i*2.4,t=dt/24,s=4+i%7
  const pos=t=>px(point.clone().add(new T.Vector3(Math.cos(a)*s*t+t*3,Math.sin(a)*s*t-7*t*t,Math.cos(3*a)*t)))
  ctx.globalAlpha=Math.max(0,1-dt/(8+i%8))
  ctx.strokeStyle=i%2?'#ffdf73':'#bcfaff'
  ctx.lineWidth=(1+i%3)*u
  ctx.beginPath();ctx.moveTo(...pos(t-.033));ctx.lineTo(...pos(t));ctx.stroke()
 }
 for(let i=0;i<14;i++){
  const life=(dt-2-i%4)/10
  if(life<0||life>=1)continue
  const [a,b]=px(new T.Vector3(x-.56-life*(1+i%5*.22),.08+life*(i%3+.5)*.17,.32))
  ctx.globalAlpha=.28*(1-life)
  ctx.fillStyle='#c4bcc0'
  ctx.beginPath();ctx.ellipse(a,b,(6+life*12)*u,(2+life*8)*u,0,0,7);ctx.fill()
 }
 ctx.restore()
}
