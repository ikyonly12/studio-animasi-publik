import test from 'node:test';
import assert from 'node:assert/strict';
import { lintasan, ikuti } from '../../engine/motion/lintasan.js';
import { direction, measure } from '../../tools/_r3.mjs';
import { sampling } from '../../tools/_misi.mjs';
const start = [0, 0, 0],
  path = lintasan(start, [{ move: 'sprint', to: [0, 0, 2] }, { move: 'hurdle', to: [1, 0.2, 3], top: 0.22 }, { move: 'rem' }]);
test('track is deterministic when frames arrive out of order', () => {
  const c = ikuti(path, { offset: [2, 1, 4] });
  const first = c.di(0.5);
  c.di(2);
  assert.deepEqual(first, c.di(0.5));
  for (let t = 0; t < path.lama; t += 0.02) assert.ok([...c.di(t).pos.toArray(), ...path.akar(t).toArray()].every(Number.isFinite));
});
for (const move of ['step', 'gap', 'drop'])
  test(move, () => {
    let r = lintasan(start, [{ move, to: [0, move === 'drop' ? -0.3 : 0.12, 0.85] }]);
    assert.ok(r.lama > 0 && Number.isFinite(r.akar(r.lama).y));
  });
for (const o of [
  { move: 'sprint', dt: 0 },
  { move: 'sprint', laju: -1 },
  { move: 'gap', to: [0, 0, 22] },
  { move: 'hurdle', top: 2, to: [0, 0, 1] },
  { move: 'step', to: [0, 3, 1] },
])
  test('reject ' + JSON.stringify(o), () => assert.throws(() => lintasan(start, [o])));
const T = { fps: 24, totalFrames: 1440, shots: ['a', 'b', 'c'].map((id, i) => ({ id, in: 480 * i, out: 480 * (i + 1) })) };
const M = {
  hero: 'a',
  route: T.shots.map(({ id }) => ({ shot: id, challenge: id + ' jembatan', decision: id + ' manuver', result: id + ' sampai' })),
  gaze: [],
};
const q = () =>
  Object.fromEntries(
    T.shots.map(({ id }) => [
      id,
      { proof: { a: { geo: id, view: id, active: 90, fast: 8, walk: 3, pattern: id, rise: 0.4, cam: 2, depth: 0.8 } } },
    ]),
  );
test('route with visible action', () => assert.deepEqual(direction(T, M, q()).issues, []));
for (const [k, v] of [
  ['geo', 'same'],
  ['pattern', 'repeat'],
  ['view', 'same'],
  ['active', 0],
  ['walk', 300],
  ['fast', 0],
])
  test('reject flat ' + k, () => {
    const f = q();
    for (let s of Object.values(f)) s.proof.a[k] = v;
    assert.ok(direction(T, M, f).issues.length);
  });
test('offscreen does not count', () =>
  assert.equal(measure([{ t: 0, muka: { a: { cam: [1, 1, 1], dunia: [0, 0, 0], layar: 0, aksi: 'sprint', laju: 4 } } }]).a.active, 0));
test('dialogue never held', () =>
  assert.equal(
    sampling({ ...T, lines: [{ in: 0, out: 40 }] }, { calm: ['a'] }, { a: { key: 1, actors: {} } }, { a: 1 })(T.shots[0], 15),
    15,
  ));
import { hentak } from '../../engine/camera/bidik.js';
test('contact has position and finite decay, shake supports both formats', () => {
  const c = path.contacts.find((x) => x.jenis === 'mendarat');
  assert.ok(c.p.isVector3 && path.response(c.t + 0.01).some((e) => e.energy > 0));
  assert.deepEqual(path.response(path.lama + 1), []);
  assert.deepEqual(hentak(c.t + 0.03, [c]), hentak(c.t + 0.03, [[c.t, c.kuat]]));
});
