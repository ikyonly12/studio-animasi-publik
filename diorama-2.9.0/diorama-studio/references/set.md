# Set: merancang tempat milik cerita ini

Dunia terasa nyata kalau tiap tempat punya benda yang **cuma mungkin ada di cerita ini**, dan bendanya **ikut berubah** waktu sesuatu terjadi. Tidak ada tempat jadi di skill ini: setiap tempat penulis rancang dari naskah, dan `cek.mjs` menolak yang mirip film lain.

## Sebelum menulis kode: satu baris per tempat

| Tempat | Siapa pemiliknya, buktinya apa | Bentuk besar | Dua warna | Yang berubah, karena apa |
|---|---|---|---|---|
| | | | | |

Isi dari naskah dan temuan `tempat` di riset (bahan dinding, bentuk atap, tumbuhan, cuaca), bukan dari bayangan umum tentang "hutan" atau "istana". Hutan tempat orang mencari kayu, hutan tempat orang dibuang, dan hutan yang baru terbakar adalah tiga set yang berbeda. Tulis tiga benda pertama yang terpikir, **buang**, lalu tulis tiga berikutnya: yang pertama biasanya milik semua cerita.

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

## Kedalaman: diukur dari kamera film

`cek.mjs` melihat tiap tempat lewat kamera yang sungguh dipakai. Tempat **ditolak** kalau dari situ tidak ada yang lewat di depan tokoh, kurang dari dua macam benda di tengah, tidak ada bentuk besar yang jauh, atau jaraknya cuma satu dua tingkat. `node tools/kedalaman.mjs --scene X` mencetak isi tiap lapis.

Sebelum menaruh benda, jawab: **mata penonton masuk dari mana, berjalan ke mana, dan berhenti di apa?** Lalu pakai alatnya:

- `jalur: { c, titik: [[X, Z], ...], lebar }`: jalan, sungai kecil, atau karpet yang mengecil ke cakrawala. Garis yang menjauh adalah kedalaman yang paling cepat terbaca.
- `undak: [[Z, TINGGI, '#......'], ...]`: tanah bertingkat: sawah, lereng, tangga kuil, tebing. Benda di belakangnya ikut naik sendiri. Z paling dekat -0,8, tinggi sampai 4.
- **Ukuran yang mengecil**: benda yang sama dipasang tiga kali makin jauh dan makin kecil.
- **Saling menutup**: benda tengah menutupi sebagian benda jauh. Yang berdiri berjejer tanpa bersentuhan terbaca datar.
- **Udara**: makin jauh makin pucat dan makin dekat ke warna langit. `kabut` membantu.
- **Terang di dalam gelap**: satu sumber cahaya di tengah atau di belakang, bukan cuma di depan.

**Tidak membosankan** artinya tempat berikutnya mengejutkan. Dua tempat berturut-turut harus beda di minimal dua sifat: sempit atau terbuka, terang, warna langit, lantai, tanah datar atau bertingkat, ada air. Tanyakan juga: apa yang sedang terjadi di sini walau tokohnya pergi? Asap, ternak, jemuran, ombak. `ayun` dan `apung` membuatnya bergerak.

## Tiga lapis jarak, selalu

1. **Depan** (z 0,8 sampai 2): kecil dan di pinggir, x sekitar 1,1 sampai 1,7 (portrait; kalau terlalu ke luar, tidak terlihat kamera): sesuatu dari tempat itu sendiri.
2. **Tengah** (z -1 sampai -6): dua sampai empat bagian yang jadi ciri tempat. Pasangan kiri kanan membingkai tokoh.
3. **Belakang** (z di bawah -9, `jauh: true`): satu bentuk besar yang pucat.

Format landscape melihat dua kali lebih lebar: isi x sampai -8 dan 8 di tengah dan belakang, hindari cuma di sekitar tokoh.

Lampu yang terlihat (`api`, `nyala`) di tiap tempat gelap. Tengah bingkai setinggi muka dibiarkan tenang.

## Dunia yang berubah

`dunia: { NAMA_BAGIAN: [DETIK, 'KEADAAN'], langit: [DETIK, '#......'] }`. `[detik, 'keadaan']` = berubah di depan mata, dan itulah yang dihitung `cek.mjs`. Tanpa detik = sudah begitu sejak awal shot. Keadaannya menetap sampai diubah lagi, juga waktu tempatnya didatangi lagi.

Keadaan yang langsung ada untuk semua bagian: utuh nyala mati redup membara hilang terbuka miring roboh goyang terangkat tenggelam hancur terlempar terbakar membeku jadiEmas layu retak tumbuh. Buat sendiri: `keadaan: { separuh: { putarY: 50, nyala: 0.4 } }` (juga `geser`, `putar`, `skala`, `rebah`, `lempar: [samping, atas, putaran]`, `tint`, `serpih`). `bertahap: 0.3` membuat salinannya berubah satu per satu, dan itu hampir selalu lebih bagus.

Perubahan yang bagus selalu punya sebab di shot itu: tanyakan "karena siapa?" untuk tiap perubahan, dan jawabannya harus ada di `kutip` shot itu atau sebelumnya.
