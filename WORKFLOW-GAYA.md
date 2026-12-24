# Workflow pengembangan gaya animasi

Edisi 2.0, 24 Desember 2026. Disusun dari workflow awal pengguna (`CLAUDE.md`) dan evaluasi E01 sampai E51 selama mengembangkan `style-02` Golek Dermaga.

Berkas ini untuk **membuat gaya baru**. Untuk membuat episode dengan gaya yang sudah ada, pakai `skill/SKILL.md`.

Bila isinya berbeda dengan `CLAUDE.md`, ikuti berkas ini. Yang sudah berubah: laju gambar 24 fps (dulu 30), motivasi wajib di tiap shot, satu cerita satu video utuh, dan suara dipilih per episode.

---

## 0. Prompt untuk membuka sesi baru

Salin ini ke chat baru, lampirkan video atau gambar referensi, lalu isi bagian dalam kurung siku. Baris yang tidak diketahui boleh dihapus.

> Kita akan membuat gaya animasi baru di folder `studio`. Baca `WORKFLOW-GAYA.md` sampai habis, lalu `STATE.md`, `DECISIONS.md`, dan `CONTINUITY.md`. Ikuti gerbangnya satu per satu.
>
> Referensi: [video/gambar terlampir, dan apa yang gue suka darinya]
> Rasa yang gue mau: [misalnya seram, lucu, hangat, megah]
> Yang gue tidak mau: [misalnya boneka kayu lagi]
> Untuk channel: [kalau sudah tahu]
>
> Jangan mengubah `style-02`. Mulai dari Gerbang 1, lalu tunjukkan tiga arah berdampingan dan berhenti supaya gue memilih. Jangan render video dan jangan memakai layanan berbayar tanpa izin gue.

Bila sesi barunya bukan di komputer ini, lampirkan juga ZIP `studio-animasi`. ZIP tidak memuat `CLAUDE.md`, `STATE.md`, `DECISIONS.md`, `EVALUASI.md`, `CONTINUITY.md`, dan `references/`. Lanjutkan tanpa berkas itu; pelajaran pentingnya sudah ada di sini.

---

## 1. Pelajaran terbesar dari style-02

### Yang lolos dari semua uji, tetapi langsung terlihat oleh pengguna

| Yang dilihat pengguna | Kenapa terlewat | Aturan sekarang |
|---|---|---|
| Tokoh tidak punya kaki (E12) | Semua gambar uji memakai meja yang menutupinya | Tokoh dilihat utuh dari empat arah, dua pose, tanpa benda |
| Gerak kaku, seperti beda fps dengan dunianya (E28) | Hanya still yang dinilai; klip memakai gambar berulang | Gerak dinilai dari klip. Tokoh, kamera, dan dunia memakai 24 fps yang sama |
| Suara perempuan, tokoh tampak laki-laki (E47) | Gender tidak pernah dicatat | Gender dan umur terbaca dari siluet, tercatat, dan diperiksa mesin |
| Cerita terpotong per babak | Salah memahami bentuk hasil akhir | Satu cerita, satu video utuh |
| Revisi dilakukan sesudah render | Cacat baru dicari di tahap yang mahal | Semua revisi selesai di tahap kode |

**Kesimpulannya:** uji angka hanya menemukan kesalahan yang sudah terpikirkan. Sebelum menyerahkan apa pun, lihat hasilnya seperti penonton yang baru pertama kali melihat.

### Yang berhasil dan layak diulang

- Tiga arah dibandingkan dengan aksi, kamera, dan ukuran tokoh yang sama. Pengguna bisa langsung memilih, bahkan menggabungkan dua arah (bentuk A dan cahaya C).
- Satu aturan dunia per cerita menghasilkan gerak, bunyi, dan ketegangan sekaligus. Contoh: prajurit hanya hidup saat drum berbunyi.
- Gerak, bunyi, dan kontak diambil dari satu sumber data, jadi selalu cocok.
- Warna khas tiap cerita membuat adegan dikenali tanpa mengganti gaya.
- Kasus ekstrem (badai, kerumunan 96 prajurit) membongkar kelemahan yang tidak muncul di adegan tenang.

### Yang membuang waktu

- Menilai dari satu sudut. Tangan melayang dan kerah tembus baru terlihat dari samping (E04, E13).
- Menulis "selesai" sesudah memeriksa satu frame (E13).
- Mengurus detail latar sebelum tokoh dan geraknya benar.
- Membedakan tokoh dari warna baju. Yang bekerja: bentuk kepala, rambut atau topi, badan, dan bahan.
- Membuat muka berekspresi, tetapi lupa menghubungkannya ke ucapan di semua adegan (E49).

---

## 2. Aturan tetap

