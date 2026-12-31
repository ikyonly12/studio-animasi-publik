# Beowulf: patokan utama

Film 66 detik di `scenes/beowulf.js` dinilai pengguna paling bagus. Lembar gambarnya `contoh/patokan-beowulf.jpg`: **buka gambarnya**, jangan kodenya. Kode yang ditiru caranya: `scenes/patokan.js`, 39 detik dari cerita yang sama, ditulis ulang lewat tabel `SHOT`.

## Yang membuatnya kuat, dan wajib ada di filmmu

| Yang ada di Beowulf | Ukurannya | Caranya di skill ini |
|---|---|---|
| Enam tempat yang lain bentuk dan bahayanya: balai, bukit, laut, rawa, danau, gua | tidak ada tempat di atas 45% durasi | `rancang()`, `references/set.md` |
| Badan yang beradu di sebagian besar shot | 13 dari 18 shot beraksi | `SHOT.aksi`, `references/aksi.md` |
| Lawan benar-benar ada di gambar | 11 dari 18 shot | `lawan: true`, `monster()` |
| Dunia berubah karena kejadian: lampu padam satu per satu, pintu pecah, meja terbang, bilah meleleh | tiap babak | `SHOT.dunia` |
| Tokohnya kalah dulu: diseret, senjatanya gagal, ditindih | tiga kekalahan sebelum menang | seret, ayun `mental`, tindih |
| Ancaman kedua lebih besar dari yang pertama | detik 7 dan 31 | `muncul` dengan `besar` |
| Satu benda kecil dari awal sampai akhir (lampu) | shot 4 dan 18 | `benda: { lampu: 'taruhan' }` |

## Kekurangannya, dan jalan keluarnya

Jangan ikut meniru yang di kolom kiri. Tiap baris sudah punya penangkalnya.

| Kekurangan Beowulf (diukur) | Penangkal bawaan | Yang menjaganya |
|---|---|---|
| Kamera 98% menghadap lurus | kamera aksi serong 7 sampai 15 derajat ke arah lawan dan terus bergeser | `cek.mjs` menolak lurus di atas 60% |
| Satu lensa (fov 36) sepanjang film | lensa lebar untuk kejar, seret, tindih, muncul; panjang untuk dekat dan putus | ditolak kalau cuma satu lensa |
| Tinggi kamera hampir sama terus | rendah kalau lawannya besar, tinggi waktu tokohnya kalah | ditolak di bawah 12 derajat |
| Wajah besar cuma 3% durasi | sesudah pukulan, kamera masuk ke wajah yang ditulis di `reaksi`, tanpa potongan | ditolak di bawah 10% |
| 28 kali wajah terpotong, tertutup cakar, pedang, atau subtitle saat bertarung | kamera memuat semua wajah; butiran, senjata, dan benda set menyingkir dari muka | `bingkai.mjs` |
| Grendel gelap dan menyatu dengan dinding | muka monster punya lampu sendiri | `terang.mjs` |
| Kejar-kejaran jalan di tempat | `kejar` menempuh jarak sungguhan, kakinya menapak | `dinamika.mjs` |
| 17 potongan keras, tidak ada peleburan | `lebur` dengan letak dan ukuran tokoh yang disamakan | paling banyak tiga `potong` |
| Tidak dibuka dari lipatan kertas | `lipat: true` | `PEMBUKA` wajib |
| Selalu manusia di kiri, monster di kanan | arah kejar ke kamera, tindih, seret turun; tukar `letak` di babak berikutnya | lihat lembar gambarmu |
| Penutupnya diam | tokoh kedua melompat, jendela menyala, kamera masuk ke wajah | shot terakhir juga punya `aksi` atau `dunia` |

## Membandingkan filmmu

1. `node tools/dinamika.mjs --scene X`: tempat, aksi, lawan, dan dunianya.
2. `node tools/lembar.mjs --scene X --per-shot 1 --size 270x480`, buka berdampingan dengan `contoh/patokan-beowulf.jpg`.
3. Tutup teksnya. Dari gambar saja: apakah tiap baris terlihat seperti tempat yang lain? Siapa yang sedang menang di tiap gambar?
4. Render kecil (`cicil.mjs --size 360x640`) dan **tonton**, bukan cuma lihat gambarnya. Gambar diam yang rapi bisa jadi film yang membosankan.
