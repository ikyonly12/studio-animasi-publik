import {airborne} from './langkah.js'
// Rangka umum: ukuran dalam satuan kepala, pose dalam satuan panjang kaki dan lengan supaya satu pose berlaku untuk semua wujud.
import {V} from './pahat.js';import * as THREE from './three/three.module.js';
const R=Math.PI/180;export const qe=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x*R,y*R,z*R,'YXZ'));
export const putar=(q,x,y,z)=>V(x,y,z).applyQuaternion(q);
export function ik(a,t,l1,l2,pole,lockFoot=false){
 const d=t.clone().sub(a), min=Math.abs(l1-l2)+.0001,max=(l1+l2)*.9998;
 // Preserve support height and shorten an unreachable stride in XZ.
 if(lockFoot && d.length()>max && Math.abs(d.y)<max){
   const k=Math.sqrt(max*max-d.y*d.y)/Math.hypot(d.x,d.z);
   d.x*=k; d.z*=k;
 }
 const L=Math.min(max,Math.max(min,d.length()));
 if(d.lengthSq()<1e-10)d.set(0,-1,0);
 d.normalize();
 const c=(l1*l1+L*L-l2*l2)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-c*c));
 let p=pole.clone().addScaledVector(d,-pole.dot(d));
 const fallback=p.lengthSq()<1e-8;
 if(fallback){p=Math.abs(d.z)<.9?V(0,0,1):V(1,0,0);p.addScaledVector(d,-p.dot(d))}
 const e=a.clone().addScaledVector(d,L);
 return {m:a.clone().addScaledVector(d,c).addScaledVector(p.normalize(),h),e,error:t.distanceTo(e),fallback}
}
// K: paha betis mata(tinggi mata kaki) lengan hasta bahu(setengah) pinggul(setengah) batang(panggul->leher) leher kp(skala kepala)
export function rangka(K,P){const kk=K.paha+K.betis,ll=K.lengan+K.hasta,hip=kk+K.mata,j={K,P,errors:{}};
 j.pel=V((P.pel?.[0]||0)*kk,hip*(P.pel?.[1]??1)+.02,(P.pel?.[2]||0)*kk);j.qp=qe(...(P.put||[]));
 j.pin=j.pel.clone().add(putar(j.qp,0,K.batang*.34,0));j.qd=j.qp.clone().multiply(qe(...(P.dada||[])));j.ql=j.qp.clone().slerp(j.qd,.5);
 j.leh=j.pin.clone().add(putar(j.ql,0,K.batang*.16,0)).add(putar(j.qd,0,K.batang*.50,-.02));
 j.qk=j.qd.clone().multiply(qe(...(P.kep||[])));j.atl=j.leh.clone().add(putar(j.qd.clone().slerp(j.qk,.4),0,K.leher,K.leher*.25));j.O=j.atl.clone().add(putar(j.qk,0,-.26*K.kp,.12*K.kp));
 for(const c of['L','R']){const s=c=='L'?1:-1,T=P['t'+c]||[.2,-.95,.1],F=P['k'+c]||[.12,0,0],E=P['s'+c]||[.5,-.5,-.7],G=P['l'+c]||[.25,0,1];
  const naik=Math.max(0,T[1]+.25)*.28+(P['b'+c]?.[1]||0),maju=Math.max(0,T[2])*.24+(P['b'+c]?.[2]||0);
  j['sh'+c]=j.leh.clone().add(putar(j.qd,s*K.bahu,-K.turun+naik,maju));
  let a=ik(j['sh'+c],j['sh'+c].clone().add(P['w'+c]?V(s*T[0]*ll,T[1]*ll,T[2]*ll):putar(j.qd,s*T[0]*ll,T[1]*ll,T[2]*ll)),K.lengan,K.hasta,putar(j.qd,s*E[0],E[1],E[2]));j.errors['arm'+c]=a.error;j['el'+c]=a.m;j['wr'+c]=a.e;
  const n=P['n'+c]||[-1,0,0];j['pn'+c]=putar(j.qd,s*n[0],n[1],n[2]);j['jn'+c]=P['j'+c]||'santai';j['df'+c]=P['d'+c]?putar(j.qd,s*P['d'+c][0],P['d'+c][1],P['d'+c][2]).normalize():a.e.clone().sub(a.m).normalize();
  j['hp'+c]=j.pel.clone().add(putar(j.qp,s*K.pinggul,-.04,0));const qf=j['qf'+c]=qe((F[4]||0),s*(F[3]??12),(F[5]||0)*s),an=V(s*F[0]*kk,F[1]*kk,F[2]*kk).add(putar(qf,0,K.mata,0));
  // Heel, bend and toe samples from the outsole profile.
  const pitch=(F[4]||0)*R;
  an.y+=K.sepatu*Math.max(...[-.32,.35,.74].map(z=>z*Math.sin(pitch)-.072*Math.max(0,z-.35)*Math.cos(pitch)));
  a=ik(j['hp'+c],an,K.paha,K.betis,V(s*G[0],G[1],G[2]).applyQuaternion(qe(0,(P.put?.[1]||0)*.5,0)),true);j.errors['leg'+c]=a.error;j['kn'+c]=a.m;j['an'+c]=a.e}
 airborne(j,K,P,ik);return j}
// ---- pose bersama (kiri tubuh = +x saat menghadap +z). kaki: [samping,naik,depan,putar,jinjit]
export const POSE={
 diri:{pel:[.03,.992,0],put:[0,0,-3],dada:[-3,0,5],kep:[2,0,-3],tL:[.24,-.87,.24],tR:[.26,-.86,.22],dL:[.09,-.87,.45],dR:[.04,-.85,.48],sL:[.5,0,-1],sR:[.6,0,-1],kL:[.26,0,.06,14],kR:[.25,0,-.04,13],jL:'santai',jR:'kepal'},
 siaga:{pel:[0,.86,-.02],put:[4,-34,0],dada:[12,-8,4],kep:[2,36,-3],tL:[.20,-.78,.55],tR:[.22,-.86,.34],sL:[.5,-1,0],sR:[.8,-1,-.2],nL:[-1,0,-.25],nR:[-1,0,-.25],dL:[-.15,.75,.62],dR:[-.1,.85,.5],kL:[.10,0,.40,-10],kR:[.34,0,-.34,48,14],lL:[.15,0,1],lR:[.7,0,1],jL:'kepal',jR:'kepal'},
 pukul:{wR:1,pel:[.03,.76,.16],put:[10,28,2],dada:[14,30,-8],kep:[-22,-24,6],tR:[-.05,.10,.99],tL:[.10,-.50,-.05],sR:[.8,-.8,0],sL:[.7,.2,-1],nR:[0,-1,0],nL:[-.6,0,.6],kL:[.14,0,.62,-4],kR:[.20,0,-.46,28,19],lL:[.25,0,1],lR:[.35,-.2,1],jL:'kepal',jR:'kepal',bR:[0,.05,.10]},
 kena:{pel:[.06,.84,-.15],put:[-14,14,8],dada:[-20,24,12],kep:[2,30,20],tL:[.62,-.62,-.12],tR:[.76,-.36,.23],dR:[.8,-.42,.1],sL:[.5,-.2,-1],sR:[.5,-1,-.4],nL:[-.4,-.4,.8],nR:[0,-1,.2],kL:[.18,.14,.34,20,-20],kR:[.16,0,-.18,30],lL:[.3,.3,1],lR:[.5,0,1],jL:'buka',jR:'buka'}};
