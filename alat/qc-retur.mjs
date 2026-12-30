import fs from 'node:fs'
import {scene,beats,hits,cuts} from '../mesin/retur.js'
const dir=process.argv[2]||'return240',fails=[],warnings=[]
let blurred=0,contacts=0,maxError=0
for(let f=0;f<240;f++){
 const file=dir+'/'+String(f).padStart(3,'0')
 try{
  const s=scene(f),v=JSON.parse(fs.readFileSync(file+'.json')),hit=hits.find(e=>e.f===f)
  if(fs.statSync(file+'.jpg').size<3500||v.f!==f||v.shot!==cuts.findIndex(k=>k>f)-1||v.charge!==s.charge||v.hit!==hit?.n||s.tip.toArray().some((x,i)=>Math.abs(x-v.tip[i])>.000001))throw Error('stale')
  if((f>=49&&f<=54||f===60||f===61)&&!(v.meshGap<.035))throw Error("missing mesh contact")
  if((hit||cuts.includes(f))&&v.blur!==0||!Number.isFinite(v.blur+v.gap+v.error)||v.error>.01||v.gap<-.002)throw Error('motion or gap '+v.gap)
  if(['jab','cross','counter'].includes(v.hit)){
   if(Math.abs(v.gap)>.002)throw Error('contact')
   contacts++
  }
  if(v.blur>1)blurred++
  maxError=Math.max(maxError,v.error)
 }catch(e){fails.push(f);console.warn(f,e.message)}
}
for(let i=2;i<beats.length;i++){
 const a=beats.slice(i-2,i+1)
 if(a.every(b=>b.n===a[0].n))warnings.push('repeat '+i)
 if(a[2].f-a[1].f<3)warnings.push('spacing '+i)
}
console.log({failed:fails.join(','),technicalCoverage:(240-fails.length)/2.4,contacts,blurred,maxError,warnings})
if(fails.length||contacts!==3)process.exitCode=1
