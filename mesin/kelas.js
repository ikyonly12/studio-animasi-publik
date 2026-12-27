// Kelas badan: satu rangka, isi berbeda. tokoh[n].kelas = nama di bawah; tokoh[n].tubuh menimpa bidang yang perlu saja.
// tebal = kedalaman dan lebar umum, isiLengan/isiKaki = daging anggota, otot -1..1.3 = tonjolan delta, bisep, dada, sayap, betis,
// perut = lemak, naik/maju = letak bahu (turun dan ke depan = minder), leher = tebal leher, longgar = baju dibanding badan.
export const KELAS={
 ceking:{tubuh:{kepala:1.09,tebal:.84,bahu:.78,dada:.90,pinggang:.92,isiLengan:.90,isiKaki:.88,otot:-.7,naik:-.05,maju:.10,tangan:1.02,longgar:1.35},wajah:{leher:.78,rahang:.82,dagu:.8}},
 kurus:{tubuh:{kepala:1.08,tebal:.92,bahu:.86,dada:.96,pinggang:.95,isiLengan:.95,isiKaki:.95,otot:-.25,naik:-.01,maju:.03,tangan:1.07,longgar:1.18},wajah:{leher:.9,rahang:.9,dagu:.88}},
 sedang:{tubuh:{kepala:1.07,tebal:1.0,bahu:.93,dada:1.0,pinggang:.98,isiLengan:1.02,isiKaki:1,otot:.15,naik:-.01,tangan:1.12},wajah:{leher:1.0}},
 atletis:{tubuh:{kepala:1.06,tebal:1.04,bahu:1.0,dada:1.05,pinggang:.95,isiLengan:1.08,isiKaki:1.03,otot:.55,naik:-.02},wajah:{leher:1.1}},
 kekar:{tubuh:{kepala:1.06,tebal:1.10,bahu:1.06,dada:1.09,pinggang:.95,isiLengan:1.13,isiKaki:1.03,otot:.9,naik:-.03},wajah:{leher:1.24,rahang:1.08}},
 berotot:{tubuh:{kepala:1.06,tebal:1.17,bahu:1.11,dada:1.12,pinggang:.96,isiLengan:1.13,isiKaki:1.03,otot:1.25,naik:-.04,tangan:1.24,longgar:.95},wajah:{leher:1.42,rahang:1.2,dagu:1.2}},
 gempal:{tubuh:{kepala:1.09,tebal:1.17,bahu:.97,dada:1.05,pinggang:1.16,isiLengan:1.08,isiKaki:1.06,otot:-.1,perut:1,naik:.01,panggul:1.05},wajah:{leher:1.25,rahang:1.25,pipi:1.2}},
 gadis:{tubuh:{kepala:1.09,tebal:.88,bahu:.70,dada:.84,pinggang:.80,panggul:1.08,isiLengan:.82,isiKaki:.98,otot:-.35,naik:-.02,tangan:.90,longgar:1.05},wajah:{leher:.72,rahang:.72,dagu:.62,hidung:.50,alis:.35,lebar:.97,moncong:.55,pipi:1}}};
export const isiKelas=T=>{if(T.kelas&&!KELAS[T.kelas])throw Error('kelas badan tidak dikenal: '+T.kelas+'. Yang ada: '+Object.keys(KELAS).join(' '));return KELAS[T.kelas]||{}};
export const tubuhTokoh=T=>({...isiKelas(T).tubuh,...T.tubuh});
export const wajahTokoh=T=>({...isiKelas(T).wajah,...T.rupa?.wajah});
