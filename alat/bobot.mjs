import {specs,profile} from '../mesin/bobot.js'
import {compile} from '../mesin/combat.js'
const [name='hammer',json='{}',id='hero']=process.argv.slice(2)
const dimensions=JSON.parse(json),tool=profile(name,dimensions)
const a=specs[name]?compile({id,weapon:name,name:'swing',dimensions}):null
console.log(JSON.stringify({name,id,tool,timing:a&&{wind:a.start,drive:a.impact-a.start,freeze:a.freeze,recovery:a.finish-a.impact-a.freeze,total:a.finish}},null,2))
