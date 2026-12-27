// Petarung untuk klip laga: tiap gambar badan dipahat ulang, kepala dan rambut mengikuti, semua ditempel ke pose acuan supaya kuas tidak berenang.
import * as THREE from 'three';
import {V,clamp,lerp,sm,rng,elip,kap,jala,ns} from './pahat.js';import {laga,cerita,TUBUH,KONTAK,waktuHantam} from './laga.js';import {badan3,cetakan,tulang,rangkaAcuan,kembalikan} from './badan3.js';import {kepala} from './kepala.js';import {rambut} from './rambut.js';
const A=v=>[v.x,v.y,v.z],lain={RAKA:'BIMA',BIMA:'RAKA'};
const skala=(o,k)=>({...o,lo:o.lo.map(v=>v*k),hi:o.hi.map(v=>v*k),d:(x,y,z)=>o.d(x/k,y/k,z/k)*k});
export const SERAGAM={RAKA:{jaket:'gakuran',buka:.95,celana:[.38,.33,.32,.21]},BIMA:{jaket:'gakuran',buka:.32,panjang:-.55,celana:[.40,.36,.36,.23]}};
// apa yang dialami baju pada saat t: angin dari gerak badan, tekanan tangan lawan, kain yang ditarik
export function garderob(L,t){const R={};for(const n of['RAKA','BIMA']){const j=L.J[n],l=L.J[lain[n]],k=l.s/j.s,S={...SERAGAM[n]};
  const P0=laga(Math.max(0,t-.09)).J[n],v=P0.dad.clone().sub(j.dad).multiplyScalar(.55);if(v.length()>.5)v.setLength(.5);v.applyQuaternion(j.qd.clone().invert());const g=t*5+(n=='BIMA'?2:0);S.angin=[v.x+.05*Math.sin(g),clamp(v.y,-.05,.3)+.02,v.z+(n=='RAKA'?-.10:-.05)+.05*Math.sin(g*1.3+1)];
  for(const c of['L','R'])for(const J of[j]){const s=c=='L'?1:-1;J['h'+c].telapak??=A(V(-s,-.25,0).applyQuaternion(J.qd));l['h'+c].telapak??=A(V(-s,-.25,0).applyQuaternion(l.qd))}
  const hd=c=>l['wr'+c].clone().addScaledVector(l['wr'+c].clone().sub(l['el'+c]).normalize(),.26*l.B.tangan).multiplyScalar(k);
  S.tekan=[];S.jepit={};j.cubit=[];
  for(const c of['L','R']){const h=hd(c);const dada=j.leh.clone().lerp(j.pel,.5);if(h.distanceTo(dada)<2.4)S.tekan.push(...cetakan(l,c,.0).map(o=>skala(o,k)))
   for(const d of['L','R']){const m=j['wr'+d].clone().lerp(j['el'+d],.25);if(h.distanceTo(m)<.7)(S.jepit[d]??=[]).push(...cetakan(l,c,.004).map(o=>({...skala(o,k),op:'-',k:.03})))}}
  for(const a of L.aktif)if(a.b==n&&a.cengkeram&&a.ke=='kerah'){const w=clamp((a.w-.75)/.25);if(w>0){const tj=hd(a.c),asal=V(.05,-.55,.34).applyQuaternion(j.qd).add(j.leh);j.cubit.push(asal.lerp(tj,w))}}
  R[n]=S}return R}
// lantai: tidak ada kain yang masuk tanah
const RAUT={
 RAKA:t=>t<.53?{mulut:'datar',lid:[.5,.95]}:t<2.02?{mulut:'geram',lid:[.42,.92],ay:[.036,.096],keringat:1}:t<2.5?{mulut:'teriak',lid:[.55,1.0],ay:[.03,.1],keringat:1}:t<4.55?{mulut:'geram',lid:[.5,.95],ay:[.04,.095]}:t<4.62?{mulut:'geram',lid:[.9,1.1]}:t<5.5?{mulut:'kaget',lid:[1.3,1.3],ay:[.09,.075],darah:1}:t<6.95?{mulut:'geram',lid:[.40,.90],ay:[.03,.1],darah:1,keringat:1}:t<8.7?{mulut:'teriak',lid:[.5,1.0],ay:[.03,.105],darah:1}:{mulut:'geram',lid:[.6,.85],ay:[.05,.085],darah:1,keringat:1},
 BIMA:t=>t<.3?{mulut:'datar',lid:[.42,.7]}:t<2.4?{mulut:'seringai',lid:[.42,.72]}:t<2.46?{mulut:'kaget',lid:[1,1.1],ay:[.08,.08]}:t<3.3?{mulut:'geram',lid:[-.3,-.3],ay:[.02,.05]}:t<4.15?{mulut:'datar',lid:[.30,.62],ay:[.02,.075],memar:1,darah:t>3.4?1:0}:t<5.2?{mulut:'teriak',lid:[.45,.8],ay:[.02,.085],memar:1,darah:1}:t<7.2?{mulut:'seringai',lid:[.42,.7],memar:1,darah:1}:t<7.95?{mulut:'teriak',lid:[.5,.85],ay:[.02,.085],memar:1,darah:1}:t<8.06?{mulut:'kaget',lid:[1.1,1.2],ay:[.08,.08],memar:1,darah:1}:t<8.5?{mulut:'teriak',lid:[-.4,-.4],ay:[.06,.06],memar:1,darah:1}:{mulut:'gemetar',lid:[-.5,-.5],ay:[.06,.05],memar:1,darah:1}};
