import {sample,weapon} from '../mesin/duel.js'
import {hammer} from '../mesin/palu.js'
import {V} from '../mesin/pahat.js'
const m=hammer()
let worst=Infinity
for(let f=0;f<240;f++){
 const w=weapon(f);m.set(w)
 let min=10
 for(let p of m.children){
  const pos=p.geometry.attributes.position
  for(let i=0;i<pos.count;i++)min=Math.min(min,V().fromBufferAttribute(pos,i).applyMatrix4(p.matrixWorld).y)
 }
 worst=Math.min(worst,min)
 if(min<-.003||[30,137,186].includes(f))console.log(f,min.toFixed(4))
 if([30,137,186].includes(f)&&Math.abs(min)>.003)throw Error("missed floor "+f)
}
if(worst<-.003)process.exitCode=1
