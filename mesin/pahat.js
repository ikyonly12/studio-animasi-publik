// Alat pahat: bentuk SDF -> jala halus. Satuan: 1 = tinggi kepala. y ke atas, z ke depan.
import * as THREE from './three/three.module.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const lerp=(a,b,u)=>a+(b-a)*u,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
export const ns=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);let u=x-a,v=y-b,w=z-c;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const L=lerp;return L(L(L(h3(a,b,c),h3(a+1,b,c),u),L(h3(a,b+1,c),h3(a+1,b+1,c),u),v),L(L(h3(a,b,c+1),h3(a+1,b,c+1),u),L(h3(a,b+1,c+1),h3(a+1,b+1,c+1),u),v),w)*2-1};
// ---- bentuk dasar. tiap bentuk: {d(x,y,z), lo, hi, k, op}
const Q=e=>new THREE.Quaternion().setFromEuler(new THREE.Euler(...(e||[0,0,0]).map(a=>a*Math.PI/180)));
export const elip=(c,r,o={})=>{const q=Q(o.rot),i=q.clone().invert(),m=new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(i)).elements,R=Math.max(...r);
 return{...o,lo:[c[0]-R,c[1]-R,c[2]-R],hi:[c[0]+R,c[1]+R,c[2]+R],d(x,y,z){x-=c[0];y-=c[1];z-=c[2];const X=m[0]*x+m[3]*y+m[6]*z,Y=m[1]*x+m[4]*y+m[7]*z,Z=m[2]*x+m[5]*y+m[8]*z;const a=X/r[0],b=Y/r[1],e=Z/r[2],k0=Math.sqrt(a*a+b*b+e*e);const f=X/(r[0]*r[0]),g=Y/(r[1]*r[1]),h=Z/(r[2]*r[2]),k1=Math.sqrt(f*f+g*g+h*h);return k1<1e-6?-Math.min(...r):k0*(k0-1)/k1}}};
// kapsul meruncing; flat = pipih terhadap sumbu n
export const kap=(a,b,r1,r2=r1,o={})=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],l=bx*bx+by*by+bz*bz||1e-9,R=Math.max(r1,r2)*(o.lebar||1);const n=o.n?V(...o.n).normalize():null,g=o.pipih||1;
 return{...o,lo:[0,1,2].map(i=>Math.min(a[i],b[i])-R),hi:[0,1,2].map(i=>Math.max(a[i],b[i])+R),d(x,y,z){x-=a[0];y-=a[1];z-=a[2];const h=clamp((x*bx+y*by+z*bz)/l);let u=x-bx*h,v=y-by*h,w=z-bz*h;if(n){const e=(u*n.x+v*n.y+w*n.z)*(1/g-1);u+=n.x*e;v+=n.y*e;w+=n.z*e}let r=r1+(r2-r1)*h;if(o.f)r+=o.f(h,x+a[0],y+a[1],z+a[2]);return(Math.sqrt(u*u+v*v+w*w)-r)*(n?g:1)}}};
export const kotak=(c,s,r=.02,o={})=>{const i=Q(o.rot).invert(),m=new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(i)).elements,R=Math.hypot(...s);
 return{...o,lo:c.map(v=>v-R),hi:c.map(v=>v+R),d(x,y,z){x-=c[0];y-=c[1];z-=c[2];const X=Math.abs(m[0]*x+m[3]*y+m[6]*z)-s[0]+r,Y=Math.abs(m[1]*x+m[4]*y+m[7]*z)-s[1]+r,Z=Math.abs(m[2]*x+m[5]*y+m[8]*z)-s[2]+r;return Math.hypot(Math.max(X,0),Math.max(Y,0),Math.max(Z,0))+Math.min(0,Math.max(X,Y,Z))-r}}};
