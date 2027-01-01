import assert from 'node:assert/strict'
import {fokus} from '../mesin/fokus.js'
import {plan} from '../mesin/rencana.js'
import {timeline} from '../mesin/regi.js'
import {point} from '../mesin/duel.js'
const spec={hero:'hero',rival:'rival',script:'hero jab rival blok\nrival cross hero berat'}
const p=timeline(plan(spec),spec)
for(let i=0;i<p.frames;i++){
 const s=p.at(i),before=point(s.a,s.a.j.atl)
 const errors=fokus(s)
 assert.ok(errors.every(Number.isFinite))
 assert.ok(point(s.a,s.a.j.atl).distanceTo(before)<1e-6)
 assert.deepEqual(fokus(p.at(i)),errors)
}
assert.throws(()=>fokus(p.at(0),{hero:[1,2,3]}))
console.log('Gaze tests passed',p.frames)
