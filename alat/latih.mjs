import {chrome,J} from './_umum.mjs'
const [id='hero',target='rival',name='jab',weapon='',response='block',hand='R',t,variant]=process.argv.slice(2)
const params=new URLSearchParams({m:'latih',out:[id,target,name,weapon,hand,variant||'base',t??'peak'].join('-'),id,target,name,weapon,response,hand})
if(variant)params.set('variant',variant)
if(t!==undefined&&t!=='peak')params.set('t',t)
await chrome(params.toString(),J('latih'))
