import {sample} from '../mesin/duel.js'
let worst=0
for(let k=0;k<960;k++){
 const t=k/4,{a,b}=sample(t)
 const err=Math.max(...Object.values(a.j.errors),...Object.values(b.j.errors))
 worst=Math.max(err,worst)
 if(err>.01&&k%4===0)console.log(t,a.j.errors,b.j.errors)
}
console.log('max',worst)
if(!(worst<.01))throw Error('IK out of range')
