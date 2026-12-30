import {V,sm,rng,clamp} from './pahat.js'
import {sample,weapon,events} from './duel.js'
export const impactModes=['mono','invert','colour','ink','negative','brush','radial','fracture']
function imprint(c,w,h,mode){
 const frame=c.getImageData(0,0,w,h),d=frame.data
 const pairs={mono:[[15,11,26],[255,238,184]],invert:[[217,255,245],[22,24,60]],colour:[[52,13,82],[255,183,43]],ink:[[11,19,49],[120,248,255]],negative:[[221,255,255],[13,4,26]]}
 if(!pairs[mode])return
 const [l,hue]=pairs[mode]
 for(let i=0;i<d.length;i+=4){
  let t=sm(91,158,.25*d[i]+.65*d[i+1]+.1*d[i+2])
  for(let j=0;j<3;j++)d[i+j]=.08*d[i+j]+.92*(l[j]+t*(hue[j]-l[j]))
 }
 c.putImageData(frame,0,0)
}
export function accent(canvas,C,s,f,preview){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,u=w/540
 const screen=v=>{const p=v.clone().project(C);return [(1+p.x)*w/2,(1-p.y)*h/2]}
 const line=(a,b,width,color)=>{c.strokeStyle=color;c.lineWidth=width*u;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
 const last=events.filter(e=>f>=e.f).at(-1),dt=f-(last?.f??-100),power=(last?.force||0)/10
 const mode=preview||(f===155?'ink':f===30?'colour':null)
 if(mode)imprint(c,w,h,mode)
 c.save();c.lineCap='round'
 const rush=(f>=23&&f<31)||(f>=45&&f<52)||(f>=88&&f<94||f>=101&&f<106||f>=120&&f<=137)||(f>=144&&f<156)||(f>=161&&f<177)
 if(rush){
  const r=rng(90+f)
  for(let i=0;i<62;i++){
   let a=r()*6.283,x=Math.cos(a)*w*.65,y=Math.sin(a)*h*.68
   const k=.49+r()*.48
   line([w/2+x,h/2+y],[w/2+k*x,h/2+k*y],.4+r()*2.5,'rgba(255,246,207,.35)')
  }
 }
 if(f>=24&&f<31||f>=72&&f<=83||f>=87&&f<=93||f>=101&&f<=105||f>=120&&f<=137||f>=151&&f<156||f>160&&f<186){
  const hammer=f<140||f>=160,col=hammer?'#ff8531':'#42faff'
  const pt=t=>screen(hammer?weapon(t).tip:sample(t).fist)
  c.globalCompositeOperation='screen'
  for(let j=0;j<15;j++){
   const a=pt(f-.21*j),b=pt(f-.21*(j+1))
   c.globalAlpha=(1-j/15)*.36;line(a,b,30-1.5*j,col)
   c.globalAlpha=(1-j/15)*.74;line(a,b,6-j*.31,'#fff8c5')
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 if(last&&dt<15){
  const e=last,b=sample(e.f),p=e.n==='landing'?V(6.63,.27,0):['block','echo'].includes(e.n)?b.fist:['slam','drop','breach'].includes(e.n)?weapon(e.f).tip:b.fist
  const [x,y]=screen(p),cyan=e.n==='release'||e.n==='echo',color=cyan?'#45edff':'#ffb425'
  const rnd=rng(e.f)
  c.translate(x,y)
  if(dt<e.hold+1){
   const R=(power*162+18)*u
   const glow=c.createRadialGradient(0,0,0,0,0,R)
   glow.addColorStop(0,'#fffef9dc');glow.addColorStop(.28,color+'76');glow.addColorStop(1,color+'00')
   c.fillStyle=glow;c.fillRect(-R,-R,R*2,R*2)
   for(let i=0;i<8+13*power;i++){
    const a=rnd()*6.283,L=R*(.35+rnd()*1.28)*(1-dt*.085)
    c.save();c.rotate(a);c.fillStyle=i%2?'#fffcd7':color;c.beginPath();c.moveTo(R*.1,-u*(1+power*5));c.lineTo(L,L*.06);c.lineTo(R*.3,u*3);c.fill();c.restore()
   }
  }
  if(dt>0&&power>=.55){
   c.globalAlpha=Math.max(0,1-dt/10)
   c.strokeStyle=color;c.lineWidth=(10-.59*dt)*u*power;c.beginPath();c.ellipse(0,0,(26+dt*37)*u*power,(26+dt*37)*u*power*(e.material==='concrete'?.23:1),-.08,0,6.284);c.stroke()
  }
  for(let j=0;j<Math.floor(power*49);j++){
   const a=rnd()*6.283,D=(12+rnd()*32)*u*power*(dt+1)
   const X=Math.cos(a)*D,Y=Math.sin(a)*D+.91*dt*dt*u
   c.globalAlpha=clamp(1-dt/(5+10*rnd()));line([.89*X,.89*Y],[X,Y],1+rnd()*3,j%2?color:'#fffcee')
  }
 }
 c.restore()
}
