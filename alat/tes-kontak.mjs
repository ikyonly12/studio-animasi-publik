import {beat} from '../mesin/gerak.js'
import {rangka} from '../mesin/rangka.js'
import {TOKOH} from '../mesin/tokoh.js'
import {vinil} from '../mesin/badan.js'
import {jala,V} from '../mesin/pahat.js'
import {kepalaVinil} from '../mesin/kepala.js'
import {Matrix4,Vector3,Quaternion} from '../mesin/three/three.module.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=process.argv[2]||'final48'
const {base}=JSON.parse(fs.readFileSync(src+'/021.json'))
const turn=a=>new Matrix4().makeRotationY(a)
const target=kepalaVinil()[0]
const {hero,rival}=TOKOH
let min=Infinity
for(let f=0;f<48;f++){
 const {p,q,shift,hit}=beat(f,true)
 const a=rangka(hero.K,p),b=rangka(rival.K,q)
 const hand=vinil(a,{...hero,kepala:()=>[]}).find(m=>m.n==='tanganR')
 const xyz=jala(hand.ops,hand.vox*2.15,{blok:8}).attributes.position
 const head=turn(-1.35).setPosition(base+shift,0,0).multiply(new Matrix4().compose(b.O,b.qk,V().setScalar(rival.K.kp)))
 const M=head.invert().multiply(turn(1.35)),v=V()
 for(let i=0;i<xyz.count;i++){
   v.fromBufferAttribute(xyz,i).applyMatrix4(M)
   min=Math.min(min,target.d(v.x,v.y,v.z)*rival.K.kp)
 }
 assert(!hit && min>.1)
}
console.log('Miss • 48 geometry samples. Min SDF',min)
