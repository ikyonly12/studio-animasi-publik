---
name: diorama-studio
description: >-
  Membuat film animasi pendek bergaya diorama kain dan kertas buatan tangan (boneka potongan berjahit, dunia pop-up yang
  terbuka dari gambar garis, lensa miniatur, cahaya sore ke malam) sepenuhnya dari kode Three.js, dirender ke MP4 lewat
  Node tanpa browser. Pakai saat pengguna minta video animasi cerita, dongeng, pop-up book, papercraft, felt, cut-out,
  stop-motion berkode, shorts YouTube bergaya itu, atau minta membedah video referensi menjadi gaya produksi. Use for
  coded storybook, paper, felt or cut-out animation and for turning reference videos into a reusable style. Bukan untuk
  motion graphic korporat, video orang sungguhan, atau hasil generator video.
license: MIT
compatibility: Node 22, 24, atau 26 (bukan 23 atau 25, paket gl tidak punya berkas jadinya), ffmpeg, Python 3 dengan numpy dan Pillow. Jalan di Linux dan Windows. Opsional untuk suara Inggris lokal, paket Python ptts (Phonon) dan akses ke huggingface.co beserta situs berkasnya (daftar di references/cerita.md). Di Linux tanpa layar, xvfb-run mempercepat render.
metadata:
  version: "2.5.0"
---

# Diorama Studio

Setiap benda adalah potongan kain atau kertas: ada tepi gunting, relief, serat dan bayangan. Tokoh berakting seperti
boneka tangan. Dunia bangkit dari lembar gambar. Kamera memotretnya seperti miniatur.

## Tanya dulu: landscape atau portrait

Sebelum menulis cerita, kamera, atau kode apa pun, tanyakan satu hal ini lalu **tunggu jawabannya**:

> Videonya mau landscape (16:9, YouTube biasa) atau portrait (9:16, Shorts, Reels, TikTok)?

- Kerjakan **hanya format yang dipilih**. Jangan membuat keduanya, dan jangan memilihkan diam-diam.
- Lewati pertanyaan ini hanya kalau format sudah disebut di permintaan. "Shorts", "Reels" dan "TikTok" berarti portrait. "Video YouTube" saja belum jelas, jadi tetap tanya.
- Buat dua-duanya hanya kalau pengguna sendiri memintanya.
- Pilihan ini menentukan lintasan kamera, letak wajah, dan subtitle sejak awal. Kalau pengguna berubah pikiran di tengah jalan, tulis lintasan kamera baru; jangan memotong yang lama.

Narasi, dialog dan subtitle **bahasa Inggris**, kecuali pengguna meminta bahasa lain. Obrolan dengan pengguna tetap memakai bahasa pengguna.

Durasi bawaan 60 sampai 70 detik, dan subtitle selalu dipasang.

Hal lain (suara, akhir cerita) boleh kamu putuskan sendiri dan sebutkan, kecuali yang memakai uang atau kredit pengguna.

## Kontrak kerja

Berlaku untuk model apa pun yang memakai skill ini. Mesin sudah membawa tampilannya; mutu film ditentukan oleh kebiasaan ini.

