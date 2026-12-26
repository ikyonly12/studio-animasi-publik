import * as THREE from 'three';
import * as K from './koreo.js';
import {V,noise,clamp,sm} from './rig.js';
const q=new URLSearchParams(location.search),name=q.get('klip'),W=+(q.get('w')||720),H=Math.round(W*16/9),SUB=+(q.get('sub')||4);
const post=(p,b)=>fetch(p,{method:'POST',body:b});
addEventListener('error',e=>post('/log','ERR '+e.message+' '+(e.filename||'')+':'+e.lineno));addEventListener('unhandledrejection',e=>post('/log','REJ '+(e.reason?.stack||e.reason)));
const look=(await import(`./gaya-${q.get('gaya')||name}.js`)).default;
const c=K[name](look.badan||{}),fr=K.jadwal(c);
const cv=document.createElement('canvas');cv.width=W;cv.height=H;document.body.append(cv);
const r=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);
const cam=new THREE.PerspectiveCamera(40,W/H,.05,200);
const ctx={THREE,r,W,H,c,fr,cam,SUB,K};await look.init(ctx);
function setCam(f,t){const s=K.kamera(c,t);let sh=V(),ro=0;for(const h of c.hits){const hv=h.v??=K.vOf(fr,h.t)+1/24,d=f.v-hv;if(d<-.001||d>.9)continue;const a=h.pow*Math.exp(-6.5*d)*.055;sh.add(V(noise(f.v*23,1),noise(f.v*26,2)*1.2,0).multiplyScalar(a));ro+=noise(f.v*21,3)*a*26}
 for(const h of[...c.falls,...(c.crash?[c.crash]:[])]){const d=f.v-(h.v??=K.vOf(fr,h.t));if(d>=0&&d<.7)sh.y+=noise(f.v*25,5)*.06*Math.exp(-7*d)}
 cam.position.copy(s.p).add(sh);cam.up.set(0,1,0);cam.fov=s.f;cam.updateProjectionMatrix();cam.lookAt(s.l.clone().add(sh.multiplyScalar(.5)));cam.rotateZ(s.r*Math.PI/180+ro*Math.PI/180);cam.updateMatrixWorld();return s}
let last=null;
function solveAll(f,t){return c.F.map(F=>{const o=F.solve(t);if(f.hold&&f.h.B===F&&!f.h.block){const a=.022*f.h.pow*(f.hold%2?1:-1)/(1+f.hold*.35);const d=V(...f.h.dir).multiplyScalar(a);for(const k in o)if(o[k].p)o[k].p.add(d)}return o})}
function frame(i,draw){let f=fr[i];if(look.dua&&!f.hold&&i>0&&!fr[i-1].hold&&i%2)f={...f,a:fr[i-1].a,b:fr[i-1].b};const N=draw&&!f.hold?(look.sub??SUB):1;for(let j=0;j<N;j++){const t=f.a+(f.b-f.a)*.55*(N>1?j/N:0);const S=solveAll(f,t),s=setCam(f,t),dt=last==null?1/24:Math.max(0,t-last);last=t;look.step({...ctx,f,i,t,dt,S,j,N,shot:s});if(draw)look.draw({...ctx,f,i,t,dt,S,j,N,shot:s})}if(draw)look.finish?.({...ctx,f,i,t:f.a})}
const blob=(e,ty,ql)=>new Promise(z=>e.toBlob(z,ty,ql));
const pre=look.stateful?0:30; // pemanasan kain untuk potongan di tengah
const ev=()=>JSON.stringify({dur:fr.length/24,hits:c.hits.map(h=>({v:K.vOf(fr,h.t)+1/24,pow:h.pow,limb:h.limb,part:h.part,block:!!h.block,clash:!!h.clash,final:!!h.final})),steps:c.steps.map(s=>({v:K.vOf(fr,s.t),k:c.F.indexOf(s.F)})),falls:c.falls.map(s=>K.vOf(fr,s.t)),crash:c.crash?K.vOf(fr,c.crash.t):null,miss:(c.miss||[]).map(s=>K.vOf(fr,s.t)),slow:c.slow.map(s=>[K.vOf(fr,s.a),K.vOf(fr,s.b)])});
await post(`/save/${name}.json`,ev());
if(q.get('mode')=='sheet'){const n=+(q.get('n')||24),col=+(q.get('col')||8),a=+(q.get('a')||0),b=+(q.get('b')||fr.length),sw=+(q.get('sw')||240),sh=Math.round(sw*16/9),o=document.createElement('canvas');o.width=sw*col;o.height=sh*Math.ceil(n/col);const g=o.getContext('2d');const want=[...Array(n)].map((_,k)=>Math.min(fr.length-1,Math.round(a+(b-a-1)*k/Math.max(1,n-1))));let done=0;
 for(let i=Math.max(0,look.stateful?0:a-pre);i<=want[n-1];i++){const w=want.includes(i);frame(i,w);if(w)want.forEach((z,k)=>{if(z==i){g.drawImage(cv,(k%col)*sw,Math.floor(k/col)*sh,sw,sh);g.fillStyle='#fff';g.font='14px sans-serif';g.fillText(i+' t'+fr[i].a.toFixed(2)+(fr[i].hold?' HIT':''),(k%col)*sw+4,Math.floor(k/col)*sh+14)}})}
 await post(`/save/${q.get('out')||name+'-sheet'}.jpg`,await blob(o,'image/jpeg',.88));
}else{const sh=+(q.get('shard')||0),of=+(q.get('of')||1),a=Math.floor(fr.length*sh/of),b=Math.floor(fr.length*(sh+1)/of);
 for(let i=Math.max(0,look.stateful?0:a-pre);i<b;i++){frame(i,i>=a);if(i>=a)await post(`/save/frames/${name}/${String(i).padStart(4,'0')}.jpg`,await blob(cv,'image/jpeg',.95))}}
await post('/done','ok');
