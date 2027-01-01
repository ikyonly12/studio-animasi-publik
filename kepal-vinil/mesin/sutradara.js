import * as T from './three/three.module.js'
import {angles} from './regi.js'
import {V,rng,clamp,sm} from './pahat.js'
import {part,rod} from './boneka.js'
const colors={ice:'#7dfbff',ember:'#ff682d',volt:'#be91ff',none:'#ffdd94'}
export function stage(S,C,g,s,f,spec,r,q){
 const t=f-q.hit,u=clamp((f-q.at)/(q.end-q.at)),k=q.ok&&t>=0?Math.exp(-.36*t)*q.weight:0
 const center=q.x+q.dx*sm(q.hit,q.end,f),col=colors[q.power]
 g.position.x=center
 const [deg,h,d,y]=angles[q.angle],rad=(deg+(u-.5)*5)*Math.PI/180
 const retreat=q.angle==='finish'?sm(0,15,t):0
 const distance=4.3*retreat+Math.max(d,Math.abs(s.a.x-s.b.x)*2.0+(q.angle==='contact'?3:4))*(1-.045*u)-k*.16
 const px=center+(q.angle==='finish'?.77*q.dir*sm(0,14,t):0)+(q.angle==='reaction'?q.dir*1.15:0)
 C.position.set(px+Math.sin(rad)*distance+k*.15*Math.cos(t*4),h+k*.125*Math.sin(t*5),Math.cos(rad)*distance)
 C.lookAt(px,y,0)
 C.rotateZ(.013*k*Math.sin(4*t))
 const tip=s.tip.clone();tip.x*=q.dir;tip.z*=q.dir
 if(q.power!=='none'&&t>=-7&&t<=1){
 const a=sm(-8,0,t)
 for(let j=0;j<2;j++){
 const m=part(S,new T.TorusGeometry(.21+a*.23,.025+.025*a,6,24),col,1.3)
 m.position.copy(tip);m.position.x+=center;m.rotation.set(t*.25,j*1.25+t*.32,t*.18)
 }}
 if(!q.ok||t<0||t>8)return
 const origin=q.origin.clone();origin.x+=q.x
 const R=rng(133+q.i),strength=q.held?.35:q.weight,life=1-t/9
 if(!q.held&&q.power!=='none'&&t<6){
 const m=part(S,new T.TorusGeometry(.4+t*.35,.06*life,6,42),col,1.4*life)
 m.position.copy(origin);m.rotation.y=.93*q.dir
 }
 for(let i=0;i<(q.held?5:16);i++){
 const a=i*2.4,v=V(Math.cos(a)+.43*q.dir,Math.sin(a),R()-.25)
 const p=origin.clone().addScaledVector(v,(.35+t*.25)*strength*(.72+R()))
 p.y-=t*t*.009
 rod(S,.038*life,q.held?'#ffdf91':col,1.35*life,.006,5).place(p,p.clone().addScaledVector(v,life*strength*.6))
 }
}
