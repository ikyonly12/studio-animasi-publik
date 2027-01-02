const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
export function measure(rows) {
  const map = {};
  for (const { muka, t } of rows)
    for (const [id, m] of Object.entries(muka)) {
      if (!m.dunia || !m.cam) continue;
      const a = (map[id] ??= { geo: m.geo, trace: [], moves: [], active: 0, fast: 0, visible: 0, bad: 0, looks: 0, walk: 0 });
      if (m.look && m.kedip > 0.35 && m.tampak >= 0.4) {
        a.looks++;
        if (!(m.look.error <= 10)) a.bad++;
      }
      if (m.layar < 0.25) continue;
      a.visible++;
      const kind = m.aksi ?? (m.laju > 0.3 ? 'jalan' : 'diam');
      if (kind === 'jalan') a.walk++;
      if (!['jalan', 'diam'].includes(kind)) a.active++;
      if (m.laju >= 2.2) a.fast++;
      if (a.moves.at(-1) !== kind) a.moves.push(kind);
      a.trace.push({ t, p: m.dunia, c: m.cam, l: m.lens });
    }
  for (const a of Object.values(map)) {
    let travel = 0,
      depth = 0,
      cam = 0,
      high = -Infinity,
      low = Infinity;
    for (const [i, x] of a.trace.entries()) {
      high = Math.max(high, x.p[1]);
      low = Math.min(low, x.p[1]);
      const y = a.trace[i - 1];
      if (!y || x.t - y.t > 0.2) continue;
      travel += dist(x.p, y.p);
      depth += Math.abs(x.p[2] - y.p[2]);
      cam += dist(x.c, y.c);
    }
    const mid = a.trace[Math.floor(a.trace.length / 2)];
    Object.assign(a, {
      travel,
      depth,
      cam,
      rise: a.trace.length ? high - low : 0,
      view: mid ? mid.c.map((v, i) => Math.round((v - mid.p[i]) * 2)).join(',') : '',
      pattern: a.moves.filter((m) => m !== 'diam').join('/'),
    });
    delete a.trace;
  }
  return map;
}
export function direction(T, M, Q) {
  const issues = [],
    notes = [],
    seen = new Set(),
    views = new Set(),
    patterns = new Set(),
    geo = new Set();
  const hero = M?.hero ?? 'kuas-arsy',
    route = new Set(Array.isArray(M?.route) ? M.route.map((x) => x?.shot) : []);
  let walk = 0,
    action = 0,
    fast = 0,
    depth = 0,
    rise = 0,
    track = 0;
  for (const s of T.shots) {
    for (const [id, x] of Object.entries(Q[s.id]?.proof ?? {}))
      if (id !== hero && x.looks >= 3 && x.bad > x.looks * 0.5)
        issues.push(s.id + ' ' + id + ' tidak melihat ke sasarannya; putar badannya atau ganti fokus');
    const a = Q[s.id]?.proof?.[hero];
    if (!a) {
      if (route.has(s.id)) issues.push(s.id + ' tidak ada ukuran hero');
      continue;
    }
    if (a.looks >= 3 && a.bad > a.looks * 0.35) issues.push(s.id + ' putar torso atau pindah target tatap');
    if (a.view) views.add(a.view);
    walk += a.walk;
    action += a.active;
    fast += a.fast;
    track += a.cam;
    rise = Math.max(rise, a.rise);
    depth += a.depth;
    if (!route.has(s.id)) continue;
    if (a.geo) geo.add(a.geo);
    if (a.pattern) patterns.add(a.pattern);
    if (a.active < Math.ceil(0.16 * T.fps)) issues.push(s.id + ' aksi terlalu singkat atau di luar gambar');
  }
  if (T.totalFrames >= 40 * T.fps) {
    for (const r of Array.isArray(M?.route) ? M.route : [])
      for (const field of ['challenge', 'decision', 'result']) {
        const v = String(r?.[field] ?? '')
          .toLowerCase()
          .replace(/[\d\W_]+/g, '');
        if (!v || seen.has(v)) issues.push(r?.shot + ' isi ' + field + ' spesifik per hambatan');
        seen.add(v);
      }
    if (geo.size < 3) issues.push('Geometri tiga panggung aksi belum terbukti. Bangun melalui S.set.');
    if (patterns.size < 2) issues.push('Variasikan urutan gerak Arsy');
    if (views.size < 3) issues.push('Sudut relatif kamera berulang');
    if (action * 2 < T.totalFrames * 0.1 || walk > action * 2 || fast < T.fps * 0.25)
      issues.push('Porsi aksi terlihat terlalu kecil atau dominan berjalan');
    if (depth < 0.8 && rise < 0.28) issues.push('Eksplorasi kedalaman atau elevasi belum terbaca');
    if (track < 1) notes.push('Tinjau motivasi kamera statis');
    if (!T.cues?.length) notes.push('Cek dampak langkah dan kontak pada mix eksternal');
    if (!(Array.isArray(M?.gaze) ? M.gaze : []).some((g) => g?.mutual))
      notes.push('Bila ada dialog, cek reverse shot dan tatapan timbal balik');
  }
  return {
    issues: [...new Set(issues)],
    notes,
    metrics: { geo: geo.size, patterns: patterns.size, views: views.size, walk, action, fast, depth, rise, track },
  };
}
