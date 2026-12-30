import {isiDaya} from './daya.js';
import {akting} from './akting.js';
import {ATAP,atap} from './atap.js';
// Halaman still. Alamat: ?m=still&s=<bidikan>&w=&h=&v=
//   s=diri    dua tokoh berdiri
//   s=laga    jagoan meninju lawan
//   s=dekat   jagoan kuda-kuda dari dekat (yaw=derajat)
//   s=satu    satu tokoh utuh: siapa=hero|rival, pose=nama di POSE, yaw=derajat. Dipakai buat memeriksa bentuk dari segala arah
//   v = kasar jala: 1.15 untuk hasil akhir, 2 untuk cek cepat
import * as THREE from './three/three.module.js';
import {clamp} from './pahat.js';import {rangka,POSE,putar} from './rangka.js';import {U,gambar} from './lampu.js';
import {TOKOH} from './tokoh.js';import {tokoh,cermin} from './karakter.js';import {latar,LATAR} from './latar.js';import {efek} from './efek.js';
import {kontak} from './kontak.js';
const rad=a=>a*Math.PI/180;
const tinggi=K=>K.paha+K.betis+K.mata+K.batang+K.leher+.78*K.kp;
const cahaya=(sun,rim)=>{U.sunD.value.set(...sun).normalize();U.rimD.value.set(...rim).normalize()};
const TITIK_CETAK='vec3 akhir(vec3 c,vec2 u,vec2 p){float l=dot(c,vec3(.3,.6,.1));vec2 q=mat2(.707,-.707,.707,.707)*p/11.;float d=length(fract(q)-.5);return c*(1.-.10*step(d,.42*(1.-smoothstep(.0,.35,l))));}';

function bidikDiri(S,cam,hal,t){
 const a=tokoh(TOKOH.hero,POSE.diri,hal),b=tokoh(TOKOH.rival,{...POSE.diri,put:[0,0,3],dada:[-4,0,-5],kep:[0,0,4],kL:POSE.diri.kR,kR:POSE.diri.kL,jL:'kepal',jR:'kepal'},hal);
 const dx=.155*tinggi(TOKOH.hero.K)+.70;a.position.x=-dx;a.rotation.y=rad(20);b.position.set(dx,0,-.35);b.rotation.y=rad(-22);S.add(a,b);
 cam.position.set(0,t*.40,t*3.15);cam.lookAt(0,t*.505,0)}

function bidikDekat(S,cam,hal,yaw){
 const D=TOKOH.hero,kk=D.K.kp,a=tokoh(D,akting("hero",D,"siaga",true),hal*.8);a.rotation.y=rad(yaw);S.add(a);a.updateMatrixWorld(true);
 const j=a.userData.j,c=j.O.clone().add(putar(j.qk,0,.42*kk,0)).applyMatrix4(a.matrixWorld);
 cam.position.set(c.x-.4*kk,c.y-.18*kk,c.z+(cam.aspect<.88?5.5:3.96)*kk);cam.lookAt(c.x+.02,c.y-.01*kk,c.z)}

function bidikSatu(S,cam,hal,siapa,pose,yaw){
 const D=TOKOH[siapa],P=akting(siapa,D,pose);const a=tokoh(D,P,hal),t=tinggi(D.K);a.rotation.y=rad(yaw);S.add(a);
 cam.position.set(0,t*.45,t*2.9);cam.lookAt(0,t*.52,0)}

// kembalikan letak kena pukul di layar
function bidikLaga(S,cam,hal,W,H){
 const {hero,rival}=TOKOH,P=cermin(POSE.pukul),Q=structuredClone(POSE.kena),kp=rival.K.kp;
 // 1. naik-turunkan lengan sampai kepalan setinggi pipi lawan
 const jr=rangka(rival.K,Q),pipiY=jr.O.clone().add(putar(jr.qk,0,.30*kp,.1*kp)).y;
 for(let i=0;i<14;i++){const j=rangka(hero.K,P),f=j.wrL.clone().addScaledVector(j.dfL,.50*hero.K.tangan);P.tL[1]=clamp(P.tL[1]+(pipiY-f.y)*.35,-.6,.9)}
 const a=tokoh({...hero,ekspresi:{mulut:'teriak'}},P,hal),b=tokoh({...rival,ekspresi:{mulut:'teriak',merem:1,mir:-.02}},Q,hal);
 a.rotation.y=rad(82);b.rotation.y=rad(-82);S.add(a,b);a.updateMatrixWorld(true);b.updateMatrixWorld(true);
 // 2. geser lawan sampai pipinya tepat di depan kepalan
 const j=a.userData.j,jj=b.userData.j,f=j.wrL.clone().addScaledVector(j.dfL,.50*hero.K.tangan).applyMatrix4(a.matrixWorld);
 const pusat=jj.O.clone().add(putar(jj.qk,0,.30*kp,.05)).applyMatrix4(b.matrixWorld),arah=f.clone().sub(j.shL.clone().applyMatrix4(a.matrixWorld)).normalize();
 const geser=f.clone().addScaledVector(arah,.50*kp*.86).sub(pusat);b.position.set(geser.x,0,geser.z);b.updateMatrixWorld(true);
 f.copy(kontak(a,b));
 // 3. kamera rendah dan miring
 const t=(tinggi(hero.K)+tinggi(rival.K))/2,jk=1.42,cx=f.x*.62+(a.position.x+b.position.x)*.19-.02-t*.05*jk;
 cam.fov=W/H<.88?52:34;cam.updateProjectionMatrix();cam.position.set(cx-t*.15,t*.20,f.z+t*2.34*jk);cam.lookAt(cx+.26,t*.475*(1+(jk-1)*.35),f.z*.3);cam.rotateZ(-.07);cam.updateMatrixWorld();
 U.lamp.value[0].set(f.x,f.y,f.z+.9,.44);U.lampC.value[0].set('#ffe060');
 const p=f.clone().project(cam);return[(p.x*.5+.5)*W,(-p.y*.5+.5)*H]}