export function petarung(PG,n,o,bus,vox,uk){const T=TUBUH[n],G=new THREE.Group();G.scale.setScalar(T.s);PG.add(G);const{m,mm,mk,wj,lb}=bus,MR=new THREE.Matrix4().makeScale(T.s,T.s,T.s).setPosition(n=='BIMA'?20:0,0,0);
 const nama=k=>k.startsWith('lengan')?'jaket':k.startsWith('tangan')?'kulit':k,B={};
 const mat={perban:o.perban&&mk({c:'#f3e4c4'}),ban:o.ban&&mk({c:o.ban}),ikat:o.ikat&&mk({c:o.ikat})};
 const mesh=(k,mt,par=G)=>{const M=new THREE.Mesh(new THREE.BufferGeometry(),mt);M.name=k;M.frustumCulled=false;par.add(M);mt.uniforms.diam.value=1;mt.uniforms.MR.value.copy(MR);return M};
 // kepala dipahat sekali di ruang kepala
 const kg=kepala({rahang:1,dagu:1,cekung:.3,bibir:.05,alis:.55,pipi:1.25,...wj,vox:.0085*Math.min(1.5,Math.max(1,vox/.014))}),rb=rambut(o.rambut,o.seed,{lebarKepala:lb}),kp=T.B.kepala,J0=rangkaAcuan(T.B,T.s).j;
 const MK=MR.clone().multiply(new THREE.Matrix4().compose(J0.dagu,J0.qk,V(kp,kp,kp))),KP=[];
 const kep=(k,g,mt,jenis)=>{g.setAttribute('p0',new THREE.BufferAttribute(g.attributes.position.array.slice(),3));g.setAttribute('n0',new THREE.BufferAttribute(g.attributes.normal.array.slice(),3));const M=mesh(k,mt);mt.uniforms.MR.value.copy(MK);M.geometry=g;KP.push([M,jenis])};
 kep('wajah',kg,m('wajah'),'w');kep('tudung',rb.tudung,m('tudung'),'t');if(rb.helai)kep('rambut',rb.helai,m('rambut'),'r');
 if(o.ikat){const g=new THREE.TorusGeometry(.365,.036,10,40);g.scale(lb,1.16,2.2);g.rotateX(Math.PI/2);g.applyMatrix4(new THREE.Matrix4().compose(V(0,.70,-.06),new THREE.Quaternion().setFromEuler(new THREE.Euler(-.12,0,0)),V(1,1,1)));kep('ikat',g,mat.ikat,'t');for(const s of[0,1])kep('pita',jala([kap([.3*lb,.7,-.34],[.55+.1*s,.55-.2*s,-.6],.05,.08,{n:[.6,0,.8],pipih:.3})],.012),mat.ikat,'p')}
 const cache={};let sidik='';
 return(L,S,t)=>{const j=L.J[n],{bagian,info}=badan3(j,{...S,vox:vox/T.s,perban:o.perban,ban:o.ban});const TL=tulang(j),T0=rangkaAcuan(T.B,T.s).L;
  for(const k in B)B[k].visible=false;for(const[k,g,set]of bagian){kembalikan(g,TL,T0,set);const M=B[k]??=mesh(k,k.startsWith('perban')?mat.perban:k=='ban'?mat.ban:m(nama(k)));M.geometry.dispose();M.geometry=g;M.visible=true}
  // kepala: letak kaku, lalu pipi penyok oleh kepalan dan rambut tertinggal gerak
  const X=new THREE.Matrix4().compose(j.dagu,j.qk,V(kp,kp,kp)),X2=new THREE.Matrix4().compose(j.leh.clone().add(V(0,T.B.jenjang??.07,.13).applyQuaternion(j.qd)),j.qd,V(kp,kp,kp)),vb=V(),XI=X.clone().invert(),P=laga(Math.max(0,t-.08)).J[n],lam=P.dagu.clone().add(V(0,.6,0).applyQuaternion(P.qk)).sub(j.dagu.clone().add(V(0,.6,0).applyQuaternion(j.qk)));lam.multiplyScalar(.6);if(lam.length()>.45)lam.setLength(.45);lam.applyQuaternion(j.qk.clone().invert());
  const l=L.J[lain[n]],k=l.s/j.s,pukul=[];for(const c of['L','R']){const h=l['wr'+c].clone().multiplyScalar(k);if(h.distanceTo(j.dagu)<1.9){const d=l['wr'+c].clone().sub(l['el'+c]).normalize();pukul.push({ops:cetakan(l,c,.012).map(q=>skala(q,k)),d})}}
  const v=V(),q=V();for(const[M,jn]of KP){const g=M.geometry,p0=g.attributes.p0.array,n0=g.attributes.n0.array,p=g.attributes.position,nn=g.attributes.normal;for(let i=0;i<p0.length;i+=3){let x=p0[i],y=p0[i+1],z=p0[i+2];
    if(jn=='r'){const e=Math.max(0,Math.sqrt((x/.325)**2+((y-.62)/.375)**2+((z+.07)/.4)**2)-1.1),a=Math.min(.9,e*1.1);x+=lam.x*a;y+=lam.y*a;z+=lam.z*a;const w=.05*e*Math.sin(t*9-x*4-y*3);x+=w;z+=w*.6}
    if(jn=='p'){const a=Math.max(0,-z-.36)*2.6;x+=lam.x*a+a*.12*Math.sin(t*11-z*9);y+=lam.y*a+a*.14*Math.sin(t*9-z*8);z+=lam.z*a}
    v.set(x,y,z).applyMatrix4(X);if(jn=='w'&&y<.24){const b=sm(.24,-.26,y)*sm(.24,.06,z);if(b>0)v.lerp(vb.set(x,y,z).applyMatrix4(X2),b)}
    // tekan: titik di dalam kepalan digeser searah pukulan sampai keluar, sekelilingnya ikut mencembung
    for(const h of pukul){let u=0;for(let r=0;r<10;r++){let m=9;for(const c of h.ops){const e=c.d(v.x,v.y,v.z);if(e<m)m=e}if(r==0&&m>0){if(m<.16){const b=.035*(1-m/.16);q.set(n0[i],n0[i+1],n0[i+2]).applyQuaternion(j.qk);v.addScaledVector(q,b)}break}if(m>-.002)break;const s=Math.max(.006,-m);v.addScaledVector(h.d,s);u+=s;if(u>.45)break}}
    if(v.y<.02)v.y=.02;p.setXYZ(i/3,v.x,v.y,v.z);q.set(n0[i],n0[i+1],n0[i+2]).applyQuaternion(j.qk);nn.setXYZ(i/3,q.x,q.y,q.z)}
   if(jn=='w'){const s=g.attributes.normal.array.slice();g.computeVertexNormals();const N=g.attributes.normal.array;let f=0;for(let i=0;i<N.length;i+=3)f+=N[i]*s[i]+N[i+1]*s[i+1]+N[i+2]*s[i+2];if(f<0)for(let i=0;i<N.length;i++)N[i]*=-1}
   p.needsUpdate=nn.needsUpdate=true}
  // bulat: wajah diterangi seperti bola; pusatnya ikut kepala
  const rt=RAUT[n](t),key=JSON.stringify(rt);if(mm.raut)m('wajah').uniforms.map.value=cache[key]??=mm.raut(0,rt);return info}}
