# Arsy • petualangan aksi

Utamakan dokumen ini untuk konflik dengan alur R1. Baca panduan lain saat relevan. Pertahankan identitas tinta, suara, watak dan persetujuan yang diminta pengguna. Arsy mampu merencanakan, berlari, membaca risiko, salah menilai dan memperbaiki keputusan. Humor timbul dari taktik atau konsekuensinya. Jangan membuatnya sekadar melintasi latar.

## Sebelum coding

Pilih satu kemampuan yang diuji, tujuan yang terlihat, batas waktu yang bisa dilihat dan harga kegagalan. Gambar peta sambungan. Untuk tiap set baru tentukan geografi, titik masuk, jalan keluar, penanda skala, hambatan yang bergerak dan benda yang berubah akibat pilihan Arsy. Perubahan warna, arah kamera atau nama tidak menghitung lokasi baru. Jaga benda, kondisi tubuh, waktu dan arah layar saat pindah. Hindari variasi kamera yang membalik sumbu aksi tanpa reorientasi.

Misalnya paket harus tetap tegak. Arsy melihat bandul penyeberangan turun, sprint mengejar celah. Di geladak miring ia menangkap paket yang meluncur sehingga kehilangan jalan keluar. Ia memanfaatkan tali tambat untuk mengubah arah dan sampai di dermaga tujuan, lalu penerima membuka paket dan memperlihatkan alasan paket harus tegak. Ini ilustrasi logika saja. Buat rute, bahaya, keputusan dan solusi asli dari naskah tiap episode.

Tunjukkan jarak sebelum lompatan, tumpuan sebelum lepas, lengkung pusat massa, benturan dan pemulihan. Variasikan mendekat, menjauh, menyilang, naik, berhenti. Ubah ritme saat informasi baru muncul. Sertakan bukti reaksi dunia dan bunyi yang sinkron. Satu motion terdaftar boleh berisi beberapa aksi rangkai. Nama motion saja tidak menghasilkan gerak. Cek siluet tanpa audio dan dengarkan ritme tanpa gambar.

## Tatapan dan pengukuran

Pada S.aktor('anak', {...}) tambahkan fokus:'ibu'. Pasang fokus:'anak' pada ibu selama kontak mata. Bisa juga fokus:t=>t<1?'ibu':t<3?posisiPaket(t):null dengan posisiPaket mengembalikan Vector3 dunia. Gunakan posisi objek aktual. Untuk pindah halus interpolasi posisi sasaran beberapa frame, dahului badan dengan mata. Putar torso jika target di belakang. Perlihatkan penyebab, garis pandang dan reaksi. Saat reverse shot pastikan arah dan tinggi mata cocok. Gunakan mutual hanya pada two-shot yang memperlihatkan kedua wajah. Ukur tatap bergantian pada dua shot terpisah dengan mutual false. Bandingkan juga pupil di gambar akhir, karena galat matematis kecil belum menjamin mata terbaca.

Simpan episodes/ID/misi.json bersama pembedahan. Contoh struktur berikut harus diganti sesuai episode. Gunakan rig aktual kuas-NAMA dari S.aktor, termasuk hero. Masukkan seluruh tatapan penting. Untuk tujuan benda gunakan target "titik". Untuk solo, tunjukkan tatapan tujuan sebelum aksi.

~~~json
{"hero":"kuas-anak","route":[
 {"shot":"s020","challenge":"palang turun","decision":"sprint ke celah","result":"masuk geladak"},
 {"shot":"s050","challenge":"muatan bergeser","decision":"tangkap kotak","result":"jalur tertutup"},
 {"shot":"s080","challenge":"jarak melebar","decision":"loncat ke dermaga","result":"paket tiba utuh"}],
 "gaze":[{"shot":"s010","actor":"kuas-anak","target":"titik"},{"shot":"s090","actor":"kuas-anak","target":"kuas-ibu","mutual":true}],
 "calm":["s040"]}
~~~

Untuk style-03 mulai 40 detik, siap memeriksa urutan rute, minimal tiga set aktif masing-masing total dua detik, maksimal 70 persen satu set, tiga jenis aksi selain diam/jalan dan sekitar setengah detik gerak cepat di layar pada shot rute. Gunakan rangkai untuk telemetri. Aksi kustom perlu mengekspor bagian dengan jenis, mulai, akhir dan laju. Tatapan yang dicantumkan harus terukur sekitar seperempat detik berturut-turut, galat maksimal 10 derajat, mata cukup terbuka dan wajah terlihat. Angka ini pilihan awal produksi, belum dikalibrasi penonton. Sertakan action-qc.json dan misi.json di repo produksi. Nama set berbeda, teks asal isi, target titik palsu atau gerak di luar bidang bisa mengelabui hitungan. Periksa visual. Jangan mengganti id, memendekkan film atau memalsukan persetujuan demi lolos.

