// Badan berpose + seragam. Satuan tinggi kepala, lantai y=0, tinggi sekitar 7.4 kepala.
import * as THREE from './three/three.module.js';
import {V,lerp,clamp,sm,ns,elip,kap,kotak,fungsi,jala} from './pahat.js';
const qe=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x*Math.PI/180,y*Math.PI/180,z*Math.PI/180,'YXZ')),A=v=>[v.x,v.y,v.z];
function ik(a,t,l1,l2,pole){const d=t.clone().sub(a);let L=clamp(d.length(),Math.abs(l1-l2)+.05,(l1+l2)*.998);d.normalize();const c=(l1*l1+L*L-l2*l2)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-c*c)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return{m:a.clone().addScaledVector(d,c).addScaledVector(p,h),e:a.clone().addScaledVector(d,L)}}
export const BENTUK={bahu:1,dada:1,pinggang:1,lengan:1,tebal:1,kaki:1,tangan:1,kepala:1,longgar:1,lipat:1,vox:.017};
// pose: pinggul{x,y,yaw}, dada[pitch,yaw,roll], kepala[pitch,yaw,roll], tangan kiri/kanan: {p:[x,y,z] relatif bahu, siku:[..], jenis, putar}, kaki kiri/kanan [x,z,yaw]
export function rangka(P={},B={}){B={...BENTUK,...B};const g=B.kaki,j={},hy=(P.pinggul?.y??0)+3.72*g;j.pel=V(P.pinggul?.x||0,hy,P.pinggul?.z||0);j.qp=qe(P.pinggul?.miring||0,P.pinggul?.yaw||0,P.pinggul?.roll||0);if((P.pinggul?.y??0)>-.3){// tungkai lurus: pinggul setinggi yang dicapai telapak terjauh, baru dikurangi y
  let m=9;for(const[c,x]of[['L',1],['R',-1]]){const F=P['kaki'+c]||[x*.42,0,x*12],h=V(x*.33,-.06,0).applyQuaternion(j.qp),d2=(h.x-F[0])**2+(h.z-F[1])**2;m=Math.min(m,.3+(F[3]||0)-h.y+Math.sqrt(Math.max(1,(3.495*g)**2-d2)))}j.pel.y=m+(P.pinggul?.y??0)}
 j.qd=j.qp.clone().multiply(qe(...(P.dada||[0,0,0])));
 const up=(q,x,y,z)=>V(x,y,z).applyQuaternion(q);j.pin=j.pel.clone().add(up(j.qp,0,.72,.02));j.dad=j.pin.clone().add(up(j.qd,0,.85*(B.batang||1),.03));j.leh=j.dad.clone().add(up(j.qd,0,.82*(B.batang||1),-.12));
 j.qk=j.qd.clone().multiply(qe(...(P.kepala||[0,0,0])));j.dagu=j.leh.clone().add(up(j.qd,0,B.jenjang??.2,.06)).add(up(j.qk,0,.0,.1));
 for(const[c,s]of[['L',1],['R',-1]]){const T=P['tangan'+c]||{p:[s*.25,-2.35,.1]};const sh=j.leh.clone().add(up(j.qd,s*.74*B.bahu,-.35+(B.naik||0)+(T.angkat||0),0));const t=T.dunia?V(...T.dunia):sh.clone().add(up(j.qd,...T.p));const k=ik(sh,t,1.36*B.lengan,1.2*B.lengan,up(j.qd,...(T.siku||[s*.5,-.2,-1])));j['sh'+c]=sh;j['el'+c]=k.m;j['wr'+c]=k.e;j['h'+c]=T;
  const F=P['kaki'+c]||[s*.42,0,s*12],hp=j.pel.clone().add(up(j.qp,s*.33,-.06,0)),ft=V(F[0]+j.pel.x,.3+(F[3]||0),F[1]),yw=qe(0,F[2],0),n=ik(hp,ft,1.8*g,1.72*g,V(0,0,1).applyQuaternion(yw));j['hp'+c]=hp;j['kn'+c]=n.m;j['an'+c]=n.e;j['qf'+c]=qe(F[4]||0,F[2],0)}
 j.B=B;j.T=(q,o,x,y,z)=>A(o.clone().add(up(q,x,y,z)));return j}
