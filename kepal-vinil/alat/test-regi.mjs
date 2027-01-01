import assert from 'node:assert/strict'
import {validate} from '../mesin/set.js'
import {cut,timeline,angles} from '../mesin/regi.js'
import {plan} from '../mesin/rencana.js'
assert.throws(()=>validate({arena:'city'}))
assert.throws(()=>validate({naskah:'a',locations:[{id:'a',quote:'b'}]}))
const s={hero:'hero',rival:'rival',story:{premise:'a',turn:'b',ending:'c'},script:['rival cross hero blok','rival jab hero blok','hero sikut rival','rival cross hero','hero jab rival','hero cross rival berat'].join('\n'),beats:Object.keys(angles).filter(a=>a!=='reaction').map((shot,i)=>({intent:String(i),hero:'tenang',rival:'marah',shot,hold:i===5?13:i===3?4:0}))}
const p=timeline(plan(s),s),r=cut(s,p)
assert.deepEqual(r.errors,[])
assert.equal(r.shots[0].held,true)
assert(r.shots[0].dx===0)
assert(!r.damage.some(d=>d.f===r.shots[0].hit))
assert.equal(p.frames,plan(s).frames+17)
assert.equal(r.shots.at(-1).weight,1.25)
assert(Object.values(angles).every(a=>Math.abs(a[0])+3<90))
assert(cut({...s,beats:[]},p).errors.length)
assert(cut({...s,beats:s.beats.map(b=>({...b,shot:'wide'}))},p).errors.some(x=>x.includes('Repeated')))
assert.throws(()=>timeline(plan(s),{beats:[{hold:25}]}))
for(const m of ['uppercut','tendang','sapu','lutut','jab','cross','palu','sikut'])assert(plan({script:'rival '+m+' hero'}).segments[0].ok,m)
const evasions=['miss','hindar dash','hindar blink'].map(cmd=>{const a=plan({script:'rival cross hero '+cmd}).segments[0];assert.equal(a.event.outcome,'miss');assert(!a.ok);return a.at(a.hit)})
assert.equal(new Set(evasions.map(x=>x.b.x)).size,3)
assert(evasions[2].hidden)
for(let f=0;f<p.frames;f++){
 const x=p.at(f)
 assert(x.tip.toArray().every(Number.isFinite))
 assert.equal(x.a.id,r.shots.find(q=>q.at<=f&&q.end>f).actor)
}
console.log('Direction checks passed',p.frames)
