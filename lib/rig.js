import * as THREE from 'three';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), D=Math.PI/180;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,u)=>a+(b-a)*u, sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const noise=(x,k=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash(i+k*57),hash(i+1+k*57),u)*2-1};
const Y=V(0,1,0);
export const qe=(y,p,r)=>new THREE.Quaternion().setFromAxisAngle(Y,y*D).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-p*D)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),r*D));
// ---------- POSE. x maju, y atas, z kanan. yaw+ = putar ke kiri (bahu kanan maju)
export const GUARD={px:0,py:.9,pz:0,pyaw:-28,ppit:4,prol:0,cyaw:-10,cpit:12,crol:0,hyaw:32,hpit:-4,hrol:0,
 lhx:.36,lhy:-.03,lhz:-.02,rhx:.25,rhy:-.02,rhz:.12,le:.15,re:.15,
 lfx:.27,lfy:.09,lfz:-.14,lfp:0,lfw:-8,rfx:-.3,rfy:.12,rfz:.17,rfp:14,rfw:-45};
export const P=(o={},b=GUARD)=>({...b,...o});
const CH=Object.keys(GUARD);
const LEAD={pyaw:.035,ppit:.02,prol:.02,cyaw:.015,cpit:.01,hyaw:-.02,hpit:-.03,hrol:-.03};
// ---------- GERAKAN. [dt, maju, pose, ease]. ease: s=hantam o=lepas a=melayang
const M={
 cross:(k=1)=>[[-.34*k,-.05,P({px:-.08,py:.83,pyaw:-58,cyaw:-28,cpit:8,hyaw:62,rhx:-.02,rhy:-.04,rhz:.3,re:.5,lhx:.42,rfp:4}),0],
  [-.13,-.02,P({px:-.05,py:.8,pyaw:-60,cyaw:-34,cpit:12,hyaw:66,rhx:-.1,rhy:-.02,rhz:.33,re:.6,lhx:.44,lfx:.4,lfy:.2,lfp:-18}),0],
  [0,.25,P({px:.16,py:.8,pyaw:22,ppit:10,cyaw:26,cpit:14,hyaw:-30,rhx:.62,rhy:.0,rhz:-.02,re:.75,lhx:.16,lhy:-.03,lhz:-.16,lfx:.44,rfx:-.5,rfp:40,rfy:.2,rfw:-10}),'s'],
  [.09,.25,P({px:.28,py:.76,pyaw:38,ppit:16,cyaw:40,cpit:20,hyaw:-42,rhx:.6,rhy:-.1,rhz:-.22,re:.8,lhx:.1,lhy:-.05,lhz:-.2,lfx:.44,rfx:-.5,rfp:55,rfy:.24,rfw:0}),'o'],
  [.3,.25,P({px:.2,py:.8,pyaw:20,cyaw:18,cpit:18,hyaw:-18,rhx:.36,rhy:-.16,rhz:-.1,lfx:.44,rfx:-.45,rfp:35,rfy:.17}),0],
  [.52,.35,P(),0]],
 hook:(k=1,low=0)=>[[-.3*k,0,P({px:-.02,py:low?.72:.84,pyaw:-6,cyaw:34,crol:-14,cpit:18,hyaw:-20,lhx:.05,lhy:low?-.26:-.06,lhz:-.34,le:.7,rhx:.2,rhy:.02,rhz:.08}),0],
  [-.12,0,P({px:.02,py:low?.68:.82,pyaw:0,cyaw:44,crol:-18,cpit:20,hyaw:-26,lhx:-.02,lhy:low?-.3:-.08,lhz:-.4,le:.8,rhx:.2,rhz:.08}),0],
  [0,.12,P({px:.14,py:low?.74:.86,pyaw:-52,cyaw:-34,crol:6,cpit:12,hyaw:62,lhx:.48,lhy:low?-.26:.04,lhz:.06,le:1,rhx:.18,rhy:.02,rhz:.12,lfw:-60,lfp:25,lfy:.13}),'s'],
  [.09,.12,P({px:.16,py:low?.78:.87,pyaw:-72,cyaw:-52,crol:10,cpit:12,hyaw:80,lhx:.36,lhy:low?-.2:.06,lhz:.26,le:1,rhx:.18,rhz:.14,lfw:-70,lfp:35,lfy:.16}),'o'],
  [.42,.16,P(),0]],
 upper:(k=1)=>[[-.36*k,.02,P({px:.0,py:.66,pyaw:-52,cyaw:-26,cpit:34,crol:16,hyaw:58,hpit:-18,rhx:.06,rhy:-.42,rhz:.26,re:.1,lhx:.34,lhy:.02}),0],
  [-.13,.04,P({px:.02,py:.6,pyaw:-56,cyaw:-30,cpit:38,crol:20,hyaw:62,hpit:-22,rhx:.02,rhy:-.46,rhz:.26,re:.05,lhx:.34,lhy:.02}),0],
  [0,.2,P({px:.18,py:.92,pyaw:24,ppit:-4,cyaw:20,cpit:-4,hyaw:-24,hpit:-8,rhx:.44,rhy:.12,rhz:.0,re:0,lhx:.12,lhy:-.08,lhz:-.2,rfp:45,rfy:.2,lfx:.36}),'s'],
  [.1,.2,P({px:.2,py:1.0,pyaw:42,ppit:-10,cyaw:30,cpit:-16,hyaw:-36,hpit:-18,rhx:.26,rhy:.52,rhz:.04,re:0,lhx:.08,lhy:-.14,lhz:-.24,rfp:60,rfy:.27,lfx:.36,lfp:20,lfy:.13}),'o'],
  [.36,.2,P({px:.12,py:.93,pyaw:10,cyaw:8,cpit:0,rhx:.24,rhy:.26,rhz:.06,lfx:.34}),0],[.62,.25,P(),0]],
 front:(k=1)=>[[-.4*k,0,P({px:-.05,py:.86,pyaw:-20,cpit:14,rfx:.05,rfy:.34,rfz:.12,rfp:10}),0],
  [-.14,.02,P({px:-.02,py:.9,pyaw:6,ppit:-14,cpit:26,cyaw:-10,hyaw:6,rfx:.22,rfy:.74,rfz:.1,rfp:-35,rfw:0,lhx:.3,rhx:.22,lfw:-20,lfx:.1}),0],
  [0,.12,P({px:.14,py:.93,pyaw:24,ppit:-26,cpit:14,cyaw:-16,hyaw:-4,rfx:.98,rfy:1.04,rfz:.04,rfp:-72,rfw:0,lhx:.2,lhy:-.12,lhz:-.24,rhx:.02,rhy:-.25,rhz:.3,lfw:-30,lfx:.1}),'s'],
  [.1,.12,P({px:.22,py:.93,pyaw:30,ppit:-24,cpit:12,cyaw:-18,hyaw:-8,rfx:1.08,rfy:.98,rfz:.02,rfp:-66,rfw:0,lhx:.16,lhy:-.16,lhz:-.28,rhx:-.05,rhy:-.28,rhz:.32,lfw:-35,lfx:.1,lfp:12,lfy:.11}),'o'],
  [.32,.12,P({px:.24,py:.84,pyaw:10,ppit:6,cpit:20,rfx:.6,rfy:.3,rfz:.1,rfp:-10,rfw:0,lfx:.1}),0],
  [.44,.12,P({px:.36,py:.76,pyaw:14,ppit:10,cpit:24,cyaw:10,hyaw:-14,rfx:.66,rfy:.09,rfz:.12,rfp:0,rfw:0,lfx:.05,lfz:-.16,lfp:30,lfy:.16}),'s'],
  [.8,.45,P({px:0,py:.9,rfx:.33,rfy:.09,rfz:.12,rfw:0,rfp:0,lfx:-.28,lfy:.12,lfp:14,lfw:30,pyaw:24,cyaw:8,hyaw:-28}),0]],
 round:(k=1,h=1.5)=>[[-.42*k,-.02,P({px:.02,py:.84,pyaw:-50,cyaw:-22,cpit:14,hyaw:58,lhx:.4,lhz:.08,lfw:30}),0],
  [-.17,.02,P({px:.08,py:.88,pyaw:10,cyaw:-30,cpit:10,hyaw:20,prol:-14,rfx:-.1,rfy:.62,rfz:.42,rfp:50,rfw:10,lfx:.14,lfw:70,rhx:.1,rhz:.3}),0],
  [0,.1,P({px:.1,py:.94,pyaw:82,ppit:0,prol:-38,cyaw:-34,cpit:6,crol:8,hyaw:-42,rfx:.92,rfy:h,rfz:-.02,rfp:40,rfw:75,lfx:.08,lfw:120,lfp:16,lfy:.12,rhx:-.1,rhy:-.34,rhz:.3,lhx:.24,lhy:.03,lhz:-.04}),'s'],
  [.11,.1,P({px:.12,py:.93,pyaw:122,prol:-34,cyaw:-26,cpit:8,hyaw:-70,rfx:.72,rfy:h-.1,rfz:-.52,rfp:40,rfw:115,lfx:.08,lfw:150,lfp:14,lfy:.12,rhx:-.12,rhy:-.36,rhz:.32,lhx:.24}),'o'],
  [.36,.1,P({px:.1,py:.82,pyaw:74,prol:-4,cyaw:4,cpit:16,hyaw:-56,rfx:.5,rfy:.16,rfz:-.06,rfw:40,lfx:.02,lfw:90,rhx:.2,rhy:-.1}),0],
  [.66,.36,P({rfx:.3,rfy:.09,rfz:.12,rfw:0,rfp:0,lfx:-.28,lfy:.12,lfp:14,lfw:30,pyaw:24,cyaw:8,hyaw:-28}),0]],
 // tendangan putar: badan 360 dulu, tumit menyusul
 spin:(k=1,h=1.35)=>[[-.52*k,-.04,P({px:0,py:.8,pyaw:-62,cyaw:-30,cpit:16,hyaw:70,lhx:.3,rhx:.16}),0],
  [-.26,.02,P({px:.1,py:.8,pyaw:-150,cyaw:-26,cpit:16,hyaw:60,rfx:-.28,rfy:.3,rfz:-.2,rfw:-120,lfx:.16,lfw:-120}),0],
  [-.11,.05,P({px:.1,py:.9,pyaw:-215,ppit:10,prol:-20,cyaw:-20,cpit:16,hyaw:20,rfx:.05,rfy:.75,rfz:-.42,rfp:20,rfw:-190,lfx:.12,lfw:-190}),0],
  [0,.12,P({px:.06,py:.95,pyaw:-272,ppit:8,prol:-44,cyaw:-12,cpit:4,hyaw:-40,rfx:.96,rfy:h,rfz:0,rfp:-10,rfw:-255,lfx:.08,lfw:-230,lfp:14,lfy:.12,lhx:.1,lhy:-.1,lhz:-.34,rhx:0,rhy:-.3,rhz:.34}),'s'],
  [.12,.12,P({px:.06,py:.93,pyaw:-318,prol:-36,cyaw:-24,cpit:6,hyaw:-20,rfx:.62,rfy:h-.15,rfz:.62,rfp:0,rfw:-300,lfx:.08,lfw:-270,lfp:10,lfy:.11,lhx:.1,lhy:-.1,lhz:-.34,rhx:0,rhy:-.3,rhz:.34}),'o'],
  [.42,.12,P({px:0,py:.78,pyaw:-380,cyaw:-10,cpit:20,hyaw:28,rfx:-.32,rfy:.14,rfz:.24,rfw:-405,lfw:-340,lfx:.22}),0],
  [.8,.12,P({pyaw:-388,rfw:-405,lfw:-368,hyaw:30}),0]],
 slam:(k=1)=>[[-.6*k,0,P({px:-.02,py:.78,pyaw:-20,cpit:16,hyaw:20,lhx:.3,lhy:-.2,rhx:.28,rhy:-.2}),0],
  [-.2,.04,P({px:.0,py:1.0,pyaw:0,ppit:-12,cyaw:0,cpit:-24,hyaw:0,hpit:14,lhx:-.02,lhy:.56,lhz:-.06,rhx:-.02,rhy:.56,rhz:.06,le:.6,re:.6,lfp:25,lfy:.14,rfp:35,rfy:.17}),0],
  [0,.3,P({px:.24,py:.72,pyaw:0,ppit:26,cyaw:0,cpit:44,hyaw:0,hpit:-30,lhx:.56,lhy:-.02,lhz:-.05,rhx:.56,rhy:-.02,rhz:.05,le:.3,re:.3,lfx:.5,rfx:-.4,rfp:45,rfy:.22}),'s'],
  [.09,.3,P({px:.3,py:.6,pyaw:0,ppit:36,cyaw:0,cpit:54,hyaw:0,hpit:-40,lhx:.5,lhy:-.3,lhz:-.05,rhx:.5,rhy:-.3,rhz:.05,lfx:.5,rfx:-.4,rfp:55,rfy:.25}),'o'],
  [.8,.3,P({px:.2,py:.66,pyaw:0,ppit:22,cyaw:0,cpit:36,hyaw:0,hpit:-34,lhx:.36,lhy:-.34,rhx:.36,rhy:-.34,lfx:.5,rfx:-.4,rfp:45,rfy:.22}),0]],
 // terbang: T0 = kena, lepas landas .42 sebelum
 fly:()=>[[-.62,-1.75,P({px:.1,py:.7,ppit:16,cpit:26,hyaw:20,hpit:-20,lhx:-.1,lhy:-.35,lhz:-.2,rhx:-.15,rhy:-.35,rhz:.25,lfx:.2,rfx:-.35}),0],
  [-.46,-1.35,P({px:.2,py:.98,ppit:6,cpit:4,pyaw:0,cyaw:0,hyaw:0,lhx:.3,lhy:.2,rhx:.3,rhy:.2,lfx:-.1,lfy:.2,lfp:60,rfx:.35,rfy:.7,rfp:0,rfw:0}),'s'],
  [-.18,-.62,P({py:1.32,pyaw:30,ppit:-10,cpit:26,cyaw:-10,hyaw:-14,rfx:.3,rfy:1.02,rfp:-20,rfw:0,lfx:-.1,lfy:.92,lfp:50,lhx:.2,rhx:.1}),'a'],
  [0,-.12,P({py:1.27,pyaw:58,ppit:-30,prol:-14,cpit:20,cyaw:-20,hyaw:-34,rfx:.94,rfy:1.42,rfz:0,rfp:-50,rfw:30,lfx:-.02,lfy:.84,lfz:-.12,lfp:50,lhx:.1,lhy:-.2,lhz:-.34,rhx:-.1,rhy:-.2,rhz:.36}),'s'],
  [.12,.04,P({py:1.16,pyaw:62,ppit:-28,prol:-12,cpit:20,cyaw:-20,hyaw:-34,rfx:.94,rfy:1.26,rfz:0,rfp:-50,rfw:30,lfx:0,lfy:.7,lfz:-.12,lfp:40,lhx:.1,lhy:-.2,lhz:-.34,rhx:-.1,rhy:-.2,rhz:.36}),'o'],
  [.36,.35,P({py:.62,pyaw:30,ppit:18,cpit:30,hyaw:-20,hpit:-24,rfx:.4,rfy:.09,rfw:0,rfp:0,lfx:-.36,lfy:.2,lfp:50,lhx:.3,lhy:-.3,rhx:.0,rhy:-.2,rhz:.4}),'a'],
  [.62,.35,P({py:.56,pyaw:30,ppit:22,cpit:34,hyaw:-20,hpit:-30,rfx:.4,rfy:.09,rfw:0,rfp:0,lfx:-.36,lfy:.2,lfp:50,lhx:.3,lhy:-.4,rhx:-.1,rhy:-.2,rhz:.42}),0]],
 // ---- korban
 snap:(s=1,k=1)=>[[0,0,P({cyaw:0,hyaw:20,lhx:.3,lhy:-.12,rhx:.24,rhy:-.12}),0],
  [.07,-.06*k,P({px:-.1,py:.88,ppit:-8,cyaw:34*s,cpit:-12,crol:12*s,hyaw:62*s,hpit:-16,hrol:22*s,lhx:.3,lhy:-.24,lhz:-.24,rhx:.26,rhy:-.26,rhz:.26}),'o'],
  [.34,-.32*k,P({px:-.12,py:.8,ppit:-4,cyaw:26*s,cpit:12,crol:10*s,hyaw:30*s,hpit:14,hrol:14*s,lhx:.18,lhy:-.42,lhz:-.24,rhx:.14,rhy:-.42,rhz:.28,lfx:.34,rfx:-.46}),0],
  [.66,-.42*k,P({py:.86,cpit:18,lhy:-.12,rhy:-.12}),0]],
 fold:(k=1)=>[[0,0,P({cyaw:0,hyaw:18,lhx:.3,rhx:.26}),0],
  [.08,-.1*k,P({px:-.24,py:.84,ppit:24,cyaw:4,cpit:46,hyaw:4,hpit:20,lhx:.5,lhy:-.2,lhz:-.16,rhx:.5,rhy:-.2,rhz:.16,lfx:.2,lfp:-14,rfx:-.34}),'o'],
  [.34,-.28*k,P({px:-.14,py:.76,ppit:22,cyaw:0,cpit:44,hyaw:0,hpit:10,lhx:.26,lhy:-.42,lhz:.05,rhx:.26,rhy:-.42,rhz:-.05,lfx:.26,rfx:-.4}),0],
  [.7,-.34*k,P({py:.8,ppit:14,cpit:32,hpit:-14,lhy:-.3,rhy:-.3}),0]],
 lift:()=>[[0,0,P({cyaw:0,hyaw:18}),0],
  [.09,-.06,P({px:-.06,py:1.02,ppit:-18,cyaw:4,cpit:-24,hyaw:4,hpit:-46,lhx:.18,lhy:-.1,lhz:-.42,rhx:.14,rhy:-.1,rhz:.42,lfp:35,lfy:.2,rfp:45,rfy:.24}),'o'],
  [.36,-.34,P({px:-.16,py:.86,ppit:-14,cyaw:-6,cpit:-6,hyaw:10,hpit:-14,lhx:.2,lhy:-.32,lhz:-.34,rhx:.1,rhy:-.34,rhz:.4,lfx:.36,rfx:-.42}),0],
  [.72,-.46,P({px:-.06,py:.82,cpit:22,hpit:6,lhy:-.34,rhy:-.34}),0]],
 // terlempar ke belakang: d=jarak, T=lama melayang, lalu terseret
 blast:(d=2.4,T=.5,h=.0,skid=.7)=>[[0,0,P({cyaw:0,hyaw:14,lhx:.3,rhx:.26,lhy:-.1,rhy:-.1}),0],
  [.07,-.12,P({px:-.16,py:.98+h,ppit:6,cyaw:0,cpit:46,hyaw:0,hpit:24,lhx:.52,lhy:-.06,lhz:-.2,rhx:.52,rhy:-.06,rhz:.2,lfx:.26,lfy:.2,lfp:-20,rfx:.0,rfy:.24,rfp:-10}),'o'],
  [T*.55,-d*.55,P({py:1.02+h,ppit:-46,cyaw:-8,cpit:42,hyaw:0,hpit:22,lhx:.5,lhy:.14,lhz:-.26,rhx:.48,rhy:.1,rhz:.3,lfx:.66,lfy:1.0+h,lfp:-40,lfz:-.16,rfx:.5,rfy:.8+h,rfp:-20,rfw:0,re:.5,le:.5}),'a'],
  [T,-d,P({py:.2,ppit:-84,cyaw:-6,cpit:8,hyaw:0,hpit:-14,lhx:.1,lhy:.44,lhz:-.42,rhx:.1,rhy:.4,rhz:.44,lfx:.74,lfy:.46,lfz:-.2,lfp:-50,rfx:.62,rfy:.62,rfz:.2,rfp:-40,rfw:0,le:.8,re:.8}),'a'],
  [T+.16,-d-skid*.5,P({py:.3,ppit:-70,cyaw:-10,cpit:30,hyaw:10,hpit:20,lhx:.34,lhy:.2,lhz:-.42,rhx:.34,rhy:.16,rhz:.44,lfx:.72,lfy:.42,lfz:-.24,lfp:-50,rfx:.56,rfy:.34,rfz:.24,rfp:-30,rfw:0,le:.8,re:.8}),0],
  [T+.5,-d-skid,P({py:.15,ppit:-88,cyaw:-4,cpit:0,hyaw:24,hpit:-4,lhx:.02,lhy:.3,lhz:-.5,rhx:.02,rhy:.06,rhz:.56,lfx:.78,lfy:.12,lfz:-.26,lfp:-60,lfw:20,rfx:.44,rfy:.1,rfz:.22,rfp:-10,rfw:-20,le:1,re:1}),0]],
 // terpelintir lalu jatuh menyamping
 twist:(s=1,d=.9)=>[[0,0,P({cyaw:0,hyaw:16}),0],
  [.08,-.08,P({px:-.06,py:.94,pyaw:40*s,cyaw:50*s,crol:20*s,cpit:-6,hyaw:60*s,hrol:20*s,lhx:.3,lhy:-.1,lhz:-.4,rhx:.2,rhy:-.1,rhz:.44,rfp:40,rfy:.24}),'o'],
  [.36,-d*.6,P({py:.92,pyaw:170*s,ppit:34,cyaw:36*s,cpit:12,hyaw:20*s,lhx:.3,lhy:.1,lhz:-.42,rhx:.2,rhy:.05,rhz:.44,lfx:.3,lfy:.5,lfp:40,rfx:-.3,rfy:.36,rfp:40}),'a'],
  [.58,-d,P({py:.24,pyaw:200*s,ppit:78,cyaw:14*s,cpit:4,hyaw:0,hpit:-10,lhx:.36,lhy:.3,lhz:-.34,rhx:.4,rhy:.3,rhz:.34,lfx:.7,lfy:.3,lfp:70,rfx:.6,rfy:.4,rfp:70,le:.8,re:.8}),'a'],
  [.74,-d-.12,P({py:.3,pyaw:204*s,ppit:70,cyaw:14*s,cpit:-8,hyaw:0,hpit:10,lhx:.36,lhy:.2,lhz:-.34,rhx:.4,rhy:.2,rhz:.34,lfx:.74,lfy:.2,lfp:70,rfx:.66,rfy:.28,rfp:70,le:.8,re:.8}),0],
  [1.05,-d-.2,P({py:.15,pyaw:206*s,ppit:86,cyaw:10*s,cpit:0,hyaw:34,hpit:0,lhx:.2,lhy:.36,lhz:-.36,rhx:.2,rhy:.1,rhz:.5,lfx:.8,lfy:.12,lfp:75,rfx:.7,rfy:.12,rfp:75,le:1,re:1}),0]],
 kneel:()=>[[0,0,P({py:.5,ppit:10,cpit:30,hpit:24,cyaw:0,hyaw:0,lhx:.2,lhy:-.5,rhx:.2,rhy:-.5,lfx:.32,rfx:-.4,rfy:.12,rfp:60}),'a'],
  [.2,.04,P({py:.44,ppit:20,cpit:46,hpit:30,cyaw:0,hyaw:0,lhx:.34,lhy:-.5,rhx:.2,rhy:-.52,lfx:.34,rfx:-.44,rfy:.12,rfp:70}),'o'],
  [1.6,.04,P({py:.47,ppit:14,cpit:34,hpit:12,cyaw:0,hyaw:0,lhx:.34,lhy:-.5,rhx:.2,rhy:-.52,lfx:.34,rfx:-.44,rfy:.12,rfp:70}),0]],
 block:()=>[[-.2,.0,P({py:.8,pyaw:-20,cyaw:16,cpit:16,hyaw:4,hpit:10,lhx:.3,lhy:.16,lhz:-.16,le:.75,rhx:.24,rhy:.1,rhz:.1}),0],
  [0,.0,P({py:.76,pyaw:-20,cyaw:20,cpit:18,hyaw:0,hpit:14,lhx:.3,lhy:.18,lhz:-.18,le:.8,rhx:.26,rhy:.12,rhz:.06,rfx:-.42}),0],
  [.1,-.26,P({px:-.06,py:.68,pyaw:-10,cyaw:28,crol:12,cpit:24,hyaw:-10,hpit:14,lhx:.22,lhy:.14,lhz:-.1,le:.8,rhx:.22,rhy:.1,rhz:.06,lfx:.34,rfx:-.46}),'o'],
  [.34,-.46,P({px:-.02,py:.7,pyaw:-16,cyaw:14,cpit:24,hyaw:4,lhx:.3,lhy:.08,rhx:.24,lfx:.36,rfx:-.46}),0]],
 duck:()=>[[-.3,-.3,P({py:.7,cpit:24}),0],[-.08,-.05,P({px:.05,py:.46,ppit:30,cpit:40,crol:10,hpit:-40,lhx:.3,rhx:.24,lfx:.46,rfx:-.4,rfp:50,rfy:.22}),0],[.1,.14,P({px:.1,py:.46,ppit:30,cpit:40,crol:-14,hpit:-40,lhx:.3,rhx:.2,lfx:.5,rfx:-.42,rfp:50,rfy:.22}),0]],
};
export const mv=M;
// ---------- LARI: kaki pijak bergerak persis secepat tanah
const SW=[[-.46,.16,55],[-.62,.5,85],[-.2,.56,60],[.28,.42,10],[.52,.2,-16]];
function foot(ph,s,duty){ph=((ph%1)+1)%1;if(ph<duty){const u=ph/duty;return[lerp(s,-s,u),.09+.1*sm(.6,1,u),lerp(-12,48,sm(.45,1,u))]}
 const u=(ph-duty)/(1-duty),pts=[[-s,.19,48],...SW,[s,.09,-12]],n=pts.length-1,x=u*n,i=Math.min(n-1,Math.floor(x)),f=x-i;
 const g=k=>pts[clamp(k,0,n)],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 return[0,1,2].map(j=>cr(g(i-1)[j],g(i)[j],g(i+1)[j],g(i+2)[j],f))}
