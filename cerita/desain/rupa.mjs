// Tokoh utama: satu orang, lima babak. Yang TIDAK pernah berubah: seberkas rambut bandel, tahi lalat di bawah mata kiri, iris kuning madu, warna kulit dan rambut.
const TETAP={seed:21,warnaRambut:'#2c2233',alis:'#1f1626',kulit:'#cf9266'},MATA={lalat:[.128,.352],iris:'#7a4310',iris2:'#e09a30'},ant={antena:1};
const jatuh=(s,q={})=>({kL:[.36*s,0,.05,14,0],kR:[-.36*s,0,0,-14,0],...q});
export const TAHAP=[
 {nama:'CULUN',kelas:'ceking',arah:14,tubuh:{s:.87},raut:{dari:'takut',mulut:'gemetar',lid:[1.15,.95],ay:[.105,.066]},
  rupa:{...TETAP,rambut:'mangkuk',gayaRambut:ant,kaos:'#f4efe2',celana:'#4d5a72',sepatu:'#2a2630',dasi:'#5a6b8c',kaca:{r:.118,tebal:.017},seragam:{jaket:null,lenganKaos:'pendek',ujungLengan:-.62,kerahKemeja:1,dasi:1,masuk:1,celana:[.42,.38,.37,.27]},raut:{...MATA,ta:.018,ir:.033,lid:[1.15,.95]}},
  pose:s=>jatuh(s,{pel:[0,1.03,0],put:[5,0,0],dada:[15,0,0],kep:[2,-8,3],tL:[-.62,-1.62,.98],tR:[.60,-1.70,.92],sL:[1,-.2,-.5],sR:[-1,-.2,-.5],kL:[.24*s,0,.05,-6,0],kR:[-.24*s,0,0,6,0]})},
 {nama:'BANGKIT',kelas:'kurus',arah:12,tubuh:{s:.90},raut:{mulut:'geram',lid:[.62,1.0],ay:[.045,.09]},
  rupa:{...TETAP,rambut:'acak',gayaRambut:{...ant,poni:[72,92]},kaos:'#e9e0cc',celana:'#4d5a72',sepatu:'#2a2630',kaca:{r:.112,tebal:.015,plester:1},seragam:{jaket:null,lenganKaos:'pendek',ujungLengan:-.52,kerahKemeja:1,celana:[.40,.36,.34,.25]},raut:{...MATA,ta:.022,ir:.032,plester:1,darah:1,lid:[.62,1.0]}},
  pose:s=>jatuh(s,{put:[3,-6,2],dada:[9,-6,-3],kep:[-4,8,-3],tL:[.20,-2.42,.30],tR:[-.10,-2.30,.62],sR:[-.8,0,-.8],jL:'kepal',jR:'kepal'})},
 {nama:'LATIHAN',kelas:'atletis',arah:10,tubuh:{s:.925},raut:{mulut:'geram',lid:[.55,.88],ay:[.04,.088]},
  rupa:{...TETAP,rambut:'acak',gayaRambut:{...ant,naik:.26,liar:.4},kaos:'#5f6f8f',celana:'#39384c',sepatu:'#d9d2c2',ikat:'#d8433a',perban:1,seragam:{jaket:null,lenganKaos:'buntung',ketat:.8,celana:[.38,.33,.30,.21]},raut:{...MATA,ta:.026,ir:.031,plester:1,keringat:1,lid:[.55,.88]}},
  pose:s=>({pel:[0,1.0,0],put:[4,-16,0],dada:[6,-8,0],kep:[-4,20,0],tL:[-.18,-.62,1.12],tR:[.12,-.95,.86],sL:[.6,-1,-.1],sR:[-.6,-1,-.1],kL:[.48*s,0,.42*s,14,0],kR:[-.44*s,0,-.38*s,-30,0],jL:'kepal',jR:'kepal'})},
 {nama:'PETARUNG',kelas:'kekar',arah:10,tubuh:{s:.95},raut:{mulut:'seringai',lid:[.48,.80],ay:[.032,.086]},
  rupa:{...TETAP,rambut:'liar',gayaRambut:ant,kaos:'#f4efe2',warna:'#35406e',kerah:'#d8433a',celana:'#2e3040',sepatu:'#b8392f',perban:1,seragam:{jaket:'gakuran',buka:.95,lengan:'gulung',celana:[.38,.33,.31,.21]},raut:{...MATA,ta:.030,ir:.030,bekas:1,luka:0,lid:[.48,.80]}},
  pose:s=>jatuh(s,{kL:[.50*s,0,.06,18,0],kR:[-.50*s,0,0,-18,0],put:[1,-6,2],dada:[0,-6,-2],kep:[-2,10,-4],tL:[.30,-2.38,.12],tR:[-.26,-2.34,.26],jL:'kepal',jR:'kepal'})},
 {nama:'JAGOAN',kelas:'berotot',arah:8,tubuh:{s:.975},raut:{mulut:'datar',lid:[.50,.72],ay:[.036,.074]},
  rupa:{...TETAP,rambut:'jabrik',gayaRambut:{...ant,poni:[70,88],samping:106,blk:122,lebar:.088,tebal:.06,liar:.42,naik:.46},kaos:'#2a2733',warna:'#1f2238',kerah:'#c8372f',celana:'#1f2238',sepatu:'#201c28',seragam:{jaket:'gakuran',buka:1,panjang:-1.05,celana:[.38,.32,.30,.21]},raut:{...MATA,ta:.032,ir:.029,bekas:1,lid:[.50,.72]}},
  pose:s=>jatuh(s,{pel:[0,1.045,0],kL:[.52*s,0,.05,20,0],kR:[-.52*s,0,0,-20,0],put:[0,0,1],dada:[-4,0,-1],kep:[3,4,0],tL:[.32,-2.42,.10],tR:[-.32,-2.42,.10],jL:'santai',jR:'kepal'})}];
