// Lima koreografi. Waktu = detik aksi (sebelum jeda hantaman dan gerak lambat).
import {Fighter,mv,P,V,lerp,sm,clamp} from './rig.js';
const play=(F,T,m,x,from=-1e9)=>{const st=Math.max(from,T+m.find(k=>T+k[0]>=from)[0]);F.k=F.k.filter(k=>k.t<st-.035);F.play(T,m,x,from)};
const mk=()=>{const c={hits:[],slow:[],shots:[],steps:[],falls:[],F:[]};
 c.hit=(A,B,limb,part,t,dir,pow=1,hold=.1,s=1,x={})=>{A.hits.push({limb,vic:B,part,t,dir});if(!x.block)B.jolts.push({t:t+.001,a:pow,s});c.hits.push({A,B,limb,part,t,dir,pow,hold,...x})};
 c.run=(F,a,b,x0,x1)=>{F.run(a,b,x0,x1);for(let n=0,t=a;t<b;n++,t=a+n*.3)c.steps.push({t,F,limb:n%2?'rfoot':'lfoot'})};
 c.shot=(t,f,fit)=>c.shots.push({t,f,fit});c.done=()=>{c.F.forEach(f=>f.prep());c.hits.sort((a,b)=>a.t-b.t);return c};return c};
const sx=(F,t)=>{let s=0;for(let i=-3;i<=3;i++)s+=F.state(t+i*.06).px;return s/7};
const cam=(p,l,f=40,r=0)=>({p:V(...p),l:V(...l),f,r});
const mix=(a,b,u)=>({p:a.p.clone().lerp(b.p,u),l:a.l.clone().lerp(b.l,u),f:lerp(a.f,b.f,u),r:lerp(a.r,b.r,u)});

// 1. BARA: berat. Lari, tahan pukulan besar, kait ke perut, uppercut, tendangan dorong ke tungku.
export function bara(o={}){const c=mk(),A=new Fighter({x:-7.6,face:1,seed:1,...o.a}),B=new Fighter({x:0,face:-1,seed:2,...o.b});c.F=[A,B];
 A.at(-.2,P(),{});A.at(1.3,P(),{bx:-1.5});c.run(A,0,1.4,-7.4,-1.35);
 play(A,1.78,mv.block(),-1.18);B.at(-.2,P());B.at(1.0,P());play(B,1.78,mv.cross(1.35),-.02);
 play(A,2.52,mv.hook(.8,1),-1.0);play(B,2.52,mv.fold(.6),.0,2.5);
 play(A,3.12,mv.upper(.72),-.72);play(B,3.12,mv.lift(),.22,3.1);
 play(A,4.08,mv.front(1.1),-.52);play(B,4.08,mv.blast(2.25,.42,.12,0),.68,4.06);
 B.k=B.k.filter(k=>k.t<4.08+.3);B.at(4.5,P({py:1.12,ppit:-20,cpit:-14,hpit:-30,cyaw:0,hyaw:0,lhx:-.05,lhy:.1,lhz:-.55,rhx:-.05,rhy:.1,rhz:.55,lfx:.5,lfy:.7,lfp:20,rfx:.4,rfy:.5,rfp:20,rfw:0}),{bx:2.95,e:'a'});
 play(B,5.0,mv.kneel(),2.6);
 c.hit(B,A,'rh','lfa',1.78,[-1,-.1,0],.7,.12,1,{block:1});c.hit(A,B,'lh','gut',2.52,[1,.1,-.2],.8,.13);c.hit(A,B,'rh','head',3.12,[.35,1,0],1,.15);c.hit(A,B,'rf','chest',4.08,[1,.05,0],1.25,.2);
 c.crash={t:4.5,F:B,x:3.15};c.falls.push({t:5.0,F:B});c.slow=[{a:4.09,b:4.3,r:.35},{a:4.52,b:4.75,r:.5}];
 c.shot(-1,t=>{const x=sx(A,t);return cam([x+2.7,.42,1.25],[x+.1,.95,0],44,-3)},[0]);
 c.shot(.88,t=>mix(cam([1.25,1.72,.95],[-2.2,.95,0],40),cam([.95,1.6,1.0],[-1.4,1.0,0],40),sm(.88,1.5,t)));
 c.shot(1.5,t=>mix(cam([-1.15,1.0,3.5],[-.75,1.0,0],38,2),cam([-1.0,1.05,2.9],[-.75,1.02,0],38,2),sm(1.5,2.1,t)));
 c.shot(2.26,t=>cam([-1.75,.75,2.35],[-.3,.98,0],36,-3));
 c.shot(2.84,t=>mix(cam([.15,.32,2.7],[-.15,1.0,0],40,3),cam([.25,.3,2.5],[-.05,1.25,0],40,5),sm(2.95,3.4,t)));
 c.shot(3.66,t=>mix(cam([-2.3,1.0,1.95],[.4,1.02,0],40),cam([-2.0,1.0,1.75],[1.3,1.0,0],40),sm(4.0,4.45,t)));
 c.shot(4.4,t=>mix(cam([1.0,.55,3.4],[2.7,1.1,0],42,-3),cam([1.2,.6,3.0],[2.5,.85,0],38,0),sm(4.5,5.8,t)),[1]);
 c.t0=.12;c.t1=5.75;return c.done()}

