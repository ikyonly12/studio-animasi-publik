import * as THREE from './three/three.module.js';
const q=new URLSearchParams(location.search),post=(p,b)=>fetch(p,{method:'POST',body:b});
addEventListener('error',e=>post('/log','ERR '+e.message+' '+(e.filename||'')+':'+e.lineno));addEventListener('unhandledrejection',e=>post('/log','REJ '+(e.reason?.stack||e.reason)));
const mod=await import(`./${q.get('m')}.js`);const cv=await mod.default(q,THREE);
if(cv){const b=await new Promise(z=>cv.toBlob(z,'image/jpeg',.93));await post(`/save/${q.get('out')||q.get('m')}.jpg`,b);}await post('/done','ok');
