// Efek 2D di atas gambar jadi: kilat kena pukul, garis laju, serpihan
import {rng} from './pahat.js';
// titik = letak kena pukul di layar (piksel), arah = arah serpihan (radian)
export function efek(cv,titik,arah,W,Hh,seed=3){const x=cv.getContext('2d'),r=rng(seed),k=W/1600,wr=['#ffffff','#ffe83a','#ff4aa0'];x.save();x.translate(titik[0],titik[1]);
 const poli=(a,r0,r1,w,c,al=1)=>{x.globalAlpha=al;x.fillStyle=c;x.beginPath();x.moveTo(Math.cos(a-w)*r0,Math.sin(a-w)*r0);x.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);x.lineTo(Math.cos(a+w)*r0,Math.sin(a+w)*r0);x.fill()};
 x.globalCompositeOperation='screen';const q=x.createRadialGradient(0,0,0,0,0,240*k);q.addColorStop(0,wr[1]+'88');q.addColorStop(.35,wr[1]+'2a');q.addColorStop(1,wr[1]+'00');x.fillStyle=q;x.fillRect(-400*k,-400*k,800*k,800*k);x.globalCompositeOperation='source-over';
 for(let i=0;i<18;i++){const a=r()*6.283,s=r();poli(a,(520+300*r())*k,(1500)*k,.006+.012*r(),s>.5?wr[0]:wr[2],.16)}
 for(let i=0;i<10;i++){const a=i/10*6.283+r()*.25;const l=(i%2?210:330)*(.75+.5*r())*k;poli(a,95*k,l,.10,wr[1]);poli(a,95*k,l*.80,.062,wr[0])}
 for(let i=0;i<26;i++){const a=arah+(r()-.5)*2.6,d=(170+330*r())*k,z=(4+11*r())*k;x.save();x.globalAlpha=1;x.translate(Math.cos(a)*d,Math.sin(a)*d);x.rotate(a);x.fillStyle=wr[i%3];x.beginPath();x.ellipse(0,0,z*2.1,z*.5,0,0,7);x.fill();x.restore()}
 x.restore()}