// 2. PORSELEN: luwes tapi berbobot. Lari, tembus bawah tendangan, silang, tendangan melingkar, tumit putar.
export function porselen(o={}){const c=mk(),A=new Fighter({x:-7,face:1,seed:3,...o.a}),B=new Fighter({x:0,face:-1,seed:4,...o.b});c.F=[A,B];
 A.at(-.2,P());A.at(1.25,P(),{bx:-1.4});c.run(A,0,1.3,-7.0,-1.35);play(A,1.62,mv.duck(),-1.08,1.4);
 B.at(-.2,P());B.at(.9,P());play(B,1.6,mv.round(1.1,1.46),-.02);
 play(A,2.34,mv.cross(.9),-1.2);play(B,2.34,mv.snap(1,.7),-.3,2.32);B.x=-.3;
 play(A,3.1,mv.round(.85,1.42),-.98);play(B,3.1,mv.snap(-1,1),.02,3.08);
 play(A,4.02,mv.spin(1),-.62);play(B,4.02,mv.twist(-1,1.5),.42,4.0);
 c.miss=[{t:1.6,F:B,limb:'rfoot'}];
 c.hit(A,B,'rh','head',2.34,[1,.05,-.1],.9,.12);c.hit(A,B,'rf','head',3.1,[.6,.1,-.8],1.05,.15,-1);c.hit(A,B,'rf','head',4.02,[.7,0,.7],1.3,.24,1);
 c.falls.push({t:4.6,F:B});c.slow=[{a:1.44,b:1.72,r:.42},{a:4.03,b:4.32,r:.3}];
 c.shot(-1,t=>{const x=sx(A,t);return cam([x+.5,1.15,4.0],[x+.55,1.0,0],36)},[0]);
 c.shot(.8,t=>mix(cam([1.7,.5,1.35],[-1.6,1.0,0],38,-3),cam([1.5,.5,1.4],[-1.0,1.0,0],38,-3),sm(.8,1.4,t)));
 c.shot(1.36,t=>mix(cam([-2.3,.8,2.5],[-.6,1.02,0],36),cam([-1.7,.8,2.9],[-.6,1.02,0],36),sm(1.4,1.9,t)));
 c.shot(2.06,t=>cam([.35,1.35,2.5],[-.35,1.18,0],34,-4));
 c.shot(2.76,t=>mix(cam([-1.6,.4,2.8],[-.25,1.08,0],38,3),cam([-1.2,.42,2.6],[-.15,1.15,0],38,4),sm(2.8,3.4,t)));
 c.shot(3.56,t=>mix(cam([.4,1.1,3.5],[-.15,1.05,0],38),cam([.7,1.0,3.0],[.2,1.05,0],38),sm(3.6,4.2,t)));
 c.shot(4.4,t=>mix(cam([3.2,.35,1.7],[1.4,.55,0],42,-4),cam([3.0,.42,1.7],[1.3,.45,0],40,-3),sm(4.4,5.4,t)),[1]);
 c.t0=.1;c.t1=5.45;return c.done()}

