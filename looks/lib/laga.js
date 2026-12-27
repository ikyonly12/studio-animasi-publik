// Koreografi: rangka dua petarung dalam ruang laga (x = sumbu serang, y atas, z samping). Murni hitungan, tanpa gambar.
import * as THREE from 'three';
import {V,clamp,lerp,sm} from './pahat.js';
const D=Math.PI/180,qe=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x*D,y*D,z*D,'YXZ')),up=(q,x,y,z)=>V(x,y,z).applyQuaternion(q);
export function ik(a,t,l1,l2,pole){const d=t.clone().sub(a);const L0=d.length(),L=clamp(L0,Math.abs(l1-l2)+.05,(l1+l2)*.997);d.normalize();const c=(l1*l1+L*L-l2*l2)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-c*c)),p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.length()<.02)p.set(0,1,0).addScaledVector(d,-d.y);p.normalize();return{m:a.clone().addScaledVector(d,c).addScaledVector(p,h),e:a.clone().addScaledVector(d,L),kurang:L0-L}}
// rangka dari pose P dalam satuan tokoh (dunia dibagi s)
export function rk(P,B,s,arah){const g=B.kaki,j={B,s};j.pel=V(P.pel[0]/s,P.pel[1]*3.72*g,P.pel[2]/s);j.qp=qe(0,arah,0).multiply(qe(P.put[0],P.put[1],P.put[2]));j.qd=j.qp.clone().multiply(qe(...P.dada));
 j.pin=j.pel.clone().add(up(j.qp.clone().slerp(j.qd,.35),0,.72,.02));j.dad=j.pin.clone().add(up(j.qd,0,.85,.03));j.leh=j.dad.clone().add(up(j.qd,0,.82,-.12));j.qk=j.qd.clone().multiply(qe(...P.kep));const ql=j.qd.clone().slerp(j.qk,.4);j.dagu=j.leh.clone().add(up(ql,0,B.jenjang??.07,.06)).add(up(j.qk,0,0,.1));
 for(const[c,x]of[['L',1],['R',-1]]){j['sh'+c]=j.leh.clone().add(up(j.qd,x*.74*B.bahu,-.35+(B.naik??.09),0));j['tg'+c]=j['sh'+c].clone().add(up(j.qd,...P['t'+c]));j['po'+c]=up(j.qd,...(P['s'+c]||[x*.7,-.7,-.5]));
  const F=P['k'+c],yw=qe(0,arah+(F[3]||0),0);j['qf'+c]=yw.clone().multiply(qe(F[4]||0,0,0));
  // kaki berputar di bola kaki saat tumit naik
  const an=V(F[0]/s,.30+F[1]/s,F[2]/s);if(F[4]>0){const b=V(0,-.27,.45);an.add(b.clone().applyQuaternion(yw)).sub(b.clone().applyQuaternion(j['qf'+c]))}
  const hp=j.pel.clone().add(up(j.qp,x*.33,-.06,0)),pole=up(j.qp,x*.15,0,1).add(up(yw,0,0,.5)),n=ik(hp,an,1.8*g,1.72*g,pole);j['hp'+c]=hp;j['kn'+c]=n.m;j['an'+c]=n.e;j['krg'+c]=n.kurang}
 lengan(j);j.T=(q,o,x,y,z)=>{const v=o.clone().add(up(q,x,y,z));return[v.x,v.y,v.z]};return j}
export function lengan(j,c0){for(const c of c0||['L','R']){const k=ik(j['sh'+c],j['tg'+c],1.36,1.2,j['po'+c]);j['el'+c]=k.m;j['wr'+c]=k.e;j['krgT'+c]=k.kurang}}
// kapsul tubuh untuk tabrakan, satuan dunia
export const kapsul=j=>{const s=j.s,b=j.B.tebal,W=v=>v.clone().multiplyScalar(s),k=j.B.kepala;return[{n:'dada',a:W(j.pin),b:W(j.leh.clone().add(up(j.qd,0,-.55,.02))),r:.56*b*s},{n:'panggul',a:W(j.pel),b:W(j.pin),r:.48*b*s},{n:'kepala',a:W(j.dagu.clone().add(up(j.qk,0,.28*k,-.02))),b:W(j.dagu.clone().add(up(j.qk,0,.62*k,-.06))),r:.37*k*s},{n:'pahaL',a:W(j.hpL),b:W(j.knL),r:.30*b*s},{n:'pahaR',a:W(j.hpR),b:W(j.knR),r:.30*b*s}]};
const dekat=(p,k)=>{const d=k.b.clone().sub(k.a),u=clamp(p.clone().sub(k.a).dot(d)/d.lengthSq()),q=k.a.clone().addScaledVector(d,u),v=p.clone().sub(q),l=v.length();return{l,v:l>1e-4?v.divideScalar(l):V(0,0,1)}};
// titik tempel di tubuh, dalam satuan dunia: {p, n keluar}
export const titik=(j,n)=>{const s=j.s,b=j.B.tebal,k=j.B.kepala,W=(q,o,x,y,z)=>o.clone().add(up(q,x,y,z)).multiplyScalar(s);
 if(n=='kerah')return W(j.qd,j.leh,.10,-.42,.40*b);if(n=='perut')return W(j.qd,j.pin,.0,.18,.36*b);if(n=='pipiL')return W(j.qk,j.dagu,.20*k,.27*k,.17*k);if(n=='rusukR')return W(j.qd,j.pin,-.40*b,.28,.16*b);if(n=='ulu')return W(j.qd,j.leh,0,-.86,.40*b);if(n=='dagu')return W(j.qk,j.dagu,.02,.03*k,.20*k);if(n=='wrL'||n=='wrR')return j['wr'+n[2]].clone().lerp(j['el'+n[2]],.22).multiplyScalar(s)};
