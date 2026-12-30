import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const [run='review',dir='rush240']=process.argv.slice(2)
const check=()=>execFileSync(process.execPath,['alat/muse.mjs',run,'lintas',dir],{stdio:'inherit'})
check()
const qc=()=>JSON.parse(fs.readFileSync(run+'/QC.json'))
const todo=qc().pending
if(todo.length)execFileSync(process.execPath,['alat/fight.mjs',dir,todo.join(','),'rush=1&w=540&v=1.78&ss=1'],{stdio:'inherit'})
check()
if(qc().pending.length)throw Error('Incomplete render')
execFileSync(process.execPath,['alat/tes-rush.mjs',dir],{stdio:'inherit'})
