// Empat suasana cahaya terukur. Film boleh menimpa bidang mana pun: cahaya:{dari:'malam',rim:[...]}
const MALAM={kunci:[-.55,.62,.72],gelapT:[.27,.30,.62],gelapK:[.52,.33,.52],terang:[1.0,.92,.98],terangK:[1.1,.98,.92],latarT:[.66,.72,1.08],kabut:[.065,.12,.36],tebalKabut:.012,rim:[.95,.22,.62],tepi:[.85,.45,-.5],langit:'malam'};
const HUJAN={...MALAM,kunci:[.6,.55,.7],gelapT:[.20,.27,.56],terang:[.86,.95,1.05],latarT:[.46,.60,.92],kabut:[.05,.12,.25],tebalKabut:.02,rim:[.15,.85,.95],tepi:[-.85,.4,-.5],langit:'hujan'};
const SENJA={kunci:[-.7,.42,.62],gelapT:[.42,.30,.62],gelapK:[.62,.38,.50],terang:[1.22,.92,.66],terangK:[1.24,.98,.76],latarT:[1.12,.80,.66],kabut:[.86,.36,.24],tebalKabut:.011,rim:[1.,.55,.18],tepi:[.8,.35,-.6],langit:'senja'};
const SIANG={kunci:[-.45,.80,.45],gelapT:[.46,.50,.78],gelapK:[.66,.50,.58],terang:[1.12,1.06,.94],terangK:[1.14,1.03,.92],latarT:[1.10,1.06,.98],kabut:[.55,.70,.84],tebalKabut:.007,rim:[.75,.80,.85],tepi:[.7,.55,-.5],langit:'siang'};
export const CAHAYA={malam:MALAM,hujan:HUJAN,senja:SENJA,siang:SIANG};
