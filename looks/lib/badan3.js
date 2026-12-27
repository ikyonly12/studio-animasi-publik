// Badan untuk gerakan besar. Tiap gambar dipahat ulang berlapis: kulit < celana < kaos < jaket, jadi lapisan dalam tidak bisa keluar.
// Bekas tekanan dari tubuh lawan dipahat ke semua lapisan. p0 = titik yang sama di pose acuan, tempat kuas dan tinta menempel.
import * as THREE from 'three';
import {V,lerp,clamp,sm,ns,elip,kap,fungsi,jala as jala0} from './pahat.js';import {tangan} from './badan.js';import {lipatan} from './badan2.js';import {rk} from './laga.js';
const A=v=>[v.x,v.y,v.z],SM=[[-30,-12,-30],[30,30,30]],dua=f=>[f(-1),f(1)];
const jala=(o,v,e)=>jala0(o.some(q=>(q.op||'+')=='+'&&q.lo[1]<.05)?[...o,fungsi((x,y,z)=>.015-y,[-30,-9,-30],[30,30,30],{op:'&',k:.03})]:o,v,{...e,blok:8});
const ruang=(o,q)=>{const m=new THREE.Matrix4().makeRotationFromQuaternion(q.clone().invert()).elements,r={x:0,y:0,z:0};return(x,y,z)=>{x-=o.x;y-=o.y;z-=o.z;r.x=m[0]*x+m[4]*y+m[8]*z;r.y=m[1]*x+m[5]*y+m[9]*z;r.z=m[2]*x+m[6]*y+m[10]*z;return r}};
// ---- tulang untuk mengembalikan titik ke pose acuan
export function tulang(j){const L={},put=(n,a,b,q,r)=>L[n]={a,b,q,r},ayun=(q,d,a,b)=>{const u=V(...d).normalize().applyQuaternion(q);return new THREE.Quaternion().setFromUnitVectors(u,b.clone().sub(a).normalize()).multiply(q)};
 put('pel',j.pel,j.pin,j.qp,.42);put('dad',j.pin,j.leh,j.qd,.48);for(const[c,s]of[['L',1],['R',-1]]){const qa=ayun(j.qd,[s*.3,-1,.1],j['sh'+c],j['el'+c]);put('a'+c,j['sh'+c],j['el'+c],qa,.2);put('f'+c,j['el'+c],j['wr'+c],ayun(qa,[s*.2,-1,.3],j['el'+c],j['wr'+c]),.16);const qt=ayun(j.qp,[0,-1,.1],j['hp'+c],j['kn'+c]);put('t'+c,j['hp'+c],j['kn'+c],qt,.3);put('s'+c,j['kn'+c],j['an'+c],ayun(qt,[0,-1,-.15],j['kn'+c],j['an'+c]),.25);put('k'+c,j['an'+c],j['an'+c].clone().add(V(0,-.1,.4).applyQuaternion(j['qf'+c])),j['qf'+c],.15)}return L}
