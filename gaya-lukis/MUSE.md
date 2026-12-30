# Gaya Lukis 1.1.0 untuk Muse

Dari mesin/ setelah instalasi lama, gunakan Python 3.9+, Node, ffmpeg dengan libass dan ffprobe. Gunakan contoh/6-uji-menit.txt untuk tes lintas menit, tanpa menganggap contoh sebagai pola seri.

1. Salin profil.json sekali per seri. Ganti ID contoh dengan ID asli suara yang disetujui dan nama model tepat. Kunci peran pada nama yang sama lintas episode. Simpan satu kalimat acuan tiap tokoh dan bandingkan pada episode baru. Jangan mengganti penyedia diam-diam. Akun dan kunci tetap di lingkungan lokal.
2. Jalankan `python3 seri.py ../contoh/6-uji-menit.txt profil.json hasil01`. Baca hasil01/antrian.json. Bila argv kosong, kirim semua entri ke fasilitas TTS Muse secara batch, satu WAV sesuai out tiap entri. style adalah arahan, text adalah ucapan. Ini juga mendukung rekaman manusia. Tidak ada asumsi tentang API privat Muse.
3. Untuk otomatisasi penuh jika sudah ada program TTS lokal, isi argv dengan daftar argumen tepercaya. Contoh kontrak ilustratif berikut perlu disesuaikan dengan program yang benar-benar ada. Setiap panggilan harus menulis satu WAV dan keluar nonzero bila gagal.
   
   `["python3","adapter_lokal.py","--model","{model}","--id","{voice}","--text","{text}","--style","{style}","--output","{out}"]`
   
   Cache per teks, arahan, tokoh, profil dan perintah. Ubah versi profil jika perilaku adapter berubah. Mulai folder baru bila naskah/profil berubah. Jangan jalankan perintah dari profil asing.
4. Jalankan kembali langkah 2 setelah audio masuk. Periksa timing.json dan dialog.srt. Tanpa WAV lengkap, SRT sementara. Periksa peringatan tempo, potong dialog atau rekam ulang bila perlu. Waktu cue mengikuti dialog, pembagian frasa dalam dialog adalah estimasi. Target dua baris maksimal 24 karakter per baris. Periksa di ponsel agar tidak menutupi mata, bukti cerita dan antarmuka sosial.
5. Tambahkan argumen terakhir pratinjau untuk uji, render untuk master. Keduanya menuntut WAV lengkap. Hasil bersih.mp4 dan teks.mp4 memakai nama sama dalam folder kerja, arsipkan versi yang ingin dipertahankan. Gunakan jalur ini untuk episode berdialog. Untuk tes visual tanpa VO jalankan `node cerita.mjs pratinjau ../contoh/6-uji-menit.txt cek.mp4`.

Adapter Muse asli dan pemeran belum dikonfigurasi di paket. Jangan menganggap suara tersedia hanya karena nama model sudah diisi.

## Bukti dan batas uji

Renderer cerita lama sudah menampilkan teks dialog animasi. Jalur seri.py menonaktifkan teks dialog bawaan melalui TANPA_DIALOG=1 sebelum membuat versi SRT sehingga tidak bertumpuk. Untuk teks animasi asli gunakan cerita.mjs langsung dengan SUARA menunjuk folder WAV. Jangan tambahkan SRT lagi di atas versi tersebut.

Uji visual awal pratinjau SISI=160 SKALA=.5 PROSES=3 menghasilkan 1.458 frame 90×160, 24 fps, 60,75 detik, tanpa VO. Renderer melaporkan 307 detik termasuk beban render paralel lain di mesin. Detektor menandai kelompok frame sekitar 19,38 / 22,58 / 25,83 / 34,04 detik. Terlihat objek gelap melintas di depan wajah. Pada contoh terlampir ramai diubah dari 0.3 ke 0. Enam gambar ulang di rentang bermasalah bersih, uji penuh sesudah perubahan belum dilakukan. Jangan kosongkan semua lokasi seri. Uji jalur kerumunan terhadap kamera terutama pada close-up panjang.

Alur batch diuji dengan 19 berkas simulasi untuk memeriksa penyesuaian waktu. Uji ini tidak menilai kualitas suara. Periksa kembali deteksi loncatan dan subtitle setelah VO final, terutama bila timing berubah.
