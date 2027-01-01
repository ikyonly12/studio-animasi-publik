// SI units. Reference dimensions are independent of the stylized screen mesh.
import {clamp} from './pahat.js'
export const specs={
 hammer:{length:.9,kg:5.35,headKg:5,headWidth:.184,headDepth:.068,grip:.16,shape:'hammer'},
 baton:{length:.68,kg:.2,grip:.105,shape:'rod'},
 staff:{length:1.82,kg:1.2,grip:.72,shape:'rod'},
 shield:{length:.6,kg:1.84,grip:.085,shape:'disk'}
}
export function profile(key,o={}){
 const data=specs[key]
 if(!data&&!o.parts)throw Error('Provide mass distribution')
 const scale=o.scale??1,ratio=o.kg!==undefined?o.kg/data?.kg:scale**3
 const L=o.length??data?.length*scale,grip=o.grip??data?.grip*scale
 const kg=o.kg??data?.kg*ratio
 let parts=o.parts
 if(!parts){
  if(![scale,kg,L].every(n=>Number.isFinite(n)&&n>0)||!Number.isFinite(grip)||grip<0||grip>L)throw RangeError('SI input')
  if(data.shape==='hammer'){
   const head=o.headKg??data.headKg*ratio
   const w=o.headWidth??data.headWidth*scale,d=o.headDepth??data.headDepth*scale
   if(!(w>0&&d>0&&d<L))throw RangeError('head')
   parts=[[kg-head,L/2-grip,L*L/12],[head,L-d/2-grip,(w*w+d*d)/12]]
  }else if(data.shape==='disk')parts=[[kg,grip,L*L/16]]
  else parts=[[kg,L/2-grip,L*L/12]]
 }
 let mass=0,first=0,I=0
 for(const [m,d,k2] of parts){
  if(!(m>0&&k2>=0&&[m,d,k2].every(Number.isFinite)))throw RangeError('component')
  mass+=m;first+=m*d;I+=m*(k2+d*d)
 }
 if(!(mass>0&&I>0))throw RangeError('pivot')
 const torque=9.81*Math.abs(first)
 const load=.36*Math.sqrt(mass/1.2)+.45*Math.sqrt(I/.36)+.19*Math.sqrt(torque/5)
 const weight=clamp(.42+.67*load,.55,2.85)
 return {kg:mass,center:first/mass,inertia:I,torque,load,weight,drag:clamp((weight-.5)/1.9),pitch:clamp(1.32-.29*weight,.55,1.28)}
}
export const mallet=profile('hammer')
