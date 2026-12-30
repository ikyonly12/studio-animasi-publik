import fs from 'node:fs'
import assert from 'node:assert/strict'
const [folder='final48',kind='hit']=process.argv.slice(2)
const rec=Array.from({length:48},(_,i)=>{
 const stem=folder+'/'+String(i).padStart(3,'0')
 const r=JSON.parse(fs.readFileSync(stem+'.json'))
 assert(fs.statSync(stem+'.jpg').size>3000)
 assert(r.f===i&&Number.isFinite(r.gap)&&r.miss===(kind==='miss'))
 assert(r.hit?Math.abs(r.gap)<.002:r.gap>0)
 return r
})
assert.deepEqual(rec.filter(x=>x.hit).map(x=>x.f),kind==='miss'?[]:[21,22])
assert(new Set(rec.map(x=>x.base)).size===1)
console.log('Frames OK',rec.length,'Min gap', Math.min(...rec.map(x=>x.gap)))
