// Tiga arah gaya. Mesin sama; yang berubah hanya bahan, palet, dan cahaya.
const PAL = { skin: '#e0a26c', skin2: '#cd8856', leaf: '#6f9a3c', leaf2: '#4d7630', teal: '#2c7f86', teal2: '#1d5c68', terra: '#c4532f', terra2: '#99391f', mustard: '#e0a531', cream: '#f3dfb4', plum: '#46263a', wood: '#a06a3a', wood2: '#73431f', roof: '#b9472c', roof2: '#8e2f1f', wall: '#ecd3a0', grass: '#a9b45c', grass2: '#8fa24a', path: '#e2c48c', water: '#3b8f93', ink: '#6b4a35', paper: '#eee0c2', glow: '#ffdf8a', sky: '#f0dfb8', sky2: '#d9c79c', hill: '#86a05a', hill2: '#5f8156', night: '#33416b' };
const DAY = {}; 
const DUSK = { key: ['#ffbd7a', 2.1], dir: [-0.7, 0.5, 0.62], leak: '#75507a', fill: ['#ffd9b4', 0.5], rim: ['#ffc98a', 1.0], sky: ['#b7a6cf', 0.7], ground: ['#b8785c', 0.6], haze: '#e0a37e', exp: 0.86, vig: 0.42, hi: [1.05, 0.98, 0.9], lo: [0.98, 0.9, 1.0], aoTint: '#40203a' };
const NIGHT = { key: ['#8fa6e8', 0.62], dir: [0.5, 0.8, 0.35], leak: '#2c3466', fill: ['#aab4de', 0.72], rim: ['#a9c0ff', 1.9], sky: ['#7684bd', 0.5], ground: ['#4a4478', 0.34], haze: '#2a3260', hazeP: [16, 0.03, 0.7], exp: 1.1, vig: 0.5, bloom: 0.7, bloomTh: 0.6, con: 0.25, hi: [1.04, 1.0, 0.92], lo: [0.9, 0.92, 1.1], aoTint: '#14102c' };
const full = (l, s) => ({ ...s, ...l });
import { LOOK } from './render.js';
const mk = (id, name, craft, pal, base, moods = {}) => { const b = { ...LOOK, ...base }; return { id, name, craft, pal: { ...PAL, ...pal }, orn: craft.orn ?? 0, looks: { siang: full({ ...DAY, ...moods.siang }, b), senja: full({ ...DUSK, ...moods.senja }, b), malam: full({ ...NIGHT, ...moods.malam }, b) } }; };
export const STYLES = {
  // A: gabungan utama. Bahan video 2, dunia video 3, cahaya video 1.
  jahit: mk('jahit', 'Kain jahit', { orn: 1 }, {}, {}),
  // B: bentuk lebih datar, ornamen cetak rapat, warna lebih berani. Condong ke video 3.
  cetak: mk('cetak', 'Kertas cetak', { orn: 2, puff: 0.32, cut: 0.005, edgeW: 0.026, lipW: 0.014, lipK: 0.5, burn: 0.2, mottle: 0.09, drop: 0.4 }, { grass: '#a9b750', grass2: '#8aa244', terra: '#d5382a', terra2: '#a92620', teal: '#2b5a94', teal2: '#1c4070', mustard: '#f2b22c', roof: '#d23a28', roof2: '#a12820', wall: '#f7e3ad', leaf: '#3f8a3a', leaf2: '#23602f' }, { fibN: 0.2, fibV: 0.2, relief: 0.8, sat: 0.95, con: 0.24 }),
  // C: siluet sama, cahaya rendah dan kontras, serat kasar. Condong ke video 1.
  lakon: mk('lakon', 'Lakon malam', { orn: 1, puff: 1.25, cut: 0.02, burn: 0.55, mottle: 0.26, lipK: 0.95 }, { skin: '#cf8650', teal: '#2f6f62', teal2: '#1f4b45', grass: '#7f8a4c', grass2: '#66753f', wall: '#cfa56c' }, { fibN: 0.62, fibV: 0.5, relief: 1.4, key: ['#ffb066', 1.7], dir: [-0.8, 0.45, 0.35], fill: ['#ffcf9a', 0.55], sky: ['#6f6f86', 0.3], ground: ['#a35a2e', 0.32], leak: '#4b2a30', vig: 0.6, con: 0.38, exp: 0.92, bloom: 0.7, bloomTh: 0.75, hi: [1.06, 0.98, 0.86], lo: [0.95, 0.88, 0.92], haze: '#8a5a3a' }, { senja: { fill: ['#ffc18a', 0.5], key: ['#ff9d54', 1.35], sky: ['#5c4f78', 0.34], exp: 0.94, vig: 0.62 } }),
};
