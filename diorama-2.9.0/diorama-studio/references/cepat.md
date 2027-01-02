# Jalur cepat

Satu halaman ini cukup untuk menulis film baru sampai papan gambarnya. Berkas lain dibuka **hanya** di tahap yang menyebutnya, dan hanya bagian yang disebut. **Baca `references/dari-naskah.md` lebih dulu**: di situ cara mengubah kalimat jadi gambar. Tidak ada film contoh untuk ditiru, dan film yang mirip film lain ditolak.

## Urutan dan titik berhenti

| Tahap | Kerjakan | Berhenti kalau |
|---|---|---|
| 0. Riset | `references/riset-kisah.md`. Cari dan **baca** kisah aslinya, tulis `scenes/X.riset.md`: sumber, temuan, dan bedanya dari naskah. Belum merancang apa pun | tiga sumber, sepuluh temuan, semua segi terisi |
| 1. Cerita | simpan naskah pembuat film, lalu `node tools/baru.mjs --scene X --format portrait --tokoh A,B --tempat P,Q,P --naskah berkas.txt`. Tabel bedah kalimat dan lembar rancangan dari `references/dari-naskah.md`. Isi `CERITA0`, `PEMBUKA.masalah`, `ASAL`, `RISET`, dan `SHOT` sekali jalan **lengkap dengan `kutip`, `aksi`, dan `dunia`**, lalu `node tools/cek.mjs --scene X` | tertulis `BERHENTI`. Baca tabel KESESUAIAN dan tabel SEBAB DAN AKIBAT baris demi baris, lalu sesudah naskahnya disetujui `node tools/status.mjs --scene X --setuju naskah` |
| 2. Papan kasar | `node tools/lembar.mjs --scene X --per-shot 1 --size 270x480`. Sudah ada gambarnya tanpa menulis kode: kamera, emosi, mulut, dan subtitle dari kartu, tempatnya masih kardus | susunan dan ukuran shot sudah benar. Ubah angka di `SHOT` dan `LETAK`, bukan kamera |
| 3. Gambar | `references/tokoh.md`, lalu `references/set.md`. Isi **semua** `TOKOH` bersamaan dan lihat berjejer, lalu `TEMPAT` satu per satu, lalu `BENDA`, lalu `POSE`. Satu bagian selesai, render lembarnya, lihat, baru lanjut | `node tools/cek.mjs --scene X --tahap gambar` tertulis `BERHENTI`, lembar gambarnya sudah dibuka, dan `node tools/sebab.mjs --scene X --gambar` sudah dilihat |
| 4. Nilai | `references/mutu.md`: lembar gambar dengan teks ditutup, lalu render kecil (`node tools/cicil.mjs --scene X --size 270x480`) dan **tonton geraknya** | bisa menyebut tiga hal terlemah, dan ketiganya sudah dibetulkan |
| 5. Poles | tiga putaran `references/mata.md`. Tiap putaran: tiga sampai lima cacat **terbesar** saja, dibetulkan dalam satu sunting | tiga putaran selesai. Sisa cacat kecil dilaporkan ke pembuat film, bukan dikejar |
| 6. Bunyi | `references/audio.md`, `node tools/bunyi.mjs --scene X` | shot bisu tinggal yang disengaja |

## Supaya tidak lama

- **Tulis seluruh `SHOT` dalam satu sunting**, hindari satu shot satu sunting. Berkasnya cukup dibaca sekali.
- **Betulkan semua baris `GAGAL` sekaligus**, baru jalankan `cek.mjs` lagi. `saran` tidak wajib.
- **Detik tidak pernah dihitung tangan.** Semua angka di satu blok dihitung dari awal shot itu. Mengubah `lama` menggeser sisanya.
- **Hindari menulis tabel dua kali.** `ADEGAN`, `ALUR`, `KARTU`, `PINDAH`, `NASKAH`, dan `CUE` diturunkan dari `SHOT`.
- `npm run doctor` cukup sekali, di awal.
- Riset dikerjakan **sekali, di depan, sampai cukup**. Yang mahal bukan membacanya, tapi merancang ulang semua tokoh karena salah zaman.
- **Sesi putus:** `node tools/status.mjs --scene X`, lalu kerjakan satu langkah yang disebutnya.
- Mau menilai cerita saja: `lembar.mjs --momen`, isinya cuma balikan, reaksi, dan puncak.
- Pratinjau selalu kecil (`--size 270x480`). Ukuran penuh cuma untuk render akhir.

