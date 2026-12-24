import gaya from '../../styles/style-02/style.json';
import medan from '../../styles/style-02/lighting/medan.json';
import { SHOT } from './shot.js';
export const variants = {}; for (const n of Object.keys(SHOT)) variants[n] = { ...gaya, ...medan, shot: n };
// Pemeriksaan tokoh utuh: empat arah, dua pose, tanpa properti
for (const [q, a] of [['depan', 0], ['kanan', 90], ['belakang', 180], ['kiri', 270]]) for (const p of ['diam', 'aksi']) variants[`tokoh-${p}-${q}`] = { ...gaya, ...medan, shot: 'tokoh', pose: p, sudut: a };