// ---- debu, keringat, percik, garis laju. semua punya sebab
export function percik(PG,mk){const G=new THREE.Group();PG.add(G);const M={debu:mk({c:'#8d80ad',em:.25}),debu2:mk({c:'#a595bb',em:.25}),air:mk({c:'#d9f2ff',em:1.4}),api:mk({c:'#fff0c0',em:3.4}),laju:mk({c:'#f3ecff',em:2.6})},buat=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;G.add(e);return e};
 const awan=(x,z,u,arah,sd,k=1)=>{if(u<0||u>1)return;const r=rng(sd),o=[];const L=[];for(let i=0;i<13;i++){const a=i/13*6.28+r()*.5,l=(.10+r()*.42+(i%3==0?.18:0))*(.35+Math.pow(u,.5))*k,R=(.17+.16*r())*(.55+.75*Math.sqrt(u))*k,c=[x+Math.cos(a)*l*1.25+arah*Math.sqrt(u)*.8*k,R*.25+u*.34*r()*k,z+Math.sin(a)*l];L.push([c,R]);o.push(elip(c,[R*1.25,R*.72,R],{k:.16}))}if(u>.38)for(const[c,R]of L){const q=R*lerp(.2,1.75,clamp((u-.38)/.6)*(.75+.5*r()));o.push(elip([c[0]+(r()-.5)*R*.7,c[1]+R*.35,c[2]+R*.4],[q*1.25,q*.95,q],{op:'-',k:.05}))}if(o.length)buat(jala(o,.045*k),r()>.5?M.debu:M.debu2)};
 return(L,t,tc)=>{while(G.children.length){const c=G.children.pop();c.geometry.dispose();c.parent=null}
  for(const h of waktuHantam){const a=tc-h.tc;if(a<-.001||a>.75)continue;const A0=laga(h.t[1]).aktif.find(k=>k.a==h.a&&k.ke==h.ke);if(!A0)continue;const p=A0.p,d=A0.d,r=rng(h.tc*100|0),s=V(0,1,0).cross(d).normalize(),up=d.clone().cross(s);
   if(a<.17){const u=a/.17;for(let i=0;i<13;i++){const w=i/13*6.283+r()*.3,dir=s.clone().multiplyScalar(Math.cos(w)).addScaledVector(up,Math.sin(w)).addScaledVector(d,-.35).normalize(),l=(.45+r()*.6)*h.hantam*(1-.35*u),g=new THREE.ConeGeometry(.034*(1-u*.7),l,5);const e=buat(g,M.api);e.position.copy(p).addScaledVector(dir,.38+u*.5+l*.5);e.quaternion.setFromUnitVectors(V(0,1,0),dir)}}
   if(h.ke!='perut')for(let i=0;i<14;i++){const v0=d.clone().multiplyScalar(2.2+r()*2.6).add(V((r()-.5)*2.6,1+r()*2.4,(r()-.5)*2.6)),q=p.clone().addScaledVector(v0,a);q.y-=6.5*a*a;if(q.y<.05)continue;const e=buat(new THREE.SphereGeometry(.026+r()*.03,8,6),M.air);e.position.copy(q);e.scale.set(1,1,1);const vv=v0.clone();vv.y-=13*a;e.quaternion.setFromUnitVectors(V(0,1,0),vv.normalize());e.scale.y=1.9}
   if(h.ke=='perut')awan(-1.9,.2,a/.6,-.6,31,.8)}
  // garis laju mengikuti jejak kepalan sesaat sebelum kena
  for(const h of KONTAK)if(h.hantam&&t>h.t[1]-.12&&t<h.t[1]+.03){const N=9,jj=[];for(let i=0;i<=N;i++){const J=laga(t-.055*(1-i/N)).J[h.a];jj.push(J['wr'+h.c].clone().addScaledVector(J['wr'+h.c].clone().sub(J['el'+h.c]).normalize(),.05).multiplyScalar(J.s))}
   for(let k=0;k<3;k++){const w=k/3*6.28+.6,of=V(0,Math.cos(w)*.24,Math.sin(w)*.24),P=jj.slice(0,N-(k%2)).map(v=>v.clone().add(of));if(P[0].distanceTo(P.at(-1))<.35)continue;const c=new THREE.CatmullRomCurve3(P),g=new THREE.TubeGeometry(c,16,.03,5),p=g.attributes.position;for(let i=0;i<=16;i++){const m=c.getPoint(i/16),q=Math.sin(Math.PI*Math.pow(i/16,1.6));for(let e=0;e<=5;e++){const id=i*6+e;p.setXYZ(id,lerp(m.x,p.getX(id),q),lerp(m.y,p.getY(id),q),lerp(m.z,p.getZ(id),q))}}buat(g,M.laju)}}
  // kaki terseret, langkah lari, badan jatuh
  const kaki=(n,c)=>{const j=L.J[n];return j['an'+c].clone().multiplyScalar(j.s)};
  for(let i=0;i<6;i++){const t0=5.38+i*.085;if(t>=t0){const j=laga(t0).J.RAKA,c=i%2?'L':'R',p=j['an'+c].clone().multiplyScalar(j.s);awan(p.x,p.z,(t-t0)/.62,.5,50+i,.85)}}
  for(const[t0,c,k]of[[7.08,'R',.8],[7.2,'L',.6],[7.31,'R',.7],[7.55,'L',.8],[8.02,'L',.7]])if(t>=t0){const j=laga(t0).J.RAKA,p=j['an'+c].clone().multiplyScalar(j.s);awan(p.x,p.z,(t-t0)/.5,-.5,70+(t0*10|0),k)}
  if(t>=4.42)awan(.15+.6,.6,(t-4.42)/.45,-.3,90,.6);
  if(t>=8.80)for(let i=0;i<4;i++)awan(2.7+i*.75,(i%2?1:-1)*.75,(t-8.80)/.85,(i-1.5)*.25,100+i,1.25);
 }}
