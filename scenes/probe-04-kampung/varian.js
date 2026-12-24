import gaya from '../../styles/style-02/style.json';
import malam from '../../styles/style-02/lighting/kampung-malam.json'; import dini from '../../styles/style-02/lighting/kampung-dini.json'; import pagi from '../../styles/style-02/lighting/kampung-pagi.json'; import siang from '../../styles/style-02/lighting/kampung-siang.json'; import senja from '../../styles/style-02/lighting/kampung-senja.json';
import { SHOT } from './shot.js';
const W = { malam, dini, pagi, siang, senja }, polos = { kabut: false, hujan: false, basah: false, pantulan: false };
// Nama varian: <waktu>-<shot>[-hujan|-polos|-tanpakabut|-tanpapantulan]. Contoh: malam-tinggi, senja-mata, malam-warung-hujan
export const variants = {};
for (const [w, L] of Object.entries(W)) for (const s of Object.keys(SHOT)) { const d = { ...gaya, ...L, shot: s, waktu: w, efek: { kabut: true, pantulan: true, hujan: false, basah: false } }; const n = `${w}-${s}`; variants[n] = d;
  variants[n + '-hujan'] = { ...d, efek: { ...d.efek, hujan: true, basah: true } }; variants[n + '-polos'] = { ...d, efek: polos }; variants[n + '-tanpakabut'] = { ...d, efek: { ...d.efek, kabut: false } }; variants[n + '-tanpapantulan'] = { ...d, efek: { ...d.efek, pantulan: false } }; }
