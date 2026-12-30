import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {plan} from '../mesin/showrunner.js'
import {scene,camera,centre,impacts,breaks,cuts,cast} from '../mesin/rush.js'
import {PerspectiveCamera} from '../mesin/three/three.module.js'
import {actors} from '../mesin/combat.js'
const [dir='run',file,frames]=process.argv.slice(2)
const sample=!file||file==='lintas'
const story=sample?{script:'Hindari medan gravitasi di jalan. Balikkan posisi dan lolos.',ids:cast,genre:'duel',goal:'escape',payoff:'blink kedua'}:JSON.parse(fs.readFileSync(file))
const data=plan(story),ids=story.ids||cast
fs.mkdirSync(dir,{recursive:true})
const read=k=>JSON.parse(fs.readFileSync(dir+'/'+k+'.json'))
const write=(k,v)=>{let path=dir+'/'+k+'.json';fs.writeFileSync(path+'.tmp',JSON.stringify(v,null,2));fs.renameSync(path+'.tmp',path)}
const hash=x=>createHash('sha256').update(x).digest('hex')
const stamp=hash(JSON.stringify(story)+fs.readFileSync('mesin/showrunner.js')+fs.readFileSync('mesin/rush.js'))
if(fs.existsSync(dir+'/STATE.json')&&read('STATE').stamp!==stamp)throw Error('Different story or engine. Use a new run folder.')
const timeline=sample?impacts:data.beats.flatMap(b=>b.strikes)
const cam=[],positions=[],errors=[],notes=[],pending=[]
if(sample){
 const C=new PerspectiveCamera(45,9/16,.1,160)
 let last
 for(let f=0;f<240;f++){
  const s=scene(f),{i}=camera(C,f,s),a=centre(s.a),b=centre(s.b),v=C.position
  const axis=Math.sign((b.x-a.x)*(v.z-a.z)-(b.z-a.z)*(v.x-a.x))
  const heads=[a,b].map(p=>p.clone().project(C).toArray()),visible=heads.map(([x,y,z])=>Math.abs(x)<.97&&Math.abs(y)<.93&&Math.abs(z)<1)
  const row={f,i,axis,heads,visible,pos:v.toArray(),rot:C.quaternion.toArray(),fov:C.fov}
  if(!visible.some(Boolean)||v.y<=0)errors.push(['visibility',f])
  const blink=f===89||f===212
  if(last){
   if(axis!==last.axis&&!blink)errors.push(['axis',f])
   if(blink&&(i!==last.i||axis===last.axis||!visible.every(Boolean)||!last.visible.every(Boolean)||v.distanceTo({x:last.pos[0],y:last.pos[1],z:last.pos[2]})>.1))errors.push(['blink',f])
   if(last.i!==i){
    const angle=2*Math.acos(Math.min(1,Math.abs(row.rot.reduce((n,x,k)=>n+x*last.rot[k],0))))*180/Math.PI
    if(angle<30)notes.push(['review size or action match',f,Math.round(angle)])
   }
  }
  if(impacts.some(e=>e.f===f&&e.force)&&(s.gap>.01||Math.abs(s.spot.clone().project(C).x)>.8))errors.push(['contact',f])
  if(frames){
   const n=frames+'/'+String(f).padStart(3,'0')
   try{const j=JSON.parse(fs.readFileSync(n+'.json'));if(j.i!==i||j.f!==f||j.width!==540||fs.statSync(n+'.jpg').size<10000||j.heads.some((p,h)=>p.some((x,k)=>Math.abs(x-heads[h][k])>.0001)))pending.push(f)}catch{pending.push(f)}
  }else pending.push(f)
  positions.push({f,roots:[s.a,s.b].map(w=>[w.x,w.y,w.z,w.yaw])});cam.push(row);last=row
 }
}else{
 for(const b of data.beats){cam.push({from:b.from,to:b.end,shot:b.shot,review:true});positions.push({from:b.from,actor:b.actor,target:b.target,arena:b.env,needsBlocking:true})}
 notes.push('Custom story needs paired blocking, contact, cameras and a scene adapter before render')
}
const deliver={STORY:story,CAST:ids.map(id=>({id,...actors[id]})),WORLD:sample?{arena:'street',landmarks:breaks}:data.beats.map(b=>b.env),CHOREOGRAPHY:sample?impacts:data.beats,BLOCKING:positions,CAMERA:cam,TIMELINE:timeline,AUDIO:[...timeline,...(sample?breaks:[])].map(e=>({frame:e.f,sample:e.f*2000,cue:e.key||e.type,verify:!!e.verify})),DAMAGE:sample?breaks:[],QC:{errors,notes,pending,manualReview:true}}
const done=[]
for(const [k,v] of Object.entries(deliver)){
 if(!fs.existsSync(dir+'/'+k+'.json'))write(k,v)
 else if(k==='QC')write(k,v)
 else if(JSON.stringify(read(k))!==JSON.stringify(v))throw Error('Edited checkpoint '+k+' preserved. Replan in new folder.')
 done.push(k);write('STATE',{stamp,done,stage:k!=='QC'?'planning':!sample?'blocking':errors.length?'fix':pending.length?'render':'review',publish:false})
}
console.log({stage:read('STATE').stage,errors,notes,pending:pending.length})
if(errors.length)process.exitCode=1
