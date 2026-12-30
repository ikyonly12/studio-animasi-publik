// Approximate screen-space shutter using projected skeletal, tool and camera velocities.
import {V,clamp} from './pahat.js'
import {sample,events,weapon,point} from './duel.js'
import {lens,cuts} from './lensa.js'
export function shutter(cv,C,f,s,amount=1,scene=sample,view=lens,edits=cuts,impacts=events,tool=weapon){
 if(!amount||edits.includes(f)||impacts.some(e=>f>=e.f&&f<e.f+e.hold))return 0
 const w=cv.width,h=cv.height,u=w/540,c=cv.getContext('2d'),prev=scene(f-.36),P=C.clone()
 view(P,f-.36,prev)
 const proj=(p,cam)=>{let a=p.clone().project(cam);return [(1+a.x)*w/2,(1-a.y)*h/2]}
 const width=Math.ceil(w/4),height=Math.ceil(h/4)
 const vx=new Float32Array(width*height),vy=vx.slice(),weights=vx.slice()
 function stroke(a,b,r,factor){
  const [x,y]=proj(a,C),[X,Y]=proj(b,P)
  let dx=(X-x)*amount*factor,dy=(Y-y)*amount*factor
  let mag=Math.hypot(dx,dy)
  if(mag<.6*u)return
  const lim=Math.min(1,37*u/mag);dx*=lim;dy*=lim
  const R=r*h/(2*Math.tan(C.fov*Math.PI/360)*a.distanceTo(C.position))
  for(let j=Math.max(0,Math.floor((y-R)/4));j<height&&j*4<y+R;j++){
   for(let i=Math.max(0,Math.floor((x-R)/4));i<width&&i*4<x+R;i++){
    const k=j*width+i,dist=((4*i-x)**2+(4*j-y)**2)/(R*R)
    if(dist>=1)continue
    const q=(1-dist)**2
    weights[k]+=q;vx[k]+=dx*q;vy[k]+=dy*q
   }
  }
 }
 for(const id of ['a','b']){
  const a=s[id],b=prev[id]
  for(const [key,r,k] of [['wrL',.95,1.1],['wrR',.95,1.1],['elL',.74,.85],['elR',.74,.85],['pel',1.15,.6],['pin',1.09,.58],['anL',1,.9],['anR',1,.9],['O',1.45,.24]]){
   stroke(point(a,a.j[key]),point(b,b.j[key]),r,k)
  }
 }
 stroke(s.fist,prev.fist,.86,1.17)
 const a=tool(f,s),b=tool(f-.36,prev)
 for(let j=0;j<=5;j++)stroke(a.grip.clone().lerp(a.tip,j/5),b.grip.clone().lerp(b.tip,j/5),j===5?1.08:.59,1.25)
 const pic=c.getImageData(0,0,w,h),dst=pic.data,src=dst.slice()
 let peak=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=x>>2,j=y>>2,k=j*width+i,ix=Math.min(width-1,i+1),jy=Math.min(height-1,j+1),a=(x%4)*.25,b=(y%4)*.25
  if(!weights[k]&&!weights[j*width+ix]&&!weights[jy*width+i]&&!weights[jy*width+ix])continue
  const lerp=z=>(1-b)*((1-a)*z[k]+a*z[j*width+ix])+b*((1-a)*z[jy*width+i]+a*z[jy*width+ix])
  const den=Math.max(.39,lerp(weights)),dx=lerp(vx)/den,dy=lerp(vy)/den
  const dist=Math.sqrt(dx*dx+dy*dy)
  if(dist<1.2)continue
  peak=Math.max(peak,dist)
  const n=Math.min(17,Math.ceil(dist)),o=4*(y*w+x)
  let red=0,green=0,blue=0
  for(let t=1;t<=n;t++){
   const frac=.5-t/n,idx=4*(clamp(Math.round(y+dy*frac),0,h-1)*w+clamp(Math.round(x+dx*frac),0,w-1))
   red+=src[idx];green+=src[idx+1];blue+=src[idx+2]
  }
  dst[o]=.22*src[o]+.78*red/n;dst[o+1]=.22*src[o+1]+.78*green/n;dst[o+2]=.22*src[o+2]+.78*blue/n
 }
 c.putImageData(pic,0,0)
 return peak
}
