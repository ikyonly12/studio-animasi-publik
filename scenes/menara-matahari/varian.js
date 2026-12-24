import gaya from '../../styles/style-02/style.json';
import menara from '../../styles/style-02/lighting/menara.json';
import { SHOT } from './shot.js';
export const variants = {}; for (const n of Object.keys(SHOT)) variants[n] = { ...gaya, ...menara, shot: n };
// Pemeriksaan tokoh utuh: empat arah, dua pose, tanpa properti
for (const [q, a] of [['depan', 0], ['kanan', 90], ['belakang', 180], ['kiri', 270]]) for (const p of ['diam', 'aksi']) variants[`tokoh-${p}-${q}`] = { ...gaya, ...menara, shot: 'tokoh', pose: p, sudut: a };
