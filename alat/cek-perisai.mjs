import {sample,weapon,point} from '../mesin/duel.js'
import {tangan} from '../mesin/bagian.js'
import {jala,V} from '../mesin/pahat.js'
for(let f=89;f<=110;f++){
 const s=sample(f),j=s.a.j,{tip,dir}=weapon(f)
 const g=jala(tangan(j,'R',j.K.tangan,{gemuk:1.12,jari:3}).map(o=>({...o,k:(o.k||.03)*1.6})),.017*1.78,{blok:8})
 let min=10
 for(let i=0;i<g.attributes.position.count;i++){
  const v=point(s.a,V().fromBufferAttribute(g.attributes.position,i)).sub(tip)
  const x=Math.abs(v.x*dir.y-v.y*dir.x),r=Math.hypot(v.dot(dir),v.z)
  min=Math.min(min,Math.max(x-.335,Math.abs(v.dot(dir))-.305,Math.abs(v.z)-.315),Math.max(Math.abs(x-.32)-.1175,r-.408),Math.max(Math.abs(x-.52)-.055,r-.4),Math.max(Math.abs(x-.61)-.0475,r-.362))
 }
 if(min<-.003||([93,94,95,105,106,107].includes(f)&&Math.abs(min)>.005))throw Error("contact "+f+" "+min)
 console.log(f,min.toFixed(4))
}
