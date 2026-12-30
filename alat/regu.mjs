import {chrome,J} from './_umum.mjs'
const q=new URLSearchParams(process.argv[2]||'n=3&t=30&power=lightning')
q.set('m','panggung');q.set('out',process.argv[3]||'formation')
await chrome(q.toString(),J('regu'))