const DIAM={pel:[0,1,0],put:[0,0,0],dada:[0,0,0],kep:[0,0,0],tL:[1.1,-1.9,.3],tR:[-1.1,-1.9,.3],sL:[.6,0,-1],sR:[-.6,0,-1],kL:[.0,0,-.7],kR:[0,0,.7]};
const acuan=new Map();export const rangkaAcuan=(B,s)=>{const k=s;if(!acuan.has(k)){const j=rk({...DIAM,kL:[.55*s,0,0,0,0],kR:[-.55*s,0,0,0,0]},B,s,0);acuan.set(k,{j,L:tulang(j)})}return acuan.get(k)};
export function kembalikan(g,L,L0,set){const p=g.attributes.position.array,n=g.attributes.normal.array,P=new Float32Array(p.length),N=new Float32Array(p.length),T=set.map(k=>{const a=L[k],b=L0[k],m=new THREE.Matrix4().makeRotationFromQuaternion(b.q.clone().multiply(a.q.clone().invert())).elements,d=a.b.clone().sub(a.a);return{a:a.a,o:b.a,m,d,l:d.lengthSq()||1e-6,r:a.r}});
 for(let i=0;i<p.length;i+=3){let W=0,X=0,Y=0,Z=0,U=0,Vv=0,Q=0;for(const t of T){const x=p[i]-t.a.x,y=p[i+1]-t.a.y,z=p[i+2]-t.a.z,u=clamp((x*t.d.x+y*t.d.y+z*t.d.z)/t.l),e=Math.max(0,Math.hypot(x-t.d.x*u,y-t.d.y*u,z-t.d.z*u)-t.r*.7),w=1/Math.pow(.06+e,5),m=t.m;W+=w;X+=w*(m[0]*x+m[4]*y+m[8]*z+t.o.x);Y+=w*(m[1]*x+m[5]*y+m[9]*z+t.o.y);Z+=w*(m[2]*x+m[6]*y+m[10]*z+t.o.z);const a=n[i],b=n[i+1],c=n[i+2];U+=w*(m[0]*a+m[4]*b+m[8]*c);Vv+=w*(m[1]*a+m[5]*b+m[9]*c);Q+=w*(m[2]*a+m[6]*b+m[10]*c)}P[i]=X/W;P[i+1]=Y/W;P[i+2]=Z/W;const l=Math.hypot(U,Vv,Q)||1;N[i]=U/l;N[i+1]=Vv/l;N[i+2]=Q/l}
 g.setAttribute('p0',new THREE.BufferAttribute(P,3));g.setAttribute('n0',new THREE.BufferAttribute(N,3));return g}
