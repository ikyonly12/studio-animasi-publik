# Set: merancang tempat milik cerita ini

Dunia terasa nyata kalau tiap tempat punya benda yang **cuma mungkin ada di cerita ini**, dan bendanya **ikut berubah** waktu sesuatu terjadi. Tidak ada tempat jadi di skill ini: setiap tempat kamu rancang dari naskah, dan `cek.mjs` menolak yang mirip film lain.

## Sebelum menulis kode: satu baris per tempat

| Tempat | Siapa pemiliknya, buktinya apa | Bentuk besar | Dua warna | Yang berubah, karena apa |
|---|---|---|---|---|
| | | | | |

Isi dari naskah, bukan dari bayangan umum tentang "hutan" atau "istana". Hutan tempat orang mencari kayu, hutan tempat orang dibuang, dan hutan yang baru terbakar adalah tiga set yang berbeda. Tulis tiga benda pertama yang terpikir, **buang**, lalu tulis tiga berikutnya: yang pertama biasanya milik semua cerita.

Dua tempat berturut-turut harus beda **bentuk besar DAN warna**: sempit lalu terbuka, hangat lalu dingin, tegak lalu mendatar. Kalau cuma beda cuaca, itu tempat yang sama.

## Kodenya

```js
TEMPAT.NAMA = (kit) => rancang(kit, { kunci: 'NAMA', langit: '#......', suasana: 'SUASANA', lantai: { bahan: 'BAHAN', c: '#......' },
  bagian: {
    BENTUK_BESAR: { lapis: bahan(SILUET_ATAU_BENTUK_SENDIRI, 'BAHAN', { c: '#......' }), di: [[X, -10, SKALA]], jauh: true },
    CIRI_TEMPAT:  { lapis: bahan(BENTUK_SENDIRI, 'BAHAN'), di: [[X, -3]], serpih: '#......' },
    SUMBER_CAHAYA: { lapis: [ /* gambar sendiri */ ], api: [X, Y, BESAR], di: [[X, Z, 1, { y: TINGGI }]], gantung: true, nyala: { kuat: 1.8, jari: 6 }, bertahap: 0.3 } } });
```

Tiap bagian = daftar lapisan dari belakang ke depan: `{ p: bentuk, c, c2, h: tebal, r: lengkung tepi, glow, stroke: [{ p, w, c }] }`.

- **`bahan(bentuk, jenis, pilihan)`** mengisi serat, tepi, dan jahitannya. Jenis: kayu bata batu kain logam sisik daun air es bulu tulang anyam polos. Pilihan: `c`, `c2`, `aksen`, `bingkai` (warna pinggir), `lubang: [bentuk]` (pintu, jendela, mulut gua), `tambah` (lapisan di atasnya), `rebah` (serat mendatar), `jarak`, `nyala` 0 sampai 1.
- **`SILUET`**: papan menara atap busur gunung bukit batu tiang pohonMati stalaktit lambung, semuanya `(lebar, tinggi)`. Bentuk lain dari `engine/shapes.js`: `S.curve([[x, y], ...], true, 6)`, `S.rrect`, `S.ellipse`, `S.leaf`, `S.scallop`.
- **`di: [[x, z, skala, { y, balik, putar }]]`**. Satu bagian boleh dipasang berkali-kali.
- `lantai.bahan`: kayu tanah salju rumput batu pasir lumpur ubin es air. `jatuh`: salju hujan abu daun, `bintang: true`, `bulan: ['#f4efd4', x, y]`, `air: { z: [-12, -5] }` untuk ombak, `dalamAir: true` untuk bawah air.
- Benda yang meyakinkan punya dua sampai lima lapisan: badan, tepi atau ikatan, tanda pemakaian (tambalan, retak, noda, tali).
- `lipat: true` hanya di tempat pertama film.

## Tiga lapis jarak, selalu

1. **Depan** (z 0,5 sampai 2): kecil dan di pinggir, x di luar 1,6: sesuatu dari tempat itu sendiri.
2. **Tengah** (z -1 sampai -6): dua sampai empat bagian yang jadi ciri tempat. Pasangan kiri kanan membingkai tokoh.
3. **Belakang** (z di bawah -9, `jauh: true`): satu bentuk besar yang pucat.

Format landscape melihat dua kali lebih lebar: isi x sampai -8 dan 8 di tengah dan belakang, jangan cuma di sekitar tokoh.

Lampu yang terlihat (`api`, `nyala`) di tiap tempat gelap. Tengah bingkai setinggi muka dibiarkan tenang.

## Dunia yang berubah

`dunia: { NAMA_BAGIAN: [DETIK, 'KEADAAN'], langit: [DETIK, '#......'] }`. `[detik, 'keadaan']` = berubah di depan mata, dan itulah yang dihitung `cek.mjs`. Tanpa detik = sudah begitu sejak awal shot. Keadaannya menetap sampai diubah lagi, juga waktu tempatnya didatangi lagi.

Keadaan yang langsung ada untuk semua bagian: utuh nyala mati redup membara hilang terbuka miring roboh goyang terangkat tenggelam hancur terlempar terbakar membeku jadiEmas layu retak tumbuh. Buat sendiri: `keadaan: { separuh: { putarY: 50, nyala: 0.4 } }` (juga `geser`, `putar`, `skala`, `rebah`, `lempar: [samping, atas, putaran]`, `tint`, `serpih`). `bertahap: 0.3` membuat salinannya berubah satu per satu, dan itu hampir selalu lebih bagus.

Perubahan yang bagus selalu punya sebab di shot itu: tanyakan "karena siapa?" untuk tiap perubahan, dan jawabannya harus ada di `kutip` shot itu atau sebelumnya.
