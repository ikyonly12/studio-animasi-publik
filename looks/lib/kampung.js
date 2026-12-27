// Gang kampung malam: semua digoyang sedikit supaya terasa buatan tangan.
import * as THREE from 'three';
import {rng,jala,elip,kap,ns,V} from './pahat.js';import {dunia} from './latar.js';
export function kampung(M){const D=dunia(M),{G,kt,tb,papan,motor}=D,r=rng(23);
 const add=(g,m,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{const e=new THREE.Mesh(g,typeof m=='string'?M({c:m}):m);e.position.set(x,y,z);e.rotation.set(rx,ry,rz);G.add(e);return e};
 const bola=(R,c,x,y,z,s=[1,1,1],em=0)=>{const e=add(new THREE.SphereGeometry(R,20,14),M({c,em}),x,y,z);e.scale.set(...s);return e};
 const kabel=(a,b,s=1.5,w=.05)=>{const A=V(...a),B=V(...b),m=A.clone().lerp(B,.5);m.y-=s;const c=new THREE.QuadraticBezierCurve3(A,m,B);add(new THREE.TubeGeometry(c,30,w,5),'#1a1426');return c};
 const daun=(x,y,z,a,l,w,c)=>{const g=new THREE.PlaneGeometry(1,1,6,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getY(i)+.5,s=p.getX(i)*2,W=w*Math.pow(Math.sin(Math.PI*Math.min(1,.06+u*.94)),.7);p.setXYZ(i,s*W,u*l*1.0-u*u*l*.42,u*l*.75+0*s);p.setY(i,p.getY(i)-Math.abs(s)*-.12*w)}g.computeVertexNormals();return add(g,M({c,c2:'#17402f',tp:17}),x,y,z,a)};
 const pot=(x,z,c,s=1,n=7)=>{tb(.62*s,.44*s,.95*s,c,x,.48*s,z);tb(.7*s,.7*s,.2*s,c,x,.98*s,z);for(let i=0;i<n;i++)daun(x,1*s,z,i/n*6.28+r()*.6,(1.9+r()*1.3)*s,(.34+r()*.14)*s,['#3f8f4a','#57a552','#2f7a4b'][i%3])};
 const rumah=(x,y,z,w,h,c,a,nyala=1)=>{kt(w,h,5,M({c,c2:'#a8553f',tp:12,sk:.6}),x,y,z);const g=new THREE.ConeGeometry(w*.82,w*.42,4,1);g.rotateY(Math.PI/4);const e=add(g,M({c:a,c2:'#3b1426',tp:18,sk:1.6}),x,y+h+w*.2,z);e.scale.z=5.6/w*1.05;for(let i=0;i<2;i++)if(r()<.85){const X=x+(i-.5)*w*.46;kt(w*.2,h*.26,.2,M({c:nyala&&r()>.25?'#ffcf63':'#2c3560',em:nyala&&r()>.2?1.1:0}),X,y+h*.5,z+2.5);kt(w*.02,h*.26,.3,'#2a1730',X,y+h*.5,z+2.55);kt(w*.26,.16,.5,'#5a3040',X,y+h*.48,z+2.6)}};
 const S={...D.S,
 kampung(o={}){const e=o.lampu??1.6;
  add(new THREE.PlaneGeometry(60,80,60,80).rotateX(-Math.PI/2),M({c:o.lantai||'#7b7896',c2:'#33284a',tp:11,sk:.42,gl:o.basah?.85:0}),0,0,-14);
  // tangga di ujung gang
  for(let i=0;i<12;i++)kt(8.4,.72,1.35,M({c:i%2?'#8d86a6':'#99909f',c2:'#3a2c4c',tp:19,sk:.5}),.2,i*.72,-13-i*1.3);for(const s of[-1,1])kt(1,10.6,16,M({c:'#8a7f9e',c2:'#a8553f',tp:12,sk:.5}),.2+s*4.8,-.6,-21,0,.5*0);
  // rumah kanan
  kt(6,14,30,M({c:o.dinding||'#d8a184',c2:'#b5513b',tp:12,sk:.55}),9.6,0,-5);kt(.35,2.6,30,M({c:'#2f7d78',c2:'#143c46',tp:3,sk:1.1}),6.5,0,-5);kt(.6,.3,30,'#3c958c',6.4,2.6,-5);
  for(const[z,b]of[[1.4,1],[-7,.55]]){kt(.2,4.1,3.2,M({c:'#ffc565',em:e*.75}),6.55,5,z);for(let i=0;i<3;i++)kt(.25,4.1,.12,'#40202e',6.42,5,z-1+i);kt(.5,.3,3.9,'#3c958c',6.35,9.1,z);kt(.6,.3,3.9,'#3c958c',6.3,4.7,z);for(const s of[-1,1]){const g=new THREE.Group();const m=add(new THREE.BoxGeometry(.16,4.3,1.65,1,8,4),M({c:'#2fa092',c2:'#12414a',tp:20,sk:2.2}),6.1-b*.55,7.05,z+s*2.2,s*b*1.0)}}
  kt(.2,6.6,3,M({c:'#8a4a34',c2:'#3a1a26',tp:3,sk:1.2}),6.5,0,-12.4);
  const at=add(new THREE.BoxGeometry(5.4,.35,31,8,1,40),M({c:'#d2553a',c2:'#4a1628',tp:18,sk:1.35}),6.0,13.5,-5,0,0,-.42);for(let i=0;i<17;i++)kt(4.8,.32,.3,'#8a5238',5.7,12.65,9-i*1.8,0,0,-.42);for(let i=0;i<34;i++){const g=new THREE.CylinderGeometry(.44,.44,.7,14,1,false,0,Math.PI);g.rotateZ(Math.PI/2);g.rotateY(0);const m=add(g,M({c:i%3?'#d2553a':'#b8432f'}),3.55,14.55,9.6-i*.9,0,0,-.42);m.rotation.set(-Math.PI/2*0,0,-.42)}kt(.3,.7,31,'#2f7d78',3.4,14.0,-5);
  // meteran, pipa, poster, ban, galon
  tb(.13,.13,12,'#6b6f86',6.35,6,-3.4);kt(.4,1.5,1.1,'#d9d2bd',6.3,6.6,-4.4);papan('AWAS|ANJING','#f0dfb2','#b0202e',1.9,1.4,6.38,8.6,-3.2-.9,-Math.PI/2,0);papan('KOST|PUTRA','#255f9e','#fff1cf',1.6,2.0,5.75,10.4,-10,-.35,e*.35);
  for(let i=0;i<3;i++){const g=new THREE.TorusGeometry(.72,.3,12,26);g.rotateX(Math.PI/2);add(g,'#2a2436',5.1+.1*i,.32+i*.56,-8.4)}
  if(o.pot!==0){pot(5.3,3.4,'#c2492f',1.15,8);pot(5.2,-.4,'#e0a83a',.9,7);}pot(5.5,-4.4,'#3a7fa0',1.0,8);pot(-4.9,-7.4,'#c2492f',1.2,9);
  // warung kiri
  kt(7,13,8,M({c:'#5e6a9c',c2:'#b5513b',tp:12,sk:.6}),-11.4,0,-3);kt(3,3.1,7.4,M({c:'#c4572f',c2:'#4a1628',tp:3,sk:1.1}),-6.9,0,-2.6);kt(3.4,.3,7.8,'#e6b05c',-6.8,3.1,-2.6);kt(.3,5.4,7.2,M({c:'#f0b45a',em:e*.35}),-8.1,3.4,-2.6);
  for(let k=0;k<3;k++){kt(1.1,.16,7,'#7a3f2a',-7.6,4.7+k*1.35,-2.6);for(let i=0;i<9;i++){const c=['#e2483d','#f1b52d','#2fa7a0','#f3e6c8','#3b6fc0','#7ac05a'][Math.floor(r()*6)];r()>.4?tb(.24,.24,.75,c,-7.3,5.2+k*1.35,.4-i*.76):kt(.5,.7,.5,c,-7.4,4.86+k*1.35,.4-i*.76)}}
  for(let i=0;i<4;i++){tb(.42,.42,.85,M({c:['#f0d9a0','#e88a4a','#d8e6d0','#c8503c'][i]}),-6.3,3.85,.6-i*1.5);tb(.45,.45,.16,'#c23a2e',-6.3,4.35,.6-i*1.5)}
  for(let i=0;i<9;i++)for(let k=0;k<4;k++)kt(.05,.5,.52,['#e2483d','#2fa7a0','#f1b52d','#7a4fb0','#e87aa0'][(i+k*(i%2))%5],-5.35,7.4-k*.55,.7-i*.75);
  {const g=new THREE.PlaneGeometry(9,4.4,28,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin(x*2.6)*.12*(1-y/4)+.25*Math.cos(x*.7))}g.computeVertexNormals();g.rotateX(-Math.PI/2);g.rotateY(Math.PI/2);add(g,M({c:'#2f62b8',c2:'#f3e2bd',tp:21,sk:1.0}),-6.2,8.9,-2.6,0,0,-.32)}tb(.12,.12,8.4,'#8a5238',-4.4,4.2,1.4);tb(.12,.12,8.4,'#8a5238',-4.4,4.2,-6.6);
  kabel([-6.4,9.2,-1],[-5.9,7.6,-1.02],0,.04);bola(.34,'#fff0b8',-5.8,7.25,-1,[1,1.2,1],3.2);tb(.5,.16,.35,'#2f7d78',-5.8,7.65,-1);papan('WARUNG|BU TUTI','#f4e3b6','#b8302c',4.6,2,-6.6,10.7,-1.6,.62,e*.35);
  kt(1.5,.25,5.2,'#a5673c',-4.7,1.75,-2.4);for(const z of[-4.4,-.4])kt(1.2,1.75,.3,'#7a4530',-4.7,0,z);for(let i=0;i<3;i++){kt(1.9,1.25,1.6,['#c8302c','#2b62ad','#c8302c'][i],-5.4,i*1.25*(i<2?1:0),i<2?3.6:5.3);for(let k=0;k<6;k++)tb(.15,.2,.7,i%2?'#4f8a58':'#7a3a2a',-5.95+(k%3)*.5,(i==1?2.75:1.4),(i<2?3.3:5)+Math.floor(k/3)*.6)}
  tb(.62,.62,1.7,'#57a552',-3.9,.9,-6.3);tb(.3,.4,.4,'#3f8f4a',-3.9,1.95,-6.3);
  // tembok coretan
  kt(1.2,6.4,9,M({c:'#7b77a6',c2:'#b5513b',tp:12,sk:.5}),-6.6,0,-12);papan('UTARA|9','#7b77a6','#e2483d',5.4,3.6,-5.9,3.6,-11.5,Math.PI/2,0);
  // rumah berlapis, menara air
  const W=['#6d78ad','#8a7fb0','#5f86a8','#a07a96','#c08a7a','#7a88b8'],A=['#c4502f','#a83e36','#d06a3a','#8f3448'];for(const[x,y,z,w,h]of[[-8.6,1.2,-23,6,5.4],[9.4,3.4,-25,7,8],[-3.4,5.2,-34,7,4.6],[6.4,6.2,-37,8,7],[-11.4,4.4,-36,8,5.4],[14,7,-39,9,9],[-17,5,-33,9,7],[1.4,8.2,-46,8,5],[-7.6,7.6,-48,9,5],[11,10,-49,9,7.4],[-17,7,-46,10,7],[20,9,-47,10,9]])rumah(x,y,z,w,h,W[Math.floor(r()*6)],A[Math.floor(r()*4)]);
  for(const[x,y,z]of[[-11.6,14.6,-36],[8.6,17,-25.5]]){tb(1.35,1.35,2.7,'#e88a2e',x,y,z);tb(.5,1.4,.6,'#c86f22',x,y+1.6,z);for(const s of[-1,1])kt(.2,3,.2,'#4a3a52',x+s*.9,y-4,z)}
  // tiang, kabel, jemuran, lampu
  for(const[x,z,h]of[[4.7,-10.4,21],[-6.6,-15,23]]){tb(.24,.34,h,M({c:'#5a4660',c2:'#2a1a34',tp:3,sk:2}),x,h/2,z,0,0,.03*(x>0?1:-1));for(const k of[1.4,3])kt(3.8,.24,.24,'#43324e',x,h-k,z,.2);tb(.55,.55,1.5,'#7a7f98',x+.8,h-4.6,z)}
  for(let i=0;i<5;i++)kabel([4.7+(i-2)*.7,19.6-(i%2)*1.6,-10.4],[-6.6+(i-2)*.7,21.6-(i%2)*1.6,-15],1.4+i*.35);kabel([4.7,19.6,-10.4],[10,22,14],3);kabel([4.2,18,-10.4],[-9,14,10],3.4);
  const jm=kabel([3.6,14.6,-9.4],[-9,14.2,-9],1.5,.045);const wj=['#e2483d','#f3e6c8','#2fa7a0','#f1b52d','#6f86d6'];for(let i=0;i<5;i++){const p=jm.getPoint(.16+i*.155);const g=new THREE.Shape();const w=.72;g.moveTo(-w*.55,0);g.lineTo(-w*1.25,-.55);g.lineTo(-w*.95,-1.0);g.lineTo(-w*.6,-.75);g.lineTo(-w*.62,-2.1);g.lineTo(w*.62,-2.05);g.lineTo(w*.6,-.75);g.lineTo(w*.95,-1.0);g.lineTo(w*1.25,-.55);g.lineTo(w*.55,0);g.lineTo(.2,-.18);g.lineTo(-.2,-.18);add(new THREE.ExtrudeGeometry(g,{depth:.08,bevelEnabled:false}),wj[i],p.x,p.y+.05,p.z,.1,0,(r()-.5)*.2).userData.jemur=1}
  const lk=kabel([3.4,13.2,2],[-8,11.6,3.4],2.4,.04);for(let i=1;i<9;i++){const p=lk.getPoint(i/9);bola(.17,['#ffd777','#ff8a6a','#8fe6d8'][i%3],p.x,p.y-.26,p.z,[1,1.25,1],2.6)}
  // kucing penonton
  {const x=-6.6,y=6.45,z=-8.4;add(jala([elip([0,.55,0],[.38,.55,.42],{}),elip([.28,1.2,.12],[.34,.3,.32],{k:.1}),kap([.22,1.42,-.06],[.2,1.72,-.1],.12,.02,{k:.03}),kap([.4,1.42,.24],[.46,1.7,.3],.12,.02,{k:.03}),kap([-.2,.2,-.3],[-.1,-.7,-.55],.1,.08,{k:.06}),kap([-.1,-.7,-.55],[.2,-1.1,-.4],.08,.05,{k:.06})],.045),'#e09438',x,y,z,.5);for(const s of[-1,1])bola(.055,'#e8ff8a',x+.42+s*.06,y+1.24,z+.32-s*.13,[1,1,1],2)}
  if(o.motor!==0)motor(4.9,-6.6,.95,'#d0342c')}};
 // goyang seluruh dunia: titik dipanggang ke ruang dunia lalu digeser derau lembut
 const goyang=(kuat=1)=>{G.updateMatrixWorld(true);G.traverse(m=>{if(!m.isMesh)return;let g=m.geometry;if(g.type=='BoxGeometry'){const p=g.parameters,n=x=>Math.max(1,Math.min(30,Math.ceil(x/1.1)));if(p.widthSegments==1||p.widthSegments==null)g=new THREE.BoxGeometry(p.width,p.height,p.depth,n(p.width),n(p.height),n(p.depth))}else g=g.clone();g.applyMatrix4(m.matrixWorld);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=Math.min(1,Math.max(0,y)/2.5);p.setXYZ(i,x*.8+(ns(x*.13+3,y*.17,z*.13)*.62+ns(x*.5,y*.45,z*.5+9)*.12)*kuat*(.25+.75*t),y+(ns(x*.15,y*.12+5,z*.15)*.5+ns(x*.5+4,y*.4,z*.5)*.1)*kuat*t,z+ns(x*.14,y*.15,z*.14+7)*.4*kuat*t)}g.computeVertexNormals();m.geometry=g;m.userData.baked=1});G.traverse(m=>{if(m.isMesh||m.isGroup){m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1)}});G.updateMatrixWorld(true)};
 return{...D,S,goyang,bola,add}}
