// Petarung untuk klip laga: tiap gambar badan dipahat ulang, kepala dan rambut mengikuti, semua ditempel ke pose acuan supaya kuas tidak berenang.
import * as THREE from 'three';
import {V,clamp,lerp,sm,rng,elip,kap,jala,ns} from './pahat.js';import {laga,cerita,TUBUH,KONTAK,waktuHantam,TABRAK,JATUH} from './laga.js';import {badan3,cetakan,tulang,rangkaAcuan,kembalikan} from './badan3.js';import {kepala} from './kepala.js';import {bahan} from './gbuf.js';import {rambut} from './rambut.js';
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
 RAKA:t=>t<.53?{mulut:'datar',lid:[.5,.95]}:t<1.62?{mulut:'geram',lid:[.42,.92],ay:[.036,.096],keringat:1}:t<2.0?{mulut:'teriak',lid:[.55,1.0],ay:[.03,.1],keringat:1}:t<3.12?{mulut:'geram',lid:[.5,.95],ay:[.04,.095]}:t<3.42?{mulut:'geram',lid:[.95,1.15],ay:[.07,.085],keringat:1}:t<3.78?{mulut:'geram',lid:[.5,.95],ay:[.04,.095],keringat:1}:t<4.7?{mulut:'kaget',lid:[1.3,1.3],ay:[.09,.075],darah:1}:t<6.6?{mulut:'geram',lid:[.40,.90],ay:[.03,.1],darah:1,keringat:1}:t<8.0?{mulut:'teriak',lid:[.5,1.0],ay:[.03,.105],darah:1}:{mulut:'geram',lid:[.6,.85],ay:[.05,.085],darah:1,keringat:1},
 BIMA:t=>t<.3?{mulut:'datar',lid:[.42,.7]}:t<1.86?{mulut:'seringai',lid:[.42,.72]}:t<1.925?{mulut:'kaget',lid:[1,1.1],ay:[.08,.08]}:t<2.50?{mulut:'geram',lid:[-.3,-.3],ay:[.02,.05],memar:t>1.99?1:0}:t<2.74?{mulut:'datar',lid:[.30,.62],ay:[.02,.075],memar:1}:t<3.0?{mulut:'geram',lid:[.42,.80],ay:[.015,.09],memar:1,darah:1}:t<4.2?{mulut:'teriak',lid:[.45,.8],ay:[.02,.085],memar:1,darah:1}:t<5.9?{mulut:'seringai',lid:[.42,.7],memar:1,darah:1}:t<6.72?{mulut:'teriak',lid:[.5,.85],ay:[.02,.085],memar:1,darah:1}:t<7.06?{mulut:'kaget',lid:[1.1,1.2],ay:[.08,.08],memar:1,darah:1}:t<7.40?{mulut:'geram',lid:[-.4,-.4],ay:[.06,.06],memar:1,darah:1}:t<7.60?{mulut:'kaget',lid:[1.0,1.1],ay:[.09,.075],memar:1,darah:1}:t<8.4?{mulut:'teriak',lid:[-.4,-.4],ay:[.06,.06],memar:1,darah:1}:{mulut:'gemetar',lid:[-.5,-.5],ay:[.06,.05],memar:1,darah:1}};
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
const SABET=[...KONTAK.filter(k=>k.hantam).map(k=>({a:k.a,c:k.c,kaki:k.kaki,t1:k.t[1]})),{a:'BIMA',c:'R',t1:3.23},{a:'BIMA',c:'R',t1:6.57}];
const pita=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{P_:{value:null},cp:{value:new THREE.Vector3()},rs:{value:new THREE.Vector2()},pk:{value:1},bn:{value:0}},
 vertexShader:'out vec3 w;out vec2 u;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;u=uv;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:'precision highp float;in vec3 w;in vec2 u;out vec4 o;uniform sampler2D P_;uniform vec3 cp;uniform vec2 rs;uniform float pk,bn;float h(float x){return fract(sin(x*127.1+bn)*43758.5);}float n(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}void main(){vec3 p=texture(P_,gl_FragCoord.xy/rs).xyz;if(dot(p,p)>1e-8&&distance(p,cp)<distance(w,cp)-.05)discard;float s=n(u.y*9.)*.6+n(u.y*26.+3.)*.4,a=pow(u.x,1.3)*smoothstep(0.,.18,u.y)*smoothstep(1.02,.86,u.y),m=smoothstep(1.-u.x*.9,1.12-u.x*.9,s+.12);o=vec4(0.,0.,0.,a*m*pk);}'});
