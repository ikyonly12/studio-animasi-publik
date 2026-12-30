import {chrome,J} from './_umum.mjs'
const tests=[['C',82],['F',0],['G',14],['E',20]]
await Promise.all([0,1].map(async i=>{for(let j=i;j<4;j+=2){const [key,t]=tests[j];await chrome('m=proof&case='+key+'&frame='+t+'&out='+key,J('proof'))}}))
