---
name: gaya-lukis
description: Membuat video cerita animasi gaya lukisan (tokoh badan pendek, garis tinta, cahaya malam) dari ide sampai mp4. AI cuma menulis KEJADIAN di cerita.txt, mesin yang mengatur sambungan gerak, kamera, akting, cahaya, bunyi, dan tulisan. Pakai saat menulis, memproduksi, atau memperbaiki short atau episode.
---

**Mulai produksi dengan [MUSE.md](MUSE.md).** Gunakan prosedur terbaru di sana bila petunjuk lama berbeda.

# Gaya Lukis

**Tugasmu satu: menulis `cerita.txt`, yaitu siapa melakukan apa, karena apa.**
Jangan menulis kode. Jangan mengatur kamera, sudut, cahaya, atau perpindahan gambar. Jangan membuka isi `mesin/w/`.

## Langkah, kerjakan berurutan
1. **Jawab enam pertanyaan** di bawah, satu kalimat masing-masing. Belum bisa menjawab semuanya, jangan lanjut.
2. **Baca `CERITA.md`** dan satu berkas di `contoh/` yang paling mirip.
3. **Tulis `cerita.txt`.** 10 detik kira-kira 4 momen, 60 detik kira-kira 20 momen.
4. `node cerita.mjs cek cerita.txt` sampai tidak ada `BELUM BISA DIJALANKAN` dan `SAMBUNGAN: utuh`. Tiap pesan menyebut nomor baris dan cara membetulkannya. Kerjakan persis itu.
5. `node cerita.mjs lembar cerita.txt lembar.jpg`. **Lihat gambarnya**, jawab lima pertanyaan di bawah.
6. `node cerita.mjs suara cerita.txt` mencetak kalimat yang harus direkam dan nadanya. Taruh `1.wav`, `2.wav`, ... di folder `suara/` di sebelah `cerita.txt`.
7. `node cerita.mjs pratinjau cerita.txt coba.mp4`. Tonton utuh.
8. `node cerita.mjs render cerita.txt jadi.mp4`. **Sekali saja, sesudah pemilik mengizinkan.**

```
cd mesin && npm install      # sekali saja. Butuh node 20 ke atas dan ffmpeg
```

## Enam pertanyaan sebelum menulis
1. Siapa yang kita ikuti, dan apa yang ia mau **sekarang juga**?
2. Apa yang salah di **detik pertama**, dan kelihatan tanpa penjelasan?
3. Apa yang penonton sudah tahu, tapi tokohnya belum?
4. Kapan tokohnya baru sadar, dan apa yang membuatnya sadar?
5. Apa yang menghalanginya? (jadi momen `TAPI`)
6. Gambar terakhirnya apa, dan pertanyaan apa yang tersisa?

## Satu aturan yang menjaga semuanya
**Tiap momen harus terjadi KARENA momen sebelumnya.** Sebelum menulis momen baru, baca momen di atasnya, lalu ucapkan: "tadi ia sedang ___, KARENA ITU / TETAPI sekarang ___". Tidak bisa diucapkan, momennya salah tempat.

Badan meneruskan yang terakhir ia lakukan. Orang yang lari **tetap lari** di momen berikutnya, juga waktu ia bicara atau menengok. Mau ia berhenti? Tulis sebabnya: `berhenti`, `jatuh`, atau dihadang.

## Lima pertanyaan waktu melihat lembar
1. Tutup semua tulisan. Ceritanya masih kebaca dari urutan gambarnya?
2. Orang yang belum tahu ceritanya mengerti bahayanya dari **gambar pertama**?
3. Di tiap gambar, kelihatan siapa yang bertindak, dan mukanya?
4. Antara dua gambar yang berurutan, ada orang yang tiba-tiba berganti laku tanpa sebab?
5. Ada yang bisa salah dibaca?

Ada yang gagal: buka `DIAGNOSA.md`, ubah **satu baris**, lihat lagi.

## Kalau bingung menulis ceritanya
`cerita/cerita.md`, lalu satu kartu di `cerita/genre/`. Kalimat terasa kaku: `cerita/dialog.md`. Datar: `cerita/ketegangan.md`. Seri: `cerita/RUMUS-SERI.md`. Baca seperlunya, jangan semuanya.

## Minta izin pemilik dulu
Render penuh, suara berbayar, layanan berbayar lain, dan unduhan besar.

## Yang tidak dijamin mesin
Mesin menjaga sambungan gerak, orang yang ditonton tetap di dalam gambar, dan urutan sebab akibat. Ia **tidak tahu** apakah ceritanya lucu, seram, atau menyentuh, dan ia tidak mendengar apakah suaranya enak. Itu kamu dan pemilik yang menilai. Katakan apa adanya waktu menyerahkan hasil.

## Yang sudah diuji, dan yang belum
Sudah: ribuan naskah acak dan naskah rusak (tidak ada yang macet), lima contoh di `contoh/`, satu short 15 detik sampai jadi. Uji sendiri: `node uji.mjs 300`.
Belum: episode penuh lewat jalur ini, dan render di mesin selain mesin pembuatnya. Satu gambar 1080x1920 kira-kira 9 detik di dua inti prosesor. Render terputus: jalankan lagi dengan `DIR=folder` yang sama, gambar yang sudah jadi tidak diulang.