## Satu blok SHOT

```js
{ lama: DETIK, tempat: 'TEMPAT', kutip: 'KATA NASKAH, PERSIS',                     // satu blok lahir dari satu atau dua kalimat naskah
  gambar: 'apa yang TERLIHAT, bisa dibayangkan tanpa membaca naskahnya',
  sebab: ['makanya', NOMOR_SHOT, 'KENAPA', 'BUKTI'],                              // makanya | tapi | sementara | lalu. Tidak ada di shot 1
  lebur: 'apa yang disamakan',                                                    // hanya kalau tempatnya berganti. Kejutan: potong: '...' (maksimal tiga)
  kata: [[DETIK, 'narator', 'KALIMAT YANG DIUCAPKAN']],
  kenapa: 'PERAN_SHOT', berubah: 'YANG BERUBAH', lihat: 'SIAPA', ukuran: 'UKURAN',
  aksi: [[DETIK, 'GERAK', { siapa: 'SIAPA', kata: 'KATA_KERJA_DI_KUTIP' }]], dunia: { BAGIAN: [DETIK, 'KEADAAN'] },
  reaksi: [DETIK, 'SIAPA', 'YANG TERLIHAT DI WAJAHNYA'] }
```

| Kunci | Isi |
|---|---|
| `kutip` | kata-kata naskah yang digambar shot ini, disalin persis. Boleh daftar: `['...', '...']` |
| `sebab` | `['makanya', NOMOR_SHOT, 'KENAPA', 'BUKTI']`. BUKTI = nama tokoh, benda, atau bagian dunia yang **berubah di shot sebab** dan **masih terlihat di awal shot ini**. Lihat "Sebab yang terlihat" di bawah |
| `kenapa` | kenalkan, ungkap, ikuti, pandang, reaksi, tekan, kecilkan, detail, lega. `ungkap` dan `tekan` harus punya `reaksi` di shot itu atau sesudahnya |
| `ukuran`, `sudut`, `lensa` | lebar sedang dekat detail (kosong = dipilih dari `kenapa`); mata atas bawah tinggi; lebar normal panjang. Tentukan dulu **siapa saksinya dan apa yang masih disembunyikan**, baru lensanya |
| `aksi` | `[[detik kenanya, 'gerak', { siapa, ke, kata }]]`. Badan, kamera, butiran, guncangan, dan bunyinya sudah termasuk. Kosakatanya di `references/aksi.md` |
| `dunia` | `{ BAGIAN: [detik, 'keadaan'] }`: bagian set yang berubah di depan mata: `references/set.md` |
| `serong`, `gerak` | derajat -20 sampai 20; diam dolly orbit; `lacak` mengikuti tokoh yang berjalan; `fokus`: `lihat: [awal, akhir]`; `bahu`: `lihat: [yang dilihat, pemilik bahu]`, pemilik bahu lebih dekat ke kamera. Diam yang menahan penonton itu sah |
| `sisi`, `jarak`, `kuasa` | `{ NAMA: 'kiri' }`; jauh dekat menempel; siapa yang dominan. Harus berubah di tiap balikan |
| `benda` | `{ NAMA: 'taruhan' }`; peran lain: pelaku pemicu lawan petunjuk tempat tanam bayar. Taruhan harus muncul lagi |
| `emosi` | netral takut kaget tekad gembira sedih marah tidur mabuk dan lainnya di `EMOSI` (`engine/akting.js`). Per tokoh: `{ NAMA: 'tekad', LAIN: 'marah' }` |
| `suasana`, `rasa` | siang senja malam emas gua badai hujan dan lainnya di `SUASANA`; tenang takut tegang lega sedih di `RASA`. Diteruskan sampai diganti (`rasa` tidak) |
| `tatap`, `letak`, `pegang` | `{ NAMA: 'LAIN' }`; `{ NAMA: [x, y, z] }`; `{ BENDA: 'NAMA.A' }`. A = tangan di kanan layar. Pemegang berganti di tempat yang sama = serah terima otomatis; `['LAIN.B', detik]` mengatur detiknya. `letak` baru di tempat yang sama = tokohnya berjalan ke sana |
| `detail` | `[{ apa: 'yang harus terbaca', lihat: 'NAMA', jumlah: 8, besar: 0.08, pada: DETIK }]`. `lihat` = nama bagian set, benda, atau tokoh. `besar` = bagian tinggi layar. Satu sampai enam per film. Kalimat naskah yang menyebut jumlah wajib punya ini, atau `tanpaDetail: 'kenapa tidak perlu terlihat'` |
| `tujuan`, `lawan`, `balikan`, `puncak` | `true`; `true`; `[detik, 'apa']`; `[detik, 'perubahan yang terlihat']`. Masing-masing ditaruh di shot tempat kejadiannya |

