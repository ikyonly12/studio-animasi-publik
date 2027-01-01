import {spawnSync} from 'node:child_process'
const r=spawnSync('python3',['alat/produce.py',...process.argv.slice(2)],{stdio:'inherit'})
process.exit(r.status??1)
