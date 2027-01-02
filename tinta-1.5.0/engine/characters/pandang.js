import { Vector3 } from 'three';
const clip = (a, m) => Math.max(-m, Math.min(m, a));
const eye = (o) => o.mataDunia();
export function aim(o, to) {
  const h = o.K.head,
    u = o.um.uMata2.value;
  if (!to?.isVector3 || !to.toArray().every(Number.isFinite)) throw Error('Target pandang tidak valid');
  const local = h.parent.worldToLocal(to.clone()).sub(h.position);
  if (local.lengthSq() < 1e-8) throw Error('Target tepat di pusat kepala');
  const yaw = Math.atan2(local.x, local.z),
    pitch = -Math.atan2(local.y, Math.hypot(local.x, local.z));
  h.rotation.set(clip(pitch * 0.77, 0.58), clip(yaw * 0.76, 0.85), h.rotation.z, 'YXZ');
  h.updateWorldMatrix(true, true);
  const origin = eye(o),
    d = to.clone().sub(origin);
  const residual = h.worldToLocal(to.clone()).sub(h.worldToLocal(origin.clone()));
  const x = Math.atan2(residual.x, residual.z),
    y = Math.atan2(residual.y, Math.hypot(residual.x, residual.z));
  u.x = clip(x / 0.42, 0.97);
  u.y = clip(y / 0.34, 0.97);
  const ray = new Vector3(
    Math.sin(u.x * 0.42) * Math.cos(u.y * 0.34),
    Math.sin(u.y * 0.34),
    Math.cos(u.x * 0.42) * Math.cos(u.y * 0.34),
  ).transformDirection(h.matrixWorld);
  return { error: +((ray.angleTo(d) * 180) / Math.PI).toFixed(2), gx: u.x, gy: u.y, from: origin.toArray(), to: to.toArray() };
}
export function pandang(actors, t, cam) {
  const list = Object.values(actors);
  const lookup = new Map(
    list.flatMap((a) => [
      [a.rig, a],
      [a.n, a],
    ]),
  );
  const jobs = [];
  for (const a of list) {
    a.look = null;
    const b = typeof a.fokus === 'function' ? a.fokus(t) : a.fokus;
    if (b == null) continue;
    if (typeof b === 'string' && b !== 'kamera' && (!lookup.has(b) || lookup.get(b) === a))
      throw Error('Target pandang tidak dikenal atau diri sendiri: ' + b);
    jobs.push({ a, b });
  }
  // Snapshot simultaneously. Do not make a reciprocal gaze depend on actor order.
  for (let pass = 0; pass < 3; pass++) {
    const targets = jobs.map(({ b }) =>
      typeof b === 'string' ? (b === 'kamera' ? cam.getWorldPosition(new Vector3()) : eye(lookup.get(b).O)) : b,
    );
    jobs.forEach(({ a, b }, i) => {
      a.look = {
        target: typeof b === 'string' && b !== 'kamera' ? lookup.get(b).rig : typeof b === 'string' ? b : 'titik',
        ...aim(a.O, targets[i]),
      };
    });
  }
}
