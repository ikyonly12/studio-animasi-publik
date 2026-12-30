import * as T from './three/three.module.js'
import {plan} from './rencana.js'
import {puppet} from './boneka.js'
import {prop} from './latih.js'
import {lot} from './backlot.js'
import {sky} from './avenue.js'
import {U,gambar} from './lampu.js'
export default async function serial(q){
 const {spec,list,width:w}=await(await fetch('/'+q.get('job'))).json()
 const p=plan(spec),R=new T.WebGLRenderer(),C=new T.PerspectiveCamera(45,9/16,.1,160)
 R.outputColorSpace=T.LinearSRGBColorSpace
 const dolls=new Map([spec.hero,spec.rival].map(id=>[id,puppet(id,1.78)]))
 for(const f of list){
  const S=new T.Scene(),g=new T.Group(),s=p.at(f),t=f/p.frames
  S.add(g);if(s.a.id!==spec.hero)g.rotation.y=Math.PI
  lot(S,spec.arena,f)
  for(const x of [s.a,s.b]){
   const o=dolls.get(x.id);o.pose(x,{emosi:x===s.a?'marah':s.affected?'sakit':'tenang'});g.add(o)
  }
  if(s.tool){const tool=prop(s.tool);tool.set(s);g.add(tool)}
  U.kab0.value=15;U.amb.value.set('#adbaff')
  C.position.set(2.6*Math.cos(t*3.14),spec.high?5.0:1.6,13.2-1.7*Math.sin(t*3.14));C.lookAt(0,2.0,0)
  const cv=gambar(R,S,C,w,w*16/9,{langit:sky,ss:1,garis:0,tinta:'#242442',pusat:[0,2,0],luas:10,mekar:.22,vinyet:.29,shadow:w>=540?1536:640})
  await fetch('/save/'+String(f).padStart(5,'0')+'.jpg',{method:'POST',body:await new Promise(r=>cv.toBlob(r,'image/jpeg',.97))})
  g.remove(...dolls.values());S.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
 }
 R.dispose()
}
