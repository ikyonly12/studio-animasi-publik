import {hits} from '../mesin/reaksi.js'
console.log(JSON.stringify(hits.map(({n,f,force,base,dir})=>({n,f,force,x:base.x,dir}))))
