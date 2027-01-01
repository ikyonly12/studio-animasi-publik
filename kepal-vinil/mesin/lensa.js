import {V,sm,clamp} from './pahat.js'
import {sample,weapon,events} from './duel.js'
export const cuts=[0,13,24,42,51,71,83,96,114,120,143,152,161,170,181,211,240]
export function lens(C,f,s){
 const i=cuts.findIndex(n=>n>f)-1,t=(f-cuts[i])/(cuts[i+1]-cuts[i]),mid=(s.a.x+s.b.x)/2
 // focus X, focus Y, distance, azimuth, camera height, roll, lens
 const shots=[
  [1.20,2.93,8.83-.79*t,-.26+.22*t,1.92,.08,41],
  [-.28,2.46,16.8,.15-.21*t,1.08,.025,46],
  [mid-.32,2.15,18.25,-.17+.23*t,4.78-2.68*t,-.047,47],
  [s.a.x+.65,2.15,10.2-.47*t,-.56+.47*t,3.4-1.54*t,-.056,43],
  [.20,2.54,13.42,-.04+.27*t,2.17,.038,44],
  [mid,2.51,15.42+.7*t,.55-.73*t,8.7-6.73*t,-.047,48],
  [mid,2.13,17.2-.81*t,-.23+.19*t,.56+.48*t,.025,49],
  [mid-.3,2.34,17.7-2.4*t,.57-.49*t,4.41-.8*t,.045,48],
  [s.a.x+.42,2.49,7.26+1.7*t,.43-.41*t,1.86,-.044,43],
  [-.42-1.23*sm(130,136,f),2.65,19.9-.85*t,-.19+.32*t,3.6-2.4*t,-.022,49],
  [mid-.19,2.04,18.83-1.4*t,.05,7.38,-.04,50],
  [.12+.93*sm(152,155,f),2.56,15.7-2.3*sm(152,155,f),-.11+.14*t,1.73,.06,45],
  [s.b.x+.49,3,14.5,-.26+.34*t,1.06,-.09,50],
  [s.b.x-.22,2.33,13.4,.37-.27*t,5.75-3.35*t,.06,47],
  [4.98,1.65,14.5-.85*t,-.26,1.18,.015,46],
  [s.a.x+.15,2.84,6.51-1.18*t,.73+.22*t,2.4,.024,45]
 ]
 let [x,y,d,az,h,roll,fov]=shots[i]
 // Drift comes to rest at both ends of each shot.
 const arc=Math.sin(t*Math.PI)
 az+=.046*arc*Math.sin(i*1.9);h+=.14*arc*Math.cos(i);roll+=.009*arc*Math.sin(f*.32)
 const push=sm(144,154,f)*(1-sm(155,161,f))
 d-=.68*push
 for(const e of events){
   const dt=f-e.f
   if(dt<0||dt>13||e.f<cuts[i])continue
   const a=e.force/9,wave=Math.exp(-dt*.32)*Math.cos(2.28*dt)*a*a
   const floor=e.material==='concrete',sign=e.owner==='rival'?-1:1
   const tail=a*a*Math.exp(-dt*.21)*Math.sin(1.29*dt)
   x+=sign*((floor?.12:.39)*wave+.135*tail)
   y+=(floor?-.41:.107)*wave+.115*tail
   roll+=sign*(.045*wave+.026*tail);d-=1.07*wave+.26*tail
   az+=.018*tail;h+=.115*wave
   if(e.n==="block"){y+=.39*wave;h-=.37*wave}
   if(e.n==="echo"){x-=.30*wave;d-=.65*wave}
 }
 C.fov=fov;C.updateProjectionMatrix()
 C.position.set(x+d*Math.sin(az),h,d*Math.cos(az))
 C.lookAt(x,y,0);C.rotateZ(roll);C.updateMatrixWorld(true)
 return {i,x,d}
}
