import {elip,kap,kotak,jala,V,lerp,sm} from './pahat.js';
// Kepala: dagu y=0, puncak y=1, wajah ke +z. Parameter mengubah bahasa bentuk per gaya.
export const KEPALA={rahang:1,dagu:1,hidung:1,pipi:1,alis:1,mata:.455,cekung:1,bibir:1,leher:1,lebar:1,muka:1,telinga:1,vox:.0085};
export function kepala(p={}){p={...KEPALA,...p};const s=p.lebar,J=p.rahang,ey=p.mata,o=[];const dua=f=>{o.push(f(-1),f(1))};
 o.push(elip([0,.62,-.07],[.325*s,.375,.4],{k:.02}));
 o.push(elip([0,.47,.08],[.268*s,.33,.262],{k:.1}));
 o.push(elip([0,.24,.09],[.2*s*J,.17,.2],{k:.1}));
 dua(q=>kap([q*.178*s*J,.265,-.02],[q*.05*p.dagu,.065,.235],.055,.047,{k:.09}));           // garis rahang
 dua(q=>kap([q*.186*s*J,.265,-.02],[q*.235*s,.48,-.05],.052,.06,{k:.09}));
 o.push(elip([0,.058,.25],[.068*p.dagu,.05,.052],{k:.06}));                              // dagu
 dua(q=>elip([q*.178*s,.385,.185],[.075,.06,.08],{k:.09}));                              // tulang pipi
 dua(q=>elip([q*.13*s,.262,.158],[.09*(.6+.4*J),.125,.104],{k:.1}));                                 // isi pipi, supaya muda
 if(p.pipi!=1)dua(q=>elip([q*.15*s,.26,.2],[.07,.09,.06],{k:.08,op:p.pipi<1?'-':'+'}));
 o.push(kap([-.15*s,ey+.115,.262],[.15*s,ey+.115,.262],.034*p.alis,.034*p.alis,{k:.09})); // tulang alis
 dua(q=>elip([q*.128*s,ey+.005,.382],[.082,.05,.062*p.cekung],{k:.07,op:'-'}));          // cekungan mata
 const h=p.hidung;o.push(kap([0,ey+.055,.302],[0,.322,.345+.035*h],.018,.021*h,{k:.05}));
 o.push(elip([0,.312,.352+.036*h],[.023*h,.02*h,.02*h],{k:.03}));dua(q=>elip([q*.026*h,.303,.348],[.017*h,.014*h,.022*h],{k:.025}));
 const mc=p.moncong??1;o.push(elip([0,.2,.262-(1-mc)*.05],[.095,.075,.06],{k:.06}));                                       // moncong mulut
 o.push(kap([-.042,.216,.312-(1-mc)*.032],[.042,.216,.312-(1-mc)*.032],.01*p.bibir,.01*p.bibir,{k:.03}),kap([-.032,.178,.311-(1-mc)*.032],[.032,.178,.311-(1-mc)*.032],.0125*p.bibir,.0125*p.bibir,{k:.03}));
 o.push(kap([-.058,.198,.318-(1-mc)*.032],[.058,.198,.318-(1-mc)*.032],.005,.005,{k:.018,op:'-'}));
 const L=p.leher;o.push(kap([0,.24,-.13],[0,-.42,-.17],.138*L,.15*L,{k:.07}));
 dua(q=>kap([q*.17*s,.24,-.13],[q*.04,-.37,-.03],.03*L,.026*L,{k:.09}));o.push(elip([0,-.05,.0],[.022,.04,.02],{k:.07})); // otot leher, jakun
 dua(q=>kap([q*.05,.0,-.2],[q*.24,-.42,-.17],.07*L,.07*L,{k:.18}));                      // trapezius
 if(p.selangka!==0)dua(q=>kap([q*.05,-.45,.0],[q*.26,-.47,-.04],.026,.02,{k:.05}));                        // tulang selangka

 const T=p.telinga;dua(q=>elip([q*.318*s,.425,-.045],[.03,.092*T,.06*T],{k:.025,rot:[-8,q*24,q*-6]}));
 dua(q=>elip([q*.345*s,.435,-.025],[.02,.058*T,.032*T],{k:.02,op:'-',rot:[-8,q*24,q*-6]}));
 if(p.bola)dua(q=>elip([q*.128*s,ey,.252],[.074*p.bola,.066*p.bola,.07],{k:.03}));
 if(p.bola)dua(q=>({lo:[q*.128*s-.07,ey-.05,.24],hi:[q*.128*s+.07,ey+.05,.42],k:.006,op:'-',d(x,y,z){x=(x-q*.128*s)*q;y-=ey+x*(p.miring??.1);const w=.054*p.bola,h=(y>0?.03:.02)*p.bola*(p.buka??1),t=x/w;return Math.max(Math.abs(y)-h*(1-t*t)*(1+(y>0?-.25:.2)*t),Math.abs(x)-w,.22-z)*.8}}));
 return jala(o,p.vox)}
