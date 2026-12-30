# Jalur cepat

Satu halaman ini cukup untuk menulis film baru sampai papan gambarnya. Berkas lain dibuka **hanya** di tahap yang menyebutnya, dan hanya bagian yang disebut. Jangan membaca semua `references/` di depan. **Satu contoh yang wajib dibuka: `scenes/raja-emas.js`**, film 30 detik yang dibuat persis lewat jalur ini dan lolos gerbang. Tiru caranya mengisi, bukan cerita, tokoh, atau warnanya. Film contoh lain di `scenes/` tidak usah dibuka.

## Urutan dan titik berhenti

| Tahap | Kerjakan | Berhenti kalau |
|---|---|---|
| 1. Cerita | `node tools/baru.mjs --scene X --format portrait --tokoh a,b --tempat p,q,p`, isi `CERITA0`, `PEMBUKA.masalah`, dan `SHOT` sekali jalan, lalu `node tools/cek.mjs --scene X` | tertulis `BERHENTI`. Tunjukkan ke pengguna, tunggu setuju, lalu `node tools/status.mjs --scene X --setuju naskah` |
| 2. Papan kasar | `node tools/lembar.mjs --scene X --per-shot 1 --size 270x480`. Sudah ada gambarnya tanpa menulis kode: kamera, emosi, mulut, dan subtitle dari kartu, tempatnya masih kardus | susunan dan ukuran shot sudah benar. Ubah angka di `SHOT` dan `LETAK`, bukan kamera |
| 3. Gambar | isi `TOKOH`, lalu satu `TEMPAT`, lalu `BENDA`, lalu `POSE`. Satu bagian selesai, render lembarnya, lihat, baru lanjut | `node tools/cek.mjs --scene X --tahap gambar` tertulis `BERHENTI`, dan lembar gambarnya sudah dibuka |
| 4. Bandingkan | `node tools/lembar.mjs --scene raja-emas --per-shot 1 --size 270x480 --out out/patokan.png`, buka berdampingan dengan lembar filmmu | bisa menyebut tiga hal yang kalah dari patokan, dan ketiganya sudah dibetulkan |
| 5. Poles | tiga putaran `references/mata.md`. Tiap putaran: tiga sampai lima cacat **terbesar** saja, dibetulkan dalam satu sunting | tiga putaran selesai. Sisa cacat kecil dilaporkan ke pengguna, bukan dikejar |
| 6. Bunyi | `references/audio.md`, `node tools/bunyi.mjs --scene X` | shot bisu tinggal yang disengaja |

## Supaya tidak lama

- **Tulis seluruh `SHOT` dalam satu sunting**, jangan satu shot satu sunting. Berkasnya cukup dibaca sekali.
- **Betulkan semua baris `GAGAL` sekaligus**, baru jalankan `cek.mjs` lagi. `saran` tidak wajib. Kalau `cek.mjs` menyebut masalah yang tidak hilang tiga kali, berhenti dan tanya pengguna.
- **Detik tidak pernah dihitung tangan.** Semua angka di satu blok dihitung dari awal shot itu. Mengubah `lama` menggeser sisanya.
- **Jangan menulis tabel dua kali.** `ADEGAN`, `ALUR`, `KARTU`, `PINDAH`, `NASKAH`, dan `CUE` diturunkan dari `SHOT`.
- **Jangan menjalankan `npm test`** saat membuat film. Itu untuk yang mengubah `engine/`, dan memakan belasan menit. `npm run doctor` cukup, sekali.
- Riset legenda: dua sumber, sekali cari. Cukup catat akhir aslinya dan siapa yang menghalangi.
- **Sesi putus:** `node tools/status.mjs --scene X`, lalu kerjakan satu langkah yang disebutnya.
- Mau menilai cerita saja: `lembar.mjs --momen`, isinya cuma balikan, reaksi, dan puncak.
- Pratinjau selalu kecil (`--size 270x480`). Ukuran penuh cuma untuk render akhir.

## Satu blok SHOT

