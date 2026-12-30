import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from '../mesin/three/three.module.js'
import {V} from '../mesin/pahat.js'
import {scene,camera,centre,impacts,sole,cuts} from '../mesin/rush.js'
import {actors,weapons} from '../mesin/combat.js'
import {demo,lot} from '../mesin/backlot.js'
import {user,cast,state,beam,draw,path} from '../mesin/flux.js'
import {perform,combo,prop,chains,consequence,travel,defense,holds,grapple} from '../mesin/stunt.js'
import {plan,lens} from '../mesin/showrunner.js'
import {socket,point} from '../mesin/duel.js'
const dir=process.argv[2],C=new T.PerspectiveCamera(45,9/16,.1,160)
let count=0
const check=w=>{assert([w.x,w.y,w.roll,...w.j.O.toArray(),...w.j.wrR.toArray(),...w.j.anL.toArray()].every(Number.isFinite));count++}
for(const id in actors){
 for(const k of new Set([...Object.keys(holds),...Object.keys(defense),...Object.keys(travel),...Object.values(chains).flat(),'elbow','sweep','knee','roundhouse','spin'])){
  const r=perform(id,k);for(let t=0;t<=r.end;t++)check(r.at(t))
 }
 for(const k in chains){const r=combo(id,k);for(let t=0;t<=r.end;t++)check(r.at(t))}
 for(const name in weapons){
  const w=prop(name,id)
  w.command('grip');w.command('swap')
  assert.equal(w.x.hand,'L')
  for(const k of ['pommel','strike']){const x=w.command(k);assert(x.at(x.m.impact).item.strike.length()>0)}
  assert(!w.command('recall'));assert(w.command('throw',{target:V(5) })(8).pos.y>0)
  assert(!w.command('recall',{power:true})(16).free)
  w.command('break',{touch:false,force:100});assert(w.x.tool)
  w.command('break',{touch:true,force:100});assert.equal(w.command('strike').key,'cross')
 }
}
for(const [k,[joint]] of Object.entries(holds)){
 const {a,b}=scene(0);assert(!grapple(k,a,b))
 const dx=socket(a,a.j,a.h).sub(point(b,b.j[joint]))
 b.x+=dx.x;b.y+=dx.y;b.z+=dx.z
 assert(Number.isFinite(grapple(k,a,b,{grip:true}).at(12).shift.x))
}
for(let i=0;i<160;i++){
 const {e,el,mode}=demo(i),S=new T.Scene()
 assert(e&&e.el===el&&e.mode===mode)
 draw(S,e,e.hit+2,V(),V(3));assert(S.children.length>0)
 const a=user(el),b=user(e.weak||'fire',3)
 assert.equal(cast(a,b,'ultimate',0),null)
}
const a=user('ice'),b=user('fire',3)
assert(cast(a,b,'basic',0,{counter:true}).blocked)
assert(cast(a,b,'basic',20,{interrupt:true}).interrupted)
const c=user('lightning'),d=user('gravity',4),m=user('water')
const u=cast(c,d,'ranged',0,{partner:m,contact:false}),v=cast(d,c,'ranged',0,{contact:false})
assert(!beam(u,v,10));assert(m.energy<12)
const g=cast(user('water'),user('fire',4),'ranged',0),h=cast(user('ice',4),user('time'),'ranged',0)
assert(beam(g,h,9).clash!==false&&beam(g,h,9).winner===null)
for(const k of ['hall','water','roof']){const S=new T.Scene();lot(S,k,30,{alarm:.5,weather:.8});assert(S.children.length>20)}
const script='Lindungi murid dari atap sampai jalan',p=plan({script}),q=plan({script,past:[p]})
assert.equal(p.purpose,'protect');assert.notDeepEqual(p.beats,q.beats)
for(let t=0;t<p.end;t+=3)check(p.at(t).w)
for(const k of ['chase','projectile','victim','shoulder','low','top','orbit','whip','impact','wide'])for(let t=0;t<=10;t++){
 const focus=lens(C,k,scene(47),t/10);assert(focus.clone().project(C).length()<1.001)
}
for(const kind of ['miss','guard','parry','hold','hit']){
 const r=consequence('hero','titan',{kind,gap:.08,before:.32,velocity:V(12,6),axis:V(1,.7)})
 assert.equal(r.at(4).shift.length()>0,kind==='hit')
}
let prev,peak=0
for(let f=0;f<240;f++){
 const s=scene(f),{a,b}=s,{i}=camera(C,f,s),heads=[a,b].map(w=>centre(w))
 assert(C.position.y>0)
 assert(heads.some(h=>{const p=h.clone().project(C);return Math.abs(p.x)<.96&&Math.abs(p.y)<.92}),'frame '+f)
 assert(heads[0].distanceTo(heads[1])>1.83)
 if(prev&&!cuts.includes(f))for(let k=0;k<2;k++)assert((k===0&&[89,212].includes(f))||heads[k].distanceTo(prev[k])<2.21,'jump '+f)
 for(const w of [a,b])for(const c of ['L','R'])assert(sole(w,c).y>-.001)
 prev=heads
 const e=impacts.find(e=>f===e.f&&e.force)
 if(e){assert(s.gap<.001);const q=s.spot.clone().project(C);assert(Math.abs(q.x)<.8&&Math.abs(q.y)<.8)}
 if(dir){
  const name=dir+'/'+String(f).padStart(3,'0'),j=JSON.parse(fs.readFileSync(name+'.json'))
  assert(j.f===f&&j.i===i&&j.width===540&&fs.statSync(name+'.jpg').size>10000)
  assert(s.spot.distanceTo(V(...j.point))<.001)
  if(e||cuts.includes(f))assert.equal(j.blur,0)
  if(e?.zone==='face')assert(Math.abs(j.surface+.012)<.001)
  if(j.surface!==null)peak=Math.max(peak,Math.abs(j.surface))
  for(let z=0;z<2;z++)assert(heads[z].clone().project(C).distanceTo(V(...j.heads[z]))<.0001,'camera '+f)
 }
}
console.log({count,peak,frames:240,spells:160})
for(const e of impacts.filter(e=>e.force)){
 assert(scene(e.f-1).gap>.04)
 assert.equal(scene(e.f).e.key,e.key)
}
assert.equal(scene(14).b.y,0)
for(const f of [51,105,226]){
 const source=impacts.find(e=>e.f+e.hold===f)
 assert(source&&source.zone==='face'&&source.force>=9&&scene(source.f).gap<.001)
}
for(const op of ['kinetic','space']){
 const a=user(op),b=user('fire',3)
 cast(a,b,'basic',0)
 const e=cast(b,a,'basic',4)
 if(op==='kinetic')assert(e.blocked&&a.stored>0);else assert(e.reflected&&b.hp<100)
}
const depleted=user('fire'),enemy=user('earth')
depleted.energy=1
assert(cast(depleted,enemy,'basic',0).overload&&depleted.hp===95)
assert(!cast(depleted,enemy,'basic',100))
assert(!cast(user('time'),enemy,'counter',0))
assert.equal(cast(user('transform'),enemy,'basic',1).op,'form')
const {inspect}=await import('../mesin/inspection.js')
const rows=Array.from({length:240},(_,f)=>{
 const s=scene(f),{i:cut}=camera(C,f,s),attack=impacts.some(e=>e.f===f&&e.force)
 return {f,...s,cut,attack,audio:attack?f:null}
})
const flags=inspect(rows)
console.log('Review flags',flags)
assert(inspect([{...rows[14],gap:2,audio:null,alpha:.7}]).length>=3)
assert(inspect(Array.from({length:50},(_,f)=>({...rows[0],f}))).some(e=>e.type==='camera'))
import {pair,bridge,torque,propAim,wall,response,crater,breach} from '../mesin/partner.js'
for(const key in holds){
 for(const f of [7,8,9,10]){
  const {a,b,error}=pair(key,f)
  assert(error<.04&&centre(a).distanceTo(centre(b))>1.8,key+' '+f+' '+error)
 }
 for(let i=0;i<25;i++){const {a,b}=pair(key,i);check(a);check(b)}
}
const m1=scene(14),m2=scene(23)
for(let i=0;i<=10;i++)check(bridge(m1.a,m2.a,i/10))
const moment=torque(m1.a,m1.b,V(11,1),centre(m1.b),V(1))
assert(moment(6).rotation.length()>0)
assert(Object.values(moment(6).joint).every(j=>j>0))
assert(torque(m1.a,m1.b,V(11,1),centre(m1.b),V(1),{grip:true})(6).rotation.length()===0)
assert(nearZero(wall('wallRun',9,3).z-2.57))
function nearZero(x){return Math.abs(x)<.0001}
assert(wall('wallJump',14,3).z<1)
assert(response(3,{contact:true,force:5,guard:3})==='break')
assert(response(11,{miss:true,dodge:true})==='counter')
assert(crater(V(),V(1),4,12)[0][3].x>2)
const plane={normal:V(1),p:V(),radius:3,here:'street',next:'hall'}
assert(breach(V(-1),V(1),plane,2,4).location==='hall')
assert(!breach(V(-1,6),V(1,6),plane,2,4))
for(const key of ['katana','hammer','spear']){
 const {a,b}=scene(14)
 const p=propAim(a,b,key,'R',true)
 assert(Number.isFinite(p.error+p.rearGap))
}
assert.equal(flags.length,0)
console.log('PASS pair contacts, transfers, recovery, props, arena boundary')
assert(plan({script:'Selamatkan teman dari jebakan'}).beats.some(e=>e.why==='trap'))
import {fall,supportLoad,follow,finisher,armBeat,world,maskRatio,clipping} from '../mesin/resolve2.js'
const physical=fall(scene(60).a,V(-4,2),78)
assert.equal(physical.length,78)
assert(physical.every(step=>Object.values(step).every(p=>p.y>=.22&&Number.isFinite(p.length()))))
assert(nearZero(supportLoad(scene(0).a).reduce((x,y)=>x+y)-9.81))
assert.deepEqual(supportLoad(scene(60).a),[0,0])
for(const key in holds){
 const s=follow(key,9)
 assert(s.attached)
 const end=follow(key,27)
 if(key==='wallSlam')assert(end.wall)
 if(key==='disarm')assert.equal(end.owner,'hero')
 if(['shoulder','reversal','bodySlam'].includes(key))assert(end.landed)
 if(key==='tackle')assert(end.b.x>s.b.x+4)
}
for(const [key,n] of [['ground',3],['double',2],['meteor',1]]){
 const events=Array.from({length:33},(_,t)=>finisher(key,'hero','rival',t).hits).flat()
 assert.equal(events.length,n)
}
for(const k in weapons)for(const pommel of [true,false]){
 const {a,b}=scene(14),r=armBeat(a,b,k,10,{pommel})
 assert(r.gap<.01&&r.rearGap<.01)
 const z=armBeat(a,b,k,18,{kick:true})
 assert(Number.isFinite(z.a.j.knR.y))
 assert.equal(typeof clipping(a,r).weapon,'boolean')
}
const sea=demo(39).e
assert.equal(world(sea,1).weather,'calm')
const map=world(sea,sea.hit+9,[-5,5])
assert(map.terrain.length===24&&map.people[0]<-5&&map.weather==='rain')
assert.equal(maskRatio([{x:0,y:0,value:0}],[{value:.9}],{x:0,y:0,r:2}),1)
console.log('PASS proxy falls, pairs, weapons, elemental terrain, hit count')
import {stripAndKick} from '../mesin/resolve2.js'
for(const tool in weapons){
 let first=null,prev=Infinity
 for(let f=0;f<47;f++){
  const e=stripAndKick(f,tool)
  assert(nearZero(e.g.distanceTo(e.tip)-weapons[tool].reach))
  assert.equal(e.owner,f<8?'rival':f<17?null:'hero')
  if(e.gap!==null&&prev>.5&&e.gap<=.5){assert(e.owner==='hero');first??=f}
  prev=e.gap??Infinity
 }
 assert(first>=30&&first<=34)
 assert.equal(stripAndKick(31,tool,undefined,true).owner,'rival')
}
