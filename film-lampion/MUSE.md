# Film Lampion 2.4.0 untuk Muse

Target episode reguler 60 detik, 24 fps, 1440 frame, vertikal. Isi frames dan size secara eksplisit. Gunakan [720,1280] untuk kerja, [1080,1920] jika master Full HD diminta. Durasi lain mengikuti brief. Sisakan waktu untuk akibat keputusan sebelum akhir. Hitung durasi dialog asli sebelum menetapkan frame. Jangan memperlambat short untuk memenuhi target.

## Bentuk baru di profile.json

Contoh nilai di dalam characters.ID, pertahankan colors dan properti asli.

```json
{"shape":"bawang","siluet":{"kepala":[0.93,1.1,0.88],"badan":[1.1,1,0.9],"rusuk":14,"lipat":8}}
```

Tiga angka mengubah radius bawah, tengah dan atas sebagai kurva halus. Rentang 0.85 sampai 1.15. Rusuk dan lipat bilangan bulat 4 sampai 20. Lima rig dasar tetap dipakai untuk sendi dan ekspresi. Cek muka, profil, tangan menggenggam dan duduk sebelum menyetujui bentuk. Sayap berengsel atau anatomi nonhumanoid masih butuh kode.

Tambahkan properti koleksi pada akar profil. Contoh nilai koleksi berikut.

```json
{"penanda":{"parts":[{"shape":"box","size":[0.08,0.12,0.03],"color":"#9c502a"},{"shape":"ring","size":[0.028,0.005],"at":[0,0.08,0]}],"grip":{"one":[0,0.04,0]}}}
```

Dalam props episode gunakan {"id":"tag","type":"@penanda","in":"naya","hand":"right"}. Ganti naya dengan pemeran aktif. Mendukung box, cylinder, cone, sphere dan ring. Satuan meter, rotasi radian. Perilaku mekanis khusus seperti payung membuka tetap memerlukan animasi tersendiri.

## Uji setelah instalasi

Jalankan dari akar paket. Gunakan Chrome seperti renderer biasa.

- node --test tests/inti.test.mjs
- node tests/menit.mjs memeriksa 1440 posisi dan urutan pemilik.
- node tests/menit.mjs 120 menambahkan pengukuran pose setiap frame dan 13 PNG 144×256 satu sampel di out/menit. Angka 1 menggambar semua frame dan jauh lebih mahal. Hapus folder hasil uji sebelumnya atau pisahkan sebelum menghitung jumlah PNG.
- Tes ini merentangkan titik waktu adegan uji dan mengganti properti serta bentuk tokoh. Jangan jadikan contoh tempo episode atau bukti master selesai.
- Untuk anggaran aktual, ukur tiga rentang berbeda dengan resolusi dan sampel final, termasuk kerumunan dan cahaya terberat. Catat detik kerja per frame. Kalikan dengan jumlah frame dan bagi paralelisme terukur, tambahkan antrean, transfer dan rakit. Jangan menjanjikan 1,7 jam atau akselerasi linear. Gunakan cache dan shard bawaan. Pastikan render ulang setelah mengganti profil.

Hasil uji lokal revisi ini dengan tiga proses POV berjalan bersamaan, 21/21 tes inti lolos. Jalur menit memeriksa 1.440 pose dan menghasilkan 13 PNG dalam 38,1 detik termasuk startup. Pada inspeksi gambar, dua sudut uji lama menghalangi aksi. Kamera d dan e di tes baru diubah agar tangan dan hubungan kedua tokoh lebih terlihat. Tinjau juga catatan kamera di film-ukur.json. Daftar peringatan gerak kosong tidak menjamin kontak jari atau framing sempurna.
