// Latar gang ungu: warna, langit, lampu, dan bangunan kotak
import * as THREE from './three/three.module.js';import {rng} from './pahat.js';import {bahan} from './lampu.js';
export const LATAR={langit:'vec3 langit(vec2 u){vec3 c=mix(vec3(1.,.36,.44),vec3(.30,.10,.62),smoothstep(.1,1.,u.y));vec2 q=fract((u+vec2(u.y*.5,0.))*7.)-.5;return c*(1.+.10*step(length(q),.22));}',sun:['#fff0e0',1.3],amb:'#8a6ad0',rim:['#5ae0ff',1.3],dinding:'#7a3ac0',nat:'#5a2aa0',lantai:'#ff8a5a',natL:'#ff7048',kab:['#d8408a',.35],jendela:'#ffe05a',neon:['#ffe04a','#4af0ff'],tinta:'#2a1040'};
export function latar(S){const s=LATAR,B=(x,y,z,a,b,c,o)=>{const g=new THREE.BoxGeometry(a,b,c);g.setAttribute('p0',g.attributes.position);g.setAttribute('ao',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1),1));const m=new THREE.Mesh(g,bahan({jenis:4,s:'#5a4a8c',...o}));m.position.set(x,y,z);S.add(m);return m},r=rng(124);
 B(0,-.5,-8,80,1,60,{c:s.lantai,pola:2,c2:s.natL,sk:.42});
 const Z=-9.5;
  B(0,6,Z-1,44,12,1,{c:s.dinding,pola:1,c2:s.nat,sk:.8});for(let i=0;i<7;i++)B(-15+i*5,6.2,Z-.45,2.2,2.6,.2,{c:s.jendela,em:r()>.35?.75:.02}),B(-15+i*5,6.2,Z-.33,.12,2.6,.1,{c:s.nat}),B(-15+i*5,4.8,Z-.2,2.6,.2,.6,{c:s.nat});
  B(-3.8,1.7,Z-.2,3.8,3.4,.4,{c:'#5a6478',pola:4,c2:'#48506a',sk:.0});for(let i=0;i<9;i++)B(-3.8,.3+i*.37,Z+.04,3.7,.05,.06,{c:'#343a52'});
  B(4.6,3.9,Z+.2,4.2,1.1,.5,{c:'#1e1a30'});if(s.neon){B(4.6,4.3,Z+.5,3.8,.12,.12,{c:s.neon[0],em:3});B(4.6,3.5,Z+.5,3.8,.12,.12,{c:s.neon[0],em:3});for(let i=0;i<5;i++)B(3.2+i*.7,3.9,Z+.5,.12+.25*(i%2),.42,.1,{c:s.neon[1],em:3});B(-8.6,4.2,Z+.6,.8,3.6,.5,{c:'#1e1a30'});for(let i=0;i<4;i++)B(-8.6,3+.8*i,Z+.9,.42,.42,.1,{c:s.neon[i%2],em:3})}
  for(const[x,z,h]of[[-6.4,Z+1.3,1.5],[-5.1,Z+1.0,1.1],[-6.1,Z+1.4,2.4],[6.9,Z+1.6,1.6],[8.2,Z+1.2,2.0]])B(x,h>2.2?2.0:h/2,z,1.3,h>2.2?.9:h,1.2,{c:'#b87a42',pola:4,c2:'#a06834',sk:1.4});
  B(9.4,5,Z+3,.32,10,.32,{c:'#6a5a5a'});for(let i=0;i<3;i++){const m=B(0,9.4+i*.5,Z+3,44,.05,.05,{c:'#1a1424'});m.rotation.z=.03*(i-1)}}