export default async function(q){
 const s=q.get('s')||'diri',W=+q.get('w')||540,H=+q.get('h')||600,hal=+q.get('v')||1.4,yaw=q.has('yaw')?+q.get('yaw'):28,L=q.get('lokasi')=='gang'?LATAR:ATAP,S=new THREE.Scene();
 const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});R.setPixelRatio(1);R.outputColorSpace=THREE.LinearSRGBColorSpace;
 U.gaya.value=2;U.sun.value.set(L.sun[0]).multiplyScalar(L.sun[1]);U.amb.value.set(L.amb);U.rim.value.set(L.rim[0]).multiplyScalar(L.rim[1]);
 const kb=new THREE.Color(L.kab[0]);U.kab.value.set(kb.r,kb.g,kb.b,L.kab[1]);
 (L===ATAP?atap:latar)(S);const cam=new THREE.PerspectiveCamera(28,W/H,.1,200),h1=tinggi(TOKOH.hero.K),t=Math.max(h1,tinggi(TOKOH.rival.K));let kena=null;
 cahaya(...(s=='laga'?[[-.35,.62,.70],[.7,.35,-.55]]:[[-.55,.62,.62],[.85,.25,-.45]]));
 const mood=q.get('mood')||'senja'
 const palette={
   senja:null,sedih:['#a5cfff','#8f8ade','#b8e2ff',.97],
   tegang:['#ffca8e','#465bc5','#47edff',1.14],
   ngamuk:['#ff9963','#a176bc','#ff6340',1.44]
 }
 if(!Object.hasOwn(palette,mood))throw Error('Mood tidak dikenal')
 if(palette[mood]){
  const [key,fill,rim,k]=palette[mood]
  U.sun.value.set(key).multiplyScalar(k);U.amb.value.set(fill);U.rim.value.set(rim).multiplyScalar(1.95)
  cahaya(mood==='tegang'?[-.89,.38,.34]:[-.48,.65,.64],[.82,.1,-.57])
 }
 if(q.has('emosi'))for(const d of Object.values(TOKOH))d.ekspresi={emosi:q.get('emosi')};
 if(s=='diri')bidikDiri(S,cam,hal,t);else if(s=='laga')kena=bidikLaga(S,cam,hal,W,H);else if(s=='satu')bidikSatu(S,cam,hal,q.get('siapa')||'hero',q.get('pose')||'diri',yaw);else bidikDekat(S,cam,hal,yaw);
 if(q.has('daya')){if(s!=='satu'&&s!=='dekat')throw Error('Daya hanya untuk satu tokoh');isiDaya(S.children.find(m=>m.userData.j),'L',Number(q.get('daya')))}
 if(q.get('fx')==='0')U.lamp.value[0].w=0
 if(W/H<.88){
   if(s=='diri'||s=='laga'){cam.fov=s=='diri'?44:52;cam.updateProjectionMatrix()}
   if(s=='satu'){cam.fov=27;cam.updateProjectionMatrix()}
 }
 U.kab0.value=cam.position.length()+1.5;S.updateMatrixWorld(true);cam.updateMatrixWorld();
 const cv=gambar(R,S,cam,W,H,{langit:L.langit,ss:+q.get('ss')||2,garis:0,tinta:L.tinta,akhir:TITIK_CETAK,pusat:[0,h1*.45,0],luas:h1*1.35,mekar:.23,vinyet:.3});
 if(kena&&q.get('fx')!='0')efek(cv,kena,-.15,W,H);return cv}
