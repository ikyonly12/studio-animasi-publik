# Membuat adegan, tokoh, atau gaya baru

Hanya untuk asisten yang bisa menjalankan kode dan melihat gambar. Episode biasa tidak memerlukan berkas ini.

## Contoh terbaik untuk ditiru

`scenes/medan-perang/` adalah pola terbaru: satu tempat, dua tokoh berdialog, kerumunan, dan 16 shot.

| Berkas | Isi |
|---|---|
| `shot.js` | Tiap shot sebagai data dan fungsi murni dari detik `t`: `lama`, `ukuran`, `aset`, `tujuan`, `titik`, `kam(t)`, `at(t)` |
| `stage.js` | Merakit dunia, tokoh, cahaya, dan kamera; menggambar satu frame |
| `varian.js` | Satu varian per shot, ditambah varian `tokoh-*` untuk memeriksa bentuk tokoh |
| `styles/style-02/lighting/medan.json` | Warna langit, kabut, dan lampu |
| `engine/world/medan.js` | Bangunan, benda, dan kerumunan |
| `tests/unit/medan.test.mjs` | Uji aturan dunianya |

## Langkah

1. **Tulis aturan dunianya dalam satu kalimat**, misalnya "prajurit hanya bergerak saat drum berbunyi". Semua gerak dan bunyi mengikuti aturan itu.
2. Buat denah: letak benda utama, jalur tokoh, arah cahaya, dan arah pandang kamera.
3. Tulis `shot.js`. Tiap `at(t)` mengembalikan pose, benda, dan cahaya. Pakai alat di `engine/motion/peran.js` (`tegak`, `sisi`, `pegang`, `rias`).
4. Salin `stage.js`, ganti dunia dan tokohnya. Tokoh yang berbicara dipasang lewat `berucap` dari `engine/motion/ucap.js`, supaya mulut dan mukanya ikut suara.
5. Tambahkan pembangkit registry di `tools/adegan.mjs`, mengikuti `medanPerang()`, dan masukkan ke `berkas()`. Jalankan `node tools/adegan.mjs --tulis 1`, lalu `node tools/nilai.mjs --tulis 1`.
6. Lihat tiap shot sebelum menyusun episode:

       node tools/draft.mjs --adegan scenes/<id>/stage.js --varian scenes/<id>/varian.js --vf "shot1:0,20;shot2:10" --s 8 --k 0.4 --out cache/<id>

7. Tulis uji untuk aturan dunianya, lalu jalankan `node tools/uji.mjs`.

## Tokoh baru

- Mulai dari `engine/characters/drummer.js` (anak) atau `jenderal.js` (dewasa). Rig, tangan, dan kakinya sudah teruji; ganti proporsi, warna, busana, dan rambut.
- **Bedakan dari siluetnya**, bukan hanya dari warna baju: bentuk kepala, rambut, topi, badan, dan warna kayu. Gender dan umur harus terbaca tanpa mendengar suaranya.
- Alat yang tersedia di bentuk: `bulu` (bulu mata), `alisTebal`, `head.prof`, `panggul.prof`, dan bahan `bibir` serta `pipi`.
- Daftarkan di `engine/characters/profil.json` dengan `sebutan`, `gender`, dan `umur`.
- Lihat dari **depan, kanan, belakang, dan kiri, dalam dua pose, tanpa benda di depannya**, lewat varian `tokoh-*`. Kaki dan telapak wajib terlihat. Uji angka tidak menangkap bagian badan yang hilang.

## Aturan gerak

- Semua gerak fungsi murni dari `t`: tanpa `Math.random`, jam, atau keadaan antar-frame. Acak memakai `rng(benih)`.
- 24 fps dari `engine/core/waktu.js`. Durasi shot tepat di batas frame.
- Ada ancang-ancang, tumpuan, dan pemulihan. Mata mendahului kepala, kepala mendahului badan.
- Tokoh yang diam tetap bernapas, kecuali ceritanya menuntut ia beku.
- Benda menentukan letak tangan, bukan sebaliknya.
- Kamera diam adalah bawaan. Kamera bergerak hanya bila cerita menyebabkannya.

## Cahaya

Beri tiap cerita warna khasnya sendiri. Tentukan satu sumber cahaya utama yang masuk akal, sisi teduh, dan cahaya tepi supaya tokoh lepas dari latar. Muka yang berbicara jangan terlalu gelap; pratinjau menahan yang terlalu gelap.

## Gaya gambar baru

Ikuti `WORKFLOW-GAYA.md`. Jangan mengedit `styles/style-02`.
