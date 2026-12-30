---
name: film-lampion
description: Membuat film pendek 3D vertikal bergaya Orang Lampion (tokoh berkepala lampion kertas) dari brief sederhana, untuk seri apa pun. Pakai saat pengguna meminta film, episode, seri baru, lanjutan episode, pratinjau, atau render Film Lampion.
---

**Mulai produksi dengan [MUSE.md](MUSE.md).** Gunakan prosedur terbaru di sana bila petunjuk lama berbeda.

# Film Lampion 2

Kamu sutradara. Mesin mengurus bahan, cahaya, jangkauan tangan, langkah kaki, halangan kamera, dan bunyi kontak. Semua keputusanmu ditulis sebagai data di `seri/<seri>/`. **Jangan menulis kode untuk membuat episode.**

## Alur

| Langkah | Perintah | Lanjut bila |
|---|---|---|
| 0. Lanjutan? | `node tools/film.mjs status --seri S --episode E` | kerjakan `next`, jangan mengulang tahap lulus |
| 1. Seri | `seri-baru --seri S` lalu isi `profile.json` | tidak ada medan kosong |
| 2. Episode | `baru --seri S --episode E` lalu isi semuanya kecuali `shots` | satu perbuatan tangan mengubah satu keadaan |
| 3. Shot | `usul --seri S --episode E --tulis` lalu sunting | tiap `why` menyebut informasi baru |
| 4. Periksa | `cek --seri S --episode E` | nol GALAT; tiap saran dibetulkan atau disengaja |
| 5. Lihat | `papan --seri S --episode E`, **buka papan.jpg** | lolos lima pertanyaan di bawah |
| 6. Gerak | `cuplik ... --dari 0 --sampai 240`, putar | aksi terbaca tanpa suara |
| 7. Render | `render ...` (`--shard I/N` di banyak mesin), lalu `rakit ...` | laporan ukur lulus |
| 8. Kanon | `kanon ... --setuju "kata pengguna"` | hanya setelah pengguna menyetujui |

Semua perintah diawali `node tools/film.mjs`. Render yang terputus dilanjutkan dengan perintah yang sama. Mengubah satu shot hanya membuang gambar shot itu.

## Yang dibaca

Baca hanya ini dulu: berkas ini, lalu [docs/DATA.md](docs/DATA.md) saat mengisi data. Kosakata terbaru: `node tools/film.mjs kosakata [jenis]`.
Buka bila perlu: [docs/ARAHAN.md](docs/ARAHAN.md) cerita, kamera, akting. [docs/SERIAL.md](docs/SERIAL.md) seri baru dan kanon. [docs/RENDER.md](docs/RENDER.md) shard, GitHub, suara, waktu. [docs/KEYWORD.md](docs/KEYWORD.md) diagnosis gambar. [docs/BATASAN.md](docs/BATASAN.md) yang belum bisa.
Jangan membaca `engine/` kecuali memperbaiki mesin.

## Aturan keras

1. **Tidak ada seri bawaan.** Isi `tests/seri-uji/` adalah bahan tes. Jangan menyalin tokoh, tempat, alur, atau susunan shot-nya.
2. Medan yang kurang dilaporkan atau diputuskan dari brief, tidak pernah diisi dari seri lain.
3. Tulis tiga logline yang berbeda pada **perbuatan**, bukan pada tempat. Pilih satu, simpan alasannya di `notes`.
4. Jangan mengulang bentuk konflik, pembuka, atau akhir dari tiga episode terakhir. `baru` menampilkannya.
5. Lihat gambarnya. "Tanpa galat" berarti datanya sah, bukan filmnya bagus.
6. Tanpa izin pengguna: jangan memakai kredit suara berbayar, kuota GitHub Actions, atau mengunggah.
7. **Semua teks yang tampak di gambar berbahasa Inggris**: dialog, judul, papan, poster, barang dagangan. `locale` bawaan `en`, dan `cek` menolak kata Indonesia. Tulis Inggris yang wajar diucapkan, bukan terjemahan kata per kata.
8. **Subtitle paling banyak 3 kata sekaligus.** Mesin yang memotong dan menempatkan. Pilih rupanya sekali per seri: `node tools/film.mjs teks --seri S --episode E`, buka gambarnya, lalu isi `subtitle.style`.
9. Laporkan terpisah: yang diukur, pendapat artistikmu, dan yang belum diuji.

## Latar harus ikut bercerita

Tiap tempat menjawab empat hal sebelum shot ditulis, dan jawabannya jadi benda di `profile.json`:

1. **Orang di sini hidup dari apa?** Isi `goods` di gerai, tumpukan, dan tali.
2. **Lambang ceritanya apa?** Satu sampai lima `theme.motif`, muncul di papan, kain, dan lantai.
3. **Siapa yang terkena masalahnya?** Tiga warga atau lebih di `folk`, letaknya masuk akal dengan masalah itu.
4. **Bekas kejadian apa yang tertinggal?** `serpih`, barang setengah jadi, antrean.

Lalu `crowd` membuat warga menoleh dan bersorak pada kejadian utama. Isi tiga lapis: depan, sekitar tokoh, jauh. Jangan menaruh barang di antara kamera dan tangan; benda ramai di pinggir, bukti di tengah tetap bersih.

## Lima pertanyaan untuk papan

1. Tanpa teks, apakah tiga gambar menjelaskan keadaan awal, perbuatan, dan akibat?
2. Apakah tangan dan benda penting terlihat pada saat kontak?
3. Apakah wajah yang bereaksi menghadap kamera?
4. Apakah dua shot berurutan memberi informasi berbeda, bukan hanya sudut berbeda?
5. Apakah ada gambar kosong, tertutup, atau terlalu ramai di sekitar bukti? Apakah latarnya bisa dipakai cerita lain tanpa diubah? Bila ya, latarnya belum bercerita.

Gagal satu: ubah **penyebab terdekat** (letak tokoh, waktu, baru kamera), lalu `papan --shot id`. Setelah dua kali gagal pada shot yang sama, sederhanakan aksinya.

## Bila tidak punya penyimpanan tetap

Tutup jawaban dengan blok `STATE_OUT` berisi isi `out/<seri>/<ep>/progres.json`, `profile.json`, `state.json`, dan `episode.json`. Sesi berikut cukup menempelkannya kembali.