0. **Film yang sudah dimulai dilanjutkan, bukan diulang.** Jalankan `node tools/status.mjs --scene X` dulu dan kerjakan satu langkah yang disebutnya. **Jangan membaca semuanya di depan.** Baca berkas ini, `references/cepat.md`, dan `references/aksi.md`, buka gambar `contoh/patokan-beowulf.jpg`, baca `scenes/patokan.js`, lalu mulai. Berkas lain dibuka hanya di tahap yang menyebutnya.
1. **Berpikir dulu, menggambar belakangan.** Isi `SHOT` untuk seluruh film dalam satu sunting, tunjukkan naskah dan daftar shot ke pengguna, tunggu persetujuannya.
2. **Tiap shot menyebabkan shot berikutnya.** Isi `sebab` sebelum menulis kalimat. Narasi yang dibaca sendirian harus tetap jadi cerita. Lihat "Sambungan" di `references/cerita.md`.
3. **Ganti tempat dileburkan, tempat yang sama direkam satu take.** Isi `lebur` di shot yang berganti tempat; letak dan ukuran tokohnya disamakan mesin. Potongan keras cuma untuk kejutan, paling banyak tiga per film.
4. **Film ini harus bergerak sebagai cerita.** Patokannya Beowulf: lima atau enam tempat yang lain bentuk dan bahayanya, badan yang beradu, lawan yang kelihatan, tokoh yang kalah dulu, dunia yang berubah karena kejadian. Gambar rapi dengan orang berdiri bicara di satu taman **ditolak**. Kekurangan Beowulf sendiri sudah punya penangkal: `references/beowulf.md`.
   **Setiap film dibuka dari lipatan kertas** (`engine/buka.js`), dan masalahnya sudah bergerak di dalam bukaan itu. Lihat "Pembuka lipatan kertas" di `references/cerita.md`.
5. **Gerbang tidak dilewati.** Render penuh ditolak selama `cek.mjs --tahap gambar` masih `GAGAL`. Betulkan filmnya; jangan mengubah pemeriksanya, jangan merender lewat jalan lain, jangan menempel subtitle sendiri. Yang dikirim `out/X/X.mp4` dari `cicil.mjs`, tanpa cap PRATINJAU.
6. **Buka gambarnya.** Setelah tiap render, lihat still dengan alat pembaca gambarmu dan pakai `references/mata.md`. Kode yang jalan bukan bukti gambarnya bagus.
7. **Tiga putaran perbaikan, lalu berhenti.** Tiap putaran: tiga sampai lima cacat terbesar beserta detiknya, dibetulkan dalam satu sunting. Sisanya dilaporkan.
8. **Jangan menulis ulang mesin.** `engine/` dan `tools/` sudah teruji. Buat berkas kosong dengan `tools/baru.mjs`, isi yang baru; film contoh tidak disalin. Tulis niat (ukuran, perasaan, alasan), biarkan mesin menghitung koordinat, sendi, dan lampunya.
9. **Bunyi ikut bercerita.** Tulis `CUE` dan `MUSIC` dari sebab di cerita, bukan ditempel di akhir: `references/audio.md`.
10. **Jujur.** Sebutkan apa yang tidak bisa kamu lihat, dengar, atau jalankan. Jangan mengganti hasilnya dengan video dari generator.

## Kalau kamu tidak bisa menjalankan kode

Skill ini butuh tempat yang bisa menjalankan Node, ffmpeg dan Python. Cek dulu dengan `npm run doctor`. Kalau tidak bisa, katakan terus terang, tulis berkas adegannya, lalu
beri pengguna perintah untuk dijalankan di komputernya. Jangan mengaku sudah merender, dan jangan mengganti hasilnya dengan video dari generator.

## Mulai

```
npm install                 # three, gl, @napi-rs/canvas (versi dikunci di package.json)
npm run doctor              # harus mencetak "gambar uji" ok sebelum lanjut
node tools/baru.mjs --scene X --format portrait --tokoh gadis,naga --tempat pasar,gua,pasar   # film kosong, tinggal diisi
node tools/cek.mjs --scene X                              # satu daftar pendek, lalu bilang kapan berhenti
npm run still  -- --scene kerangka --format portrait --at 1.2,2.8,6.6
node tools/lembar.mjs --scene kerangka --per-shot 3     # satu lembar gambar, buka dan lihat
node tools/cicil.mjs --scene kerangka --format portrait   # render penuh, ulangi sampai tertulis SELESAI
node tools/status.mjs --scene X                           # sampai mana, apa yang masih sah, satu langkah berikutnya
npm test                    # HANYA kalau kamu mengubah engine/ atau tools/. Belasan menit; jangan dijalankan saat membuat film
```

Di Windows tulis `python` di tempat `python3`. Alat Node mencari Python yang benar sendiri. Render penuh di laptop tanpa GPU lama: pratinjau dulu dengan `--size 360x640`.

