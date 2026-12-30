// Persistent joint-local geometry. Only the limb endpoints and garment frame move.
import * as T from './three/three.module.js'
import {tokoh} from './karakter.js'
import {TOKOH} from './tokoh.js'
import {bahan} from './lampu.js'
import {V} from './pahat.js'
import {ready} from './gerak.js'
const Y=V(0,1,0)
export function geo(g){
 g.setAttribute('p0',g.attributes.position)
 g.setAttribute('ao',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1),1))
 return g
}
export function part(parent,g,c,em=0,jenis=0){
 const m=new T.Mesh(geo(g),bahan({c,em,jenis,s:'#665692'}));parent.add(m);return m
}
export function rod(parent,r,c,em=0,r2=r,n=16){
 const m=part(parent,new T.CylinderGeometry(r2,r,1,n),c,em)
 m.place=(a,b)=>{m.position.lerpVectors(a,b,.5);m.scale.y=a.distanceTo(b);m.quaternion.setFromUnitVectors(Y,b.clone().sub(a).normalize());return m}
 return m
}
function frame(j,c){
 const z=j['df'+c],x=j['pn'+c].clone().addScaledVector(z,-j['pn'+c].dot(z)).normalize()
 if(x.lengthSq()<.5)x.crossVectors(Y,z).normalize()
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,z.clone().cross(x),z))
}
export function puppet(id,v){
 const d=TOKOH[id],k=d.K,B=k.b,baked=tokoh(d,ready,v),bind=baked.userData.j
 const root=new T.Group(),parts=[],faces=new Map()
 const pivot=(m,at,q)=>{const p=new T.Group();m.position.copy(at).negate().applyQuaternion(q.clone().invert());m.quaternion.copy(q).invert();p.add(m);root.add(p);return p}
 const hair=baked.getObjectByName('rambut'),head=baked.getObjectByName('kepala')
 const skull=new T.Group();root.add(skull);skull.add(hair,head)
 hair.position.set(0,0,0);head.position.set(0,0,0)
 head.quaternion.identity();hair.quaternion.identity()
 const coat=baked.getObjectByName('jaket')
 const jacket=pivot(coat,bind.pin,bind.ql),collar=pivot(baked.getObjectByName('kerah'),bind.leh,bind.qd)
 const pants=part(root,new T.SphereGeometry(.5,20,14),d.warna.celana)
 pants.scale.set(.9*B,.57,.74*B)
 for(const c of ['L','R']){
  const hand=pivot(baked.getObjectByName('tangan'+c),bind['wr'+c],frame(bind,c))
  const feet=['sepatu','sol','tali'].map(name=>pivot(baked.getObjectByName(name+c),bind['an'+c],bind['qf'+c]))
  const arm=d.sleeve||d.warna.jaket
  const up=rod(root,.224*B,arm,0,.209*B),fore=rod(root,.21*B,arm,0,.216*B)
  const thigh=rod(root,.26*B,d.warna.celana,0,.247*B),calf=rod(root,.247*B,d.warna.celana,0,.248*B)
  const cuff=rod(root,.238*B,d.perban?'#fff6e1':d.warna.kerah,0,.233*B)
  const band=rod(root,.222*B,d.perban?'#a3d2ff':'#ffbc3e')
  const joints=[['sh',.249,d.warna.jaket],['el',.211,arm],['kn',.248,d.warna.celana],['hp',.256,d.warna.celana]].map(([key,r,col])=>[key+c,part(root,new T.SphereGeometry(r*B,16,12),col)])
  parts.push(j=>{
   const el=j['el'+c],wr=j['wr'+c],sh=j['sh'+c],an=j['an'+c],kn=j['kn'+c]
   hand.position.copy(wr);hand.quaternion.copy(frame(j,c))
   for(const m of feet){m.position.copy(an);m.quaternion.copy(j['qf'+c])}
   up.place(sh,el);fore.place(el,wr);thigh.place(j['hp'+c],kn);calf.place(kn,an)
   cuff.place(wr.clone().lerp(el,.34),wr)
   band.place(sh.clone().lerp(el,.32),sh.clone().lerp(el,d.perban?.40:.48))
   for(const [key,m] of joints)m.position.copy(j[key])
  })
 }
 root.pose=(w,expr,compression=0,lag=0,wind=0)=>{
  const j=w.j;root.userData.j=j
  root.position.set(w.x,w.y,w.z??0);root.rotation.set(0,w.yaw,w.roll,'ZYX')
  root.scale.set(1/Math.sqrt(w.scale),w.scale,1/Math.sqrt(w.scale))
  const key=JSON.stringify(expr)
  if(!faces.has(key))faces.set(key,d.kepala({...d,ekspresi:expr})[0].b.map)
  head.material.uniforms.map.value=faces.get(key)
  skull.position.copy(j.O);skull.quaternion.copy(j.qk)
  skull.scale.set(1+compression*.48,1+compression*.48,1-compression)
  hair.rotation.x=lag+wind*.14;hair.rotation.z=wind*.044
  jacket.position.copy(j.pin);jacket.quaternion.copy(j.ql);if(wind)jacket.rotateZ(wind*.032)
  collar.position.copy(j.leh);collar.quaternion.copy(j.qd)
  pants.position.copy(j.pel);pants.quaternion.copy(j.qp)
  for(const update of parts)update(j)
  root.updateMatrixWorld(true)
 }
 return root
}