## Jalur hemat dan batas kerja Muse

Gunakan dari root proyek, satu langkah sesuai kebutuhan dan izin yang ada.

~~~sh
python tools/produksi.py ID direct
python tools/produksi.py ID pratinjau
python tools/produksi.py ID pratinjau s020,s050
python tools/produksi.py ID animatic
python tools/produksi.py ID siap
~~~

Baris ketiga hanya untuk revisi terarah. Lihat papan gambar, ukur risiko, periksa gerak kritis dengan draft rentang frame lokal pada fps asli. Jangan menjalankan ulang animatic lengkap untuk perubahan satu pose. Setelah timing dan audio terkunci, gunakan satu pratinjau adaptif bersuara untuk persetujuan animatic. Kolom calm opsional hanya untuk shot tenang tanpa gerak kamera bermakna, dialog sinkron, aksi, perpindahan tatap, gerak benda atau detail penting. Bila ragu kosongkan. Mode ini dapat menahan gambar empat frame pada shot tersebut. Shot rute, tatapan terdaftar, sambungan transisi dan data basi tetap penuh. Durasi, audio dan master tidak diubah. Bila pengguna meminta animatic penuh, hapus isi calm. Jangan pakai animatic sebagai master.

Baca produksi-r2.json. Maksimum 20 panggilan per episode, dua kegagalan berurutan per langkah, tanpa retry otomatis. Batas direct 180 dtk, pratinjau 900, siap 240, animatic 1800. Catat hasil terakhir, error pertama dan perbaikan spesifik. Satu percobaan perbaikan setelah penyebab berubah. Jika tetap gagal berhenti, simpan bukti dan laporkan. Batas adalah penghenti kerja lokal, bukan estimasi durasi. Jangan hapus ledger atau pindah ke CLI langsung untuk melewati batas. Jika terputus, pastikan PID dan proses turunannya sudah mati sebelum membersihkan lock yatim. Lanjutkan setelah pengguna menyetujui anggaran baru dengan mengarsipkan ledger lama. Wrapper tidak mengendalikan penalaran agen, CLI langsung, layanan eksternal atau Actions.

## Audit biaya

- Perencanaan berulang, membaca semua dokumen tiap revisi, persetujuan yang diulang dan pembangunan aset tanpa peta meningkatkan waktu tunggu. Simpan keputusan terdahulu. Minta persetujuan hanya pada tahap yang perlu. Pisahkan waktu tunggu manusia dari kerja mesin.
- Instalasi dan bundling mahal. Pertahankan dependencies sesuai lockfile dan cache tepercaya. Pisahkan file per panggung, data varian per shot dan audio. Perubahan kode umum bisa membatalkan banyak cache. Jangan menghapus cache tiap revisi.
- Pratinjau sekarang memakai registry yang sama untuk pembedahan dan kompilasi, kelompok maksimal enam shot per panggung dan file varian. Animatic memanfaatkan kelompok hingga enam per panggung. PNG disimpan lewat rename, Chrome gagal awal dilaporkan dan waktu tunggu kunci dibatasi 90 detik. Gunakan satu Chrome berat pada RAM kecil.
- Pada uji lokal tiga shot satu frame per shot, 6,489 detik terpisah menjadi 4,357 detik gabungan, PNG identik, putaran cache nol gambar baru. Ini tidak mengukur episode penuh. Uji tatapan dua rig memeriksa geometri, bukan persepsi manusia.
- Dulu 188 frame menghabiskan 235 detik menurut docs/BENCHMARK.md. Encoding dan audio tetap memakan waktu setiap merakit film. Cache gambar saja tidak menghilangkan mix, transisi, overlay, ffprobe dan pengukuran loudness. Hindari merakit ulang sebelum diperlukan. Ukur waktuDetik di laporan, ruang disk, waktu unduhan, TTS dan antrean terpisah. Jangan turunkan kualitas master, hapus set atau pangkas gerak untuk mengejar waktu.
- Cek master penuh terhadap naskah dan audio, termasuk arah mata, kaki, perpindahan ruang, kontinuitas barang dan sinkronisasi. Jangan menandai hasil final dari skor otomatis saja.