1. **Gaya lama tidak disentuh.** Gaya baru punya folder dan ID sendiri, misalnya `style-03`.
2. **Mesin diwarisi, identitas tidak.** Lihat bagian 3.
3. **Referensi dipelajari prinsipnya.** Jangan meniru tokoh, dunia, busana, gaya teks, atau ceritanya.
4. **Semua yang ada di frame punya alasan**, termasuk gerak kamera.
5. **Tiga hal dipisahkan dalam laporan:** yang terukur, pendapat artistik, dan pilihan pengguna.
6. **Hanya pengguna yang meluluskan gaya.** Status "lolos uji" bukan "disetujui".
7. **Minta izin** sebelum render penuh, kuota GitHub Actions, kredit suara, atau unduhan.
8. Semua dibuat dari kode. Tanpa Blender dan tanpa generator gambar.

---

## 3. Yang diwarisi dan yang wajib baru

| Diwarisi apa adanya | Boleh dipakai, harus ditinjau | Wajib baru |
|---|---|---|
| Waktu 24 fps dan rana (`engine/core`) | Rig, tangan, kaki, IK (`engine/characters/rig.js`) | Bentuk kepala dan proporsi |
| Renderer (`engine/render`) | Ekspresi, mulut, dan muka berbicara | Mata: bentuk, ukuran, cara berkedip |
| Pegas, langkah, tatapan, genggaman (`engine/motion`) | Kosakata kamera dan ritme potongan | Bahan dan tekstur utama |
| Sutradara, motivasi, naskah (`engine/director`) | Langit, air, hujan, kabut (`engine/fx`) | Palet dan arah cahaya |
| Suara, mulut, mix (`engine/audio`) | Musik dan bunyi | Dunia, bangunan, tumbuhan |
| Pratinjau, animatic, render, paket (`tools`) | Rasa gerak: berat, hentakan, kelenturan | Teks layar dan ciri channel |

**Uji pembeda:** jadikan tokoh dan dunianya siluet hitam selebar 180 piksel, sandingkan dengan `style-02`. Bila keduanya masih tampak satu keluarga, gayanya belum cukup baru. Mengganti warna atau bahan saja tidak cukup.

### Ikatan yang masih ada ke style-02

Per 24 Desember 2026 mesinnya sudah umum, tetapi bagian ini masih menunjuk langsung ke gaya lama:

- semua `scenes/*/varian.js`, sehingga adegan lama **tidak** otomatis berganti gaya;
- `tools/adegan.mjs`, tempat registry adegan dibuat;
- `tools/still.mjs`, `tools/animatic.mjs`, `tools/bingkai.mjs`, `engine/audio/mix.py`, `skill/template/episode.json`, dan `.github/workflows/uji.yml`;
- warna yang tertulis langsung di sebagian `engine/world/`;
- `engine/materials.js`, yang mengenal bahan kayu, lempung, dan kain.

Cari semuanya dengan:

    grep -rn "style-02" engine scenes tools skill .github

Bedakan contoh perintah dari kode yang benar-benar terikat. Ubah yang terikat menjadi parameter, dengan nilai bawaan tetap `style-02`. Sesudahnya semua uji lama harus tetap lulus dan gambar gaya lama tidak boleh berubah.

---

## 4. Tujuh gerbang

Kerjakan berurutan. Gerbang berikutnya baru dibuka bila bukti gerbang ini ada. Dua gerbang menunggu keputusan pengguna.

### Gerbang 1. Bedah referensi

1. Simpan aslinya di `references/<id>/source/`. Ukur durasi, fps, ukuran, potongan, dan kenyaringan.
2. Tinjau seluruh durasi, lalu frame berurutan pada gerak cepat, kontak tangan, dan perubahan muka.
3. Tulis tiga daftar: prinsip yang diambil, kelemahan yang akan dikalahkan, dan ciri yang tidak boleh ditiru. Sertakan detiknya.
4. Bila ada beberapa referensi, tentukan satu pemilik untuk tiap aspek: bentuk, bahan, cahaya, gerak, kamera, cerita.

**Bukti:** `references/<id>/analysis.md`. Contoh yang baik: `references/ref-01/analysis.md`.

Tanpa referensi, minta penjelasan singkat dari pengguna. Jangan mengarang analisis.

### Gerbang 2. Kontrak gaya

Tulis `styles/<id>/bible.md` sebelum menulis kode bentuk:

