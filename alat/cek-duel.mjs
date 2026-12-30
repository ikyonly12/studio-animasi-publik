import {events,sample,weapon} from '../mesin/duel.js'
import {cuts} from '../mesin/lensa.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const path=process.argv[2]||'duel240'
let peak=0,worst=0,error=0,contacts=0,blurred=0,clear=0
for(let f=0;f<240;f++){
 const stem=path+'/'+String(f).padStart(3,'0')
 const j=JSON.parse(fs.readFileSync(stem+'.json'))
 assert.equal(j.f,f)
 assert(Number.isFinite(j.blur)&&j.blur>=0)
 if(j.hit||cuts.includes(f)){assert.equal(j.blur,0);clear++}
 if(j.blur>1)blurred++
 const shot=cuts.findIndex(t=>t>f)-1
 assert.equal(j.shot,shot)
 assert.equal(j.hit,events.find(e=>f>=e.f&&f<e.f+e.hold)?.n)
 assert.equal(j.charge,sample(f).charge)
 assert(fs.statSync(stem+'.jpg').size>4000)
 assert(Math.max(...weapon(f).tip.toArray().map((n,i)=>Math.abs(n-j.tip[i])))<1e-5)
 error=Math.max(error,j.error)
 if(['jab','cross','release'].includes(j.hit)){contacts++;worst=Math.max(Math.abs(j.gap),worst)}
 else peak=Math.max(peak,-j.gap)
}
console.log({frames:240,shots:cuts.length-1,contacts,worst,peak,error,blurred,clear})
assert(error<.01&&worst<.002&&peak<.002)
