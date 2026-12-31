# Aksi: gerakan siap pakai

Satu baris di `SHOT` menggerakkan dua badan, kamera, butiran, guncangan, dan bunyinya sekaligus. Jangan menulis `POSE` untuk hal yang sudah ada di sini.

```js
aksi: [[0.7, 'hantam', { siapa: 'naga', ke: 'mira', hasil: 'terlempar' }], [2.2, 'bangkit', { siapa: 'mira' }]]
//      detik KENANYA, dihitung dari awal shot. Ancang-ancangnya mulai sendiri sebelum itu.
```

| Aksi | Yang terjadi | Pilihan |
|---|---|---|
| `kejar` | `siapa` memburu `ke`, jaraknya menipis | `arah`: depan (ke kamera, bawaan portrait), kanan (bawaan landscape), kiri, dalam; `jarak` |
| `lari` | berlari sendiri | `arah`, atau `dari` dan `sampai` (x, atau [x, z]) |
| `hantam` | satu pukulan | `hasil`: mundur, terlempar, tahan, tumbang |
| `ayun` | menebas dengan benda di tangan | `hasil`: mental (senjatanya terpental), luka, tumbang |
| `tarung` | saling cengkeram, tarik-menarik | `balas`: detik `ke` mulai menang |
| `seret` | menarik korban | `arah`: turun (dalam air), dalam, kiri, kanan |
| `tindih` | korban ditekan ke tanah, cakar terangkat | |
| `angkat` | korban dicengkeram dan diangkat | |
| `jatuh` | jatuh dari atas, atau ke jurang | `dari`: tinggi satuan; `ke: 'bawah'` |
| `tumbang` | kalah dan roboh; yang besar mengguncang tanah | `arah` |
| `bangkit` | bangun lagi sesudah terbaring | |
| `lompat` | melayang lalu mendarat | `ke: [x, 0, z]`, `tinggi` |
| `muncul` | bangkit, matanya membuka terakhir | `dari`: bawah, belakang, atas; `butir`: salju, buih; `besar`: 1.5 |
| `renang` | menendang di dalam air | `naik`: satuan per detik, negatif = menyelam |
| `putus` | lengan monster lepas dan jatuh | hanya monster |
| `gemetar` | takut di tempat | |
| `guncang` | tanah berguncang, semua limbung | |
| `ledak` | cahaya dan serpihan | `di`: nama atau [x, y, z] |
| `sembur` | butiran saja | `jenis`: kapas benang serpih batu debu buih gelembung percik bara daun koin bulu salju; `di`, `n` |

Pilihan umum: `lama` (detik), `kuat` (guncangan, bawaan 1), `bisu: true`.

## Menyusunnya

- **Satu shot, satu sampai dua aksi, dua orang.** Aksi pertama paling cepat detik 0,5 supaya ancang-ancangnya terlihat.
- **Tulis `reaksi` sesudah pukulan terakhir**, minimal satu detik sebelum shot habis: `reaksi: [2.3, 'mira', 'melihat tangannya kosong']`. Kamera masuk ke wajahnya di take yang sama. Tidak mau? Tulis `ukuran: 'lebar'`.
- **Naikkan, jangan ulangi.** Urutan yang terbukti: diburu, melawan, menang sebentar, dikejar ke tempat asing, diseret, senjata gagal, ditindih, menemukan cara lain, menang.
- **Tokoh utama harus kalah minimal sekali** di badannya, bukan di narasi: seret, tindih, angkat, jatuh, atau hantam.
- Letak awal dua petarung: x -1 dan 1, yang besar sedikit ke belakang (z -0,4). Mesin yang mendekatkan.
- Di dalam air: `letak` y sekitar 6, tempatnya `dalamAir: true`.
- Kamera, serong, dan lensa dipilih mesin supaya semua wajah muat. Boleh ditimpa dengan `serong`, `sudut`, `lensa`, `ukuran`. Jangan memakai `gerak` di shot beraksi.

## Lawan bertubuh besar

```js
TOKOH.naga = monster({ warna: '#4f7a5f', perut: '#c9b27a', mata: '#ffd84a', tepi: 'sisik', moncong: true, sayap: '#8a3f3a', tanduk: true, besar: 1.1 });
```

`tepi`: bulu sisik batu daun licin. Lainnya: `ekor`, `rambut`, `mahkota` (warna), `gading`, `tambal: [warna, warna]`, `kepala: [lebar, tinggi]`, `besarMata`, `seed`. Emosinya: marah lapar licik kaget takut sedih tekad gembira. **Warna badan jangan gelap pekat dan jangan sewarna dindingnya**; mukanya sudah diberi lampu sendiri.

Lawan tidak harus jahat atau hidup. Emas, banjir, api, dan salju bisa jadi badan (`scenes/raja-emas.js`), atau jadi dunia yang mendekat (`SHOT.dunia`).

## Senjata dan benda

`BENDA.pedang = benda('pedang')`. Ada: pedang pedangBesar tombak kapak palu obor lentera tongkat perisai tali bungkusan. Lalu `pegang: { pedang: 'mira.A' }`. Miringnya sudah diatur supaya tidak lewat di depan muka.
