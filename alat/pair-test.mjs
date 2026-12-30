import {pair,prop} from '../mesin/latih.js'
import {actors,weapons} from '../mesin/combat.js'
import assert from 'node:assert/strict'
let count=0,limited=0,ik=0
for(const id in actors)for(const target in actors)if(id!==target)
for(const tool in weapons)for(const hand of ['R','L'])for(const name of ['swing','thrust']){
 const d=pair(id,target,name,tool,'block',hand),p=d.at(d.a.impact)
 assert(Number.isFinite(p.gap))
 assert(Math.abs(p.dir.length()-1)<.001)
 if(Math.abs(p.gap)>.005)limited++
 if(Math.max(...Object.values(p.A.j.errors),...Object.values(p.B.j.errors))>.01)ik++
 count++
}
console.log({count,limited,ik})
assert.equal(count,120*Object.keys(weapons).length)
assert.equal(limited,0);assert.equal(ik,0)