// kelas badan: orang yang sama persis, baju yang sama, hanya isi badannya yang berganti
const polos=k=>({nama:k.toUpperCase(),kelas:k,arah:12,tubuh:{s:k=='ceking'?.93:.95},raut:'tenang',rupa:{seed:5,rambut:'acak',warnaRambut:'#2b2436',alis:'#1f1828',kulit:'#c68a5e',kaos:'#e8e2d2',celana:'#46506a',sepatu:'#d8d0c0',seragam:{jaket:null,lenganKaos:'buntung',ketat:.9,celana:[.37,.32,.29,.20]},raut:{lid:[.6,.8],ta:.024}},pose:s=>jatuh(s,{kL:[.42*s,0,0,16,0],kR:[-.42*s,0,0,-16,0],tL:[.30,-2.42,.14],tR:[-.30,-2.42,.14],jL:'kepal',jR:'kepal'})});
export const KELASAN=['ceking','kurus','sedang','atletis','kekar','berotot','gempal'].map(polos);
const G={seed:33,warnaRambut:'#33232f',alis:'#3a2630',kulit:'#e0ac82',sepatu:'#3a2a34',kaos:'#f6f1e6',dasi:'#b8394a',rok:'#3f4a72',kaoskaki:'#f4eee0'},GM={bulu:1,ta:.010,ir:.038,h:.060,w:.076,lid:[.66,.86],iris:'#5a3a6a',iris2:'#c79ae0',bibir:'#d8505c'};
const gp=(s,q={})=>({pel:[0,1.04,0],put:[0,0,3],dada:[-1,0,-4],kep:[0,6,4],tL:[.16,-2.44,.16],tR:[-.10,-2.40,.26],kL:[.27*s,0,.10,10,0],kR:[-.27*s,0,0,-8,0],...q});
export const GADIS=[
 {nama:'LURUS',kelas:'gadis',arah:16,tubuh:{s:.87},raut:{mulut:'senyum',lid:[.66,.86],ay:[.088,.094]},rupa:{...G,rambut:'lurus',seragam:{jaket:null,lenganKaos:'pendek',ujungLengan:-.42,kerahKemeja:1,dasi:1,masuk:1,rok:.92},raut:GM},pose:s=>gp(s)},
 {nama:'KUNCIR',kelas:'gadis',arah:-20,tubuh:{s:.89},raut:{mulut:'datar',lid:[.52,.80],ay:[.070,.096]},rupa:{...G,rambut:'kuncir',warnaRambut:'#6b3a2c',alis:'#4a2820',warna:'#8a3444',rok:'#3a3a48',kaoskaki:'#2c2836',seragam:{jaket:'blazer',buka:.55,panjang:-.10,kerahKemeja:1,dasi:1,masuk:1,rok:.86,kaoskaki:.20},raut:{...GM,iris:'#7a4a1e',iris2:'#e8b060'}},pose:s=>gp(s,{kep:[0,-8,-3],tR:[-.30,-1.30,.30],sR:[-1,-.1,-.4],jR:'kepal'})},
 {nama:'SAMPING',kelas:'gadis',arah:82,tubuh:{s:.87},raut:{mulut:'datar',lid:[.66,.86],ay:[.088,.094]},rupa:{...G,rambut:'lurus',seragam:{jaket:null,lenganKaos:'pendek',ujungLengan:-.42,kerahKemeja:1,dasi:1,masuk:1,rok:.92},raut:GM},pose:s=>gp(s,{kep:[4,0,0]})},
 {nama:'BELAKANG',kelas:'gadis',arah:160,tubuh:{s:.89},raut:'tenang',rupa:{...G,rambut:'kuncir',warnaRambut:'#6b3a2c',alis:'#4a2820',warna:'#8a3444',rok:'#3a3a48',kaoskaki:'#2c2836',seragam:{jaket:'blazer',buka:.55,panjang:-.10,kerahKemeja:1,dasi:1,masuk:1,rok:.86,kaoskaki:.20},raut:GM},pose:s=>gp(s)}];
