import fs from 'node:fs'
const [dir,file]=process.argv.slice(2)
const read=k=>JSON.parse(fs.readFileSync(dir+'/'+k+'.json'))
const qc=read('QC'),state=read('STATE')
if(state.stage!=='review'||qc.pending.length||qc.errors.length)throw Error('Unresolved production checks')
if(!file)throw Error('Review required')
const r=JSON.parse(fs.readFileSync(file)),weights=[15,20,15,15,10,10,5,5,5]
if(typeof r.reviewer!=='string'||!r.reviewer.trim()||r.stamp!==state.stamp||!Array.isArray(r.scores)||r.scores.length!==9||!r.scores.every(x=>Number.isFinite(x)&&x>=0&&x<=100)||!Array.isArray(r.fatal)||r.fatal.length||!qc.notes.every(n=>r.cuts?.[n[1]])||r.normalSpeed!==true)throw Error('Review incomplete or fatal issues')
const score=weights.reduce((s,w,i)=>s+w*r.scores[i]/100,0)
if(score<90)throw Error('Needs revision '+score)
console.log({reviewer:r.reviewer,score,publish:false})