const kabut=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,uniforms:{P_:{value:null},cp:{value:new THREE.Vector3()},rs:{value:new THREE.Vector2()},pk:{value:1}},
 vertexShader:'out vec3 w,n;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:'precision highp float;in vec3 w,n;out vec4 o;uniform sampler2D P_;uniform vec3 cp;uniform vec2 rs;uniform float pk;void main(){vec3 p=texture(P_,gl_FragCoord.xy/rs).xyz;float ds=dot(p,p)<1e-8?400.:distance(p,cp),d=min(distance(w,cp),ds);vec3 m=normalize(n);float f=step(0.,dot(m,cp-w))*step(distance(w,cp),ds);o=vec4((gl_FrontFacing?-d:d)*pk,(m.y*.5+.5)*f,f,0.);}'});
export function percik(PG,mk){const G=new THREE.Group();PG.add(G);// debu tidak masuk penyangga: digambar sebagai ketebalan kabut (lihat padu.js)
 const Gd=new THREE.Group();Gd.matrixAutoUpdate=false;const M={air:mk({c:'#d9f2ff',em:1.4}),api:mk({c:'#fff0c0',em:3.4})},buat=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;G.add(e);return e};
 const awan=(x,z,u,arah,sd,k=1)=>{if(!(u>=0&&u<=1))return;const r=rng(sd),o=[];const L=[];for(let i=0;i<13;i++){const a=i/13*6.28+r()*.5,l=(.10+r()*.42+(i%3==0?.18:0))*(.35+Math.pow(u,.5))*k,R=(.17+.16*r())*(.55+.75*Math.sqrt(u))*k*1.15,c=[x+Math.cos(a)*l*1.25+arah*Math.sqrt(u)*.8*k,R*.2+u*.22*r()*k,z+Math.sin(a)*l];L.push([c,R]);o.push(elip(c,[R*1.5,R*(.72-.12*u),R*1.1],{k:.34}))}const e=new THREE.Mesh(jala(o,.05*k),kabut);e.frustumCulled=false;e.userData.pk=Math.min(1,u*9)*Math.pow(1-u,1.25);e.onBeforeRender=()=>{kabut.uniforms.pk.value=e.userData.pk;kabut.uniformsNeedUpdate=true};Gd.add(e)};
 const fx=(L,t,tc)=>{while(Gd.children.length){const c=Gd.children.pop();c.geometry.dispose();c.parent=null}while(G.children.length){const c=G.children.pop();c.geometry.dispose();c.parent=null}
  for(const h of waktuHantam){const a=tc-h.tc;if(a<-.001||a>.75)continue;const A0=laga(h.t[1]).aktif.find(k=>k.a==h.a&&k.ke==h.ke);if(!A0)continue;const p=A0.p,d=A0.d,r=rng(h.tc*100|0),s=V(0,1,0).cross(d).normalize(),up=d.clone().cross(s);
   if(a<.17){const u=a/.17;for(let i=0;i<13;i++){const w=i/13*6.283+r()*.3,dir=s.clone().multiplyScalar(Math.cos(w)).addScaledVector(up,Math.sin(w)).addScaledVector(d,-.35).normalize(),l=(.45+r()*.6)*h.hantam*(1-.35*u),g=new THREE.ConeGeometry(.034*(1-u*.7),l,5);const e=buat(g,M.api);e.position.copy(p).addScaledVector(dir,.38+u*.5+l*.5);e.quaternion.setFromUnitVectors(V(0,1,0),dir)}}
   if(!h.kaki&&a<.5)for(let i=0;i<(h.ke=='perut'?7:18);i++){const v0=d.clone().multiplyScalar(2.2+r()*2.6).add(V((r()-.5)*2.6,1+r()*2.4,(r()-.5)*2.6)),q=p.clone().addScaledVector(v0,a);q.y-=6.5*a*a;if(q.y<.05)continue;const e=buat(new THREE.SphereGeometry(.026+r()*.03,8,6),M.air);e.position.copy(q);e.scale.set(1,1,1);const vv=v0.clone();vv.y-=13*a;e.quaternion.setFromUnitVectors(V(0,1,0),vv.normalize());e.scale.y=1.9}
   }
  // sabetan: pita sapuan kuas di jejak kepalan dan kaki, terikat gerak sungguhan, hilang begitu gerak berhenti
  for(const h of SABET){const u=t-h.t1;if(u<-.13||u>.035)continue;const ek=1-sm(0,.035,u),N=16,ta=Math.max(0,t-.075),A0=[],B0=[];for(let i=0;i<=N;i++){const J=laga(lerp(ta,Math.min(t,h.t1+.004),i/N)).J[h.a],pg=J[(h.kaki?'kn':'el')+h.c],uj=J[(h.kaki?'an':'wr')+h.c],d=uj.clone().sub(pg).normalize();A0.push(pg.clone().lerp(uj,.62).multiplyScalar(J.s));B0.push(uj.clone().addScaledVector(d,h.kaki?.38:.52).multiplyScalar(J.s))}
   let pj=0;for(let i=1;i<=N;i++)pj+=B0[i].distanceTo(B0[i-1]);if(pj<.7)continue;const g=new THREE.BufferGeometry(),P=[],U=[],I=[];for(let i=0;i<=N;i++)for(const[k,q]of[[0,A0[i]],[1,B0[i]]]){P.push(q.x,q.y,q.z);U.push(i/N,k)}for(let i=0;i<N;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const e=new THREE.Mesh(g,pita);e.frustumCulled=false;const kk=ek*Math.min(1,pj/1.6);e.onBeforeRender=()=>{pita.uniforms.pk.value=kk;pita.uniforms.bn.value=h.t1*7;pita.uniformsNeedUpdate=true};Gd.add(e)}
  // jejak kaki, seretan, hentakan, tabrakan, jatuh
  const tp=(t0,n,c,lama,arah,sd,k)=>{if(t<t0||t>t0+lama)return;const j=laga(t0).J[n],p=j['an'+c].clone().multiplyScalar(j.s);awan(p.x,p.z,(t-t0)/lama,arah,sd,k)};
  tp(1.90,'RAKA','R',.4,-.2,40,.5);tp(3.0,'BIMA','L',.45,-.3,41,.8);tp(3.18,'RAKA','R',.4,-.3,42,.6);tp(3.64,'BIMA','L',.45,-.4,43,.9);
  for(let i=0;i<7;i++)tp(4.16+i*.09,'RAKA',i%2?'L':'R',.62,.5,50+i,.85);
  for(const[t0,c,k]of[[5.90,'R',.8],[6.0,'L',.6],[6.11,'R',.7],[6.23,'L',.7],[6.35,'L',1.0],[7.09,'R',.9],[7.13,'L',.7],[7.60,'L',1.1]])tp(t0,'RAKA',c,.5,-.5,70+(t0*10|0),k);
  // gelombang tanah: udara dari tendangan menyapu debu melingkar
  {const u=(t-7.625)/.55;if(u>0&&u<1)for(let i=0;i<7;i++){const a=i/7*6.283,R=.6+2.6*Math.pow(u,.45);awan(.9+Math.cos(a)*R,Math.sin(a)*R*.8,.12+u*.88,.1*Math.cos(a),140+i,.62)}}
  for(let i=0;i<5;i++)awan(5.9+(i%3)*.75,(i-2)*.75,(t-TABRAK-.01*i)/.95,.7,160+i,1.35);
  for(let i=0;i<5;i++)awan(4.6+i*.85,(i%2?1:-1)*.8,(t-JATUH)/.95,(i-2)*.25,100+i,1.25);
 };fx.debu=Gd;fx.kabut=kabut;fx.pita=pita;return fx}
