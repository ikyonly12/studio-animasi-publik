// Lock the supporting ankle in world XZ. Step the free foot on an arc.
// Segments are landing choices. Airborne ranges retain authored leg poses.
import {sm,V} from './pahat.js'
const segments={
 rival:[[20,30,2.25,1.97],[65,74,1.97,2.48],[74,77,2.16,1.51],[77,81,1.51,2.37],[81,83,2.37,3.01],[83,93,3.01,3.74],[95,105,3.74,3.38],[107,116,3.38,3.03],[116,125,3.03,2.81],[131,134,2.81,1.985],[134,137,1.985,1.16],[141,146,1.16,1.985],[146,151,1.985,2.81],[175,182,6.63,6.94]],
 hero:[[52,66,-1.65,-1.734],[66,86,-1.734,-2.26],[95,102,-2.26,-2.62],[107,117,-2.62,-3.68],[118,123,-3.68,-2.65],[123,128,-2.65,-1.62],[169,184,-.918,-.71]]
}
export function plant(f,actor,P,K){
 const row=segments[actor.id].find(([a,b])=>f>=a&&f<=b)
 if(!row)return
 const [a,b,x0,x1]=row,u=(f-a)/(b-a),span=K.paha+K.betis
 const first=(x1-x0)*Math.sin(actor.yaw)>0?'L':'R'
 for(const c of ['L','R']){
  const local=P['k'+c],step=c===first?sm(0,.5,u):sm(.5,1,u)
  const lift=Math.min(.17,Math.abs(x1-x0)*.36)
  const dx=(x0+(x1-x0)*step-actor.x)/span
  local[0]+=dx*Math.cos(actor.yaw)*(c==='L'?1:-1)
  local[2]+=dx*Math.sin(actor.yaw)
  local[1]+=lift*Math.sin(Math.PI*step)
 }
}
