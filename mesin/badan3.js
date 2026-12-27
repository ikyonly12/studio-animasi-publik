// Badan untuk gerakan besar. Tiap gambar dipahat ulang berlapis: kulit < celana < kaos < jaket, jadi lapisan dalam tidak bisa keluar.
// Bekas tekanan dari tubuh lawan dipahat ke semua lapisan. p0 = titik yang sama di pose acuan, tempat kuas dan tinta menempel.
import * as THREE from './three/three.module.js';
import {V,lerp,clamp,sm,ns,elip,kap,fungsi,jala as jala0} from './pahat.js';import {tangan} from './badan.js';import {lipatan} from './badan2.js';import {rk} from './laga.js';import {batang,PROFIL} from './otot.js';
const A=v=>[v.x,v.y,v.z],SM=[[-30,-12,-30],[30,30,30]],dua=f=>[f(-1),f(1)];
const jala=(o,v,e)=>jala0(o.some(q=>(q.op||'+')=='+'&&q.lo[1]<.05)?[...o,fungsi((x,y,z)=>.015-y,[-30,-9,-30],[30,30,30],{op:'&',k:.03})]:o,v,{...e,blok:8});
const ruang=(o,q)=>{const m=new THREE.Matrix4().makeRotationFromQuaternion(q.clone().invert()).elements,r={x:0,y:0,z:0};return(x,y,z)=>{x-=o.x;y-=o.y;z-=o.z;r.x=m[0]*x+m[4]*y+m[8]*z;r.y=m[1]*x+m[5]*y+m[9]*z;r.z=m[2]*x+m[6]*y+m[10]*z;return r}};
// ---- tulang untuk mengembalikan titik ke pose acuan
export function tulang(j){const L={},put=(n,a,b,q,r)=>L[n]={a,b,q,r},ayun=(q,d,a,b)=>{const u=V(...d).normalize().applyQuaternion(q);return new THREE.Quaternion().setFromUnitVectors(u,b.clone().sub(a).normalize()).multiply(q)};
 put('pel',j.pel,j.pin,j.qp,.42);put('dad',j.pin,j.leh,j.qd,.48);for(const[c,s]of[['L',1],['R',-1]]){const qa=ayun(j.qd,[s*.3,-1,.1],j['sh'+c],j['el'+c]);put('a'+c,j['sh'+c],j['el'+c],qa,.2);put('f'+c,j['el'+c],j['wr'+c],ayun(qa,[s*.2,-1,.3],j['el'+c],j['wr'+c]),.16);const qt=ayun(j.qp,[0,-1,.1],j['hp'+c],j['kn'+c]);put('t'+c,j['hp'+c],j['kn'+c],qt,.3);put('s'+c,j['kn'+c],j['an'+c],ayun(qt,[0,-1,-.15],j['kn'+c],j['an'+c]),.25);put('k'+c,j['an'+c],j['an'+c].clone().add(V(0,-.1,.4).applyQuaternion(j['qf'+c])),j['qf'+c],.15)}return L}
const DIAM={pel:[0,1,0],put:[0,0,0],dada:[0,0,0],kep:[0,0,0],tL:[1.1,-1.9,.3],tR:[-1.1,-1.9,.3],sL:[.6,0,-1],sR:[-.6,0,-1],kL:[.0,0,-.7],kR:[0,0,.7]};
const acuan=new Map();export const rangkaAcuan=(B,s)=>{const k=s+JSON.stringify(B);if(!acuan.has(k)){const j=rk({...DIAM,kL:[.55*s,0,0,0,0],kR:[-.55*s,0,0,0,0]},B,s,0);acuan.set(k,{j,L:tulang(j)})}return acuan.get(k)};
export function kembalikan(g,L,L0,set){const p=g.attributes.position.array,n=g.attributes.normal.array,P=new Float32Array(p.length),N=new Float32Array(p.length),T=set.map(k=>{const a=L[k],b=L0[k],m=new THREE.Matrix4().makeRotationFromQuaternion(b.q.clone().multiply(a.q.clone().invert())).elements,d=a.b.clone().sub(a.a);return{a:a.a,o:b.a,m,d,l:d.lengthSq()||1e-6,r:a.r}});
 for(let i=0;i<p.length;i+=3){let W=0,X=0,Y=0,Z=0,U=0,Vv=0,Q=0;for(const t of T){const x=p[i]-t.a.x,y=p[i+1]-t.a.y,z=p[i+2]-t.a.z,u=clamp((x*t.d.x+y*t.d.y+z*t.d.z)/t.l),e=Math.max(0,Math.hypot(x-t.d.x*u,y-t.d.y*u,z-t.d.z*u)-t.r*.7),w=1/Math.pow(.06+e,5),m=t.m;W+=w;X+=w*(m[0]*x+m[4]*y+m[8]*z+t.o.x);Y+=w*(m[1]*x+m[5]*y+m[9]*z+t.o.y);Z+=w*(m[2]*x+m[6]*y+m[10]*z+t.o.z);const a=n[i],b=n[i+1],c=n[i+2];U+=w*(m[0]*a+m[4]*b+m[8]*c);Vv+=w*(m[1]*a+m[5]*b+m[9]*c);Q+=w*(m[2]*a+m[6]*b+m[10]*c)}P[i]=X/W;P[i+1]=Y/W;P[i+2]=Z/W;const l=Math.hypot(U,Vv,Q)||1;N[i]=U/l;N[i+1]=Vv/l;N[i+2]=Q/l}
 g.setAttribute('p0',new THREE.BufferAttribute(P,3));g.setAttribute('n0',new THREE.BufferAttribute(N,3));return g}
