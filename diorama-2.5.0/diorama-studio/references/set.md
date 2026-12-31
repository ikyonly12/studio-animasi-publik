# Set: merancang tempat milik cerita ini

Dunia terasa nyata kalau tiap tempat punya benda yang **cuma mungkin ada di cerita ini**, dan bendanya **ikut berubah** waktu sesuatu terjadi. Tempat jadi (`engine/latar.js`) boleh untuk singgah sebentar; mayoritas tempat harus rancangan sendiri. `cek.mjs` menghitungnya.

## Sebelum menulis kode: satu baris per tempat

| Tempat | Siapa pemiliknya, buktinya apa | Bentuk besar | Dua warna | Yang berubah, karena apa |
|---|---|---|---|---|
| balai | raja pemabuk: meja panjang, perisai rampasan | segitiga, balok melengkung | cokelat, emas | lampu padam satu per satu saat monster masuk |
| danau | monster: tulang mangsanya | garis tegak, karang di pinggir | biru, hijau | cahaya menjauh saat dia ditarik turun |

Dua tempat berturut-turut harus beda **bentuk besar DAN warna**: sempit lalu terbuka, hangat lalu dingin, tegak lalu mendatar. Kalau cuma beda cuaca, itu tempat yang sama.

## Kodenya

```js
TEMPAT.jembatan = (kit) => rancang(kit, { kunci: 'jembatan', langit: '#d98a68', suasana: 'senja', lantai: { bahan: 'kayu', c: '#8a5f3c' }, kabut: ['#e8b89a', 6],
  bagian: {
    tebing: { lapis: bahan(SILUET.gunung(5, 7, 4), 'batu', { c: '#7a5a6a' }), di: [[-4.6, -9, 1.1], [4.8, -10, 1.3]] },
    pintu:  { lapis: bahan(S.rrect(-0.7, 0, 1.4, 2.4, 0.04), 'kayu'), di: [[-2.2, -3.4]], serpih: '#a06c3f' },
    lampu:  { lapis: [...], api: [0, -1.4, 1], di: [[-1.2, -3, 1, { y: 6 }], [1.2, -3, 1, { y: 6 }]], gantung: true, nyala: { kuat: 1.8, jari: 6, y: 1.3 }, bertahap: 0.3 } } });
```

- **`bahan(bentuk, jenis, pilihan)`** mengisi serat, tepi, dan jahitannya. Jenis: kayu bata batu kain logam sisik daun air es bulu tulang anyam polos. Pilihan: `c`, `c2`, `aksen`, `bingkai` (warna pinggir), `lubang: [bentuk]` (pintu, jendela, mulut gua), `tambah` (lapisan di atasnya), `rebah` (serat mendatar), `jarak`, `nyala` 0 sampai 1.
- **`SILUET`**: papan menara atap busur gunung bukit batu tiang pohonMati stalaktit lambung, semuanya `(lebar, tinggi)`. Bentuk lain dari `engine/shapes.js`: `S.curve([[x, y], ...], true, 6)`, `S.rrect`, `S.ellipse`, `S.leaf`, `S.scallop`.
- **`di: [[x, z, skala, { y, balik, putar }]]`**. Satu bagian boleh dipasang berkali-kali.
- `lantai.bahan`: kayu tanah salju rumput batu pasir lumpur ubin es air. `jatuh: 'salju'`, `bintang: true`, `bulan: ['#f4efd4', x, y]`, `air: { z: [-12, -5] }` untuk ombak, `dalamAir: true` untuk bawah air.
- `bentuk: 'peti'` di tempat `lapis` meminjam satu benda dari `latar.js`.
- `lipat: true` hanya di tempat pertama film.

## Tiga lapis jarak, selalu

1. **Depan** (z 0,5 sampai 2): kecil dan di pinggir, x di luar 1,6: ujung gelagah, tiang pagar.
2. **Tengah** (z -1 sampai -6): dua sampai empat bagian yang jadi ciri tempat. Pasangan kiri kanan membingkai tokoh.
3. **Belakang** (z di bawah -9, `jauh: true`): satu bentuk besar yang pucat.

Format landscape melihat dua kali lebih lebar: isi x sampai -8 dan 8 di tengah dan belakang, jangan cuma di sekitar tokoh.

Lampu yang terlihat (`api`, `nyala`) di tiap tempat gelap. Tengah bingkai setinggi muka dibiarkan tenang.

## Dunia yang berubah

`dunia: { lampu: [0.9, 'mati'], pintu: [0.7, 'hancur'], langit: '#f0c8a0' }`. `[detik, 'keadaan']` = berubah di depan mata, dan itulah yang dihitung `cek.mjs`. Tanpa detik = sudah begitu sejak awal shot. Keadaannya menetap sampai diubah lagi, juga waktu tempatnya didatangi lagi.

Keadaan yang langsung ada untuk semua bagian: utuh nyala mati redup membara hilang terbuka miring roboh goyang terangkat tenggelam hancur terlempar terbakar membeku jadiEmas layu retak tumbuh. Buat sendiri: `keadaan: { separuh: { putarY: 50, nyala: 0.4 } }` (juga `geser`, `putar`, `skala`, `rebah`, `lempar: [samping, atas, putaran]`, `tint`, `serpih`). `bertahap: 0.3` membuat salinannya berubah satu per satu, dan itu hampir selalu lebih bagus.

Perubahan yang bagus selalu punya sebab di shot itu: pintu hancur karena monsternya masuk, lampu menyala lagi karena dia menang.