// ---- jalur kunci: tiap bidang diinterpolasi sendiri
// kecepatan ikut bersambung melewati tiap kunci. a = tiba kencang (pukulan), d = lepas kencang lalu melambat, l/s = mengalir
const jalur=K=>{for(let i=1;i<K.length;i++)if(!(K[i][0]>K[i-1][0]))throw Error('kunci pose kembar/terbalik di t='+K[i][0]);const F={};for(const[t,e,o]of K)for(const k in o)(F[k]??=[]).push([t,e,o[k]]);
 const R={};for(const k in F){const L=F[k];if(typeof L[0][2]=='string'){R[k]=L;continue}const n=L.length,D=Math.max(...L.map(l=>l[2].length)),sek=(i,m)=>((L[i+1][2][m]??0)-(L[i][2][m]??0))/(L[i+1][0]-L[i][0]);
  const m0=[],m1=[];for(let i=0;i<n;i++){const h=[];for(let m=0;m<D;m++){if(!i||i==n-1){h.push(0);continue}const a=sek(i-1,m),b=sek(i,m);if(a*b<=0){h.push(0);continue}const w1=2*(L[i+1][0]-L[i][0])+(L[i][0]-L[i-1][0]),w2=(L[i+1][0]-L[i][0])+2*(L[i][0]-L[i-1][0]);h.push((w1+w2)/(w1/a+w2/b))}m0.push(h);m1.push(h)}
  R[k]={L,D,sek,m0}}
 return(t,geser={})=>{const P={};for(const k in R){const q=R[k];if(Array.isArray(q)){let i=0;while(i<q.length-1&&q[i+1][0]<=t)i++;P[k]=q[i][2];continue}
  const{L,D,sek,m0}=q,u0=t+(geser[k]||0);let i=0;while(i<L.length-1&&L[i+1][0]<=u0)i++;const a=L[i],b=L[i+1];if(!b||u0<=a[0]){P[k]=Array.from({length:D},(_,m)=>a[2][m]??0);continue}
  const h=b[0]-a[0],u=(u0-a[0])/h,u2=u*u,u3=u2*u;P[k]=Array.from({length:D},(_,m)=>{const p=a[2][m]??0,z=b[2][m]??0,c=sek(i,m),v0=b[1]=='d'?2.3*c:b[1]=='a'?Math.min(1,.5)*m0[i][m]:m0[i][m],v1=b[1]=='a'?1.8*c:m0[i+1][m];return(2*u3-3*u2+1)*p+(u3-2*u2+u)*h*v0+(3*u2-2*u3)*z+(u3-u2)*h*v1})}return P}};
