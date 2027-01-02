# Gaya gabungan

## Siapa memimpin apa

| Aspek | Pemimpin | Alasan | Terapan di sini |
|---|---|---|---|
| Tokoh, wajah, ekspresi | Video 2 | bentuk mulut berganti jelas, alis dan sendi lengan terbaca di ukuran kecil | `Puppet`, `swap`, kepala besar |
| Bahan dan tepi | Video 2, kedalaman relief dari video 1 | jahitan memberi skala; relief video 1 bertahan di cahaya rendah | `compile()`, `puff`, `seam` |
| Dunia dan pembukaan | Video 3 | peta garis menjadi dunia adalah kaitan paling kuat di detik pertama | `tileGround`, `standee`, `foldBox` |
| Kamera | Video 3 | selalu bergerak bersama subjek; permintaan pembuat film: long take selama set sama | `track`, `BEATS` |
| Cahaya | Video 1 untuk drama, video 3 untuk perjalanan waktu | video 1 berani gelap; video 3 mengubah siang ke malam sambil jalan | `looks`, `lamps` |
| Ritme pose | Video 2 dan 3 | video 1 menahan pose 3 sampai 5 frame; di long take tokohnya terlihat beda fps dari kamera | tiap frame, sama dengan kamera |
| Transisi | Video 2 | iris mengintip dan awan debu menutup cut dengan benda di dalam dunia | `irisOpen`, iris penutup |
| Warna | satu palet milik kita | mencampur tiga palet membuat gaya bentrok | `styles.js` |

Aturan anti-bentrok: satu bahan untuk semua benda dalam film, satu arah cahaya per shot, dan ornamen padat hanya di gaya `cetak`.

## Angka acuan terukur

| | Video 1 | Video 2 | Video 3 |
|---|---|---|---|
| Terang rata-rata | 0,27 | 0,50 | 0,48 |
| Kejenuhan | 0,63 | 0,51 | 0,55 |
| Merah dibagi biru | 3,2 | 1,7 | 1,8 (0,63 di malam) |
| Piksel terpotong putih | 0% | 0% | 0% |
| Ketajaman puncak / pinggir atas | 3x | 2x | 3x |
| Loudness | -14,1 LUFS | -14,2 | -14,1 |

Semua diukur dari berkas yang diberikan, yang sudah terkompresi. Pakai sebagai arah, bukan target yang harus dikejar sampai desimal.

## Cacat dan obatnya

| Terlihat | Sebab | Obat |
|---|---|---|
| Wajah gelap di siang hari | cahaya utama tertutup topi | naikkan `look.fill`, turunkan `ao[1]` |
| Tokoh jadi siluet di malam | tidak ada lampu di sisi kamera | satu `lamp` hangat di depan-atas tokoh, beri alasan di cerita |
| Tokoh seperti berganti kulit | cahaya mengalikan warna kulit | `even` 0,85; tes kulit membandingkan pipi di tujuh waktu |
| Malam datar | tokoh dan latar sama gelap | `rim` biru dari belakang atas |
| Dunia sepi | tidak ada yang hidup selain tokoh | 2 atau 3 jenis kehidupan latar yang benar-benar masuk bingkai (ayam, asap) dan warga yang bereaksi |
| Terlihat stiker | bibir pucat rata | `lipK` turun, biarkan bibir berarah |
| Terlihat plastik | serat hilang, relief halus | `fibN` naik, `mottle` naik |
| Neon | palet jenuh dikali `con` | `sat` di bawah 1, `con` di bawah 0,3 |
| Dunia kosong | lantai terbuka di bidang tajam | kelompok 4 sampai 6 benda berbeda, sisakan jalur aksi |
| Benda besar menutup tokoh | properti depan di tengah layar | geser ke sepertiga pinggir |
| Ujung dunia terlihat | kamera terlalu datar | naikkan `pos.y`, atau pasang bukit dan langit |
| Tangan melayang | sudut ditebak | `pegang` ke titik benda |
