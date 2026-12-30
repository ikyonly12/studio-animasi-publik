// Dasar mesin: hitungan kecil, bahan, kumpulan benda, puing. Cahaya dan bahan ada di rupa.js, layar di panggung.js.
import * as T from 'three';
export {T};
import {bahan,nyala} from './rupa.js';export {bahan,nyala};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=h=>new T.Color(h),kl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)};
export function acak(b){let s=b>>>0;return(a=1,c)=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;const r=((t^t>>>14)>>>0)/4294967296;return c===undefined?r*a:a+(c-a)*r}}
const h1=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
export const der=(x,b=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return mix(h1(i+b*57),h1(i+1+b*57),u)*2-1};
export const goyang=(t,b,f=9)=>der(t*f,b)*.65+der(t*f*2.3,b+9)*.35;
export const G={kotak:new T.BoxGeometry(1,1,1),bola:new T.SphereGeometry(.5,14,10),kapsul:new T.CapsuleGeometry(.5,1,4,10),tabung:new T.CylinderGeometry(.5,.5,1,12)};
export const gumpal=b=>{const g=new T.IcosahedronGeometry(.5,3),p=g.attributes.position,v=V();const L=[];const q=acak(b);for(let i=0;i<13;i++)L.push(V(q(-1,1),q(-1,1),q(-1,1)).normalize());for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let m=0;for(const l of L)m=Math.max(m,v.dot(l));v.multiplyScalar(.36+.20*Math.pow(ss(.72,1,m),.6));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};
export const benda=(g,m,p=[0,0,0],s=[1,1,1],r=[0,0,0])=>{const b=new T.Mesh(g,m);b.position.set(...p);b.scale.set(...s);b.rotation.set(...r);b.castShadow=b.receiveShadow=true;return b};
// ---- kumpulan: banyak benda satu gambar
const _o=new T.Object3D();
export class Kumpul{constructor(adegan,g,m,n,bayang=true){this.m=new T.InstancedMesh(g,m,n);this.m.frustumCulled=false;this.m.castShadow=bayang;this.m.receiveShadow=true;this.n=n;this.i=0;adegan.add(this.m);const w=new T.Color('#fff');for(let i=0;i<n;i++){this.hilang(i);this.m.setColorAt(i,w)}}
 warna(i,c){this.m.setColorAt(i,c instanceof T.Color?c:C(c));this.m.instanceColor.needsUpdate=true}
 letak(i,p,q,s){_o.position.copy(p);if(q.isQuaternion)_o.quaternion.copy(q);else _o.rotation.set(q.x,q.y,q.z);if(typeof s==='number')_o.scale.setScalar(s);else _o.scale.copy(s);_o.updateMatrix();this.m.setMatrixAt(i,_o.matrix);this.m.instanceMatrix.needsUpdate=true}
 matriks(i,M){this.m.setMatrixAt(i,M);this.m.instanceMatrix.needsUpdate=true}
 hilang(i){_o.position.set(0,-999,0);_o.scale.setScalar(.0001);_o.updateMatrix();this.m.setMatrixAt(i,_o.matrix);this.m.instanceMatrix.needsUpdate=true}}
// ---- puing: benda padat sederhana, jatuh, memantul, berguling, berhenti. Pasti sama tiap dijalankan
export class Puing{constructor(){this.L=[]}
 tambah(o){this.L.push(Object.assign({p:V(),v:V(),q:new T.Quaternion(),w:V(),s:V(.2,.2,.2),lepas:false,pantul:.32,seret:.4,ang:0},o));return this.L.length-1}
 langkah(dt,tanah,angin=V()){const dq=new T.Quaternion(),ax=V();for(const b of this.L){if(!b.lepas)continue;b.v.y-=9.8*dt;b.v.addScaledVector(angin,dt*b.ang);b.v.multiplyScalar(1-b.seret*dt);b.p.addScaledVector(b.v,dt);const L=b.w.length();if(L>1e-3){ax.copy(b.w).divideScalar(L);dq.setFromAxisAngle(ax,L*dt);b.q.premultiply(dq)}
   const h=tanah(b.p.x,b.p.z)+Math.min(b.s.x,b.s.y,b.s.z)*.5;if(b.p.y<h){b.p.y=h;if(b.v.y<-1.2){b.v.y*=-b.pantul;b.v.x*=.72;b.v.z*=.72;b.w.multiplyScalar(.6)}else{b.v.y=0;b.v.x*=1-6*dt;b.v.z*=1-6*dt;b.w.multiplyScalar(1-9*dt)}}}}}
export {langit,Panggung} from './panggung.js';