`--format` diisi `landscape` (1920x1080) atau `portrait` (1080x1920) sesuai jawaban pengguna, dan wajib untuk video. `--size` dipakai untuk pratinjau kecil.

**Patokan mutu:** film Beowulf, lembar gambarnya `contoh/patokan-beowulf.jpg`. **Patokan kode, dibaca utuh:** `scenes/patokan.js`, 39 detik, sebelas shot, lima set rancangan sendiri, dua monster, sebelas jenis aksi, semuanya dari tabel `SHOT`. Contoh kedua `scenes/raja-emas.js`, 22 detik: lawannya emas, bukan makhluk jahat.

Contoh lain, **hanya untuk dirender dan dilihat**. Kodenya rapat dan panjang: buka hanya kalau butuh satu teknik tertentu, dan jangan pakai ulang tokoh, tempat, kamera, atau geraknya:

- `scenes/kerangka.js`: 10 detik, satu berkas, komentar di tiap langkah: pembuka lipatan kertas, dua tempat, dua lebur yang dijembatani, dua tokoh dalam satu bingkai, satu dialog, plus kartu shot, kamera dari niat, cahaya beralasan, badan lentur, akting, warga latar, dan lembar bunyi.
- `scenes/beowulf.js` + `beowulf-isi.js` + `beowulf-dunia.js`: 66 detik, portrait, 18 shot di enam tempat, dua pertarungan, monster kain, satu fungsi per shot, musik drum. Dibuat sebelum aturan lebur: tiru dunia dan pertarungannya, bukan sambungannya.
- `contoh/ratu-salju-sebelum.mjs` dan `contoh/ratu-salju-sesudah.mjs`: legenda yang sama, naskah yang patah dan yang tersambung. Naskah saja. Penjelasannya `references/contoh-ratu-salju.md`.
- `contoh/orpheus.mjs`: rencana sambungan lengkap, 17 shot dalam tujuh take.
- `scenes/malin-kundang.js` + `malin-isi.js` + `malin-dunia.js`: tempo pelan di satu tempat, contoh untuk drama. 66 detik, portrait, lima shot dengan cut, pola cerita "what if",
  delapan tokoh, perjalanan waktu, badai, dan satu benda (selendang) yang membawa seluruh cerita.
- `scenes/seceret-teh.js` + `pasar-isi.js` + `pasar.js`: satu long take 32 detik, dua format, air dan hujan. Untuk teknik saja: ceritanya dibuat sebelum aturan "what if".
- `scenes/penjaga-lampu.js` + `cast.js` + `world.js`: satu tokoh yang berjalan kaki, dunia pop-up, pergantian siang ke malam.

Untuk cerita baru, mulai dari `tools/baru.mjs`. Jangan ubah `engine/` demi satu adegan. Tokoh, kampung,
pasar dan pantai contoh jangan dipakai ulang kecuali pengguna memintanya.

## Alur kerja

Mulai setelah format dijawab. Kerjakan berurutan. Tiap tahap punya bukti yang harus kamu **lihat sendiri** sebagai gambar, bukan hanya jalankan.