// bentuk tangan + lengan bawah satu sisi, dipakai juga sebagai cetakan bekas tekanan di tubuh lawan
export const cetakan=(j,c,tambah=0)=>{const o=[],B=j.B,b=B.tebal,s=c=='L'?1:-1,e=j['el'+c],w=j['wr'+c];tangan(o,w,e,j['h'+c],s,B.tangan);const d=w.clone().sub(e).normalize();o.push(elip(A(w.clone().addScaledVector(d,.26*B.tangan)),[.19*B.tangan,.19*B.tangan,.19*B.tangan],{}));o.push(kap(A(e.clone().lerp(w,.02)),A(w),.165*b*(B.isiLengan||1)+.085,.115*b*(B.isiLengan||1)+.10,{}));return o.map(q=>({...q,lo:q.lo.map(v=>v-tambah),hi:q.hi.map(v=>v+tambah),d:(x,y,z)=>q.d(x,y,z)-tambah}))};
// sepatu + tulang kering yang menendang: cetakan tekanan di badan lawan, pasangan cetakan() untuk kaki
export const cetakanKaki=(j,c)=>{const B=j.B,b=B.tebal*(B.isiKaki||1),a=j['an'+c],k=j['kn'+c],F=(x,y,z)=>j.T(j['qf'+c],a,x,y,z);return[kap(A(a),A(k.clone().lerp(a,.35)),.24*b+.02,.27*b+.03,{}),kap(F(0,-.16,-.12),F(0,-.18,.52),.17,.17,{}),kap(F(0,.08,-.08),F(0,-.05,.25),.17,.13,{})]};
const halus=(O,x,y,z)=>{let F=9;for(const o of O){const k=o.k??.03,e=o.d(x,y,z),h=Math.max(k-Math.abs(F-e),0)/k;F=Math.min(F,e)-h*h*k*.25}return F};
export function badan3(j,S={}){const B=j.B,vx=S.vox||.014,b=B.tebal,bh=B.bahu,lg=B.longgar,fw=V(0,0,1).applyQuaternion(j.qd),fp=V(0,0,1).applyQuaternion(j.qp),M=[],D=lipatan(j,B.lipat,0),Dc=lipatan(j,B.lipat,1),lok=ruang(j.leh,j.qd),lp=ruang(j.pel,j.qp),T=(x,y,z)=>j.T(j.qd,j.leh,x,y,z),Tp=(x,y,z)=>j.T(j.qp,j.pel,x,y,z),at=(p,q,t)=>A(p.clone().lerp(q,t));
 const tekan=(d,k=.05)=>(S.tekan||[]).map(o=>({...o,lo:o.lo.map(v=>v-d),hi:o.hi.map(v=>v+d),d:(x,y,z)=>o.d(x,y,z)-d,op:'-',k}));
 const ot=B.otot||0,op=Math.max(0,ot),pt=B.perut||0,la=b*(B.isiLengan||1),ls=la<.95?la:.95+(la-.95)*.42,pg=B.panggul||1;const[c0,c1,c2,c3]=(S.celana||[.36,.27,.25,.22]).map((v,i)=>v*(i<3?B.isiKaki||1:Math.sqrt(B.isiKaki||1)));
 const sD=V(1,0,0).applyQuaternion(j.qd),sP=V(1,0,0).applyQuaternion(j.qp),mt=clamp(.42+ot*.55,0,1.15),wd0=lerp(1,bh,.45),yD=y=>V(...T(0,y,0)),yP=y=>V(...Tp(0,y,0));
 const PR=PROFIL.rusuk.map(([y,f,k,l,d,m])=>{const u=sm(-.75,-1.5,y),w=lerp(B.dada*wd0,B.pinggang,u),e=lerp(B.dada,lerp(1,B.pinggang,.7),u);return[y,f*e,k*e,l*w,d*w,m]}),PP=PROFIL.pinggul.map(([y,f,k,l,d,m])=>{const u=sm(.55,.05,y),w=lerp(B.pinggang,pg,u),e=lerp(lerp(1,B.pinggang,.7),lerp(1,pg,.6),u);return[y,f*e,k*e,l*w,d*w,m]});
 const panggul=(r,o)=>batang(yP(.78),yP(-.20),fp,sP,PP,{r,skala:b,otot:ot,gembung:.05,k:.14,tutup:.5,...o});
 // batang tubuh: rangka rusuk + pinggul, lalu otot besar yang menyambung ke bahu (trapesius, dada, sayap)
 const tubuh=r=>{const hu=(s,t,x,y,z)=>{const c=s>0?'L':'R';return A(j['sh'+c].clone().lerp(j['el'+c],t).add(V(x*s,y,z).applyQuaternion(j.qd)))},w=wd0*B.dada,ra=Math.min(b,la*1.08),kh=r>.01?.20:.075;// kain menjembatani lekuk otot kecil
  return[batang(yD(-.06),yD(-1.70),fw,sD,PR,{r,skala:b,otot:ot,gembung:.08,k:.14,tutup:.35}),panggul(r,{k:.13}),
  // trapesius landai dari leher ke ujung bahu, lalu tulang selangka
  ...dua(s=>kap(T(0,.02+.03*op,-.12),hu(s,0,-.12,-.02,-.05),(.125+.03*op)*b+r*.7,(.10+.02*op)*b+r*.7,{k:.20})),
  ...dua(s=>kap(T(s*.14,-.17,.07),hu(s,.0,-.06,-.01,.05),(.105+.02*mt)*b+r,(.10+.02*mt)*b+r,{k:.12})),...dua(s=>kap(T(s*.30*bh,-.40,-.01),hu(s,.03,-.05,-.03,-.01),(.21+.02*mt)*b+r,(.13+.03*mt)*b+r,{k:.16})),
  // dada: lempeng lebar yang mengerucut dan masuk ke lengan atas, bukan bola
  ...dua(s=>kap(T(s*.18*w,-.64,.285*b*B.dada),T(s*.42*w,-.58,.225*b*B.dada),(.18+.035*mt)*b+r,(.17+.035*mt)*b+r,{k:.11-.03*op,n:A(fw),pipih:.80})),
  ...dua(s=>kap(T(s*.40*w,-.52,.17*b),hu(s,.17,-.02,0,.06),(.15+.04*mt)*b+r,(.105+.02*mt)*ra+r,{k:.14})),
  // sayap punggung ke ketiak, belikat, dan sepasang otot tulang belakang yang meninggalkan alur di tengah
  ...dua(s=>kap(T(s*.50*w,-.80,-.10),hu(s,.16,-.04,0,-.07),(.15+.05*mt)*b+r,(.11+.02*mt)*ra+r,{k:.16})),
  ...dua(s=>kap(T(s*.52*w,-.80,-.10),T(s*.38*wd0,-1.40,-.06),(.14+.055*mt)*b+r,(.09+.02*mt)*b+r,{k:.16})),
  ...dua(s=>elip(T(s*.30*w,-.56,-.27*b),[.20*b+r,.28*b+r,(.12+.03*mt)*b+r],{k:.08,rot:rot(j.qd)})),
  ...dua(s=>kap(T(s*.115,-.75,-.30*b),Tp(s*.125,.42,-.235*b),(.092+.022*mt)*b+r-(kh>.1?.03:0),(.097+.02*mt)*b+r-(kh>.1?.03:0),{k:kh})),
  ...(pt?[elip(Tp(0,.60,.13),[(.50+.06*pt)*b+r,.50+r,(.33+.17*pt)*b+r],{k:.18,rot:rot(j.qp)})]:dua(s=>kap(T(s*.125,-1.02,.295*b),Tp(s*.105,.34,.262*b),(.088+.026*mt)*b+r-(kh>.1?.03:0),(.085+.018*mt)*b+r-(kh>.1?.03:0),{k:kh})))]};
 // arah depan anggota mengikuti sisi tekukan sendi, jadi bisep, kuadrisep, dan betis selalu di sisi yang benar
 const lt=b*(B.isiKaki||1),tekuk=(p,q,w,f,m)=>{const d=q.clone().sub(p).normalize(),e=w.clone().sub(q).normalize().multiplyScalar(m).add(f);return e.addScaledVector(d,-e.dot(d)).normalize()};
 const dK=c=>tekuk(j['hp'+c],j['kn'+c],j['an'+c],fp.clone().multiplyScalar(.5),-1),dB=c=>{const k=j['kn'+c],a=j['an'+c],d=a.clone().sub(k).normalize(),f=dK(c).addScaledVector(V(0,0,1).applyQuaternion(j['qf'+c]),.6);return f.addScaledVector(d,-f.dot(d)).normalize()},sisi=(c,p,q,f)=>f.clone().cross(q.clone().sub(p).normalize()).multiplyScalar(c=='L'?1:-1);
 const kakiAtas=(c,r,u1=1)=>{const p=j['hp'+c],q=j['kn'+c],f=dK(c);return batang(p,q,f,sisi(c,p,q,f),PROFIL.paha,{r,skala:lt,otot:ot,gembung:.12,u1,k:.09,tutup:.5})},kakiBawah=(c,r,u0=0,u1=1)=>{const p=j['kn'+c],q=j['an'+c],f=dB(c);return batang(p,q,f,sisi(c,p,q,f),PROFIL.betis,{r,skala:lt,otot:ot,gembung:.10,u0,u1,k:.09,tutup:.6})};
 const lutut=(c,r)=>{const k=j['kn'+c],f=dK(c);return elip(A(k.clone().addScaledVector(f,.165*lt)),[.115*lt+r,.14*lt+r,.10*lt+r],{k:.07})};
 const paha=(r,u)=>[panggul(r+.012,{k:.10}),panggul(r+.012,{k:.008}),...dua(s=>elip(Tp(s*.20*pg,-.10,-.20),[.27*b*pg+r,.28+r,.23*b*pg+r],{k:.12,rot:rot(j.qp)})),...['L','R'].map(c=>kakiAtas(c,r+.012,Math.max(.12,u)))];
 // lengan: delta menutup bahu seperti tetes air yang masuk di tengah lengan, bisep dan trisep dari profil
 const depan=c=>tekuk(j['sh'+c],j['el'+c],j['wr'+c],fw.clone().multiplyScalar(.35),1);
 const atas=(c,r)=>{const s=j['sh'+c],e=j['el'+c],f=depan(c),x=sisi(c,s,e,f),q=(t,a,m)=>A(s.clone().lerp(e,t).addScaledVector(x,a*la).addScaledVector(f,m*la));
  return[batang(s,e,f,x,PROFIL.atas,{r,skala:la,otot:ot,k:.08}),kap(q(.10,.030,.0),q(.42,.050,.01),(.192+.03*mt)*la+r,(.115+.02*mt)*la+r,{k:.12}),kap(q(.09,-.02,.075),q(.33,.045,.045),(.150+.025*mt)*la+r,(.11+.015*mt)*la+r,{k:.10}),kap(q(.09,-.01,-.075),q(.33,.045,-.03),(.145+.025*mt)*la+r,(.11+.015*mt)*la+r,{k:.10})]};
 const bawah=(c,r,u0,u1)=>{const e=j['el'+c],w=j['wr'+c],d=w.clone().sub(e).normalize(),f=depan(c).addScaledVector(j['sh'+c].clone().sub(e).normalize(),.6);f.addScaledVector(d,-f.dot(d)).normalize();return[batang(e,w,f,sisi(c,e,w,f),PROFIL.bawah,{r,skala:Math.min(la,1+(la-1)*.75),otot:ot,gembung:.11,u0,u1,k:.07})]};
 const r=.075*lg,u=S.lengan=='gulung'?.40:.96,pj=S.panjang??-.42,uj=S.kaosUjung??(S.masuk?.36:.20),kt=S.ketat||0,kl=S.jaket?1:lerp(1,.80,kt)*(B.dada+.0)*lerp(1,lg/1.05,.5),buka=S.buka??.6,wd=S.angin||[0,0,0],lk=S.jaket?null:S.lenganKaos||'pendek',ul=lk=='panjang'?.94:lk=='pendek'?S.ujungLengan??-.36:null;
 // kulit
 if(lk=='buntung'){const q=[...tubuh(-.012),fungsi((x,y,z)=>(S.polos?.30:uj+.07)-lp(x,y,z).y,...SM,{op:'&',k:.02}),...atas('L',-.004),...atas('R',-.004),...bawah('L',-.004,0,.8),...bawah('R',-.004,0,.8)];M.push(['kulit',jala([...q,...tekan(.04)],vx),['dad','pel','aL','aR','fL','fR']])}
 else M.push(['kulit',jala([...tubuh(-.035),fungsi((x,y,z)=>uj+.06-lp(x,y,z).y,...SM,{op:'&',k:.02}),...tekan(S.jaket?.11:.05)],vx*1.2),['dad','pel']]);
 for(const c of['L','R']){const o=lk=='pendek'?[...atas(c,-.004),...bawah(c,-.004,0,1)]:bawah(c,-.004,lk=='panjang'?.72:S.lengan=='gulung'?.25:.72,1);tangan(o,j['wr'+c],j['el'+c],j['h'+c],c=='L'?1:-1,B.tangan);M.push(['tangan'+c,jala(o,vx*.72),lk=='pendek'?['a'+c,'f'+c]:['f'+c]])}
 // jaket: sampul luar dipakai untuk menahan kaos
 const ang=o=>({...o,lo:o.lo.map(v=>v-.9),hi:o.hi.map(v=>v+.9),d(x,y,z){const p=lok(x,y,z),t=clamp((-p.y-.9)/1.7),f=t*t,s=Math.sign(p.x)*sm(0,.35,Math.abs(p.x)),k=s*.10*f;const X=wd[0]*f+k,Y=wd[1]*f,Z=wd[2]*f;const e=WX(X,Y,Z);return o.d(x-e.x,y-e.y,z-e.z)}});
 const mq=new THREE.Matrix4().makeRotationFromQuaternion(j.qd).elements,wx={x:0,y:0,z:0};function WX(X,Y,Z){wx.x=mq[0]*X+mq[4]*Y+mq[8]*Z;wx.y=mq[1]*X+mq[5]*Y+mq[9]*Z;wx.z=mq[2]*X+mq[6]*Y+mq[10]*Z;return wx}
 const bk=rr=>ang(kap(T(0,-.85,-.01),Tp(0,pj-.4,-.02),(.60*Math.sqrt(bh)+rr)*b,(.74*Math.sqrt(bh)+rr)*b,{n:A(fp),pipih:.72,k:.13}));
 const luar=S.jaket?[...tubuh(r),bk(r*.8),...paha(.105,.30)]:null,min=(L,x,y,z)=>{let m=9;for(const o of L){const e=o.d(x,y,z);if(e<m)m=e}return m};
 const cb=(j.cubit||[]);
 // kaos
 // lengan kaos dipahat menyatu dengan badan kaos supaya bahunya tidak jadi bola; ujung lengan pendek dipotong dan dilubangi lebih dulu
 const rk0=Math.max(.060,(.03+.045*lg)*(1-.5*kt)),lk0=[];if(ul!==null){for(const c of['L','R']){const s=j['sh'+c],e=j['el'+c];lk0.push(...atas(c,rk0));if(ul<0)lk0.push(kap(at(s,e,.10),at(s,e,Math.min(1,-ul+.34)),.200*la+rk0,.225*la+rk0*1.15,{k:.08}))}
  if(ul<0)for(const c of['L','R']){const s=j['sh'+c],e=j['el'+c],d=e.clone().sub(s),l=d.length(),t=(-ul+.18)*l;d.divideScalar(l);const X=(x,y,z)=>(x-s.x)*d.x+(y-s.y)*d.y+(z-s.z)*d.z,R=.62*la,lo=[0,1,2].map(i=>Math.min(s.getComponent(i),e.getComponent(i))-.9),hi=[0,1,2].map(i=>Math.max(s.getComponent(i),e.getComponent(i))+.9);
   lk0.push(fungsi((x,y,z)=>{const h=X(x,y,z),u=Math.hypot(x-s.x-d.x*h,y-s.y-d.y*h,z-s.z-d.z*h);return Math.max(t-h,u-R)},lo,hi,{op:'-',k:.012}),...atas(c,.012).map(q=>({...q,op:'-',k:.012,d:(x,y,z)=>Math.max(q.d(x,y,z),t-.15-X(x,y,z))})))}}
 const km=[...lk0.map(o=>({...o,lenganBaju:1})),...tubuh(.02),kap(T(0,-1.0,.0),Tp(0,uj-.55,.0),.55*b*kl,(S.masuk?.49:.60)*b*kl*lerp(1,pg,.5),{n:A(fp),pipih:lerp(.72,.66,kt),k:.14}),...paha(.045,.22),fungsi((x,y,z)=>uj+.05*ns(x*3,1,z*3)-lp(x,y,z).y,...SM,{op:'&',k:.02})];

 if(lk=='buntung')for(const c of['L','R']){const s=c=='L'?1:-1;km.push(elip(T(s*.80*bh,-.36,-.02),[.36*bh/1.2,.50,.8],{op:'-',k:.03,rot:rot(j.qd)}))}
 for(const q of cb)km.push(kap(T(.02,-.52,.26*b),A(q),.20,.10,{k:.12}));
 if(luar)km.push(fungsi((x,y,z)=>min(luar,x,y,z)+.045,...SM,{op:'&',k:.02}));
 for(const q of cb)km.push(kap(T(.02,-.52,.30*b),A(q),.15,.09,{k:.10}));
 km.push(elip(T(0,lk=='buntung'?-.14:-.06,.13),S.kerahKemeja?[.225,.27,.33]:[.265,lk=='buntung'?.46:.36,.40],{op:'-',k:.03,rot:rot(j.qd)}),...tekan(S.jaket?.085:.028));
 if(!S.polos)M.push(['kaos',jala(km,vx,{disp:(x,y,z)=>D(x,y,z)*lerp(.6,.35,kt)}),ul!==null?['dad','pel','aL','aR']:['dad','pel']]);
 // lengan kaos: ujung terbuka, jadi lengan kelihatan keluar dari kain dan bukan menempel
 if(ul!==null&&ul>0&&!S.polos)for(const c of['L','R']){const e=j['el'+c],w=j['wr'+c],d=w.clone().sub(e).normalize(),m=e.clone().lerp(w,ul),o=[kap(at(e,j['sh'+c],.12),A(e),.165*la+rk0,.165*la+rk0,{k:.05}),...bawah(c,rk0,0,ul),...bawah(c,.012,.5,1).map(q=>({...q,op:'-',k:.012,d:(x,y,z)=>Math.max(q.d(x,y,z),-.16-((x-m.x)*d.x+(y-m.y)*d.y+(z-m.z)*d.z))}))];if(S.jepit?.[c])o.push(...S.jepit[c]);
  M.push(['kaosLengan'+c,jala(o,vx,{disp:(x,y,z)=>D(x,y,z)*.7}),['a'+c,'f'+c]])}
 if(!S.jaket&&S.ban){const c='L',h=j.shL,e=j.elL,dd=e.clone().sub(h).normalize(),p0=h.clone().lerp(e,.34);M.push(['ban',jala([kap(A(h),at(h,e,.7),.31*la+.11,.27*la+.11,{}),fungsi((x,y,z)=>Math.abs((x-p0.x)*dd.x+(y-p0.y)*dd.y+(z-p0.z)*dd.z)-.13,...SM,{op:'&',k:.015})],vx),['aL']])}
 if((!S.jaket||S.lengan=='gulung')&&S.perban)for(const c of['L','R']){const q=[];for(let i=0;i<4;i++)q.push(...bawah(c,.014+.008*(i%2),.60+i*.09,.66+i*.09).map(o=>({...o,k:.02})));M.push(['perban'+c,jala(q,vx*.8),['f'+c]])}
 // kerah kemeja rebah, dasi, dan kancing: duduk di permukaan kain, bukan melayang
 if(S.kerahKemeja){const lo=T(0,0,0).map(v=>v-.8),hi=T(0,0,0).map(v=>v+.8),R0=S.jaket?.255:.27;M.push(['kerahKaos',jala([fungsi((x,y,z)=>{const p=lok(x,y,z),q=Math.hypot(p.x,p.z+.02),h=p.y+.02+p.z*.22;return Math.max(Math.abs(q-R0+h*.34)-.022,h-.10,-.17-h-(p.z>0?.30*Math.max(0,.22-Math.abs(p.x)):0),p.z>0?.02+Math.max(0,.10-h)*.30-Math.abs(p.x):-1)},lo,hi,{k:.01})],vx*.7),['dad']])}
 const km0=km.filter(o=>!o.op),permukaan=(x,y)=>{const f=z=>{const p=T(x,y,z);return halus(km0,...p)-D(...p)*.6};let z=1.2;while(z>.1&&f(z)>0)z-=.012;return z};
 if(S.dasi){const o=[],ys=[-.24,-.50,-.80,-1.10,-1.34],p=ys.map(y=>T(0,y,permukaan(0,y)+.022)),n=A(fw);o.push(elip(T(0,-.24,permukaan(0,-.24)+.03),[.062,.07,.05],{k:.01}));for(let i=0;i<4;i++)o.push(kap(p[i],p[i+1],[.040,.058,.074,.088][i],[.058,.074,.088,.03][i],{n,pipih:.36,k:.012}));M.push(['dasi',jala(o,vx*.7),['dad','pel']])}
 else if(!S.jaket&&S.kerahKemeja){const o=[];for(let i=0;i<4;i++){const y=-.46-i*.30;o.push(elip(T(.03,y,permukaan(.03,y)+.004),[.03,.03,.02],{k:.001}))}M.push(['kancingKaos',jala(o,.0095),['dad','pel']])}
 if(S.sabuk||S.masuk){const y0=.30,o=[...paha(.066,.2).slice(0,2),fungsi((x,y,z)=>Math.abs(lp(x,y,z).y-y0)-.055,...SM,{op:'&',k:.012})];M.push(['sabuk',jala(o,vx*.9),['pel']])}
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
  for(const c of['L','R']){const e=j['el'+c],w=j['wr'+c],d=w.clone().sub(e).normalize(),m=e.clone().lerp(w,u),o=[kap(at(e,j['sh'+c],.10),A(e),.158*la+r,.155*la+r,{k:.05}),...bawah(c,r,0,u)];
   if(S.lengan=='gulung')o.push(kap(A(m.clone().addScaledVector(d,-.10)),A(m.clone().addScaledVector(d,-.02)),.20*la+r,.20*la+r,{k:.02}));o.push(kap(A(m.clone().addScaledVector(d,.10)),A(m.clone().addScaledVector(d,.4)),.125*Math.sqrt(la)+r*.55,.125*Math.sqrt(la)+r*.55,{op:'-',k:.012}));
   const jp=S.jepit?.[c];if(jp)o.push(...jp);M.push(['lengan'+c,jala(o,vx,{disp:D}),['a'+c,'f'+c]]);
   if(0){const q=[];for(let i=0;i<2;i++)q.push(kap(A(w.clone().addScaledVector(d,.055+i*.07)),A(w.clone().addScaledVector(d,.10+i*.07)),.128+.008*(i%2),.128+.008*(i%2),{k:.02}));if(jp)q.push(...jp);M.push(['perban'+c,jala(q,vx*.8),['f'+c]])}
   if(S.ban&&c=='L'){const h=j['sh'+c],dd=e.clone().sub(h).normalize(),p0=h.clone().lerp(e,.42),q=[...atas(c,r+.028),fungsi((x,y,z)=>Math.abs((x-p0.x)*dd.x+(y-p0.y)*dd.y+(z-p0.z)*dd.z)-.17,...SM,{op:'&',k:.015})];M.push(['ban',jala(q,vx,{disp:D}),['a'+c]])}}
  const K=[],lo=T(0,0,0).map(v=>v-.8),hi=T(0,0,0).map(v=>v+.8);
  if(S.jaket=='gakuran')K.push(fungsi((x,y,z)=>{const p=lok(x,y,z),q=Math.hypot(p.x,p.z+.02),t=(p.y+.1)*.16;return Math.max(Math.abs(q-.29-t)-.026,Math.abs(p.y+.06+p.z*.30)-.17,p.z>0?.07+buka*.10+(p.y+.1)*.25-Math.abs(p.x):-1)},lo,hi,{k:.01}));
  const muka=(x,y)=>{const f=z=>{const p=T(x,y,z);return halus(J.slice(0,n0),...p)-D(...p)};let z=1.2;while(z>.1&&f(z)>0)z-=.012;return z};
  // hoodie: tudung rebah di tengkuk dan melingkari leher. blazer: kerah lipat mengikuti tepi bukaan
  if(S.jaket=='hoodie'){K.push(elip(T(0,-.20,-.36),[.36*b,.24,.21],{k:.08,rot:rot(j.qd)}));for(const s of[-1,1])K.push(kap(T(s*.26,-.17,-.20),T(s*.30,-.20,.10),.115,.095,{k:.08}),kap(T(s*.30,-.20,.10),T(s*(cel(-.42)+.09),-.42,muka(s*(cel(-.42)+.09),-.42)),.095,.055,{k:.07}));K.push(elip(T(0,.06,-.06),[.225,.42,.235],{op:'-',k:.05,rot:rot(j.qd)}))}
  if(S.jaket=='blazer')for(const s of[-1,1]){const y=[-.16,-.42,-.72,-1.02],p=y.map((v,i)=>{const x=cel(v)+[.13,.13,.11,.04][i];return T(s*x,v,muka(s*x,v)+.030)}),n=A(fw.clone().add(V(s*.25,0,0).applyQuaternion(j.qd)));K.push(kap(T(s*.24,-.06,-.16),T(s*.25,-.12,.06),.06,.07,{k:.03}),kap(T(s*.25,-.12,.06),p[0],.07,.085,{k:.03}));for(let i=0;i<3;i++)K.push(kap(p[i],p[i+1],[.085,.115,.085][i],[.115,.085,.02][i],{n,pipih:.26,k:.02}))}
  K.push(...tekan(.02,.01));M.push(['kerah',jala(K,vx*.8),['dad']]);
  const kc=[],tk=S.tekan||[];for(let i=0;i<5;i++){const y=-.42-i*.36,w=cel(y)+.10,f=z=>{const p=T(-w,y,z);return halus(J.slice(0,n0),...p)-D(...p)};let z=1.2;while(z>.1&&f(z)>0)z-=.012;const p=T(-w,y,z+.006);if(lp(...p).y<pj+.1||tk.some(o=>o.d(...p)<.06))continue;kc.push(elip(p,[.05,.05,.03],{k:.001,rot:rot(j.qd)}))}if(kc.length)M.push(['kancing',jala(kc,.0115),['dad','pel']])}
 // celana, sepatu
 const cl=[...paha(0,.45)],kk=[],sk=[];const sp=[],sl=[],tl=[];for(const c of['L','R']){const s=c=='L'?1:-1,h=j['hp'+c],k=j['kn'+c],a=j['an'+c],bl=V(0,0,-1).applyQuaternion(j['qf'+c]),ks=lerp(1,(B.tangan||1.16)/1.16,.8),F=(x,y,z)=>j.T(j['qf'+c],a,x*1.18*ks,y*1.12,z*1.2*ks),be=k.clone().lerp(a,.38).addScaledVector(bl,.05);
  const bk2=V(0,0,-1).applyQuaternion(j['qf'+c]),bt=k.clone().lerp(a,.30).addScaledVector(bk2,.055);
  if(S.rok){const L=(q,r)=>q.push(kakiBawah(c,r));kk.push(kakiAtas(c,0));L(kk,0);kk.push(lutut(c,0));const u=S.kaoskaki??.34,dd=a.clone().sub(k).normalize(),m=k.clone().lerp(a,u),q=[];L(q,.022);q.push(fungsi((x,y,z)=>-((x-m.x)*dd.x+(y-m.y)*dd.y+(z-m.z)*dd.z),...SM,{op:'&',k:.012}));sk.push(jala(q,vx*.85));}
  if(S.polos)kk.push(kakiAtas(c,0),kakiBawah(c,0),lutut(c,0));
  cl.push(kakiAtas(c,.035),kakiBawah(c,.032,0,.96),kap(at(h,k,.40),A(k),lerp(c0,c1,.35)*b*.94,c1*b*.94,{k:.1}),kap(A(k),A(be),c1*b*.94,c2*b*.94,{k:.06}),kap(A(be),at(k,a,.95),c2*b*.94,c3*b,{k:.08}));const nf=A(V(0,1,0).applyQuaternion(j['qf'+c]));
  sp.push(kap(F(0,-.02,-.10),F(0,.10,-.06),.135,.13,{k:.05}),kap(F(0,-.13,-.08),F(s*.02,-.155,.36),.135,.125,{k:.08,n:nf,pipih:.95}),elip(F(s*.02,-.165,.45),[.155,.115,.20],{k:.06,rot:rot(j['qf'+c])}),kap(F(0,.0,.13),F(0,-.05,.27),.085,.075,{k:.05}));
  sl.push(kap(F(0,-.232,-.13),F(s*.025,-.232,.46),.148,.156,{k:.02,n:nf,pipih:.36}));for(let i=0;i<3;i++)tl.push(kap(F(-.07,.035-i*.03,.20+i*.085),F(.07,.035-i*.03,.20+i*.085),.018,.018,{k:.004}))}
 if(S.polos){const kakiPolos=[...sp,...sl];M.push(['sepatu',jala(kakiPolos,vx*.85),['kL','kR']],['celana',jala([...paha(.03,.45),fungsi((x,y,z)=>Math.max(-.62-lp(x,y,z).y,lp(x,y,z).y-.36),...SM,{op:'&',k:.015})],vx),['pel','tL','tR']],['kulitKaki',jala(kk,vx*.85),['tL','tR','sL','sR']]);return{bagian:M,j,info:{...info,kaosOps:km,badan:tubuh(.05)}}}
 cl.push(...tekan(.02));
 if(S.rok){// rok dipahat mengelilingi paha di tiap gambar, jadi paha tidak bisa keluar lewat sisi kain; bagian dalamnya tertutup
  const u=+S.rok===1?.90:S.rok,q=['L','R'].map(c=>at(j['hp'+c],j['kn'+c],u).slice()),d=['L','R'].map(c=>j['kn'+c].clone().sub(j['hp'+c]).normalize()),dm=d[0].clone().add(d[1]).normalize(),m=V(...q[0]).lerp(V(...q[1]),.5),o=[...paha(.045,.2).slice(0,4)];
  ['L','R'].forEach((c,i)=>{o.push(kap(A(j['hp'+c]),at(j['hp'+c],j['kn'+c],u+.1),.33*b*(B.isiKaki||1)+.035,.27*b*(B.isiKaki||1)+.05,{k:.12}));const s=i?-1:1,e=V(...q[i]).addScaledVector(d[i],.4).add(up3(j.qp,s*.11,0,0));o.push(kap(A(j['hp'+c].clone().lerp(j['kn'+c],.12).add(up3(j.qp,-s*.07,0,0))),A(e),.31*b*pg+.05,.42*b*pg+.10,{k:.22}))});o.push(kap(Tp(0,-.1,0),A(m.clone().addScaledVector(dm,.4)),.40*b*pg,.50*b*pg,{k:.18}));
  if(luar)o.push(fungsi((x,y,z)=>{const y0=lp(x,y,z).y;return y0<pj-.16?-1:min(luar,x,y,z)+.05-1.2*sm(pj+.02,pj-.16,y0)},...SM,{op:'&',k:.02}));
  o.push(fungsi((x,y,z)=>(x-m.x)*dm.x+(y-m.y)*dm.y+(z-m.z)*dm.z,...SM,{op:'&',k:.02}),fungsi((x,y,z)=>lp(x,y,z).y-.36,...SM,{op:'&',k:.02}),...tekan(.02));info.rokOps=o;info.kakiOps=kk;
  const lipit=(x,y,z)=>{const p=lp(x,y,z),a=Math.atan2(p.x,p.z+.02)/Math.PI*10,f=a-Math.floor(a),v=f<.82?f/.82:(1-f)/.18;return(v-.5)*.075*sm(.28,-.55,p.y)*(luar?sm(pj+.04,pj-.14,p.y):1)};M.push(['rok',jala(o,vx,{disp:lipit}),['pel','tL','tR']],['kulitKaki',jala(kk,vx*.85),['tL','tR','sL','sR']],['kaoskakiL',sk[0],['sL']],['kaoskakiR',sk[1],['sR']])}
 else M.push(['celana',jala(cl,vx,{disp:(x,y,z)=>Dc(x,y,z)*.9}),['pel','tL','tR','sL','sR']]);
 M.push(['sepatu',jala(sp,vx*.85),['kL','kR']],['sol',jala([...sl,...tl],vx*.85),['kL','kR']]);
 info.kaosOps=km;info.badan=[...tubuh(S.jaket?r+.05:.06),...atas('L',S.jaket?r+.03:.10),...atas('R',S.jaket?r+.03:.10)];return{bagian:M,j,info}}
const up3=(q,x,y,z)=>V(x,y,z).applyQuaternion(q);const E3=new THREE.Euler(),rot=q=>{E3.setFromQuaternion(q);return[E3.x,E3.y,E3.z].map(v=>v*180/Math.PI)};
