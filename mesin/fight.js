import {flare} from './flare.js'
import {shutter} from './rana.js'
import {hops} from './langkah.js'
import {react,scuff} from './reaksi.js'
import {optik} from './optik.js'
import * as T from './three/three.module.js'
import {sample,events,weapon,point} from './duel.js'
import {puppet,part} from './boneka.js'
import {U,gambar} from './lampu.js'
import {atap,ATAP} from './atap.js'
import {hammer,bolt,breakFloor,arenaFX} from './palu.js'
import {lens} from './lensa.js'
import {isiDaya} from './daya.js'
import {V,sm,clamp} from './pahat.js'
import {accent} from './accent.js'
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
export default async function fight(q){
 const W=Number(q.get('w')||540),H=W*16/9,ss=Number(q.get('ss')||1),v=Number(q.get('v')||1.8)
 const R=new T.WebGLRenderer({preserveDrawingBuffer:true});R.outputColorSpace=T.LinearSRGBColorSpace
 const A=puppet('hero',v),B=puppet('rival',v),M=hammer()
 const clean=q.has('clean')
 for(const f of q.get('list').split(',').map(Number)){
  const S=new T.Scene(),C=new T.PerspectiveCamera(45,W/H,.1,120),s=sample(f),wep=weapon(f,s)
  const dt=f-155,energy=sm(116,148,f)*(1-sm(155,177,f))
  const lag=(n,k)=>f<n?0:k*Math.sin((f-n)*.62)*Math.exp(-.13*(f-n))
  const active=events.filter(e=>f>=e.f&&f<e.f+e.hold)[0]
  const bite=lag(55,.06)+lag(66,.1)+lag(159,.17)+lag(175,.1)
  A.pose(s.a,s.faceA,lag(93,.06)+lag(105,.08),lag(93,.11)+lag(105,.11)+.046*Math.sin(.37*f)*sm(6,20,f))
  B.pose(s.b,s.faceB,bite,-bite+.04*Math.sin(.31*f+1))
  M.set(wep)
  atap(S,f);arenaFX(S,f)
  S.add(A,B,M);A.visible=!s.a.hidden
  react(S,f);if(!clean)scuff(S,f,[...hops,[71,83,-1]])
  U.gaya.value=2;U.sunD.value.set(-.36,.64,.74).normalize();U.rimD.value.set(.73,.24,-.66).normalize()
  U.sun.value.set('#ffdeb5').multiplyScalar(1.32-.7*energy)
  U.rim.value.set('#82dfff').multiplyScalar(1.71+energy)
  U.amb.value.set('#999aff');U.kab.value.set(.34,.19,.29,.72)
  U.lamp.value.forEach(l=>l.w=0)
  let aura
  if(!clean){
   flare(S,s,f)
   if(s.charge&&!s.a.hidden){
    isiDaya(A,'R',s.charge);aura=A.children.at(-1);aura.rotateZ(f*.25);aura.scale.setScalar(1+.28*energy)
    if(f>120)for(let j=0;j<3;j++){const a=f*.34+j*2.094;bolt(S,s.guard,s.guard.clone().add(V(Math.sin(a),Math.cos(a),.07).multiplyScalar(1.45)),f+j,'#41edff')}
   }
   if(f<160){
    const k=f<24||f>=77&&f<107?1.47:.47
    U.lamp.value[0].set(...wep.tip.toArray(),k);U.lampC.value[0].set('#ff6826')
   }
   if(f>=155&&f<167){
    U.lamp.value[0].set(1.96,2.51,.55,4.2*(167-f)/12);U.lampC.value[0].set('#50faff')
    for(let i=0;i<7;i++){const a=i*.898;bolt(S,V(1.93,2.25,.5),V(1.93+3*Math.cos(a),2.25+3*Math.sin(a),.81),f+i,'#1cd7ff')}
   }
  }
  const {i,x,d}=lens(C,f,s)
  U.kab0.value=d+.2
  S.updateMatrixWorld(true)
  const sun=V(10,7,-30).project(C);const sky=ATAP.langit.replaceAll("vec2(.68,.72)","vec2("+(.5+.5*sun.x*W/H).toFixed(4)+","+(.5+.5*sun.y).toFixed(4)+")")
  const cv=gambar(R,S,C,W,H,{langit:sky,ss,garis:0,tinta:ATAP.tinta,pusat:[x,2,0],luas:7,mekar:.31,vinyet:.34,shadow:1536})
  const blur=clean?0:shutter(cv,C,f,s,Number(q.get("blur")??1))
  if(!clean)accent(cv,C,s,f,q.get('palette'))
  if(!clean&&f>=175&&f<194)optik(cv,C,s,f,'dust')
  if(q.has('optik'))optik(cv,C,s,f,q.get('optik'))
  const name=String(f).padStart(3,'0'),g=gap(A,B)
  await post(name+'.jpg',await new Promise(done=>cv.toBlob(done,'image/jpeg',.96)))
  await post(name+'.json',JSON.stringify({f,hidden:!!s.a.hidden,blur,shot:i,gap:g,hit:active?.n,charge:s.charge,tip:wep.tip.toArray(),error:Math.max(...Object.values(s.a.j.errors),...Object.values(s.b.j.errors))}))
  if(aura){A.remove(aura);dispose(aura)}
  S.remove(A,B,M);dispose(S)
 }
 R.dispose()
}