- Premis satu kalimat, dan apa yang dikenali dalam dua detik.
- Bentuk kepala, mata, tangan, badan, kaki, serta cara membedakan umur dan gender.
- Bahan utama dan **akibatnya pada gerak**. Kertas terlipat, tanah liat melar, kain berkibar, logam berdetak.
- Palet, warna bayangan, sumber cahaya utama, dan cahaya tepi.
- Dunia: jenis bangunan, tumbuhan, dan kepadatan.
- Kamera, ritme, musik, dan gaya teks.
- Lima ciri wajib dan lima larangan. Minimal satu larangan menyebut ciri `style-02`.

**Bukti:** kontrak lengkap dan tabel beda terhadap semua gaya yang sudah ada.

### Gerbang 3. Tiga arah, lalu pengguna memilih

1. Satu aksi netral yang memakai mata, tangan, dan benda. Contoh: seseorang membuka kotak dan sesuatu di dalamnya mengejutkannya.
2. Aksi, kamera, ukuran tokoh, dan benih acaknya sama. A menguji arah utama, B bentuk lain, C bahan atau cahaya lain.
3. Tokoh berdiri **utuh dari kepala sampai kaki** di salah satu gambar.
4. Tampilkan berdampingan pada ukuran penuh, lebar 180 piksel, dan siluet hitam. Sertakan `style-02` sebagai pembanding.
5. Sertakan pula klip 2 detik kasar tiap arah. Gaya adalah bentuk **dan** gerak; dulu ini tidak dilakukan, dan kekakuannya baru ketahuan belakangan.

Tulis kekuatan dan kelemahan tiap arah, beri satu rekomendasi, lalu **berhenti**. Pengguna boleh menggabungkan arah.

**Bukti:** lembar perbandingan, dan pilihan pengguna tercatat di `DECISIONS.md`.

### Gerbang 4. Tokoh

Buat dua tokoh yang berlawanan, misalnya anak dan orang tua, atau laki-laki dan perempuan. Satu tokoh tidak membuktikan gayanya bisa membedakan orang.

- [ ] Empat arah, dua pose, tanpa benda. Kaki, telapak, dan leher terlihat.
- [ ] Umur dan gender terbaca dari siluet, tanpa suara. Tercatat di `engine/characters/profil.json`.
- [ ] Netral, curiga, kaget, takut, lega, tertawa, dan **berteriak**.
- [ ] Bicara: mulut, alis, mata, pipi, dan kepala ikut bergerak.
- [ ] Mata melirik jauh tanpa menjadi putih semua. Kedip bersih.
- [ ] Tangan menggenggam, menunjuk, melepas, dan menyentuh benda, dilihat dari dua sudut.
- [ ] Tidak ada yang tembus di antara dua pose: rambut, kain, jari, topi.
- [ ] Terbaca di tempat terang, teduh, dan gelap.

**Bukti:** lembar tokoh, lembar ekspresi, dan klip bicara.

### Gerbang 5. Gerak

Buat klip, bukan still:

- jalan, berhenti, lalu menoleh;
- satu serah-terima benda;
- satu aksi cepat dan satu diam selama dua detik.

- [ ] 24 gambar berbeda tiap detik, tanpa frame berulang, kecuali gayanya memang patah-patah dan tertulis di kontrak.
- [ ] Tokoh, kamera, dan dunia memakai laju yang sama.
- [ ] Ada ancang-ancang, berat, dan gerak susulan. Diam tetap bernapas.
- [ ] Kaki tidak meluncur dan tidak melayang.
- [ ] Tidak ada lompatan posisi antarframe pada tokoh, benda, dan kamera.
- [ ] Bahannya terasa dari cara bergerak.

**Bukti:** klip, hasil uji angka, dan catatan tinjauan frame berurutan di sekitar kontak.

### Gerbang 6. Dunia, cahaya, dan kasus ekstrem

1. Satu tempat dengan denah tetap, dilihat dari tinggi, sejajar mata, dan dekat.
2. Dua suasana cahaya yang jelas berbeda.
3. **Satu adegan ekstrem** yang paling mungkin merusak gaya ini: badai, kerumunan, gelap, api, atau kejar-kejaran.
4. Satu shot dialog dekat dengan teks layar. Teks tidak menutupi mulut atau tangan.
5. Ukur waktu render per frame. Gaya yang terlalu berat harus disederhanakan sekarang, bukan saat episode sudah jadi.

**Bukti:** lembar gambar, angka biaya, dan uji baru untuk aturan dunianya.

### Gerbang 7. Episode percobaan, lalu pengguna menilai

1. Satu cerita utuh 20 sampai 30 detik dengan narator, dua tokoh berdialog, dan tempo sedang ke cepat. Pembuka memuat masalah, pertanyaan, dan "bagaimana kalau" (`skill/PROMPT.md`).
2. Jalankan:

       node tools/direct.mjs --episode <id>
       node tools/naskah.mjs --episode <id>
       node tools/pratinjau.mjs --episode <id>
       node tools/animatic.mjs --episode <id> --k 0.5 --s 4 --out out/<id>-r001

