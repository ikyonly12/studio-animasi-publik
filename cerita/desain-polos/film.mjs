// Manekin polos: kelas badan tanpa baju atasan, untuk menilai anatomi
import{lembar}from'../desain/lembar.mjs';import{TAHAP}from'../desain/rupa.mjs';
const kulit=TAHAP[0].rupa;
export const isi=(a,L,ek='')=>L.map(k=>({nama:k.toUpperCase()+ek,kelas:k,arah:a,rupa:{...kulit,dasi:undefined,kaca:undefined,rambut:'acak',gayaRambut:undefined,seragam:{jaket:null,lenganKaos:'buntung',polos:1}},pose:s=>({tL:[.34,-2.3,.10],tR:[-.34,-2.3,.10]})}));
export default lembar('desain-polos',isi(0,['ceking','kurus','sedang','atletis','kekar','berotot','gempal']),{jarak:3.0});