// 3. BADAI: tubuh pasir. Pukulan menembus, tubuh pulih, balasan, tendangan, palu dua tangan membubarkan.
export function badai(o={}){const c=mk(),A=new Fighter({x:-7.4,face:1,seed:5,...o.a}),B=new Fighter({x:0,face:-1,seed:6,...o.b});c.F=[A,B];
 A.at(-.2,P());A.at(1.3,P(),{bx:-1.5});c.run(A,0,1.34,-7.4,-1.5);play(A,1.72,mv.cross(.9),-1.2,1.42);
 B.at(-.2,P());B.at(1.0,P());play(B,1.72,mv.snap(1,.6),0,1.7);
 play(B,2.62,mv.hook(1),-.12);play(A,2.62,mv.snap(-1,.9),-.98,2.6);
 play(A,3.6,mv.front(1),-1.3);play(B,3.6,mv.fold(1),-.12,3.58);
 play(A,4.72,mv.slam(1),-1.0);play(B,4.72,mv.kneel(),.2,4.7);
 c.hit(A,B,'rh','chest',1.72,[1,0,0],1,.13,1,{r:.3});c.hit(B,A,'lh','head',2.62,[-1,.1,-.5],.9,.12,-1,{r:.24});c.hit(A,B,'rf','gut',3.6,[1,.05,0],1.1,.16,1,{r:.34});c.hit(A,B,'rh','head',4.72,[.5,-1,0],1.4,.26,1,{r:3,final:1});
 c.slow=[{a:1.73,b:1.95,r:.4},{a:4.73,b:5.1,r:.4}];
 c.shot(-1,t=>{const x=sx(A,t);return cam([x+3.4,.5,-1.7],[x+.2,.98,0],38,2)},[0]);
 c.shot(.86,t=>{const x=sx(A,t);return mix(cam([x-2.7,1.5,1.1],[x+1.6,1.0,0],42),cam([-3.4,1.2,1.9],[-.3,1.05,0],38),sm(1.1,1.6,t))});
 c.shot(1.71,t=>mix(cam([1.5,.95,2.9],[-.1,1.08,0],38,-3),cam([1.3,.95,2.6],[-.2,1.1,0],38,-3),sm(1.7,2.1,t)));
 c.shot(2.28,t=>cam([-.4,1.05,3.1],[-.6,1.08,0],37,3));
 c.shot(3.16,t=>mix(cam([-1.7,.5,3.0],[-.4,1.0,0],40),cam([-1.4,.45,2.8],[-.2,1.0,0],40),sm(3.2,3.8,t)));
 c.shot(4.12,t=>mix(cam([1.7,.35,2.5],[-.45,1.2,0],42,-4),cam([1.6,.5,3.3],[-.3,1.1,0],42,-2),sm(4.6,5.6,t)));
 c.t0=.1;c.t1=6.0;return c.done()}

// 4. GERHANA: dua pelari bertabrakan, tukar serangan, tendangan terbang melintasi matahari.
export function gerhana(o={}){const c=mk(),A=new Fighter({x:-6.6,face:1,seed:7,...o.a}),B=new Fighter({x:6.4,face:-1,seed:8,ph:.5,...o.b});c.F=[A,B];
 A.at(-.2,P());A.at(1.2,P(),{bx:-1.5});c.run(A,0,1.22,-6.7,-1.5);B.at(-.2,P());B.at(1.2,P(),{bx:1.3});c.run(B,0,1.22,6.5,1.3);
 play(A,1.62,mv.cross(.95),-1.28,1.32);play(B,1.62,mv.cross(.95),1.12,1.32);
 play(B,2.3,mv.hook(.7),.62);play(A,2.3,mv.duck(),-.42,2.1);
 play(A,2.86,mv.upper(.6),-.42);play(B,2.86,mv.lift(),.42,2.84);
 play(A,3.55,mv.round(.8,1.44),-.2);play(B,3.55,mv.snap(-1,1.3),.9,3.53);
 A.at(4.4,P(),{bx:-1.5});play(A,5.2,mv.fly(),.5);play(B,5.2,mv.blast(3.0,.62,.1,.8),1.42,5.18);
 c.miss=[{t:2.3,F:B,limb:'lhand'},{t:5.06,F:A,limb:'rfoot'}];
 c.hit(A,B,'rh','rhand',1.62,[1,0,0],1.1,.18,1,{block:1,clash:1});A.hits.at(-1).p=V(-.13,1.32,0);B.hits.push({limb:'rh',t:1.62,p:V(.05,1.32,0)});c.hit(A,B,'rh','head',2.86,[.3,1,0],1,.13);c.hit(A,B,'rf','head',3.55,[.6,.1,-.8],1,.14,-1);c.hit(A,B,'rf','head',5.2,[1,.05,0],1.4,.26);
 c.falls.push({t:5.82,F:B},{t:5.57,F:A});c.slow=[{a:4.8,b:5.08,r:.38},{a:5.21,b:5.45,r:.4}];
 c.shot(-1,t=>{const x=sx(A,t);return cam([x+.7,.5,3.9],[x+.5,1.25,0],38,-2)},[0]);
 c.shot(.62,t=>mix(cam([0,.9,13],[0,2.6,0],40),cam([0,.8,9],[0,1.9,0],40),sm(.6,1.3,t)));
 c.shot(1.28,t=>cam([-.05,.55,4.1],[-.05,1.25,0],38));
 c.shot(1.98,t=>cam([-.6,.7,3.7],[.1,1.15,0],38,-4));
 c.shot(2.7,t=>cam([.3,.3,3.7],[.1,1.35,0],40,4));
 c.shot(3.3,t=>cam([.2,.6,4.0],[.4,1.2,0],38,-2));
 c.shot(4.2,t=>mix(cam([.4,.35,7.2],[.4,1.9,0],38),cam([1.0,.35,6.4],[1.0,1.7,0],38),sm(4.8,5.9,t)));
 c.shot(5.5,t=>mix(cam([2.7,.3,5.2],[3.6,1.2,0],38,-3),cam([3.1,.34,4.6],[4.3,1.0,0],38,-3),sm(5.5,6.2,t)),[1]);
 c.t0=.05;c.t1=6.25;return c.done()}

