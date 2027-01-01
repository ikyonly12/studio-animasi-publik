import {validate} from '../mesin/set.js'
import {cut,timeline} from '../mesin/regi.js'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {chrome,J} from './_umum.mjs'
import {plan} from '../mesin/rencana.js'
const [input,dir,mode='preview',shard='local']=process.argv.slice(2)
if(!/^[a-zA-Z0-9_-]+$/.test(dir)||!['master','preview','draft'].includes(mode))throw Error('Use simple output name and master or preview')
if(!process.env.VINIL_SESSION)throw Error('Use alat/serial.mjs')
const spec=JSON.parse(fs.readFileSync(input)),width=mode==='master'?1080:mode==='draft'?270:540
if(!spec.script?.trim()||!spec.hero||!spec.rival||spec.hero===spec.rival)throw Error('Need script, two distinct actors')
validate(spec)
if(input.replaceAll('\\','/').split('/').at(-2)!==spec.episode||!/^[a-zA-Z0-9_-]+$/.test(spec.episode||''))throw Error('episode id required')
const modulePath='episodes/'+spec.episode+'/set.js'
if(!fs.existsSync(modulePath))throw Error('Muse must author '+modulePath)
const source=fs.readFileSync(modulePath,'utf8')
if(!source.trim()||/\bimport\s*(?:[({*'"]|[a-zA-Z_$])/.test(source))throw Error('Use a self-contained module with the injected API')
spec.setHash=createHash('sha256').update(source).digest('hex')
const p=timeline(plan(spec),spec),n=p.frames,start=Date.now(),base=J('output',dir,mode)
fs.mkdirSync(base,{recursive:true})
const path=k=>base+'/'+k
const clock=f=>new Date(Math.round(f*1000/24)).toISOString().slice(11,23).replace('.',',')
let last=0
const srt=(spec.subs||[]).map(([a,b,line],i)=>{
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<last||b<=a||b>n||!line.trim()||line.split('\n').length>2||line.split('\n').some(x=>x.length>32)||/[{}<>\\]/.test(line))throw Error('Invalid caption '+i+' total frames '+n)
 last=b;return (i+1)+'\n'+clock(a)+' --> '+clock(b)+'\n'+line+'\n'
}).join('\n')
const hits=p.segments.map(s=>({f:s.hit,key:s.event.name,ok:s.ok,held:s.result.held,outcome:s.event.outcome}))
if(!Array.isArray(spec.requiredAudio??[])||!(spec.requiredAudio??[]).every(x=>['bed','muse','sfx'].includes(x)))throw Error('Invalid requiredAudio')
const stamp=createHash('sha256').update(JSON.stringify([spec,width])).update(fs.readdirSync('mesin').filter(x=>x.endsWith('.js')).sort().map(x=>fs.readFileSync('mesin/'+x,'utf8')).join('')).digest('hex')
const r=cut(spec,p)
const audio=J('episodes',spec.episode,'audio')
const mix=createHash('sha256')
for(const name of ['muse.wav','sfx.wav','bed.wav','bed-license.json']){
 const file=audio+'/'+name
 if(fs.existsSync(file)){mix.update(name).update(fs.readFileSync(file));fs.copyFileSync(file,path(name))}
 else if(fs.existsSync(path(name)))fs.unlinkSync(path(name))
}
for(const file of ['alat/finish.py','alat/review.py','alat/editor.py','alat/render.mjs'])mix.update(fs.readFileSync(file))
const key=createHash('sha256').update(mix.digest('hex')).update(JSON.stringify(spec)).update(fs.readdirSync('mesin').filter(x=>x.endsWith('.js')).sort().map(x=>fs.readFileSync('mesin/'+x,'utf8')).join('')).digest('hex')
const normalized=v=>String(v).toLowerCase().replace(/[\d\s\p{P}]+/gu,'')
for(const field of ['consequence','intent']){
 const unique=new Set(spec.beats.map(b=>normalized(b[field])))
 if(spec.beats.length>=4&&unique.size<spec.beats.length*.5)r.errors.push('Numbered or repeated '+field)
}
const signatures=r.shots.map(q=>[q.actor,q.name,q.outcome,q.angle].join('/'))
for(let size=2;size<=Math.min(12,Math.floor(signatures.length/2));size++){
 for(let i=0;i+size*2<=signatures.length;i++){
  const block=signatures.slice(i,i+size)
  if(size>=3&&block.every((s,j)=>s.split('/').slice(0,3).join('/')===signatures[i+j+size].split('/').slice(0,3).join('/'))){
   r.errors.push('Repeated choreography despite lens changes at '+(i+1));break
  }
  if(block.every((s,j)=>s===signatures[i+j+size])){
   r.errors.push('Duplicated '+size+'-beat sequence at '+(i+1));break
  }
 }
}
if(r.shots.length>6&&new Set(r.shots.map(q=>q.intent)).size<r.shots.length*.6)r.errors.push('Generic repeated direction')
for(const q of r.shots)Object.assign(q,{location:spec.beats[q.i].location,focus:spec.beats[q.i].focus,consequence:spec.beats[q.i].consequence})
const engineHash=createHash("sha256").update(fs.readdirSync("mesin").filter(x=>x.endsWith(".js")).sort().map(x=>fs.readFileSync("mesin/"+x,"utf8")).join("")).digest("hex")
const perShot=r.shots.map(q=>createHash('sha256').update(JSON.stringify({...spec,subs:null,requiredAudio:null,beats:spec.beats.map((b,i)=>i===q.i?b:{...b,shot:null,hero:null,rival:null})})).update(String(width)).update(engineHash).digest('hex'))
const meta={perShot,locations:spec.locations,subs:spec.subs||[],requiredAudio:spec.requiredAudio||[],stamp,key,n,width,hits,...r}
if(r.errors.length)console.warn(r.errors)
if(mode==='master'&&meta.requiredAudio.some(k=>!fs.existsSync(path(k+'.wav'))))throw Error('Missing declared audio')
if(mode==='master'&&r.errors.length)throw Error('Fix direction before master')
if(shard==='plan'&&mode!=='master'){console.log(JSON.stringify(r,null,2));process.exit(r.errors.length?1:0)}
if(fs.existsSync(path('plan.json'))){
 const old=JSON.parse(fs.readFileSync(path('plan.json')))
 if(old.stamp!==stamp){
  const dirty=new Set()
  for(const q of r.shots)if(old.perShot?.[q.i]!==perShot[q.i])for(let i=q.at;i<q.end;i++)dirty.add(i)
  for(let i=n;i<old.n;i++)dirty.add(i)
  for(const i of dirty)fs.rmSync(path(String(i).padStart(5,'0')+'.jpg'),{force:true})
  for(const name of fs.readdirSync(base).filter(x=>/^trace-.*json$/.test(x))){
   const rows=JSON.parse(fs.readFileSync(path(name))).filter(row=>!dirty.has(row.f))
   fs.unlinkSync(path(name))
   if(rows.length)fs.writeFileSync(path('trace-'+rows[0].f+'.json'),JSON.stringify(rows))
  }
  console.log('Invalidated frames',dirty.size)
 }
}
fs.writeFileSync(path('plan.json'),JSON.stringify(meta));fs.writeFileSync(path('captions.srt'),srt)
console.log('frames',n,'key',key)
const pending=()=>Array.from({length:n},(_,i)=>i).filter(i=>{let f=path(String(i).padStart(5,'0')+'.jpg');return !fs.existsSync(f)||fs.statSync(f).size<5000})
if(mode==='master'){
 const file=input+'.review.json'
 if(!fs.existsSync(file))throw Error('Review draft first. Missing '+file)
 const doc=JSON.parse(fs.readFileSync(file)),obs=doc.observations
 const proof=JSON.parse(fs.readFileSync(input+'.inspection.json'))
 if(proof.key!==key||proof.evidence!==doc.evidence||proof.errors?.length!==0||proof.frameCount!==n)throw Error('Review does not match draft inspection')
 if(!Array.isArray(obs)||['note','setEvidence'].some(field=>new Set(obs.map(o=>normalized(o[field]))).size!==obs.length))throw Error('Review repeats after removing numbers')
 if(!Array.isArray(obs)||!/^[a-f0-9]{64}$/.test(doc.evidence)||new Set(obs.map(o=>o.setEvidence)).size!==obs.length||obs.some(o=>/placeholder|dummy|lorem ipsum/i.test(o.note+' '+o.setEvidence))||doc.key!==key||doc.approved!==true||doc.frameCount!==n||doc.errors?.length!==0||!Array.isArray(obs)||obs.length!==r.shots.length||obs.some((o,i)=>o.frame!==r.shots[i].hit||o.location!==r.shots[i].location||o.focus!==r.shots[i].focus||typeof o.setEvidence!=='string'||o.setEvidence.trim().length<20||typeof o.note!=='string'||o.note.trim().length<20)||new Set(obs.map(o=>o.note.trim())).size!==obs.length)throw Error('Review missing, stale or repetitive. Inspect every beat.')
}
if(shard==='plan'){console.log('Master preflight passed');process.exit(0)}
if(shard!=='join'){
 const traces=new Set(fs.readdirSync(base).filter(x=>/^trace-.*json$/.test(x)).flatMap(x=>JSON.parse(fs.readFileSync(path(x))).map(y=>y.f)))
 const frames=shard==='board'?[...new Set(r.shots.flatMap(q=>[q.at,q.hit,Math.min(q.end-1,q.hit+3)]))]:[...new Set([...pending(),...Array.from({length:n},(_,i)=>i).filter(i=>!traces.has(i))])].filter(i=>shard==='local'||i%40===Number(shard))
 await Promise.all([0,1].map(async k=>{
 const list=frames.filter((_,i)=>i%2===k);if(!list.length)return
 const job='output/'+dir+'/'+mode+'/job'+k+'.json'
 fs.writeFileSync(J(job),JSON.stringify({spec,width,list}))
 await chrome('m=serial&job='+job,base)
 }))
 if(shard!=='local')process.exit(0)
}
if(pending().length)throw Error('Missing frames')
execFileSync('python3',['alat/review.py',base],{stdio:'inherit'})
execFileSync('python3',['alat/finish.py',base],{stdio:'inherit'})
console.log('seconds',(Date.now()-start)/1000)
const review={stage:'review',stamp:createHash('sha256').update(fs.readFileSync(path('episode.mp4'))).digest('hex'),publish:false}
const inspect=JSON.parse(fs.readFileSync(path("inspection.json")))
const flags=hits.filter(h=>!h.ok&&h.outcome!=='miss').map(e=>['inspect contact',e.f])
fs.writeFileSync(path('STATE.json'),JSON.stringify(review))
fs.writeFileSync(path('QC.json'),JSON.stringify({pending:[],errors:inspect.errors,notes:[...flags,...inspect.warnings],manualReview:true}))
