// Satu tekstur derau 3D ber-seed untuk semua bahan: satu pengambilan menggantikan delapan hash per titik. Jauh lebih murah di kartu grafis lemah dan di renderer CPU.
import * as THREE from 'three'; import { rng } from '../core/util.js';
const n = 32, R = rng(9176), d = new Uint16Array(n ** 3); for (let i = 0; i < d.length; i++) d[i] = THREE.DataUtils.toHalfFloat(R());
const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RedFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
export const uDerau = { value: t };
export const GLSL_DERAU = `uniform highp sampler3D uDerau;
float vn(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uDerau,(i+f+.5)/32.,0.).r;}
`;
