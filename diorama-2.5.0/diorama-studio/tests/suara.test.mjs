// Jalur suara Phonon dengan mesin tiruan: yang diuji adalah alat kita, bukan mutu suara.
import { jalankanPython } from '../tools/lingkungan.mjs'; import test from 'node:test'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync, rmSync } from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const akar = path.resolve(import.meta.dirname, '..'), tmp = mkdtempSync(path.join(os.tmpdir(), 'suara-')), nama = `uji-suara-${process.pid}`, adegan = path.join(akar, 'scenes', nama + '.js'), json = path.join(akar, 'scenes', nama + '.suara.json');
writeFileSync(path.join(tmp, 'ptts.py'), `import numpy as np
class TTS:
    sample_rate = 24000
    def __init__(self, model, **k):
        if 'putus' in model: raise RuntimeError('download https://huggingface.co failed')
    def synth(self, teks, voice=None, seed=None):
        open(__file__ + '.log', 'a').write(f'{voice}|{seed}|{teks}\\n')
        t = np.arange(int(24000 * 0.06 * len(teks))) / 24000; return np.pad(0.3 * np.sin(2 * np.pi * 180 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 4 * t)), (0, 48000)).astype(np.float32)
`);
const tembolok = path.join(tmp, 'hub'), potret = path.join(tembolok, 'models--gradium--phonon-31m-en/snapshots/x'); mkdirSync(potret, { recursive: true }); writeFileSync(path.join(potret, 'model.q8.gguf'), ''); // seolah model sudah terunduh
writeFileSync(adegan, "export const meta = { bahasa: 'en', duration: 8 }; export const NASKAH = [['n1', 'narator', 0.5, 'One kettle, still warm.'], ['d1', 'damar', 4, 'Tea for you, Grandma!']];\n");
test.after(() => { rmSync(tmp, { recursive: true, force: true }); rmSync(adegan, { force: true }); rmSync(json, { force: true }); });
const py = (alat, ...a) => pyEnv({}, alat, ...a), pyEnv = (env, alat, ...a) => { const r = jalankanPython([path.join('tools', alat), ...a], { cwd: akar, encoding: 'utf8', env: { ...process.env, PYTHONPATH: tmp, HF_HUB_CACHE: tembolok, ...env } }); return { kode: r.status, teks: r.stdout + r.stderr }; };
test('Phonon: naskah Inggris jadi satu wav per baris, lalu trek dan bentuk mulut', () => {
  const vo = path.join(tmp, 'vo'); let r = py('phonon.py', '--scene', nama, '--lang', 'en', '--suara', 'narator=Easton,damar=Teddy,d1=Lottie@9', '--folder', vo); assert.equal(r.kode, 0, r.teks); assert.match(readFileSync(path.join(tmp, 'ptts.py.log'), 'utf8'), /Lottie\|9\|Tea for you/); assert.ok(existsSync(path.join(vo, 'n1.wav')) && existsSync(path.join(vo, 'd1.wav')));
  r = py('suara.py', '--scene', nama, '--folder', vo, '--out', tmp); assert.equal(r.kode, 0, r.teks); assert.ok(existsSync(path.join(tmp, nama + '-vo.wav'))); const d = JSON.parse(readFileSync(json, 'utf8')); assert.ok(d.n1.mulut.length > 3 && d.d1.dur > 0.5); });
test('Phonon: bahasa Indonesia, tokoh tanpa suara, dan model nonkomersial ditolak', () => {
  assert.match(py('phonon.py', '--contoh', 'Satu gelas, satu perahu, sampai ceretnya kosong.', '--lang', 'en').teks, /belum mendukung bahasa Indonesia/); assert.match(py('phonon.py', '--contoh', 'halo', '--lang', 'id').teks, /belum mendukung bahasa Indonesia/);
  assert.match(py('phonon.py', '--scene', nama, '--lang', 'en', '--suara', 'narator=Easton').teks, /Belum ada suara untuk: damar/); assert.match(py('phonon.py', '--contoh', 'Bonjour', '--lang', 'fr', '--model', 'hf://gradium/phonon-40m-fr').teks, /CC BY-NC/);
  const r = py('phonon.py', '--contoh', 'Hello there.', '--lang', 'en', '--model', '/putus-31m-en'); assert.notEqual(r.kode, 0); assert.match(r.teks, /huggingface\.co/); });
test('Phonon: hening di ujung tidak dihitung, nada terukur, dan ejaan ucapan hanya untuk mesin suara', () => {
  const r = py('phonon.py', '--contoh', 'Damar has tea.', '--suara', 'Lottie@8', '--lafal', 'Damar=Dahmar', '--out', path.join(tmp, 'c.wav')); assert.equal(r.kode, 0, r.teks);
  const [, d, hz] = r.teks.match(/([\d.]+) detik\s+nada (\d+) Hz/).map(Number); assert.ok(d > 0.8 && d < 1.1, `panjang ${d}`); assert.ok(Math.abs(hz - 180) < 6, `nada ${hz}`);
  assert.match(readFileSync(path.join(tmp, 'ptts.py.log'), 'utf8'), /Lottie\|8\|Dahmar has tea\./); });
test('Phonon: situs model yang diblokir dilaporkan cepat, dengan nama situsnya', () => {
  const mulai = Date.now(), r = pyEnv({ HF_HUB_CACHE: path.join(tmp, 'kosong'), HTTPS_PROXY: 'http://127.0.0.1:9', https_proxy: 'http://127.0.0.1:9', NO_PROXY: '', no_proxy: '' }, 'phonon.py', '--contoh', 'Hello there.', '--out', path.join(tmp, 'c.wav'));
  assert.notEqual(r.kode, 0); assert.match(r.teks, /cas-server\.xethub\.hf\.co/); assert.ok(Date.now() - mulai < 20000); });
