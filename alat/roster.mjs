import {actors,moves,compile,resolve} from '../mesin/combat.js'
import assert from 'node:assert/strict'
let count=0,worst=0,limited={}
for(const id in actors)for(const name in moves)for(const hand of ['L','R']){
 const action=compile({id,name,hand,weapon:moves[name].weapon?'hammer':null})
 for(let i=0;i<=action.finish;i++){
  const {j,body}=action.sample(i),err=Math.max(...Object.values(j.errors))
  assert(Number.isFinite(err)&&Number.isFinite(body.center.length()))
  if(err>.01)limited[name]=Math.max(err,limited[name]||0)
  worst=Math.max(err,worst);count++
 }
}
console.log({count,worst,limited})
for(let level=1;level<=10;level++){
 const hit=resolve({id:'hero',target:'titan',force:level})
 assert(Math.abs(hit.v.x*actors.titan.mass+hit.recoil.x)<.001)
}
assert(worst<.01)
