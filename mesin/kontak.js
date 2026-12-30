// Signed distance from sampled fist vertices to the vinyl head in head space.
import {Vector3,Matrix4} from './three/three.module.js'
import {kepalaVinil} from './kepala.js'
export function kontak(a,b,side='L'){
 const target=b.getObjectByName('kepala'),fist=a.getObjectByName('tangan'+side)
 const surface=kepalaVinil()[0], P=fist.geometry.attributes.position
 const pt=new Vector3(),hit=new Vector3(),transform=new Matrix4()
 function distance(x){
   b.position.x=x;b.updateMatrixWorld(true)
   transform.copy(target.matrixWorld).invert().multiply(fist.matrixWorld)
   let min=Infinity
   for(let i=0;i<P.count;i++){
     pt.fromBufferAttribute(P,i).applyMatrix4(transform)
     const d=surface.d(pt.x,pt.y,pt.z)
     if(d<min){min=d;hit.copy(pt)}
   }
   return min*target.scale.x
 }
 let lo=Math.max(.2,b.position.x-1.65),hi=b.position.x+1.65
 if(distance(lo)>0||distance(hi)<0)throw Error('Kepalan di luar jangkauan pipi')
 for(let i=0;i<15;i++){
   const m=(lo+hi)/2
   if(distance(m)<0)lo=m
   else hi=m
 }
 const gap=distance(hi)
 if(gap>.002)throw Error('Kontak gagal '+gap)
 return hit.applyMatrix4(target.matrixWorld)
}
