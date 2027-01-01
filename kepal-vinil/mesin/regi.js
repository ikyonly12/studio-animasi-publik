export const angles={wide:[-3,2.9,16,2.3],track:[12,2.1,14,2.2],low:[-6,.68,13.7,2.45],high:[14,9,12.8,2],contact:[-3,2.6,9,2.65],reaction:[25,3.3,8.7,3],finish:[3,.42,13,2.1]}
export function cut(spec,p){
 const beats=spec.beats||[],errors=[],shots=[],damage=[],allowed=['tenang','nyengir','takut','marah','sakit','babak']
 let travel=0
 for(const [i,s] of p.segments.entries()){
  const e=s.event,b=beats[i]||{},dir=e.actor===spec.hero?1:-1
  const weight=s.result.held?.15:s.tool?1.6:e.name==='jab'?.4:e.name==='cross'?(e.force>=6?1.25:.85):1
  const angle=b.shot||(!i?'wide':i===p.segments.length-1?'finish':s.result.held?'track':weight>=1?'low':'contact')
  if(!Object.hasOwn(angles,angle))throw Error('Unknown shot '+angle)
  if(!s.ok&&e.outcome!=='miss')errors.push('Contact failed at '+s.hit+' '+e.name)
  if(!b.intent?.trim()||!b.shot||!allowed.includes(b.hero)||!allowed.includes(b.rival))errors.push('Direct beat '+(i+1)+' with intent, shot, hero and rival emotions')
  const power=b.power||'none'
  if(!['none','ember','ice','volt'].includes(power))throw Error('Power '+power)
  const dx=dir*(s.ok&&!s.result.held?weight*.82:0)
  const q={i,at:e.frame,end:e.end,hit:s.hit,actor:e.actor,dir,angle,weight,power,x:travel,dx,intent:b.intent,hero:b.hero,rival:b.rival,ok:s.ok,held:s.result.held,name:e.name,outcome:e.outcome}
  shots.push(q)
  if(q.ok&&!q.held&&weight>=.85)damage.push({f:q.hit,x:travel+dir*1.45,weight})
  travel+=dx
 }
 for(let i=1;i<shots.length;i++){shots[i-1].end=shots[i].at;if(shots[i-1].hit>=shots[i].at)errors.push("Interrupted contact "+i)}
 if(beats.length!==shots.length)errors.push('One beat per action required')
 if(!['premise','turn','ending'].every(k=>spec.story?.[k]?.trim()))errors.push('Missing story premise, turn or ending')
 if(shots.length>=4){
 if(new Set(shots.map(q=>q.angle)).size<3)errors.push('Insufficient camera coverage')
 if(new Set(shots.map(q=>q.name)).size<3)errors.push('Insufficient move variety')
 if(!shots.some(q=>q.held)||!shots.some(q=>!q.held&&q.ok))errors.push('Missing defensive beat or payoff')
 }
 for(let i=0;i<shots.length;i++){
 const a=shots.slice(i,i+3)
 if(a.length===3&&a.every(q=>q.angle===a[0].angle))errors.push('Repeated angle at beat '+(i+1))
 if(a.length===3&&a.every(q=>q.name===a[0].name))errors.push('Repeated attack at beat '+(i+1))
 if(Math.abs(shots[i].x+shots[i].dx)>5)errors.push('Outside safe stage at beat '+(i+1))
 }
 for(let i=0;i<shots.length;i+=1){
 const a=shots.slice(i).filter(q=>q.at<shots[i].at+144)
 if(a.length>=6&&(new Set(a.map(q=>q.angle)).size<3||new Set(a.map(q=>q.actor+q.name+q.outcome)).size<4)){errors.push('Six-second loop at beat '+(i+1));break}
 }
 return {shots,damage,errors}
}

// Preserve source contact times within each move. Holds extend recovery only.
export function timeline(p,spec){
 let offset=0
 const segments=p.segments.map((s,i)=>{
  const b=spec.beats?.[i],pause=b?.hold??0
  if(!Number.isInteger(pause)||pause<0||pause>24)throw Error('Hold must be 0..24')
  const delta=offset
  offset+=pause
  return {...s,hit:s.hit+delta,event:{...s.event,frame:s.event.frame+delta,end:s.event.end+offset},
   at(f){return s.at(Math.min(s.event.end-1,f-delta))}}
 })
 return {segments,frames:p.frames+offset,at(f){return segments.filter(s=>s.event.frame<=f).at(-1).at(f)}}
}
