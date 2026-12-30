import {chain,decide} from './taktik.js'
import {actors} from './combat.js'
import {V,clamp,sm} from './pahat.js'
import {fighter} from './director.js'
import {stock,spec} from './arsenal.js'
import {selectStrike} from './kombo.js'
export function episode({goal,conflict,hero='hero',rival='rival',weapon='hammer',history=[],frames=240,ending='hook',sacrifice=null}){
 if(!goal||!conflict||hero===rival||frames<180)throw Error('Need goal, conflict, distinct actors, 180+ frames')
 const A=fighter(hero),B=fighter(rival,weapon)
 const past=history.flatMap(x=>x.events||[]),recent=past.filter(x=>x.actor===rival).map(x=>x.variant).filter(Boolean)
 const next=()=>{const v=stock[weapon]?spec(weapon).moves.find(m=>!recent.slice(-2).includes(m)):selectStrike({weapon,history:recent});recent.push(v);return v}
 const first=next(),second=next()
 const last=history.at(-1)
 const opening=last?.ending==='hook'?actors[hero].counter:'dash'
 const beats=[
 [0,'hook',hero,opening,'ground',goal],
 [.11,'advantage',hero,'jab','shoulder',conflict],
 [.2,'reversal',rival,'grapple','snap','trap'],
 [.24,'release',rival,'frontkick','ground','body contact'],[.29,'falseWin',hero,'recover','follow','separate'],
 [.37,'discovery',hero,'wall','low','use momentum'],
 [.44,'bait',rival,'feint','dutch',first],
 [.5,'reveal',rival,'swing','high',first],
 [.6,'escalation',rival,'swing','rotate',second],
 [.69,'desperate',hero,'recover','breathe','last chance'],
 [.75,sacrifice?'sacrifice':'awaken',hero,'block','orbit',sacrifice||actors[hero].power],
 [.81,'setup',rival,'swing','weapon',next()],
 [.87,'counter',hero,actors[hero].counter,'match',goal],
 [.93,ending==='hook'?'cliffhanger':'payoff',hero,ending==='hook'?'feint':'slam','crash',goal],
 [.97,'aftermath',rival,'recover','rack',conflict]]
 const events=beats.map(([u,beat,actor,name,view,intent],i)=>({beat,actor,name,view,intent,frame:Math.round(u*frames),end:Math.round((beats[i+1]?.[0]??1)*frames),variant:name==='swing'?intent:null}))
 return {goal,conflict,events,ending,previous:last?.goal,exchange:chain(B,A,4,{history:past,defense:['dodge','dodge','perfect','none']})}
}
// Timed staging instructions and spatial targets for team editing.
export function assist(mode,a,b,enemy,t){
 const u=clamp(t/18),p=sm(0,.51,u),q=sm(.51,1,u),v=4*u*(1-u)
 const A=a.clone(),B=b.clone(),E=enemy.clone()
 const side=enemy.clone().sub(a).normalize().cross(V(0,1,0))
 switch(mode){
 case 'rescue':B.lerp(a,p).addScaledVector(side,.7*p);A.addScaledVector(side,3*q);break
 case 'launch':B.lerp(a,p);A.lerp(enemy,q*.68);A.y+=v*3.5;break
 case 'dodge':A.addScaledVector(side,3*p);B.lerp(a,p*.75).addScaledVector(side,v);break
 case 'tag':A.lerp(b,p).addScaledVector(side,v);B.lerp(a,p).addScaledVector(side,-v);break
 case 'pincer':A.lerp(enemy,p).addScaledVector(side,2.1*p);B.lerp(enemy,p).addScaledVector(side,-2.1*p);E.y+=4*q*(1-q);break
 case 'combo':A.lerp(enemy,.6*p*(1-q));B.lerp(enemy,.6*q);E.addScaledVector(side,v);break
 default:throw Error('assist')
 }
 return {A,B,E}
}
export function retime(u,type='ramp'){
 if(type==='bullet')return u<.25?1.9*u:u>.75?.525+1.9*(u-.75):.475+.1*(u-.25)
 return u+.115*Math.sin(u*Math.PI*2)
}
