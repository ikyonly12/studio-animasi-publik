import * as T from './three/three.module.js'
import {plan} from './rencana.js'
import {puppet} from './boneka.js'
import {prop} from './latih.js'
import {U,gambar} from './lampu.js'
import {atap,ATAP} from './atap.js'
import {field} from './lanjut.js'
export default async function previz(q){
 const input=JSON.parse(q.get('input')||'{}'),f=Number(q.get('t')||0)
 const R=new T.WebGLRenderer({preserveDrawingBuffer:true}),S=new T.Scene(),C=new T.PerspectiveCamera(46,9/16,.1,150)
 R.outputColorSpace=T.LinearSRGBColorSpace
 const s=plan(input).at(f)
 const rows=[{id:s.a.id,world:s.a,face:{emosi:'marah'}},{id:s.b.id,world:s.b,face:{emosi:s.affected?'sakit':'tenang'}}]
 if(input.crowd)rows.push(...field(f,{copies:Math.min(input.crowd,16)}))
 for(const row of rows){
  const o=puppet(row.id,row.world.z< -3?3.2:2.3);o.pose(row.world,row.face);S.add(o)
 }
 if(s.tool){const tool=prop(s.tool);tool.set(s);S.add(tool)}
 atap(S,f);U.gaya.value=2;U.kab0.value=input.crowd?32:16
 U.amb.value.set('#a5a0ff');U.kab.value.set(.34,.19,.29,.72)
 if(input.crowd){C.position.set(0,29,24);C.lookAt(0,0,-8)}
 else{C.position.set(0,2.8,17);C.lookAt(0,2,0)}
 return gambar(R,S,C,360,640,{langit:ATAP.langit,ss:1,garis:0,tinta:ATAP.tinta,pusat:[0,2,0],luas:10,mekar:.27,vinyet:.3,shadow:768})
}