export function tangan(o,w,el,T,s,k=1){ // kepalan, santai, atau genggam
 const y=w.clone().sub(el).normalize(),pl=V(...(T.telapak||[-s,0,0]));let z=pl.addScaledVector(y,-pl.dot(y)).normalize();const x=y.clone().cross(z),M=(a,b,c)=>A(w.clone().addScaledVector(x,a*k).addScaledVector(y,b*k).addScaledVector(z,c*k));const jn=T.jenis||'santai';
 const C={kepal:[88,100,60],genggam:[62,85,45],santai:[22,30,18],buka:[4,7,4],saku:[10,10,10]}[jn],D=Math.PI/180;if(jn=='saku'){o.push(kap(M(0,-.12,0),M(0,.16,0),.105*k,.12*k,{k:.05}));return}const sg=T.ibu||s;
 o.push(kap(M(0,-.12,0),M(0,.06,0),.105*k,.115*k,{k:.05,n:A(z),pipih:.8}));for(let i=0;i<4;i++){const u=(i-1.5)*.076;o.push(kap(M(u*.75,.06,0),M(u,.33-Math.abs(i-1.2)*.012,0),.062*k,.053*k,{k:.05}))}
 for(let i=0;i<4;i++){const u=(i-1.5)*.077,l=[.15,.17,.158,.12][i];let b=.335-Math.abs(i-1.2)*.012,c=0,a=0;const r=[.045,.047,.045,.039][i];const L=[l,l*.72,l*.55],sb=jn=='buka'?.26:jn=='santai'?.05:0;for(let n=0;n<3;n++){a+=C[n]*D*(jn=='santai'?1+i*.18:1);const b2=b+Math.cos(a)*L[n],c2=c+Math.sin(a)*L[n];o.push(kap(M(u*(1+n*sb),b,c),M(u*(1+(n+1)*sb),b2,c2),r*(1-n*.07)*k,r*(1-(n+1)*.08)*k,{k:.014}));b=b2;c=c2}}
 const t=jn=='buka'?[[.1,.04,.02],[.24,.14,.05],[.34,.25,.05],[.4,.35,.04]]:jn=='santai'||jn=='saku'?[[.1,.06,.03],[.2,.2,.07],[.23,.33,.09],[.215,.43,.1]]:[[.1,.06,.03],[.185,.2,.1],[.13,.31,.2],[.02,.335,.215]];for(let n=0;n<3;n++)o.push(kap(M(sg*t[n][0],t[n][1],t[n][2]),M(sg*t[n+1][0],t[n+1][1],t[n+1][2]),[.062,.052,.045][n]*k,[.052,.045,.038][n]*k,{k:.03}))}
const lipatan=(j,am)=>{const pts=[];for(const c of['L','R']){pts.push([j['el'+c],j['sh'+c],.42,.021,13],[j['wr'+c],j['el'+c],.3,.016,17],[j['sh'+c],j['el'+c],.4,.013,10],[j['kn'+c],j['hp'+c],.5,.012,8],[j['an'+c],j['kn'+c],.5,.02,9],[j['hp'+c],j['kn'+c],.5,.018,9])}pts.push([j.pin,j.dad,.55,.016,11]);
 const L=pts.map(([p,q,w,a,f])=>{const d=q.clone().sub(p).normalize();return[p.x,p.y,p.z,d.x,d.y,d.z,w,a,f]});
 return(x,y,z)=>{let s=0;for(const[a,b,c,u,v,w,W,am2,f]of L){const X=x-a,Y=y-b,Z=z-c,r=X*X+Y*Y+Z*Z;if(r>W*W*4)continue;const h=X*u+Y*v+Z*w,e=Math.exp(-r/(W*W)*1.3),n=ns(x*1.7+f,y*1.2,z*1.7);const t=h*f+n*2.6+(X-Z)*1.6;const q=1-Math.abs(Math.sin(t));s+=am2*e*(q*q*1.8-.55)}return(s+ns(x*2.3,y*1.3,z*2.3)*.008)*am}};