const TJ={tL:[-.15,-.40,1.25],tR:[.15,-.50,1.1],sL:[.6,-1,-.1],sR:[-.6,-1,-.1]};
export const RAKA=[
 [0,'s',{pel:[-1.75,.965,0],put:[4,0,0],dada:[6,0,0],kep:[-12,0,0],tL:[.4,-2.05,.35],tR:[-.4,-2.05,.35],sL:[.7,0,-1],sR:[-.7,0,-1],kL:[-1.1,0,-.45,8,0],kR:[-2.5,0,.5,-32,0],jL:'kepal',jR:'kepal'}],
 [0.52,'s',{pel:[-1.76,.965,0],dada:[2,0,0],kep:[-10,0,0],kL:[-1.1,0,-.45,8,0],kR:[-2.5,0,.5,-32,0],tL:[.4,-2.05,.35],tR:[-.4,-2.05,.35]}],
 [0.64,'d',{pel:[-1.62,.98,0],dada:[14,0,-3],kep:[-34,0,4],tL:[.7,-1.7,.3],tR:[-.7,-1.7,.2]}],
 [0.98,'s',{pel:[-1.4,1.02,0],put:[8,0,0],dada:[10,0,-3],kep:[-24,0,3],kL:[-1.05,.02,-.42,4,32],kR:[-2.2,.02,.45,-22,40],tL:[-.3,-.6,1.3],sL:[1.2,-.35,.1],tR:[-.45,-1.75,.55],jL:'genggam'}],
 [1.5,'s',{pel:[-1.4,1.015,0],put:[8,0,0],dada:[11,-4,-3],kep:[-24,2,3],kL:[-1.05,.02,-.42,4,32],kR:[-2.2,.02,.45,-22,40],tL:[-.3,-.6,1.3],tR:[-.45,-1.75,.55],sR:[-.7,0,-1]}],
 [1.8,'s',{pel:[-1.95,.955,.08],put:[5,-16,0],dada:[4,-40,-6],kep:[-18,34,0],kL:[-1.25,0,-.45,10,0],kR:[-2.65,0,.6,-34,0],tR:[-1.0,-.18,-.55],sR:[-1,-.1,-.7],tL:[-.3,-.6,1.3]}],
 [1.93,'a',{pel:[-1.62,1.0,-.02],put:[9,22,0],dada:[9,42,8],kep:[-14,-44,0],kL:[-1.25,0,-.45,10,0],kR:[-2.65,0,.6,-10,38],tR:[.35,.45,2.0],sR:[-1,-.15,-.2],jL:'kepal'}],
 [2.18,'d',{pel:[-1.3,.92,-.05],put:[13,34,0],dada:[16,52,10],kep:[-10,-50,0],tR:[.45,.05,2.1],tL:[.2,-.9,.8],sL:[.8,-.6,-.6],sR:[-.8,.1,.6]}],
 [2.7,'s',{pel:[-.95,.92,0],put:[5,-4,0],dada:[12,-10,0],kep:[-14,12,0],kL:[-.5,0,-.5,8,0],kR:[-2.0,0,.6,-30,10],...TJ}],
 [3.02,'s',{pel:[-1.0,.92,0],put:[4,-4,0],dada:[8,-12,0],kep:[-14,14,0],kL:[-.5,0,-.5,8,0],kR:[-2.0,0,.6,-30,10],tL:[-.15,-.40,1.25],tR:[.15,-.50,1.1],sL:[.6,-1,-.1],sR:[-.6,-1,-.1]}],
 [3.22,'d',{pel:[-1.62,.90,.05],put:[-8,-8,0],dada:[-20,-12,-6],kep:[-2,8,8],kR:[-2.35,0,.62,-30,8],tL:[-.05,-.35,1.0],tR:[.05,-.35,.95]}],
 [3.4,'s',{pel:[-1.55,.89,.05],put:[-4,-8,0],dada:[-14,-10,-4],kep:[-8,10,4]}],
 [3.8,'s',{pel:[-1.02,.92,0],put:[4,0,0],dada:[2,-6,0],kep:[-10,8,0],kL:[-.5,0,-.5,8,0],kR:[-2.0,0,.6,-30,10],tL:[.1,-.2,1.2],tR:[-.1,-.3,1.1]}],
 [3.9,'d',{pel:[-1.85,.99,0],put:[14,0,-14],dada:[30,0,-14],kep:[24,0,0],kL:[-1.1,.12,-.45,0,40],kR:[-2.3,.22,.5,-10,48],tL:[.25,-.9,1.7],tR:[-.25,-.9,1.7],sL:[.9,.2,-.4],sR:[-.9,.2,-.4],jL:'santai',jR:'santai'}],
 [4.14,'d',{pel:[-2.75,1.10,0],put:[20,0,-14],dada:[42,0,-14],kep:[14,0,0],kL:[-2.0,.65,-.45,0,46],kR:[-2.95,.85,.5,0,50],tL:[.35,-.7,1.8],tR:[-.35,-.7,1.8]}],
 [4.58,'l',{pel:[-4.0,.80,0],put:[16,6,0],dada:[34,0,0],kep:[-6,0,0],kL:[-3.1,0,-.55,6,0],kR:[-4.6,.02,.6,-14,30],tL:[1.1,-.5,.9],tR:[-1.1,-.6,.6]}],
 [5.15,'d',{pel:[-5.35,.56,0],put:[24,8,0],dada:[26,-8,0],kep:[-30,0,0],kL:[-4.45,0,-.6,14,0],kR:[-6.15,.02,.6,-16,46],tL:[.35,-1.35,1.0],tR:[-.35,-1.9,1.1],sL:[1,0,0],sR:[-1,-.1,-.4]}],
 [5.45,'s',{pel:[-5.36,.545,0],dada:[30,-8,0],kep:[-34,0,0],jL:'kepal'}],
 [5.75,'s',{pel:[-5.42,.55,0],put:[30,8,0],dada:[28,-10,0],kep:[-46,4,0],kL:[-4.45,0,-.6,14,0],kR:[-6.15,.02,.6,-16,46],tL:[.35,-1.35,1.0],tR:[-.35,-1.9,1.1],jR:'kepal'}],
 [5.9,'a',{pel:[-4.8,.74,0],put:[38,0,0],dada:[8,-22,0],kep:[-36,14,0],kL:[-4.45,0,-.5,6,30],kR:[-5.95,.35,.35,0,65],tL:[.0,-.7,1.1],tR:[-.5,-1.1,-1.0],sL:[.8,-1,-.2],sR:[-.6,0,-1]}],
 [6,'l',{pel:[-4.15,.86,0],kL:[-4.4,.25,-.4,0,60],kR:[-3.9,.75,.35,0,10]}],
 [6.11,'l',{pel:[-3.35,.85,0],put:[34,0,0],dada:[8,24,0],kep:[-34,-18,0],kL:[-4.1,.95,-.35,0,80],kR:[-2.8,0,.35,0,0],tL:[.5,-1.1,-1.0],tR:[.0,-.7,1.1],sL:[.6,0,-1],sR:[-.8,-1,-.2]}],
 [6.23,'l',{pel:[-2.6,.86,0],kL:[-2.3,.75,-.4,0,10],kR:[-2.8,.10,.35,0,45]}],
 [6.35,'l',{pel:[-2.45,.78,-.05],put:[30,0,0],dada:[14,-16,0],kep:[-30,10,0],kL:[-1.5,0,-.6,10,0],kR:[-3.1,.45,.4,0,60],tL:[-.05,-.3,1.1],tR:[-.45,-1.3,-.3]}],
 [6.54,'d',{pel:[-2.05,.56,-.22],put:[28,-6,0],dada:[34,-26,-12],kep:[-26,18,0],kL:[-1.5,0,-.6,10,0],kR:[-2.95,.02,.6,-24,40],tL:[-.1,-.2,1.05],tR:[-.5,-1.55,.15],sR:[-1,0,-.7]}],
 [6.68,'s',{pel:[-1.80,.58,-.12],put:[16,-10,0],dada:[24,-38,-12],kep:[-24,28,0],tR:[-.6,-1.7,.0],sR:[-1,-.1,-.7],tL:[-.05,-.3,1.05],kL:[-1.3,0,-.6,10,0],kR:[-2.8,0,.6,-26,28]}],
 [6.80,'a',{pel:[-1.25,.74,-.08],put:[10,12,0],dada:[12,22,6],kep:[-16,-20,0],tR:[.1,-1.0,1.7],kL:[-1.2,0,-.6,6,0],kR:[-2.5,0,.58,-12,40]}],
 [6.95,'s',{pel:[-1.36,.64,-.10],put:[14,-8,0],dada:[20,-34,-10],kep:[-26,24,0],tR:[-.55,-1.85,.1],tL:[.2,-.7,1.1]}],
 [7.1,'a',{pel:[-.80,.975,-.05],put:[2,14,0],dada:[-10,28,6],kep:[-24,-20,0],kL:[-1.1,0,-.55,6,6],kR:[-2.2,.02,.55,-8,42],tR:[.1,.9,1.6],sR:[-.8,-.6,.5],tL:[.4,-1.1,-.2],sL:[.6,0,-1]}],
 [7.28,'d',{pel:[-.75,1.05,-.05],put:[-2,22,0],dada:[-22,34,10],kep:[-14,-24,0],kL:[-1.05,.03,-.55,6,36],kR:[-2.0,.06,.5,-6,52],tR:[-.05,1.75,1.1],tL:[.6,-1.7,-.4]}],
 [7.46,'s',{pel:[-1.36,.985,0],put:[-6,12,0],dada:[12,-8,0],kep:[-8,0,0],kL:[-1.25,0,-.50,24,0],kR:[-.85,1.8,.28,0,-30],tR:[-.2,-.7,1.0],tL:[.35,-.55,1.05],sR:[-.8,-.8,-.2],sL:[.8,-.8,-.2]}],
 [7.62,'a',{pel:[-.92,1.0,0],put:[-26,8,0],dada:[18,-6,0],kep:[4,0,0],kL:[-1.25,.03,-.50,34,22],kR:[.45,3.9,.12,0,-78],tR:[-.75,-1.2,.1],tL:[.5,-.5,1.0]}],
 [7.80,'d',{pel:[-.82,1.0,0],put:[-24,8,0],kR:[1.0,3.8,.12,0,-74]}],
 [7.94,'s',{pel:[-.75,.985,0],put:[-8,6,0],kR:[-.25,1.9,.3,0,-20]}],
 [8.12,'s',{pel:[-.55,.93,0],put:[8,2,0],dada:[14,0,0],kep:[-6,0,0],kL:[-1.25,.02,-.50,20,20],kR:[.35,0,.55,-14,0],tR:[-.6,-1.4,.7],tL:[.5,-1.4,.7]}],
 [8.75,'s',{pel:[-.60,.945,0],put:[4,0,0],dada:[16,0,0],kep:[6,0,0],kL:[-1.35,0,-.50,14,0],tR:[-.52,-1.95,.45],tL:[.45,-2.0,.4],sR:[-.7,0,-1],sL:[.7,0,-1]}],
 [9.9,'s',{dada:[15,0,0],kep:[10,0,0]}],
 [10.9,'s',{pel:[-.62,.955,0],dada:[3,0,0],kep:[-6,-8,0],tR:[-.5,-2.05,.4],tL:[.42,-2.05,.35]}]];
