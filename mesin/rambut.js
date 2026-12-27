// Rambut: gumpalan helai meruncing yang tumbuh dari kulit kepala.
import * as THREE from './three/three.module.js';
import {V,lerp,rng,elip,jala,sm} from './pahat.js';
const C=[0,.62,-.07],R=[.325,.375,.4],D=Math.PI/180;
const titik=(az,po,rad,s=1)=>{const a=az*D,p=po*D;return V(Math.sin(a)*Math.sin(p)*R[0]*rad*s+C[0],Math.cos(p)*R[1]*rad+C[1],Math.cos(a)*Math.sin(p)*R[2]*rad+C[2])};
function helai(P,w,t,out,N=9,M=8,lancip=0){const c=new THREE.CatmullRomCurve3(P,false,'centripetal'),b=out.p.length/3,ctr=V(0,.5,-.05);
 for(let i=0;i<=N;i++){const u=i/N,p=c.getPoint(u),T=c.getTangent(u),n=p.clone().sub(ctr);n.addScaledVector(T,-n.dot(T)).normalize();const s=n.clone().cross(T),W=lancip?w*(1-u*u*.35)*Math.pow(1-u,.62)*(.75+.5*Math.min(1,u*4))+.002:w*Math.pow(Math.sin(Math.PI*Math.min(1,.28+u*.72)),.75)*(u>.999?.02:1),H=lancip?t*(1-u)*1.1+.002:t*(1-u*.8);
  for(let j=0;j<M;j++){const a=j/M*Math.PI*2,x=Math.cos(a),y=Math.sin(a);const v=p.clone().addScaledVector(s,x*W).addScaledVector(n,(y>0?y*H:y*H*.45)-x*x*W*.28);out.p.push(v.x,v.y,v.z);const m=s.clone().multiplyScalar(x*.75/1).addScaledVector(n,y*1.1).normalize();out.n.push(m.x,m.y,m.z);out.u.push(j/M,u)}}
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=b+i*M+j,d=b+i*M+(j+1)%M;out.i.push(a,d,a+M,d,d+M,a+M)}}
export const GAYA={
 liar:{},duri:{},jambul:{},kribo:{},
 acak:{poni:[74,97],samping:107,blk:116,lebar:.098,tebal:.055,liar:.34,n:11,naik:.2},
 belah:{poni:[92,104],samping:118,blk:124,lebar:.09,tebal:.045,liar:.14,n:12,naik:.14,belah:1},
 sisir:{sisir:1,samping:100,blk:122,lebar:.06,tebal:.045,liar:.1,n:9,naik:.09},
 cepak:{cepak:1},jabrik:{poni:[60,70],samping:92,blk:104,lebar:.07,tebal:.055,liar:.3,n:14,naik:.42},
 mangkuk:{poni:[86,90],samping:110,blk:116,lebar:.085,tebal:.045,liar:.02,n:17,naik:.05,rata:1},
 lurus:{poni:[84,94],samping:112,blk:112,lebar:.082,tebal:.042,liar:.03,n:15,naik:.07,urai:1.15},
 kuncir:{poni:[78,92],samping:92,blk:104,lebar:.075,tebal:.04,liar:.03,n:14,naik:.05,ekor:1},
 panjang:{poni:[90,100],samping:135,blk:150,lebar:.085,tebal:.04,liar:.06,n:16,naik:.07,belah:.6}};