// ---- pakaian. seragam: {jaket:'gakuran'|'blazer'|'hoodie'|null, buka:0..1, kemeja, lengan:'panjang'|'gulung'}
export function badan(P,Bb={},S={}){const j=rangka(P,Bb),B=j.B,vx=B.vox,lg=B.longgar,b=B.tebal,fw=V(0,0,1).applyQuaternion(j.qd),fp=V(0,0,1).applyQuaternion(j.qp),M=[],D=lipatan(j,B.lipat),T=(x,y,z)=>j.T(j.qd,j.leh,x,y,z),Tp=(x,y,z)=>j.T(j.qp,j.pel,x,y,z);
 const inv=j.qd.clone().invert(),lok=(x,y,z)=>V(x,y,z).sub(j.leh).applyQuaternion(inv);
 const torso=(r)=>[kap(Tp(0,.02,0),A(j.pin),(.46*B.pinggang+r)*b,(.45*B.pinggang+r)*b,{n:A(fp),pipih:.7,k:.12}),kap(A(j.pin),T(0,-.72,.0),(.45*B.pinggang+r)*b,(.62*B.dada+r)*b,{n:A(fw),pipih:.66,k:.14}),kap(T(-.56*B.bahu,-.37,-.02),T(.56*B.bahu,-.37,-.02),(.2+r)*b,(.2+r)*b,{k:.18}),elip(T(0,-.62,.1),[(.5*B.dada+r)*b,(.42+r)*b,(.3+r)*b],{k:.12,rot:[0,0,0]}),kap(T(0,-.02,-.05),T(-.34*B.bahu,-.24,-.05),.17+r,.15+r,{k:.14}),kap(T(0,-.02,-.05),T(.34*B.bahu,-.24,-.05),.17+r,.15+r,{k:.14})];
 const lengan=(c,r,u0=1,o={})=>{const s=A(j['sh'+c]),e=A(j['el'+c]),w=j['wr'+c].clone().lerp(j['el'+c],1-u0);return[kap(s,e,(.2*b+r),(.165*b+r)*lerp(1,lg,.5),{k:.1,...o}),kap(e,A(w),(.165*b+r)*lerp(1,lg,.5),(.125*b+r)*lerp(1,lg,.6),{k:.06,...o})]};
 // kulit lengan dan tangan
 const kul=[];for(const c of['L','R']){const s=c=='L'?1:-1;kul.push(kap(A(j['sh'+c]),A(j['el'+c]),.2*b,.145*b,{k:.05}),kap(A(j['el'+c]),A(j['wr'+c].clone().lerp(j['el'+c],.62)),.14*b,.155*b,{k:.05}),kap(A(j['wr'+c].clone().lerp(j['el'+c],.62)),A(j['wr'+c]),.155*b,.1*b,{k:.05}));tangan(kul,j['wr'+c],j['el'+c],j['h'+c],s,B.tangan)}
 M.push(['kulit',jala(kul,vx*.8)]);
 // kaos/kemeja
 const buka=S.buka??.5,V0=S.kerah=='v'?.55:.16;const km=[...torso(.015),...lengan('L',.02,S.lenganKaos??0.02),...lengan('R',.02,S.lenganKaos??.02)];if(S.lenganKaos==null){km.splice(6,4);if(!S.jaket)for(const c of['L','R'])km.push(kap(A(j['sh'+c]),A(j['sh'+c].clone().lerp(j['el'+c],.62)),.27*b,.25*b,{k:.1}))}
 km.push(fungsi((x,y,z)=>{const p=lok(x,y,z);return Math.max(Math.hypot(p.x*1.05,p.z*1.0+.02)-.235-Math.max(0,p.z)*V0*.4,-(p.y+.2+Math.max(0,p.z)*V0*2.2))},T(0,0,0).map(v=>v-.7),T(0,0,0).map(v=>v+.7),{op:'-',k:.03}));
 M.push(['kaos',jala(km,vx,{disp:(x,y,z)=>D(x,y,z)*.8})]);
 if(S.jaket){const pj=S.panjang??-.55,J=[...torso(.075*lg)];if(pj<0)J.push(kap(Tp(0,.1,0),Tp(0,pj-.1,0),.58*b*lg,.76*b*lg,{n:A(fp),pipih:.74,k:.12}));const u=S.lengan=='gulung'?.42:.97;J.push(...lengan('L',.075*lg,u),...lengan('R',.075*lg,u));
  const ip=j.qp.clone().invert(),q=V();
  J.push(fungsi((x,y,z)=>q.set(x,y,z).sub(j.pel).applyQuaternion(ip).y*-1+pj,[-9,-9,-9],[9,9,9],{op:'&',k:.02}));
  const dalam=torso(.03*lg);if(pj<0)dalam.push(kap(Tp(0,.1,0),Tp(0,pj-.3,0),.52*b*lg,.7*b*lg,{n:A(fp),pipih:.72,k:.12}));for(const d of dalam)J.push({...d,op:'-',k:.02});
  if(buka>0)J.push(fungsi((x,y,z)=>{const p=lok(x,y,z),w=lerp(.03,.13,buka)+Math.max(0,-p.y)*.16*buka+ (S.jaket=='blazer'?.16*sm(-1.5,-.2,p.y):0);return Math.max(Math.abs(p.x)-w,-p.z)},[-9,-9,-9],[9,9,9],{op:'-',k:.03}));
  for(const c of['L','R']){const w=j['wr'+c],e=j['el'+c],d=w.clone().sub(e).normalize(),m=e.clone().lerp(w,u);J.push(kap(A(m.clone().addScaledVector(d,-.12)),A(m.clone().addScaledVector(d,.25)),(.125*b+.05*lg),(.125*b+.05*lg),{op:'-',k:.015}))}
  J.push(fungsi((x,y,z)=>{const p=lok(x,y,z);return Math.max(Math.hypot(p.x*1.05,p.z*1.0+.02)-.255,-(p.y+.35))},T(0,0,0).map(v=>v-.8),T(0,0,0).map(v=>v+.8),{op:'-',k:.02}));
  M.push(['jaket',jala(J,vx,{disp:D})]);
  const K=[];if(S.jaket=='gakuran')K.push(fungsi((x,y,z)=>{const p=lok(x,y,z),r=Math.hypot(p.x*1.02,p.z+.03),t=p.y*.12,g=.05+buka*.1;return Math.max(Math.abs(r-.29-t)-.022,Math.abs(p.y-.03+p.z*.25)-.14,p.z>0?g+p.y*.12-Math.abs(p.x):-1)},T(0,0,0).map(v=>v-.6),T(0,0,0).map(v=>v+.6),{k:.01}));
  if(S.jaket=='hoodie')K.push(fungsi((x,y,z)=>{const p=lok(x,y,z);const a=Math.atan2(p.x,p.z+.02),bk=.5-.5*Math.cos(a),R=.29+bk*.13,Y=-.2+bk*.24;return Math.hypot(Math.hypot(p.x,p.z+.02)-R,(p.y-Y)*.75)-(.045+bk*.115)},T(0,0,0).map(v=>v-.8),T(0,0,0).map(v=>v+.8),{k:.02}));
  if(S.jaket=='blazer')for(const s of[1,-1])K.push(kap(T(s*.27,.0,.02),T(s*.15,-1.15,.52),.035,.02,{k:.03}),kap(T(s*.3,.02,-.05),T(0,.1,-.33),.045,.045,{k:.04}),kap(T(s*.3,-.05,.12),T(s*.34,-.42,.42),.04,.05,{k:.06}));
  if(K.length)M.push(['kerah',jala(K,vx*.8)]);
  if(S.jaket!='hoodie'){const kc=[];for(let i=0;i<5;i++){const y=-.25-i*.42;let z=.8;const w=lerp(.03,.13,buka)+Math.max(0,-y)*.16*buka+.09;const f=(zz)=>Math.min(...J.slice(0,7).map(e=>e.d(...T(-w,y,zz))));while(z>.1&&f(z)>-.0)z-=.01;kc.push(elip(T(-w,y,z+.005),[.04,.04,.022],{k:.001}))}M.push(['kancing',jala(kc,.009)])}}
 // celana dan sepatu
 const cl=[kap(Tp(-.13,-.02,0),Tp(.13,-.02,0),.4*b,.4*b,{k:.1,n:A(fp),pipih:.82}),kap(Tp(0,.05,0),Tp(0,.42,0),.45*B.pinggang*b,.45*B.pinggang*b,{k:.1,n:A(fp),pipih:.74})],sp=[],sl=[];for(const c of['L','R']){const s=c=='L'?1:-1,h=A(j['hp'+c]),k=A(j['kn'+c]),a=j['an'+c];cl.push(kap(h,k,.35*b,.255*b*lerp(1,lg,.9),{k:.1}),kap(k,A(a.clone().lerp(j['kn'+c],.06)),.255*b*lerp(1,lg,.9),.215*b*lg,{k:.08}));const F=(x,y,z)=>j.T(j['qf'+c],a,x,y,z);
  sp.push(kap(F(0,-.1,-.1),F(0,.02,-.05),.135,.13,{k:.05}),kap(F(0,-.14,-.06),F(s*.02,-.18,.42),.13,.125,{k:.08,n:[0,1,0],pipih:.85}),elip(F(s*.02,-.17,.52),[.135,.1,.17],{k:.06}));sl.push(kap(F(0,-.265,-.1),F(s*.02,-.265,.5),.15,.155,{k:.02,n:[0,1,0],pipih:.3}))}
 M.push(['celana',jala(cl,vx,{disp:D})],['sepatu',jala(sp,vx*.8)],['sol',jala(sl,vx*.8)]);
 M.push(['sabuk',jala([fungsi((x,y,z)=>{const p=V(x,y,z).sub(j.pel).applyQuaternion(j.qp.clone().invert());return Math.max(Math.hypot(p.x,p.z/.74)-.49*b*B.pinggang,Math.abs(p.y-.42)-.055)},Tp(0,.4,0).map(v=>v-.6),Tp(0,.4,0).map(v=>v+.6))],vx*.8)]);
 return{bagian:M,j}}
