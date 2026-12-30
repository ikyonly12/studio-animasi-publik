# Diorama Studio 2.4.1 untuk Muse

## Ukur di mesin produksi

Ikuti instalasi utama, jalankan node tools/doctor.mjs lalu python3 tools/ukur.py dari akar. Perlu ffprobe. Setiap sesi membuat folder out/ukur-* baru. Uji tiga potongan independen Raja Emas, termasuk pergantian lokasi. Laporan ukur.json muncul bertahap. Periksa gerak, tekstur, sambungan dan frame kosong pada MP4. Untuk master ulangi dengan python3 tools/ukur.py 1080x1920 2 setelah mempertimbangkan biaya. Simpan jumlah pekerja, beban mesin dan waktu antre. Ulang dua kali untuk mengukur variasi. Jangan mengonversi hasil kecil menjadi janji durasi master.

Di lingkungan pengembangan dengan dependensi lokal tersedia, 270×480, 2 pekerja dan pekerjaan render lain berjalan bersamaan, detik 0–2, 5–7 dan 21–23 membutuhkan 30,45 / 47,70 / 35,55 detik termasuk proses Node. Masing-masing terdekode 60 frame pada 30 fps. Ini pengujian render, tidak mengukur instalasi, audio atau ekspor episode penuh.

## Uji dengar Inggris

Rekam teks yang sama di kedua penyedia, tanpa musik atau efek. Gunakan aksen dan arah akting serupa. Uji satu narasi tenang dan satu peralihan emosi. Contoh naskah asli berikut bisa dibaca satu kali per suara.

> At sunrise, Mara counted the brass keys again. Thirteen. There should have been twelve. Then a little voice behind the locked door whispered, “Please, don't turn the silver one.” Mara looked down. The silver key was already turning in her hand.

Gunakan tools/phonon.py --contoh sesuai petunjuk utama dan ekspor WAV ElevenLabs dari akun yang diizinkan. Jalankan `python3 tools/buta.py phonon.wav eleven.wav dengar01`. Kedua sampel mono 48 kHz disetarakan ke target −16 LUFS dan diperiksa kembali. Kirim hanya A.wav, B.wav dan nilai.csv ke pendengar. Nilai tiap kolom 1–5. Angka 1 mengganggu cerita, 3 dapat dipahami tetapi terdengar dibuat-buat, 5 alami dan konsisten. Catat salah pengucapan dan waktu spesifik. Dengarkan juga satu menit lewat speaker ponsel. Buka kunci.json setelah penilaian. Bila hasil berdekatan, ulang dengan urutan berbeda dan naskah baru. Kunci pilihan per peran beserta model, ID, pengaturan dan WAV acuan. Jangan mengklaim pemenang hanya dari loudness. Jika audio pembanding belum ada, tandai penilaian tertunda.