export function rambut(nama='acak',seed=3,o={}){const g={...GAYA[nama],...o},r=rng(seed),L=o.lebarKepala||1,out={p:[],n:[],i:[],u:[]};const q=(a,b)=>lerp(a,b,r());
 const T=(az,po,rad)=>titik(az,po,rad,L);
 // tudung kulit kepala, dipotong garis rambut
 const tud=jala([elip([0,.625,-.075],[.338*L,.39,.415],{}),...(g.urai||g.ekor||g.rata?[elip([0,.655,-.085],[.366*L,.425,.445],{k:.03})]:[]),...(nama=='duri'?[elip([0,.80,-.14],[.36*L,.33,.40],{k:.05}),elip([0,.56,-.26],[.36*L,.33,.30],{k:.05})]:[]),elip([0,g.sisir?.36:.4,.36],[.262*L,g.sisir?.31:.36,.33],{op:'-',k:.03}),elip([0,.1,.1],[.5,.31,.42],{op:'-',k:.03}),elip([.33*L,.36,.0],[.12,.13,.1],{op:'-',k:.02}),elip([-.33*L,.36,.0],[.12,.13,.1],{op:'-',k:.02})],.0125);
 if(nama=='kribo'){const o=[];for(let i=0;i<120;i++){const po=8+q(0,104),a=q(0,360),dp=Math.abs(((a+180)%360)-180);if(dp<62&&po>58)continue;if(dp<98&&po>92)continue;const p=T(a,po,1.12);o.push(elip([p.x,p.y+.03,p.z],Array(3).fill(q(.1,.145)),{k:.025}))}return{tudung:tud,helai:jala(o,.013)}}
 if(!g.cepak){
  if(nama=='jambul'){for(let k=0;k<2;k++)for(let i=0;i<7;i++){const x=((i+k*.5)/6*2-1)*(k?.84:1),b=1-x*x,X=x*L;helai([V(X*.27,.79+.05*b,.23-.12*x*x),V(X*.34,.94+.10*b,.46-.18*x*x+k*.03),V(X*.33+.03,1.03+.12*b+k*.03,.36-.12*x*x),V(X*.29+.05,1.03+.09*b,-.04),V(X*.24+.08,.98,-.38),V(X*.2,.7,-.52)],.12*q(.9,1.15)*L,.085,out,18)}
   helai([V(-.12,1.0,.42),V(.0,1.14,.50),V(.2,1.20,.38),V(.35,1.13,.34),V(.36,1.03,.42)],.12,.09,out,16,10);helai([V(.02,.9,.33),V(.1,.88,.42),V(.16,.76,.42),V(.13,.67,.38)],.05,.04,out,12);
   for(const s of[-1,1])for(let i=0;i<6;i++){const y=.5+i*.075;helai([V(s*.29*L,y+.02,.15-.02*i),V(s*.36*L,y+.05,-.08),V(s*.32*L,y+.01,-.36),V(s*.2*L,y-.04,-.6)],.075,.05,out)}for(let i=0;i<12;i++){const a=lerp(110,250,i/11);helai([T(a,50,1.03),T(a,82,1.12),T(a,116+q(-5,8),1.16)],.1,.06,out)}}
  else if(nama=='duri'){ // gumpalan besar yang tumbuh ke belakang atas, poni terbelah tajam
   const dr=(az,po,dir,l,w,lk=.12)=>{const p=T(az,po,.96),d=V(dir[0]+.28,dir[1],dir[2]-.22).normalize(),n=p.clone().sub(V(...C)).normalize(),l2=l*.86*(g.pendek||1),a=p.clone().addScaledVector(n,.10).addScaledVector(d,l2*.2),b2=a.clone().addScaledVector(d,l2*.45).addScaledVector(n,.04),e=a.clone().addScaledVector(d,l2);e.z-=.10*l;e.y-=lk*l;helai([p,a,b2,e],w*1.75*L,w*.95,out,18,10,1)};
   for(const[a,p,d,l,w]of[[0,14,[.10,1,.10],.50,.17],[-40,26,[-.42,1,.12],.52,.17],[42,26,[.55,1,.05],.50,.17],[-20,40,[-.12,.9,.42],.40,.15],[24,40,[.30,.9,.40],.42,.15],[-90,34,[-.75,.9,-.10],.50,.17],[90,34,[.85,.8,-.12],.52,.17],[-150,30,[-.45,.9,-.65],.52,.18],[150,30,[.5,.9,-.65],.52,.18],[180,24,[.02,1,-.45],.54,.18]])dr(a+q(-4,4),p,d,l*q(.9,1.1),w);
   for(const s of[-1,1])for(const[a,p,d,l,w]of[[72,58,[.95,.45,.05],.36,.14],[100,62,[1,.30,-.25],.40,.15],[128,62,[.9,.25,-.6],.42,.16],[86,82,[.75,-.35,-.05],.26,.11],[112,88,[.75,-.35,-.4],.32,.13],[140,90,[.55,-.3,-.8],.36,.15],[165,66,[.25,.3,-1],.44,.17],[165,96,[.2,-.5,-.8],.34,.15]])dr(s*a+q(-4,4),p,[d[0]*s,d[1],d[2]],l*q(.88,1.12),w);
   for(const[a,b,e,w,t]of[[-14,-34,86,.12,1.17],[4,-9,97,.115,1.20],[18,14,90,.10,1.18],[30,36,95,.115,1.16],[44,58,90,.11,1.14],[-34,-56,93,.12,1.15],[-52,-74,100,.10,1.12],[60,76,101,.10,1.12]])helai([T(a*.7,18,1.0),T(a,42,1.27),T(lerp(a,b,.5),66,1.29),T(b,e,t-.06)],w*1.15*L,.08,out,18,10,1)}
  else if(nama=='liar'){for(const[po,n,l]of[[12,5,.34],[34,10,.4],[58,14,.4],[84,14,.3],[106,12,.2]])for(let i=0;i<n;i++){const a=(i+(po%4)/4+q(-.2,.2))/n*360,dp=Math.abs(((a+180)%360)-180);if(dp<64&&po>40)continue;if(dp<95&&po>90)continue;const e=l*q(.75,1.2)*(dp<70?.62:1),p0=T(a,Math.max(2,po-22),.98),p1=T(a,po,1.12),p2=T(a+q(-8,8),po+9,1.2+e*.55),p3=T(a+q(-14,14)+(dp<90?14:0),po+(po<60?4:22),1.24+e);p2.y+=.05;p3.y+=po<70?.12:.02;helai([p0,p1,p2,p3],.125*q(.85,1.2)*L,.09,out,12)}
   for(let i=0;i<8;i++){const a=-62+i*17.7,s=q(12,24);helai([T(a*.6-4,6,1.02),T(a*.8,34,1.24+q(0,.07)),T(a+s*.45,64,1.28+q(0,.05)),T(a+s,q(84,95)+Math.abs(a)*.18,1.12)],.10*q(.85,1.2)*L,.07,out,14)}}
  else if(g.sisir){for(let k=0;k<2;k++)for(let i=0;i<g.n;i++){const x=((i+k*.5)/(g.n-1)*2-1)*(k?.86:1),ax=Math.abs(x),w=x*.335*L*(1-.08*ax),h=1-.42*Math.pow(ax,2.2),up=g.naik*(1-ax*ax)+q(-.01,.03)+k*.02;const p0=V(w*.88,.6+.225*h-.1*ax,.2+.075*(1-ax)-.12*ax*ax),p1=V(w*.98,.66+.36*h+up,.13-.1*ax),p2=V(w,.66+.36*h+up*.7,-.2),p3=V(w*.96,.42+.3*h,-.47),p4=V(w*.8+q(-.03,.03),.2+.2*h-q(0,.1),-.5-q(0,.08));helai([p0,p1,p2,p3,p4],.082*q(.9,1.2)*L,.075,out,16)}
   for(let i=0;i<16;i++){const a=lerp(95,265,i/15);helai([T(a,62,1.02),T(a,88,1.1),T(a+q(-6,6),g.blk+q(-8,6),1.1+q(0,.12))],g.lebar*1.1,g.tebal,out)}}
  else for(let lap=0;lap<3;lap++)for(let i=0,n=g.n+(2-lap)*5;i<n;i++){const a=(i+.5*(lap%2)+q(-.25,.25))/n*360;const f=Math.cos(a*D),dp=Math.abs(((a+180)%360)-180);
   let end=dp<52?q(...g.poni):dp<100?g.samping+q(-8,6):g.blk+q(-9,8);end-=lap*(dp<52?9:17);let az2=a+q(-1,1)*g.liar*60;let aa=((a+180)%360)-180;
   if(g.belah&&dp<62){const s=aa>=0?1:-1;az2=s*lerp(26,68,dp/62)*g.belah+q(-4,4);end+=dp<25?3:10}
   const rad=1.07+lap*.05,p0=T(a,10+lap*4,1.0),p1=T(lerp(a,az2,.35),lerp(10,end,.4),rad+g.naik+q(0,.05)),p2=T(lerp(a,az2,.75),lerp(10,end,.75),rad+g.naik*.75+q(-.01,.05)),p3=T(az2,end,rad+.02+q(-.02,.1)+g.liar*q(0,.5)*(dp<52?.25:1)*(lap?1:.6)+(g.naik>.3?.25:0));if(g.naik>.3)p3.y+=.12;
   helai([p0,p1,p2,p3],g.lebar*q(.8,1.25)*(dp<52?.85:1.1),g.tebal*q(.8,1.2),out)}}
 // rambut terurai: tumbuh dari pelipis dan belakang kepala, jatuh di punggung dan depan bahu
 if(g.urai){for(let lap=0;lap<2;lap++)for(let i=0;i<17;i++){const a=lerp(100,260,(i+.5*lap)/16.5),f=Math.cos(a*D),s=Math.sin(a*D),U=g.urai*(f>-.5?.36:1)*q(.92,1.06),w=1+.10*lap;helai([T(a,30,1.03+.03*lap),T(a,66,1.10+.04*lap),T(a,96,1.10+.04*lap),V(s*.40*L*w,.12,f*.34*w-.12),V(s*.43*L*w,.12-U*.55,f*.33*w-.16),V(s*.40*L*w+q(-.03,.03),.12-U,f*.30*w-.17+q(-.03,.03))],.098*q(.9,1.15)*L,.045,out,20,8)}
  // potongan sisi serahang: membingkai muka tanpa menyentuh bahu
  for(const s of[-1,1])for(let i=0;i<4;i++){const a=s*(66+i*11);helai([T(a*.8,26,1.05),T(a,60,1.13),T(a,92,1.13),V(Math.sin(a*D)*.375*L,.10+.02*i,Math.cos(a*D)*.36-.05)],.085*L,.045,out,16,8)}}
 if(g.ekor){const p0=V(0,.86,-.44);for(let i=0;i<13;i++){const a=i/13*6.283,r1=.05+.05*(i%2),x=Math.cos(a)*r1,y=Math.sin(a)*r1,u=q(.9,1.1)*g.ekor;helai([V(x*.6,p0.y+y*.6,p0.z+.05),V(x*1.3,p0.y+.09+y,p0.z-.17),V(x*1.9,p0.y-.18+y,p0.z-.34),V(x*2.1,p0.y-.62*u+y,p0.z-.34),V(x*1.2+q(-.04,.04),p0.y-1.12*u+y*.5,p0.z-.22)],.075*L,.055,out,18,8)}
  for(let i=0;i<14;i++){const a=lerp(60,300,i/13);helai([T(a,96,1.02),T(a,74,1.07),T(lerp(a,180,.45),52,1.10),V(Math.sin(a*D)*.05,.86,-.45)],.085*L,.04,out,12,8)}}
 // antena: seberkas rambut bandel, tanda pengenal yang ikut ke semua babak
 if(g.antena)for(const[x,k]of[[0,1],[.055,.72]])helai([V(.05+x,.93,-.04),V(.07+x,1.10*1+.02,-.06),V(.16+x,1.22*lerp(1,k,.3),-.05),V(.30*k+x,1.20*lerp(1,k,.3),.02)],.062*g.antena,.035,out,14,8,1);
 const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(out.p,3));h.setAttribute('normal',new THREE.Float32BufferAttribute(out.n,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(out.u,2));h.setIndex(out.i);return{tudung:tud,helai:g.cepak?null:h}}
