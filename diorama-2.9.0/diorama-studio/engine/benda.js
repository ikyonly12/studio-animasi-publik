// BENDA DI TANGAN: bentuknya digambar dari naskah; di sini cuma cara memegangnya. Tidak ada katalog pedang atau obor: benda yang sama di dua cerita membuat dua film terasa satu.
// BENDA.nama = genggam([{ p: ..., c, c2, h, r }, ...], { sudut, nyala }). Titik 0,0 = genggaman. sudut = miring istirahat dalam derajat (+ ke kiri layar), supaya benda panjang tidak lewat di depan muka. nyala = 0 sampai 2 kalau bercahaya.
let no = 0;
export const genggam = (lapis, { sudut = 0, nyala = 0, ppu = 170 } = {}) => {
  if (!Array.isArray(lapis) || !lapis.length || lapis.some((l) => !l.p && !l.stroke))
    throw new Error('genggam: isi pertama = daftar lapisan { p, c, h, r } yang digambar sendiri');
  const k = 'genggam.' + no++;
  const xy = lapis.flatMap((l) => (l.p ? l.p.flat(Infinity) : [])),
    t = Math.max(...xy.map(Math.abs));
  if (t > 2.6)
    throw new Error(`genggam: bendanya sebesar ${t.toFixed(1)} satuan. Kepala tokoh sekitar 1,2; benda di tangan paling panjang 2,6`);
  return (kit) => {
    const m = kit.piece(k, lapis, { craft: { ppu } });
    m.userData.sudut = sudut;
    if (nyala) m.userData.nyala = nyala;
    return m;
  };
};
