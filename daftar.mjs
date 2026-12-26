// Pembagian 40 shard, klip berat dapat lebih banyak.
import fs from 'node:fs';
const uji=(process.env.PESAN||'').includes('[uji]'),B={bara:10,porselen:11,badai:9,gerhana:7,arkade:3},o=[];
for(const[klip,of]of Object.entries(B))if(uji)o.push({klip,shard:0,of:1});else for(let shard=0;shard<of;shard++)o.push({klip,shard,of});
fs.appendFileSync(process.env.GITHUB_OUTPUT,`daftar=${JSON.stringify(o)}\nuji=${uji}\n`);
