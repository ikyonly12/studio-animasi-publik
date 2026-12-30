# Batasan dan bukti

Diuji oleh pembuatnya di satu laptop Windows (Celeron N4120, RAM 4 GB, Intel UHD 600). Penilaian gambar adalah pendapat pembuat dari gambar diam dan lembar gerak. **Belum ada orang yang menilai filmnya atau mendengar suaranya.**

## Sudah dibuktikan

| Bukti | Hasil |
|---|---|
| Tes mesin | 21/21 lulus (`node --test tests/inti.test.mjs`, terverifikasi ulang 2026-12-31 di Linux tanpa GPU) |
| Bunyi | 99 pemeriksaan: semua bunyi, suasana, suara tokoh, dan musik terdengar dan sama bila diulang (`npm run test:bunyi`) |
| Klip bersuara | 4 klip, 9 sampai 11 detik, 270x480 dan 4 sampel, **dibuat dengan 2.0.0**; 2.1.0 baru diuji lewat gambar diam: siang, sore, pagi berkabut, malam di dalam ruang |
| Volume | -16,1 LUFS, puncak -1,6 dBTP atau lebih rendah sesudah AAC |
| Pembagian frame | 12 frame lewat 3 bagian dengan urutan acak: hash sama persis dengan render utuh |
| Seri baru | `perahu-pagi` dibuat dari rangka kosong, tanpa isi seri lain |
| Subtitle 2.3.0 | 6 rupa dilihat di gambar 720x1280 siang dan malam; satu cuplikan 12 frame 270x480 membuktikan teks tertumpuk di video dan berganti kata |
| Gambar 2.2.0 | 14 gambar 720x1280, 16 sampel, dari empat episode uji; sekitar 12 detik per gambar ditambah 14 detik memuat di laptop uji |
| Gambar 2.1.0 | 14 gambar 720x1280, 16 sampel, dari empat episode uji; dilihat pada ukuran penuh |
| Lanjutan | `payung/uji-malam` membaca kanon `payung/uji-10` |

| Waktu terukur (Celeron N4120) | |
|---|---|
| Pratinjau 270x480, 4 sampel | 0,6 sampai 0,7 detik per frame; klip 10 detik sekitar 3 menit |
| Papan 7 gambar | sekitar 35 detik |
| Mesin mulai | sekitar 20 detik per potongan 60 frame |
| Tanpa kartu grafis (`--gl swangle`) | 2 gambar papan dalam 60 detik termasuk mulai |
| Render penuh 720x1280, 12 sampel | 4,3 detik per frame (8 frame); film 60 detik diperkirakan sekitar 1,7 jam di laptop ini |

Angka waktu di atas diukur pada 2.0.0. 2.1.0 lebih lambat karena blur per jarak dan isi dunia bertambah.

## Belum diuji

- **Gerak subtitle**: pantulan, sapuan kuas, dan bendera belum ditonton pada kecepatan normal. Waktu kata dengan rekaman suara asli baru diuji dengan data buatan.
- **Teks Inggris**: pemeriksa memakai daftar kata Indonesia. Kata langka bisa lolos, dan ia tidak menilai tata bahasa.
- Huruf beraksen belum ada; `cek` menolaknya.

- **Gerak warga dan `crowd` pada 2.2.0** baru dilihat di gambar diam. Waktu render dengan latar penuh belum diukur per film.
- **Gerak pada 2.1.0**: kedipan blur, rumput, dan motif saat kamera bergerak belum dilihat dalam video.
- Hash pembagian frame pada 2.1.0; angka di atas dari 2.0.0.