// 5. ARKADE: satu tarikan kamera, satu lawan tiga.
export function arkade(o={}){const c=mk(),A=new Fighter({x:-6,face:1,seed:9,...o.a}),bs=[[0,.12],[2.1,-.25],[4.4,.1]].map(([x,z],i)=>new Fighter({x,z,face:-1,seed:10+i,...o.b}));c.F=[A,...bs];const[B,C,E]=bs;
 A.at(-.2,P());A.at(1.05,P(),{bx:-1.5});c.run(A,0,1.06,-6.2,-1.5);play(A,1.42,mv.cross(.85),-1.24,1.14);
 B.at(-.2,P());B.at(.9,P());play(B,1.42,mv.twist(1,.5),0,1.4);
 C.at(-.2,P(),{bx:2.9});C.at(1.4,P(),{bx:2.7});play(C,2.42,mv.cross(1),1.75);play(A,2.42,mv.block(),.55);
 play(A,3.06,mv.round(.75,1.42),.5);play(C,3.06,mv.twist(-1,.8),1.58,3.04);
 E.at(-.2,P(),{bx:6});E.at(2.6,P(),{bx:5.6});c.run(E,2.7,3.5,5.6,3.3);play(E,3.98,mv.hook(1),2.72);play(A,3.98,mv.duck(),1.7);
 play(A,4.52,mv.upper(.62),1.75);play(E,4.52,mv.lift(),2.62,4.5);play(A,5.36,mv.front(1),2.0);play(E,5.36,mv.blast(1.7,.46,.1,.5),3.08,5.34);
 c.miss=[{t:3.98,F:E,limb:'lhand'}];
 c.hit(A,B,'rh','head',1.42,[1,.1,-.1],1,.14);c.hit(C,A,'rh','lfa',2.42,[-1,0,0],.6,.1,1,{block:1});c.hit(A,C,'rf','head',3.06,[.6,.1,-.8],1.1,.16,-1);c.hit(A,E,'rh','head',4.52,[.3,1,0],1,.14);c.hit(A,E,'rf','chest',5.36,[1,.05,0],1.3,.24);
 c.falls.push({t:2.0,F:B},{t:3.64,F:C},{t:5.82,F:E});c.slow=[{a:5.37,b:5.6,r:.45}];
 const X=t=>{let s=0;for(let i=-4;i<=4;i++)s+=A.state(t+i*.09).px;return s/9};
 c.shot(-1,t=>{const x=X(t)+.75+.5*sm(5.3,5.8,t),z=lerp(4.6,3.7,sm(.9,1.4,t));return cam([x,1.25,z+.3*sm(5.4,6,t)],[x,1.12,0],38)},t=>t<.95?[0]:t<1.75?[0,1]:t<3.3?[0,2]:t<3.4?[0]:[0,3]);c.gone=[{F:B,t:2.15},{F:C,t:3.8}];
 c.t0=.05;c.t1=6.35;return c.done()}

