// Probes raise review flags. Never substitute them for playback.
import {point} from './duel.js'
import {centre,sole} from './rush.js'
import {V} from './pahat.js'
export function inspect(samples){
 const flags=[]
 let prev=null,pose='',repeat=0,shot=-1,held=0
 for(const r of samples){
  const {a,b,f,cut,visible=true,alpha=0,attack=false,gap=Infinity,audio=null}=r
  const flag=type=>flags.push({f,type})
  if(attack&&gap>.05)flag('miss')
  if(attack&&(audio===null||Math.abs(f-audio)>1))flag('sound')
  if(centre(a).distanceTo(centre(b))<.48*(a.j.K.kp+b.j.K.kp))flag('heads')
  if(!visible||alpha>.65)flag('visibility')
  const key=[a,b].flatMap(w=>['wrL','wrR','knL','knR'].flatMap(k=>w.j[k].toArray().map(v=>v.toFixed(2)))).join(',')
  repeat=key===pose?repeat+1:0;pose=key
  held=cut===shot?held+1:0;shot=cut
  if(repeat===9)flag('pose')
  if(held===48)flag('camera')
  for(const id of ['a','b']){
   const w=r[id],feet=['L','R'].map(c=>sole(w,c))
   if(Math.min(...feet.map(v=>v.y))<-.04)flag('floor')
   if(!w.air&&Math.min(...feet.map(v=>v.y))>.08&&Math.abs(w.roll)<.2)flag('floating')
   if(prev&&f===prev.f+1&&prev.cut===cut&&!w.air&&!prev[id].air&&!w.sprint&&feet.every((p,j)=>p.y<.03&&p.distanceTo(sole(prev[id],j?'R':'L'))>.17))flag('slide')
  }
  prev=r
 }
 return flags
}
