// Badan tokoh: dari naskah jadi pose tiap saat. Muka, arah pandang, bola mata, tangan yang memegang, isyarat waktu bicara, langkah yang menapak, dan laku seluruh badan.
import {T,V,kl,mix,ss,der} from './inti.js';import {EKSPRESI,irama,mukaBadan} from './tokoh.js';
const PI=Math.PI,sudut=a=>Math.atan2(Math.sin(a),Math.cos(a)),muncul=(a,b,x)=>ss(a,b,x);
export const LAKU=['diam','jalan','lari','duduk','jongkok','lompat','jatuh','bangun','lambai','tunjuk','pegang','angkat','tepuk','peluk','tutupmuka','angguk','geleng','bilang','lihat','naik','turun','hilang','rebah'];
export const GESTUR=['lambai','tunjuk','pegang','angkat','tepuk','peluk','tutupmuka','angguk','geleng','jongkok','lompat','jatuh','bangun'];
// lama bawaan tiap laku kalau tidak ditulis (0: sampai diganti)
export const LAMA={angguk:.9,geleng:1.1,lompat:.9,jongkok:0,jatuh:0,bangun:0};
// sikap istirahat yang tenang untuk tokoh cerita. Sikap khas warga (melambai, menopang) cuma dipakai kalau ditulis
const TENANG={lambai:'saku',ajak:'saku',topang:'perut',pipi:'perut',angkat:0,pegang:'pegang',pinggang1:'pinggang1'};
export const tenang=s=>s in TENANG?TENANG[s]:s;
// perasaan ikut terasa di badan: condong, tunduk, turun naik
const RASA={kaget:{condong:-.10,tunduk:-.10},takut:{condong:-.07,tunduk:.04,jk:.06},sedih:{condong:.05,tunduk:.17},marah:{condong:.07,tunduk:.06},cemas:{condong:.02,tunduk:.07},tawa:{condong:-.05,tunduk:-.08},terpukau:{condong:-.03,tunduk:-.10},lega:{condong:-.02,tunduk:-.02},bingung:{teleng:.13},serius:{tunduk:.03}};
// jongkok, lompat, jatuh: dibaca juga oleh kamera, supaya kepala yang turun tetap terbingkai
export function keadaan(k,t){const r={jk:0,naik:0,rebah:0,udara:0,ada:0};for(const q of k.Tg){if(q.t>t)break;const a=q.langsung?9:t-q.t;if(q.j==='jongkok'){r.jk=muncul(0,.32,a);r.ada=1;r.rebah=0}else if(q.j==='bangun'){const x=1-muncul(0,.55,a);r.jk=Math.max(r.jk*x,r.rebah?x*Math.sin(kl(a/.55)*PI)*.9:0);r.rebah*=x;r.ada=1}else if(q.j==='lompat'){if(a<1){const b=a-.18,u=b/.42;r.jk=a<.18?ss(0,.16,a)*.62:u<1?.62*(1-kl(u*4)):.55*(1-ss(0,.30,b-.42));r.naik=u>0&&u<1?4*u*(1-u)*.34*(q.kuat||1):0;r.udara=u>0&&u<1?1:0;r.ada=1}}else if(q.j==='jatuh'){const u=kl(a/.50),g=u*u*(1.1-.1*u),p=a>.5?.07*Math.sin(Math.min((a-.5)/.24,1)*PI):0;r.rebah=(q.ke==='depan'?1:-1)*PI/2*.985*Math.max(0,g-p);r.jk=.5*Math.sin(u*PI);r.ada=1}}return r}
export function kepalaDi(k,z,t){const g=keadaan(k,t),b=k.b,s=k.s,h=(z.duduk?z.duduk+b.torso+b.nk+.30*b.ks:b.H-.17*b.ks-g.jk*.46*b.hip)*s+g.naik*s;if(!g.rebah)return z.p.clone().add(V(Math.sin(z.yaw)*g.jk*.10,h,Math.cos(z.yaw)*g.jk*.10));const y=Math.cos(g.rebah)*h+.13*s,m=Math.sin(g.rebah)*h;return z.p.clone().add(V(Math.sin(z.yaw)*m,y,Math.cos(z.yaw)*m))}
// ---- benda yang dipegang
const ukur=b=>{const s=b.K.length?b.K[0].s||1:1,x=b.bx.max.clone().sub(b.bx.min).multiplyScalar(s);return{x,hx:x.x/2,s}};
// titik tengah benda di depan dada orang yang memegangnya
export function titikPegang(F,k,b,t){const z=F.posisi(k,t),u=ukur(b),q=k.b,s=k.s,g=keadaan(k,t),pv=F._pov===k,dk=u.hx/s>.075&&u.hx/s<.30,ya=((z.duduk?z.duduk/s+.10:q.hip-g.jk*.46*q.hip)+q.torso*(pv?.70:.34))*s+g.naik*s,zt=(dk?Math.max(.135*(q.tz||1),mukaBadan(k.o))+.022+Math.min(u.x.z/2/s,.16):Math.max(.30,mukaBadan(k.o)+.10))*s+(pv?.13:0);const sb=dk&&k.Tg.some(q=>q.t<=t&&t<=q.t1&&/tunjuk|lambai|angkat|pegang/.test(q.j))?1:0,sm=dk?sb*.115*s:-.05*s;return{p:V(z.p.x+Math.sin(z.yaw)*zt+Math.cos(z.yaw)*sm,z.p.y+ya,z.p.z+Math.cos(z.yaw)*zt-Math.sin(z.yaw)*sm),yaw:z.yaw,dk,hx:u.hx,tg:u.x.y,y0:b.bx.min.y*u.s}}
const alas=(h,g)=>h.p.clone().add(V(0,h.dk?-h.tg*.36-h.y0:-h.tg*.5-h.y0,0));
export function letakPegang(F,b,q,q0,t){const k=F.T[q.ikut],a=titikPegang(F,k,b,t);if(q0&&q0.ikut&&q0.ikut!==q.ikut&&F.T[q0.ikut]&&t<q.t+.62){const c=titikPegang(F,F.T[q0.ikut],b,t),u=ss(0,.6,t-q.t);return{p:alas(c).lerp(alas(a),u),yaw:c.yaw+sudut(a.yaw-c.yaw)*u,q,hx:a.hx,dk:a.dk}}return{p:alas(a),yaw:a.yaw,q,hx:a.hx,dk:a.dk}}
// siapa memegang apa pada waktu t. serah: 0..1 seberapa penuh tangannya sudah sampai
function pegangan(F,n,t){for(const m in F.B){const b=F.B[m],K=b.K;let i=-1;K.forEach((q,j)=>{if(q.t<=t+1e-6)i=j});const q=K[i],nx=K[i+1],lalu=K[i-1];if(q&&q.ikut===n)return{b,u:lalu&&lalu.ikut&&lalu.ikut!==n?1:1};if(nx&&nx.ikut===n&&q&&q.ikut&&nx.t-t<.45)return{b,u:ss(.45,.05,nx.t-t)};if(q&&q.ikut&&lalu&&lalu.ikut===n&&t-q.t<.55)return{b,u:1-ss(.22,.55,t-q.t)}}return null}
const keBadan=(k,z,p)=>{const r=p.clone().sub(z.p),c=Math.cos(-z.yaw),s=Math.sin(-z.yaw);return V((c*r.x+s*r.z)/k.s,r.y/k.s,(-s*r.x+c*r.z)/k.s)};
// duduk santai: telapak menempel di atas paha
export function tanganDuduk(w,b){const y=w.duduk+.095*b.tz+.135;w.tR=V(-b.hipW*1.15,y,b.ll*.62);w.tL=V(b.hipW*1.15,y,b.ll*.62);w.arahT=V(0,-.12,1);w.nT=V(0,-1,0);w.jariR=w.jariL='santai'}
export function gambarTokoh(F,t,i){const s=F.F.shot[i],M=F.M[s.k],c=s.kamera;F._pov=c.pov||null;for(const n in F.T){const k=F.T[n],W=k.W;W.mulai();const z=F.posisi(k,t);if(!z.hilang&&!z.dalam&&!(s.minggir&&s.minggir.has(n))){const o=k.o,b=k.b,hd=F.kepala(k,t),pv=c.pov===k,bn=n.length+n.charCodeAt(0)*.13,g=keadaan(k,t);
  // pandangan: kepala dulu, sisanya diselesaikan bola mata
  const diamT=.05*der(t*.4,bn),diamU=.03*der(t*.35,bn+4);let tol=diamT,tun=diamU,gx=0,gy=0,lh=null,lh0=null;for(const q of k.Lh)if(q.t<=t+1e-6){lh0=lh;lh=q}
  for(const[q,ak]of[[lh0,0],[lh,1]]){if(!q||q.k!==s.k)continue;const pt=Math.abs(q.t-s.t0)<.002,u=ak&&!pt?ss(.04,.42,t-q.t):1,um=ak&&!pt?ss(0,.10,t-q.t):1;let a=diamT,e=diamU,dx=0,dy=0;if(q.ke!=='tidak'&&!(F.T[q.ke]&&F.posisi(F.T[q.ke],t).hilang)){const tp=q.ke==='kamera'?F.P.k.position:F.T[q.ke]?F.kepala(F.T[q.ke],t):(F.sasaran(q.ke,s,t)||{}).kp;if(!tp)continue;const y=sudut(Math.atan2(tp.x-hd.x,tp.z-hd.z)-z.yaw),p=-Math.atan2(tp.y-hd.y,Math.hypot(tp.x-hd.x,tp.z-hd.z));a=kl(y*.86,-1.12,1.12);e=kl(p*.8,-.55,.60);dx=y-a;dy=p-e}tol=mix(tol,a,u);tun=mix(tun,e,u);const sisa=q.ke==='tidak'?0:1;gx=mix(gx,sisa*kl((dx+(1-u)*(a-diamT))*1.5,-.75,.75),um);gy=mix(gy,sisa*kl(-dy*1.4,-.5,.5),um)}
  const lirik=Math.floor(t/1.15+bn),kc=ss(0,.06,(t/1.15+bn)%1*1.15);gx+=.10*mix(der((lirik-1)*3.7,bn),der(lirik*3.7,bn),kc);gy+=.05*mix(der((lirik-1)*5.1,bn+2),der(lirik*5.1,bn+2),kc);
  // muka
  let e0='senang',e1='senang',te=-9;if(!k.E.length)e0=e1='datar';k.E.forEach(q=>{if(q.t<=t+1e-6){e0=q.pot?q.e:e1;e1=q.e;te=q.t}});const D={tangis:0,gx:0,gy:0,open:1,brow:.002,browA:0,mo:0,mw:.03,smile:.5,iris:1},a={...D,...EKSPRESI[e0]},bb={...D,...EKSPRESI[e1]},u=ss(0,.22,t-te),E={};for(const q in D)E[q]=mix(a[q],bb[q],u);E.gx=Math.max(-.9,Math.min(.9,E.gx+gx));E.gy=Math.max(-.7,Math.min(.7,E.gy+gy));
  const kd=(t+bn*1.7)/3.1,kk=Math.floor(kd),kf=(kd-kk)*3.1-.9*(.5+.5*der(kk*7.3,bn));if(kf>0&&kf<.16)E.open*=Math.min(1,Math.abs(kf/.08-1)+.02);if(lh&&t-lh.t>0&&t-lh.t<.14&&lh.ke!=='tidak')E.open*=.35+.65*Math.abs((t-lh.t)/.07-1);
  let bicara=null;for(const q of k.U)if(t>=q.t&&t<q.t1){bicara=q;const f=.5+.5*der(t*9.5,bn+3),h=.5+.5*der(t*5.1,bn+8),tp=ss(0,.08,t-q.t)*ss(0,.10,q.t1-t);E.mo=kl((.06+.64*f*(.45+.55*h))*tp);E.mw=.026+.012*h;tun+=.05*der(t*2.2,5)*tp;tol+=.05*der(t*1.5,6)*tp}if(F.sut&&F.sut.muka)F.sut.muka(F,n,E,t);for(const q in E)E[q]=Math.round(E[q]*250)/250;k.mk.atur(E,o.muka||{});
  // yang mendengar mengangguk kecil
  if(!bicara)for(const m in F.T)if(m!==n)for(const q of F.T[m].U)if(t>=q.t&&t<q.t1+.4&&q.ke===n){const x=(t-q.t+bn)%1.6;if(x<.45)tun+=.055*Math.sin(x/.45*PI)}
  const R0=RASA[e0]||{},R1=RASA[e1]||{},rs=q=>mix(R0[q]||0,R1[q]||0,ss(0,.35,t-te));
  const w={...o,p:z.p.clone(),yaw:z.yaw,s:k.s,sel:0,tol,tunduk:tun+rs('tunduk'),teleng:.03*der(t*.5,bn+7)+rs('teleng'),condong:.010*Math.sin(t*1.7+bn)+rs('condong'),geser:der(t*.21,bn+3),laju:0,sikap:o.sikapNaskah||tenang(o.sikap)};
  if(e1==='tawa'&&u>.5)w.condong+=.018*Math.sin(t*17);
  if(z.jl>0){w.laju=z.jl*(z.lari?2:1);w.fase=z.d*irama(o,z.lari?1:0)/k.s;w.condong*=.5;w.sikap=/tenteng|pegang/.test(o.sikap||'')?o.sikap:0}
  if(c.uk==='balik'&&s.fo[0]===n)w.sikap=0;if(c.uk==='dekat'&&w.bawa&&w.sikap==='pegang')w.sikap='turun';
  if(z.duduk){w.duduk=(z.duduk-.01)/k.s;w.sikap=0;w.bawa=0;w.tongkat=0;tanganDuduk(w,b);if(z.sila){const u=b.ll/.265;w.sila=1;w.tapak=[V(.085*u,.065,.17*u),V(-.085*u,.065,.25*u)]}}
  if(z.naik){const q=z.naik,sk_=k.s,tg=q.tangan;w.condong+=.10;if(tg){w.tR=V(-tg[0]/sk_,tg[1]/sk_,(tg[2]-q.z)/sk_);w.tL=V(tg[0]/sk_,tg[1]/sk_,(tg[2]-q.z)/sk_);w.jariR=w.jariL='genggam';w.arahT=V(0,.05,1)}const kf=q.kaki;if(kf)w.tapak=[-1,1].map(e=>{const a=q.kayuh?z.jarak*1.6+(e<0?PI:0):0,r=q.kayuh||0;return V(e*kf[0]/sk_,(kf[1]+.05-Math.cos(a)*r)/sk_,(kf[2]-q.z+Math.sin(a)*r)/sk_)})}
  w.jongkok=Math.max(g.jk,rs('jk'));w.rebah=g.rebah;w.p.y+=g.naik*k.s;
  const pin=(w.duduk?w.duduk+.09:b.hip-w.jongkok*.46*b.hip),y0=pin+b.torso-.08*b.ty,ln=b.ua+b.fa,turun=q=>V(-b.sh*q,y0-ln*.93,.05);
  // memegang benda: tangan mengikuti bendanya
  const pg=pegangan(F,n,t);w.dekap=0;if(pg){const L=F.letakBenda(pg.b,t);if(L){const h=ukur(pg.b),m=keBadan(k,z,L.p.clone().add(V(0,(L.dk?h.x.y*.36:h.x.y*.5)+pg.b.bx.min.y*h.s,0))),hx=L.hx/k.s;w.sikap=0;w.bawa=0;if(L.dk){w.dekap=1;const zt=m.z-Math.min(.085,.035+pg.b.bx.max.z*h.s/k.s*.45);w.tR=V(m.x-hx-.040,m.y,zt);w.tL=V(m.x+hx+.040,m.y,zt);if(pg.u<1){w.tR=turun(1).lerp(w.tR,pg.u);w.tL=turun(-1).lerp(w.tL,pg.u)}}else{w.tR=turun(1).lerp(V(m.x-.012,m.y-.02,m.z-.05),pg.u);w.jariR='genggam'}}}
  // isyarat tangan waktu bicara
  else if(bicara&&!z.jl&&!z.duduk&&!o.sikapNaskah&&!k.Tg.some(q=>q.t<=t&&t<=q.t1&&!['bawa','angguk','geleng'].includes(q.j))){const v=ss(0,.35,t-bicara.t)*ss(0,.35,bicara.t1-t),e=.5+.5*Math.sin(t*4.1+bn),h=.5+.5*Math.sin(t*2.7+bn*2);if(v>.02){w.sikap=0;w.bawa=0;w.tR=turun(1).lerp(V(-b.sh*1.22,y0-ln*mix(.42,.22,e),ln*.52),v);w.jariR='buka';if(h>.35)w.tL=turun(-1).lerp(V(b.sh*1.15,y0-ln*mix(.55,.38,h),ln*.46),v*ss(.35,.7,h))}}
  for(const q of k.Tg){if(q.t>t||t>q.t1)continue;const a=t-q.t,lp=ss(0,.35,a)*(q.t1<s.t1-.05||q.tutup?1-ss(q.t1-.3,q.t1,t):1);
   if(q.j==='sikap'){w.sikap=q.v==='tidak'?0:q.v}else if(q.j==='bawa')w.bawa=q.v==='tidak'?0:['R',...String(q.v).split(',')];
   else if(q.j==='angguk')w.tunduk+=.20*Math.max(0,Math.sin(a*2*PI/.45))*(1-ss(.75,.9,a));else if(q.j==='geleng')w.tol+=.34*Math.sin(a*2*PI/.52)*(1-ss(.8,1.1,a));
   else if(q.j==='lambai'){w.sikap=0;w.tR=turun(1).lerp(V(-b.sh*1.9+.075*Math.sin(t*9),y0+ln*.60,.14),lp);w.jariR='buka'}
   else if(q.j==='angkat'){w.sikap=0;w.tR=turun(1).lerp(V(-b.sh*1.15,y0+ln*.20,ln*.72),lp);w.jariR='genggam'}
   else if(q.j==='tepuk'){const d=.035+.10*Math.abs(Math.sin(a*8.5));w.sikap=0;w.bawa=0;w.dekap=1;w.tR=turun(1).lerp(V(-d,y0-.10,ln*.62),lp);w.tL=turun(-1).lerp(V(d,y0-.10,ln*.62),lp)}
   else if(q.j==='tutupmuka'){w.sikap=0;w.bawa=0;w.ulur=1+.30*lp;w.tol*=1-.85*lp;const m=V(0,pin+b.torso+b.nk+.005*b.ks,.265*b.ks+.045);w.tR=turun(1).lerp(V(-.062*b.ks,m.y,m.z),lp);w.tL=turun(-1).lerp(V(.062*b.ks,m.y,m.z),lp);w.tunduk+=.40*lp;w.condong+=(.10+.014*Math.sin(t*15))*lp;w.arahT=V(0,.88,.40);w.nT=V(0,.40,-.88);w.telapakKe=1;w.jariR=w.jariL='buka'}
   else if(q.j==='tunjuk'||q.j==='pegang'||q.j==='peluk'){const gp=(q.ke&&(F.T[q.ke]?F.kepala(F.T[q.ke],t).add(V(0,-.25*F.T[q.ke].s,0)):q.ke==='kamera'?F.P.k.position.clone():(F.sasaran(q.ke,s,t)||{}).kp))||z.p.clone().add(V(Math.sin(z.yaw)*3,1.2,Math.cos(z.yaw)*3)),lk=keBadan(k,z,gp);w.sikap=0;
     if(q.j==='peluk'){const h=kl(lk.y,.4,y0+.05),d=kl(Math.hypot(lk.x,lk.z),.2,ln*.9);w.bawa=0;w.tR=turun(1).lerp(V(-.13,h,d+.02),lp);w.tL=turun(-1).lerp(V(.13,h-.08,d+.02),lp);w.condong+=.12*lp;w.tol*=1-.5*lp}
     else{const kiri=lk.x>.25&&!w.dekap,sg=kiri?1:-1,A=V(sg*b.sh*.95,y0,0),v=lk.clone().sub(A),l=v.length();v.divideScalar(l||1);if(q.j==='tunjuk'){v.y=kl(v.y,-.45,.10);v.x=sg>0?Math.max(v.x,.22):Math.min(v.x,-.22);v.normalize()}const tj=A.addScaledVector(v,q.j==='tunjuk'?ln*.94:Math.min(l,ln*.97)),H=turun(-sg).lerp(tj,lp);if(kiri)w.tL=H;else w.tR=H;w['jari'+(kiri?'L':'R')]=q.j==='tunjuk'?'nunjuk':'buka';if(q.j==='tunjuk'&&w.bawa&&!kiri)w.bawa=0}}}
  if(g.udara){w.sikap=0;w.tR=V(-b.sh*1.7,y0+ln*.55,.10);w.tL=V(b.sh*1.7,y0+ln*.55,.10)}
  if(g.rebah){const x=Math.abs(g.rebah)/1.5;w.sikap=0;w.bawa=0;w.laju=0;w.tR=V(-b.sh*mix(1.3,2.3,x),y0+ln*mix(.1,-.15,x),.05);w.tL=V(b.sh*mix(1.3,2.1,x),y0+ln*mix(.1,.25,x),.05);w.tol*=1-x;w.tunduk=mix(w.tunduk,g.rebah>0?-.35:.05,x)}
  // rambut menyusul gerak badan dan kepala
  {const g1=keadaan(k,t-.07),z1=F.posisi(k,t-.08),vy=(g.naik-g1.naik)/.07;let gx_=z1.hilang?0:sudut(z.yaw-z1.yaw)*.9;for(const q of k.Tg)if(q.j==='geleng'&&t>=q.t&&t<=q.t1)gx_+=.16*Math.cos((t-q.t)*2*PI/.52)*(1-ss(.8,1.1,t-q.t))*ss(0,.12,t-q.t);w.ayun=[kl(-gx_,-.22,.22)+.012*Math.sin(t*2.1+bn),kl(-vy*.045,-.10,.12),kl(-(g.rebah-g1.rebah)*.5,-.2,.2)+.010*Math.sin(t*1.7+bn*2)]}
  if(F.sut&&F.sut.pose)F.sut.pose(F,n,w,t,{z,k,b,ln,y0,turun});if(pv)w.tanpaKepala=1;W.taruh(w,null);k.pk=hd;M.pijak.letak(z.p.x,z.p.y,z.p.z,b.sh*k.s*(g.rebah?6:3.8)*(1-.35*kl(g.naik*2))+.10,0)}W.selesai()}}
