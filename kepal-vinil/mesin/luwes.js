import {sm,clamp} from './pahat.js'
// Continuous ease with a separate clock per joint. Key poses stay exact.
export function overlap(p,a,b,u,duration){
 const lead=clamp(duration/5)
 for(const [key,bias] of Object.entries({pel:.31,put:.54,dada:.13,kep:-.26,tL:-.47,tR:-.34,dL:-.62,dR:-.55,kL:.16,kR:.11})){
  if(!a[key]||!b[key])continue
  const t=u+lead*bias*u*(1-u),v=sm(0,1,t)
  p[key]=p[key].map((_,i)=>(a[key][i]||0)*(1-v)+(b[key][i]||0)*v)
 }
 return p
}
export function flex(p,t,hero){
 const window=(a,b,c,d)=>sm(a,b,t)*(1-sm(c,d,t))
 const wind=(a,b,c)=>window(a,b,b,c)
 const sway=hero?Math.sin(.211*t+.4):Math.sin(.196*t+2.9)
 const breath=Math.sin(t*(hero?.265:.298)+.2)
 const g=hero?1-window(51,54,56,59)-window(62,65,66,70)-window(89,92,108,113)-window(151,155,159,164):
  1-window(25,29,43,47)-window(51,54,56,59)-window(62,65,66,70)-window(89,92,108,113)-window(132,136,142,146)-window(151,155,159,164)
 const drive=hero?wind(8,16,23)-wind(31,38,47)+wind(70,78,89)-wind(111,121,131)+wind(142,147,154)-wind(163,171,186):
  wind(2,11,21)-wind(39,47,54)+wind(71,78,86)-wind(110,117,125)+wind(144,149,155)-wind(177,186,201)
 p.pel[1]-=g*(.018*(1+breath)+.038*Math.abs(drive))
 p.pel[0]+=g*(.038*sway+.071*drive)
 p.put[1]+=g*(4.5*sway+10*drive)
 p.dada[2]+=g*(3.3*breath-7*drive)
 p.dada[0]+=g*(3.8*Math.sin(t*.24-.6)+6*drive)
 p.kep[0]-=g*(4.4*Math.sin(t*.24-1.21)+5*drive)
 p.kep[1]-=g*(6*sway+13*drive)
 p.kep[2]+=g*(4*Math.cos(.21*t)-3*drive)
 const free=hero?p.tL:p.tR
 free[1]+=g*(.068*Math.sin(t*.27-.82)+.115*drive)
 free[2]+=g*(.053*Math.cos(t*.23)+.079*drive)
 if(hero){
  // Hands draw an arc through the recovery, elbows stay loose.
  p.tR[0]+=.14*wind(56,59,64)+.2*wind(66,71,81)+.13*wind(161,167,177)
  p.tR[1]+=.095*g*Math.sin(.245*t-1.4)
  p.tR[2]+=.054*g*Math.sin(.171*t)
  p.kep[1]+=13*wind(12,17,22)-16*wind(118,123,133)+12*wind(212,220,237)
  p.tL[1]+=.17*wind(94,99,104)+.2*wind(108,111,118)
 }else{
  p.tL[0]+=.076*g*Math.sin(.23*t-.32)
  p.kep[2]+=15*wind(160,164,173)-13*wind(175,179,190)
  p.tR[2]+=.12*wind(160,168,173)
 }
 for(const c of ['L','R']){
  const v=p['t'+c],l=Math.hypot(...v)
  if(l>.999)p['t'+c]=v.map(x=>x*.999/l)
 }
}
