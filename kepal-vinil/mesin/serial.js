import {fokus} from './fokus.js'
import * as T from './three/three.module.js'
import {plan} from './rencana.js'
import {puppet} from './boneka.js'
import {prop} from './latih.js'
import {stage} from './sutradara.js'
import {cut,timeline} from './regi.js'
import {point} from './duel.js'
import {inspect,measure} from './set.js'
import {part,rod} from './boneka.js'
import {V,sm,rng,clamp} from './pahat.js'
import {shutter} from './rana.js'
import {bolt,breakFloor} from './palu.js'
import {U,gambar} from './lampu.js'
export default async function serial(q){
 const {spec,list,width:w}=await(await fetch('/'+q.get('job'))).json()
 const custom=await import('/episodes/'+spec.episode+'/set.js')
 for(const fn of ['build','direct','react'])if(typeof custom[fn]!=='function')throw Error('Required export '+fn)
 const p=timeline(plan(spec),spec),R=new T.WebGLRenderer(),C=new T.PerspectiveCamera(45,9/16,.1,160)
 R.outputColorSpace=T.LinearSRGBColorSpace
 const dolls=new Map([spec.hero,spec.rival].map(id=>[id,puppet(id,1.78)]))
 const r=cut(spec,p)
 for(const q of r.shots){const s=p.at(q.hit),beat=spec.beats[q.i],location=spec.locations.find(o=>o.id===beat.location)
  custom.motion?.({T,V,sm,rng,clamp,s,f:q.hit,t:0,beat,location,spec,q})
  q.origin=s.tip.clone();q.origin.x*=q.dir;q.origin.z*=q.dir}
 const evidence=[]
 for(const f of list){
  C.fov=45;C.zoom=1;C.up.set(0,1,0);C.rotation.set(0,0,0);C.updateProjectionMatrix()
  const S=new T.Scene(),g=new T.Group(),q=r.shots.filter(x=>x.at<=f).at(-1),t=f-q.hit,stop=q.held||!q.ok?0:q.weight>=1?2:q.weight>.7?1:0,s=p.at(t>0&&t<=stop?q.hit:f)
  const final=spec.finish==='stagger'&&q.i===r.shots.length-1&&q.ok&&!q.held&&t>0
  if(final){
   const fall=Math.min(1,t/15),ease=fall*fall*(3-2*fall)
   s.b.roll-=ease*.51
   s.b.scale*=1-.14*ease
   s.b.x+=.32*ease
   s.a.roll+=.06*Math.sin(fall*Math.PI)
  }
  S.add(g);if(s.a.id!==spec.hero)g.rotation.y=Math.PI
  const beat=spec.beats[q.i],location=spec.locations.find(o=>o.id===beat.location)
  const world=new T.Group();S.add(world)
  const adjust={T,V,sm,rng,clamp,s,f,t,beat,location,spec,q}
  custom.motion?.(adjust)
  if(t===0)q.origin=s.tip.clone().multiply(V(q.dir,1,q.dir))
  stage(S,C,g,s,f,spec,r,q)
  const impacts=r.shots.filter(a=>a.ok&&!a.held&&a.hit<=f&&spec.beats[a.i].location===location.id)
  const ctx={T,V,sm,rng,clamp,part,rod,bolt,breakFloor,U,world,C,g,s,f,t,beat,location,spec,q,impacts}
  U.gaya.value=2;U.sunD.value.set(-.52,.8,.62).normalize();U.rimD.value.set(.5,.46,-.77).normalize()
  U.sun.value.set('#ffdead').multiplyScalar(1.46);U.rim.value.set('#ffa377').multiplyScalar(2.66)
  U.amb.value.set('#9bb0ff');U.kab.value.set(.24,.22,.38,.72);U.kab0.value=C.position.length()+1.8
  U.lamp.value.forEach(l=>l.w=0)
  const light=custom.build(ctx)
  if(!light?.sky)throw Error('Design a sky shader for '+location.id)
  custom.direct(ctx)
  const before=world.children.length
  const event=custom.react(ctx)
  const response=world.children.length!==before||event?.changed===true
  inspect(world,location)
  C.updateProjectionMatrix();C.updateMatrixWorld()
  if(!C.position.toArray().every(Number.isFinite)||C.position.z<=0||C.fov<12||C.fov>100)throw Error('Invalid lens or camera crossing at '+f)
  world.updateMatrixWorld(true)
  g.updateMatrixWorld(true)
  const delta=point(s.b,s.b.j.O).sub(point(s.a,s.a.j.O)).transformDirection(g.matrixWorld).multiplyScalar(q.dir)
  const axis=new T.Vector3().crossVectors(delta,C.position.clone().sub(g.position).normalize()).y*-1
  const gaze=fokus(s,custom.gaze?.(ctx))
  evidence.push({...measure({...ctx,point}),gaze,axis,response})
  for(const x of [s.a,s.b]){
   if(x===s.b&&s.hidden)continue
   const o=dolls.get(x.id);const hurt=x===s.b&&s.affected&&t>=0&&t<6
   o.pose(x,{lirik:0,emosi:hurt?'sakit':final&&x===s.b?'babak':q[x.id===spec.hero?'hero':'rival']||'tenang',merem:hurt&&t<2?1:0},hurt?.095*Math.exp(-.42*t):0,.035*Math.sin(f*.59),.22);g.add(o)
  }
  if(s.tool){const tool=prop(s.tool);tool.set(s);g.add(tool)}

  const cv=gambar(R,S,C,w,w*16/9,{langit:light.sky,ss:1,garis:0,tinta:'#242442',pusat:[0,2,0],luas:10,mekar:light.bloom??.33,vinyet:light.vignette??.39,shadow:w>=540?1536:640})
  if(f>q.at&&t!==0&&!(t>0&&t<=stop)&&!final){
   g.updateMatrixWorld(true)
   const cam=C.clone()
   cam.matrixAutoUpdate=false;cam.matrixWorldAutoUpdate=false
   cam.matrixWorldInverse.copy(C.matrixWorldInverse).multiply(g.matrixWorld)
   const prev=p.at(f-.36)
   custom.motion?.({...adjust,s:prev,f:f-.36,t:t-.36})
   shutter(cv,cam,f,s,.74,()=>prev,P=>{P.matrixWorldInverse.copy(cam.matrixWorldInverse)},[],[],(_,z)=>({grip:z.fist,tip:z.tip}))
  }
  await fetch('/save/'+String(f).padStart(5,'0')+'.jpg',{method:'POST',body:await new Promise(r=>cv.toBlob(r,'image/jpeg',.97))})
  g.remove(...dolls.values());S.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
 }
 await fetch('/save/trace-'+list[0]+'.json',{method:'POST',body:JSON.stringify(evidence)})
 R.dispose()
}