export function runPose(ph,v,h=1){const per=.6,duty=.34,s=v*per*duty/2,L=foot(ph,s,duty),R=foot(ph+.5,s,duty),c=Math.cos((ph-.1)*2*Math.PI),b=Math.cos((ph-duty/2)*4*Math.PI);
 return P({px:.06,py:.86-.055*b*h,pyaw:14*c,ppit:14,prol:4*c,cyaw:-34*c,cpit:12+3*b,crol:-3*c,hyaw:18*c,hpit:-20-2*b,
  lhx:.16-.34*c,lhy:-.2-.1*c*-1,lhz:-.12+.04*c,rhx:.16+.34*c,rhy:-.2+.1*c,rhz:.12+.04*c,le:.1,re:.1,
  lfx:L[0],lfy:L[1],lfz:-.09,lfp:L[2],lfw:0,rfx:R[0],rfy:R[1],rfz:.09,rfp:R[2],rfw:0})}
// ---------- PETARUNG
export class Fighter{
 constructor(o){Object.assign(this,{x:0,z:0,face:1,k:[],runs:[],hits:[],jolts:[],seed:1,sc:1,wide:1,legs:1},o)}
 at(t,pose,o={}){this.k.push({t,p:pose,bx:o.bx??this.x,bz:o.bz??this.z,yaw:o.yaw??(this.face>0?0:180),e:o.e||0});this.x=o.bx??this.x;this.z=o.bz??this.z;return this}
 play(T,mvk,x=this.x,from=-1e9){const z=this.z;let last=x;for(const[dt,d,p,e]of mvk){if(T+dt<from)continue;last=x+this.face*d;this.at(T+dt,p,{bx:last,bz:z,e})}this.x=last;return this}
 run(t0,t1,x0,x1){this.runs.push({t0,t1,x0,x1,v:Math.abs(x1-x0)/(t1-t0)});this.x=x1;return this}
 prep(){this.k.sort((a,b)=>a.t-b.t);for(const k of this.k){const c=Math.cos(k.yaw*D),s=Math.sin(k.yaw*D),w=(x,z)=>[k.bx+c*x+s*z,k.bz-s*x+c*z];const p={...k.p};
   [p.px,p.pz]=w(k.p.px,k.p.pz);[p.lfx,p.lfz]=w(k.p.lfx,k.p.lfz);[p.rfx,p.rfz]=w(k.p.rfx,k.p.rfz);p.pyaw+=k.yaw;p.lfw+=k.yaw;p.rfw+=k.yaw;k.w=p}
  // tangen monoton agar gerak mengalir tanpa melewati pose
  const n=this.k.length;for(let i=0;i<n;i++){const k=this.k[i];k.m={};for(const c of CH){if(i==0||i==n-1||(this.k[i+1].e=='s')||k.e=='s'||k.e=='o'){k.m[c]=0;continue}
    const a=this.k[i-1],b=this.k[i+1],d0=(k.w[c]-a.w[c])/(k.t-a.t||1e-3),d1=(b.w[c]-k.w[c])/(b.t-k.t||1e-3);k.m[c]=d0*d1<=0?0:Math.sign(d0)*Math.min(Math.abs((d0+d1)/2),3*Math.abs(d0),3*Math.abs(d1))}}return this}
 seg(t){const K=this.k;let i=0;while(i<K.length-2&&t>=K[i+1].t)i++;return i}
 ch(c,t){const K=this.k;if(K.length==1||t<=K[0].t)return K[0].w[c];const l=K[K.length-1];if(t>=l.t)return l.w[c];const i=this.seg(t),a=K[i],b=K[i+1],h=b.t-a.t,u=(t-a.t)/h,A=a.w[c],B=b.w[c];
  if(b.e=='s')return lerp(A,B,c=='pyaw'||c=='cyaw'?Math.pow(u,1.8):Math.pow(u,2.4));if(b.e=='o')return lerp(A,B,1-Math.pow(1-u,3));
  if(b.e=='a'){if(c=='py')return A+((B-A)/h+4.9*1.15*h)*(t-a.t)-4.9*1.15*(t-a.t)**2;return lerp(A,B,c=='px'||c=='pz'?u:u*u*(3-2*u)*.5+u*.5)}
  const u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*A+(u3-2*u2+u)*h*a.m[c]+(-2*u3+3*u2)*B+(u3-u2)*h*b.m[c]}
 keyed(t){const s={};for(const c of CH)s[c]=this.ch(c,t+(LEAD[c]||0));
  const i=this.seg(t),a=this.k[i],b=this.k[i+1];if(b&&t>a.t&&t<b.t){const u=(t-a.t)/(b.t-a.t);
   for(const f of['l','r']){const X=f+'fx',Zc=f+'fz',Yc=f+'fy';
    if(b.e=='a'){const du=(c,p)=>lerp(a.w[c]-a.w[p],b.w[c]-b.w[p],u*u*(3-2*u))+s[p];s[X]=du(X,'px');s[Zc]=du(Zc,'pz');s[Yc]=Math.max(.09,du(Yc,'py'));continue}
    const d=Math.hypot(b.w[X]-a.w[X],b.w[Zc]-a.w[Zc]);if(d>.07&&a.w[Yc]<.21&&b.w[Yc]<.21&&b.e!='o'){const uu=sm(.1,.9,u);s[X]=lerp(a.w[X],b.w[X],uu);s[Zc]=lerp(a.w[Zc],b.w[Zc],uu);s[Yc]=lerp(a.w[Yc],b.w[Yc],u)+Math.min(.13,d*.35)*Math.sin(Math.PI*uu)}}}
  return s}
 state(t){let s=this.k.length?this.keyed(t):null;for(const r of this.runs){const w=sm(r.t0-.12,r.t0+.04,t)*(1-sm(r.t1-.05,r.t1+.13,t));if(w<=0)continue;const f=this.face,tt=t,u=(tt-r.t0)/(r.t1-r.t0),bx=lerp(r.x0,r.x1,u),bz=this.runZ??this.k[0]?.bz??0,ph=(tt-r.t0)/.6+(this.ph||0),q=runPose(ph,r.v);
    q.px=bx+f*q.px;q.lfx=bx+f*q.lfx;q.rfx=bx+f*q.rfx;q.lfz=bz+f*q.lfz;q.rfz=bz+f*q.rfz;q.pz=bz;const y=f>0?0:180;q.pyaw+=y;q.lfw+=y;q.rfw+=y;if(!s||w>=1)s=q;else{const o={};for(const c of CH)o[c]=lerp(s[c],q[c],w);s=o}}
  const br=Math.sin(t*3.1+this.seed*2);s.cpit+=br*1.1;s.py+=br*.004;
  for(const j of this.jolts){const d=t-j.t;if(d<0||d>1.2)continue;const e=Math.exp(-6.5*d)*j.a,w=Math.sin(d*24);s.hrol+=e*w*20*j.s;s.hpit+=e*Math.cos(d*21)*w*14;s.crol+=e*w*7*j.s;s.py-=e*.03*Math.abs(w)}
  return s}
 solve(t,raw){const s=this.state(t),o={},S=this.sc,W=this.wide,LG=this.legs;const P0=V(s.px,s.py*S*LG+(1-LG)*0,s.pz);const Qp=qe(s.pyaw,s.ppit,s.prol),Qc=Qp.clone().multiply(qe(s.cyaw,s.cpit,s.crol)),Qm=Qp.clone().slerp(Qc,.5);
  const R=(q,x,y,z)=>V(x*S,y*S,z*S).applyQuaternion(q);
  o.pelvis={p:P0,q:Qp};const wa=P0.clone().add(R(Qp,0,.1,0));o.belly={p:wa,q:Qm};const ch=wa.clone().add(R(Qm,0,.2,0));o.chest={p:ch,q:Qc};
  const Qh=Qc.clone().multiply(qe(s.hyaw*.35,s.hpit*.35,s.hrol*.35)),nk=ch.clone().add(R(Qc,-.01,.26,0));o.neck={p:nk,q:Qh};const Q2=Qc.clone().multiply(qe(s.hyaw,s.hpit,s.hrol));o.head={p:nk.clone().add(R(Qh,.015,.1,0)),q:Q2};
  const ov={};if(!raw)for(const h of this.hits){const d=t-h.t;const w=d<0?sm(-.07,0,d):1-sm(0,.14,d);if(w>0){const p=h.p||(h.p=h.vic.point(h.part,h.t,h.dir));ov[h.limb]={p,w}}}
  for(const[c,sg]of[['l',-1],['r',1]]){
   const h=ch.clone().add(R(Qc,s[c+'hx'],s[c+'hy']+.17,s[c+'hz']*W));let sh=ch.clone().add(R(Qc,0,.17,.2*sg*W));if(ov[c+'h'])h.lerp(ov[c+'h'].p,ov[c+'h'].w);
   sh.add(h.clone().sub(sh).normalize().multiplyScalar(.05*S));const ew=s[c+'e'];const pole=V(lerp(-.6,-.35,ew),lerp(-1,.12,ew),lerp(.35,1,ew)*sg).applyQuaternion(Qc);
   const a=ik(sh,h,.3*S,.28*S,pole);o[c+'ua']=bone(sh,a.m,a.n);o[c+'fa']=bone(a.m,a.e,a.n);o[c+'hand']={p:a.e,q:o[c+'fa'].q};
   const hp=P0.clone().add(R(Qp,0,-.03,.1*sg*Math.min(1.25,W)));const ft=V(s[c+'fx'],s[c+'fy']*S,s[c+'fz']);if(ov[c+'f'])ft.lerp(ov[c+'f'].p,ov[c+'f'].w);
   const fy=s[c+'fw'],fd=V(Math.cos(fy*D),0,-Math.sin(fy*D)),pk=V(1,.1,.12*sg).applyQuaternion(Qp).multiplyScalar(.8).add(fd.multiplyScalar(.45));
   const b=ik(hp,ft,.44*S*LG,.43*S*LG,pk);o[c+'th']=bone(hp,b.m,b.n);o[c+'sh']=bone(b.m,b.e,b.n);
   // kaki menendang mengikuti tulang kering, kaki berpijak mengikuti lantai
   const qf=qe(fy,s[c+'fp'],0),air=sm(.35,.75,s[c+'fy']);if(air>0){const sd=b.e.clone().sub(b.m).normalize(),fw=pk.clone().addScaledVector(sd,-pk.dot(sd)).normalize().addScaledVector(sd,.35).normalize();const up=sd.clone().negate();const zz=new THREE.Vector3().crossVectors(fw,up).normalize();up.crossVectors(zz,fw);qf.slerp(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(fw,up,zz)),air)}
   o[c+'foot']={p:b.e,q:qf}}
  o.s=s;o.sc=S;return o}
 point(part,t,dir){const o=this.solve(t,true),d=V(...dir).normalize();const g=part=='head'?o.head.p.clone().add(V(0,.03,0)):part=='gut'?o.belly.p.clone().add(V(0,.08,0)):part=='chest'?o.chest.p.clone().add(V(0,.08,0)):o[part].p.clone();return g.addScaledVector(d,-(part=='head'?.13:part=='gut'||part=='chest'?.17:.09)*this.sc)}
}
function ik(a,t,l1,l2,pole){const d=t.clone().sub(a);let L=d.length();const mx=(l1+l2)*.995;const e=L>mx?a.clone().addScaledVector(d,mx/L):t.clone();L=clamp(L,Math.abs(l1-l2)+.02,mx);d.normalize();const c=(l1*l1+L*L-l2*l2)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-c*c));const p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-6)p.set(0,1,0);p.normalize();return{m:a.clone().addScaledVector(d,c).addScaledVector(p,h),e,n:new THREE.Vector3().crossVectors(p,d)}}
// tulang: +y menuju ujung, z = normal bidang tekuk (sama untuk dua ruas, jadi siku dan lutut tidak pernah terpuntir)
function bone(a,b,n){const y=b.clone().sub(a),len=y.length();y.normalize();const x=new THREE.Vector3().crossVectors(y,n).normalize(),z=new THREE.Vector3().crossVectors(x,y);return{p:a.clone(),q:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z)),len}}
export const PARTS=['pelvis','belly','chest','neck','head','lua','lfa','lhand','rua','rfa','rhand','lth','lsh','lfoot','rth','rsh','rfoot'];
// ---------- KAIN/RAMBUT: rantai verlet
export class Chain{constructor(n,seg,o={}){this.n=n;this.seg=seg;this.o=o;this.p=null}
 step(a,dt,dir,wind){if(!this.p){this.p=[];for(let i=0;i<this.n;i++){const v=a.clone().addScaledVector(dir,i*this.seg);this.p.push({c:v,o:v.clone()})}}
  const g=this.o.g??6,dr=Math.pow(this.o.drag??.12,dt);this.p.forEach((q,i)=>{if(i==0){q.c.copy(a);return}const v=q.c.clone().sub(q.o).multiplyScalar(dr);q.o.copy(q.c);q.c.add(v).add(V(wind.x,wind.y-g,wind.z).multiplyScalar(dt*dt));if(q.c.y<.03)q.c.y=.03});
  for(let k=0;k<5;k++){this.p[0].c.copy(a);for(let i=1;i<this.n;i++){const A=this.p[i-1].c,B=this.p[i].c,d=B.clone().sub(A),l=d.length()||1e-4,c=(l-this.seg)/l;if(i==1)B.addScaledVector(d,-c);else{A.addScaledVector(d,c*.5);B.addScaledVector(d,-c*.5)}}}
  if(this.p[1])this.p[1].c.lerp(a.clone().addScaledVector(dir,this.seg),.25)}}
