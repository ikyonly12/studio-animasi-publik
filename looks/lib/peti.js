// Tumpukan peti kayu yang hancur ditabrak badan. Lintasan tiap papan dihitung sekali dengan langkah tetap: selalu sama di mesin mana pun.
import * as THREE from 'three';import {V,rng} from './pahat.js';import {laga,TABRAK} from './laga.js';
const U=1.55,LET=[[6.75,0,-1.30],[6.75,0,.42],[6.80,U,-.44]];// tiga peti: dua di bawah, satu di atas (ruang panggung)
export function peti(PG,mk){const G=new THREE.Group();PG.add(G);const r=rng(77),M=['#b9793f','#a5673c','#c98a4b','#8f5733'].map(c=>()=>mk({c,c2:'#4a2a22'})),bh=M.map(f=>f()),P=[];
 const papan=(k,p,s,i,serpih=0)=>{const g=new THREE.BoxGeometry(...s,1,1,1);const a=g.attributes.position;for(let q=0;q<a.count;q++){a.setXYZ(q,a.getX(q)+(r()-.5)*.02,a.getY(q)+(r()-.5)*.03,a.getZ(q)+(r()-.5)*.02)}g.computeVertexNormals();const m=new THREE.Mesh(g,bh[i%4].clone());m.material.uniforms.id.value=bh[i%4].uniforms.id.value;m.frustumCulled=false;m.position.set(...p);m.updateMatrix();g.setAttribute('p0',new THREE.BufferAttribute(a.array.slice(),3));g.setAttribute('n0',new THREE.BufferAttribute(g.attributes.normal.array.slice(),3));m.material.uniforms.diam.value=1;m.material.uniforms.MR.value.copy(m.matrix);G.add(m);P.push({m,k,s,p0:V(...p),serpih,x:V(...p),v:V(),q:new THREE.Quaternion(),w:V()})};
 LET.forEach((c,k)=>{const h=U/2-.03,X=c[0],Y=c[1]+U/2,Z=c[2];for(let i=0;i<4;i++){const o=(i-1.5)*U*.245;for(const s of[-1,1]){papan(k,[X+s*h,Y+o,Z],[.06,U*.215,U*.98],i+k);papan(k,[X,Y+o,Z+s*h],[U*.94,U*.215,.06],i+k+1)}papan(k,[X+o,Y+h-.01,Z],[U*.215,.06,U*.92],i+k+2)}
  for(const s of[-1,1])for(const e of[-1,1])papan(k,[X+s*(h+.05),Y,Z+e*h*.88],[.07,U,.16],3)});
 const nP=P.length;for(let i=0;i<46;i++){const c=LET[i%3];papan(i%3,[c[0]-.3+(r()-.5)*1.1,c[1]+.3+r()*1,c[2]+(r()-.5)*1.3],[.03+r()*.03,.035,.16+r()*.34],i,1)}
 // simulasi: ledakan dari titik tabrak, gravitasi, pantul tanah, didorong keluar dari badan yang jatuh
 const DT=1/120,N=Math.round((11-TABRAK)/DT),RK=[],pu=V(6.0,3.0,0),t1=TABRAK;
 for(const p of P){const d=p.x.clone().sub(pu),l=d.length(),g=Math.max(.25,1.5-l*.30)*(p.serpih?1.5:1);d.normalize();p.v.set(d.x*4.2+3.0,d.y*3.0+2.6+r()*1.6,d.z*5.2).multiplyScalar(g*(.7+r()*.6));p.w.set((r()-.5)*16,(r()-.5)*10,(r()-.5)*16).multiplyScalar(g);p.r=Math.min(...p.s)*.5+.03;p.R=Math.hypot(...p.s)*.5;p.tunda=p.serpih?0:Math.max(0,(l-1.5)*.035)}
 const dq=new THREE.Quaternion(),e=V(),sb=V();let K=null;
 for(let n=0;n<=N;n++){const t=t1+n*DT;if(n%2==0&&t<9)K=laga(t).K.BIMA;for(const p of P){if(t-t1<p.tunda)continue;if(!p.diam_){p.v.y-=17*DT;p.x.addScaledVector(p.v,DT);const a=p.w.length();if(a>1e-3)p.q.premultiply(dq.setFromAxisAngle(e.copy(p.w).divideScalar(a),a*DT));
     // tinggi terendah papan yang miring
     let b=0;for(const[i,ax]of[[0,V(1,0,0)],[1,V(0,1,0)],[2,V(0,0,1)]])b+=Math.abs(ax.applyQuaternion(p.q).y)*p.s[i]*.5;
     if(p.x.y<b+.03){p.x.y=b+.03;if(p.v.y<0)p.v.y*=-.32;p.v.x*=.82;p.v.z*=.82;p.w.multiplyScalar(.80);// rebah: sumbu tertipis pelan-pelan tegak
       const mi=p.s.indexOf(Math.min(...p.s)),ax=[V(1,0,0),V(0,1,0),V(0,0,1)][mi].applyQuaternion(p.q),up=V(0,ax.y<0?-1:1,0);dq.setFromUnitVectors(ax,up);p.q.premultiply(new THREE.Quaternion().slerp(dq,.10))}}
    for(const k of K){sb.copy(k.b).sub(k.a);const u=Math.min(1,Math.max(0,e.copy(p.x).sub(k.a).dot(sb)/sb.lengthSq()));e.copy(p.x).sub(k.a).addScaledVector(sb,-u);const l=e.length(),mn=k.r*1.18+Math.min(.55,p.R*.62);if(l<mn&&l>1e-4){e.divideScalar(l);if(p.x.y<1.1){e.y=Math.max(0,e.y*.2);e.z=e.z||.01;e.normalize()}p.x.addScaledVector(e,(mn-l)*.5);const vn=p.v.dot(e);if(vn<0)p.v.addScaledVector(e,-vn)}}}
  if(n%5==0)RK.push(P.map(p=>[p.x.clone(),p.q.clone()]))}
 return t=>{const u=Math.max(0,(t-t1)/(DT*5)),i=Math.min(RK.length-1,Math.floor(u)),j=Math.min(RK.length-1,i+1),f=Math.min(1,u-i);G.visible=t>4.19;P.forEach((p,k)=>{p.m.visible=!p.serpih||t>t1;p.m.position.lerpVectors(RK[i][k][0],RK[j][k][0],f);p.m.quaternion.slerpQuaternions(RK[i][k][1],RK[j][k][1],f)})}}
