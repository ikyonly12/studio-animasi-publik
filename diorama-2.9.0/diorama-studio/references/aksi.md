# Aksi: kosakata gerak

Satu baris di `SHOT` menggerakkan badan, kamera, butiran, guncangan, dan bunyinya sekaligus. Ini **kosakata, bukan urutan cerita**: pilih dari kata kerja di kalimat naskah yang sedang digambar. Hindari menulis `POSE` untuk hal yang sudah ada di sini.

```js
aksi: [[DETIK, 'GERAK', { siapa: 'PELAKU', ke: 'YANG_KENA', kata: 'KATA_KERJA_DI_KUTIP' }]]
//      detik KENANYA, dihitung dari awal shot. Ancang-ancangnya mulai sendiri sebelum itu.
```

| Aksi | Yang terjadi | Pilihan |
|---|---|---|
| **Berpindah** | | |
| `lari` | berlari sendiri | `arah`, atau `dari` dan `sampai` (x, atau [x, z]) |
| `lompat` | melayang lalu mendarat | `ke: [x, 0, z]`, `tinggi` |
| `panjat` | memanjat, tangan dan kaki bergantian | `naik`: satuan per detik |
| `renang` | menendang di dalam air | `naik`: satuan per detik, negatif = menyelam |
| `merangkak` | merangkak atau menyelinap rendah | `arah` |
| `tenggelam` | ditelan lumpur, air, atau pasir, tangan meraih ke atas | |
| `jatuh` | jatuh dari atas, atau ke jurang | `dari`: tinggi satuan; `ke: 'bawah'` |
| **Dengan tangan** | | |
| `dorong` | mendorong benda berat atau orang, langkahnya berat | `arah`, `ke` |
| `angkat` | korban dicengkeram dan diangkat | |
| `ayun` | menebas dengan benda di tangan | `hasil`: mental (senjatanya terpental), luka, tumbang |
| `seret` | menarik korban | `arah`: turun (dalam air), dalam, kiri, kanan |
| **Terhadap orang lain** | | |
| `peluk` | mendekat lalu memeluk `ke` | |
| `kejar` | `siapa` memburu `ke`, jaraknya menipis | `arah`: depan (ke kamera, bawaan portrait), kanan (bawaan landscape), kiri, dalam; `jarak` |
| `hantam` | satu pukulan | `hasil`: mundur, terlempar, tahan, tumbang; `gaya`: samping, atas, tubruk |
| `tarung` | saling cengkeram, tarik-menarik | `balas`: detik `ke` mulai menang |
| `tindih` | korban ditekan ke tanah, cakar terangkat | |
| **Yang dirasakan badan** | | |
| `gemetar` | takut di tempat | |
| `berlutut` | memohon, menyerah, berduka | |
| `sembunyi` | meringkuk, melindungi yang dipegang | |
| `menari` | melompat-lompat gembira | |
| `tumbang` | kalah dan roboh; yang besar mengguncang tanah | `arah` |
| `bangkit` | bangun lagi sesudah terbaring | |
| **Dunia dan kemunculan** | | |
| `muncul` | bangkit, matanya membuka terakhir | `dari`: bawah, belakang, atas; `butir`: salju, buih; `besar`: 1.5 |
| `terhempas` | bertahan lalu terseret angin, ombak, ledakan | `arah`, `butir` |
| `guncang` | tanah berguncang, semua limbung | |
| `ledak` | cahaya dan serpihan | `di`: nama atau [x, y, z] |
| `putus` | lengan monster lepas dan jatuh | hanya monster |
| `sembur` | butiran saja | `jenis`: kapas benang serpih batu debu buih gelembung percik bara daun koin bulu salju; `di`, `n` |

Pilihan umum: `lama` (detik), `kuat` (guncangan, bawaan 1), `bisu: true`.

Tidak ada geraknya di sini? Tulis `POSE` untuk gerak halus tangan dan kepala, atau pakai `letak` baru supaya dia berjalan ke sana. Hindari mengganti kejadian naskah dengan gerak yang kebetulan tersedia.

## Menyusunnya

