import * as THREE from 'three';
import { lerp } from '../core/util.js';
// Tiap frame = rata-rata N sub-render. Posisi lampu, arah langit, lensa, dan piksel digeser per sampel
// sehingga bayangan lembut, oklusi langit, bokeh, dan anti-alias berasal dari geometri. Deterministik per frame.
// Dengan `gerak`, waktu juga digeser di dalam bukaan rana: gerak.pose(t) memindahkan tokoh, dunia, DAN kamera bersama, jadi motion blur-nya menyatu. Rana membuka MAJU dari t, supaya frame di potongan kamera tidak tercampur shot sebelumnya.
const quad = (frag, uniforms, extra = {}) => { const m = new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;' + frag, ...extra }); const s = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return { s, u: uniforms }; };
export class Accum {
  constructor(r, w, h) {
    const t = (a, b, o = {}) => new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, ...o }); Object.assign(this, { r, w, h });
    this.rt = t(w, h, { depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }); this.sum = t(w, h, { depthBuffer: false }); this.b1 = t(w >> 2, h >> 2, { depthBuffer: false }); this.b2 = t(w >> 2, h >> 2, { depthBuffer: false }); this.cam = new THREE.Camera();
    // Tiap sub-render dilembutkan selebar celah antartitik lensa. Tanpa ini, sedikit sampel tampak sebagai bayangan ganda, bukan blur.
    this.add = quad(`uniform sampler2D t,z;uniform float k,A,F,mx,sd,nr,fr;uniform vec2 px,of;
      float Z(vec2 u){float d=texture2D(z,u+of).r*2.-1.;return 2.*nr*fr/(fr+nr-d*(fr-nr));}
      float C(float q){return min(mx,A*abs(1./F-1./q));}
      vec3 T(vec2 u){return min(texture2D(t,u+of).rgb,vec3(5.));}
      void main(){vec3 s=T(vUv);float w=1./(1.+max(s.r,max(s.g,s.b)));s*=w;if(A>0.){float z0=Z(vUv),c0=C(z0),a=6.2832*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))+sd);
        for(int i=0;i<18;i++){float fi=float(i);bool dp=i>=12;float R=dp?mx:c0;if(!dp&&c0<.6)continue;float r=R*sqrt(dp?(fi-11.5)/6.:(fi+.5)/12.),an=a+fi*2.39996;vec2 u=clamp(vUv+vec2(cos(an),sin(an))*r*px,vec2(.001),vec2(.999));float zi=Z(u),ci=C(zi);
          float g=dp?(zi<z0*.94&&zi<F*.94?smoothstep(r-1.,r+1.,ci):0.):smoothstep(r-1.5,r+.5,zi>z0?min(ci,c0)+1.:ci);vec3 c=T(u);g/=1.+max(c.r,max(c.g,c.b));s+=c*g;w+=g;}}gl_FragColor=vec4(s/w*k,1.);}`, { t: { value: this.rt.texture }, z: { value: this.rt.depthTexture }, k: { value: 1 }, A: { value: 0 }, F: { value: 1 }, mx: { value: 1 }, sd: { value: 0 }, nr: { value: 0.06 }, fr: { value: 220 }, px: { value: new THREE.Vector2(1 / w, 1 / h) }, of: { value: new THREE.Vector2() } }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation });
    this.bright = quad('uniform sampler2D t;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(k,k*2.2,l),1.);}', { t: { value: this.sum.texture }, k: { value: 1 } });
    this.blur = quad('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-10;i<=10;i++){float x=float(i);float g=exp(-x*x/40.);c+=texture2D(t,vUv+d*x).rgb*g;s+=g;}gl_FragColor=vec4(c/s,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.fin = quad(`uniform sampler2D t,b;uniform float ex,bl,sat,vig,gr,seed,ko;uniform vec3 sh,hi;
      float n(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
      void main(){vec3 c=(texture2D(t,vUv).rgb+texture2D(b,vUv).rgb*bl)*ex;vec2 q=vUv-.5;c*=1.-vig*dot(q,q)*1.6;
      vec2 e=vec2(1.)/vec2(textureSize(t,0));vec3 rt=(texture2D(t,vUv+vec2(e.x,0.)).rgb+texture2D(t,vUv-vec2(e.x,0.)).rgb+texture2D(t,vUv+vec2(0.,e.y)).rgb+texture2D(t,vUv-vec2(0.,e.y)).rgb)*.25;c=max(vec3(0.),c+clamp((texture2D(t,vUv).rgb-rt)*.45,vec3(-.12),vec3(.12))*ex);
      c=c*mix(sh,hi,smoothstep(0.,.8,dot(c,vec3(.3,.6,.1)))); c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); vec3 pc=pow(c,vec3(1./2.2));pc=mix(pc,pc*pc*(3.-2.*pc),ko);c=pow(pc,vec3(2.2));
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(n(gl_FragCoord.xy)-.5)*gr;gl_FragColor=vec4(c,1.);}`,
      { t: { value: this.sum.texture }, b: { value: this.b1.texture }, ko: { value: 0.4 }, ex: { value: 1 }, bl: { value: 0.25 }, sat: { value: 1 }, vig: { value: 0.5 }, gr: { value: 0.018 }, seed: { value: 0 }, sh: { value: new THREE.Color(1, 1, 1) }, hi: { value: new THREE.Color(1, 1, 1) } });
  }
  pass(q, target) { this.r.setRenderTarget(target); this.r.render(q.s, this.cam); }
  render(scene, cam, L, { samples = 32, aperture = 0.02, focus, seed = 0, grade, onSample, gerak }) {
    const { r, w, h } = this; let F = cam.position.distanceTo(focus), fpx = h / 2 / Math.tan((cam.fov * Math.PI) / 360), tadi = null; const base = cam.position.clone(), key0 = L.key.position.clone(), sp0 = L.spot ? L.spot.position.clone() : null, AD = this.add.u; AD.nr.value = cam.near; AD.fr.value = cam.far;
    cam.updateMatrixWorld(); const X = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), Y = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    r.autoClear = false; r.setRenderTarget(this.sum); r.setClearColor(0, 1); r.clear(); this.add.u.k.value = 1 / samples;
    const f = (x) => x - Math.floor(x), px = new Uint16Array(4), marks = [], T0 = performance.now();
    for (let i = 0; i < samples; i++) {
      const s = i + 0.5, u = (a) => f(s * a + 0.31);
      if (gerak) { const k = Math.min(gerak.langkah - 1, Math.floor(f(s * 0.7236067977 + 0.17) * gerak.langkah)); // urutan acak merata, tidak berkait dengan geseran lensa
        if (k !== tadi) { tadi = k; cam.position.copy(base); L.key.position.copy(key0); if (sp0) L.spot.position.copy(sp0); const fk = gerak.pose(gerak.t + ((k + 0.5) / gerak.langkah) * gerak.rana); cam.clearViewOffset(); cam.updateMatrixWorld(); base.copy(cam.position); key0.copy(L.key.position); if (sp0) sp0.copy(L.spot.position); X.setFromMatrixColumn(cam.matrixWorld, 0); Y.setFromMatrixColumn(cam.matrixWorld, 1); F = base.distanceTo(fk ?? focus); fpx = h / 2 / Math.tan((cam.fov * Math.PI) / 360); } }
      const la = 6.28318 * u(0.7548776662), lr = Math.sqrt(s / samples) * aperture, dx = Math.cos(la) * lr, dy = Math.sin(la) * lr;
      cam.position.copy(base).addScaledVector(X, dx).addScaledVector(Y, dy);
      cam.setViewOffset(w, h, u(0.8191725134) - 0.5 - (dx * fpx) / F - (i & 1), u(0.6710436067) - 0.5 + (dy * fpx) / F - ((i >> 1) & 1), w, h); AD.of.value.set((i & 1) / w, -((i >> 1) & 1) / h);
      const ka = 6.28318 * u(0.5698402910), kr = Math.sqrt(u(0.3819660113)) * L.keyRadius;
      L.key.position.set(key0.x + Math.cos(ka) * kr, key0.y + Math.sin(ka) * kr * 0.8, key0.z + Math.sin(ka * 1.7) * kr * 0.6);
      if (sp0) L.spot.position.set(sp0.x + 0.09 * Math.cos(ka * 1.3) * u(0.3247), sp0.y, sp0.z + 0.09 * Math.sin(ka * 1.3) * u(0.3247));
      AD.F.value = F; AD.A.value = aperture * fpx * 1.7 / Math.sqrt(samples); AD.mx.value = Math.max(1, Math.min(h * 0.014, AD.A.value * 1.2)); AD.sd.value = f(i * 0.618);
      const y = lerp(0.08, 1, u(0.6180339887)), a = 6.28318 * u(0.4142135624), q = Math.sqrt(1 - y * y);
      L.dome.position.copy(L.dome.target.position).add(new THREE.Vector3(q * Math.cos(a), y, q * Math.sin(a)).multiplyScalar(6));
      L.dome.color.copy(L.low).lerp(L.high, y); const side = Math.max(0, (Math.cos(a) * L.sunDir.x + Math.sin(a) * L.sunDir.z)) * q; L.dome.color.lerp(L.warm, side * 0.6);
      if (onSample) onSample(i, samples);
      r.setRenderTarget(this.rt); r.setClearColor(0, 1); r.clear(); r.info.autoReset = false; r.info.reset(); r.render(scene, cam); this.pass(this.add, this.sum);
      if (i === 0) this.stat = { tri: r.info.render.triangles, calls: r.info.render.calls, prog: r.info.programs.length };
      if (i < 3 || i % 4 === 3) { r.setRenderTarget(this.sum); r.getContext().readPixels(0, 0, 1, 1, 6408, 5131, px); marks.push(Math.round(performance.now() - T0)); }
    }
    this.stat.marks = marks; cam.position.copy(base); cam.clearViewOffset(); L.key.position.copy(key0); if (sp0) L.spot.position.copy(sp0);
    this.bright.u.k.value = grade.bloomAt ?? 0.9; this.pass(this.bright, this.b1);
    for (let k = 1; k <= 3; k++) { this.blur.u.t.value = this.b1.texture; this.blur.u.d.value.set(k / (w >> 2), 0); this.pass(this.blur, this.b2); this.blur.u.t.value = this.b2.texture; this.blur.u.d.value.set(0, k / (h >> 2)); this.pass(this.blur, this.b1); }
    const g = this.fin.u; g.ex.value = grade.exposure; g.ko.value = grade.kontras ?? 0.4; g.bl.value = grade.bloom; g.sat.value = grade.sat; g.vig.value = grade.vignette; g.gr.value = grade.grain; g.seed.value = seed % 97; g.sh.value.setRGB(...grade.shadow); g.hi.value.setRGB(...grade.light);
    this.pass(this.fin, null);
  }
}
