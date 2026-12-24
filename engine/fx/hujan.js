import * as THREE from 'three';
import { rng } from '../core/util.js';
import { ATAP, DERAU, MAKS_LAMPU } from './atmosfer.js';
// Hujan ringan: satu draw call. Posisi tetes = fungsi (seed, uTs); kotak hujan berulang di ruang dunia sehingga tetap saat kamera bergerak.
export function hujan({ U, L, seed, n = 1100, kotak = [9, 6.5, 9], pusat = new THREE.Vector3(), arah = [0.09, -1, 0.03], laju = 5.2, panjang = 0.1, tebal = 0.0021, alas = -0.55, kuat = 0.55 }) {
  const g = new THREE.InstancedBufferGeometry(), R = rng(seed + 77), a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = R(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...U, uB: { value: new THREE.Vector3(...kotak) }, uC: { value: pusat }, uW: { value: new THREE.Color(L.domeHigh).multiplyScalar(L.hujanTerang ?? 0.5) } }, vertexShader: `attribute vec4 aS;uniform float uTs;uniform vec3 uB,uC,uW,uLpW;uniform vec4 uLp[${MAKS_LAMPU}];varying vec3 vC;varying vec2 vQ;${DERAU}${ATAP}
    void main(){float v=${laju.toFixed(2)}+1.6*aS.w;vec3 w=vec3(${arah.map((x) => x.toFixed(3)).join()});vec3 p;p.xz=mod(aS.xy*uB.xz-uC.xz-w.xz*0.,uB.xz)-uB.xz*.5+uC.xz;float f=mod(aS.z*uB.y+uTs*v,uB.y);p.y=uC.y+${alas.toFixed(3)}+uB.y-f;p.xz+=w.xz*f;float ln=${panjang.toFixed(3)}*(1.+.9*aS.w);
    vec3 k=normalize(w);vec3 vd=cameraPosition-p;float D=length(vd);vec3 sd=normalize(cross(k,vd));vec3 q=p-k*ln*position.y+sd*position.x*${tebal.toFixed(5)}*max(1.,D*.32);vC=uW;for(int i=0;i<${MAKS_LAMPU};i++){vec3 d=uLp[i].xyz-p;vC+=uLpW*min(uLp[i].w*.16/(dot(d,d)+.12),2.2);}
    float ok=(1.-teduh(p))*smoothstep(.7,1.5,D)*smoothstep(uB.x*.62,uB.x*.35,length(p.xz-uC.xz));vC*=ok;vQ=position.xy;gl_Position=ok<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}`, fragmentShader: `varying vec3 vC;varying vec2 vQ;void main(){float a=(1.-vQ.x*vQ.x)*smoothstep(0.,.25,vQ.y)*smoothstep(1.,.5,vQ.y);gl_FragColor=vec4(vC*a*${kuat.toFixed(3)},1.);}` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.name = 'hujan'; return o;
}
