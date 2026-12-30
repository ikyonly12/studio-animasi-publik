import {hops} from '../mesin/langkah.js'
import {sample} from '../mesin/duel.js'
console.log(JSON.stringify(hops.map(([a,b])=>[a,b,sample(a).a.x/7,sample(b).a.x/7])))