```js
{ lama: 4.4, tempat: 'gua', gambar: 'Mira mengulurkan roti ke moncong naga',      // apa yang TERLIHAT
  sebab: ['makanya', 3, 'naga ternyata kelaparan'],     // makanya | tapi | sementara | lalu, dari shot berapa, kenapa. Tidak ada di shot 1
  lebur: 'Mira di kiri dengan ukuran yang sama',        // hanya kalau tempatnya berganti: apa yang disamakan. Kejutan: potong: '...' (maksimal dua)
  kata: [[0.3, 'narator', 'So she gives him the last loaf.']],                     // [detik dari awal shot, siapa, kalimat]
  kenapa: 'tekan', berubah: 'roti pindah dari Mira ke naga', lihat: 'mira', ukuran: 'dekat', serong: 12,
  reaksi: [1.6, 'mira', 'menahan napas'] }
```

| Kunci | Isi |
|---|---|
| `kenapa` | kenalkan, ungkap, ikuti, pandang, reaksi, tekan, kecilkan, detail, lega. `ungkap` dan `tekan` harus punya `reaksi` di shot itu atau sesudahnya |
| `ukuran`, `sudut`, `lensa` | lebar sedang dekat detail (kosong = dipilih dari `kenapa`); mata atas bawah tinggi; lebar normal panjang. Tentukan dulu **siapa saksinya dan apa yang masih disembunyikan**, baru lensanya |
| `serong`, `gerak` | derajat -20 sampai 20; diam dolly orbit; `lacak` mengikuti tokoh yang berjalan; `fokus`: `lihat: [awal, akhir]`; `bahu`: `lihat: [yang dilihat, pemilik bahu]`, pemilik bahu lebih dekat ke kamera. Diam yang menahan penonton itu sah |
| `sisi`, `jarak`, `kuasa` | `{ mira: 'kiri' }`; jauh dekat menempel; siapa yang dominan. Harus berubah di tiap balikan |
| `benda` | `{ roti: 'taruhan' }`; peran lain: pelaku pemicu lawan petunjuk tempat tanam bayar. Taruhan harus muncul lagi |
| `emosi` | netral takut kaget tekad gembira sedih marah dan lainnya di `EMOSI` (`engine/akting.js`). Per tokoh: `{ mira: 'tekad', naga: 'marah' }` |
| `suasana`, `rasa` | siang senja malam emas gua badai hujan dan lainnya di `SUASANA`; tenang takut tegang lega sedih di `RASA`. Diteruskan sampai diganti (`rasa` tidak) |
| `tatap`, `letak`, `pegang` | `{ mira: 'naga' }`; `{ mira: [-0.8, 0, 0.4] }`; `{ roti: 'mira.A' }`. A = tangan di kanan layar. Pemegang berganti di tempat yang sama = serah terima otomatis; `['naga.B', 1.2]` mengatur detiknya. `letak` baru di tempat yang sama = tokohnya berjalan ke sana |
| `tujuan`, `lawan`, `balikan`, `puncak` | `true`; `true`; `[detik, 'apa']`; `[detik, 'perubahan yang terlihat']`. Masing-masing ditaruh di shot tempat kejadiannya |

## Aturan cerita yang diperiksa

Kejar ini saat menulis, jadi `cek.mjs` lolos di percobaan pertama atau kedua.

1. Total 60 sampai 70 detik, rata-rata paling lama 5 detik per shot, tidak ada yang di atas 7. Panjangnya berbeda-beda: terpanjang minimal 1,5 kali terpendek, tidak lebih dari tiga berturut-turut sama.
2. Tiga sampai enam tempat, paling banyak dua yang cuma sekali disinggahi, paling lama 20 detik berturut-turut di satu tempat, paling banyak delapan kali pindah. Tiap take minimal 2 detik.
3. Kalimat pertama mulai sebelum detik 1, berupa masalah konkret, bukan pertanyaan atau perkenalan. "What if" atau taruhan sebelum detik 10; taruhan berupa kalimat biasa ditunjuk lewat `buktiTaruhan`.
4. Tokoh utama disebut sebelum 20% film, tujuannya sebelum 25%. Narator minimal 60% kalimat dan tidak diam lebih dari 10 detik. Tempat baru dibuka narator.
5. Paling banyak 2,5 kata per detik sampai kalimat berikutnya mulai.
6. Tiap shot ditunjuk oleh `sebab` shot sesudahnya (kecuali yang terakhir). Paling banyak dua `lalu`.
7. Minimal tiga `balikan`. `puncak` terjadi di tengah take, minimal 0,8 detik dari sambungan, dan tidak lebih awal dari 78% film. Lawan masih terlihat sesudah 60%.
8. `berubah` dan `sebab` berisi kejadian, bukan selera ("biar sinematik" ditolak), dan tidak disalin antarshot.
9. Kalimat terakhir tidak menerangkan pesan moral.

