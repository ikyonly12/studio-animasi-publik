import * as THREE from './three/three.module.js';
import {kepala} from './kepala.js';import {rambut} from './rambut.js';import {badan} from './badan.js';import {badan2} from './badan2.js';
// Satu tokoh: {pose,bentuk,wajah,rambut:[nama,seed,opsi],seragam}. bahan(nama,tokoh)->material
export function orang(o,bahan){const G=new THREE.Group(),{bagian,j}=(o.ova?badan2:badan)(o.pose||{},o.bentuk||{},o.seragam||{});const add=(n,g,par=G)=>{const m=new THREE.Mesh(g,bahan(n,o));m.name=n;m.castShadow=m.receiveShadow=true;par.add(m);return m};for(const[n,g]of bagian)add(n,g);
 const K=new THREE.Group(),kp=o.bentuk?.kepala||1;K.position.copy(j.dagu);K.quaternion.copy(j.qk);K.scale.setScalar(kp);G.add(K);const kg=kepala(o.wajah||{});kg.setAttribute('rest',kg.attributes.position);add('wajah',kg,K);const r=rambut(...(o.rambut||['acak',3]));add('tudung',r.tudung,K);if(r.helai)add('rambut',r.helai,K);G.userData={j,K,o};return G}
