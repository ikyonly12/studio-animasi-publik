// The Last Token — original neon-rain arcade set, authored for this episode.
// Geography: rainy entrance and sister window at left, cabinet row and
// gumball machine in the middle, claw machine and token counter at right.
// The duel travels left to right; damage stays: cracked gumball glass,
// spilled candy, flickering cabinet, swinging neon cable, toppled
// scoreboard, flown counter bell, and the claw finally dropping the plush.

function group(parent, name) {
  const g = new (Object.getPrototypeOf(parent).constructor)();
  if (name) g.name = name;
  parent.add(g);
  return g;
}

export function build(ctx) {
  const { T, V, sm, rng, clamp, part, rod, U, world, C, g, s, f, t, beat, q } = ctx;
  const i = q.i;
  const center = q.x + q.dx * sm(q.hit, q.end, f);

  // Motivated neon-night light: pink sign from the left, cyan claw glow right.
  U.sunD.value.set(-0.55, 0.75, 0.65).normalize();
  U.rimD.value.set(0.65, 0.4, -0.7).normalize();
  U.sun.value.set('#ffd9c4').multiplyScalar(1.35);
  U.rim.value.set('#57e6ff').multiplyScalar(2.4);
  U.amb.value.set('#7d86ff');
  U.kab.value.set(0.10, 0.09, 0.24, 0.65);
  U.kab0.value = C.position.length() + 4;
  const flicker = i >= 8 && (f % 17 === 0 || f % 23 === 0) ? 0.35 : 1;
  U.lamp.value[0].set(-2.4, 5.2, -3.4, 14 * flicker);
  U.lampC.value[0].set('#ff3d8a');
  U.lamp.value[1].set(3.7, 3.6, -1.2, 12);
  U.lampC.value[1].set('#2fd8ff');

  const box = (p, x, y, z, sx, sy, sz, c, em = 0, rz = 0, ry = 0) => {
    const m = part(p, new T.BoxGeometry(sx, sy, sz), c, em);
    m.position.set(x, y, z); m.rotation.z = rz; m.rotation.y = ry; return m;
  };
  const ball = (p, x, y, z, r, c, em = 0, sy = 1) => {
    const m = part(p, new T.SphereGeometry(r, 12, 9), c, em);
    m.position.set(x, y, z); m.scale.y = sy; return m;
  };
  const cyl = (p, x, y, z, r1, r2, h, c, em = 0, rz = 0, rx = 0) => {
    const m = part(p, new T.CylinderGeometry(r1, r2, h, 12), c, em);
    m.position.set(x, y, z); m.rotation.z = rz; m.rotation.x = rx; return m;
  };
  const limb = (p, a, b, r, c, em = 0) => rod(p, r, c, em).place(V(...a), V(...b));
  const ring = (p, x, y, z, r, tube, c, em = 0, rx = 0) => {
    const m = part(p, new T.TorusGeometry(r, tube, 6, 28), c, em);
    m.position.set(x, y, z); m.rotation.x = rx; return m;
  };

  // Fighter world positions (g flips when the guardian attacks).
  const flip = s.a.id !== 'hero';
  const wx = (w) => center + (flip ? -w.x : w.x);
  const heroW = s.a.id === 'hero' ? s.a : s.b;
  const rivalW = s.a.id === 'hero' ? s.b : s.a;
  const heroPos = [wx(heroW), heroW.y, flip ? -(heroW.z || 0) : (heroW.z || 0)];
  const rivalPos = [wx(rivalW), rivalW.y, flip ? -(rivalW.z || 0) : (rivalW.z || 0)];

  // ---------- room shell, floor, three depth layers ----------
  const room = group(world);
  box(room, 0, -0.16, -1, 17, 0.32, 13, '#232046');                 // floor slab
  for (let k = -6; k <= 6; k++) box(room, k * 1.3, 0.012, -1, 0.045, 0.025, 11, '#3a3570');
  for (let k = 0; k < 6; k++) box(room, 0, 0.012, -5 + k * 1.7, 16, 0.025, 0.045, '#322d63');
  box(room, 0, 0.02, 2.9, 16, 0.04, 0.5, '#171233');                 // foreground floor edge
  // back wall in segments so door/window openings see the rainy street
  box(room, -5.6, 3.4, -5.8, 3.4, 6.8, 0.35, '#2b2458');
  box(room, 1.9, 3.4, -5.8, 9.4, 6.8, 0.35, '#2b2458');
  box(room, -2.75, 6.15, -5.8, 2.6, 1.5, 0.35, '#2b2458');
  box(room, -2.75, 0.25, -5.8, 2.6, 0.5, 0.35, '#241d4e');
  box(room, -7.6, 3.4, -1, 0.35, 6.8, 10, '#211a4a');
  box(room, 7.6, 3.4, -1, 0.35, 6.8, 10, '#211a4a');
  for (let k = 0; k < 4; k++) box(room, -4.5 + k * 3, 6.7, -2.5, 0.28, 0.28, 7, '#191238');
  // hanging lamps (foreground top layer)
  for (const lx of [-3.4, 0, 3.4]) {
    limb(room, [lx, 6.7, 0.8], [lx, 5.9, 0.8], 0.03, '#0f0b28');
    cyl(room, lx, 5.78, 0.8, 0.16, 0.42, 0.34, '#ffb52a', 0.55);
    ball(room, lx, 5.6, 0.8, 0.13, '#ffe9a8', 1.5);
  }
  // street backdrop: buildings, streetlamp, passing car, rain
  const street = group(world);
  box(street, 0, 3.2, -10.5, 24, 7.5, 0.3, '#0d1233');
  const brng = rng(41);
  for (let k = 0; k < 9; k++) {
    const bx = -9 + k * 2.2, bh = 2.6 + brng() * 3.4;
    box(street, bx, bh / 2, -9.6, 1.7, bh, 0.4, '#141b47');
    for (let wnd = 0; wnd < 5; wnd++)
      if (brng() > 0.45) box(street, bx - 0.5 + brng(), 0.7 + brng() * (bh - 1), -9.35, 0.22, 0.3, 0.05, '#ffd98a', 0.9);
  }
  limb(street, [-4.4, 0, -7.6], [-4.4, 4.4, -7.6], 0.07, '#39406e');
  limb(street, [-4.4, 4.4, -7.6], [-3.7, 4.55, -7.6], 0.06, '#39406e');
  ball(street, -3.65, 4.5, -7.6, 0.17, '#ffe2a0', 1.8);
  const carX = -11 + ((f * 0.055) % 22);
  const car = group(street);
  box(car, carX, 0.62, -7.9, 2.5, 0.62, 0.9, '#101736');
  box(car, carX - 0.15, 1.12, -7.9, 1.35, 0.5, 0.82, '#182254');
  ball(car, carX + 1.28, 0.62, -7.62, 0.11, '#fff3b0', 2.0);
  ball(car, carX + 1.28, 0.62, -8.18, 0.11, '#fff3b0', 2.0);
  ball(car, carX - 1.28, 0.66, -7.62, 0.09, '#ff4455', 1.4);
  for (const dx of [-0.85, 0.85]) cyl(car, carX + dx, 0.3, -7.42, 0.3, 0.3, 0.16, '#05071a', 0, 0, Math.PI / 2);
  const rainR = rng(97);
  for (let k = 0; k < 44; k++) {
    const rx = -6.5 + rainR() * 10, rz = -6.4 - rainR() * 1.6;
    const ry = 5.6 - ((f * 0.32 + rainR() * 6) % 5.6);
    limb(street, [rx, ry, rz], [rx - 0.07, ry - 0.42, rz], 0.014, '#9fd8ff', 0.55);
  }

  // ---------- entrance landmarks ----------
  const door = group(world, 'rain-door');
  box(door, -3.62, 2.9, -5.55, 0.22, 5.4, 0.3, '#123a4d');
  box(door, -2.28, 2.9, -5.55, 0.22, 5.4, 0.3, '#123a4d');
  box(door, -2.95, 5.55, -5.55, 1.55, 0.24, 0.3, '#123a4d');
  box(door, -2.95, 0.55, -5.55, 1.35, 0.16, 0.34, '#0d2c3c');
  limb(door, [-2.45, 2.7, -5.3], [-2.45, 2.05, -5.3], 0.045, '#c8d6e8');
  for (let k = 0; k < 7; k++) {
    const sx = -3.45 + k * 0.17, sy = 4.9 - ((f * 0.05 + k * 0.83) % 3.6);
    limb(door, [sx, sy, -5.42], [sx, sy - 0.5, -5.42], 0.016, '#bfe9ff', 0.7);
  }
  box(door, -2.95, 5.95, -5.4, 1.5, 0.34, 0.12, '#ff3d8a', 0.85 * flicker);

  const puddle = group(world, 'puddle-mirror');
  const pd = cyl(puddle, -1.7, 0.035, 0.75, 1.35, 1.35, 0.05, '#2b6ea8', 0.35);
  pd.scale.z = 0.62;
  const pd2 = cyl(puddle, -0.4, 0.03, 1.7, 0.8, 0.8, 0.04, '#245d8f', 0.3);
  pd2.scale.z = 0.6;
  for (let k = 0; k < 3; k++) {
    const u = ((f + k * 8) % 24) / 24;
    ring(puddle, -1.9 + k * 0.55, 0.075, 0.7 + (k % 2) * 0.35, 0.14 + u * 0.5, 0.018, '#aee6ff', 0.75 * (1 - u), Math.PI / 2);
  }
  ring(puddle, -1.7, 0.08, 0.75, 1.28, 0.03, '#ff7ab8', 0.5 * flicker, Math.PI / 2);

  const sisterWin = group(world, 'sister-window');
  box(sisterWin, -1.62, 3.1, -5.55, 0.18, 4.6, 0.28, '#123a4d');
  box(sisterWin, -0.28, 3.1, -5.55, 0.18, 4.6, 0.28, '#123a4d');
  box(sisterWin, -0.95, 5.35, -5.55, 1.5, 0.22, 0.28, '#123a4d');
  box(sisterWin, -0.95, 0.95, -5.55, 1.5, 0.2, 0.34, '#0d2c3c');
  limb(sisterWin, [-0.95, 1.05, -5.5], [-0.95, 5.25, -5.5], 0.035, '#123a4d');
  for (let k = 0; k < 6; k++) {
    const sx = -1.45 + k * 0.2, sy = 5.0 - ((f * 0.045 + k * 0.71) % 3.8);
    limb(sisterWin, [sx, sy, -5.44], [sx, sy - 0.44, -5.44], 0.015, '#bfe9ff', 0.65);
  }
  // Little sister outside: yellow raincoat, hood, twin buns, hands on glass.
  const cheer = i >= 37 ? Math.abs(Math.sin(f * 0.35)) * 0.22 : 0;
  const worried = i >= 8 && i <= 13;
  const sis = group(sisterWin);
  const sx0 = -0.95, sy0 = cheer + Math.sin(f * 0.08) * 0.02;
  cyl(sis, sx0, 1.55 + sy0, -5.95, 0.34, 0.52, 1.15, '#ffc21f');
  box(sis, sx0, 1.62 + sy0, -5.68, 0.1, 0.85, 0.06, '#ff8a1f');
  ball(sis, sx0, 2.62 + sy0, -5.92, 0.42, '#ffcf9e');
  const hood = ball(sis, sx0, 2.78 + sy0, -6.08, 0.5, '#ffc21f');
  hood.scale.set(1, 1.05, 0.82);
  ball(sis, sx0 - 0.42, 3.05 + sy0, -5.9, 0.17, '#3a2418');
  ball(sis, sx0 + 0.42, 3.05 + sy0, -5.9, 0.17, '#3a2418');
  ball(sis, sx0 - 0.15, 2.68 + sy0, -5.53, 0.055, '#20142a');
  ball(sis, sx0 + 0.15, 2.68 + sy0, -5.53, 0.055, '#20142a');
  ball(sis, sx0 - 0.27, 2.5 + sy0, -5.55, 0.09, '#ff9d9d', 0.25);
  ball(sis, sx0 + 0.27, 2.5 + sy0, -5.55, 0.09, '#ff9d9d', 0.25);
  if (i >= 37) {
    limb(sis, [sx0 - 0.36, 1.95 + sy0, -5.85], [sx0 - 0.72, 2.85 + sy0, -5.7], 0.11, '#ffc21f');
    limb(sis, [sx0 + 0.36, 1.95 + sy0, -5.85], [sx0 + 0.72, 2.85 + sy0, -5.7], 0.11, '#ffc21f');
    ball(sis, sx0 - 0.74, 2.9 + sy0, -5.68, 0.12, '#ffcf9e');
    ball(sis, sx0 + 0.74, 2.9 + sy0, -5.68, 0.12, '#ffcf9e');
  } else if (worried) {
    limb(sis, [sx0 - 0.36, 1.9, -5.85], [sx0 - 0.14, 2.42, -5.58], 0.11, '#ffc21f');
    limb(sis, [sx0 + 0.36, 1.9, -5.85], [sx0 + 0.14, 2.42, -5.58], 0.11, '#ffc21f');
    ball(sis, sx0 - 0.13, 2.44, -5.56, 0.11, '#ffcf9e');
    ball(sis, sx0 + 0.13, 2.44, -5.56, 0.11, '#ffcf9e');
  } else {
    limb(sis, [sx0 - 0.36, 1.9 + sy0, -5.85], [sx0 - 0.48, 2.25 + sy0, -5.52], 0.11, '#ffc21f');
    limb(sis, [sx0 + 0.36, 1.9 + sy0, -5.85], [sx0 + 0.48, 2.25 + sy0, -5.52], 0.11, '#ffc21f');
    ball(sis, sx0 - 0.49, 2.28 + sy0, -5.5, 0.13, '#ffcf9e');
    ball(sis, sx0 + 0.49, 2.28 + sy0, -5.5, 0.13, '#ffcf9e');
  }
  box(sis, sx0 - 0.2, 0.92, -5.9, 0.24, 0.34, 0.3, '#e02c44');
  box(sis, sx0 + 0.2, 0.92, -5.9, 0.24, 0.34, 0.3, '#e02c44');

  const sign = group(world, 'neon-sign');
  box(sign, -1.55, 6.05, -5.5, 3.1, 0.95, 0.14, '#160f38');
  const neon = (a, b, c) => limb(sign, a, b, 0.045, c, 1.5 * flicker);
  // abstract PLAY lettering in neon tube
  neon([-2.85, 5.75, -5.38], [-2.85, 6.38, -5.38], '#ff3d8a');
  neon([-2.85, 6.38, -5.38], [-2.45, 6.38, -5.38], '#ff3d8a');
  neon([-2.45, 6.38, -5.38], [-2.45, 6.08, -5.38], '#ff3d8a');
  neon([-2.45, 6.08, -5.38], [-2.85, 6.08, -5.38], '#ff3d8a');
  neon([-2.2, 6.38, -5.38], [-2.2, 5.75, -5.38], '#2fd8ff');
  neon([-2.2, 5.75, -5.38], [-1.85, 5.75, -5.38], '#2fd8ff');
  neon([-1.6, 5.75, -5.38], [-1.42, 6.38, -5.38], '#ffe14d');
  neon([-1.42, 6.38, -5.38], [-1.24, 5.75, -5.38], '#ffe14d');
  neon([-1.51, 6.02, -5.38], [-1.33, 6.02, -5.38], '#ffe14d');
  neon([-0.95, 6.38, -5.38], [-0.72, 6.08, -5.38], '#7dff6a');
  neon([-0.5, 6.38, -5.38], [-0.72, 6.08, -5.38], '#7dff6a');
  neon([-0.72, 6.08, -5.38], [-0.72, 5.75, -5.38], '#7dff6a');

  // ---------- arcade floor landmarks ----------
  const spillU = i < 10 ? 0 : i === 10 ? sm(0, 16, t) : 1;
  const gumball = group(world, 'gumball-machine');
  cyl(gumball, -3.45, 0.55, -1.7, 0.34, 0.48, 1.1, '#c81f3d');
  box(gumball, -3.45, 1.22, -1.7, 0.85, 0.28, 0.85, '#8f1230');
  box(gumball, -3.45, 1.05, -1.24, 0.4, 0.34, 0.08, '#2a2036');
  ball(gumball, -3.45, 1.05, -1.16, 0.09, '#c8d6e8');
  cyl(gumball, -3.45, 2.95, -1.7, 0.3, 0.52, 0.42, '#c81f3d');
  ball(gumball, -3.45, 3.28, -1.7, 0.16, '#ffb52a', 0.4);
  ring(gumball, -3.45, 2.12, -1.7, 0.82, 0.035, '#bfe9ff', 0.5);
  ring(gumball, -3.45, 2.12, -1.7, 0.82, 0.03, '#bfe9ff', 0.4, Math.PI / 2);
  const gr = rng(7);
  const candy = ['#ff3d8a', '#2fd8ff', '#ffe14d', '#7dff6a', '#ff8a1f', '#b78bff'];
  for (let k = 0; k < 34; k++) {
    const a = gr() * 6.28, rr = 0.2 + gr() * 0.5;
    ball(gumball, -3.45 + Math.cos(a) * rr, 1.62 + gr() * 0.85, -1.7 + Math.sin(a) * rr * 0.8,
      0.13, candy[k % 6], 0.18);
  }
  if (spillU > 0) {
    // permanent crack web on the globe front
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05 + 0.4;
      limb(gumball, [-3.45, 2.2, -0.92],
        [-3.45 + Math.cos(a) * 0.55, 2.2 + Math.sin(a) * 0.55, -1.05], 0.018, '#eaf7ff', 0.8);
    }
    const sr = rng(23);
    for (let k = 0; k < 58; k++) {
      const spread = spillU * (0.6 + sr() * 4.6);
      const bx = -3.3 + spread * (0.35 + sr() * 0.75);
      const bz = -1.2 + (sr() - 0.35) * 2.6 * spillU;
      const bounce = i === 10 ? Math.abs(Math.sin(t * 0.5 + k)) * 0.35 * (1 - spillU) : 0;
      ball(gumball, bx, 0.12 + bounce, bz, 0.105 + sr() * 0.035, candy[k % 6], 0.22);
    }
  }

  const cabinets = group(world, 'cabinet-row');
  const cabCols = ['#243b8f', '#6d1f7a', '#0f6d6d', '#8f2436'];
  const scrCols = ['#2fd8ff', '#ff3d8a', '#7dff6a', '#ffe14d'];
  for (let k = 0; k < 4; k++) {
    const cx = -2.45 + k * 1.32, cz = -3.85;
    box(cabinets, cx, 1.75, cz, 1.08, 3.5, 0.85, cabCols[k]);
    box(cabinets, cx, 3.72, cz + 0.1, 1.12, 0.42, 0.7, scrCols[k], 0.75);
    const broken = k === 2 && i >= 12;
    const scrEm = broken ? (f % 11 === 0 ? 0.9 : 0.12) : 1.05;
    box(cabinets, cx, 2.62, cz + 0.46, 0.84, 1.05, 0.07, broken ? '#1a2b33' : scrCols[k], scrEm);
    if (!broken) {
      const pr = rng(50 + k);
      for (let px = 0; px < 5; px++)
        box(cabinets, cx - 0.3 + pr() * 0.6, 2.25 + pr() * 0.75, cz + 0.51, 0.11, 0.11, 0.03,
          candy[(k + px) % 6], 1.2);
    } else {
      limb(cabinets, [cx - 0.36, 3.05, cz + 0.51], [cx + 0.3, 2.25, cz + 0.51], 0.02, '#dff6ff', 0.7);
      limb(cabinets, [cx - 0.1, 3.1, cz + 0.51], [cx + 0.36, 2.6, cz + 0.51], 0.016, '#dff6ff', 0.6);
    }
    box(cabinets, cx, 1.72, cz + 0.52, 0.95, 0.14, 0.4, '#171233');
    limb(cabinets, [cx - 0.24, 1.8, cz + 0.55], [cx - 0.24 + Math.sin(f * 0.2 + k * 2) * 0.07, 2.12, cz + 0.58], 0.035, '#c8d6e8');
    ball(cabinets, cx - 0.24 + Math.sin(f * 0.2 + k * 2) * 0.07, 2.16, cz + 0.58, 0.085, '#ff2c44', 0.35);
    for (let bIdx = 0; bIdx < 3; bIdx++)
      cyl(cabinets, cx + 0.08 + bIdx * 0.17, 1.82, cz + 0.56, 0.055, 0.055, 0.05, candy[(k * 2 + bIdx) % 6], 0.7);
    box(cabinets, cx, 0.55, cz + 0.45, 0.6, 0.7, 0.06, '#100c2a');
  }

  // background players: three distinct silhouettes, alive at the cabinets
  const players = group(world);
  const person = (x, z, sc, skin, top, pants, hair, style, phase) => {
    const p = group(players);
    const bob = Math.sin(f * 0.16 + phase) * 0.045;
    const jump = i === 21 && t > 0 && t < 18 ? Math.abs(Math.sin(t * 0.45 + phase)) * 0.3 : 0;
    const y = bob + jump;
    limb(p, [x - 0.17 * sc, 1.05 * sc + y, z], [x - 0.2 * sc, 0.08, z + 0.05], 0.13 * sc, pants);
    limb(p, [x + 0.17 * sc, 1.05 * sc + y, z], [x + 0.22 * sc, 0.08, z - 0.04], 0.13 * sc, pants);
    box(p, x - 0.21 * sc, 0.07, z + 0.14, 0.24 * sc, 0.13, 0.42 * sc, '#f2ead8');
    box(p, x + 0.23 * sc, 0.07, z + 0.05, 0.24 * sc, 0.13, 0.42 * sc, '#f2ead8');
    cyl(p, x, 1.62 * sc + y, z, 0.34 * sc, 0.42 * sc, 1.05 * sc, top);
    const handY = 1.78 * sc + y + Math.sin(f * 0.3 + phase) * 0.05;
    limb(p, [x - 0.36 * sc, 1.95 * sc + y, z], [x - 0.3 * sc, handY, z - 0.52 * sc], 0.105 * sc, top);
    limb(p, [x + 0.36 * sc, 1.95 * sc + y, z], [x + 0.28 * sc, handY + 0.04, z - 0.52 * sc], 0.105 * sc, top);
    ball(p, x - 0.3 * sc, handY, z - 0.55 * sc, 0.11 * sc, skin);
    ball(p, x + 0.28 * sc, handY + 0.04, z - 0.55 * sc, 0.11 * sc, skin);
    ball(p, x, 2.52 * sc + y, z, 0.4 * sc, skin);
    if (style === 'cap') {
      const cap = ball(p, x, 2.72 * sc + y, z + 0.04, 0.42 * sc, hair);
      cap.scale.set(1, 0.62, 1);
      box(p, x, 2.66 * sc + y, z + 0.48 * sc, 0.52 * sc, 0.07, 0.4 * sc, hair);
      ring(p, x, 2.28 * sc + y, z + 0.3 * sc, 0.2 * sc, 0.045 * sc, '#ffd94d', 0.5);
    } else if (style === 'afro') {
      ball(p, x, 2.82 * sc + y, z - 0.03, 0.52 * sc, hair);
      ball(p, x - 0.3 * sc, 2.62 * sc + y, z, 0.3 * sc, hair);
      ball(p, x + 0.3 * sc, 2.62 * sc + y, z, 0.3 * sc, hair);
      box(p, x, 2.52 * sc + y, z + 0.38 * sc, 0.62 * sc, 0.16 * sc, 0.06, '#14102a');
    } else {
      const cap = ball(p, x, 2.7 * sc + y, z - 0.06, 0.43 * sc, hair);
      cap.scale.set(1, 0.78, 1);
      limb(p, [x + 0.3 * sc, 2.78 * sc + y, z - 0.2 * sc],
        [x + 0.52 * sc + Math.sin(f * 0.14 + phase) * 0.08, 1.7 * sc + y, z - 0.34 * sc], 0.13 * sc, hair);
      ball(p, x + 0.3 * sc, 2.82 * sc + y, z - 0.18 * sc, 0.13 * sc, '#ffe14d', 0.4);
      cyl(p, x, 1.18 * sc + y, z, 0.3 * sc, 0.55 * sc, 0.5 * sc, '#ff5d8f');
    }
    return p;
  };
  person(-2.45, -2.75, 1.06, '#8a5a3b', '#0f8f8f', '#24304f', '#e02c44', 'cap', 0);
  person(1.51, -2.8, 0.88, '#5d3a24', '#7a2fd0', '#2a2036', '#17102a', 'afro', 2.4);
  person(2.75, -2.55, 0.97, '#ffcf9e', '#ff8fb8', '#31448f', '#4a2410', 'ponytail', 4.7);

  const cable = group(world, 'neon-cable');
  const swing = i >= 18 ? Math.sin(f * 0.22) * 0.34 * Math.exp(-(i - 18) * 0.16)
    : Math.sin(f * 0.05) * 0.05;
  let prev = [-2.9, 5.85, -3.1];
  for (let k = 1; k <= 10; k++) {
    const u = k / 10;
    const px = -2.9 + u * 6.1;
    const py = 5.85 - Math.sin(u * Math.PI) * 0.85 + swing * Math.sin(u * Math.PI);
    const pz = -3.1 + u * 0.5;
    limb(cable, prev, [px, py, pz], 0.035, '#ff3d8a', 1.25);
    if (k % 2 === 0) ball(cable, px, py - 0.14, pz, 0.075, candy[k % 6], 1.5);
    prev = [px, py, pz];
  }
  const starX = 0.15 + swing * 1.6, starY = 4.55 + Math.abs(swing) * 0.4;
  limb(cable, [0.15, 5.05, -2.85], [starX, starY + 0.35, -2.85], 0.03, '#2a2036');
  ring(cable, starX, starY, -2.85, 0.34, 0.05, '#ffe14d', 1.4);
  ball(cable, starX, starY, -2.85, 0.13, '#fff3b0', 1.6);
  if (i >= 18 && i <= 20 && f % 5 === 0)
    ball(cable, 1.9 + swing, 5.15, -2.7, 0.09, '#dff6ff', 2.0);

  const board = group(world, 'scoreboard');
  const topple = i < 21 ? 0 : i === 21 ? sm(2, 20, t) : 1;
  const pivot = group(board);
  pivot.position.set(0.85, 0, -3.15);
  pivot.rotation.z = -topple * 1.22;
  const pbox = (x, y, z, sx, sy, sz, c, em = 0) => box(pivot, x, y, z, sx, sy, sz, c, em);
  pbox(0, 1.7, 0, 0.22, 3.4, 0.22, '#39406e');
  pbox(0, 0.16, 0, 1.1, 0.32, 0.8, '#232a52');
  pbox(0, 4.35, 0, 1.9, 1.25, 0.18, '#101736');
  pbox(0, 4.35, 0.12, 1.66, 1.0, 0.05, topple > 0.5 ? '#1c2b33' : '#0d3d5c', topple > 0.5 ? 0.15 : 0.8);
  const digits = ['#ffe14d', '#ff3d8a', '#2fd8ff', '#7dff6a'];
  for (let k = 0; k < 4; k++)
    pbox(-0.58 + k * 0.39, 4.42, 0.17, 0.24, 0.52, 0.04, digits[k], topple > 0.5 ? 0.1 : 1.3);
  pbox(0, 3.92, 0.17, 1.3, 0.13, 0.04, '#ff8a1f', topple > 0.5 ? 0.1 : 1.0);
  if (topple > 0.4) {
    limb(pivot, [-0.7, 4.8, 0.18], [0.55, 3.95, 0.18], 0.02, '#dff6ff', 0.6);
    limb(pivot, [-0.2, 4.85, 0.18], [0.75, 4.3, 0.18], 0.016, '#dff6ff', 0.5);
  }

  // ---------- claw counter landmarks ----------
  const claw = group(world, 'claw-machine');
  const cx0 = 3.85, cz0 = -2.05;
  box(claw, cx0, 0.5, cz0, 1.9, 1.0, 1.5, '#7a1f5c');
  box(claw, cx0, 4.35, cz0, 1.95, 0.55, 1.55, '#a12477');
  box(claw, cx0, 4.72, cz0 + 0.35, 1.7, 0.34, 0.5, '#2fd8ff', 0.9);
  for (const dx of [-0.92, 0.92]) box(claw, cx0 + dx, 2.55, cz0 + 0.68, 0.14, 3.1, 0.14, '#d6338f');
  box(claw, cx0, 4.05, cz0 + 0.68, 1.95, 0.14, 0.14, '#d6338f');
  box(claw, cx0, 1.05, cz0 + 0.68, 1.95, 0.14, 0.14, '#d6338f');
  box(claw, cx0, 2.55, cz0 - 0.72, 1.85, 3.1, 0.1, '#33124d');
  limb(claw, [cx0 - 0.75, 3.85, cz0 + 0.7], [cx0 - 0.25, 2.5, cz0 + 0.7], 0.025, '#dff6ff', 0.55);
  limb(claw, [cx0 + 0.55, 3.9, cz0 + 0.7], [cx0 + 0.85, 3.1, cz0 + 0.7], 0.02, '#dff6ff', 0.45);
  for (let k = 0; k < 8; k++)
    ball(claw, cx0 - 0.75 + k * 0.22, 4.62, cz0 + 0.78, 0.07, candy[k % 6], 1.5);
  // plush pile inside the glass
  const pr2 = rng(31);
  for (let k = 0; k < 11; k++) {
    const px = cx0 - 0.68 + pr2() * 1.36, pz = cz0 - 0.35 + pr2() * 0.75;
    ball(claw, px, 1.28 + pr2() * 0.3, pz, 0.24 + pr2() * 0.1, candy[k % 6], 0.12, 0.85);
    ball(claw, px - 0.14, 1.55 + pr2() * 0.25, pz + 0.08, 0.1, candy[(k + 2) % 6], 0.12);
    ball(claw, px + 0.14, 1.55 + pr2() * 0.25, pz + 0.08, 0.1, candy[(k + 3) % 6], 0.12);
  }
  // carriage + claw animation after the lever beat (index 33)
  const clawU = i < 33 ? 0 : i === 33 ? sm(4, 26, t) : 1;
  const descend = i < 34 ? 0 : i === 34 ? sm(0, 18, t) : i === 35 ? 1 - sm(0, 16, t) * 0.75 : 0.25;
  const carriageX = cx0 - 0.62 + clawU * 0.62;
  limb(claw, [cx0 - 0.8, 3.92, cz0], [cx0 + 0.8, 3.92, cz0], 0.045, '#c8d6e8');
  box(claw, carriageX, 3.86, cz0, 0.42, 0.24, 0.42, '#ffb52a');
  const clawY = 3.72 - descend * 1.55;
  limb(claw, [carriageX, 3.78, cz0], [carriageX, clawY + 0.22, cz0], 0.03, '#39406e');
  const gripU = i < 35 ? 0.34 : 0.16;
  for (let k = 0; k < 3; k++) {
    const a = k * 2.09 + 0.5;
    limb(claw, [carriageX, clawY + 0.22, cz0],
      [carriageX + Math.cos(a) * gripU, clawY - 0.28, cz0 + Math.sin(a) * gripU], 0.04, '#c8d6e8');
  }
  // control deck, lever, prize chute
  box(claw, cx0 - 0.35, 1.28, cz0 + 1.05, 1.25, 0.55, 0.62, '#5c1747');
  const leverTilt = i >= 33 ? 0.5 : Math.sin(f * 0.06) * 0.06;
  limb(claw, [cx0 - 0.62, 1.56, cz0 + 1.1],
    [cx0 - 0.62 + leverTilt * 0.4, 2.08, cz0 + 1.16], 0.045, '#c8d6e8');
  ball(claw, cx0 - 0.62 + leverTilt * 0.4, 2.14, cz0 + 1.17, 0.13, '#ff2c44', 0.5);
  box(claw, cx0 + 0.55, 0.62, cz0 + 0.82, 0.72, 0.72, 0.1, '#160f38');
  box(claw, cx0 + 0.55, 0.62, cz0 + 0.88, 0.56, 0.56, 0.04, '#2fd8ff', 0.35);
  // token counter stretching left from the machine (foreground layer)
  box(claw, 2.35, 0.78, -0.55, 1.7, 1.56, 0.95, '#3d2a6e');
  box(claw, 2.35, 1.62, -0.55, 1.85, 0.14, 1.1, '#ffb52a');
  box(claw, 2.35, 1.15, -0.04, 1.3, 0.5, 0.05, '#2fd8ff', 0.55);
  for (let k = 0; k < 5; k++)
    cyl(claw, 1.85 + k * 0.24, 1.74, -0.75, 0.085, 0.085, 0.035, '#ffd94d', 0.65);

  const plush = group(world, 'plush-prize');
  let plushPos = [cx0, 1.72, cz0 + 0.05];
  if (i === 35) plushPos = [carriageX, 1.72 + sm(2, 18, t) * 0.95, cz0 + 0.05];
  else if (i === 36) plushPos = [carriageX - sm(0, 16, t) * 0.55, 2.67 - sm(6, 20, t) * 0.5, cz0 + 0.05 + sm(6, 20, t) * 0.5];
  else if (i >= 37) {
    const drop = sm(0, 14, t);
    plushPos = [cx0 + 0.55, 2.15 - drop * 1.35 + Math.sin(drop * Math.PI) * 0.25, cz0 + 1.05];
  }
  const [pxx, pyy, pzz] = plushPos;
  ball(plush, pxx, pyy, pzz, 0.34, '#ff8fb8', 0.15, 1.08);
  ball(plush, pxx, pyy + 0.52, pzz, 0.3, '#ffb3cd', 0.15);
  ball(plush, pxx - 0.24, pyy + 0.78, pzz, 0.13, '#ff8fb8', 0.15);
  ball(plush, pxx + 0.24, pyy + 0.78, pzz, 0.13, '#ff8fb8', 0.15);
  ball(plush, pxx - 0.24, pyy + 0.78, pzz + 0.08, 0.07, '#ffe3ee', 0.2);
  ball(plush, pxx + 0.24, pyy + 0.78, pzz + 0.08, 0.07, '#ffe3ee', 0.2);
  ball(plush, pxx, pyy + 0.44, pzz + 0.26, 0.13, '#ffe3ee', 0.2, 0.75);
  ball(plush, pxx - 0.11, pyy + 0.6, pzz + 0.26, 0.045, '#20142a');
  ball(plush, pxx + 0.11, pyy + 0.6, pzz + 0.26, 0.045, '#20142a');
  ball(plush, pxx, pyy + 0.46, pzz + 0.38, 0.05, '#c81f3d');
  ball(plush, pxx, pyy - 0.02, pzz + 0.28, 0.2, '#ffe3ee', 0.18, 1.15);
  limb(plush, [pxx - 0.3, pyy + 0.18, pzz], [pxx - 0.52, pyy - 0.12, pzz + 0.12], 0.11, '#ff8fb8');
  limb(plush, [pxx + 0.3, pyy + 0.18, pzz], [pxx + 0.52, pyy - 0.12, pzz + 0.12], 0.11, '#ff8fb8');
  ring(plush, pxx, pyy + 0.3, pzz + 0.2, 0.17, 0.045, '#e02c44', 0.4);

  const slot = group(world, 'token-slot');
  box(slot, cx0 - 0.05, 1.62, cz0 + 1.38, 0.34, 0.52, 0.1, '#c8d6e8');
  box(slot, cx0 - 0.05, 1.72, cz0 + 1.44, 0.2, 0.045, 0.04, '#160f38');
  ball(slot, cx0 - 0.05, 1.42, cz0 + 1.44, 0.06, i >= 33 ? '#7dff6a' : '#ff2c44', 1.2);
  if (i >= 33) ring(slot, cx0 - 0.05, 1.72, cz0 + 1.46, 0.22 + Math.sin(f * 0.3) * 0.03, 0.025, '#7dff6a', 1.1);

  const bell = group(world, 'counter-bell');
  let bellPos = [2.05, 1.82, -0.35];
  if (i === 29) {
    const u = sm(0, 16, t);
    bellPos = [2.05 - u * 1.5, 1.82 + Math.sin(u * Math.PI) * 1.1 - u * 1.55, -0.35 + u * 1.15];
  } else if (i > 29) bellPos = [0.55, 0.2, 0.8];
  const bellWob = i === 23 ? Math.sin(t * 1.4) * 0.14 * Math.exp(-Math.max(0, t) * 0.18) : 0;
  const dome = ball(bell, bellPos[0], bellPos[1], bellPos[2], 0.21, '#ffd94d', 0.75, 0.72);
  dome.rotation.z = bellWob + (i > 29 ? 2.4 : 0);
  cyl(bell, bellPos[0], bellPos[1] - 0.13, bellPos[2], 0.24, 0.26, 0.07, '#8a6a1f');
  ball(bell, bellPos[0], bellPos[1] + 0.17, bellPos[2], 0.06, '#fff3b0', 0.9);

  // ---------- token: the story object, always readable ----------
  const tokenG = group(world);
  const heroHand = [heroPos[0] + 0.72, heroPos[1] + 2.62, heroPos[2] + 0.78];
  const rivalHand = [rivalPos[0] - 0.78, rivalPos[1] + 2.85, rivalPos[2] + 0.78];
  let tokenPos = heroHand, tokenEm = 1.15;
  if (i === 1) {
    const u = sm(q.at, q.hit + 4, f);
    tokenPos = heroHand.map((v, k) => v + (rivalHand[k] - v) * u);
    tokenPos[1] += Math.sin(u * Math.PI) * 0.35;
  } else if (i >= 2 && i <= 30) tokenPos = rivalHand;
  else if (i === 31) {
    const u = sm(q.hit, q.hit + 11, f);
    tokenPos = rivalHand.map((v, k) => v + (heroHand[k] - v) * u);
    tokenPos[1] += Math.sin(u * Math.PI) * 0.85;
  } else if (i === 32) tokenPos = [heroHand[0] + 0.25, heroHand[1] - 0.35, heroHand[2] + 0.25];
  else if (i >= 33) { tokenPos = [cx0 - 0.05, 1.72, cz0 + 1.5]; tokenEm = 0.35; }
  const tok = cyl(tokenG, tokenPos[0], tokenPos[1], tokenPos[2], 0.27, 0.27, 0.075, '#ffd94d', tokenEm, 0, Math.PI / 2.4);
  tok.rotation.y = f * 0.12;
  ring(tokenG, tokenPos[0], tokenPos[1], tokenPos[2] + 0.045, 0.17, 0.035, '#fff3b0', tokenEm);
  ball(tokenG, tokenPos[0], tokenPos[1], tokenPos[2] + 0.05, 0.07, '#ff8a1f', tokenEm);
  // fake reflection token in the claw glass (the guardian's greed trap)
  if (i >= 27) {
    const pulse = 0.55 + Math.sin(f * 0.32) * 0.3;
    const fake = cyl(tokenG, cx0 + 0.42, 3.05, cz0 + 0.74, 0.24, 0.24, 0.04, '#ffe98a', pulse, 0, Math.PI / 2.2);
    fake.rotation.y = -f * 0.09;
    ring(tokenG, cx0 + 0.42, 3.05, cz0 + 0.78, 0.33, 0.022, '#fff3b0', pulse * 0.8);
  }

  // ---------- fighter accessories: courier satchel vs guardian keys ----------
  const gear = group(world);
  const satchel = box(gear, heroPos[0] - 0.52, heroPos[1] + 1.78, heroPos[2] + 0.42,
    0.62, 0.72, 0.3, '#0f8f8f');
  satchel.rotation.z = Math.sin(f * 0.18) * 0.08;
  box(gear, heroPos[0] - 0.52, heroPos[1] + 2.02, heroPos[2] + 0.59, 0.64, 0.22, 0.05, '#ffb52a');
  limb(gear, [heroPos[0] - 0.52, heroPos[1] + 2.1, heroPos[2] + 0.45],
    [heroPos[0] + 0.42, heroPos[1] + 2.95, heroPos[2] + 0.4], 0.055, '#7a4a21');
  box(gear, heroPos[0] - 0.52, heroPos[1] + 1.78, heroPos[2] + 0.6, 0.3, 0.24, 0.04, '#fff6e6');
  ring(gear, rivalPos[0] + 0.55, rivalPos[1] + 1.72, rivalPos[2] + 0.5, 0.17, 0.035, '#c8d6e8', 0.5);
  for (let k = 0; k < 3; k++)
    box(gear, rivalPos[0] + 0.46 + k * 0.1, rivalPos[1] + 1.42 - (k % 2) * 0.07, rivalPos[2] + 0.52,
      0.06, 0.24, 0.03, '#ffd94d', 0.6, (k - 1) * 0.25);
  box(gear, rivalPos[0] - 0.45, rivalPos[1] + 2.72, rivalPos[2] + 0.62, 0.3, 0.38, 0.05, '#e8f2ff');
  box(gear, rivalPos[0] - 0.45, rivalPos[1] + 2.82, rivalPos[2] + 0.66, 0.2, 0.14, 0.03, '#e02c44', 0.4);
  limb(gear, [rivalPos[0] - 0.45, rivalPos[1] + 2.92, rivalPos[2] + 0.6],
    [rivalPos[0] - 0.2, rivalPos[1] + 3.35, rivalPos[2] + 0.45], 0.03, '#2a2036');

  // foreground framing silhouettes (never crossing the duel axis)
  const fg = group(world);
  box(fg, -6.6, 1.3, 2.6, 1.15, 2.6, 0.9, '#191238');
  box(fg, -6.6, 2.1, 2.12, 0.85, 1.0, 0.06, '#ff3d8a', 0.5);
  box(fg, 7.1, 1.15, 2.7, 1.5, 2.3, 0.95, '#191238');
  box(fg, 7.1, 2.45, 2.7, 1.55, 0.3, 1.0, '#241d4e');

  return {
    sky: `vec3 langit(vec2 u){
      vec3 c=mix(vec3(.05,.06,.20),vec3(.13,.10,.34),smoothstep(0.,1.,u.y));
      c+=vec3(.55,.10,.32)*.35*exp(-4.5*length(u-vec2(.16,.78)));
      c+=vec3(.05,.45,.60)*.32*exp(-4.5*length(u-vec2(.86,.72)));
      c+=vec3(.9,.75,.45)*.10*exp(-7.*length(u-vec2(.5,.18)));
      return c;}`,
    bloom: 0.42, vignette: 0.4
  };
}