export const BIMA=[
 [0,'s',{pel:[1.5,.965,0],put:[3,0,0],dada:[4,0,0],kep:[14,0,0],tL:[.55,-2.05,.35],tR:[-.55,-2.05,.35],sL:[.8,0,-1],sR:[-.8,0,-1],kL:[.75,0,.6,12,0],kR:[2.3,0,-.65,-30,0],jL:'kepal',jR:'kepal'}],
 [0.28,'s',{dada:[2,-16,0],pel:[1.55,.96,0],tL:[.6,-1.7,-.1]}],
 [0.53,'a',{dada:[9,20,0],kep:[12,-14,0],pel:[1.32,.95,0],tL:[-.2,-.6,2.0],jL:'genggam',sL:[1,-.5,-.1]}],
 [0.98,'s',{dada:[4,-2,0],kep:[22,0,-4],pel:[1.42,.955,0],tR:[-.65,-1.75,-.1]}],
 [1.5,'s',{dada:[6,-6,0],kep:[24,2,-5],pel:[1.38,.95,0],tR:[-.75,-1.35,-.5],kL:[.75,0,.6,12,0],kR:[2.3,0,-.65,-30,0]}],
 [1.82,'s',{dada:[4,4,0],kep:[20,2,-3]}],
 [1.93,'s',{dada:[2,20,0],kep:[12,8,-3],pel:[1.42,.95,0],tL:[.75,-1.2,.9],tR:[-.8,-1.1,-.6]}],
 [2.04,'d',{dada:[-2,-34,-8],kep:[2,-46,16],pel:[1.82,.965,-.06],tL:[.9,-1.0,.8],jL:'santai',kR:[2.35,.05,-.65,-30,20]}],
 [2.22,'l',{kR:[2.8,.38,-.68,-30,16]}],
 [2.44,'d',{pel:[2.15,.90,-.08],put:[2,-14,0],dada:[18,-34,-8],kep:[20,-32,10],kL:[.95,0,.6,12,14],kR:[3.2,0,-.72,-34,0],tL:[.55,-1.6,.6],tR:[-.6,-1.6,.4]}],
 [2.54,'s',{pel:[2.18,.915,-.06],dada:[14,-30,-6],kep:[18,-30,8],jL:'kepal'}],
 [2.70,'s',{dada:[8,-36,-2],kep:[4,38,4]}],
 [3,'s',{pel:[2.15,.93,0],put:[2,-16,0],dada:[-6,-40,6],kep:[8,46,0],tR:[-1.1,.35,-.75],sR:[-1,.3,-.5],tL:[-.05,-.45,1.35],sL:[.8,-.8,-.4],kL:[.95,0,.6,12,0],kR:[3.2,0,-.72,-34,0]}],
 [3.21,'a',{pel:[1.75,.92,0],put:[4,16,0],dada:[8,42,-8],kep:[8,-40,0],tR:[.5,.42,2.0],sR:[-1,.5,.2],tL:[.6,-1.2,-.2],kL:[.72,0,.62,12,0],kR:[3.1,.02,-.72,-16,32]}],
 [3.36,'d',{pel:[1.80,.91,0],put:[4,24,0],dada:[8,54,-10],kep:[10,-46,0],tR:[1.2,-.5,1.3]}],
 [3.62,'s',{pel:[1.95,.90,0],put:[4,14.0,-0.0],dada:[8,42.0,-4.0],kep:[8,-44.0,-0.0],kL:[.75,0,.62,12,0],kR:[3.1,0,-.72,-30,24],tL:[1.3,-1.5,-.3],sL:[1,-.1,-.8],tR:[-.15,-.75,.75],sR:[-0.8,-1,0]}],
 [3.81,'a',{pel:[1.62,.88,0],put:[6,-16.0,-0.0],dada:[12,-34.0,4.0],kep:[2,34.0,-0.0],kL:[.75,0,.62,12,0],kR:[2.8,.02,-.7,-14,40],tL:[-0.3,-1.5,1.8],sL:[.35,-1,-.3]}],
 [4.12,'d',{pel:[1.3,.90,0],put:[8,-22.0,-0.0],dada:[12,-46.0,4.0],kep:[4,46.0,-0.0],kR:[2.6,.02,-.7,-14,42],tL:[-0.4,-1.2,1.9]}],
 [4.7,'s',{pel:[1.45,.955,0],put:[3,0,0],dada:[5,0,0],kep:[8,0,0],kL:[.75,0,.62,12,0],kR:[2.35,0,-.72,-30,0],tR:[-.55,-2.0,.4],tL:[.55,-2.0,.4],sR:[-.8,0,-1],sL:[.8,0,-1]}],
 [5.75,'s',{pel:[1.46,.955,0],put:[3,0,0],dada:[5,0,0],kep:[10,0,0],kL:[.75,0,.62,12,0],kR:[2.35,0,-.72,-30,0],tR:[-.55,-2.0,.4],tL:[.55,-2.0,.4],sL:[.8,-.8,-.4]}],
 [6.22,'s',{pel:[1.6,.965,0],put:[0,-14,0],dada:[-6,-42,6],kep:[10,46,0],tR:[-1.1,.35,-.75],sR:[-1,.3,-.5],tL:[-.05,-.35,1.4]}],
 [6.35,'s',{dada:[-8,-46,6]}],
 [6.54,'a',{pel:[1.3,.93,0],put:[4,18,0],dada:[8,44,-8],kep:[8,-40,0],tR:[.5,.42,2.1],sR:[-1,.5,.2],tL:[.6,-1.2,-.2],kR:[2.3,.02,-.72,-16,36]}],
 [6.7,'d',{pel:[1.25,.92,0],put:[4,26,0],dada:[8,56,-10],kep:[10,-46,0],tR:[1.3,-.5,1.3]}],
 [6.8,'s',{pel:[1.24,.92,0],dada:[8,52,-10],kep:[8,-42,0],tR:[1.1,-.4,1.3]}],
 [6.9,'d',{pel:[1.42,.90,-.06],put:[8,14,-4],dada:[26,34,-20],kep:[26,-16,-10],tR:[-.25,-1.15,1.25],sR:[-1,-.3,-.1],tL:[.7,-1.3,.8]}],
 [7.08,'s',{pel:[1.30,.92,0],put:[4,14,0],dada:[18,22,-8],kep:[6,-20,-4],tR:[-.3,-1.2,.9]}],
 [7.2,'d',{pel:[1.38,.985,0],put:[-2,10,0],dada:[-14,18,0],kep:[-50,-8,5],tR:[-.3,-.9,1.4],tL:[.6,-1.2,.9],jL:'santai',jR:'santai',kL:[.75,.04,.62,12,24],kR:[2.3,.06,-.72,-16,44]}],
 [7.42,'s',{pel:[1.66,.975,0],put:[-6,4,0],dada:[-12,6,0],kep:[-24,-4,4],tR:[-1.0,-.9,.9],tL:[1.0,-.9,.9],sL:[1,-.2,-.6],sR:[-1,-.2,-.6],kL:[.95,0,.62,12,0],kR:[2.75,0,-.72,-30,10]}],
 [7.62,'s',{pel:[1.70,.965,0],put:[-2,0,0],dada:[-6,0,0],kep:[-8,0,2],tR:[-.9,-1.0,.9],tL:[.9,-1.0,.9]}],
 [7.74,'d',{pel:[2.35,1.0,0],put:[2,0,0],dada:[34,0,0],kep:[26,0,0],tR:[-.5,-.45,1.7],tL:[.5,-.45,1.7],kL:[1.55,.25,.60,0,34],kR:[3.05,.2,-.70,0,30],jL:'santai',jR:'santai'}],
 [7.98,'l',{pel:[3.75,.92,0],put:[-26,0,3],dada:[26,0,0],kep:[18,0,0],tR:[-.8,.0,1.6],tL:[.8,.0,1.6],kL:[2.35,1.1,.62,0,-10],kR:[2.75,.85,-.66,0,-6]}],
 [8.16,'a',{pel:[4.55,.52,0],put:[-56,0,3],dada:[4,0,0],kep:[-16,0,0],tR:[-1.5,.3,1.1],tL:[1.5,.35,1.1],kL:[2.75,1.55,.64,0,-32],kR:[3.15,1.25,-.68,0,-26]}],
 [8.34,'a',{pel:[5.0,.215,0],put:[-80,0,3],dada:[-4,0,0],kep:[14,0,0],tR:[-1.75,.3,.95],tL:[1.75,.4,.95],kL:[2.75,1.1,.65,0,-46],kR:[3.15,.9,-.7,0,-40]}],
 [8.48,'d',{pel:[5.15,.27,0],put:[-85,0,1],dada:[8,0,0],kep:[22,0,0],tR:[-1.9,.2,1.2],tL:[1.9,.3,1.2],kL:[2.7,.85,.7,0,-40]}],
 [8.68,'a',{pel:[5.25,.215,0],put:[-88,0,0],dada:[0,0,0],kep:[4,14,0],tR:[-2.0,.2,.18],tL:[1.95,.35,.18],kL:[3.0,0,.75,10,0],kR:[2.3,.1,-.8,-20,-62]}],
 [10.9,'s',{pel:[5.25,.215,0],kep:[3,18,0]}]];