- **Satu shot, satu sampai dua aksi, dua orang.** Aksi pertama paling cepat detik 0,5 supaya ancang-ancangnya terlihat.
- **Cerita tenang tidak butuh pukulan.** Memeluk, memanjat, berlutut, mendorong sudah kejadian. Cerita perang pun butuh diam di antaranya.
- **Tulis `reaksi` sesudah kejadian terbesar di shot itu**, minimal satu detik sebelum shot habis: `reaksi: [DETIK, 'SIAPA', 'yang terlihat di wajahnya']`. Kamera masuk ke wajahnya di take yang sama. Tidak mau? Tulis `ukuran: 'lebar'`.
- **Hindari mengulang gerak yang sama** tiga shot berturut-turut. Naskah yang bagus hampir tidak pernah memakai kata kerja yang sama tiga kali.
- **`kejar` dan `lari` mulai di detik 0 shot**: badannya sudah bergerak waktu gambarnya muncul. Di tengah shot dia akan meloncat ke titik awal larinya, dan itu ditolak.
- Dua orang yang berhadapan: x sekitar -1 dan 1, yang besar sedikit ke belakang (z -0,4). Mesin yang mendekatkan.
- Di dalam air: `letak` y sekitar 6, tempatnya `dalamAir: true`.
- Kamera dipilih mesin supaya semua wajah muat. Boleh ditimpa dengan `serong`, `sudut`, `lensa`, `ukuran`. Hindari `gerak` di shot beraksi.

## Lawan yang bukan manusia

Hanya kalau naskahnya punya. Lawan manusia ditulis sebagai `TOKOH` biasa; cuaca, api, atau banjir jadi `dunia`.

```js
TOKOH.LAWAN = monster({ bentuk: 'KERANGKA', warna: '#......', perut: '#......', mata: '#......', tepi: 'TEPI',
  ciri: [{ nama: 'NAMA_CIRI', karena: 'hubungannya dengan cerita', di: 'TEMPAT_CIRI', at: [X, Y, Z], lapis: [ /* gambar sendiri */ ] }, /* minimal dua */ ] });
```

`bentuk` cuma tulang dan cara bergeraknya. Pilih yang siluetnya paling dekat dengan naskah:

| Kerangka | Siluet dan geraknya |
|---|---|
| `raksasa` | berdiri, lengan panjang, mencakar |
| `ular` | melingkar, tanpa lengan, menyambar dengan kepala |
| `binatang` | berkaki empat, moncong, telinga |
| `burung` | badan telur, sayap sebagai tangan, paruh |
| `roh` | melayang, ujungnya sobek, jari panjang |
| `pohon` | akar sebagai kaki, ranting sebagai tangan, tajuk |
| `sosok` | tinggi ramping berjubah, seperti manusia yang salah |
| `laba` | badan rendah lebar, banyak kaki |

- `tepi`: bulu sisik batu daun licin. `mataJenis`: bulat celah sipit kosong banyak satu. `telinga`: tegak bundar kulai. Lainnya: `tanduk`, `ekor`, `sayap`, `rambut`, `mahkota`, `gading`, `tambal`, `kepala: [lebar, tinggi]`, `besarMata`, `besar`.
- **`ciri` wajib, minimal dua, digambar sendiri.** `di`: kepala muka badan punggung tanganA tanganB lenganA lenganB. Titik 0,0 badan = pinggulnya; kepala dan muka = tengah kepala. Hindari menutup mata.
- Dua lawan dalam satu film harus beda kerangka atau beda badannya jelas, kecuali naskahnya bilang mereka kembar.
- Warna badan hindari gelap pekat dan hindari sewarna dindingnya; mukanya sudah diberi lampu sendiri.

## Benda di tangan

```js
BENDA.NAMA = genggam([ /* lapisan yang digambar sendiri */ ], { sudut: DERAJAT, nyala: 0 });     // lalu pegang: { NAMA: 'PELAKU.A' }
```

Titik 0,0 = genggaman. `sudut` = miring istirahat, + ke kiri layar, supaya benda panjang tidak lewat di depan muka (yang panjang sekitar -15 sampai -50). Kepala tokoh sekitar 1,2 satuan; benda biasa 0,3 sampai 0,6, paling panjang 2,6. Hanya benda yang disebut naskah.