| # | Tahap | Selesai kalau |
|---|---|---|
| 1 | **Bedah** referensi baru, kalau ada: `python3 tools/media.py bedah V.mp4 --out bedah/v1` lalu `references/bedah.md` | tiap klaim punya timecode, dan yang tidak terukur ditulis begitu |
| 2 | **Cerita dan rencana shot**: `node tools/baru.mjs ...`, isi `CERITA0` dan `SHOT` sekali jalan menurut `references/cepat.md` | `node tools/cek.mjs --scene X` menulis `BERHENTI`, dan pengguna setuju |
| 2b | **Papan kasar**: `node tools/lembar.mjs --scene X --per-shot 1 --size 270x480`. Gambarnya sudah ada tanpa kode: susunan, ukuran, emosi, subtitle | ceritanya terbaca dari gambar saja; yang salah dibetulkan di `SHOT` dan `LETAK` |
| 3 | **Kartu uji**: satu tokoh di satu lantai dengan cahaya akhir | tepi, serat, kontak kaki dan wajah terbaca di lebar 180 px; umur dan sosoknya terbaca dari siluet |
| 4 | **Arah gaya**: render adegan yang sama di `--style jahit`, `cetak`, `lakon`, atau gaya baru di `engine/styles.js` | gaya sudah dipilih: **`jahit`**. Lewati tahap ini, juga saat melanjutkan sesi, kecuali pengguna minta gaya baru |
| 5 | **Still kunci**: awal, puncak dan reaksi tiap shot | `node tools/cek.mjs --scene X --tahap gambar` menulis `BERHENTI`, `lembar.mjs` dan `lembar.mjs --sambungan` sudah dibuka, tiga putaran `references/mata.md` selesai |
| 6 | **Gerak**: tonton filmnya, jangan cuma gambarnya. `--mode video --size 640x360 --step 2` (portrait: `360x640`), lalu `tools/media.py urut` di tiap kontak dan cut | `python3 tools/lonjak.py` bersih, tidak ada pose yang meloncat tanpa sebab |
| 7 | **Suara dan bunyi**: naskah Inggris dibuat suaranya dengan Phonon, `python3 tools/phonon.py --scene X --lang en --suara "narator=Hugh,anak=Lottie@9" --folder vo/` (gratis, lokal, **tidak bisa bahasa Indonesia**; lihat "Mesin suara" di `references/cerita.md`). Rekaman lain langsung ke `vo/`. Lalu `python3 tools/suara.py --scene X --folder vo/` (waktu bicara, mulut, vo.wav), lalu `node tools/audio.mjs --scene X --vo out/X-vo.wav` | loudness terukur, `python3 tools/dengar.py` tidak menemukan bunyi penting yang tenggelam, `python3 tools/lubang.py` tidak menemukan bunyi yang mati di sambungan; kualitasnya dinilai telinga manusia |
| 8 | **Master dan QC**: `node tools/cicil.mjs --scene X --format ... --wav out/X-mix.wav` (boleh diputus, ulangi perintah yang sama), lalu `python3 tools/media.py qc FILM.mp4 --out qc` | tidak ada P0, storyboard hasil sudah dilihat |

Keluaran: satu video, dalam format yang dipilih pengguna. Kedua film contoh punya lintasan kamera `LEBAR` dan `TEGAK`; untuk film baru cukup tulis yang dipilih.

## Dua belas aturan yang membuatnya bagus

1. **Semua benda lahir dari `compile()`**: lapisan `{p, c, h, r, seam}` ditumpuk. Jangan pakai kotak dan bola polos.
2. **Tepi bercerita**: garis cokelat tipis, lalu bibir pucat yang terang hanya di sisi cahaya. Bibir rata di semua sisi terbaca sebagai stiker.
3. **Kaya di depan, tenang di belakang.** Tiga sampai lima warna per benda, satu ornamen, satu aksen kontras.
4. **Wajah menang, dan kulit tetap sama orangnya.** Kepala sekitar 40% tinggi tokoh. `even` di `Puppet` menahan warna tokoh supaya cahaya mengubah suasana, bukan identitas. Ada tesnya.
5. **Mata, lalu kepala, lalu badan**, masing-masing selisih 2 sampai 4 frame. `rakit()` di `engine/akting.js` mengurusnya, termasuk kedip, napas, dan kain yang menyusul.
6. **Tokoh dan kamera jalan di fps yang sama.** Pose dihitung ulang tiap frame. Menahan pose 2 frame sementara kamera 30 fps terbaca patah-patah, jadi jangan pakai `onStep` untuk tokoh di long take.
   Badan menoleh dengan memutar silinder (`putar`, `toleh`), bukan memutar kartu; kaki yang menapak diam di tanah. Rincian: `references/gerak.md`.