// kontak: tangan dari -> titik di lawan. t: [mulai mendekat, kena, lepas, selesai], tekan = dalamnya bekas (dunia)
export const KONTAK=[
 {a:'BIMA',c:'L',ke:'kerah',t:[.30,.53,1.76,1.88],tekan:.02,cengkeram:1},
 {a:'RAKA',c:'L',ke:'wrL',t:[.72,.96,1.70,1.82],tekan:.0,cengkeram:1},
 {a:'RAKA',c:'R',ke:'pipiL',t:[1.80,1.93,1.99,2.12],tekan:.16,hantam:1,stop:.10},
 {a:'BIMA',c:'L',ke:'perut',t:[3.62,3.81,4.13,4.28],tekan:.24,hantam:1.3,stop:.13},
 {a:'RAKA',c:'R',ke:'perut',t:[6.69,6.80,6.86,6.94],tekan:.20,hantam:1.05,stop:.08},
 {a:'RAKA',c:'R',ke:'dagu',t:[6.97,7.10,7.18,7.30],tekan:.12,hantam:1.5,stop:.14},
 {a:'RAKA',c:'R',kaki:1,ke:'ulu',t:[7.46,7.62,7.70,7.86],tekan:-.03,hantam:1.9,stop:.18}];
export const JATUH=8.34,TABRAK=8.12,AKHIR=12;
// gerak lambat: [dari, sampai, laju]
const LAMBAT=[[2.50,2.90,.62],[3.13,3.27,.55],[7.66,8.02,.42]];
const JR=jalur(RAKA),JB=jalur(BIMA);
export const TUBUH={RAKA:{B:{kepala:1.12,kaki:1,bahu:1.2,tangan:1.16,longgar:1.05,lipat:1,tebal:1,dada:1,pinggang:1},s:.95,arah:90},BIMA:{B:{kepala:1.12,kaki:1,bahu:1.2*1.2,tangan:1.22,longgar:1.05,lipat:1,tebal:1.27,dada:1,pinggang:1},s:1.075,arah:-90}};
// waktu klip <-> waktu cerita: berhenti sekejap di tiap hantaman, melambat di dua momen
const POT=[...KONTAK.filter(k=>k.stop).map(k=>[k.t[1],k.t[1]+.010,.010/k.stop]),...LAMBAT].sort((a,b)=>a[0]-b[0]);
export const klip=t=>{let c=t;for(const[a,b,v]of POT)if(t>a)c+=(Math.min(t,b)-a)*(1/v-1);return c};
export const cerita=c=>{let a=0,b=c;for(let i=0;i<40;i++){const m=(a+b)/2;klip(m)<c?a=m:b=m}return(a+b)/2};
export const waktuHantam=KONTAK.filter(k=>k.hantam).map(k=>({...k,tc:klip(k.t[1])}));
export function laga(t){const napas=(p,f,k)=>{const w=Math.sin(t*Math.PI*2/p+f);return w*k};
 const J={};for(const[n,Jl]of[['RAKA',JR],['BIMA',JB]]){const P=Jl(t,{put:.012,kep:-.028,tL:-.008,tR:-.008});for(const k of['put','dada','kep','pel'])P[k]=[...P[k]];const cap=n=='RAKA'?(t>8.6||(t>5.1&&t<5.8)?2.1:1):.8;P.dada[0]+=napas(n=='RAKA'?1.1:2.2,1,1.5*cap);P.kep[0]-=napas(n=='RAKA'?1.1:2.2,.5,1.1*cap);if(P.pel[1]>.5)P.pel[1]+=napas(n=='RAKA'?1.1:2.2,1,.003*cap);
   if(t>.98&&t<1.55){const g=Math.sin(t*71)*.5+Math.sin(t*47);P.dada[2]+=g*.45;P.kep[1]+=g*.4}
   for(const k of KONTAK)if(k.hantam&&k.a!=n){const a=t-k.t[1];if(a>0&&a<.7){const g=k.hantam*Math.exp(-a*7)*Math.sin(a*34);P.dada[0]+=g*4.5;P.kep[0]+=g*7;P.kep[2]+=g*4;P.put[0]+=g*2}}const b=TUBUH[n];J[n]=rk(P,b.B,b.s,b.arah);J[n].hL={jenis:P.jL};J[n].hR={jenis:P.jR};J[n].P=P}
 // tangan Raka menapak tanah saat berhenti terseret
 {const w=sm(4.70,5.10,t)*(1-sm(5.75,5.84,t));if(w>0){const j=J.RAKA,g=V(-4.55,.30,.95).divideScalar(j.s);j.tgR.lerp(g,w);lengan(j,['R']);if(w>.5)j.hR={jenis:'santai'}}}
 // telapak kaki menendang titik di lawan
 for(const k of KONTAK)if(k.kaki){const w=t<k.t[1]?Math.pow(clamp((t-k.t[0])/(k.t[1]-k.t[0])),2):1-sm(k.t[2],k.t[3],t);if(w>0){const A=J[k.a],b=J[k.a=='RAKA'?'BIMA':'RAKA'],c=k.c,p=titik(b,k.ke),d=V(0,-1,0).applyQuaternion(A['qf'+c]),an=p.clone().addScaledVector(d,k.tekan-.30*A.s).divideScalar(A.s);const T=A['an'+c].clone().lerp(an,w),g=A.B.kaki,po=up(A.qp,0,.6,1),n=ik(A['hp'+c],T,1.8*g,1.72*g,po);A['kn'+c]=n.m;A['an'+c]=n.e;A['krg'+c]=n.kurang}}
 // jangan ada tangan atau siku masuk tubuh sendiri dan lawan
 const K={RAKA:kapsul(J.RAKA),BIMA:kapsul(J.BIMA)},aktif=[];
 const bobot=k=>sm(k.t[0],k.t[1],t)*(1-sm(k.t[2],k.t[3],t));
 for(let u=0;u<2;u++)for(const k of KONTAK){if(k.kaki){const w=t<k.t[1]?Math.pow(clamp((t-k.t[0])/(k.t[1]-k.t[0])),2):1-sm(k.t[2],k.t[3],t);if(u&&w>0){const A=J[k.a],Bn=k.a=='RAKA'?'BIMA':'RAKA';aktif.push({...k,b:Bn,w,p:titik(J[Bn],k.ke),d:V(0,-1,0).applyQuaternion(A['qf'+k.c]),kena:t>=k.t[1]-1e-6,umur:t-k.t[1]})}continue}const w=k.hantam?(t<k.t[1]?Math.pow(clamp((t-k.t[0])/(k.t[1]-k.t[0])),1.8):1-sm(k.t[2],k.t[3],t)):bobot(k);if(w<=0)continue;const A=J[k.a],Bn=k.a=='RAKA'?'BIMA':'RAKA',b=J[Bn],c=k.c;if(!A['as'+c])A['as'+c]=A['tg'+c].clone();const p=titik(b,k.ke),pj=(k.cengkeram?.30:.43)*A.B.tangan*A.s;
  for(let i=0;i<5;i++){const d=A['wr'+c].clone().sub(A['el'+c]).normalize();const g=p.clone().addScaledVector(d,-pj+k.tekan);A['tg'+c].copy(A['as'+c]).lerp(g.divideScalar(A.s),w);lengan(A,[c])}
  if(u==1)aktif.push({...k,b:Bn,w,p,d:A['wr'+c].clone().sub(A['el'+c]).normalize(),kena:t>=k.t[1]-1e-6&&t<k.t[2]+.02,umur:t-k.t[1]})}
 for(const n of['RAKA','BIMA']){const A=J[n],L=n=='RAKA'?'BIMA':'RAKA';for(const c of['L','R']){const kt=aktif.find(k=>!k.kaki&&k.a==n&&k.c==c&&k.w>.35);for(let i=0;i<4;i++){let geser=0;const wr=A['wr'+c].clone().multiplyScalar(A.s),el=A['el'+c].clone().multiplyScalar(A.s),ha=wr.clone().addScaledVector(wr.clone().sub(el).normalize(),.3*A.s);
   for(const[kk,ln]of[[K[n],0],[K[L],1]])for(const q of kk){if(kt&&ln)continue;for(const[p,r]of[[wr,.16],[ha,.20],[wr.clone().lerp(el,.5),.2]]){const e=dekat(p,q),z=q.r+(ln?.16:0)+r*A.s-e.l;if(z>0){A['tg'+c].addScaledVector(e.v,z/A.s*1.05);geser=1}}}
   if(!geser)break;lengan(A,[c])}}}
 // siku diputar mengelilingi garis bahu-pergelangan sampai lengan tidak menembus siapa pun
 for(let u=0;u<2;u++)for(const n of['RAKA','BIMA'])for(const c of['L','R']){const A=J[n],b=tabrak(J,K,n,c);if(b<.02)continue;const S0=A['po'+c].clone(),ax=A['wr'+c].clone().sub(A['sh'+c]).normalize();let mb=b*3,mp=S0;for(const g of[12,-12,25,-25,40,-40,58,-58,78,-78,100,-100,125,-125]){A['po'+c]=S0.clone().applyAxisAngle(ax,g*D);lengan(A,[c]);const e=tabrak(J,K,n,c)*3+Math.abs(g)*.0035+(A['el'+c].y<.25?2:0);if(e<mb){mb=e;mp=A['po'+c]}}A['po'+c]=mp;lengan(A,[c])}
 // lekatkan lagi genggaman yang sasarannya ikut bergeser saat lengan lawan dirapikan
 for(const k of KONTAK){if(k.kaki||!/^wr/.test(k.ke))continue;const w=bobot(k);if(w<=0)continue;const A=J[k.a],b=J[k.a=='RAKA'?'BIMA':'RAKA'],c=k.c,p=titik(b,k.ke),pj=.30*A.B.tangan*A.s;const as=A['wr'+c].clone();for(let i=0;i<6;i++){const d=A['wr'+c].clone().sub(A['el'+c]).normalize();A['tg'+c].copy(as).lerp(p.clone().addScaledVector(d,-pj+k.tekan).divideScalar(A.s),w);lengan(A,[c])}if(w>.3){const S0=A['po'+c].clone(),ax=A['wr'+c].clone().sub(A['sh'+c]).normalize(),nilai=()=>{let z=0;const W=v=>v.clone().multiplyScalar(A.s),E=W(A['el'+c]),S=W(A['sh'+c]),H=W(A['wr'+c]);for(const[n,L]of Object.entries(K))for(const q of L)for(const p of[S.clone().lerp(E,.6),E,E.clone().lerp(H,.4),E.clone().lerp(H,.75)])z+=Math.max(0,q.r+.24*A.s-dekat(p,q).l);return z};let mb=nilai(),mp=S0;for(let g=-150;g<=150;g+=10){A['po'+c]=S0.clone().applyAxisAngle(ax,g*D);lengan(A,[c]);const e=nilai()+Math.abs(g)*.0012;if(e<mb){mb=e;mp=A['po'+c]}}A['po'+c]=S0.lerp(mp,Math.min(1,(w-.3)/.5));lengan(A,[c]);for(let i=0;i<8;i++){const d=A['wr'+c].clone().sub(A['el'+c]).normalize();A['tg'+c].copy(as).lerp(p.clone().addScaledVector(d,-pj+k.tekan).divideScalar(A.s),w);lengan(A,[c])}}const e=aktif.find(x=>x.a==k.a&&x.c==c&&x.ke==k.ke);if(e){e.p=p;e.d=A['wr'+c].clone().sub(A['el'+c]).normalize()}}
 return{J,K,aktif,t}}