export function direct(ctx) {
  const { C, V, sm, clamp, f, q, beat } = ctx;
  const center = q.x + q.dx * sm(q.hit, q.end, f);
  const focusX = {
    'sister-window': -0.95, 'rain-door': -2.95, 'puddle-mirror': -1.7, 'neon-sign': -1.55,
    'gumball-machine': -3.45, 'cabinet-row': -0.8, 'neon-cable': 0.15, 'scoreboard': 0.85,
    'claw-machine': 3.85, 'plush-prize': 3.85, 'token-slot': 3.8, 'counter-bell': 2.1
  }[beat.focus] ?? center;
  const u = clamp((f - q.at) / Math.max(1, q.end - q.at));
  const preset = {
    wide: [15.2, 3.5, 2.35, 0.42], track: [12.4, 2.7, 2.3, 0.3],
    low: [11.4, 1.05, 2.55, 0.25], high: [13.2, 7.6, 1.7, 0.4],
    contact: [9.6, 2.85, 2.45, 0.18], reaction: [10.4, 3.25, 2.5, 0.34],
    finish: [14.6, 2.3, 2.3, 0.38]
  }[q.angle] || [12.5, 2.8, 2.35, 0.3];
  const [dist0, camY, lookY, focusW] = preset;
  const targetX = center * (1 - focusW) + focusX * focusW;
  const push = q.angle === 'contact' || q.angle === 'reaction' ? u * 0.85 : u * 0.35;
  const side = (q.i % 2 === 0 ? -1 : 1) * (q.angle === 'wide' ? 1.5 : 0.85);
  const drift = (u - 0.5) * 0.9 * q.dir;
  C.position.set(targetX + side + drift, camY + Math.sin(u * Math.PI) * 0.14, dist0 - push);
  C.fov = q.angle === 'wide' || q.angle === 'finish' ? 48 : 44;
  C.lookAt(V(targetX, lookY, -0.4));
  C.updateProjectionMatrix();
}

