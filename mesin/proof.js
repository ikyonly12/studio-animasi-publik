import * as T from './three/three.module.js'
import {lot} from './backlot.js'
import {battle} from './regu.js'
import {akting} from './akting.js'
import {rangka,POSE} from './rangka.js'
import {TOKOH} from './tokoh.js'
import {root} from './duel.js'
import {puppet} from './boneka.js'
import {U,gambar} from './lampu.js'
import {sky} from './avenue.js'
import {plan} from './rencana.js'
import {prop} from './latih.js'
export default async function render(q){
 const R=new T.WebGLRenderer(),S=new T.Scene(),C=new T.PerspectiveCamera(44,9/16,.1,150)
 R.outputColorSpace=T.LinearSRGBColorSpace
 const k=q.get('case'),t=+q.get('frame')
 const add=(id,w,e)=>{const o=puppet(id,2.25);o.pose(w,e);S.add(o)}
 lot(S,k==='G'?'water':k==='F'?'hall':'roof',t)
 if(k==='E'){
  for(const o of battle(['titan'],['hero','jarum','rival']).at(t))add(o.id,o.world,o.face)
  C.position.set(13,19,15);C.lookAt(0,2,0)
 }else if(k==='F'){
  const w=root('hero',0,0,.33),e={emosi:'nangis'}
  w.j=rangka(TOKOH.hero.K,akting('hero',{ekspresi:e},POSE.diri,true));add('hero',w,e)
  C.position.set(0,3,7);C.lookAt(0,2.7,0)
 }else{
  const p=plan(k==='G'?{hero:'jarum',rival:'rival',weapon:null}:{hero:'jarum',rival:'titan'})
  const s=p.at(t)
  for(const w of [s.a,s.b])add(w.id,w,{emosi:'marah'})
  if(s.tool){const o=prop(s.tool);o.set(s);S.add(o)}
  C.position.set(0,3,17);C.lookAt(0,2,0)
 }
 U.kab0.value=18;U.amb.value.set('#aecbff')
 return gambar(R,S,C,270,480,{langit:sky,ss:1,garis:0,tinta:'#251731',pusat:[0,2,0],luas:10,mekar:.26,vinyet:.2,shadow:768})
}
