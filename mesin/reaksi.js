import * as T from './three/three.module.js'
import {part,rod} from './boneka.js'
import {events,sample,point,weapon} from './duel.js'
import {V,rng,sm,clamp} from './pahat.js'
import {breakFloor} from './palu.js'
// Each effect is reconstructed at absolute frame f, including after a cut.
export const hits=events.map(e=>{
 const s=sample(e.f),tip=weapon(e.f).tip,ground=e.material==='concrete'||e.n==='drop'
 const block=['block','echo'].includes(e.n)
 const p=e.n==='landing'?V(s.b.x,0,0):ground?V(tip.x,0,tip.z):s.fist
 const foot=block?s.a:s.b
 const base=ground?p.clone():point(foot,foot.j[block?'anR':'anL'])
 base.y=.025
 return {...e,p,base,block,ground,dir:block?-1:1}
})
export function impulse(x,z,f){
 let n=0
 for(const e of hits){
  const r=Math.hypot(x-e.p.x,z-e.p.z),t=f-e.f-.91*r
  if(t<0||t>25)continue
  n+=e.dir*(e.force/9)**2*Math.exp(-.15*t)*Math.sin(t*1.18)/(1+.16*r)
 }
 return n
}
export function react(S,f){
 const box=(x,y,z,w,h,d,c,em=0)=>{let o=part(S,new T.BoxGeometry(w,h,d),c,em,4);o.position.set(x,y,z);return o}
 for(const e of hits){
  let k=f-e.f
  if(k<0)continue
  const {x,z}=e.base,a=e.force/9,r=rng(555+e.f),burst=e.ground||e.n==='release'
  if(e.ground)breakFloor(S,x,z,k,e.n==='drop'?.34:e.n==='breach'?1.43:1.25)
  if(!e.ground&&e.force>=4){
   const L=(.13+1.18*a*a)*sm(-1,6,k)
   for(let j of [-1,1])rod(S,.029,'#25233e',0,.009,5).place(V(x,.029,z+j*.145),V(x+L*e.dir,.029,z+j*.18))
  }
  if(k>21)continue
  for(let j=0;j<Math.ceil(a*(burst?26:12));j++){
   const t=clamp(k/(9+12*r())),ang=r()*6.283,d=(.5+3*r())*t*a
   const m=box(x+d*(Math.cos(ang)+(e.ground?0:e.dir)),.03+4*t*(1-t)*a*(.19+r()),z+d*Math.sin(ang),.14,.074,.097,j%3?'#b5a2a1':'#ffcc7c')
   m.rotation.set(j,t*7,t*8);m.scale.setScalar((1-sm(.67,1,t))*a+.0001)
  }
 }
 // Old roof tiles lift around the two overlapping tool strikes.
 const r=rng(849)
 for(let j=0;j<15;j++){
  const a=j*2.4,x=-1.95+Math.cos(a)*(1.1+r()*.75),z=.9+Math.sin(a)*1.22
  const k=sm(30,36,f)*.14+sm(137,141,f)*.63
  if(!k)continue
  const m=box(x,-.07+k*.13,z,.58,.14,.5,'#636c8e')
  m.rotation.set(-k*Math.sin(a),-a,k*.7)
 }
 // Strapped roof service panel buckles. Broken elbow vents a spray.
 const u=sm(174,179,f),wave=impulse(8,-1,f)
 for(let i=0;i<9;i++){
  const x=5.3+i*.49,strength=1-sm(.2,2,Math.abs(x-7))
  const m=box(x,.99,-2.1-u*strength*.59,.47,2,.11,i%2?'#2e6271':'#477386')
  m.rotation.x=-.59*u*strength+.18*wave
  m.rotation.z=.21*u*Math.sin(i)
  m.position.y-=.29*u*strength
  box(x,1.47-.3*u*strength,m.position.z+.11-.29*u*strength,.46,.115,.08,'#ffac4d')
 }
 const pipe=(a,b)=>rod(S,.084,'#8dc9cf').place(a,b)
 pipe(V(8.53,0,-1.48),V(8.53,2.88,-1.48))
 pipe(V(8.53,2.88,-1.48),V(7.69,2.88-1.17*u,-1.48+.38*u))
 pipe(V(7.69,2.88,-1.48),V(5.3,2.88,-1.48))
 if(f>=176){
  const age=f-176
  for(let i=0;i<90;i++){
   const t=((r()*16+age)%16)/16,spd=2.6+r()*1.5
   if(t*16>age)continue
   const xx=7.69-spd*t,yy=2.88+1.9*t-4.7*t*t,zz=-1.49+t*(r()*2-.6)
   rod(S,.033,'#8cfaff',1.04,.016,5).place(V(xx,yy,zz),V(xx+.122,yy-.036*(1.9-9.4*t),zz))
  }
  const pool=part(S,new T.CylinderGeometry(1,1,.018,30),'#4989a1',.08,4)
  pool.position.set(4.65,.033,.15);pool.scale.set(2.31*sm(177,192,f),1,2.17*sm(177,193,f))
  for(let k=0;k<3;k++){
   const t=f-186-k*4
   if(t<0||t>16)continue
   const ring=part(S,new T.TorusGeometry(.11+t*.074,.014,4,40),'#82dfff',.6)
   ring.rotation.x=1.571;ring.position.set(3.88,.055,.96)
  }
 }
}

// Sole scuff at push-off and landing. Keep separate from actual hit events.
export function scuff(scene,f,steps){
 for(const [start,end,direction] of steps)for(const landing of [false,true]){
  const event=landing?end:start,t=f-event
  if(t<0||t>=7)continue
  const a=sample(event).a,c=(direction===1)===landing?'L':'R'
  const p=point(a,a.j['an'+c]),r=rng(790+event)
  for(let i=0;i<(landing?11:7);i++){
   const u=clamp(t/(4+3*r())),dx=(landing?1:-1)*direction*(.23+1.02*r())*u
   const m=part(scene,new T.DodecahedronGeometry(.052+r()*.053,0),i%2?'#b0a7ac':'#f4d3a2',.06)
   m.position.set(p.x+dx,.042+.81*u*(1-u),p.z+.31+(r()-.5)*u)
   m.rotation.z=i+u*5
   m.scale.set(1.46,.6,.72).multiplyScalar(.001+Math.sin(Math.PI*u))
  }
 }
}
