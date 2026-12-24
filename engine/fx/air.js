import * as THREE from 'three';
import { DERAU, KABUT, RIAK } from './atmosfer.js';
// Air dengan pantulan bidang sungguhan. Pantulan dirender SEKALI per frame (bukan per sampel), menggantikan salinan cermin kampung
// yang melipatgandakan segitiga di tiap sampel. Riak menggeser pantulan sehingga lentera memanjang menjadi garis cahaya.
export function air({ y, L, U, pantulan = true, warna, kuat = 1 }) {
  const RT = pantulan ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }) : null, TM = { value: new THREE.Matrix4() }, vc = new THREE.PerspectiveCamera(); const sp = L.bulan?.arah ?? L.glowDir;
  const u = { ...U, tR: { value: RT?.texture ?? null }, TM, uP: { value: pantulan ? 1 : 0 }, uD: { value: new THREE.Color(warna) }, uH: { value: new THREE.Color(L.horizon) }, uZ: { value: new THREE.Color(L.zenith) }, uG: { value: new THREE.Color(L.bulan?.warna ?? L.glow) }, uGk: { value: L.kilau ?? 0.6 }, uGd: { value: new THREE.Vector3(...sp).normalize() }, uKuat: { value: kuat } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec3 vW;uniform sampler2D tR;uniform mat4 TM;uniform float uP,uT,uSampel,uHujan,uGk,uKuat;uniform vec3 uD,uH,uZ,uG,uGd;${DERAU}${KABUT}${RIAK}
    float wv(vec2 p){return aN(p*vec2(1.1,2.9)+uT*vec2(.22,.35))+.5*aN(p*vec2(2.7,7.)-uT*vec2(.3,.5))+.22*aN(p*vec2(6.,15.)+uT*vec2(.5,-.9));}
    void main(){vec3 V=cameraPosition-vW;float L=length(V);V/=L;vec2 p=vW.xz;float e=.03,w0=wv(p),am=.03*uKuat/(1.+L*.02);vec2 g=vec2(wv(p+vec2(e,0.))-w0,wv(p+vec2(0.,e))-w0)/e*am;
    if(uHujan>0.)g+=riak(p,uT,.55)*.32*uHujan*exp(-L*.09);
    // acak kecil per piksel dan per sampel (tetap antar-frame): menghaluskan pantulan tanpa berkedip
    vec2 j=vec2(aH(gl_FragCoord.xy+uSampel*7.13),aH(gl_FragCoord.yx+uSampel*3.71+40.))-.5;g+=j*vec2(.012,.05);
    vec3 n=normalize(vec3(-g.x,1.,-g.y));float c=clamp(dot(n,V),0.,1.),F=.05+.95*pow(1.-c,4.);vec3 R=reflect(-V,n);R.y=abs(R.y);
    vec3 r=mix(uH,uZ,pow(smoothstep(0.,.36,R.y),.75));if(uP>0.){vec4 q=TM*vec4(vW,1.);vec2 uv=q.xy/q.w;uv+=vec2(g.x*.5,g.y*1.5)*min(1.,3.5/L+.12);r=texture2D(tR,clamp(uv,.002,.998)).rgb;}
    vec3 d=uD*(.75+.5*aN(p*.35+uT*.03));vec3 col=mix(d,r,clamp(F*1.15+.1,0.,1.));
    float sp=pow(max(dot(normalize(V+uGd),n),0.),260.);col+=uG*uGk*min(sp,.8)*exp(-L*.02);col+=uH*.10*smoothstep(1.12,1.42,w0)*exp(-L*.05);
    gl_FragColor=vec4(kabut(col,vW),1.);}` });
  const o = new THREE.Mesh(new THREE.CircleGeometry(120, 48), m); o.rotation.x = -Math.PI / 2; o.position.y = y; o.name = 'air';
  const pl = new THREE.Plane(), cp = new THREE.Vector4(), q = new THREE.Vector4(), pos = new THREE.Vector3(), tg = new THREE.Vector3();
  return { mesh: o, stat: {}, pantul(r, scene, cam, w, h, sembunyi = []) { if (!RT) return; RT.setSize(Math.round(w * 0.6), Math.round(h * 0.6)); cam.updateMatrixWorld();
    pos.setFromMatrixPosition(cam.matrixWorld); tg.set(0, 0, -1).applyMatrix4(cam.matrixWorld); pos.y = 2 * y - pos.y; tg.y = 2 * y - tg.y; const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion); up.y *= -1; vc.position.copy(pos); vc.up.copy(up); vc.lookAt(tg); vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix);
    // kamera cermin: gambar terbalik kiri-kanan; matriks tekstur memakai kamera yang sama jadi tetap cocok
    TM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, y - 0.004, 0)).applyMatrix4(vc.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const E = vc.projectionMatrix.elements; q.set((Math.sign(cp.x) + E[8]) / E[0], (Math.sign(cp.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14]); cp.multiplyScalar(2 / cp.dot(q)); E[2] = cp.x; E[6] = cp.y; E[10] = cp.z + 1; E[14] = cp.w; vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
    const vis = [o, ...sembunyi].map((x) => [x, x.visible]); vis.forEach(([x]) => (x.visible = false)); const lama = r.getRenderTarget(); r.setRenderTarget(RT); r.setClearColor(0, 1); r.clear(); r.info.autoReset = false; r.info.reset(); r.render(scene, vc); this.stat = { tri: r.info.render.triangles, calls: r.info.render.calls }; r.setRenderTarget(lama); vis.forEach(([x, s]) => (x.visible = s)); }, dispose() { RT?.dispose(); } };
}
