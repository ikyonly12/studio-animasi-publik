import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {chrome,J} from './_umum.mjs'
import {plan} from '../mesin/rencana.js'
const [input,dir,mode='preview',shard='local']=process.argv.slice(2)
if(!/^[a-zA-Z0-9_-]+$/.test(dir)||!['master','preview'].includes(mode))throw Error('Use simple output name and master or preview')
const spec=JSON.parse(fs.readFileSync(input)),width=mode==='master'?1080:540
if(!spec.script?.trim()||!spec.hero||!spec.rival||spec.hero===spec.rival||!['roof','hall','water'].includes(spec.arena))throw Error('Need script, two distinct actors and arena')
const p=plan(spec),n=p.frames,start=Date.now(),base=J('output',dir,mode)
fs.mkdirSync(base,{recursive:true})
const path=k=>base+'/'+k
const clock=f=>new Date(Math.round(f*1000/24)).toISOString().slice(11,23).replace('.',',')
let last=0
const srt=(spec.subs||[]).map(([a,b,line],i)=>{
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<last||b<=a||b>n||!line.trim()||line.split('\n').length>2||line.split('\n').some(x=>x.length>32)||/[{}<>\\]/.test(line))throw Error('Invalid caption '+i+' total frames '+n)
 last=b;return (i+1)+'\n'+clock(a)+' --> '+clock(b)+'\n'+line+'\n'
}).join('\n')
const hits=p.segments.map(s=>({f:s.hit,key:s.event.name,ok:s.ok,held:s.result.held,outcome:s.outcome,intended:s.intended,gap:+s.gap.toFixed(3)}))
const stamp=createHash('sha256').update(JSON.stringify([spec,width])).update(fs.readdirSync('mesin').filter(x=>x.endsWith('.js')).sort().map(x=>fs.readFileSync('mesin/'+x,'utf8')).join('')).digest('hex')
const meta={stamp,n,width,hits}
if(fs.existsSync(path('plan.json'))&&JSON.parse(fs.readFileSync(path('plan.json'))).stamp!==stamp)throw Error('Cache mismatch. New output name required')
fs.writeFileSync(path('plan.json'),JSON.stringify(meta));fs.writeFileSync(path('captions.srt'),srt)
console.log(meta)
const pending=()=>Array.from({length:n},(_,i)=>i).filter(i=>{let f=path(String(i).padStart(5,'0')+'.jpg');return !fs.existsSync(f)||fs.statSync(f).size<5000})
if(shard!=='join'){
 const frames=pending().filter(i=>shard==='local'||i%40===Number(shard))
 await Promise.all([0,1].map(async k=>{
 const list=frames.filter((_,i)=>i%2===k);if(!list.length)return
 const job='output/'+dir+'/'+mode+'/job'+k+'.json'
 fs.writeFileSync(J(job),JSON.stringify({spec,width,list}))
 await chrome('m=serial&job='+job,base)
 }))
 if(shard!=='local')process.exit(0)
}
if(pending().length)throw Error('Missing frames')
execFileSync('python3',['alat/finish.py',base],{stdio:'inherit'})
console.log('seconds',(Date.now()-start)/1000)
const review={stage:'review',stamp:createHash('sha256').update(fs.readFileSync(path('episode.mp4'))).digest('hex'),publish:false}
const flags=hits.filter(h=>!h.ok&&h.intended!=='miss').map(e=>['inspect contact: intended '+e.intended+' downgraded to miss',e.f])
fs.writeFileSync(path('STATE.json'),JSON.stringify(review))
fs.writeFileSync(path('QC.json'),JSON.stringify({pending:[],errors:[],notes:flags,manualReview:true}))
