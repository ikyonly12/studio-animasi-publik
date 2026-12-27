// node shard.mjs K -> frame untuk shard K dari 40
const k=+process.argv[2],a=[];for(let p=k;p<48;p+=40)a.push(p*2,p*2+1);console.log(`bingkai=${a}`);
