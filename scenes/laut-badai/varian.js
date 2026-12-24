import gaya from '../../styles/style-02/style.json';
import badai from '../../styles/style-02/lighting/laut-badai.json'; import reda from '../../styles/style-02/lighting/laut-reda.json';
import { SHOT, campuran, isiEntri, namaVarian } from './shot.js';
const L = { badai, reda };
// Nama varian = nama shot, atau aksi@kamera untuk campuran. '-studio' memutar kamera ke sisi lain tanpa hujan, untuk memeriksa tubuh dan pegangan.
export const variants = {}; for (const [n, S] of Object.entries(SHOT)) { variants[n] = { ...gaya, ...L[S.cuaca], shot: n }; for (const k of Object.keys(SHOT)) if (k !== n) variants[namaVarian(n, k)] = { ...variants[n], kamera: k }; for (const [q, sudut] of [['kanan', 90], ['kiri', -90], ['belakang', 180], ['depan', 0]]) variants[`${n}-studio-${q}`] = { ...variants[n], studio: sudut }; }
export const berkasData = ['scenes/laut-badai/shot.js'], sidik = (v) => isiEntri(campuran(variants[v].shot, variants[v].kamera ?? variants[v].shot));
