// Wajah ekspresif: mata besar berkelopak, alis tebal, mulut yang benar-benar bereaksi.
import * as THREE from './three/three.module.js';
export function raut2(o={}){const S=1536,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),k=S/.64;g.setTransform(k,0,0,-k,.32*k,S+.1*k);g.lineCap=g.lineJoin='round';
 const p={jx:.135,ey:.45,w:.072,h:.062,ir:.036,lid:[.55,.95],bawah:.9,iris:'#7a4522',iris2:'#d98f45',garis:'#24101c',kulit:'#c98560',alis:'#1b1420',ay:[.052,.092],ta:.03,al:.088,bulu:0,lalat:null,bibir:null,lirik:[0,0],mulut:'geram',my:.195,ms:1,...o},G=p.garis;
 const B=(...a)=>{g.beginPath();g.moveTo(...a[0]);for(const b of a.slice(1))b.length==4?g.quadraticCurveTo(...b):b.length==6?g.bezierCurveTo(...b):g.lineTo(...b)};
 const bercak=(x,y,r,w)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,w);q.addColorStop(1,w.replace(/[\d.]+\)$/,'0)'));g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
 for(const s of[-1,1])bercak(s*.17,.315,.09,p.pipi||'rgba(214,62,50,.42)');bercak(0,.33,.06,p.pipi||'rgba(214,62,50,.42)');
 if(p.memar)bercak(p.memar*.15,.36,.085,'rgba(86,32,96,.62)');
 for(const s of[-1,1]){g.save();g.translate(s*p.jx,p.ey);g.scale(s,1);const{w,h}=p,rb=p.sipit==s?.35:1;
  const oval=()=>{g.beginPath();g.moveTo(-w,-h*.05);g.bezierCurveTo(-w,h*1.25,w*.95,h*1.35,w*1.02,h*.05);g.bezierCurveTo(w,-h*1.1*p.bawah,-w*.9,-h*1.15*p.bawah,-w,-h*.05)};
  oval();g.fillStyle='#fbf4e6';g.fill();g.save();oval();g.clip();
  const ix=s*p.lirik[0]-.006,iy=p.lirik[1],R=p.ir;g.fillStyle=G;g.beginPath();g.ellipse(ix,iy,R*1.12,R*1.18,0,0,7);g.fill();const q=g.createLinearGradient(0,iy+R,0,iy-R);q.addColorStop(0,p.iris);q.addColorStop(.5,p.iris);q.addColorStop(1,p.iris2);g.fillStyle=q;g.beginPath();g.ellipse(ix,iy,R*.94,R,0,0,7);g.fill();g.fillStyle='#120810';g.beginPath();g.ellipse(ix,iy,R*.5,R*.55,0,0,7);g.fill();
  g.fillStyle='rgba(120,60,110,.38)';g.fillRect(-.12,h*(p.lid[0]+p.lid[1])*.5*rb-.026,.24,.1);
  g.fillStyle='#fff';g.beginPath();g.ellipse(ix-s*R*.38,iy+R*.36,R*.32,R*.36,0,0,7);g.fill();g.beginPath();g.ellipse(ix+s*R*.42,iy-R*.45,R*.15,R*.15,0,0,7);g.fill();
  const a=h*p.lid[0]*rb,b=h*p.lid[1]*rb;B([-.13,a],[0,(a+b)/2+h*.16,.13,b],[.13,.2],[-.13,.2]);g.fillStyle=p.kulit;g.fill();g.strokeStyle=G;g.lineWidth=.017+.007*p.bulu;B([-.13,a],[0,(a+b)/2+h*.16,.13,b]);g.stroke();g.restore();
  g.strokeStyle=G;g.lineWidth=.007;oval();g.stroke();g.lineWidth=.013;B([w*.9,h*.28],[w*1.14,h*.45,w*1.3,h*.5]);g.stroke();if(p.bulu){g.lineWidth=.010;for(const[u,v,x,y]of[[1.0,.62,1.42,.98],[.86,.92,1.20,1.36]]){B([w*u,h*v*.72],[w*(u+x)/2,h*(v*.72+.05),w*x,h*y*.86]);g.stroke()}}g.lineWidth=.005;B([-w*.7,-h*1.12],[0,-h*1.42,w*.75,-h*1.05]);g.stroke();
  const [u,v]=p.ay,t=p.ta,L=p.al,n=p.beda==s?.03:0;g.fillStyle=p.alis;B([-L*.92,u+n],[-L*.2,(u+v)/2+.012+n,L*1.12,v-.012+n],[L*.1,(u+v)/2+.024+t+n,-L*.96,u+t+n],[-L*1.04,u+t*.4+n,-L*.92,u+n]);g.fill();g.restore()}
 g.save();g.translate(p.mx||0,p.my+(p.mulut=='teriak'?.022:0));g.scale(p.ms*(p.mulut=='teriak'?.92:1),p.ms*(p.mulut=='teriak'?.88:1));g.strokeStyle=G;const dalam='#4b1022',gigi='#fdf6e8';
 if(p.mulut=='teriak'){const m=()=>B([-.075,.034],[0,.052,.078,.036],[.095,-.03,.04,-.088],[0,-.104,-.042,-.088],[-.096,-.03,-.075,.034]);m();g.fillStyle=dalam;g.fill();g.save();m();g.clip();g.fillStyle='#e0605c';g.beginPath();g.ellipse(0,-.092,.05,.04,0,0,7);g.fill();g.fillStyle=gigi;B([-.1,.07],[.1,.07],[.075,.012],[0,.026,-.075,.012]);g.fill();g.restore();g.lineWidth=.011;m();g.stroke();g.lineWidth=.007;B([-.03,-.118],[0,-.124,.03,-.118]);g.stroke()}
 if(p.mulut=='geram'){const m=()=>B([-.074,-.012],[-.06,.03,0,.022],[.06,.032,.08,-.004],[.066,-.046,0,-.036],[-.06,-.044,-.074,-.012]);m();g.fillStyle=gigi;g.fill();g.save();m();g.clip();g.lineWidth=.0045;g.strokeStyle='rgba(60,20,40,.75)';for(let i=-3;i<4;i++){B([i*.023,.05],[i*.022,-.06]);g.stroke()}B([-.09,-.007],[0,-.01,.09,-.004]);g.stroke();g.restore();g.strokeStyle=G;g.lineWidth=.0105;m();g.stroke()}
 if(p.mulut=='seringai'){const m=()=>B([-.06,-.004],[0,-.006,.084,.036],[.088,-.018,.03,-.036],[-.02,-.036,-.06,-.004]);m();g.fillStyle=gigi;g.fill();g.save();m();g.clip();g.lineWidth=.004;g.strokeStyle='rgba(60,20,40,.7)';for(let i=-1;i<4;i++){B([i*.025,.05],[i*.025,-.06]);g.stroke()}g.restore();g.strokeStyle=G;g.lineWidth=.0105;m();g.stroke();g.lineWidth=.008;B([.082,.054],[.104,.034,.098,.014]);g.stroke()}
 if(p.mulut=='gemetar'){g.lineWidth=.011;B([-.062,-.014],[-.045,.016,-.028,.004],[-.012,-.01,0,.006],[.014,.018,.03,.002],[.046,-.008,.062,-.016]);g.stroke()}
 if(p.mulut=='kaget'){g.fillStyle=dalam;g.beginPath();g.ellipse(0,-.018,.036,.046,0,0,7);g.fill();g.save();g.clip();g.fillStyle='#e0605c';g.beginPath();g.ellipse(0,-.056,.03,.022,0,0,7);g.fill();g.fillStyle=gigi;g.fillRect(-.05,.012,.1,.03);g.restore();g.lineWidth=.0105;g.stroke()}
 if(p.mulut=='datar'){g.lineWidth=.012;B([-.056,-.004],[0,.008,.062,-.008]);g.stroke();g.lineWidth=.006;B([-.018,-.034],[0,-.038,.018,-.034]);g.stroke()}
 // mulut bicara: a (lebar), o (bulat), u (kecil maju), i (lebar tipis), m (rapat)
 const bk={a:[.056,.058,-.020],o:[.036,.046,-.016],u:[.022,.026,-.010],i:[.066,.022,-.004]}[p.mulut];if(bk){const[rx,ry,y0]=bk,m=()=>{g.beginPath();g.ellipse(0,y0,rx,ry,0,0,7)};m();g.fillStyle=dalam;g.fill();g.save();m();g.clip();if(p.mulut!='u'){g.fillStyle=gigi;g.fillRect(-.09,y0+ry*.42,.18,.05)}if(ry>.04){g.fillStyle='#e0605c';g.beginPath();g.ellipse(0,y0-ry*.86,rx*.72,ry*.42,0,0,7);g.fill()}g.restore();g.lineWidth=.0105;m();g.stroke()}
 if(p.mulut=='m'){g.lineWidth=.012;B([-.050,-.002],[0,-.010,.050,-.002]);g.stroke()}
 if(p.mulut=='senyum'){g.lineWidth=.012;B([-.066,.012],[0,-.034,.074,.022]);g.stroke()}g.restore();
 const pls=(x,y,a,l,t)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#f5dcb4';g.strokeStyle=G;g.lineWidth=.005;g.beginPath();g.roundRect(-l,-t,l*2,t*2,t*.9);g.fill();g.stroke();g.fillStyle='#dcae7e';g.fillRect(-t*.9,-t*.82,t*1.8,t*1.64);g.restore()};
 if(p.lalat){g.fillStyle=G;g.beginPath();g.ellipse(p.lalat[0],p.lalat[1],.0085,.0085,0,0,7);g.fill()}
 if(p.bibir){g.save();g.globalAlpha=.55;g.globalCompositeOperation='multiply';g.fillStyle=p.bibir;g.beginPath();g.ellipse(0,p.my-.012,.040,.017,0,0,7);g.fill();g.restore()}
 if(p.bekas){g.strokeStyle=p.kulit;g.lineWidth=.020;B([.105,.60],[.175,.485]);g.stroke();g.strokeStyle='#f1c9a6';g.lineWidth=.009;B([.105,.60],[.175,.485]);g.stroke()}
 if(p.plester){pls(-.168,.292,.35,.048,.02);pls(0,.345,-.06,.05,.017)}
 if(p.luka){g.strokeStyle='#8c2434';g.lineWidth=.011;B([.10,.6],[.19,.33]);g.stroke();g.lineWidth=.006;for(const t of[.1,.72,.9]){const x=.1+.09*t,y=.6-.27*t;B([x-.02,y-.006],[x+.02,y+.006]);g.stroke()}}
 if(p.darah){g.strokeStyle='#b01c2c';g.lineWidth=.011;B([-.018,.29],[-.022,.262]);g.stroke();g.lineWidth=.008;B([.07,.17],[.078,.14]);g.stroke()}
 if(p.jenggot){g.fillStyle=p.alis;B([-.04,.15],[0,.162,.04,.15],[.028,.112],[0,.104],[-.028,.112]);g.fill()}
 if(p.keringat){g.fillStyle='#d9f2ff';g.strokeStyle=G;g.lineWidth=.005;B([.235,.6],[.262,.555,.24,.54],[.212,.55,.235,.6]);g.fill();g.stroke()}
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,S,5);g.clearRect(0,S-5,S,5);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
