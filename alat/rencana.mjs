import {plan} from '../mesin/rencana.js'
import fs from 'node:fs'
const d=plan(process.argv[2]&&process.argv[2]!=='-'?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):{})
console.log(JSON.stringify({frames:d.frames,actions:d.segments.map(s=>({actor:s.event.actor,move:s.event.name,at:s.hit,outcome:s.event.outcome,contact:s.ok,reaction:s.result.cue,air:s.result.airborne}))},null,2))
if(process.argv[3]){
 const {chrome,J}=await import('./_umum.mjs')
 const input=process.argv[2]==='-'?'{}':fs.readFileSync(process.argv[2],'utf8')
 for(const t of process.argv[3].split(','))await chrome(new URLSearchParams({m:'previz',out:'pose-'+t,t,input}).toString(),J('blocking'))
}
