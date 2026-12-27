// Badan tinggi OVA: otot terbaca, jaket kotak, celana gombrong, lipatan tajam yang bisa diberi garis tinta.
import * as THREE from 'three';
import {V,lerp,clamp,sm,ns,elip,kap,fungsi,jala} from './pahat.js';import {rangka,tangan} from './badan.js';
const A=v=>[v.x,v.y,v.z],PI=Math.PI;
// punggung lipatan bulat, lembah tajam
const lip=t=>Math.abs(Math.sin(t))-.62;
export function lipatan(j,am,cl){const L=[];
 const sendi=(a,b,c,lebar,kuat,f)=>{const u=b.clone().sub(a).normalize(),v=c.clone().sub(b).normalize(),lek=clamp(1-u.dot(v),0,1.4),dalam=v.clone().sub(u);if(dalam.length()<.05)dalam.set(0,0,1);dalam.normalize();const s=u.clone().add(v).normalize(),n=s.clone().cross(dalam).normalize();L.push({p:b,s,i:dalam,n,W:lebar,a:kuat*(.35+.75*lek),f,t:0})};
 const gelang=(a,b,W,k,f)=>{const s=b.clone().sub(a).normalize(),i=V(0,0,1).addScaledVector(s,-s.z).normalize();L.push({p:b,s,i,n:s.clone().cross(i),W,a:k,f,t:1})};
 const kipas=(p,q,x,W,k,f,arah)=>L.push({p,s:V(0,1,0).applyQuaternion(q),i:V(0,0,1).applyQuaternion(q),n:V(1,0,0).applyQuaternion(q),W,a:k,f,t:2,arah});
 if(!cl)for(const c of['L','R']){const s=c=='L'?1:-1;sendi(j['sh'+c],j['el'+c],j['wr'+c],.42,.068,9);gelang(j['el'+c],j['wr'+c],.26,.026,13);kipas(j.leh.clone().add(V(s*.62*j.B.bahu,-.72,0).applyQuaternion(j.qd)),j.qd,s,.50,.040,2.5,s);gelang(j['sh'+c],j['sh'+c].clone().lerp(j['el'+c],.45),.24,.020,8)}
 if(!cl)L.push({p:j.pin.clone().add(V(0,.05,0).applyQuaternion(j.qd)),s:V(0,1,0).applyQuaternion(j.qd),i:V(0,0,1).applyQuaternion(j.qd),n:V(1,0,0).applyQuaternion(j.qd),W:.62,a:.030,f:6,t:3});
 if(cl)for(const c of['L','R']){const s=c=='L'?1:-1;sendi(j['hp'+c],j['kn'+c],j['an'+c],.46,.050,7.5);gelang(j['kn'+c],j['an'+c],.62,.060,8.5)}
 if(cl)L.push({p:j.pel.clone().add(V(0,-.36,.1).applyQuaternion(j.qp)),s:V(0,1,0).applyQuaternion(j.qp),i:V(0,0,1).applyQuaternion(j.qp),n:V(1,0,0).applyQuaternion(j.qp),W:.62,a:.040,f:2.7,t:4});
 if(!cl&&j.cubit)for(const q of j.cubit)for(const s of[-1,1])L.push({p:q,s:V(0,1,0).applyQuaternion(j.qd),i:V(0,0,1).applyQuaternion(j.qd),n:V(1,0,0).applyQuaternion(j.qd),W:.62,a:.060,f:3.4,t:2,arah:s});
 return(x,y,z)=>{let o=0;const g=ns(x*1.9,y*1.5,z*1.9),g2=ns(x*4.1+7,y*3.3,z*4.1);for(const l of L){const X=x-l.p.x,Y=y-l.p.y,Z=z-l.p.z,r=X*X+Y*Y+Z*Z;if(r>l.W*l.W*5)continue;const h=X*l.s.x+Y*l.s.y+Z*l.s.z,d=X*l.i.x+Y*l.i.y+Z*l.i.z,n=X*l.n.x+Y*l.n.y+Z*l.n.z;let e=Math.exp(-r/(l.W*l.W)*1.2),t;
  if(l.t==0){t=h*l.f*(1+.4*sm(.2,-.3,d))+n*2.2+g*1.5;e*=.4+.6*sm(-.18,.14,d)}
  else if(l.t==1){t=h*l.f+Math.sin(Math.atan2(n,d)*1+g*2)*1.1+g*1.3;e=Math.exp(-h*h/(l.W*l.W)*1.6)*(h>0?1:sm(-l.W*1.9,0,h))}
  else if(l.t==2){t=Math.atan2(h,-n*l.arah+.12)*l.f+g*1.2;e*=sm(.12,.36,Math.hypot(h,n))}
  else if(l.t==3){t=h*l.f+Math.abs(n)*3.4*(d>0?1:-1)+n*2+g*1.6}
  else{t=Math.atan2(Math.abs(n)+.02,-h+.25)*l.f+h*2+g*1.2;e*=sm(.14,.42,Math.hypot(h,n))}
  o+=l.a*e*lip(t)*(.8+.4*g2)}return o*am*1.55}}