function tabrak(J,K,n,c,rinci){const L=n=='RAKA'?'BIMA':'RAKA',j=J[n],l=J[L],W=v=>v.clone().multiplyScalar(j.s);let t=0;const bahu={n:'bahu',a:l.shL.clone().multiplyScalar(l.s),b:l.shR.clone().multiplyScalar(l.s),r:.26*Math.sqrt(l.B.tebal)*l.s};
 for(const[nm,a,b,r]of[['atas',W(j['sh'+c].clone().lerp(j['el'+c],.45)),W(j['el'+c]),.21],['bawah',W(j['el'+c]),W(j['wr'+c].clone().lerp(j['el'+c],.12)),.17]]){for(const[q,lw]of[...K[L].slice(0,3).map(q=>[q,1]),[bahu,1],...K[n].slice(0,2).map(q=>[q,0])]){let m=9;for(let i=0;i<=6;i++)m=Math.min(m,dekat(a.clone().lerp(b,i/6),q).l-q.r-(lw?r:r*.35)*j.s);if(m<-.05){t+=-m-.05;rinci?.push(`${n} lengan-${nm}${c} masuk ${lw?'':'badan sendiri '}${q.n} ${m.toFixed(2)}`)}}}return t}
// laporan: jarak tembus antar tubuh, kaki tidak sampai, tangan tidak sampai
export function periksa(t){const{J,K,aktif}=laga(t),R=[];for(const a of K.RAKA)for(const b of K.BIMA){let m=9;for(let i=0;i<=8;i++){const p=a.a.clone().lerp(a.b,i/8);m=Math.min(m,dekat(p,b).l-a.r-b.r)}if(m<-.05)R.push(`${a.n}x${b.n} ${m.toFixed(2)}`)}
 for(const n of['RAKA','BIMA'])for(const c of['L','R'])tabrak(J,K,n,c,R);
 for(const n of['RAKA','BIMA'])for(const c of['L','R']){const j=J[n];if(j['krg'+c]>.05)R.push(`${n} kaki${c} kurang ${j['krg'+c].toFixed(2)}`);if(j['an'+c].y<.2)R.push(`${n} kaki${c} masuk tanah ${j['an'+c].y.toFixed(2)}`);if(j['kn'+c].y<.2)R.push(`${n} lutut${c} masuk tanah`);if(j['el'+c].y<.12||j['wr'+c].y<.1)R.push(`${n} lengan${c} masuk tanah`);const k=aktif.find(k=>!k.kaki&&k.a==n&&k.c==c&&k.w>.95);if(k&&j['krgT'+c]>.04)R.push(`${n} tangan${c} ke ${k.ke} kurang ${j['krgT'+c].toFixed(2)}`)}return R}