export function react(ctx) {
  const { T, V, rng, part, rod, world, f, impacts } = ctx;
  let changed = false;
  for (const im of impacts) {
    const age = f - im.hit;
    if (age < 0 || age > 9) continue;
    changed = true;
    const o = V(im.origin.x + im.x, im.origin.y, im.origin.z);
    const r = rng(500 + im.i * 37);
    const col = im.power === 'ember' ? '#ff8a3d' : im.power === 'volt' ? '#9fe8ff' : '#ffe9a8';
    const n = im.held ? 6 : 15;
    for (let k = 0; k < n; k++) {
      const a = r() * 6.28, sp = (0.35 + age * 0.16) * (0.6 + r() * 0.8) * (im.held ? 0.55 : 1);
      const p = V(o.x + Math.cos(a) * sp + im.dir * age * 0.05,
        o.y + Math.sin(a) * sp * 0.8 - age * age * 0.012, o.z + (r() - 0.5) * 0.7);
      rod(world, 0.035 * (1 - age / 12), col, 1.25 * (1 - age / 11), 0.006, 5)
        .place(p, V(p.x + Math.cos(a) * 0.34, p.y + Math.sin(a) * 0.3, p.z));
    }
    // story-specific consequences at the true contact point
    if ([2, 4, 5].includes(im.i)) {
      for (let k = 0; k < 12; k++) {
        const a = r() * 6.28;
        part(world, new T.SphereGeometry(0.055, 8, 6), '#aee6ff', 0.8)
          .position.set(-1.7 + Math.cos(a) * (0.3 + age * 0.14),
            0.16 + Math.abs(Math.sin(age * 0.7 + k)) * 0.5 * (1 - age / 10),
            0.75 + Math.sin(a) * (0.25 + age * 0.09));
      }
    }
    if ([10, 15, 16, 30].includes(im.i)) {
      const candy = ['#ff3d8a', '#2fd8ff', '#ffe14d', '#7dff6a'];
      for (let k = 0; k < 10; k++) {
        part(world, new T.SphereGeometry(0.1, 9, 7), candy[k % 4], 0.3)
          .position.set(o.x + (r() - 0.5) * (0.8 + age * 0.3),
            0.14 + Math.abs(Math.sin(age * 0.8 + k * 1.7)) * 0.55 * (1 - age / 11),
            o.z + (r() - 0.5) * 1.1);
      }
    }
    if (im.i === 18) {
      for (let k = 0; k < 9; k++)
        part(world, new T.SphereGeometry(0.045, 7, 5), '#dff6ff', 1.9)
          .position.set(1.9 + (r() - 0.5) * age * 0.35, 5.15 - age * 0.16, -2.7 + (r() - 0.5) * 0.4);
    }
    if (im.i === 21) {
      for (let k = 0; k < 10; k++)
        part(world, new T.BoxGeometry(0.16, 0.1, 0.05), '#39406e', 0.15)
          .position.set(1.6 + r() * 1.6, 0.12 + Math.abs(Math.sin(age * 0.6 + k)) * 0.3, -3 + (r() - 0.5));
    }
  }
  return changed ? { changed: true } : undefined;
}

export function gaze(ctx) {
  const { V, g, q } = ctx;
  const toLocal = (x, y, z) => {
    g.updateMatrixWorld(true);
    return g.worldToLocal(V(x, y, z));
  };
  // Default solver already tracks the opponent; redirect only story looks.
  if (q.i === 13) return { hero: toLocal(-2.4, 0.25, 0.4) };        // Milo spots the gumballs
  if (q.i === 27) return { hero: toLocal(4.27, 3.05, -1.31) };      // Milo spots the reflection
  if (q.i === 28 || q.i === 34) return { benteng: toLocal(4.27, 3.05, -1.31) }; // Bruno's greed
  if (q.i === 37) return { hero: toLocal(4.4, 1.1, -1.0) };         // Milo watches the plush drop
  return undefined;
}