export function badan2(P,Bb={},S={}){const j=rangka(P,{jenjang:.07,naik:.09,...Bb}),B=j.B,vx=B.vox,b=B.tebal,bh=B.bahu,fw=V(0,0,1).applyQuaternion(j.qd),fp=V(0,0,1).applyQuaternion(j.qp),M=[],D=lipatan(j,B.lipat,0),Dc=lipatan(j,B.lipat,1);
 const T=(x,y,z)=>j.T(j.qd,j.leh,x,y,z),Tp=(x,y,z)=>j.T(j.qp,j.pel,x,y,z),inv=j.qd.clone().invert(),ip=j.qp.clone().invert(),ruang=(o,q)=>{const m=new THREE.Matrix4().makeRotationFromQuaternion(q).elements,r={x:0,y:0,z:0};return(x,y,z)=>{x-=o.x;y-=o.y;z-=o.z;r.x=m[0]*x+m[4]*y+m[8]*z;r.y=m[1]*x+m[5]*y+m[9]*z;r.z=m[2]*x+m[6]*y+m[10]*z;return r}},lok=ruang(j.leh,inv),lp=ruang(j.pel,ip),SM=[[-9,-9,-9],[9,9,9]],dua=f=>[f(-1),f(1)];
 // tubuh: sangkar rusuk, dada, punggung lebar, selangka, pinggang ramping
 const tubuh=r=>[elip(T(0,-.88,-.03),[(.56*B.dada+r)*b,.74+r,(.37+r)*b],{k:.1}),...dua(s=>elip(T(s*.27*bh,-.66,.17),[(.31+r)*b,.24+r,(.20+r)*b],{k:.09})),...dua(s=>kap(T(s*.55*bh,-.55,-.08),T(s*.33,-1.42,-.02),(.18+r)*b,(.13+r)*b,{k:.14})),
  kap(T(-.64*bh,-.27,-.03),T(.64*bh,-.27,-.03),(.18+r)*b,(.18+r)*b,{k:.10}),...dua(s=>kap(T(0,.06,-.09),T(s*.62*bh,-.14,-.06),(.15*b+r),(.13*b+r),{k:.12})),kap(A(j.pin),Tp(0,.2,0),(.43*B.pinggang+r)*b,(.45*B.pinggang+r)*b,{n:A(fp),pipih:.7,k:.16})];
 const lengan=(c,r,u)=>{const s=j['sh'+c],e=j['el'+c],w=e.clone().lerp(j['wr'+c],u),at=(q,p,t)=>A(q.clone().lerp(p,t));return[kap(A(s),at(s,e,.34),(.265*b+r*.9),(.235*b+r*.8),{k:.12}),kap(at(s,e,.3),A(e),(.20*b+r),(.155*b+r),{k:.1}),kap(A(e),at(e,w,.4),(.155*b+r),(.165*b+r),{k:.05}),kap(at(e,w,.4),A(w),(.165*b+r),(.115*b+r*1.15),{k:.08})]};
 const kul=tubuh(-.02);for(const c of['L','R']){const s=c=='L'?1:-1;kul.push(...lengan(c,0,1));const e=j['el'+c],h=j['sh'+c];kul.push(kap(A(h.clone().lerp(e,.42).addScaledVector(fw,.05)),A(h.clone().lerp(e,.74).addScaledVector(fw,.045)),.13*b,.11*b,{k:.07}));tangan(kul,j['wr'+c],e,j['h'+c],s,B.tangan)}
 M.push(['kulit',jala(kul,vx*.8)]);
 // kaos menggantung lurus dari dada, ujung di luar celana
 const uj=S.kaosUjung??.20;const kotakK=(r,y0)=>kap(T(0,-1.0,.0),Tp(0,y0-.55,.0),(.55+r)*b,(.60+r)*b,{n:A(fp),pipih:.72,k:.14});
 const km=[...tubuh(.02),kotakK(.0,uj),fungsi((x,y,z)=>uj+.05*ns(x*3,1,z*3)-lp(x,y,z).y,...SM,{op:'&',k:.02}),elip(T(0,-.06,.13),[.265,.36,.40],{op:'-',k:.03})];
 if(!S.jaket)for(const c of['L','R'])km.splice(8,0,kap(A(j['sh'+c]),A(j['sh'+c].clone().lerp(j['el'+c],.6)),.29*b,.29*b,{k:.1}));
 M.push(['kaos',jala(km,vx,{disp:(x,y,z)=>D(x,y,z)*.75})]);
 if(S.jaket){const buka=S.buka??.6,pj=S.panjang??-.42,r=.075*B.longgar,u=S.lengan=='gulung'?.40:.96,wd=S.angin||[0,0,0];
  // angin menggeser ujung jaket, makin bawah makin jauh
  const ang=o=>({...o,lo:o.lo.map(v=>v-.6),hi:o.hi.map(v=>v+.6),d(x,y,z){const p=lok(x,y,z),t=clamp((-p.y-.9)/1.7);const f=t*t,s=Math.sign(p.x)*sm(0,.35,Math.abs(p.x));return o.d(x-wd[0]*f-s*.10*f,y-wd[1]*f,z-wd[2]*f)}});
  const bk=rr=>ang(kap(T(0,-.85,-.01),Tp(0,pj-.4,-.02),(.60*Math.sqrt(bh)+rr)*b,(.74*Math.sqrt(bh)+rr)*b,{n:A(fp),pipih:.72,k:.13}));
  const J=[...tubuh(r),bk(r*.8),...lengan('L',r,u),...lengan('R',r,u)],n0=J.length;
  J.push(ang(fungsi((x,y,z)=>pj+.04*ns(x*2,3,z*2)-lp(x,y,z).y,...SM,{op:'&',k:.02})));
  for(const d of[...tubuh(r*.35),bk(r*.2)])J.push({...d,op:'-',k:.015});
  const cel=y=>lerp(.05,.17,buka)+Math.max(0,-y-.2)*.19*buka+(S.jaket=='blazer'?.14*sm(-1.4,-.2,y):0);
  if(buka>0)J.push(ang(fungsi((x,y,z)=>{const p=lok(x,y,z);return Math.max(Math.abs(p.x)-cel(p.y),-p.z)},...SM,{op:'-',k:.025})));
  for(const c of['L','R']){const e=j['el'+c],w=j['wr'+c],d=w.clone().sub(e).normalize(),m=e.clone().lerp(w,u);J.push(kap(A(m.clone().addScaledVector(d,.10)),A(m.clone().addScaledVector(d,.4)),.125*b+r*.55,.125*b+r*.55,{op:'-',k:.012}));if(S.lengan=='gulung')J.push(kap(A(m.clone().addScaledVector(d,-.10)),A(m.clone().addScaledVector(d,-.02)),.20*b+r,.20*b+r,{k:.02}),kap(A(m.clone().addScaledVector(d,-.06)),A(m.clone().addScaledVector(d,.3)),.15*b+r*.8,.15*b+r*.8,{op:'-',k:.012}))}
  J.push(fungsi((x,y,z)=>{const p=lok(x,y,z);return Math.max(Math.hypot(p.x*1.02,p.z)-.265,-(p.y+.36))},T(0,0,0).map(v=>v-.8),T(0,0,0).map(v=>v+.8),{op:'-',k:.02}));
  M.push(['jaket',jala(J,vx,{disp:D})]);
  const K=[],lo=T(0,0,0).map(v=>v-.8),hi=T(0,0,0).map(v=>v+.8);
  if(S.jaket=='gakuran')K.push(fungsi((x,y,z)=>{const p=lok(x,y,z),q=Math.hypot(p.x,p.z+.02),t=(p.y+.1)*.16;return Math.max(Math.abs(q-.29-t)-.026,Math.abs(p.y+.06+p.z*.30)-.17,p.z>0?.07+buka*.10+(p.y+.1)*.25-Math.abs(p.x):-1)},lo,hi,{k:.01}));
  if(S.jaket=='hoodie')K.push(fungsi((x,y,z)=>{const p=lok(x,y,z),a=Math.atan2(p.x,p.z+.02),q=.5-.5*Math.cos(a),R=.30+q*.14,Y=-.26+q*.26;return Math.max(Math.hypot(Math.hypot(p.x,p.z+.02)-R,(p.y-Y)*.72)-(.05+q*.12),p.z>0?.17-Math.abs(p.x):-1)},lo,hi,{k:.02}));
  if(S.jaket=='blazer')for(const s of[1,-1])K.push(kap(T(s*.30,-.06,.05),T(s*.37,-1.05,.42),.04,.02,{k:.03}),kap(T(s*.3,.02,-.05),T(0,.08,-.33),.05,.05,{k:.04}),kap(T(s*.31,-.08,.12),T(s*.38,-.46,.40),.045,.055,{k:.06}));
  M.push(['kerah',jala(K,vx*.75)]);
  if(S.jaket!='hoodie'){const kc=[];for(let i=0;i<5;i++){const y=-.42-i*.36,w=cel(y)+.10,f=z=>Math.min(...J.slice(0,n0).map(e=>e.d(...T(-w,y,z))));let z=.95;while(z>.1&&f(z)>0)z-=.01;kc.push(elip(T(-w,y,z+.006),[.05,.05,.026],{k:.001}))}M.push(['kancing',jala(kc,.01)])}}
 // celana: [pinggul,lutut,betis,mata kaki]
 const[c0,c1,c2,c3]=S.celana||[.36,.27,.25,.22],cl=[kap(Tp(-.15,.0,0),Tp(.15,.0,0),.38*b,.38*b,{k:.1,n:A(fp),pipih:.86}),kap(Tp(0,.05,0),Tp(0,.42,0),.45*B.pinggang*b,.44*B.pinggang*b,{k:.1,n:A(fp),pipih:.76}),...dua(s=>elip(Tp(s*.19,-.12,-.17),[.25*b,.27,.23*b],{k:.1}))],sp=[],sl=[],tl=[];
 for(const c of['L','R']){const s=c=='L'?1:-1,h=j['hp'+c],k=j['kn'+c],a=j['an'+c],at=(p,q,t)=>A(p.clone().lerp(q,t)),bl=V(0,0,-1).applyQuaternion(j['qf'+c]),F=(x,y,z)=>j.T(j['qf'+c],a,x*1.18,y*1.12-.0,z*1.2);
  cl.push(kap(A(h),at(h,k,.45),c0*b,lerp(c0,c1,.35)*b,{k:.09}),kap(at(h,k,.45),A(k),lerp(c0,c1,.35)*b,c1*b,{k:.1}),kap(A(k),A(k.clone().lerp(a,.38).addScaledVector(bl,.05)),c1*b,c2*b,{k:.06}),kap(A(k.clone().lerp(a,.38).addScaledVector(bl,.05)),at(k,a,.95),c2*b,c3*b,{k:.08}));
  sp.push(kap(F(0,-.02,-.10),F(0,.10,-.06),.135,.13,{k:.05}),kap(F(0,-.13,-.08),F(s*.02,-.155,.36),.135,.125,{k:.08,n:[0,1,0],pipih:.95}),elip(F(s*.02,-.165,.45),[.155,.115,.20],{k:.06}),kap(F(0,.0,.13),F(0,-.05,.27),.085,.075,{k:.05}));
  sl.push(kap(F(0,-.232,-.13),F(s*.025,-.232,.46),.148,.156,{k:.02,n:[0,1,0],pipih:.36}));for(let i=0;i<3;i++)tl.push(kap(F(-.07,.035-i*.03,.20+i*.085),F(.07,.035-i*.03,.20+i*.085),.018,.018,{k:.004}))}
 M.push(['celana',jala(cl,vx,{disp:Dc})],['sepatu',jala(sp,vx*.75)],['sol',jala([...sl,...tl],vx*.75)]);
 return{bagian:M,j}}