3. Perbaiki semua temuan di tahap ini. Berikan animatic bersuara kepada pengguna.
4. Render final hanya sesudah pengguna setuju.

**Lulus** bila pengguna berkata gayanya diterima. Baru sesudah itu simpan acuannya di `styles/<id>/approved/`, buat profil channel di `channels/`, daftarkan nilainya (`node tools/nilai.mjs --tulis 1`), dan masukkan ke paket.

---

## 5. Cara menilai

Setiap hasil punya status sendiri: **draf**, **teruji teknis**, **ditinjau artistik**, **diterima pengguna**, atau **perlu revisi**.

Nilai tiap gerbang dengan pertanyaan ini, jawab dengan bukti gambar:

1. Dikenali dalam dua detik, tanpa judul?
2. Tertukar dengan gaya kita yang lain?
3. Siapa melakukan apa, terbaca dalam satu detik?
4. Tokoh terasa hidup saat diam?
5. Apa yang akan dikeluhkan penonton yang baru pertama melihat? Tulis minimal tiga.
6. Adakah yang muncul di frame tanpa alasan?

Tingkat temuan: **P0** menahan segalanya (badan hilang, aksi tak terbaca, identitas berubah). **P1** diperbaiki sebelum gerbang berikutnya (kaku, muka gelap, tidak sesuai suara). **P2** dicatat dan boleh menunggu (detail latar, optimasi).

Catat di `EVALUASI.md` dengan nomor berikutnya, mulai E52: apa yang terlihat, frame berapa, dugaan sebab, perbaikan, dan bukti ulang.

---

## 6. Hemat waktu di laptop ini

- Celeron N4120 dengan RAM sekitar 4 GB: satu pekerjaan render pada satu waktu. Jangan mengubah `engine`, `scenes`, atau `styles` selama pratinjau berjalan.
- Mulai dari gambar kecil dan sampel rendah. Perbesar hanya frame yang diragukan:

      node tools/draft.mjs --adegan scenes/<id>/stage.js --varian scenes/<id>/varian.js --vf "a:0,24;b:0,24" --s 8 --k 0.4 --out cache/<id>

- Gambar final 720 x 1280 pada 48 sampel pernah memakan 14 sampai 29 detik per frame. Pada gambar diam, 10 sampel sudah sulit dibedakan dari 20.
- Lihat beberapa sudut dalam satu lembar gambar, bukan satu per satu.
- Jangan menjalankan dua sesi yang mengubah `engine/` di folder yang sama. Pakai cabang atau worktree sendiri, dan commit pekerjaan lama dulu.

---

## 7. Kelemahan style-02 yang masih terbuka

Gaya baru sebaiknya menyelesaikannya sejak awal:

| Kelemahan | Kesempatan di gaya baru |
|---|---|
| Muka figuran hanya cat (E48) | Rancang muka sederhana yang tetap bisa berekspresi |
| Muka datar atau gelap di tempat teduh (E26, E27) | Tetapkan cahaya pantul sejak kontrak gaya |
| Gerak sangat cepat tampak bergaris pada sampel rendah (E45) | Rancang garis atau bentuk gerak yang memang bagian dari gaya |
| Teks layar bisa mendahului suara (E42) | Ambil waktu kata dari rekaman |
| Gerak mulut masih perkiraan (E46) | Bentuk mulut sederhana dan tegas lebih memaafkan |
| Peralihan antar-shot hanya potongan | Satu peralihan khas yang bermotivasi |
| Semua cerita memakai satu keluarga bentuk | Lima channel memerlukan bentuk, gerak, dan narator yang berbeda |

YouTube tidak memonetisasi cerita bertemplate, dan hukumannya bisa mengenai semua channel pemilik yang sama. Jadi beda channel berarti beda gaya, format, narator, pembuka, dan akhir. Sumbernya ada di `references/riset-cerita/analysis.md`.

---

## 8. Yang harus ditinggalkan di akhir tiap sesi

- `STATE.md`: gerbang yang sedang dibuka, bukti terakhir, dan satu langkah berikutnya.
- `DECISIONS.md`: pilihan pengguna, dengan tanggal dan siapa yang memutuskan.
- `EVALUASI.md`: temuan baru dan statusnya.
- `CONTINUITY.md`: kemampuan baru dan ujinya.
- `node tools/uji.mjs` lulus, atau kegagalannya tertulis apa adanya.

Laporan kepada pengguna: bahasa Indonesia santai, bukti gambar lebih dulu, lalu apa yang belum diperiksa, dan paling banyak satu pertanyaan.