Mau tahu alasannya: `references/cerita.md`. Mau contoh naskah patah dan yang tersambung: `references/contoh-ratu-salju.md`. Legendanya tidak pas dengan "what if": `references/bentuk-cerita.md`. Semuanya tidak wajib.

## Gerbang: yang gagal tidak bisa dirender penuh

`cicil.mjs` dan `render.mjs` menjalankan `cek.mjs --tahap gambar` sendiri sebelum render penuh. Kalau ada baris `GAGAL`, rendernya **ditolak**, tanpa pilihan untuk melewatinya. Yang ditolak antara lain:

- wajah tokoh yang dilihat atau yang sedang bicara terpotong, tertutup benda, tertutup subtitle, gelap, atau terbakar
- mata tertutup hiasan kepala (bunga, topi, helm)
- tempat yang nyaris kosong: kurang dari lima macam benda di layar
- naskah tanpa tujuan, masalah, sebab-akibat, atau terlalu lama di satu tempat
- bagian yang masih kardus

Pratinjau sampai lebar 480 selalu boleh, dan dicap PRATINJAU. **Kirim ke pengguna berkas `out/X/X.mp4` dari `cicil.mjs` apa adanya.** Jangan menempel subtitle sendiri, jangan merender atau menyambung lewat jalan lain.

Kalau pengguna sendiri mau satu cacat dibiarkan: `node tools/status.mjs --scene X --izinkan 3:naga --catat "kata pengguna"`. Paling banyak dua, dan ditagih kata aslinya.

## Tempat

Sembilan tempat jadi di `engine/latar.js`, sudah berisi dinding, langit-langit, benda, lampu yang terlihat asalnya, dan yang bergerak. Mulai dari sini, lalu jadikan milik ceritamu:

```js
TEMPAT.istana = (kit) => latar(kit, 'balai', { kunci: 'istana', lipat: true,          // lipat: true hanya di tempat pertama film
  warna: { kain: '#2f5f6a', dinding: '#3a3048', emas: '#d9a63c' },                    // tiap film paletnya sendiri
  lambang: [{ p: S.star(0, -1.25, 0.4, 0.2, 6), c: '#f0dcae', h: 0.9, r: 0.08 }],     // gambar di panji, pusatnya 0, -1.25
  hias: [['peti', 1.55, -1.5, 0.85], ['koin', -1.45, -0.9]], tanpa: ['jendela'] });   // [benda, x, z, skala]; yang bertumpuk menyingkir sendiri
```

| Latar | Untuk | Suasana bawaan |
|---|---|---|
| `balai` | istana, aula, kuil | malam-api |
| `kamar` | kamar, rumah, menara | malam-api |
| `taman` | kebun, halaman | senja |
| `hutan` | rimba, tersesat | hutan |
| `gua` | bawah tanah, sarang | gua |
| `desa` | pasar, kota kecil | senja |
| `pantai` | laut, dermaga | senja |
| `bukit` | gunung, salju | bulan |
| `sungai` | danau, rawa | fajar |

- Benda untuk `hias`: pilar panji jendela takhta koin peti lampu obor lampion guci meja tong rak ranjang perapian pohon pohonTua pinus semak pagar gapura mancur batu stalaktit kristal jamur rumah rumahB tenda tiangLampu gelagah perahu nisan.
- Warna: emas krem kain aksen kayu tiang dinding batu batang daun bunga atap air kristal luar gerabah. `redup: 1` memadamkan lampunya; `W.redup` bisa diubah dari `MAIN`.
- Suasana cukup ditulis di `SHOT` kalau ceritanya mengubah cahaya. Tempat yang sama dengan suasana lain terasa seperti tempat baru.
- Benda rancangan sendiri: `isi: [{ kunci, lapis, at: [x, z], skala }]`. **Satu benda milik cerita ini di tiap tempat**, supaya tidak terasa set sewaan.
- Letakkan tokoh di x -1 sampai 1. Benda depan setinggi muka ditaruh di pinggir, x di luar 1,4. Yang tetap menutup muka disingkirkan mesin untuk seluruh take.
- Tempat yang tidak ada di daftar (kapal, awan, perut ikan): `panggung()` di `engine/film.js`, isi sampai penuh dari lantai ke atas bingkai: benda setinggi 5 sampai 7 satuan di kiri, kanan, dan belakang.

