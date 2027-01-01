import {sm,clamp} from './pahat.js'
export const dodges={
 slip:[9,.46,.29,0,0,0],dash:[10,2.4,.38,0,0,12],blink:[9,2.68,0,0,1,30],
 phase:[12,.88,0,0,1,24],vault:[15,2.1,0,1.31,1,27],gust:[13,2.75,.19,.64,1,19]
}
export function evadeAt(mode,t,dir=1){
 if(![-1,1].includes(dir)||!Object.hasOwn(dodges,mode))throw Error('Unknown dodge')
 const [n,d,lower,jump,cost,cool]=dodges[mode],u=clamp(t/n)
 const move=sm(.18,.81,u),pulse=Math.sin(Math.PI*u)**2
 const blink=mode==='blink',phase=mode==='phase'
 const travel=blink?sm(.36,.58,u):move
 return {n,cost,cool,dx:dir*d*(travel-.044*Math.sin(2*Math.PI*u)),y:jump*4*move*(1-move),sink:lower*pulse,
 lean:dir*(mode==='dash'?36:mode==='slip'?22:15)*Math.sin(1.46*Math.PI*u)*pulse,
 hidden:blink&&u>=.36&&u<.58,ghost:phase&&u>.21&&u<.76,
 twist:dir*(mode==='vault'?32:18)*Math.sin(2*Math.PI*u)*pulse}
}
export function planDodge(mode,start,from,dir,energy,ready,limits){
 const {n,cost,cool}=evadeAt(mode,0)
 if(start<ready||cost>energy)return null
 const frames=Array.from({length:n+1},(_,i)=>{const p=evadeAt(mode,i,dir);return {...p,x:from+p.dx,f:start+i}})
 if(frames.some(p=>p.x<limits[0]||p.x>limits[1]))return null
 return {mode,frames,energy:energy-cost,ready:start+n+cool}
}
