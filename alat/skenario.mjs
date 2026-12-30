import fs from 'node:fs'
import {plan} from '../mesin/showrunner.js'
const f=process.argv[2]
if(!f)throw Error('node alat/skenario.mjs skenario.json')
const result=plan(JSON.parse(fs.readFileSync(f)))
console.log(JSON.stringify(result,null,2))
