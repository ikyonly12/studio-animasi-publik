import {sample,point} from '../mesin/duel.js'
export function flexion(j,c){
 const a=j['kn'+c].clone().sub(j['hp'+c]),b=j['an'+c].clone().sub(j['kn'+c])
 return a.angleTo(b)*180/Math.PI
}
import {sole} from './sol.mjs'
import {actors,compile} from '../mesin/combat.js'
import {hops} from '../mesin/langkah.js'
import assert from 'node:assert/strict'
let worst=0,low=0,high=0
for(let k=0;k<960;k++){
 const t=k/4,s=sample(t)
 for(const w of [s.a,s.b]){
  for(const c of ['L','R']){
   const y=sole(w,c)
   if(y<low)low=y
   if(w===s.a&&hops.some(([a,b])=>t>a&&t<b)){
    const bend=flexion(w.j,c)
    high=Math.max(high,bend)
    if(y<-.003)console.log('below',t,c,y)
   }
  }
 }
}
for(const [start,end] of hops){
 const t=(start+end)/2
 const w=sample(t).a
 const angles=['L','R'].map(c=>flexion(w.j,c))
 console.log('apex',t,angles.map(Math.round))
 assert(Math.min(...angles)<28&&Math.max(...angles)<65)
 assert(['L','R'].every(c=>sole(w,c)>.1))
}
for(const id in actors)for(const name of ['wall','aerial'])for(const hand of ['L','R']){
 const a=compile({id,name,hand})
 for(let t=0;t<=a.finish;t+=.25){
  const {j,w}=a.sample(t)
  w.j=j
  const foot=sole(w,hand)
  worst=Math.min(worst,foot,sole(w,hand==='L'?'R':'L'))
  if(t===a.impact)assert(flexion(j,hand)<20)
 }
}
console.log({low,high,worst})
assert(low>-.004&&worst>-.004&&high<90)