## Mengisi gambar

```js
TOKOH.mira = { umur: 'anak', sosok: 'feminin', baju: '#4f7d6a', aksen: '#f3dfb4', motif: 'bunga', rambut: 'bob' };     // pilihan lengkap: references/anatomi.md
TOKOH.raja = { umur: 'lansia', sosok: 'maskulin', baju: '#5a3f86', motif: 'zig', mahkota: '#dba63a', jenggot: '#cfc7ba', jubah: '#a5342f' };
TOKOH.patungMira = patung(TOKOH.mira, '#8d8f98');                                                      // jadi batu, emas, es. Tukar di shot berikutnya: letak: { mira: null, patungMira: [x, 0, z] }
BENDA.roti = (kit) => kit.piece('roti', [{ p: S.ellipse(0, -0.15, 0.24, 0.15, 28), c: '#c98a4a', c2: '#8e5a2a', h: 1, r: 0.1 }], { craft: { ppu: 200 } });
POSE.mira = { 1: [[0, { lenA: { to: [0.3, 0.36] }, lenB: { to: [0.05, 0.28] } }]],                      // nomor shot: [[detik dari awal shot, pose], ...]
              4: [[0.8, { lenA: { to: [0.95, 0.7] }, lenB: { to: [-0.5, 0.1] } }, { ambil: 0.2, aksi: 0.4 }]] };
```

- **Bedakan tokoh dari siluetnya:** satu tanda di kepala (mahkota, topi, jenggot, rambut), satu di badan (jubah, motif), warna yang tidak dipakai tokoh lain. Kostum sendiri: `pakai: [{ nama, induk: 'badan', at: [0, 0.6, 0.06], lapis }]`. Hiasan kepala di atas alis, tidak pernah di depan mata.
- **Benda di tangan kecil**, tinggi 0,3 sampai 0,6 satuan (kepala tokoh sekitar 1,2). Benda sebesar muka pasti menutup muka. Benda berubah wujud = dua `BENDA`, ditukar di pergantian shot: `pegang: { apel: null, apelEmas: 'raja.A' }`, sebabnya ditulis di `RIWAYAT`.
- `lapis` ditumpuk dari belakang ke depan: `p` bentuk (`engine/shapes.js`), `c` warna, `c2` warna bawah, `h` tebal, `r` lengkung tepi, `glow` menyala.
- **Tangan ditulis sebagai titik, bukan sudut.** `to: [x, y]`: x = 0 tengah badan, 0,41 bahu, tangan B memakai x negatif; y = 0 pinggul, 0,4 dada, 1 sejajar wajah. Mesin yang memilih arah siku. Jangan mengisi `bend`.
- Tanpa `POSE`, badan dan tangan mengikuti `emosi`. Tulis `POSE` hanya untuk aksi yang khusus; `lenA: null` mengembalikan lengan ke emosi.
- Tokoh yang bukan manusia: `TOKOH.naga = (kit) => boneka` memakai `Puppet`; caranya di `references/mesin.md`. Benda yang menyala: `userData.nyala = 1`.
- Cahaya khusus: `MAIN.gua = (t, K) => ({ lamps, gobo, fokus })`. `K.shot`, `K.sejak`, `K.W.isi`, `K.benda` tersedia. Contoh patung yang menyala: `scenes/raja-emas.js`.
- Kamera sudah dihitung dari kartu, dan orang di sebelah yang mukanya bakal terbelah tepi ikut dimuat. Kalau memang mau dia di luar bingkai: `sendiri: true`. `KAM[nomor take]` hanya untuk take yang butuh lintasan khusus: `references/kamera.md`.
- Buka `references/cahaya.md`, `mise-en-scene.md`, atau `gerak.md` hanya saat ada masalah yang namanya cocok.
