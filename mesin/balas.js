import {volume,multi} from './volume.js'
import {point} from './duel.js'
import {windAt} from './lanjut.js'
import {scene,camera,cuts,hits} from './retur.js'
import {arena} from './pecah.js'
import {shutter} from './rana.js'
import * as T from './three/three.module.js'
import {puppet,part} from './boneka.js'
import {U,gambar} from './lampu.js'
import {atap,ATAP} from './atap.js'
import {hammer,bolt,breakFloor,arenaFX} from './palu.js'
import {isiDaya} from './daya.js'
import {V,sm,clamp} from './pahat.js'
import {kepalaVinil} from './kepala.js'
const post=(path,data)=>fetch('/save/'+path,{method:'POST',body:data})
function dispose(o){o.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})}
function gap(a,b){
 const m=a.getObjectByName('tanganR'),h=b.getObjectByName('kepala'),map=h.matrixWorld.clone().invert().multiply(m.matrixWorld),P=m.geometry.attributes.position
 let min=9,v=V(),shape=kepalaVinil()[0]
 for(let i=0;i<P.count;i++){
  v.fromBufferAttribute(P,i).applyMatrix4(map)
  min=Math.min(min,shape.d(v.x,v.y,v.z)*h.scale.x)
 }
 return min
}
function nearest(a,b){
 const cloud=o=>{const p=o.geometry.attributes.position;return Array.from({length:p.count},(_,i)=>V().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld))}
 const P=cloud(a),Q=cloud(b);let min=100
 for(let i=0;i<P.length;i+=4)for(let j=0;j<Q.length;j+=4)min=Math.min(min,P[i].distanceToSquared(Q[j]))
 return Math.sqrt(min)
}
export default async function fight(q){
 const W=Number(q.get('w')||540),H=W*16/9,ss=Number(q.get('ss')||1),v=Number(q.get('v')||1.8)
 const R=new T.WebGLRenderer({preserveDrawingBuffer:true});R.outputColorSpace=T.LinearSRGBColorSpace
 const A=puppet('hero',v),B=puppet('rival',v),M=hammer()
 const clean=q.has('clean')
 for(const f of q.get('list').split(',').map(Number)){
  const S=new T.Scene(),C=new T.PerspectiveCamera(45,W/H,.1,120),s=scene(f),wep=s
  const active=hits.find(e=>e.f===f)
  const energy=sm(162,201,f)*(1-sm(208,224,f))
  let lagA=0,lagB=0
  for(const e of hits){
   const dt=f-e.f
   if(dt>=0){
    const v=e.power*.018*Math.exp(-dt*.24)*Math.cos(.7*dt)
    if(['kick','lift','wall'].includes(e.n))lagA+=v
    else lagB+=v
   }
  }
  A.pose(s.a,s.faceA,lagA,.045*Math.sin(.39*f)-lagA,windAt(f-208,V(-2.4,0,.95),s.a,2.4))
  B.pose(s.b,s.faceB,active?0:lagB,.05*Math.sin(.33*f)-lagB,windAt(f-208,V(-2.4,0,.95),s.b,1.8))
  M.set(wep)
  atap(S,f);S.add(A,B,M);A.visible=!s.a.hidden
  U.gaya.value=2;U.sunD.value.set(-.36,.64,.74).normalize();U.rimD.value.set(.73,.24,-.66).normalize()
  U.sun.value.set('#ffdeb5').multiplyScalar(1.32-.7*energy)
  U.rim.value.set('#82dfff').multiplyScalar(1.71+energy)
  U.amb.value.set('#999aff');U.kab.value.set(.34,.19,.29,.72)
  U.lamp.value.forEach(l=>l.w=0)
  let aura
  arena(S,s,f,clean)
  if(!clean&&s.charge){isiDaya(A,'R',2);aura=A.children.at(-1);aura.rotateZ(f*.24)}
  const {i,x,d}=camera(C,f,s)
  U.kab0.value=d+.2
  S.updateMatrixWorld(true)
  const sun=V(10,7,-30).project(C);const sky=ATAP.langit.replaceAll("vec2(.68,.72)","vec2("+(.5+.5*sun.x*W/H).toFixed(4)+","+(.5+.5*sun.y).toFixed(4)+")")
  const cv=gambar(R,S,C,W,H,{langit:sky,ss,garis:0,tinta:ATAP.tinta,pusat:[x,2,0],luas:7,mekar:.31,vinyet:.34,shadow:1536})
  if(!clean&&f>=208&&f<=218)volume(cv,C,scene(208).tip,f-208)
  if(!clean&&f>=221)volume(cv,C,s.fist,0,"light")
  if(!clean&&f>=58&&f<=60)volume(cv,C,s.toe,0,"cone")
  if(!clean&&[28,29,37,38].includes(f))multi(cv,[point(s.a,s.a.j.shR),s.fist.clone()].map(p=>{p.project(C);return {x:(1+p.x)*W/2,y:(1-p.y)*H/2}}))
  const blur=clean||f>=49&&f<=54?0:shutter(cv,C,f,s,.89,scene,camera,cuts,hits.map(e=>({...e,hold:2})),(_,z)=>z)
  if(!clean&&[60,70,146,208].includes(f)){
   const ctx=cv.getContext('2d')
   ctx.globalCompositeOperation='screen';ctx.fillStyle=f===146?'#114d67':'#752f15';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'
  }
  const meshGap=f>=58&&f<=62?Math.min(...["sepatuL","solL"].map(n=>nearest(B.getObjectByName(n),A.getObjectByName("jaket")))):f>=49&&f<=54?nearest(A.getObjectByName("tanganR"),B.getObjectByName("tanganR")):undefined
  const name=String(f).padStart(3,'0'),g=gap(A,B)
  await post(name+'.jpg',await new Promise(done=>cv.toBlob(done,'image/jpeg',.96)))
  await post(name+'.json',JSON.stringify({f,meshGap,hidden:!!s.a.hidden,blur,shot:i,gap:g,hit:active?.n,charge:s.charge,tip:wep.tip.toArray(),error:Math.max(...Object.values(s.a.j.errors),...Object.values(s.b.j.errors))}))
  if(aura){A.remove(aura);dispose(aura)}
  S.remove(A,B,M);dispose(S)
 }
 R.dispose()
}
