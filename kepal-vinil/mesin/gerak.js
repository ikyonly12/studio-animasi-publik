import {POSE} from './rangka.js'
import {sm,lerp} from './pahat.js'
const strike={...POSE.pukul,kep:[-20,-72,5],tR:[-.05,.113,.986],dR:[0,.08,1],dL:[-.3,.44,.77],kL:[.15,0,.31,-4],kR:[.2,0,-.4,28,13]}
const ready={...strike,pel:[.01,.84,.015],put:[3,-23,1],dada:[6,-4,1],kep:[-7,12,1],
 tR:[.36,-.49,.47],tL:[.17,-.62,.42],dR:[-.13,.8,.56],dL:[-.12,.76,.61],sL:[.8,-.7,0],bR:[0,0,0]}
const load={...ready,pel:[.06,.735,-.14],put:[7,-42,4],dada:[13,-7,-4],kep:[-15,31,1],tR:[.38,-.55,.25],dR:[-.1,.68,.71],tL:[.14,-.55,.53]}
const defend={...POSE.siaga,put:[4,-26,0],dada:[3,0,2],kep:[-8,44,3],tL:[.24,-.74,.44],tR:[.26,-.78,.44],kL:[.15,0,.27,-8],kR:[.25,0,-.34,37,6]}
const recoil={...defend,pel:[.025,.754,-.14],put:[-10,8,5],dada:[-18,14,9],kep:[-8,33,13],
 tL:[.66,-.62,-.09],tR:[.78,-.31,.18],dL:[.74,-.43,.18],dR:[.74,-.48,.15]}
const slump={...defend,pel:[.03,.68,-.095],dada:[17,-4,3],kep:[1,25,9],tL:[.27,-.79,.32],tR:[.3,-.76,.38],dL:[-.04,-.45,.81],dR:[0,.42,.87]}
function tween(a,b,t){
 const o={}
 for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((x,i)=>lerp(x,b[k][i],t)):a[k]
 return o
}
export function beat(f,miss=false){
 const push=sm(14,21,f),back=sm(24,38,f)
 let p=tween(ready,load,sm(1,14,f))
 p=tween(p,strike,push)
 p=tween(p,ready,back)
 p.kep[0]-=2*Math.sin(f*.34)*(1-push)
 const kick=miss?0:sm(22,28,f)
 let q=tween(defend,recoil,kick)
 q=tween(q,slump,sm(29,40,f))
 q=tween(q,defend,sm(40,54,f))
 if(f<21)q.kep[2]+=5*Math.sin(f*Math.PI/21)
 const shift=miss?1.24*sm(4,17,f):.84*(1-(1-sm(22,32,f))**2.6)
 return {p,q,shift,hit:!miss&&f>=21&&f<=22,
  faceA:f<16||f>31?{mulut:'geram'}:{mulut:'teriak'},
  faceB:miss?{emosi:'nyengir'}:f<15?{mulut:'seringai'}:f<21?{emosi:'takut'}:f<33?{mulut:'teriak',merem:1}:{emosi:'babak'}}
}
export {ready,load,strike,defend,recoil,slump}