// ---- kamera per babak. ps: panggung {yaw,x,z}; p,l: [awal,akhir]
export const BABAK=[
 {t:[0,1.05],ps:[0,0,1.2],p:[[-.9,5.6,13.2],[-1.3,6.0,10.9]],l:[[-.15,5.0,0],[-.15,5.6,0]],f:[42,40]},
 {t:[1.05,1.62],ps:[0,0,1.2],p:[[-.9,4.4,7.2],[-.6,4.6,6.0]],l:[[.05,5.7,0],[.1,5.8,0]],f:[42,40],r:[-4,-7]},
 {t:[1.62,2.44],ps:[14,0,1.2],p:[[-4.6,6.6,8.8],[-3.6,6.2,8.2]],l:[[-.1,5.6,0],[.55,5.4,0]],f:[46,46],r:[3,-5]},
 {t:[2.44,2.94],ps:[-4,0,1.2],ikut:'BIMA',p:[[-1.85,-.35,2.45],[-1.70,-.30,2.15]],l:[[0,-.18,0],[0,-.1,0]],f:[40,38],r:[3,-3]},
 {t:[2.94,3.50],ps:[6,-.2,1.2],p:[[-2.2,3.7,11.8],[-1.5,4.2,11.2]],l:[[.25,4.9,0],[-.05,5.1,0]],f:[46,46],r:[-3,7]},
 {t:[3.50,4.19],ps:[6,-.2,1.2],p:[[-1.2,3.3,10.0],[-1.5,3.0,8.8]],l:[[.05,4.6,0],[-.75,4.6,0]],f:[46,46],r:[0,-4]},
 {t:[4.19,5.15],ps:[58,.3,1.2],p:[[-9.6,1.5,5.2],[-11.4,1.3,4.4]],l:[[-1.2,4.2,0],[-3.9,3.0,0]],f:[46,46],r:[4,0]},
 {t:[5.15,5.75],ps:[40,.3,1.6],ikut:'RAKA',p:[[3.1,-.7,2.0],[2.6,-.65,1.65]],l:[[-.1,-.25,0],[-.05,-.2,0]],f:[40,37]},
 {t:[5.75,6.42],ps:[38,-.7,3.4],p:[[-5.4,1.7,9.8],[-1.9,2.1,9.6]],l:[[-4.3,3.3,0],[-.9,4.0,0]],f:[50,48],r:[-3,3]},
 {t:[6.42,6.92],ps:[38,-.7,3.4],p:[[-.9,3.2,10.0],[-.2,2.9,9.0]],l:[[-.2,4.4,0],[.25,4.75,0]],f:[46,45],r:[4,-3]},
 {t:[6.92,7.44],ps:[38,-.7,3.4],p:[[-.3,1.5,8.4],[-.1,1.1,8.9]],l:[[.2,4.8,0],[.4,5.3,0]],f:[50,50],r:[-6,-10]},
 {t:[7.44,8.42],ps:[38,-2.6,4.4],p:[[.0,2.2,12.8],[.3,2.3,12.4],[.7,2.6,11.8],[.5,2.7,11.5]],l:[[.3,4.2,0],[1.5,4.0,0],[4.9,2.9,0],[5.5,2.6,0]],w:[.3,.7,1],f:[46,46,47,47]},
 {t:[8.42,9.70],ps:[38,-2.6,4.4],p:[[-5.0,4.2,14.0],[-6.8,5.0,13.0]],l:[[3.7,2.9,0],[3.5,3.0,0]],f:[48,46]},
 {t:[9.70,10.9],ps:[38,-2.6,4.4],ikut:'RAKA',p:[[2.6,-1.7,3.6],[2.1,-1.45,2.9]],l:[[.0,-.15,0],[0,-.1,0]],f:[42,38],r:[-5,-2]}];