## Aturan cerita yang diperiksa

Angka di bawah ringkasan. Yang berlaku: `node tools/angka.mjs`.

Kejar ini saat menulis, jadi `cek.mjs` lolos di percobaan pertama atau kedua.

1. Total 60 sampai 70 detik, rata-rata paling lama 5 detik per shot, tidak ada yang di atas 7. Panjangnya berbeda-beda: terpanjang minimal 1,5 kali terpendek, tidak lebih dari tiga berturut-turut sama.
2. **Minimal tiga tempat** untuk 60 sampai 70 detik (lima terasa lebih kaya, asal naskahnya ke sana), tidak ada yang di atas separuh durasi, paling banyak tiga yang cuma sekali disinggahi, paling lama 20 detik berturut-turut di satu tempat, paling banyak sepuluh kali pindah untuk 65 detik. Tiap take minimal 2 detik.
3. Kalimat pertama mulai sebelum detik 1, berupa masalah konkret, bukan pertanyaan atau perkenalan. "What if" atau taruhan sebelum detik 10; taruhan berupa kalimat biasa ditunjuk lewat `buktiTaruhan`.
4. Tokoh utama disebut sebelum 20% film, tujuannya sebelum 25%. Narator minimal 60% kalimat dan tidak diam lebih dari 10 detik. Tempat baru dibuka narator.
5. Kata: paling banyak 2,46 per detik untuk seluruh film (kira-kira 160 kata untuk 65 detik) dan 2,6 per detik di satu kalimat. Subtitle paling banyak 84 huruf.
6. Tiap shot ditunjuk oleh `sebab` shot sesudahnya (kecuali yang terakhir). Paling banyak dua `lalu`.
7. Minimal tiga `balikan`. `puncak` terjadi di tengah take, minimal 0,8 detik dari sambungan, dan penutup sesudahnya paling lama 22% film (di atas 30% ditolak). Lawan masih terlihat sesudah 60%.
8. `berubah` dan `sebab` berisi kejadian, bukan selera ("biar sinematik" ditolak), dan tidak disalin antarshot.
9. Kalimat terakhir tidak menerangkan pesan moral.
10. **Badan melakukan sesuatu di minimal 45% durasi**, minimal empat macam gerak, dan tidak ada 12 detik tanpa kejadian fisik. Geraknya dari kata kerja naskah; tidak harus berkelahi.
11. **Yang menghalangi tampak di minimal 30% shot** (`lawan: true`): orang, makhluk, cuaca, atau keadaan. Dunia berubah minimal tiga kali di depan mata (`dunia`).
12. **Setia pada naskah**: minimal 85% kalimat naskah tergambar, urut, dan tiap tokoh, tempat, benda, dan aksi menunjuk katanya.
13. **Lahir dari riset**: tiap tokoh, tempat, dan benda di tangan menunjuk temuannya di `RISET`.
14. **Sebab yang terlihat**: tiap `sebab` punya bukti. Lihat bagian berikutnya.
15. **Bukan tiruan**: tidak mirip film lain di `scenes/` atau film contoh lama, warna tidak dihitung.

Hanya kalau pembuat film meminta film tenang: `meta.tempo = 'pelan'`.

Mau tahu alasannya: `references/cerita.md`. Legendanya tidak pas dengan "what if": `references/bentuk-cerita.md`. Semuanya tidak wajib.

## Sebab yang terlihat

