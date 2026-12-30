import {POSE} from './rangka.js'

export function akting(id,d,pose,close=false){
 const e=d.ekspresi?.emosi
 if(close && e){
  const guard=structuredClone(POSE.siaga)
  const idle=structuredClone(POSE.diri)
  switch(e){
   case 'takut':return {...guard,kep:[-16,31,9],dada:[1,-5,1],jR:'buka',jL:'buka',tL:[.31,-.59,.62],tR:[.24,-.58,.66]}
   case 'sakit':return {...guard,kep:[3,29,-12],dada:[14,-3,-8],tL:[-.31,-.69,.58],jL:'santai'}
   case 'nangis':return {...idle,dada:[7,0,4],kep:[6,0,-6],jR:'santai'}
   case 'nyengir':return {...idle,kep:[-6,9,-8],dada:[-4,-12,4]}
   case 'babak':return {...idle,dada:[11,0,14],kep:[-3,6,7],jR:'santai'}
   case 'marah':return {...guard,kep:[-6,41,-6],tR:[.12,-.56,.72]}
  }
 }
 const p=structuredClone(POSE[pose])
 if(pose!=='diri')return p
 if(d.tilt){p.kep[0]+=d.tilt;p.dada[0]+=d.tilt*.4}
 switch(id){
  case 'culun':return {...p,tL:[-.34,-.61,.52],tR:[-.29,-.73,.40],dL:[-.7,.6,.28],jR:'santai'}
  case 'bangkit':return {...p,jL:'kepal',tL:[.24,-.70,.56],dL:[-.13,.74,.46]}
  case 'latihan':return {...POSE.siaga,kep:[-9,31,0]}
  case 'petarung':return {...POSE.siaga,kep:[-8,35,-5],tL:[.2,-.53,.78],tR:[.23,-.66,.6]}
  case 'jagoan':return {...p,jL:'buka',tL:[.24,-.48,.69],dL:[.1,.7,.55],kep:[-5,-6,-6]}
  case 'titan':return {...p,jL:'kepal',tL:[.34,-.89,.15],tR:[.34,-.89,.15]}
  case 'benteng':return {...p,jL:'kepal',dL:[-.4,.32,.74],dR:[-.4,.32,.74],tL:[.3,-.73,.53],tR:[.3,-.73,.53]}
  case 'bos':return {...p,tL:[.06,-.68,-.54],tR:[.06,-.68,-.54],dL:[-.5,-.4,-.7],dR:[-.5,-.4,-.7],kep:[-6,8,-6]}
  case 'jarum':return {...p,kep:[4,6,11],jR:'buka',tR:[.37,-.72,.38]}
  default:return p
 }
}
