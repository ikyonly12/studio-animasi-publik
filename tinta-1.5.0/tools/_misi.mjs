// Store counts, never raw meshes or frame bitmaps.
export function ringkas(U, key) {
  const actors = {},
    streak = {};
  for (const { muka } of U) {
    const active = new Set();
    for (const [id, m] of Object.entries(muka)) {
      const a = (actors[id] ??= { moves: {}, looks: {}, fast: 0 });
      if (m.aksi) a.moves[m.aksi] = (a.moves[m.aksi] ?? 0) + 1;
      if (m.laju >= 2.2 && m.layar > 0.2) a.fast++;
      const good = (x) => x?.kedip > 0.35 && x.tampak >= 0.4 && Number.isFinite(x.look?.error) && x.look.error <= 10;
      if (!good(m)) continue;
      const target = m.look.target,
        b = muka[target];
      for (const name of [target, ...(good(b) && b.look.target === id ? [target + '@pair'] : [])]) {
        const k = id + '>' + name;
        active.add(k);
        streak[k] = (streak[k] ?? 0) + 1;
        a.looks[name] = Math.max(a.looks[name] ?? 0, streak[k]);
      }
    }
    for (const k of Object.keys(streak)) if (!active.has(k)) streak[k] = 0;
  }
  return { key, actors };
}
export function audit(T, k, M, q) {
  if (!Array.isArray(M?.route) || !Array.isArray(M?.gaze)) return ['Lengkapi misi.json sebelum final. Lihat docs/AKSI.md'];
  const G = [],
    shots = new Map(T.shots.map((s) => [s.id, s])),
    hero = M.hero ?? 'kuas-arsy',
    sets = new Map(),
    moves = new Set(),
    min = Math.ceil(T.fps * 0.12);
  let fast = 0,
    prev = -1;
  for (const s of T.shots) {
    if (q[s.id]?.key !== k[s.id]) G.push(s.id + ' QC basi atau belum ada');
    sets.set(s.set, (sets.get(s.set) ?? 0) + s.out - s.in);
  }
  const visited = new Set();
  for (const r of M.route) {
    const s = shots.get(r?.shot),
      a = q[r?.shot]?.actors?.[hero];
    if (
      !s ||
      s.in <= prev ||
      !a ||
      !['challenge', 'decision', 'result'].every((x) => typeof r[x] === 'string' && r[x].trim().length >= 8)
    ) {
      G.push('Periksa urutan, tokoh dan sebab akibat ' + r?.shot);
      continue;
    }
    prev = s.in;
    const acts = Object.keys(a.moves).filter((x) => !['diam', 'jalan'].includes(x) && a.moves[x] >= 2);
    if (!acts.length) {
      G.push(s.id + ' tidak ada aksi terukur');
      continue;
    }
    acts.forEach((x) => moves.add(x));
    fast += a.fast;
    if (sets.get(s.set) >= T.fps * 2) visited.add(s.set);
  }
  if (visited.size < 3 || Math.max(...sets.values()) > 0.7 * T.totalFrames)
    G.push('Butuh tiga set aktif minimal 2 detik per set, maksimum 70% satu set');
  if (moves.size < 3 || fast < T.fps * 0.25) G.push('Butuh tiga jenis aksi dan minimal 0,5 detik laju terlihat pada shot rute');
  if (!M.gaze.some((g) => g?.actor === hero && g.target !== 'kamera')) G.push('Tujuan pandang Arsy belum ada');
  for (const g of M.gaze) {
    const name = g?.target + (g?.mutual ? '@pair' : '');
    if (!shots.has(g?.shot) || !(q[g.shot]?.actors?.[g.actor]?.looks?.[name] >= min)) G.push(g?.shot + ' tatap tidak terbaca ' + name);
  }
  return G;
}
export function sampling(T, M, q, keys) {
  const full = new Set([...(M.route ?? []), ...(M.gaze ?? [])].map((r) => r.shot));
  for (const [i, s] of T.shots.entries()) {
    const a = q[s.id];
    if (
      T.lines?.some((l) => l.in < s.out && l.out > s.in) ||
      (a?.proof && Object.values(a.proof).some((p) => p.cam > 0.12 || p.travel > 0.2))
    )
      full.add(s.id);
    if (s.masuk) {
      full.add(s.id);
      full.add(T.shots[i - 1]?.id);
    }
    if (
      !M.calm?.includes(s.id) ||
      !a ||
      a.key !== keys[s.id] ||
      s.ekspresi?.length > 1 ||
      s.tatapan?.length ||
      Object.values(a.actors).some((x) => x.fast || Object.keys(x.moves).some((y) => y !== 'diam') || Object.keys(x.looks).length)
    )
      full.add(s.id);
  }
  return (s, f) => {
    if (full.has(s.id) || f < 0 || f >= s.out - s.in - 2 || f < 2) return f;
    const events = Object.values(s.titik ?? {});
    const floor = f - (f % 4);
    return events.some((g) => g - s.in >= floor - 2 && g - s.in < floor + 6) ? f : floor;
  };
}
