import {direct,fighter} from '../mesin/director.js'
import {selectStrike,hammerBeats} from '../mesin/kombo.js'
import {pair} from '../mesin/latih.js'
import assert from 'node:assert/strict'
const cast=[fighter('hero'),fighter('rival','hammer')]
const script=Array(5).fill('rival palu hero hindar').join('\n')
const seq=direct(script,cast).events.map(e=>e.variant)
assert.equal(new Set(seq).size,5)
assert.equal(selectStrike({weapon:'hammer',ceiling:3,side:1,distance:2}),'ram')
const explicit=direct(['atas','sapu','naik','dorong','putar'].map(m=>'rival palu '+m+' hero hindar').join('\n'),cast)
assert.deepEqual(explicit.events.map(e=>e.variant),hammerBeats.map(b=>b.move))
for(const hand of ['L','R'])for(const response of ['block','duck']){
 const paths=new Set()
 for(const variant of seq){
  const d=pair('rival','hero','swing','hammer',response,hand,variant)
  for(let f=0;f<=d.a.finish;f++){
   const p=d.at(f)
   assert(Number.isFinite(p.tip.length())&&Math.abs(p.dir.length()-1)<.001)
   if(f===d.a.start)paths.add(p.tip.toArray().map(x=>x.toFixed(2)).join())
   if(f===d.a.impact&&response==='block')assert(Math.abs(p.gap)<.005)
  }
 }
 assert.equal(paths.size,5)
}
console.log('hammer variants',seq)
