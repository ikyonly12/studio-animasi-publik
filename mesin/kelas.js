// Kelas badan: satu rangka, isi berbeda. tokoh[n].kelas = nama di bawah; tokoh[n].tubuh menimpa bidang yang perlu saja.
// tebal = kedalaman dan lebar umum, isiLengan/isiKaki = daging anggota, otot -1..1.3 = tonjolan delta, bisep, dada, sayap, betis,
// perut = lemak, naik/maju = letak bahu (turun dan ke depan = minder), leher = tebal leher, longgar = baju dibanding badan.
export const KELAS={
 ceking:{tubuh:{tebal:.75,bahu:.765,dada:.88,pinggang:.90,isiLengan:.84,isiKaki:.80,otot:-.65,naik:-.02,maju:.12,tangan:1.02,longgar:1.35},wajah:{leher:.72,rahang:.82,dagu:.8}},
 kurus:{tubuh:{tebal:.84,bahu:.88,dada:.94,pinggang:.95,isiLengan:.94,isiKaki:.90,otot:-.3,naik:.03,maju:.05,tangan:1.08,longgar:1.18},wajah:{leher:.84,rahang:.9,dagu:.88}},
 sedang:{tubuh:{tebal:.93,bahu:.95,dada:.98,pinggang:1.02,isiLengan:.95,isiKaki:.95,otot:.05,naik:.07,tangan:1.12},wajah:{leher:.94}},
 atletis:{tubuh:{tebal:.98,bahu:1.02,dada:1.03,pinggang:1.0,isiLengan:1.05,isiKaki:1,otot:.5},wajah:{leher:1.04}},
 kekar:{tubuh:{tebal:1.06,bahu:1.09,dada:1.08,pinggang:1.0,isiLengan:1.15,isiKaki:.97,otot:.85,naik:.10},wajah:{leher:1.18,rahang:1.08}},
 berotot:{tubuh:{tebal:1.15,bahu:1.15,dada:1.13,pinggang:1.0,isiLengan:1.24,isiKaki:.95,otot:1.2,naik:.12,tangan:1.24,longgar:.95},wajah:{leher:1.36,rahang:1.2,dagu:1.2}},
 gempal:{tubuh:{tebal:1.14,bahu:1.0,dada:1.04,pinggang:1.2,isiLengan:1.12,isiKaki:1.12,otot:-.1,perut:1,panggul:1.06},wajah:{leher:1.2,rahang:1.25,pipi:1.2}},
 gadis:{tubuh:{tebal:.82,bahu:.80,dada:.86,pinggang:.78,panggul:1.10,isiLengan:.84,isiKaki:.96,otot:-.5,naik:.0,tangan:.88,longgar:1.05},wajah:{leher:.68,rahang:.72,dagu:.62,hidung:.50,alis:.35,lebar:.97,moncong:.55,pipi:.8}}};
export const isiKelas=T=>{if(T.kelas&&!KELAS[T.kelas])throw Error('kelas badan tidak dikenal: '+T.kelas+'. Yang ada: '+Object.keys(KELAS).join(' '));return KELAS[T.kelas]||{}};
export const tubuhTokoh=T=>({...isiKelas(T).tubuh,...T.tubuh});
export const wajahTokoh=T=>({...isiKelas(T).wajah,...T.rupa?.wajah});
