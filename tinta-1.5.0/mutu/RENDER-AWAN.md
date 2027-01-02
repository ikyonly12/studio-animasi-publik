# Render master di GitHub Actions

Pratinjau dan lembar gambar cukup di komputer kecil. Master 1080x1920 dibagi ke banyak mesin GitHub.

- Yang diunggah ke repo: folder paket, berkas film, rekaman suara, dan `seri-mutu/`. Kuncinya diperiksa ulang di sana. Isi repo publik terlihat semua orang.
- Semua gaya memakai antrean `master-animasi`: satu master pada satu waktu. GitHub menyimpan satu yang menunggu; Run ketiga membatalkan yang kedua.
- Akun gratis menjalankan 20 mesin bersamaan, Pro 40. Potongan selebihnya antre sendiri. Repo privat memakai jatah menit bulanan.
- Perkiraan waktu: detik per gambar dari render kecil, kali jumlah gambar, bagi jumlah mesin bersamaan, tambah beberapa menit persiapan. Batas satu mesin 90 menit; di atas 60 menit, set yang terlalu berat diringankan.
- Gagal karena jaringan: *Re-run failed jobs*. Gagal karena film: lognya menyebut sebabnya.
- Potongan sementara terhapus sesudah 3 hari.

## Hasil

Master 1080x1920, versi ringan 540x960 di bawah 16 MB, gambar sampul, dan `laporan.json`. Keduanya sudah diputar sampai habis; gambar rusak ditolak. Video yang jadi di luar Actions diperiksa dengan `kirim <slug> master.mp4`.

## Render di komputer sendiri

Render yang terputus dilanjutkan dengan perintah yang sama. Perintah lama bisa dijalankan di latar dengan `nohup PERINTAH > catatan.txt 2>&1 &`. Satu render pada satu waktu.
