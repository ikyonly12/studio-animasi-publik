---
name: studio-animasi
description: Membuat episode animasi 3D pendek vertikal bergaya boneka kayu (Golek Dermaga) dari satu berkas episode.json. Pakai saat pengguna meminta episode baru, mengganti cerita, mengubah urutan shot, membuat storyboard atau animatic bersuara, atau merender video dari studio ini.
---

# Studio animasi

Kamu menulis cerita sebagai data (`episodes/<id>/episode.json`). Mesin mengubahnya menjadi jadwal, storyboard, suara, dan video. Jangan menulis kode adegan untuk membuat episode biasa.

## Tentukan dulu keadaanmu

- **Kamu punya akses berkas dan terminal:** kerjakan semua langkah di bawah sendiri dan laporkan hasil uji yang benar-benar muncul.
- **Kamu hanya bisa mengobrol dan membaca unggahan:** baca `PROMPT.md`, tulis isi `episode.json` lengkap dalam satu blok kode, lalu minta pengguna menyimpan dan menjalankan perintahnya. Bila pengguna menempelkan pesan galat, perbaiki dan kirim ulang seluruh berkas. Jangan mengaku sudah merender.

Semua perintah dijalankan dari folder yang berisi `package.json`. Pemasangan ada di `README.md`.

## Membuat episode

Satu cerita diserahkan sebagai satu video utuh berisi semua babak, jangan dipecah.

1. Tanyakan cerita, durasi, dan bahasa bila belum diberikan. Jangan mengarang keputusan itu atas nama pengguna.
2. Baca `PROMPT.md` untuk aturan gaya, skema, dan daftar nilai yang sah. Daftar terbaru dari kode:

       node tools/nilai.mjs

   Aturan motivasi di sana wajib: tiap shot, kamera, gerak kamera, dan benda harus punya alasan cerita. Susun rantai sebab-akibatnya dulu, baru pilih kamera.
3. Salin `skill/template/episode.json` ke `episodes/<id>/episode.json`, lalu ganti isinya. Nilai `episode` harus sama dengan nama folder.
4. Validasi dan susun jadwal. Semua masalah dilaporkan sekaligus dengan letaknya:

       node tools/direct.mjs --episode uji-netral

5. Pratinjau: empat gambar kecil per shot beserta motivasinya, dan pemeriksaan otomatis (muka tertutup benda, muka terlalu gelap, reaksi yang tidak terbaca, gambar kosong atau tidak berubah):

       node tools/pratinjau.mjs --episode uji-netral

   Perbaiki semua `TAHAN` di sini, selagi masih data. Shot yang lolos dan tidak berubah tidak digambar ulang. Lihat juga `lembar.png`: mesin tidak menilai apakah gambarnya bagus. Bila muka memang sengaja tertutup atau gelap, tulis alasannya di `motivation.camera.cover` atau `motivation.camera.dark`.
6. Buat animatic bersuara dan storyboard:

       node tools/animatic.mjs --episode uji-netral

   Hasil: `out/<style>/animatic/<revision>/` berisi `animatic.mp4`, `storyboard.png`, `laporan.json`, dan `audio/` (mix dan lima stem). Naikkan `revision` untuk versi baru; versi lama tidak ditimpa.
7. Buka `storyboard.png` dan periksa: apakah cerita terbaca tanpa suara, arah pandang nyambung, tidak ada tangan atau benda yang tembus. Baca `cek` di `laporan.json`; semuanya harus `true`.
8. Tunjukkan animatic ke pengguna sebelum render penuh.

Animatic menggambar setiap frame (24 per detik). Jangan memakai `--langkah 2` atau lebih untuk menilai gerak: gambar ditahan sehingga tokoh tampak patah.

## Memeriksa satu gambar

    node tools/draft.mjs --v malam --f 48 --s 8 --k 0.5 --out cache/periksa

`--vf "luas:20,66;raja:50"` memeriksa beberapa shot dalam satu proses, jauh lebih cepat daripada memanggil berulang. `--v` varian, `--f` frame, `--s` sampel cahaya, `--k` skala. Tambahkan `--gl swangle` di komputer tanpa GPU (jauh lebih lambat).

## Render penuh

    node tools/render.mjs --episode uji-netral

Perintah itu hanya menampilkan rencana: shot mana yang sudah punya hasil, mana yang perlu dirender, dan biayanya. Yang belum lolos pratinjau ditahan. `--mutu draf|benchmark|final` membatasi sampel cahaya; draf dan benchmark lebih murah dan lebih berbintik, geraknya sama.

**Di komputer sendiri:** tambahkan `--lokal 1`. Satu shot dirender pada satu waktu, bisa dihentikan dan dilanjutkan, lalu dirakit bersama suaranya. Tanpa GPU tambahkan `--gl swangle`. Lamanya bisa berjam-jam; coba satu shot dulu dengan `--shot s010`.

