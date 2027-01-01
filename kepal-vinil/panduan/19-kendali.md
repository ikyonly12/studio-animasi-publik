# Kendali produksi 3 beta 3

Baca ini sebelum panduan 18. Jangan meminta pemilik membuat kode. Gunakan satu ID episode dan satu nama output stabil untuk semua revisi. Buat sendiri naskah dan set tanpa lokasi bawaan. Node 22+, Python 3.10+ dengan Pillow, numpy, scipy, FFmpeg libass, ffprobe, Chrome. Jalankan perintah dari root. Jangan memanggil render.mjs langsung.

## Hasil akhir yang diminta

Satu video terbaik, bukti shot, daftar kekurangan yang masih terlihat dan satu keputusan berhenti. Tidak ada auto-publish. Jangan mengklaim standar RC tercapai berdasarkan skor atau exit code. Jika sesi terputus, baca production/ID/NEXT_ACTION.md, STATE.json, BEST_VERSION.json dan log terakhir. Jangan ulang tahap yang selesai.

## Sebelum render

Pakai story.json, set.js dan opsional audio/ di episodes/ID/. Baca panduan 18 untuk kontrak renderer. Hubungkan naskah dengan lokasi, pose dan konsekuensi. Tulis premise, turn, ending masing-masing minimal 12 karakter, quote minimal 8 karakter persis dari naskah, reason minimal 12, intent dan consequence minimal 10. Jangan mengisi dummy. Jika ingin akhir terhuyung, pilih finish bernilai stagger. Default mengikuti gerak. Untuk dialog atau desain suara tentukan requiredAudio berupa daftar dari muse, sfx, bed sesuai kebutuhan. Muse menyiapkan WAV masing-masing di episodes/ID/audio/ bersama bed-license.json bila menggunakan musik berizin. sfx.wav menggantikan seluruh efek sintetis. Jaga file privat. Jangan memasukkan audio ke repo tanpa izin.

Satu baris untuk satu aksi. Gunakan miss, hindar, hindar dash atau hindar blink. Dash dan blink memerlukan energi dan waktu pemulihan. Periksa hasil aktual. Sapuan menuju lutut bawah, lutut menuju lutut lawan, uppercut ke kepala, tendangan depan ke panggul. Ini kontak proksi. Periksa posisi kaki, kepala, arah dorongan, interpenetrasi dan kesinambungan senjata di video, terutama bila mengubah motion. Uji opening, momen paling rumit dan ending. Belum ada penyambungan otomatis lintas duel. Jangan memanjangkan demo demi target menit.

## Batas kerja dan keputusan

Target penulisan sampai render final sekitar 40–60 menit hanya sasaran. Batasi pengembangan cerita 5 menit, set dan pencahayaan 12, aksi dan kamera 12, audio 5, pemeriksaan 8, perbaikan 8. Catat waktu sendiri di luar CLI. Batas kode menghitung durasi proses yang dijalankan, tidak mengukur waktu berpikir agen. Setiap runner CI punya penyimpanan dan batas sendiri. Jangan mengulang dispatch secara otomatis.

- Maksimum 18 invokasi produksi lokal per ID, sampai 7 draft/preview penuh gabungan termasuk percobaan gagal, 3600 detik kerja CLI kumulatif. Plan 30 detik, board 240, draft/preview 900, master 1500, tunduk pada sisa anggaran. Status dan cache hit tidak dihitung. Tidak ada retry otomatis. Dua percobaan maksimum untuk input, mode dan tahap identik. Tiga kegagalan berturut-turut dengan sidik sama menghentikan tahap. Dilarang mengganti ID demi reset.
- P0 teknis. Satu diagnosis dan satu upaya terarah. Bila tetap gagal simpan bukti, hentikan.
- P1 kritis. Simpan draft. Maksimal dua revisi dengan hipotesis berbeda. Bila tetap gagal pilih take terbaik, REVIEW_REQUIRED dan berhenti. Jangan menghapus pemeriksaan. P2 satu revisi bila layak. Dua hasil berturut dengan peringatan tidak membaik menutup revisi lokal mode itu. P3/P4 simpan untuk pengembangan berikut. Jangan mengejar angka.
- DRAFT_COMPLETE berarti file utuh tersedia. REVIEW_REQUIRED berarti ada masalah atau perlu evaluasi. BLOCKED berarti jalur ini terhenti. Jangan upload. Pemeriksaan teknis tidak menggantikan keputusan editorial. Gunakan papan dan putar video.
- Cache visual aman untuk perubahan shot dan ekspresi per beat selama set hanya membaca beat aktif untuk keputusan visual. Jangan membaca shot atau ekspresi beat lain melalui spec atau menggunakan state global. Perubahan set, timing dan logika bersama memerlukan render visual ulang. Perubahan audio atau subtitle saja memakai kembali gambar. Jangan gabungkan hasil beda versi. Output lokal hanya ruang kerja. Arsip production/ID/take-NN menyimpan hasil tiap take, dan best-MODE.mp4 mempertahankan versi dengan kesalahan paling sedikit lalu peringatan paling sedikit, bukan penilaian seni. Jangan menimpa naskah aktif secara otomatis. Jika memilih take terdahulu, gunakan arsipnya dan cek ulang kecocokan file. Cache hit menunjukkan jalur arsip yang harus digunakan.
- Saat review, beri catatan frame dan bukti dunia unik tiap benturan. Sertakan story.json.inspection.json hasil CLI serta story.json.review.json yang sudah diperiksa di samping story.json. Jangan mengarang pengamatan. Master menolak review lama, masalah teknis kritis dan audio wajib yang hilang. Jika hasil master bermasalah, pertahankan sebagai bahan review. CI perlu set.js, input, dua dokumen dan seluruh dependensi audio yang diizinkan serta sama dengan lokal. Jangan kirim apapun bila belum diizinkan.

## Evaluasi kreatif satu kali

Berikan nilai dengan bukti timecode untuk cerita 15, koreografi 20, kamera 15, akting 10, dunia 10, cahaya 8, impact 10, audio 7, editing 5. Gunakan hanya untuk membandingkan take. Cek perubahan posisi saat cut, proporsi tubuh, ledakan tanpa kontak, ruang kosong, keterbacaan pada ponsel dan cerita tanpa audio. Bandingkan dengan RC bila tersedia. Pilih satu prioritas terbesar. Jangan mengulang demi 90. Bila tidak dapat menonton, laporkan keterbatasan dan tahan publikasi.
