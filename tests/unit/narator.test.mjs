// Narator: suara tanpa tokoh di layar. Mulut siapa pun tetap diam, letak suara di tengah, dan waktu shot tetap mengikuti ucapan.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { muatRegistry } from '../../engine/director/registry.js'; import { kompilasi, validasi, SR } from '../../engine/director/sutradara.js';
const reg = await muatRegistry(), dasar = JSON.parse(fs.readFileSync(new URL('../fixtures/dialog.json', import.meta.url))), N = 60;
function siap() { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-')), s = path.join(d, 'audio/selected'), n = N * 1600, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  fs.mkdirSync(s, { recursive: true }); fs.writeFileSync(path.join(s, 'l01.wav'), b); fs.writeFileSync(path.join(s, 'l01.json'), JSON.stringify({ mulut: { fps: 30, frames: N, kunci: ['up', 'dn'], nilai: Array.from({ length: N }, () => [0.01, 0.01]), mutu: 'fonem' } })); return d; }
const bernarasi = () => { const e = structuredClone(dasar); e.cast.push({ id: 'narator', role: 'narrator' }); e.lines[0].speaker = 'narator'; return e; }, kode = (e) => validasi(e, reg).map((g) => g.kode);
test('narator tanpa rig diterima, mulut tokoh diam, suara di tengah, lama shot sama', () => {
  const f = siap(), A = kompilasi(structuredClone(dasar), reg, { folder: f }), B = kompilasi(bernarasi(), reg, { folder: f });
  assert.ok(A.shots[0].timpa.ucapan?.length, 'pembanding: tokoh yang bicara harus menggerakkan mulut'); assert.equal(B.shots[0].timpa.ucapan, undefined);
  assert.equal(B.lines[0].diLuar, true); assert.equal(B.lines[1].diLuar, false); assert.equal(B.lines[0].pan, 0); assert.equal(B.totalFrames, A.totalFrames); assert.equal(B.shots[0].out, A.shots[0].out); });
test('tokoh yang terlihat boleh bernarasi lewat voiceOver', () => {
  const e = structuredClone(dasar); e.lines[0].voiceOver = true; const T = kompilasi(e, reg, { folder: siap() }); assert.equal(T.shots[0].timpa.ucapan, undefined); assert.equal(T.lines[0].pan, 0); assert.equal(T.lines[0].speaker, 'penjaga'); });
test('isian narator yang janggal ditolak dengan alasan', () => {
  let e = bernarasi(); e.cast[1].rig = 'keeper'; assert.deepEqual(kode(e), ['PERAN_TAK_DIKENAL']);
  e = bernarasi(); e.cast[1].role = 'dalang'; assert.ok(kode(e).includes('PERAN_TAK_DIKENAL'));
  e = structuredClone(dasar); delete e.cast[0].rig; assert.ok(kode(e).includes('RIG_TAK_DIKENAL'), 'tokoh tanpa rig tetap ditolak');
  e = structuredClone(dasar); e.lines[0].voiceOver = 'ya'; assert.deepEqual(kode(e), ['SATUAN']); });
