// node uji-tembus.mjs 30,60 -> titik yang menembus lapisan di luarnya, tangan masuk badan, badan masuk badan lawan (satuan tinggi kepala)
import {laga,cerita} from './laga.js';import {badan3} from './badan3.js';import {garderob} from './tarung.js';import fs from 'node:fs';
const F=(process.argv[2]||'30').split(',').map(Number),H=[];
const min=(O,x,y,z)=>{let m=9;for(const o of O){if(x<o.lo[0]-.3||y<o.lo[1]-.3||z<o.lo[2]-.3||x>o.hi[0]+.3||y>o.hi[1]+.3||z>o.hi[2]+.3)continue;const e=o.d(x,y,z);if(e<m)m=e}return m};
for(const f of F){const t=cerita(f/24),L=laga(t),g=garderob(L,t),R={};for(const n of['RAKA','BIMA'])R[n]=badan3(L.J[n],{...g[n],vox:.026});
 for(const n of['RAKA','BIMA']){const{bagian,info,j}=R[n],w=R[n=='RAKA'?'BIMA':'RAKA'],k=j.s/w.j.s,P=q=>bagian.find(b=>b[0]==q)?.[1].attributes.position.array||[];
  const hit=(nm,arr,fn,q)=>{let c=0,m=0,N=0;for(let i=0;i<arr.length;i+=9){N++;const e=fn(arr[i],arr[i+1],arr[i+2]);if(e>0){c++;m=Math.max(m,e)}}H.push({f,n,nm,c,N,m:+m.toFixed(3),q})};
  const ck=j.cubit||[],jauh=(x,y,z)=>ck.every(q=>Math.hypot(x-q.x,y-q.y,z-q.z)>.7),iq=j.qp.clone().invert(),v=j.pel.clone(),dekatPinggul=(x,y,z)=>['L','R'].every(c=>{const d=j['kn'+c].clone().sub(j['hp'+c]);return v.set(x,y,z).sub(j['hp'+c]).dot(d)/d.lengthSq()<.24}),atasUjung=(x,y,z)=>dekatPinggul(x,y,z)&&v.set(x,y,z).sub(j.pel).applyQuaternion(iq).y>-.25;
  const kb=info.kaosOps.filter(o=>!o.op).slice(0,9);
  hit('kaos keluar jaket',P('kaos'),(x,y,z)=>jauh(x,y,z)?min(info.luar,x,y,z)-.012:-1);
  hit('kulit keluar kaos',P('kulit'),(x,y,z)=>min(kb,x,y,z)-.015);
  hit('celana keluar jaket',P('celana'),(x,y,z)=>atasUjung(x,y,z)?min(info.luar,x,y,z)-.012:-1);
  for(const c of['L','R']){hit('lengan masuk badan sendiri',P('lengan'+c),(x,y,z)=>-.10-min(info.luar,x,y,z));hit('tangan masuk badan sendiri',P('tangan'+c),(x,y,z)=>-.06-min(info.luar,x,y,z))}
  for(const q of['jaket','celana','lenganL','lenganR'])hit('badan masuk badan lawan',P(q),(x,y,z)=>{const e=-.05-min(w.info.luar,x*k,y*k,z*k);return e>0?Math.min(e,min(g[n=='RAKA'?'BIMA':'RAKA'].tekan,x*k,y*k,z*k)+.0):e},q);
  const tk=g[n].tekan||[];for(const q of['kaos','jaket','celana'])if(tk.length)hit('tangan lawan tembus kain',P(q),(x,y,z)=>-.03-min(tk,x,y,z))}}
fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/tembus-'+F[0]+'.json',JSON.stringify(H));
const S={};for(const h of H){const s=S[h.nm]??={titik:0,dari:0,maks:0,di:''};s.titik+=h.c;s.dari+=h.N;if(h.m>s.maks){s.maks=h.m;s.di=h.n+' f'+h.f+' '+(h.q||'')}}console.table(S);for(const h of H)if(h.c>5)console.log(h.f,h.n,h.nm,h.q||'',h.c,h.m);
