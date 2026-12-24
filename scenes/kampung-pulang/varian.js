import gaya from '../../styles/style-02/style.json';
import dini from '../../styles/style-02/lighting/kampung-dini.json'; import pulang from '../../styles/style-02/lighting/pulang-dini.json';
import { SHOT } from './shot.js';
const L = { dini, pulang }; export const variants = {}; for (const [n, S] of Object.entries(SHOT)) variants[n] = { ...gaya, ...L[S.waktu], shot: n };