// waktu video <-> waktu aksi
export function jadwal(c,fps=24){const fr=[];let a=c.t0,hi=c.hits.findIndex(h=>h.t>a);const rate=t=>{for(const s of c.slow)if(t>=s.a&&t<s.b)return s.r;return 1};let v=0;
 while(a<c.t1){const h=c.hits[hi];let n=a+rate(a)/fps;if(h&&h.t<=n+1e-6){fr.push({a,b:h.t,v});v+=1/fps;const N=Math.max(2,Math.round(h.hold*fps));for(let i=0;i<N;i++){fr.push({a:h.t+.0005+i*.0012,b:h.t+.0005+i*.0012,v,hold:i+1,h});v+=1/fps}a=h.t+.004;hi++}else{fr.push({a,b:n,v});v+=1/fps;a=n}}
 return fr}
export const vOf=(fr,t)=>{const f=fr.find(f=>f.b>=t-1e-6)||fr[fr.length-1];return f.v};
const bidik=(s,F)=>{const f=s.l.clone().sub(s.p),d=f.length();f.normalize();const r=V().crossVectors(f,V(0,1,0)).normalize(),u=r.clone().cross(f),th=Math.tan(s.f*Math.PI/360);return{f,d,r,u,th}};
const KP=[['head',1],['chest',1],['lhand',1],['rhand',1],['lfoot',.94],['rfoot',.94],['pelvis',1]];
// Muat petarung: hitung geser dan mundur per potongan, lalu haluskan supaya kamera tidak gemetar.
function muat(c,i){const s=c.shots[i],a=Math.max(c.t0,s.t),b=Math.min(c.t1,c.shots[i+1]?.t??c.t1),n=Math.max(2,Math.ceil((b-a)/.22));const L=[];
 for(let k=0;k<=n;k++){const t=a+(b-a)*k/n,ids=typeof s.fit=='function'?s.fit(t):s.fit||[0,1];const P=[];for(const id of ids){const o=c.F[id].solve(t);for(const[p,w]of KP)P.push([o[p].p,w]);P.push([o.head.p.clone().add(V(0,.2,0)),1])}
  const q=s.f(t);let dx=0,dy=0,sc=1;for(let it=0;it<5;it++){const g=bidik(q,0),A=.5625;let x0=9,x1=-9,y0=9,y1=-9;const p=q.p.clone().addScaledVector(g.f,-(sc-1)*g.d).addScaledVector(g.r,dx).addScaledVector(g.u,dy);
   for(const[w,k2]of P){const e=w.clone().sub(p),z=Math.max(.3,e.dot(g.f)),x=e.dot(g.r)/(z*g.th*A)*k2,y=e.dot(g.u)/(z*g.th);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   const D=g.d*sc;dx+=(x0+x1)/2*D*g.th*A*.9;if(y1>.8)dy+=(y1-.8)*D*g.th;if(y0<-.86)dy+=(y0+.86)*D*g.th*.6;sc=Math.min(3,Math.max(1,sc*Math.max((x1-x0)/1.58,(y1-y0)/1.55,.8)))}
  L.push([dx,dy,sc])}
 const M=L.map((_,k)=>{const w=[-1,0,1].map(j=>L[Math.min(n,Math.max(0,k+j))]);return[(w[0][0]+2*w[1][0]+w[2][0])/4,(w[0][1]+2*w[1][1]+w[2][1])/4,(Math.max(w[0][2],w[1][2],w[2][2])*2+w[1][2])/3]});
 return t=>{const u=Math.min(n,Math.max(0,(t-a)/(b-a)*n)),k=Math.min(n-1,Math.floor(u)),f=sm(0,1,u-k);return M[k].map((x,j)=>lerp(x,M[k+1][j],f))}}
export const kamera=(c,t)=>{let i=0;c.shots.forEach((q,k)=>{if(q.t<=t)i=k});const s=c.shots[i],m=(s.m??=muat(c,i))(t),q=s.f(t),g=bidik(q);
 q.p.addScaledVector(g.f,-(m[2]-1)*g.d);for(const e of[q.p,q.l])e.addScaledVector(g.r,m[0]).addScaledVector(g.u,m[1]);q.p.y=Math.max(.14,q.p.y);return{...q,cut:s.t}};
