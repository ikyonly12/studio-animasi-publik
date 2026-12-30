import {clamp} from './pahat.js'
// Ray integration in view space. Restrict shading to the projected pulse.
export function volume(cv,C,origin,t,mode='shell'){
 const w=cv.width,h=cv.height,q=origin.clone().project(C)
 const cx=(1+q.x)*w/2,cy=(1-q.y)*h/2,scale=h/(2*Math.tan(C.fov*Math.PI/360)*origin.distanceTo(C.position))
 const ctx=cv.getContext('2d'),p=ctx.getImageData(0,0,w,h),d=p.data
 const light=mode==='light',cone=mode==='cone',r=light?3.6:cone?1.84:.44+t*.42
 if(r<=0)return
 const strength=light?.063:cone?.44:.36*clamp(1-t/11)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x-cx)/scale,v=(cy-y)/scale,k=(w*y+x)*4
  if(!light&&u*u+v*v>r*r*1.4)continue
  let tau=0
  for(let j=0;j<16;j++){
   const z=(j/7.5-1)*r
   const edge=light?Math.hypot(u-v*.38,z)-.22:cone?Math.hypot(v,z)-u*.49:Math.hypot(u,v,z)-r
   if(cone&&u<0)break
   tau+=clamp(1-Math.abs(edge)/(light?.29:.11))
  }
  const alpha=strength*(1-Math.exp(-tau*.53))
  d[k]+=(255-d[k])*alpha;d[k+1]+=(255-d[k+1])*alpha*.77;d[k+2]+=(255-d[k+2])*alpha*.43
 }
 ctx.putImageData(p,0,0)
}
export function multi(cv,points){
 const x=cv.getContext('2d'),src=document.createElement('canvas')
 src.width=cv.width;src.height=cv.height;src.getContext('2d').drawImage(cv,0,0)
 const [a,b]=points
 for(let i=1;i<=3;i++){
  x.save();x.globalAlpha=.26/i
  const dx=-12*i,dy=Math.sin(i*2.13)*cv.height*.055
  x.translate(dx,dy);x.beginPath()
  x.ellipse((a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)*.63,cv.width*.043,Math.atan2(b.y-a.y,b.x-a.x),0,Math.PI*2)
  x.clip();x.drawImage(src,0,0);x.restore()
 }
}
