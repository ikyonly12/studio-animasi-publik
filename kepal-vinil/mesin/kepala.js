// Kepala, rambut, dan pelukis muka Vinil
import * as THREE from './three/three.module.js';import {elip,kap,kotak,fungsi} from './pahat.js';
export function mukaTegas(o={}){const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.setTransform(S,0,0,-S,S/2,S);g.lineCap=g.lineJoin='round';
 const p={jx:.23,ey:.47,w:.105,h:.15,siku:0,iris:'#7a3a18',garis:'#1c1020',putih:'#fffaf0',alis:'#1c1020',mir:.10,at:.055,mulut:'geram',my:.17,ms:1,lirik:0,merem:0,...o},G=p.garis;
 const presets={
  marah:{mulut:'teriak',mir:.13,at:.072},
  takut:{mulut:'o',mir:-.08,h:.16,wide:true,lirik:.033},
  sakit:{mulut:'geram',wink:1,ms:.74,mir:.04},
  nangis:{mulut:'sedih',mir:-.085,merem:1,tears:true},
  nyengir:{mulut:'seringai',mir:.025,wink:-1},
  babak:{mulut:'datar',wink:1,mir:-.04,bruise:true,h:.105},
  tenang:{mulut:'datar',mir:.01,wide:true}
 };
 if(o.emosi&&!presets[o.emosi])throw Error('Emosi tidak dikenal '+o.emosi);
 Object.assign(p,presets[o.emosi]); if(o.lirik!=null)p.lirik=o.lirik;
 if(p.bruise){g.fillStyle='#9c536476';g.beginPath();g.ellipse(.23,.4,.135,.108,.1,0,7);g.fill();
 for(let i=0;i<3;i++){g.strokeStyle='#872c46';g.lineWidth=.009;g.beginPath();g.moveTo(.22+i*.03,.20);g.lineTo(.26+i*.03,.26);g.stroke()}}
 for(const s of[-1,1]){g.save();g.translate(s*p.jx,p.ey);g.scale(s,1);const L=()=>{g.beginPath();if(p.siku)g.roundRect(-p.w,-p.h,2*p.w,2*p.h,p.siku);else g.ellipse(0,0,p.w,p.h,0,0,7)};
  if(p.merem||p.wink===s){g.strokeStyle=G;g.lineWidth=.035;g.beginPath();g.moveTo(-p.w,p.h*.5);g.lineTo(p.w*.75,0);g.lineTo(-p.w,-p.h*.5);g.stroke()}else{
  L();g.fillStyle=p.putih;g.fill();g.save();L();g.clip();const ix=s*p.lirik-p.w*.18;g.fillStyle=G;const E=(x,y,a,b)=>{g.beginPath();if(p.siku)g.roundRect(x-a,y-b,2*a,2*b,p.siku*.7);else g.ellipse(x,y,a,b,0,0,7);g.fill()};E(ix,-p.h*.12,p.w*.66*(p.pupil??1),p.h*.74*(p.pupil??1));g.fillStyle=p.iris;E(ix,-p.h*.42,p.w*.46,p.h*.36);g.fillStyle='#fff';E(ix-s*p.w*.22,p.h*.18,p.w*.21,p.h*.18);
   if(!p.wide){g.fillStyle=p.kulit;g.beginPath();g.moveTo(-.3,p.h*(.28));g.lineTo(.3,p.h*.92);g.lineTo(.3,.4);g.lineTo(-.3,.4);g.fill();g.strokeStyle=G;g.lineWidth=.03;g.beginPath();g.moveTo(-.3,p.h*.28);g.lineTo(.3,p.h*.92);g.stroke()}g.restore();if(!p.siku){g.strokeStyle=G;g.lineWidth=.012;L();g.stroke()}}
  g.fillStyle=p.alis;g.beginPath();const y=p.h*(p.wide?1.18:.62);g.moveTo(-p.w*1.25,y-.02);g.lineTo(p.w*1.3,y+p.mir);g.lineTo(p.w*1.15,y+p.mir+p.at);g.lineTo(-p.w*1.2,y+p.at*1.35);g.closePath();g.fill();g.restore()}
 g.save();g.translate(0,p.my);g.scale(p.ms,p.ms);g.strokeStyle=G;g.lineWidth=.02;const kot=(w,h,r)=>{g.beginPath();g.roundRect(-w,-h,2*w,2*h,r)};
 if(p.mulut=='o'){g.fillStyle='#542039';g.beginPath();g.ellipse(0,0,.064,.088,0,0,7);g.fill();g.stroke()}
 if(p.mulut=='sedih'){g.beginPath();g.moveTo(-.115,-.035);g.quadraticCurveTo(0,.076,.115,-.035);g.stroke()}
 if(p.mulut=='geram'){kot(.15,.052,.03);g.fillStyle='#fffaf0';g.fill();g.stroke();g.lineWidth=.009;for(const x of[-.09,-.03,.03,.09]){g.beginPath();g.moveTo(x,.05);g.lineTo(x,-.05);g.stroke()}g.beginPath();g.moveTo(-.15,0);g.lineTo(.15,0);g.stroke()}
 if(p.mulut=='teriak'){kot(.13,.095,.045);g.fillStyle='#5a1026';g.fill();g.save();kot(.13,.095,.045);g.clip();g.fillStyle='#fffaf0';g.fillRect(-.2,.045,.4,.1);g.fillStyle='#e8606a';g.beginPath();g.ellipse(0,-.10,.09,.055,0,0,7);g.fill();g.restore();kot(.13,.095,.045);g.stroke()}
 if(p.mulut=='seringai'){g.beginPath();g.moveTo(-.12,-.005);g.quadraticCurveTo(.03,-.02,.16,.06);g.quadraticCurveTo(.13,-.075,0,-.07);g.quadraticCurveTo(-.09,-.06,-.12,-.005);g.fillStyle='#fffaf0';g.fill();g.stroke()}
 if(p.mulut=='datar'){g.lineWidth=.026;g.beginPath();g.moveTo(-.10,-.01);g.quadraticCurveTo(0,.022,.10,-.015);g.stroke()}g.restore();
 if(p.tears)for(const s of[-1,1]){
   g.beginPath();g.moveTo(.25*s,.398);g.quadraticCurveTo(.238*s,.30,.245*s,.153);
   g.strokeStyle='#5bcfff';g.lineWidth=.047;g.stroke();g.strokeStyle='#f4ffff';g.lineWidth=.012;g.stroke()
 }
 if(p.scar){g.strokeStyle="#9d4a44";g.lineWidth=.012;for(let i=0;i<3;i++){g.beginPath();g.moveTo(.245+i*.034,.18);g.lineTo(.287+i*.034,.25);g.stroke()}}
 if(p.plester){g.save();g.translate(p.plester[0],p.plester[1]);g.rotate(.35);g.fillStyle='#f7dfb8';g.strokeStyle=G;g.lineWidth=.010;g.beginPath();g.roundRect(-.085,-.03,.17,.06,.02);g.fill();g.stroke();g.fillStyle='#dcae7e';g.fillRect(-.03,-.027,.06,.054);g.restore()}
 g.setTransform(1,0,0,1,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// ---- mainan
export const kepalaVinil=()=>[fungsi((x,y,z)=>{const a=Math.abs(x)/.50,b=Math.abs(y-.50)/.46,c=Math.abs(z)/.45;const r=Math.pow(a**2.8+b**2.8+c**2.8,1/2.8);return(r-1)*.42},[-.5,.03,-.46],[.5,.97,.46]),elip([.50,.42,-.02],[.055,.10,.08],{k:.03}),elip([-.50,.42,-.02],[.055,.10,.08],{k:.03})];
const kulitVinil=(r,y0)=>fungsi((x,y,z)=>{const a=Math.abs(x)/(.50+r),b=Math.abs(y-.52)/(.46+r),c=Math.abs(z+.02)/(.45+r);return(Math.pow(a**2.8+b**2.8+c**2.8,1/2.8)-1)*.42},[-.6,0,-.6],[.6,1.12,.6]);
export const rambutVinilHero=()=>{const o=[kulitVinil(.055),kotak([0,.12,.30],[.7,.55,.42],.12,{op:'-',k:.03}),kotak([0,-.10,.0],[.8,.30,.8],.05,{op:'-',k:.03})];
 // Staggered back locks below the crop line.
 for(const i of [-2,-1,0,1,2]){
  const x=i*.157, depth=-.435+.034*Math.abs(i)
  o.push(kap([x,.51,depth],[x*1.15,.14+.036*Math.abs(i),depth+.067],.132,.033,{k:.052}))
 }
 for(const[x,y,z,dx,dy,dz,r]of[[-.34,.76,.38,-.10,-.24,.12,.13],[-.10,.80,.44,-.04,-.27,.13,.145],[.17,.80,.43,.09,-.25,.13,.14],[.39,.76,.34,.15,-.22,.08,.12],[0,.98,.0,-.10,.32,.10,.17],[.26,.95,-.02,.26,.24,.02,.16],[-.28,.94,-.03,-.27,.23,.02,.16],[.12,.92,-.28,.12,.24,-.24,.17],[-.18,.90,-.30,-.16,.20,-.26,.17],[.42,.70,-.22,.24,.02,-.16,.15],[-.42,.70,-.22,-.24,.02,-.16,.15],[0,.60,-.42,0,-.05,-.24,.17],[.3,.38,-.36,.16,-.14,-.14,.14],[-.3,.38,-.36,-.16,-.14,-.14,.14]])o.push(kap([x,y,z],[x+dx,y+dy,z+dz],r,.022,{k:.04}));return o};
export const rambutVinilRival=()=>{const o=[kulitVinil(.045),kotak([0,.12,.30],[.7,.60,.46],.12,{op:'-',k:.03}),kotak([0,-.10,.0],[.8,.36,.8],.05,{op:'-',k:.03})];for(const x of[-.27,0,.27])o.push(kap([x,.98,.34],[x*.9,1.12,-.05],.155,.15,{k:.03}),kap([x*.9,1.12,-.05],[x*.7,.92,-.44],.15,.10,{k:.03}));return o};

// Silhouettes built in head-local space. Keep the original fringe on the hero.
export function potongan(model){
 const crown=[kulitVinil(.045),kotak([0,.12,.30],[.7,.61,.46],.1,{op:'-',k:.03}),kotak([0,-.10,0],[.8,.35,.8],.05,{op:'-',k:.03})]
 if(model==='jarum'){
  for(let i=-2;i<=2;i++)crown.push(kap([i*.15,.91,.13],[i*.17+.21,1.52-.15*Math.abs(i),-.17],.15,.014,{k:.04}))
 }else if(model==='titan'){
  crown.push(kotak([0,.94,-.04],[.48,.16,.41],.138,{k:.085}))
 }else if(model==='bos'){
  for(let i=-2;i<=2;i++)crown.push(kap([i*.16,.86,.32],[i*.15-.25,1.12-.06*i,.19],.16,.123,{k:.065}))
  crown.push(kap([-.39,.92,.36],[-.41,.45,.45],.147,.028,{k:.032}))
 }else{
  for(let i=-2;i<=2;i++)crown.push(elip([i*.16,.88-.03*Math.abs(i),.15],[.205,.215,.39],{k:.068}))
 }
 return crown
}
export function fase(n){
 const o=rambutVinilHero()
 for(const [i,x] of [-.32,-.10,.13,.32].entries()){
  if(n<=1)o.push(kap([x,.82,.41],[x+.028,.56+.044*n+.04*(i%2),.52],.122,.063,{k:.035}))
 }
 if(n===4)for(const s of [-1,1])o.push(kap([s*.28,.91,.23],[s*.53,1.32,.02],.142,.012,{k:.055}))
 return o
}
