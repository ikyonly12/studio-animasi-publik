// Badan Vinil: jaket, kaos, celana, lengan, tangan, sepatu. D = data tokoh (tokoh.js), j = rangka berpose (rangka.js)
import {elip} from './pahat.js';import {putar} from './rangka.js';import {K2,tangan,sepatu,kain} from './bagian.js';
const A=v=>[v.x,v.y,v.z];
// ---- mainan vinil: bentuk gendut licin, sambungan terlihat, tangan dan sepatu raksasa
export function vinil(j,D){const W=D.warna,K=j.K,P=[],add=(n,ops,c,vox=.016,x={})=>P.push({n,ops,b:{c,s:'#5a4a92',...x},vox}),at=(o,q,x,y,z)=>o.clone().add(putar(q,x,y,z)),Z=q=>putar(q,0,0,1),X=q=>putar(q,1,0,0),b=K.b||1;
 const bwh=at(j.pel,j.qp,0,-.05,0),ats=at(j.leh,j.qd,0,.05,0);
 add('jaket',[kain(bwh,j.pin,Z(j.qp),X(j.qp),[[0,.40,.38,.47,.47],[1,.39,.36,.45,.45]].map(t=>t.map((v,i)=>i?v*b:v)),{k:.12,tutup:.25}),kain(j.pin,ats,Z(j.qd),X(j.qd),[[0,.39,.36,.45,.45],[.6,.40,.38,.52,.52],[1,.28,.30,.36,.36]].map(t=>t.map((v,i)=>i?v*b:v)),{k:.12,tutup:.6}),...['L','R'].map(c=>elip(A(j['sh'+c]),[.25*b,.25*b,.25*b],{k:.10}))],W.jaket);
 // One closed garment. Its print uses a local spine frame rather than intersecting shells.
 const coat=P.at(-1);
 Object.assign(coat.b,{pola:5,c2:W.kaos,sk:D.cut||1});
 const inv=j.ql.clone().invert(),v=j.leh.clone();
 coat.coord=(x,y,z)=>v.set(x,y,z).sub(j.pin).applyQuaternion(inv).multiplyScalar(1/b);
 add('kerah',[elip(A(at(j.leh,j.qd,0,.05,.0)),[.34*b,.12,.32*b],{})],W.kerah);
 if([3,6,7,10].includes(D.cut)){
    const length=D.cut===6?.41:.21;
    const pos=(x,y,z)=>at(j.leh,j.qd,x*b,y,z*b)
    const tint=D.cut===10?'#ba3928':D.cut===3?'#39dfcc':W.jaket
    add('collar',[K2(pos(-.4,-.06,-.1),pos(.4,-.06,-.1),.22,.22,{k:.1}),
    ...[-1,1].map(s=>K2(pos(s*.37,-.06,-.1),pos(s*.29,-length,.3),.176,.116,{k:.1}))],tint)
  }
  if(D.cut===5||D.cut===4){
   for(const side of ['L','R'])add('pad'+side,[elip(A(j['sh'+side]),[.31*b,.31*b,.29*b])],D.cut===5?'#392960':'#e88725')
  }
 add('celana',[...['L','R'].flatMap(c=>{const h=j['hp'+c],k=j['kn'+c],a=j['an'+c];return[K2(h,k,.255*b,.238*b,{k:.10}),K2(k,a.clone().lerp(k,.10),.238*b,.245*b,{k:.105}),elip(A(k),[.24*b,.244*b,.24*b],{k:.052})]}),elip(A(at(j.pel,j.qp,0,-.06,0)),[.42*b,.24,.35*b],{k:.10})],W.celana);
 for(const c of['L','R']){const s=j['sh'+c],e=j['el'+c],w=j['wr'+c],d=w.clone().sub(e).normalize();add('lengan'+c,[K2(s,e,.215*b,.205*b,{k:.06}),K2(e,w.clone().addScaledVector(d,-.10),.205*b,.215*b,{k:.06})],D.sleeve||W.jaket);
  if([2,3,5,10].includes(D.cut)){
   const start=s.clone().lerp(e,.31),end=s.clone().lerp(e,.45);
   add('stripe'+c,[K2(start,end,.222*b,.222*b,{})],D.cut===10?'#30519b':W.kerah,.018)
  }
  add('manset'+c,[K2(w.clone().addScaledVector(d,-.19),w.clone().addScaledVector(d,-.02),.235*b,.235*b,{})],D.perban?'#fbf1dc':W.kerah);
  add('tangan'+c,tangan(j,c,K.tangan,{gemuk:1.12,jari:3}).map(o=>({...o,k:(o.k||.03)*1.6})),W.kulit,.017,{jenis:1});const S=sepatu(j,c,K.sepatu,{gemuk:K.sepatuGemuk||1.1});add('sepatu'+c,S.atas,W.sepatu,.018);add('sol'+c,S.sol,'#fdf6ea',.009);add('tali'+c,S.aksen,'#fffaf0',.013)}
 for(const h of D.kepala(D))P.push({...h,kep:1});return P}