7. **Kontak dihitung, tidak dikira-kira.** Tangan mengejar titik di benda lewat IK (`b.ke` di `engine/tokoh.js`), dan ada tesnya.
8. **Kertas berputar di engsel.** Bangkit 0,2 dtk, lewat 7 sampai 13%, lalu diam. Jangan memunculkan benda dengan skala atau pudar.
9. **Long take, lalu lebur.** Selama set-nya sama, ganti ukuran atau sudut lewat gerak kamera. Set baru: lebur 0,5 detik dengan bentuk yang disamakan. Potongan keras hanya untuk kejutan. Rincian: `references/gerak.md`.
10. **Cahaya mengikuti emosi.** Tiap film butuh minimal satu perubahan cahaya yang disebabkan cerita.
11. **Fokus di tokoh, latar kabur, satu atau dua benda depan kabur besar.** Ini yang membuatnya terasa kecil dan nyata.
12. **`frame(n)` murni.** Tanpa `Math.random`, tanpa waktu nyata, tanpa keadaan yang menumpuk antarframe.

## Baca saat perlu

Wajib **`references/cepat.md`** dan **`references/aksi.md`**. Sisanya buku rujukan: buka satu, di tahap yang membutuhkannya, dan cari judul bagiannya dulu.

- `references/aksi.md`: 19 gerakan siap pakai, monster, senjata. **Dibaca saat menulis `SHOT`.**
- `references/set.md`: merancang tempat sendiri dan mengubahnya lewat `dunia`. **Dibaca saat mengisi `TEMPAT`.**
- `references/beowulf.md`: kenapa Beowulf kuat, kekurangannya, dan penangkalnya. Saat membandingkan.
- `engine/latar.js`: sembilan tempat jadi dan benda hiasnya. Cara pakainya di `references/cepat.md`, "Tempat".
- `references/sutradara.md`: cara mengambil keputusan shot, ritme, akting, cahaya. Saat susunan shot terasa datar.
- `references/mata.md`: cara menilai still, daftar cacat dan obatnya. Saat menilai gambar.
- `references/mesin.md`: API, bentuk data, cara membuat tokoh, benda, shot, gaya. Saat membuat bentuk atau boneka yang tidak ada di `cepat.md`.
- `references/gaya.md`: angka tampilan, asal tiap keputusan dari video 1, 2, 3, daftar cacat dan obatnya.
- `references/gerak.md`: angka waktu untuk akting, pop-up, transisi, kamera.
- `references/riset-cerita.md`: riset di balik aturan cerita dan batas buktinya.
- `references/contoh-ratu-salju.md`: contoh sebelum dan sesudah memperbaiki cerita yang patah. Saat ceritanya terasa patah.
- `references/lanjut.md`: melanjutkan sesi putus, kapan berhenti mencoba, menyerahkan dan mengunggah.
- `references/bentuk-cerita.md`: enam bentuk legenda, catatan sumber, uji cerita. Saat pola "what if" tidak pas.
- `references/cerita.md`: pola cerita, sambungan antarshot, pembuka, naskah, subtitle, format 16:9 dan 9:16.
- `PROMPT.md`: prompt siap tempel untuk pengguna, dari pemanasan sampai film jadi.
- `references/kamera.md`: ukuran, serong, lensa, gerak, fokus. Saat satu take butuh lintasan khusus.
- `references/mise-en-scene.md`: letak tokoh, benda depan, riwayat benda, dunia yang hidup.
- `references/cahaya.md`: suasana, naskah warna, lampu beralasan, transisi bahan, blur gerak.
- `references/anatomi.md`: umur, sosok, tangan, tumpuan, sarung. Saat memilih badan dan tangan.
- `references/audio.md`: `CUE`, `MUSIC`, jarak dan ruang, cara membaca hasil ukur. Saat tahap bunyi.
- `references/bedah.md`: cara membedah video lain dan batas kejujurannya.

## Laporan ke pengguna

Gambar dulu, kata sedikit. Pisahkan "terukur", "terlihat" dan "dugaan". Jangan sebut bunyi atau suara bagus kalau kamu tidak
bisa mendengar. Jangan klaim "sama persis" dengan referensi. Teknik boleh dipelajari; tokoh, kostum, properti khas dan adegan
dari video orang lain tidak boleh ditiru.
