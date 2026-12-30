import {kepalaVinil} from "./kepala.js"
import * as T from './three/three.module.js'
import {V} from './pahat.js'
import {U,gambar} from './lampu.js'
import {puppet} from './boneka.js'
import {city,effects,sky} from './avenue.js'
import {cast,scene,centre,impacts,camera,cuts} from './rush.js'
import {shutter} from './rana.js'
import {socket} from './duel.js'
const send=(n,b)=>fetch('/save/'+n,{method:'POST',body:b})
export default async function render(q){
 const W=Number(q.get('w')||540),H=W*16/9,clean=q.has('clean')
 const R=new T.WebGLRenderer({preserveDrawingBuffer:true});R.outputColorSpace=T.LinearSRGBColorSpace
 const ids=q.has('alt')?['jarum','rival']:cast
 const take=f=>scene(f,ids),dolls=ids.map(id=>puppet(id,Number(q.get('v')||1.78)))
 for(const f of q.get('list').split(',').map(Number)){
  const s=take(f),S=new T.Scene(),C=new T.PerspectiveCamera(45,W/H,.1,160)
  const {i,x,y,d}=camera(C,f,s)
  U.gaya.value=2;U.sunD.value.set(-.52,.8,.62).normalize();U.rimD.value.set(.5,.46,-.77).normalize()
  U.sun.value.set('#ffdead').multiplyScalar(1.46-.65*s.b.gravity)
  U.rim.value.set('#ffa377').multiplyScalar(2.66)
  U.amb.value.set('#9bb0ff');U.kab.value.set(.24,.22,.38,.72);U.kab0.value=d+1.8
  U.lamp.value.forEach(l=>l.w=0)
  city(S,f,x)
  for(const [j,w] of [s.a,s.b].entries()){
   const o=dolls[j]
   o.pose(w,w.expr,.094*w.shock,.074*Math.sin(.51*f+j)-.13*w.shock,.22*Math.sin(.51*f)+w.sprint*.65)
   S.add(o)
  }
  let surface=null
  if(s.e?.zone==="face"&&s.gap<.001){
   const h=dolls[1-s.e.side].getObjectByName("kepala"),a=dolls[s.e.side],d=kepalaVinil()[0],v=V()
   const limbs=(s.e.key==="airkick"?["sepatuL","solL"]:["tangan"+(s.e.side?s.b:s.a).h]).map(n=>a.getObjectByName(n))
   const original=a.position.x,dir=(s.e.side?s.b:s.a).dir,inv=h.matrixWorld.clone().invert()
   function sample(dx){
    a.position.x=original-dir*dx;a.updateMatrixWorld(true)
    let min=Infinity
    for(const limb of limbs){
     const m=inv.clone().multiply(limb.matrixWorld),p=limb.geometry.attributes.position
     for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k).applyMatrix4(m);min=Math.min(min,d.d(v.x,v.y,v.z)*h.scale.x)}
    }
    return min
   }
   let l=-.35,r=.55
   for(let k=0;k<12;k++){const x=(l+r)/2;if(sample(x)<-.012)l=x;else r=x}
   surface=sample(r)
  }
  effects(S,s,f,clean)
  const cv=gambar(R,S,C,W,H,{langit:sky,ss:Number(q.get('ss')||1),garis:0,tinta:'#171531',pusat:[x,y,0],luas:11,mekar:.33,vinyet:.39,shadow:1280})
  const blur=clean||[89,212].includes(f)?0:shutter(cv,C,f,s,.83,take,camera,cuts,impacts,(_,z)=>({grip:z.fist,tip:socket(z.b,z.b.j,z.b.h)}))
  const c=cv.getContext('2d')
  if(!clean&&[47,101,221].includes(f)){
   c.save()
   c.globalCompositeOperation=f===221?'difference':'screen'
   if(f===221){
    const p=centre(s.a).project(C),x=(1+p.x)*W*.5,y=(1-p.y)*H*.5
    const grad=c.createRadialGradient(x,y,.13*W,x,y,.42*W)
    grad.addColorStop(0,'#040407');grad.addColorStop(1,'#eeeef9');c.fillStyle=grad
   }else{c.globalAlpha=f===47?.38:1;c.fillStyle=f===47?'#783778':'#14526c'}
   c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.restore()
  }
  const name=String(f).padStart(3,'0')
  await send(name+'.jpg',await new Promise(resolve=>cv.toBlob(resolve,'image/jpeg',.96)))
  await send(name+'.json',JSON.stringify({f,i,blur,surface,gap:s.gap,point:s.spot.toArray(),width:W,heads:[s.a,s.b].map(w=>centre(w).project(C).toArray())}))
  S.remove(...dolls);S.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
 }
 R.dispose()
}
