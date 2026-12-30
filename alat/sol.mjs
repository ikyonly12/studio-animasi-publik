import {sample,point} from '../mesin/duel.js'
import {V} from '../mesin/pahat.js'
export function sole(w,c){
 const j=w.j,K=j.K
 return Math.min(...[-.32,.35,.74].map(z=>point(w,V(0,-K.mata+K.sepatu*.072*Math.max(0,z-.35),z*K.sepatu).applyQuaternion(j['qf'+c]).add(j['an'+c])).y))
}
