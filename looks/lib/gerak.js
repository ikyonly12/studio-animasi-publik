// Gerak kecil: badan dipahat sekali, lalu titiknya digeser. Pose awal disimpan supaya kuas dan tinta bisa menempel ke permukaan.
import * as THREE from 'three';
import {V,clamp,sm} from './pahat.js';
const seg=(p,a,b)=>{const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,u=clamp(((p.x-a.x)*x+(p.y-a.y)*y+(p.z-a.z)*z)/(x*x+y*y+z*z));return Math.hypot(p.x-a.x-x*u,p.y-a.y-y*u,p.z-a.z-z*u)};
const siap=(m,MR)=>{const g=m.geometry;g.setAttribute('p0',new THREE.BufferAttribute(g.attributes.position.array.slice(),3));g.setAttribute('n0',new THREE.BufferAttribute(g.attributes.normal.array.slice(),3));m.frustumCulled=false;m.material.uniforms.MR.value.copy(MR);m.material.uniforms.diam.value=1};
const panggang=m=>{m.updateMatrix();m.geometry=m.geometry.clone();m.geometry.applyMatrix4(m.matrix);m.position.set(0,0,0);m.quaternion.identity();m.scale.set(1,1,1);m.updateMatrix()};
// u(i,x,y,z,o): geseran titik ke-i. normal diputar memakai turunan geseran
function geser(m,u){const g=m.geometry,p=g.attributes.p0.array,n=g.attributes.n0.array,P=g.attributes.position.array,N=g.attributes.normal.array,o=[0,0,0],q=[0,0,0],e=.01;for(let i=0,k=0;k<p.length;i++,k+=3){const x=p[k],y=p[k+1],z=p[k+2],a=n[k],b=n[k+1],c=n[k+2];u(i,x,y,z,o);P[k]=x+o[0];P[k+1]=y+o[1];P[k+2]=z+o[2];const d0=o[0]*a+o[1]*b+o[2]*c;u(i,x+e,y,z,q);const gx=(q[0]*a+q[1]*b+q[2]*c-d0)/e;u(i,x,y+e,z,q);const gy=(q[0]*a+q[1]*b+q[2]*c-d0)/e;u(i,x,y,z+e,q);const gz=(q[0]*a+q[1]*b+q[2]*c-d0)/e;const X=a-gx,Y=b-gy,Z=c-gz,l=Math.hypot(X,Y,Z)||1;N[k]=X/l;N[k+1]=Y/l;N[k+2]=Z/l}g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true}
// h: {napas,fase,condong,kepala,angin,kedip:[detik],raut(lid)}
export function hidup(F,h){const{j,K}=F.userData;F.updateMatrixWorld(true);const badan=[],kep=[];
 for(const m of[...F.children])if(m.isMesh){panggang(m);badan.push(m)}for(const m of[...K.children])if(m.isMesh){panggang(m);kep.push(m)}
 F.updateMatrixWorld(true);for(const m of badan)siap(m,F.matrixWorld);for(const m of kep)siap(m,K.matrixWorld);
 const inv=j.qd.clone().invert(),fw=V(0,0,1).applyQuaternion(j.qd),ri=V(1,0,0).applyQuaternion(j.qp),qk0=K.quaternion.clone(),py=j.pel.y,ujT=j.pel.clone().sub(j.leh).length();
 const ta=['L','R'].map(c=>[j['sh'+c],j['el'+c],j['wr'+c],j['wr'+c].clone().addScaledVector(j['wr'+c].clone().sub(j['el'+c]).normalize(),.6)]);
 const lengan=p=>{let d=9,s=0;ta.forEach((a,i)=>{const e=Math.min(seg(p,a[0],a[1]),seg(p,a[1],a[2]),seg(p,a[2],a[3]));if(e<d){d=e;s=i}});const t=seg(p,j.pel,j.leh)-.42;return[sm(-.12,.22,t-d+.05)*sm(.25,-.35,p.y-j['sh'+'LR'[s]].y),s]};
 // bobot per titik cukup dihitung sekali
 const B=new Map();for(const m of badan){const p=m.geometry.attributes.p0.array,w=new Float32Array(p.length/3*4),v=V();for(let i=0;i<w.length/4;i++){v.set(p[i*3],p[i*3+1],p[i*3+2]);const[a,s]=m.name=='celana'||m.name=='sepatu'||m.name=='sol'?[0,0]:m.userData.tangan?[1,m.userData.tangan-1]:lengan(v);const q=v.clone().sub(j.leh).applyQuaternion(inv);w[i*4]=a;w[i*4+1]=s;w[i*4+2]=Math.max(a,sm(py-.5,py+1.0,v.y));const f=clamp((-q.y-.75)/(ujT-.35));w[i*4+3]=(m.name=='jaket'||m.name=='kancing')?f*f*(1-a):0}B.set(m,w)}
 const S={};
 const u=(a,s,atas,jk,x,y,z,o)=>{ // semua geseran badan
  const qy=(x-j.leh.x)*fwU.x+(y-j.leh.y)*fwU.y+(z-j.leh.z)*fwU.z,dz=(x-j.leh.x)*fw.x+(y-j.leh.y)*fw.y+(z-j.leh.z)*fw.z;
  const c=Math.exp(-((qy+.75)**2)/.42)*(1-a)*sm(-.25,.3,dz)*S.b*.058;let X=fw.x*c,Y=fw.y*c+S.b*.042*atas*Math.max(a,sm(-1.7,-.3,qy)),Z=fw.z*c;
  // berat badan bergeser, kaki tetap menapak
  const kk=sm(.35,py,y);X+=S.sx*kk;Z+=S.sz*kk;
  // condong dari pinggul
  const dy=y-py,df=(x-j.pel.x)*fpU.x+(z-j.pel.z)*fpU.z,k=S.con*atas;X+=fpU.x*dy*k;Z+=fpU.z*dy*k;Y-=df*k;
  if(a>0){const h=ta[s][0],l=(s?S.lR:S.lL)*a,ly=y-h.y,lf=(x-h.x)*fpU.x+(z-h.z)*fpU.z;X+=-fpU.x*ly*l;Z+=-fpU.z*ly*l;Y+=lf*l}
  if(jk>0){const g=S.t*5.2-x*1.5-y*1.1,am=jk*h.angin*(.78+.34*Math.sin(g)+.16*Math.sin(g*1.9+1.3));const r=Math.hypot(x-j.pel.x,z-j.pel.z)||1;X+=(x-j.pel.x)/r*am*.85;Z+=(z-j.pel.z)/r*am*.85;X+=WD.x*am*.5;Z+=WD.z*am*.5;Y+=am*.05}
  o[0]=X;o[1]=Y;o[2]=Z},
 fwU=V(0,1,0).applyQuaternion(j.qd),fpU=V(0,0,1).applyQuaternion(j.qp).setY(0).normalize();
 const WD=V(...(h.arah||[1,0,-.3])).applyQuaternion(F.quaternion.clone().invert()).normalize(),WK=WD.clone().applyQuaternion(qk0.clone().invert());
 return t=>{const w=t*Math.PI*2/h.napas+h.fase;S.t=t+h.fase;S.b=Math.sin(w)+.18*Math.sin(w*2);S.sx=.030*Math.sin(t*1.1+h.fase);S.sz=.012*Math.sin(t*.8+h.fase*2);S.con=h.condong*sm(0,3.6,t)+.004*Math.sin(w-.5);S.lL=.018*Math.sin(w-.8);S.lR=.018*Math.sin(w-1.1);
  for(const m of badan){const b=B.get(m);geser(m,(i,x,y,z,o)=>u(b[i*4],b[i*4+1],b[i*4+2],b[i*4+3],x,y,z,o))}
  const o=[0,0,0];u(0,0,1,0,j.dagu.x,j.dagu.y,j.dagu.z,o);K.position.set(j.dagu.x+o[0],j.dagu.y+o[1],j.dagu.z+o[2]);const kp=h.kepala*sm(.6,3.2,t)+.6*Math.sin(w-1.2);K.quaternion.setFromAxisAngle(ri,(S.con*.5)+kp*Math.PI/180).multiply(qk0);
  for(const m of kep){if(m.name=='rambut')geser(m,(i,x,y,z,o)=>{const r=Math.sqrt((x/.325)**2+((y-.62)/.375)**2+((z+.07)/.4)**2)-1.12,k=Math.max(0,r);const a=h.angin*.42*k*k/(k+.35)*(.5+.5*Math.sin(S.t*5.6-x*4-y*3)+.2*Math.sin(S.t*9.1+z*5));o[0]=WK.x*a;o[1]=WK.y*a+a*.12;o[2]=WK.z*a});
   else if(m.userData.kibar)geser(m,(i,x,y,z,o)=>{const k=Math.max(0,-z-.36),a=k*h.angin*3.2;o[0]=a*.32*Math.sin(S.t*8-k*9);o[1]=a*.42*Math.sin(S.t*6.4-k*8+1);o[2]=0})}
  if(h.raut){let l=0;for(const d of h.kedip||[]){const e=(t-d)*12;if(e>-.01&&e<3.99)l=Math.max(l,[.55,1,1,.5][Math.floor(e+.01)])}h.raut(l)}}}
// jemuran ikut angin yang sama
export function jemuran(G,kuat=.16){const L=[];G.traverse(m=>{if(m.userData.jemur){siap(m,new THREE.Matrix4());const p=m.geometry.attributes.p0.array;let a=-9;for(let i=1;i<p.length;i+=3)a=Math.max(a,p[i]);L.push([m,a])}});return t=>{for(const[m,a]of L)geser(m,(i,x,y,z,o)=>{const k=clamp((a-y)/2.2),w=t*3.4-x*.7-y*.9;const s=k*k*kuat*(.6+.5*Math.sin(w)+.2*Math.sin(w*2.1));o[0]=s;o[1]=s*.12;o[2]=k*k*kuat*1.4*Math.sin(w-.7)})}}
