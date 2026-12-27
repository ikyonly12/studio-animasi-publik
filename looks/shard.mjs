// node shard.mjs K -> parameter render untuk shard ini. 0..36 klip, 37..39 pembanding kuas menempel layar
const k=+process.argv[2],a=[];if(k<37){for(let p=k;p<48;p+=37)a.push(p*2,p*2+1);console.log(`bingkai=${a}`)}else console.log(`bingkai=${[24+(k-37)*4,26+(k-37)*4]}&lama=1&awalan=l`);