const muka=(n,t)=>{const b=TUBUH[n],j=rk((n=='RAKA'?JR:JB)(t),b.B,b.s,b.arah),v=j.dagu.clone().add(up(j.qk,0,.45,.1)).multiplyScalar(j.s);return[v.x,v.y,v.z]};
export function kamera(tc,t){const i=Math.max(0,BABAK.findIndex(b=>t<b.t[1])),b=BABAK[i<0?BABAK.length-1:i],u0=clamp((t-b.t[0])/(b.t[1]-b.t[0])),n=b.p.length;const at=(L,u)=>{const W=L.length==2?[1]:b.w;let k=0;while(k<W.length-1&&u>W[k])k++;const a=k?W[k-1]:0;let e=clamp((u-a)/(W[k]-a));e=L.length==2?e*e*(3-2*e):e<.5&&k?e*(1.0):e;const A=[].concat(L[k]),Z=[].concat(L[k+1]);if(L.length==2)return A.map((v,m)=>lerp(v,Z[m],e));const P0=[].concat(L[Math.max(0,k-1)]),P3=[].concat(L[Math.min(L.length-1,k+2)]);return A.map((v,m)=>{const m0=(Z[m]-P0[m])*.5*(k?1:.4),m1=(P3[m]-v)*.5*(k<L.length-2?1:.4);return(2*e**3-3*e*e+1)*v+(e**3-2*e*e+e)*m0+(3*e*e-2*e**3)*Z[m]+(e**3-e*e)*m1})};
 const o={i,ps:b.ps,p:at(b.p,u0),l:at(b.l,u0),f:at(b.f,u0)[0],b};if(b.ikut){const m=muka(b.ikut,(b.t[0]+b.t[1])/2),n=muka(b.ikut,t);for(let a=0;a<3;a++){const v=lerp(m[a],n[a],.55);o.p[a]+=v;o.l[a]+=v}}// getar kamera: trauma meluruh, terasa di geser, bidik, dan miring. genggam halus supaya tidak pernah beku
 let tr=0;for(const h of waktuHantam){const a=tc-h.tc;if(a>=0&&a<.8)tr=Math.max(tr,Math.min(1,h.hantam*.52)*Math.exp(-a*5.2))}for(const[t0,g]of[[TABRAK,.75],[JATUH,.85]]){const a=tc-klip(t0);if(a>=0&&a<.8)tr=Math.max(tr,g*Math.exp(-a*5.2))}
 const f=Math.round(tc*24),gt=(a,b)=>Math.sin(f*a+b)*.6+Math.sin(f*a*1.73+b*2.1)*.4,j=Math.hypot(...o.p.map((v,m)=>v-o.l[m]))*.034,q=tr*tr,hl=(a,b)=>Math.sin(tc*a+b)*.55+Math.sin(tc*a*1.9+b*3)*.3;
 o.p[0]+=j*(q*gt(2.6,1)+.10*hl(1.7,1));o.p[1]+=j*(q*gt(3.3,2)+.10*hl(1.3,4));o.l[0]+=j*(q*gt(2.9,5)*.9+.08*hl(1.5,2));o.l[1]+=j*(q*gt(3.7,3)*.9+.08*hl(1.9,6));o.r=(b.r?at(b.r,u0)[0]:0)+q*gt(3.1,7)*3.2+.25*hl(1.1,3);o.f-=q*1.6;return o}

