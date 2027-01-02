# Batasan

Diperbarui untuk versi di [VERSION](../VERSION).

## Belum ada

- Mesin suara manusia. Suara diimpor.
- Penyelarasan fonem. Gerak mulut adalah perkiraan.
- Pendeteksi tabrakan dan panjat dinding.
- Kartu tiga misi di dalam episode. Penggambarnya ada (`tools/kartu.py`), sambungannya ke `episode.json` belum.
- Judul atau tulisan bebas di layar. Teks hanya mengikuti ucapan.
- Air dalam, kerumunan yang berakting, kendaraan, dan hewan selain kucing serta burung. Bangun bila cerita membutuhkannya.

## Ada, tetapi belum terbukti

- **Rekaman suara manusia dengan gaya ini.** Jalur impornya ada; yang pernah dipakai di gaya ini baru dengungan pengganti.
- Render lewat GitHub Actions untuk gaya ini.
- Ukuran 1080x1920 untuk satu episode penuh. Satu frame sudah dibandingkan: susunannya sama, garisnya sedikit lebih tajam.
- macOS.
- Versi 1.0.0 pernah, dan keluhan dari sana jadi dasar 1.1.0.

## Lemah

- Bunyi langkah kucing kurang meyakinkan.
- Rentang keras-pelan musik di adegan kejar masih sempit.
- Transisi dua gambar tidak didukung di Actions.
- Pemeriksaan kemiripan adegan membandingkan **kode**, bukan gambar. Adegan yang ditulis ulang tetapi tampak sama tetap harus ditangkap mata.
- Mesin membuktikan bahwa bukti naskah **tertulis dan cocok datanya**. Ia tidak bisa melihat apakah buktinya terbaca.
