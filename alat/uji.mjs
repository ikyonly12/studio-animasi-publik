import {TOKOH} from '../mesin/tokoh.js'
import {rangka,POSE,ik} from '../mesin/rangka.js'
import {V,jala} from '../mesin/pahat.js'
import {vinil} from '../mesin/badan.js'
import {cermin} from '../mesin/karakter.js'
import assert from 'node:assert/strict'
for(const v of [V(),V(0,-1,0),V(0,0,8)]){
 const a=ik(V(),v,.7,.6,v);assert(Math.abs(a.m.length()-.7)<1e-6);assert(Math.abs(a.m.distanceTo(a.e)-.6)<1e-6)
}
let failures=0,count=0
for(const [id,d] of Object.entries(TOKOH).filter(([id])=>process.argv.includes("--all")||["hero","rival"].includes(id)))for(const [pose,p] of Object.entries(POSE))for(const mirror of [false,true]){
 const j=rangka(d.K,mirror?cermin(p):p),list=vinil(j,{...d,kepala:()=>[]}),report={}
 if(Object.values(j.errors).some(v=>!Number.isFinite(v)||v>.01))failures++
 for(const part of list.filter(a=>/^(sol|sepatu|tangan)/.test(a.n))){
  const g=jala(part.ops,part.vox*Number(process.argv[2]||2.2),{blok:8})
  g.computeBoundingBox()
  const y=g.boundingBox.min.y
  const foot=part.n.at(-1)
  const target=j.P['k'+foot][1]*(d.K.paha+d.K.betis)
  report[part.n]=+y.toFixed(4)
  if(!Number.isFinite(y)||y<-.01||(part.n.startsWith('sol')&&Math.abs(y-target)>.01))failures++
 }
 count++
 if(!mirror) console.log(id,pose,JSON.stringify(report),Object.values(j.errors).map(n=>n.toFixed(3)).join(' '))
}
console.log({count,failures})
process.exitCode=failures?1:0