Penonton menonton tanpa membaca `sebab`-mu. Dua shot tersambung kalau satu hal yang sama terlihat **berubah** di yang pertama dan **masih berakibat** di yang kedua. Untuk tiap shot jawab tiga ini, berurutan:

1. Di shot sebab, apa yang berubah **di depan mata**: benda pindah tangan, pintu roboh, orang terluka, air naik?
2. Di detik pertama shot ini, apa bekasnya yang terlihat? Itu `BUKTI`.
3. Kalau shot sebabnya dihapus, apa yang jadi tidak masuk akal? Jawabannya "tidak ada" = sambungannya palsu.

Mulai shot dari **bekasnya**, baru tindakan berikutnya. Kejadian yang cuma diucapkan narator bukan bukti. Kejadiannya ditaruh minimal setengah detik sebelum shot habis, supaya sempat terlihat. `node tools/sebab.mjs --scene X --gambar` menaruh akhir shot sebab dan awal shot akibat bersebelahan: tutup teksnya, dan pastikan pasangannya bercerita sendiri.

## Gerbang: yang gagal tidak bisa dirender penuh

`cicil.mjs` dan `render.mjs` menjalankan `cek.mjs --tahap gambar` sendiri sebelum render penuh. Kalau ada baris `GAGAL`, rendernya **ditolak**, tanpa pilihan untuk melewatinya. Yang ditolak antara lain:

- wajah tokoh yang dilihat atau yang sedang bicara terpotong, tertutup benda, tertutup subtitle, tertutup tombol aplikasi, gelap, atau terbakar; wajah pendamping yang terpotong lebih dari 40% selama sedetik
- hal di `detail` yang terlalu kecil atau jumlahnya kurang di layar
- mata tertutup hiasan kepala (bunga, topi, helm)
- tempat yang nyaris kosong: kurang dari lima macam benda di layar
- film yang tidak sesuai naskah, atau meniru film lain (`node tools/asli.mjs --scene X`)
- film monoton: sedikit tempat, orang yang cuma berdiri bicara, dunia yang diam (`node tools/dinamika.mjs --scene X`)
- riset yang kosong, atau tokoh, tempat, dan benda yang tidak menunjuk temuannya (`node tools/riset.mjs --scene X`)
- dua tokoh yang cuma beda warna, atau sama dengan tokoh film lain (`node tools/tokoh.mjs --scene X`)
- tempat yang datar: tidak ada lapisan depan, tengah, dan jauh dilihat dari kameranya, atau sama sifatnya dengan tempat sebelumnya (`node tools/kedalaman.mjs --scene X`)
- sebab yang tidak terlihat: buktinya tidak berubah di shot sebab, atau sudah hilang di awal shot akibat (`node tools/sebab.mjs --scene X`)
- kamera datar: selalu lurus, satu lensa, tinggi yang sama, wajah yang tidak pernah besar
- tempat yang belum punya tiga bagian rancangan sendiri
- naskah tanpa tujuan, masalah, sebab-akibat, atau terlalu lama di satu tempat
- bagian yang masih kardus

Pra produksi juga memeriksa sebelum satu gambar pun dirender. Tanpa menggambar, mesin menjalankan seluruh film dan mencatat yang rusak: nama tokoh, benda, gerak, keadaan, emosi, atau bunyi yang salah ketik; detik di luar shot; gerak yang terpotong; orang yang tidak hadir, melayang, terbenam, meloncat, hilang begitu saja di tengah take, atau berdiri di dalam orang dan benda lain; tangan yang memegang dua hal; benda set yang melayang atau berebut tempat; bentuk yang rusak; kalimat yang bertabrakan. Tiap baris menyebut shot, nama, dan obatnya: `node tools/praproduksi.mjs --scene X --tahap gambar`. **Bug dari daftar ini tidak boleh ditemukan di video.**

Pratinjau sampai lebar 480 selalu boleh, dan dicap PRATINJAU.

Kalau pembuat film mau satu cacat dibiarkan: `node tools/status.mjs --scene X --izinkan NOMOR_SHOT:NAMA --catat "alasannya"`. Paling banyak dua, dan ditagih kata aslinya.

## Tempat