// bentuk tangan + lengan bawah satu sisi, dipakai juga sebagai cetakan bekas tekanan di tubuh lawan
export const cetakan=(j,c,tambah=0)=>{const o=[],B=j.B,b=B.tebal,s=c=='L'?1:-1,e=j['el'+c],w=j['wr'+c];tangan(o,w,e,j['h'+c],s,B.tangan);const d=w.clone().sub(e).normalize();o.push(elip(A(w.clone().addScaledVector(d,.26*B.tangan)),[.19*B.tangan,.19*B.tangan,.19*B.tangan],{}));o.push(kap(A(e.clone().lerp(w,.02)),A(w),.165*b+.085,.115*b+.10,{}));return o.map(q=>({...q,lo:q.lo.map(v=>v-tambah),hi:q.hi.map(v=>v+tambah),d:(x,y,z)=>q.d(x,y,z)-tambah}))};
export function badan3(j,S={}){const B=j.B,vx=S.vox||.014,b=B.tebal,bh=B.bahu,lg=B.longgar,fw=V(0,0,1).applyQuaternion(j.qd),fp=V(0,0,1).applyQuaternion(j.qp),M=[],D=lipatan(j,B.lipat,0),Dc=lipatan(j,B.lipat,1),lok=ruang(j.leh,j.qd),lp=ruang(j.pel,j.qp),T=(x,y,z)=>j.T(j.qd,j.leh,x,y,z),Tp=(x,y,z)=>j.T(j.qp,j.pel,x,y,z),at=(p,q,t)=>A(p.clone().lerp(q,t));
 const tekan=(d,k=.05)=>(S.tekan||[]).map(o=>({...o,lo:o.lo.map(v=>v-d),hi:o.hi.map(v=>v+d),d:(x,y,z)=>o.d(x,y,z)-d,op:'-',k}));
 const[c0,c1,c2,c3]=S.celana||[.36,.27,.25,.22];
 const tubuh=r=>[elip(T(0,-.88,-.03),[(.56*B.dada+r)*b,.74+r,(.37+r)*b],{k:.1,rot:rot(j.qd)}),...dua(s=>elip(T(s*.27*bh,-.66,.17),[(.31+r)*b,.24+r,(.20+r)*b],{k:.09,rot:rot(j.qd)})),...dua(s=>kap(T(s*.55*bh,-.55,-.08),T(s*.33,-1.42,-.02),(.18+r)*b,(.13+r)*b,{k:.14})),
  kap(T(-.64*bh,-.27,-.03),T(.64*bh,-.27,-.03),(.18+r)*b,(.18+r)*b,{k:.10}),...dua(s=>kap(T(0,.06,-.09),T(s*.62*bh,-.14,-.06),(.15*b+r),(.13*b+r),{k:.12})),kap(A(j.pin),Tp(0,.2,0),(.43*B.pinggang+r)*b,(.45*B.pinggang+r)*b,{n:A(fp),pipih:.7,k:.16})];
 // pinggul dan pangkal paha: kain di atasnya selalu ikut naik saat lutut diangkat
 const paha=(r,u)=>[kap(Tp(-.15,.0,0),Tp(.15,.0,0),.38*b+r,.38*b+r,{k:.1,n:A(fp),pipih:.86}),kap(Tp(0,.05,0),Tp(0,.42,0),.45*b+r,.44*b+r,{k:.1,n:A(fp),pipih:.76}),...dua(s=>elip(Tp(s*.19,-.12,-.17),[.25*b+r,.27+r,.23*b+r],{k:.1,rot:rot(j.qp)})),...['L','R'].map(c=>kap(A(j['hp'+c]),at(j['hp'+c],j['kn'+c],u),c0*b+r,lerp(c0,c1,u*.8)*b+r,{k:.09}))];
 const atas=(c,r)=>{const s=j['sh'+c],e=j['el'+c];return[kap(A(s),at(s,e,.34),.265*b+r*.9,.235*b+r*.8,{k:.10}),kap(at(s,e,.3),A(e),.20*b+r,.155*b+r,{k:.08})]};
 const bawah=(c,r,u0,u1)=>{const e=j['el'+c],w=j['wr'+c],R=u=>u<.4?lerp(.155*b+r,.165*b+r,u/.4):lerp(.165*b+r,.115*b+r*1.15,(u-.4)/.6),o=[];if(u0<.4)o.push(kap(at(e,w,u0),at(e,w,Math.min(.4,u1)),R(u0),R(Math.min(.4,u1)),{k:.05}));if(u1>.4)o.push(kap(at(e,w,Math.max(.4,u0)),at(e,w,u1),R(Math.max(.4,u0)),R(u1),{k:.06}));return o};
 const r=.075*lg,u=S.lengan=='gulung'?.40:.96,pj=S.panjang??-.42,uj=S.kaosUjung??.20,buka=S.buka??.6,wd=S.angin||[0,0,0];
 // kulit
 M.push(['kulit',jala([...tubuh(-.035),...tekan(S.jaket?.11:.05)],vx*1.2),['dad','pel']]);
 for(const c of['L','R']){const o=bawah(c,-.004,S.lengan=='gulung'?.25:.72,1);tangan(o,j['wr'+c],j['el'+c],j['h'+c],c=='L'?1:-1,B.tangan);M.push(['tangan'+c,jala(o,vx*.72),['f'+c]])}
 // jaket: sampul luar dipakai untuk menahan kaos
 const ang=o=>({...o,lo:o.lo.map(v=>v-.9),hi:o.hi.map(v=>v+.9),d(x,y,z){const p=lok(x,y,z),t=clamp((-p.y-.9)/1.7),f=t*t,s=Math.sign(p.x)*sm(0,.35,Math.abs(p.x)),k=s*.10*f;const X=wd[0]*f+k,Y=wd[1]*f,Z=wd[2]*f;const e=WX(X,Y,Z);return o.d(x-e.x,y-e.y,z-e.z)}});
 const mq=new THREE.Matrix4().makeRotationFromQuaternion(j.qd).elements,wx={x:0,y:0,z:0};function WX(X,Y,Z){wx.x=mq[0]*X+mq[4]*Y+mq[8]*Z;wx.y=mq[1]*X+mq[5]*Y+mq[9]*Z;wx.z=mq[2]*X+mq[6]*Y+mq[10]*Z;return wx}
 const bk=rr=>ang(kap(T(0,-.85,-.01),Tp(0,pj-.4,-.02),(.60*Math.sqrt(bh)+rr)*b,(.74*Math.sqrt(bh)+rr)*b,{n:A(fp),pipih:.72,k:.13}));
 const luar=S.jaket?[...tubuh(r),bk(r*.8),...paha(.105,.30)]:null,min=(L,x,y,z)=>{let m=9;for(const o of L){const e=o.d(x,y,z);if(e<m)m=e}return m};
 const cb=(j.cubit||[]);
 // kaos
 const km=[...tubuh(.02),kap(T(0,-1.0,.0),Tp(0,uj-.55,.0),.55*b,.60*b,{n:A(fp),pipih:.72,k:.14}),...paha(.045,.22),fungsi((x,y,z)=>uj+.05*ns(x*3,1,z*3)-lp(x,y,z).y,...SM,{op:'&',k:.02})];
 for(const q of cb)km.push(kap(T(.02,-.52,.26*b),A(q),.20,.10,{k:.12}));
 if(luar)km.push(fungsi((x,y,z)=>min(luar,x,y,z)+.045,...SM,{op:'&',k:.02}));
 for(const q of cb)km.push(kap(T(.02,-.52,.30*b),A(q),.15,.09,{k:.10}));
 km.push(elip(T(0,-.06,.13),[.265,.36,.40],{op:'-',k:.03,rot:rot(j.qd)}),...tekan(S.jaket?.085:.028));
 M.push(['kaos',jala(km,vx,{disp:(x,y,z)=>D(x,y,z)*.6}),['dad','pel']]);
 const info={luar,kaos:null,buka};
 if(S.jaket){const J=[...luar,...atas('L',r),...atas('R',r)],n0=J.length;
  J.push(ang(fungsi((x,y,z)=>pj+.04*ns(x*2,3,z*2)-lp(x,y,z).y,...SM,{op:'&',k:.02})));// rongga ikut bergeser bersama lipatan, jadi tebal kain tetap dan lekuk yang dalam tidak bisa jadi lubang
  const rg=[...tubuh(r*.35),bk(r*.2),...paha(.062,.34)],bt=(q,f)=>[0,1,2].map(i=>f(...rg.map(o=>o[q][i])));const tk0=S.tekan||[];// di bekas tekanan jaket melapisi tubuh lawan setebal kain, bukan terpotong
  J.push(fungsi((x,y,z)=>{const e=min(rg,x,y,z);return(tk0.length&&e<.1?Math.max(e,.062-min(tk0,x,y,z)):e)-2*D(x,y,z)},bt('lo',Math.min).map(v=>v-.15),bt('hi',Math.max).map(v=>v+.15),{op:'-',k:.015}));
  const cel=y=>lerp(.05,.17,buka)+Math.max(0,-y-.2)*.19*buka;
  if(buka>0)J.push(ang(fungsi((x,y,z)=>{const p=lok(x,y,z);return Math.max(Math.abs(p.x)-cel(p.y),-p.z)},...SM,{op:'-',k:.025})));
  J.push(fungsi((x,y,z)=>{const p=lok(x,y,z);return Math.max(Math.hypot(p.x*1.02,p.z)-.265,-(p.y+.36))},T(0,0,0).map(v=>v-.8),T(0,0,0).map(v=>v+.8),{op:'-',k:.02}));
  for(const q of cb)J.push(kap(T(.36,-.50,.30*b),A(q),.13,.075,{k:.10}));J.push(...tekan(.012));
  info.jaketOps=J;info.D=D;M.push(['jaket',jala(J,vx,{disp:D}),['dad','pel','aL','aR','tL','tR']]);
  for(const c of['L','R']){const e=j['el'+c],w=j['wr'+c],d=w.clone().sub(e).normalize(),m=e.clone().lerp(w,u),o=[kap(at(e,j['sh'+c],.10),A(e),.158*b+r,.155*b+r,{k:.05}),...bawah(c,r,0,u)];
   if(S.lengan=='gulung')o.push(kap(A(m.clone().addScaledVector(d,-.10)),A(m.clone().addScaledVector(d,-.02)),.20*b+r,.20*b+r,{k:.02}));o.push(kap(A(m.clone().addScaledVector(d,.10)),A(m.clone().addScaledVector(d,.4)),.125*b+r*.55,.125*b+r*.55,{op:'-',k:.012}));
   const jp=S.jepit?.[c];if(jp)o.push(...jp);M.push(['lengan'+c,jala(o,vx,{disp:D}),['a'+c,'f'+c]]);
   if(S.perban){const q=[];for(let i=0;i<2;i++)q.push(kap(A(w.clone().addScaledVector(d,.055+i*.07)),A(w.clone().addScaledVector(d,.10+i*.07)),.128+.008*(i%2),.128+.008*(i%2),{k:.02}));if(jp)q.push(...jp);M.push(['perban'+c,jala(q,vx*.8),['f'+c]])}
   if(S.ban&&c=='L'){const h=j['sh'+c],dd=e.clone().sub(h).normalize(),p0=h.clone().lerp(e,.42),q=[...atas(c,r+.028),fungsi((x,y,z)=>Math.abs((x-p0.x)*dd.x+(y-p0.y)*dd.y+(z-p0.z)*dd.z)-.17,...SM,{op:'&',k:.015})];M.push(['ban',jala(q,vx,{disp:D}),['a'+c]])}}
  const K=[],lo=T(0,0,0).map(v=>v-.8),hi=T(0,0,0).map(v=>v+.8);
  if(S.jaket=='gakuran')K.push(fungsi((x,y,z)=>{const p=lok(x,y,z),q=Math.hypot(p.x,p.z+.02),t=(p.y+.1)*.16;return Math.max(Math.abs(q-.29-t)-.026,Math.abs(p.y+.06+p.z*.30)-.17,p.z>0?.07+buka*.10+(p.y+.1)*.25-Math.abs(p.x):-1)},lo,hi,{k:.01}));
  K.push(...tekan(.02,.01));M.push(['kerah',jala(K,vx*.8),['dad']]);
  const kc=[],tk=S.tekan||[];for(let i=0;i<5;i++){const y=-.42-i*.36,w=cel(y)+.10,f=z=>Math.min(...J.slice(0,n0).map(e=>e.d(...T(-w,y,z))));let z=1.2;while(z>.1&&f(z)>0)z-=.012;const p=T(-w,y,z+.006);if(lp(...p).y<pj+.1||tk.some(o=>o.d(...p)<.06))continue;kc.push(elip(p,[.05,.05,.03],{k:.001,rot:rot(j.qd)}))}if(kc.length)M.push(['kancing',jala(kc,.0115),['dad','pel']])}
 // celana, sepatu
 const cl=[...paha(0,.45)];const sp=[],sl=[],tl=[];for(const c of['L','R']){const s=c=='L'?1:-1,h=j['hp'+c],k=j['kn'+c],a=j['an'+c],bl=V(0,0,-1).applyQuaternion(j['qf'+c]),F=(x,y,z)=>j.T(j['qf'+c],a,x*1.18,y*1.12,z*1.2),be=k.clone().lerp(a,.38).addScaledVector(bl,.05);
  cl.push(kap(at(h,k,.40),A(k),lerp(c0,c1,.35)*b,c1*b,{k:.1}),kap(A(k),A(be),c1*b,c2*b,{k:.06}),kap(A(be),at(k,a,.95),c2*b,c3*b,{k:.08}));const nf=A(V(0,1,0).applyQuaternion(j['qf'+c]));
  sp.push(kap(F(0,-.02,-.10),F(0,.10,-.06),.135,.13,{k:.05}),kap(F(0,-.13,-.08),F(s*.02,-.155,.36),.135,.125,{k:.08,n:nf,pipih:.95}),elip(F(s*.02,-.165,.45),[.155,.115,.20],{k:.06,rot:rot(j['qf'+c])}),kap(F(0,.0,.13),F(0,-.05,.27),.085,.075,{k:.05}));
  sl.push(kap(F(0,-.232,-.13),F(s*.025,-.232,.46),.148,.156,{k:.02,n:nf,pipih:.36}));for(let i=0;i<3;i++)tl.push(kap(F(-.07,.035-i*.03,.20+i*.085),F(.07,.035-i*.03,.20+i*.085),.018,.018,{k:.004}))}
 cl.push(...tekan(.02));M.push(['celana',jala(cl,vx,{disp:(x,y,z)=>Dc(x,y,z)*.9}),['pel','tL','tR','sL','sR']],['sepatu',jala(sp,vx*.85),['kL','kR']],['sol',jala([...sl,...tl],vx*.85),['kL','kR']]);
 info.kaosOps=km;return{bagian:M,j,info}}
const E3=new THREE.Euler(),rot=q=>{E3.setFromQuaternion(q);return[E3.x,E3.y,E3.z].map(v=>v*180/Math.PI)};