- **Muse** atau model lain. Tes sesi bersih hanya membuktikan paketnya berjalan, bukan bahwa model lain menyutradarai dengan baik.
- Render 40 bagian Film Lampion di GitHub Actions belum pernah dijalankan untuk gaya ini (workflow 40 shard gaya lain sudah terbukti di repo publik ikyonly12/studio-animasi-publik, tetapi itu bukan bukti untuk Lampion). Templat siap pasang ada di templat/github/render-lampion.yml.
- macOS dan master 1080x1920 utuh. Linux sudah dipakai untuk tes inti, cek, dan uji menit (tanpa GPU, render gambar sangat lambat: 13 PNG 144x256 dalam 157 detik, papan 2 gambar dalam ~4 menit).
- Film utuh 60 detik (target reguler 2.4.0: 60 detik, 24 fps, 1.440 frame). Uji menit memeriksa 1.440 pose dan urutan pemilik benda dan lolos, tetapi itu bukan film utuh yang dirender dan ditonton.
- Suara orang sungguhan. Dialog tanpa rekaman adalah gumaman sintetis.

## Kelemahan yang terlihat

- Kamera tidak mengarang blocking. Bila tokoh salah letak, `cek` hanya bisa menegur.
- Tidak ada GI atau berkas cahaya. Hanya lampu tempat terdekat yang membayangi; nyala tokoh dan lentera tidak. Pantulan warna adalah pendekatan.
- Tanah tempat aksi datar; tangga dan lantai atas belum bisa dipijak.
- Warga latar bereaksi hanya dengan empat cara (`crowd`) dan tidak memegang benda cerita. Mukanya sederhana; jangan dipakai untuk shot dekat.
- `cek` menghitung isi tempat, bukan menilai apakah isinya cocok dengan cerita.
- Komposisi otomatis kadang menaruh dua tokoh di tepi kiri dan kanan dengan tengah kosong, dan benda di latar depan bisa melintas di depan hidung atau mulut. `cek` belum menangkapnya; lihat papan.
- Pada shot dua tokoh menghadap latar, punggung mereka bisa mendominasi.
- Lima rig dasar dan 15 jenis benda. Sejak 2.4.0 bentuk tokoh bisa divariasikan dari data (`shape:"bawang"` + `siluet`) dan properti koleksi dibuat dari data (`penanda`), tetapi anatomi nonhumanoid/sayap berengsel dan perilaku mekanis khusus tetap memerlukan kode.
- Pohon jauh tampak seperti sapuan bila kabut tebal.
- Musik sederhana; motifnya mudah terasa sama setelah beberapa episode.

## Dibanding tiga video pembanding

| Aspek | Penilaian pembuat | Alasan |
|---|---|---|
| Cerita | belum bisa dinilai | yang dibuat baru uji 9 sampai 11 detik |
| Gambar | tertinggal | bahan dan cahaya naik jauh dari 1.0; kepadatan dunia dan detail kain masih di bawah |
| Penyutradaraan | tertinggal | sebab-akibat terbaca tanpa kata; variasi blocking dan kejutan masih sedikit |
| Animasi | tertinggal | kontak dan langkah tepat; pose besar dan berat badan masih lembut |
| Dunia | tertinggal | tempat berfungsi, tetapi warganya belum hidup |
| Suara | belum diuji | tidak didengar manusia |


## Catatan 2.4.0 (2026-12-31)

- Target episode reguler ditetapkan 60 detik, 24 fps, 1.440 frame, vertikal 720x1280 kerja / 1080x1920 master.
- Bentuk tokoh dan properti koleksi dapat dibuat dari data tanpa mengubah engine (lihat MUSE.md).
- Bukti lokal aktual di mesin Linux tanpa GPU: tes inti 21/21 lolos, uji menit 1.440 pose lolos, cek episode uji lulus. Render gambar lokal adalah bottleneck (SwiftShader): jauh lebih lambat dari klaim laptop pembuat. Produksi realistis lewat GitHub Actions 40 shard di satu repo publik.
- Variabel Chrome yang benar adalah `CHROME_PATH`.
- Adapter suara TTS Muse tersedia di `tools/suara-tts.py` untuk mengisi WAV dialog Inggris per id; kualitas aktingnya belum dinilai manusia.
