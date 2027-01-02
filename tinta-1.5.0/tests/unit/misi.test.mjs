import test from 'node:test';
import assert from 'node:assert/strict';
import { audit, ringkas, sampling } from '../../tools/_misi.mjs';
const shots = ['a', 'b', 'c', 'd'].map((id, i) => ({ id, set: id, in: i * 360, out: i * 360 + 360 }));
const T = { shots, fps: 24, totalFrames: 1440 },
  keys = { a: 1, b: 2, c: 3, d: 4 };
const M = {
  hero: 'a',
  route: shots.slice(0, 3).map(({ id }) => ({ shot: id, challenge: 'pintu menutup', decision: 'lompat tinggi', result: 'lolos ke pasar' })),
  gaze: [{ shot: 'a', actor: 'a', target: 'b', mutual: true }],
  calm: ['a', 'd'],
};
const actor = (target, aksi) => ({ aksi, laju: aksi === 'sprint' ? 3 : 0, layar: 1, kedip: 1, tampak: 1, look: { target, error: 3 } });
const q = Object.fromEntries(
  shots.map(({ id }, i) => [
    id,
    ringkas(Array(10).fill({ muka: i === 3 ? {} : { a: actor('b', ['sprint', 'loncat', 'rem'][i]), b: actor('a', 'diam') } }), keys[id]),
  ]),
);
test('valid action route and stale rejection', () => {
  assert.deepEqual(audit(T, keys, M, q), []);
  assert.ok(audit(T, { ...keys, a: 0 }, M, q).length);
});
test('one set and missing mutual look rejected', () => {
  assert.ok(audit({ ...T, shots: shots.map((s) => ({ ...s, set: 'x' })) }, keys, M, q).length);
  assert.ok(audit(T, keys, { ...M, gaze: [{ ...M.gaze[0], target: 'z' }] }, q).length);
});
test('only calm holds, stale stays full', () => {
  let f = sampling(T, M, q, keys);
  assert.equal(f(shots[0], 15), 15);
  assert.equal(f(shots[3], 15), 12);
  assert.equal(sampling(T, M, q, {})(shots[3], 15), 15);
});
import { ringkasMata, periksaShot, periksaFilm, bedaTubuh } from '../../tools/_mata.mjs';
import { intiKalimat, mirip } from '../../engine/director/motivasi.js';
const TB = (o = {}) => ({
    tinggi: 1.4,
    gemuk: 0.47,
    kepala: 1.03,
    porsi: 0.148,
    rambut: 'bob+kuncir',
    pakaian: 'syal',
    umur: 'anak',
    ...o,
  }),
  RU = { lapis: 4, tepi: 0.35 };
const beda = TB({ tinggi: 1.9, gemuk: 0.3, rambut: 'pendek', umur: 'dewasa', pakaian: 'polos' }),
  mk = (o = {}) => ({ layar: 1, hadap: 0.9, tampak: 1, tinggi: 0.15, badan: 0.5, tubuh: TB(), ruang: RU, ...o });
const film = (h = {}, w = {}, r = {}) => {
  const q = {};
  const S = [300, 260, 330, 250, 310].map((n, i, a) => ({
    id: 's' + i,
    set: 'p' + (i % 3),
    in: a.slice(0, i).reduce((x, y) => x + y, 0),
    out: a.slice(0, i + 1).reduce((x, y) => x + y, 0),
  }));
  for (const s of S)
    q[s.id] = {
      mata: ringkasMata(
        Array.from({ length: 20 }, (_, i) => ({ t: i / 12, muka: { a: mk({ ...h, ...r }), b: mk({ tubuh: beda, ...w, ...r }) } })),
      ),
    };
  return [{ shots: S, fps: 24, totalFrames: 1450 }, { hero: 'a', puncak: 's2', route: [] }, q];
};
test('film yang baik lolos mata penonton', () => assert.deepEqual(periksaFilm(...film()).G, []));
test('kembar ganti cat, punggung, set kosong, dan tempat tanpa orang ditolak', () => {
  const ada = (f, r) =>
    assert.ok(
      periksaFilm(...f).G.some((x) => r.test(x)),
      String(r),
    );
  ada(film({}, { tubuh: TB() }), /kembar/);
  ada(film({ hadap: -0.8 }), /membelakangi/);
  ada(film({}, {}, { ruang: { lapis: 3, tepi: 0.2 } }), /kosong/);
  ada(film({}, { badan: 0 }), /berpenghuni/);
  const f = film();
  f[1].puncak = 'x';
  ada(f, /puncak/);
  const g = film();
  g[0].totalFrames = 1900;
  ada(g, /durasi/);
  const h = film();
  h[0].shots.forEach((s, i) => {
    s.in = i * 290;
    s.out = i * 290 + 290;
  });
  ada(h, /irama/);
});
test('pembicara tanpa muka atau terlalu kecil ditolak', () => {
  const U = (o) => Array.from({ length: 20 }, (_, i) => ({ t: i / 12, muka: { a: mk(o) } })),
    u = [{ id: 'l1', rig: 'a', dari: 0, sampai: 1.5 }],
    S = { motivasi: { camera: { on: 'a' } } };
  assert.deepEqual(periksaShot(S, ringkasMata(U({}), u)), []);
  assert.match(periksaShot(S, ringkasMata(U({ hadap: -0.5, tampak: 0 }), u))[0], /hanya terlihat/);
  assert.match(periksaShot(S, ringkasMata(U({ tinggi: 0.04, badan: 0.2 }), u))[0], /terlalu kecil/);
});
test('motivasi pabrikan dikenali walau id shot berbeda', () => {
  assert.ok(
    mirip(
      intiKalimat('Sudut ini memperlihatkan bukti utama s030 dan wajah yang bereaksi'),
      intiKalimat('Sudut ini memperlihatkan bukti utama s040 dan wajah yang bereaksi'),
    ) > 0.8,
  );
  assert.ok(
    mirip(
      intiKalimat('Kamera rendah supaya jurang di bawah jembatan terlihat'),
      intiKalimat('Muka June menutup jalan keluar di ujung lorong'),
    ) < 0.5,
  );
});
import { periksaPembedahan } from '../../engine/director/pembedahan.js';
test('teguran yang dipakai dua kali bukan persetujuan', () => {
  const p = (o) => ({ tanggal: '2027-01-02', kutipan: 'render full aja', ...o }),
    g = (j) =>
      periksaPembedahan(
        { episode: 'e' },
        {
          episode: 'e',
          persetujuan: { cerita: p({ kutipan: 'oke ceritanya' }), naskah: p({ kutipan: 'lanjut' }), still: p(j), animatic: p(j) },
        },
        { adegan: {} },
        { tahap: 'final' },
      ).filter((x) => x.kode === 'BELUM_DISETUJUI');
  assert.equal(g({}).length, 1);
  assert.equal(g({ jenis: 'massal' }).length, 0);
  assert.equal(g({ jenis: 'ngarang' }).length, 2);
});