export const fungsi=(d,lo,hi,o={})=>({...o,d,lo,hi});
// ---- jala: surface nets. ops diproses berurutan (+ gabung, - potong, & iris)
export function jala(ops,vox,{disp,mat,blok}={}){
 if(!ops.some(o=>(o.op||'+')=='+')){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([],3));return g}
 const lo=[9,9,9],hi=[-9,-9,-9];for(const o of ops)if((o.op||'+')=='+')for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],o.lo[i]);hi[i]=Math.max(hi[i],o.hi[i])}
 for(let i=0;i<3;i++){lo[i]-=vox*4;hi[i]+=vox*4}
 const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/vox)+1),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz).fill(1),pad=vox*4;
 if(blok){ // hanya blok yang dekat permukaan yang dihitung halus
  const T=blok,O=ops.map(o=>{const k=o.k??.03,op=o.op||'+',m=op=='&'?1e9:k+pad;return{o,k,op,A:[0,1,2].map(i=>Math.max(0,Math.floor((o.lo[i]-m-lo[i])/vox))),B:[0,1,2].map(i=>Math.min(n[i]-1,Math.ceil((o.hi[i]+m-lo[i])/vox)))}}),R=vox*T*.87*1.45+(disp?.10:.02);
  const satu=(x,y,z)=>{let F=9;for(const{o,k,op}of O){if(op!='+'&&F>k+R*2)continue;let e=o.d(x,y,z);if(op=='+'){const h=Math.max(k-Math.abs(F-e),0)/k;F=Math.min(F,e)-h*h*k*.25}else{if(op=='-')e=-e;const h=Math.max(k-Math.abs(F-e),0)/k;F=Math.max(F,e)+h*h*k*.25}}return F};
  for(let c0=0;c0<nz;c0+=T)for(let b0=0;b0<ny;b0+=T)for(let a0=0;a0<nx;a0+=T){const a1=Math.min(nx-1,a0+T-1),b1=Math.min(ny-1,b0+T-1),c1=Math.min(nz-1,c0+T-1),q=satu(lo[0]+(a0+T/2-.5)*vox,lo[1]+(b0+T/2-.5)*vox,lo[2]+(c0+T/2-.5)*vox);
   if(Math.abs(q)>R){if(q<0)for(let c=c0;c<=c1;c++)for(let b=b0;b<=b1;b++){const i=nx*(b+ny*c);F.fill(q,i+a0,i+a1+1)}continue}
   for(const{o,k,op,A,B}of O){const x0=Math.max(a0,A[0]),x1=Math.min(a1,B[0]),y0=Math.max(b0,A[1]),y1=Math.min(b1,B[1]),z0=Math.max(c0,A[2]),z1=Math.min(c1,B[2]);
    for(let c=z0;c<=z1;c++)for(let b=y0;b<=y1;b++){let i=x0+nx*(b+ny*c);for(let a=x0;a<=x1;a++,i++){let d=F[i];if(op!='+'&&d>k+pad)continue;let e=o.d(lo[0]+a*vox,lo[1]+b*vox,lo[2]+c*vox);if(op=='+'){const h=Math.max(k-Math.abs(d-e),0)/k;F[i]=Math.min(d,e)-h*h*k*.25}else{if(op=='-')e=-e;const h=Math.max(k-Math.abs(d-e),0)/k;F[i]=Math.max(d,e)+h*h*k*.25}}}}}
 }else for(const o of ops){const k=o.k??.03,op=o.op||'+',m=op=='&'?1e9:k+pad;const A=[0,1,2].map(i=>Math.max(0,Math.floor((o.lo[i]-m-lo[i])/vox))),B=[0,1,2].map(i=>Math.min(n[i]-1,Math.ceil((o.hi[i]+m-lo[i])/vox)));
  for(let c=A[2];c<=B[2];c++)for(let b=A[1];b<=B[1];b++){let i=A[0]+nx*(b+ny*c);for(let a=A[0];a<=B[0];a++,i++){let d=F[i];if(op!='+'&&d>k+pad)continue;let e=o.d(lo[0]+a*vox,lo[1]+b*vox,lo[2]+c*vox);if(op=='+'){const h=Math.max(k-Math.abs(d-e),0)/k;F[i]=Math.min(d,e)-h*h*k*.25}else{if(op=='-')e=-e;const h=Math.max(k-Math.abs(d-e),0)/k;F[i]=Math.max(d,e)+h*h*k*.25}}}}
 if(disp)for(let c=0,i=0;c<nz;c++)for(let b=0;b<ny;b++)for(let a=0;a<nx;a++,i++)if(Math.abs(F[i])<vox*5)F[i]-=disp(lo[0]+a*vox,lo[1]+b*vox,lo[2]+c*vox);
 const id=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[],v=new Float32Array(8),ox=[0,1,0,1,0,1,0,1],E=[[0,1,0],[2,3,0],[4,5,0],[6,7,0],[0,2,1],[1,3,1],[4,6,1],[5,7,1],[0,4,2],[1,5,2],[2,6,2],[3,7,2]];
 for(let c=0;c<nz-1;c++)for(let b=0;b<ny-1;b++)for(let a=0;a<nx-1;a++){let m=0;const i0=a+nx*(b+ny*c);for(let q=0;q<8;q++){v[q]=F[i0+(q&1)+nx*((q>>1&1)+ny*(q>>2))];if(v[q]<0)m|=1<<q}if(m==0||m==255)continue;let x=0,y=0,z=0,k=0;for(const[p,q,w]of E)if((v[p]<0)!=(v[q]<0)){const t=v[p]/(v[p]-v[q]);x+=(p&1)+(w==0?t:0);y+=(p>>1&1)+(w==1?t:0);z+=(p>>2)+(w==2?t:0);k++}id[i0]=pos.length/3;pos.push(lo[0]+(a+x/k)*vox,lo[1]+(b+y/k)*vox,lo[2]+(c+z/k)*vox)}
 const sx=1,sy=nx,sz=nx*ny;for(let c=1;c<nz-1;c++)for(let b=1;b<ny-1;b++)for(let a=1;a<nx-1;a++){const i=a+nx*(b+ny*c),f=F[i]<0;const q=(j,p,r,s,t)=>{if((F[j]<0)==f)return;p=id[p];r=id[r];s=id[s];t=id[t];if(p<0||r<0||s<0||t<0)return;f?idx.push(p,r,s,p,s,t):idx.push(p,s,r,p,t,s)};q(i+sx,i-sy-sz,i-sz,i,i-sy);q(i+sy,i-sx-sz,i-sx,i,i-sz);q(i+sz,i-sx-sy,i-sy,i,i-sx)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
 // normal dari gradien medan supaya halus
 const N=new Float32Array(pos.length),S=(x,y,z)=>{x=(x-lo[0])/vox;y=(y-lo[1])/vox;z=(z-lo[2])/vox;const a=clamp(x|0,0,nx-2),b=clamp(y|0,0,ny-2),c=clamp(z|0,0,nz-2);x-=a;y-=b;z-=c;const i=a+nx*(b+ny*c),L=lerp;return L(L(L(F[i],F[i+1],x),L(F[i+sy],F[i+sy+1],x),y),L(L(F[i+sz],F[i+sz+1],x),L(F[i+sz+sy],F[i+sz+sy+1],x),y),z)};
 const e=vox;for(let i=0;i<pos.length;i+=3){const x=pos[i],y=pos[i+1],z=pos[i+2];let a=S(x+e,y,z)-S(x-e,y,z),b=S(x,y+e,z)-S(x,y-e,z),c=S(x,y,z+e)-S(x,y,z-e);const l=Math.hypot(a,b,c)||1;N[i]=a/l;N[i+1]=b/l;N[i+2]=c/l}
 g.setAttribute('normal',new THREE.BufferAttribute(N,3));return g}
