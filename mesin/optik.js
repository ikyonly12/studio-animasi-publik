// Canvas effects use projected coordinates. Re-evaluate from absolute time on every shard.
import {rng,clamp} from './pahat.js'
export function optik(cv,C,s,f,mode){
 const ctx=cv.getContext('2d'),w=cv.width,h=cv.height,r=w/540
 const q=s.fist.clone().project(C),x=(1+q.x)*w/2,y=(1-q.y)*h/2
 const src=document.createElement('canvas');src.width=w;src.height=h;src.getContext('2d').drawImage(cv,0,0)
 const random=rng(f+184)
 ctx.save()
 const clip=()=>{ctx.beginPath();ctx.arc(x,y,143*r,0,Math.PI*2);ctx.clip()}
 if(mode==='heat'||mode==='wave'){
  const pic=ctx.getImageData(0,0,w,h),buf=pic.data.slice()
  for(let j=0;j<h;j++){
   const dy=(j-y)/r
   for(let i=0;i<w;i++){
    const dx=(i-x)/r,d=Math.hypot(dx,dy)
    if(d>=143)continue
    const shift=mode==='heat'?4*Math.sin(j*.08+f*.45):15*Math.sin(d*.12)*Math.exp(-Math.abs(d-Math.abs(f-155)*18)/22)
    const a=4*(j*w+i),b=4*(j*w+clamp(Math.round(i-r*shift*(1-d/143)),0,w-1))
    for(let c=0;c<3;c++)pic.data[a+c]=buf[b+c]
   }
  }
  ctx.putImageData(pic,0,0)
 }else if(['blur','smear','ghost'].includes(mode)){
  clip()
  const n={blur:8,smear:4,ghost:3}[mode]
  for(let i=n;i>0;i--){
   ctx.globalAlpha=(1-i/(n+1))*.58
   const d=i*r*(mode==='blur'?2:mode==='ghost'?34:13)
   if(mode==='smear')ctx.drawImage(src,x-60*r,y-42*r,90*r,84*r,x-60*r-d,y-42*r,90*r+d,84*r)
   else ctx.drawImage(src,-d,0)
  }
 }else if(mode==='brush'){
  ctx.translate(x,y)
  for(let i=0;i<17;i++){
   ctx.rotate(.25+random()*.22);ctx.fillStyle=i%2?'#180a34':'#f8ffd2'
   ctx.beginPath();ctx.moveTo(40*r,0);ctx.quadraticCurveTo(111*r,-16*r,(141+random()*92)*r,-6*r);ctx.lineTo(87*r,-4*r);ctx.fill()
  }
 }else if(mode==='dust'){
  const k=f-175
  if(k>=0){
   const p=s.b.j.pel.clone().set(6.6,.1,0).project(C)
   for(let i=0;i<48;i++){
    const a=(1+p.x)*w/2+(random()-.5)*(50+k*16)*r,b=(1-p.y)*h/2-r*k*(.5+random()*3)
    const g=ctx.createRadialGradient(a,b,0,a,b,(13+k*1.2)*r)
    g.addColorStop(0,'#ffcfac');g.addColorStop(1,'#87717500')
    ctx.globalAlpha=.23*clamp(1-k/28);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
   }
  }
 }else if(mode==='bw'){
  const p=ctx.getImageData(0,0,w,h),d=p.data
  for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=d[i]+2*d[i+1]+d[i+2]>510?255:0
  ctx.putImageData(p,0,0)
 }else throw Error('Unknown optical mode '+mode)
 ctx.restore()
}