Semua tempat dirancang sendiri dengan `rancang()` dan `bahan()`: `references/set.md`. `lipat: true` hanya di tempat pertama film. Tempat yang belum dirancang tampil sebagai kardus di papan kasar.

- Suasana cukup ditulis di `SHOT` kalau ceritanya mengubah cahaya: fajar siang terik mendung hujan senja emas malam bulan malam-api salju hutan aula dalam-air sarang gua badai kenangan mimpi duka ancaman.
- Letakkan tokoh di x -1 sampai 1. Benda depan setinggi muka ditaruh di pinggir, x di luar 1,4. Yang tetap menutup muka disingkirkan mesin untuk seluruh take.

## Mengisi gambar

```js
TOKOH.NAMA = { umur: 'UMUR', sosok: 'SOSOK', kulit: '#......', baju: '#......', aksen: '#......', raga: { /* dari pekerjaannya */ }, wajah: { }, mata: { }, hidungRupa: { }, rambut: { }, atasan: 'POTONGAN', lengan: 'LENGAN', bawahan: 'BAWAHAN', alas: 'ALAS', hias: (b) => [ /* gambar sendiri */ ],   // semua isian: references/tokoh.md
  pakai: [{ nama: 'KOSTUM', induk: 'badan', at: [0, 0.6, 0.06], lapis: [ /* gambar sendiri */ ] }], topiLapis: [ /* gambar sendiri */ ] };            
TOKOH.PATUNG = patung(TOKOH.NAMA, '#......');                                       // versi batu, es, logam dari orang yang sama. Tukar lewat letak di shot berikutnya
BENDA.NAMA = genggam([ /* gambar sendiri */ ], { sudut: DERAJAT });                 // references/aksi.md
POSE.NAMA = { NOMOR_SHOT: [[DETIK, { lenA: { to: [x, y] }, lenB: { to: [x, y] } }]] };   // hanya gerak halus yang tidak ada di kosakata aksi
```

- **Bedakan tokoh dari badannya dulu**, lalu muka, rambut, potongan baju, dan alas kaki; warna paling akhir. Minimal 5 dari 8 segi: `references/tokoh.md`. Kostum sendiri: `pakai: [{ nama, induk: 'badan', at: [0, 0.6, 0.06], lapis }]`. Hiasan kepala di atas alis, tidak pernah di depan mata.
- **Benda di tangan kecil**, tinggi 0,3 sampai 0,6 satuan (kepala tokoh sekitar 1,2). Benda sebesar muka pasti menutup muka. Benda berubah wujud = dua `BENDA`, ditukar lewat `pegang` di pergantian shot, sebabnya ditulis di `RIWAYAT`.
- `lapis` ditumpuk dari belakang ke depan: `p` bentuk (`engine/shapes.js`), `c` warna, `c2` warna bawah, `h` tebal, `r` lengkung tepi, `glow` menyala.
- **Tangan ditulis sebagai titik, bukan sudut.** `to: [x, y]`: x = 0 tengah badan, 0,41 bahu, tangan B memakai x negatif; y = 0 pinggul, 0,4 dada, 1 sejajar wajah. Mesin yang memilih arah siku. Hindari mengisi `bend`.
- Tanpa `POSE`, badan dan tangan mengikuti `emosi` dan `aksi`. Tulis `POSE` hanya untuk gerak halus yang tidak ada di daftar aksi; `lenA: null` mengembalikan lengan ke emosi.
- Lawan yang bukan manusia: `monster()`, `references/aksi.md`. Boneka bentuk lain: `Puppet`, `references/mesin.md`.
- Cahaya khusus: `MAIN.TEMPAT = (t, K) => ({ lamps, gobo, fokus })`. `K.shot`, `K.sejak`, `K.W.isi`, `K.benda` tersedia. Tidak perlu untuk lampu dan benda set: itu tugas `dunia`.
- Kamera sudah dihitung dari kartu, dan orang di sebelah yang mukanya bakal terbelah tepi ikut dimuat. Kalau memang mau dia di luar bingkai: `sendiri: true`. `KAM[nomor take]` hanya untuk take yang butuh lintasan khusus: `references/kamera.md`.
- Buka `references/cahaya.md`, `mise-en-scene.md`, atau `gerak.md` hanya saat ada masalah yang namanya cocok.