**Di GitHub Actions:** memakai kuota pengguna, jadi minta persetujuan dulu, lalu tambahkan `--kirim 1`. Sesudah selesai: `--ambil <id run>` mengunduh hasilnya per shot, dan `--rakit 1` menggabungkannya dengan suara. Bila satu shot direvisi, hanya shot itu yang dirender lagi.

## Suara

Efek, ambience, dan musik disintesis di komputer sendiri. Mesin ucapan manusia belum terpasang. Mesin `uji` hanya dengung pengisi waktu dan tidak boleh dipakai di hasil akhir. Durasi ucapan sementara bisa diisi lewat `durationSec`. 

Pengguna bisa memakai rekamannya sendiri, satu berkas per ucapan:

    python -m engine.audio.rekaman --episode <id> --baris l01 --berkas jalur/suara.wav

Lalu jalankan lagi `tools/direct.mjs`. Lama shot dan gerak mulut mengikuti rekaman itu. Gerak mulutnya perkiraan dari ejaan Indonesia. Untuk bahasa lain tambahkan `--bahasa en --kamus kamus.json`; kamus berisi bunyi tiap kata, misalnya `{ "drum": "TD R AA MBP" }`. Tanpa kamus, mulut hanya mengikuti kerasnya suara. Satu rekaman dialog panjang dipotong per baris oleh `python -m engine.audio.potong`.

Alis, mata, pipi, dan kepala ikut menekan kata lewat `engine/motion/ucap.js`. Suara harus cocok dengan gender tokohnya (`engine/characters/profil.json`); suara yang belum dikenal memerlukan `voiceGender` di `cast`. Jangan mengunggah rekaman pengguna ke mana pun.

## Menambah adegan, kamera, atau aksi

Panduan lengkap, termasuk tokoh dan gaya baru: `skill/ADEGAN-BARU.md`.

1. Buat `scenes/<id>/stage.js` yang mengekspor `createStage(canvas, style, w, h)` dengan `prepare()`, `render(t, { samples })`, `info`, dan `dispose()`. `info.muka` diisi `pengukur` dari `engine/camera/bingkai.js`, dan `render(t, { ukur: true })` mengembalikannya tanpa menggambar; pratinjau memerlukannya. `render` harus fungsi murni dari waktu: tanpa `Math.random`, jam, atau state antar-frame.
2. Daftarkan di `engine/director/registry/<id>.json`, mengikuti `probe-01.json`.
   Registry `probe-03-dua-tokoh`, `probe-04-kampung`, `laut-badai`, `kampung-pulang`, `menara-matahari`, dan `medan-perang` dibangkitkan dari kode. Setelah mengubah adegan itu, jalankan `node tools/adegan.mjs --tulis 1`.
3. Jalankan uji.

## Gerak yang tidak kaku

- Laju gambar hanya ada di `engine/core/waktu.js` (24 fps, rana 180 derajat). Tokoh, kamera, dunia, dan suara membacanya dari sana.
- Berikan `gerak: { t, rana, langkah, pose }` ke `Accum.render`. `pose(t)` harus memindahkan tokoh, dunia, dan kamera sekaligus, supaya kabur geraknya menyatu.
- Pakai `engine/motion/pegas.js`: `pegas` untuk gerak susulan (kepala, lentera, badan di perahu) dan `hidup` supaya tokoh yang diam tetap bernapas. Keduanya fungsi murni dari waktu.
- Pakai `engine/motion/luwes.js` untuk aksi yang posenya ditulis per waktu: `kepalaLuwes`, `lenganJalan`, dan `jariSusul`. Telat jari harus habis saat tangan mendarat, kalau tidak jarinya menembus badan.
- Benda yang dipegang menentukan tangan, bukan sebaliknya. Gerak susulan ditaruh di siku, punggung, dan leher supaya genggaman tidak lepas.
- Kamera di atas benda bergerak diuji lompatannya. Gambar diam tidak memperlihatkan lompatan satu frame.

## Uji

    node tools/uji.mjs

Semua uji sekaligus, sekitar satu menit: jadwal, suara, langkah kaki, serah-terima benda, ekspresi, kamera, kaki tokoh terhadap papan, serta perahu, dayung, dan kamera di laut badai. Jalankan sesudah mengubah kode; episode biasa cukup lewat `direct.mjs` dan `animatic.mjs`.

Bila mengubah tokoh atau gerak, lihat juga gambarnya dari depan, samping, serong, dan belakang tanpa properti. Uji angka tidak menangkap semua cacat bentuk.

## Batas kejujuran

Laporkan hanya yang terukur. LUFS yang tepat tidak berarti suaranya enak, dan uji yang lulus tidak berarti ceritanya bagus. Bila kamu tidak bisa melihat gambar atau mendengar suara, katakan itu.
