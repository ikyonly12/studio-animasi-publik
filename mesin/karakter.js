// Merakit tokoh berpose jadi jala Three.js, lengkap dengan celah gelap per titik
import * as THREE from './three/three.module.js';import {jala,clamp} from './pahat.js';import {rangka} from './rangka.js';import {bahan} from './lampu.js';import {vinil} from './badan.js';
// tukar kiri dan kanan sebuah pose
export const cermin=P=>{const o={};for(const k in P){const v=structuredClone(P[k]);if(['put','dada','kep'].includes(k)){v[1]*=-1;v[2]*=-1}if(k=='pel')v[0]*=-1;o[/^[a-z][LR]$/.test(k)?k[0]+(k[1]=='L'?'R':'L'):k]=v}return o};
// D = data tokoh, P = pose, halus = kasar jala (kecil = halus tapi lama). userData.j = titik sendi
export function tokoh(D,P,halus){const j=rangka(D.K,P);const g=new THREE.Group(),L=vinil(j,D).filter(p=>p.ops.length);
 // medan gabungan buat celah gelap
 for(const p of L){const T=p.ops.filter(o=>(o.op||'+')=='+');p.lo=[0,1,2].map(i=>Math.min(...T.map(o=>o.lo[i])));p.hi=[0,1,2].map(i=>Math.max(...T.map(o=>o.hi[i])))}
 const jauh=(o,x,y,z,r)=>x<o.lo[0]-r||y<o.lo[1]-r||z<o.lo[2]-r||x>o.hi[0]+r||y>o.hi[1]+r||z>o.hi[2]+r;
 const nilai=(p,x,y,z,r)=>{if(jauh(p,x,y,z,r))return 9;let d=9;for(const o of p.ops)if((o.op||'+')=='+'){if(!jauh(o,x,y,z,r))d=Math.min(d,o.d(x,y,z))}else if(d<r&&!jauh(o,x,y,z,0))d=Math.max(d,-o.d(x,y,z));return d};
 for(const p of L){const geo=jala(p.ops,p.vox*(halus||1),{blok:8}),a=geo.attributes.position,n=geo.attributes.normal,ao=new Float32Array(a.count);const kw=L.filter(q=>!!q.kep==!!p.kep);
  for(let i=0;i<a.count;i++){let v=1;const x=a.getX(i),y=a.getY(i),z=a.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);for(const[r,w]of[[.08,.45],[.26,.55]]){let d=9;for(const q of kw)d=Math.min(d,nilai(q,x+nx*r,y+ny*r,z+nz*r,r));v-=w*clamp(1-d/r)}ao[i]=v}
  geo.setAttribute('ao',new THREE.BufferAttribute(ao,1));if(p.coord){
    const uv=new THREE.BufferAttribute(new Float32Array(a.count*3),3);
    for(let i=0;i<a.count;i++){const v=p.coord(a.getX(i),a.getY(i),a.getZ(i));uv.setXYZ(i,v.x,v.y,v.z)}
    geo.setAttribute('p0',uv)
  }else geo.setAttribute('p0',a);if(p.vc){const c=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){const w=p.vc(a.getX(i),a.getY(i),a.getZ(i));c[i*3]=w.r;c[i*3+1]=w.g;c[i*3+2]=w.b}geo.setAttribute('vc',new THREE.BufferAttribute(c,3))}
  const m=new THREE.Mesh(geo,bahan({...p.b,vc:!!p.vc}));m.name=p.n;m.frustumCulled=false;if(p.kep){m.position.copy(j.O);m.quaternion.copy(j.qk);m.scale.setScalar(D.K.kp)}g.add(m)}
 g.userData.j=j;return g}
