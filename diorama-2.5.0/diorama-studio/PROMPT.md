# Prompt siap tempel

Untuk Muse atau model lain yang punya komputer sendiri (bisa menjalankan Node 22, 24, atau 26, ffmpeg, Python, dan membuka gambar). Kirim zip-nya, lalu tempel prompt satu per satu. Ganti yang di dalam [kurung].

**Cara memasang**

- Muse di aplikasi atau web: mulai chat baru, lampirkan zip, tempel Prompt 1. Jangan melanjutkan chat yang masih memegang versi lama.
- Muse Code di terminal: ekstrak zip, jalankan `muse skills install ./diorama-studio --scope user`, lalu tempel Prompt 1 mulai kalimat kedua.
- Kalau dia minta izin mengunduh: yang dibutuhkan registry.npmjs.org, github.com, pypi.org dan files.pythonhosted.org untuk alat, serta huggingface.co dan cas-server.xethub.hf.co untuk suara.

## Prompt 1 · Pemanasan (sekali saja)

```
Ekstrak zip diorama-studio versi 2.5.0 ini ke folder kerja baru yang tidak akan terhapus. Kalau ada folder diorama-studio lama, jangan dipakai. Ini skill sekaligus mesin animasi 3D dari kain dan kertas yang sudah jadi. Kamu sutradara dan animatornya; engine/ dan tools/ jangan diubah.

Baca empat berkas saja, utuh: SKILL.md, references/cepat.md, references/aksi.md, dan scenes/patokan.js. Berkas lain dibuka nanti, saat tahapnya menyebutnya.

Patokan mutunya film Beowulf, gambarnya contoh/patokan-beowulf.jpg. Yang kumau dari filmmu: banyak tempat yang benar-benar berbeda, badan yang beradu, lawan yang kelihatan, tokoh yang kalah dulu, dan dunia yang berubah karena kejadian. Gambar rapi dengan orang berdiri bicara di satu taman bukan yang kumau. Jangan menjalankan npm test.

Lalu buktikan alatnya jalan:
1. npm install, lalu npm run doctor. Semua harus ok. Kalau ada yang gagal, beri tahu aku persis apa yang kurang.
2. BUKA contoh/patokan-beowulf.jpg. Sebutkan keenam tempatnya, satu benda yang cuma mungkin ada di tempat itu, dan di gambar nomor berapa tokohnya sedang kalah.
3. node tools/lembar.mjs --scene patokan --per-shot 2 --size 270x480 --out out/patokan.png, lalu BUKA. Pilih tiga shot, dan tunjukkan baris aksi dan dunia mana di scenes/patokan.js yang menghasilkan gambar itu.

Jangan membuat film dulu. Kalau kamu tidak bisa menjalankan Node atau tidak bisa membuka gambar, bilang sekarang. Jangan mengganti hasilnya dengan generator video.
```

## Prompt 2 · Cerita dan rencana shot

```
Buat film baru dengan skill diorama-studio: [JUDUL LEGENDA dan ASAL NEGARANYA]. Format [portrait], 60 sampai 70 detik, narasi, dialog, dan subtitle bahasa Inggris. Rasa yang kumau: [mencekam / haru / lucu / petualangan].

Kerjakan tahap cerita saja. Panduannya references/cepat.md dan references/aksi.md, contoh isiannya scenes/patokan.js:
1. Cari dua sumber versi lama legendanya, sekali cari. Akhirnya jangan diubah. Sebutkan bagian mana yang tambahanmu.
2. Tulis satu kalimat: [tokoh] mau [apa], tapi [siapa menghalangi], jadi dia harus [harga]. Buang semua episode yang tidak mengubah kalimat itu.
3. Buat tabel tempat seperti di references/set.md: lima atau enam tempat. Dua tempat berturut-turut harus beda bentuk besar dan warnanya. Tiap tempat punya satu benda yang cuma ada di cerita ini dan satu hal yang berubah karena kejadian.
4. Tulis tangga aksinya dalam satu baris: diburu, melawan, menang sebentar, dikejar ke tempat asing, kalah, cara lain, menang. Sesuaikan dengan legendanya; lawannya boleh bukan orang.
5. node tools/baru.mjs dengan nama tokoh dan urutan tempatnya.
6. Isi CERITA0, PEMBUKA.masalah, dan SEMUA blok SHOT dalam SATU kali sunting. Di tiap blok isi sebab, aksi, dan dunia dulu, baru kalimatnya. Kalimat tidak menceritakan apa yang sudah kelihatan.
7. node tools/cek.mjs. Betulkan semua baris GAGAL sekaligus, lalu ulangi sampai tertulis BERHENTI. Saran tidak wajib.
8. Baca narasinya sekali, pura-pura belum tahu legendanya. Harus terjawab: siapa dia, apa maunya, apa yang bisa hilang, bagaimana akhirnya.
9. node tools/lembar.mjs --scene [NAMA] --per-shot 1 --size 270x480, lalu BUKA.

Tunjukkan dalam bahasa Indonesia, berurutan: (a) kalimat dari nomor 2, (b) narasi saja sebagai satu paragraf, bahasa Inggris dan artinya, (c) tabel tempat, (d) tabel shot: detik, tempat, aksi, yang berubah di dunianya, kalimat, dan "karena shot berapa", (e) lembar gambarnya. Lalu berhenti dan tunggu persetujuanku.
```

## Prompt 3 · Gambar (setelah naskah disetujui)

```
Naskahnya setuju, catat dengan node tools/status.mjs --scene [NAMA] --setuju naskah. Sekarang gambar.

1. TEMPAT: baca references/set.md, lalu rancang tiap tempat dengan rancang() dan bahan(): bentuk besar di belakang, dua sampai empat bagian yang jadi cirinya, benda kecil di depan, lampu yang kelihatan. Nama bagiannya sama dengan yang dipakai di dunia. Jangan menyalin set, warna, atau tokoh dari scenes/patokan.js.
2. TOKOH: lawan bertubuh besar pakai monster(). Tiap orang punya satu tanda di kepala dan satu di badan, dan warna yang tidak dipakai orang lain.
3. BENDA: pakai benda() kalau ada di daftarnya. Yang lain kecil, 0,3 sampai 0,6 satuan. Tidak ada benda atau bunga yang boleh menutup muka.
4. POSE: jangan diisi untuk gerakan yang sudah ada di references/aksi.md.
5. Sesudah tiap nomor di atas, render lembar kecilnya, BUKA, baru lanjut.
6. node tools/cek.mjs --scene [NAMA] --tahap gambar sampai tertulis BERHENTI. Betulkan filmnya, bukan pemeriksanya.
7. Buka lembar filmmu dan contoh/patokan-beowulf.jpg berdampingan. Tulis tiga hal yang masih kalah beserta detiknya: dunianya, aksinya, atau siapa yang sedang menang. Betulkan dalam satu sunting, render ulang. Ulangi sampai tiga putaran. Kekurangan Beowulf di references/beowulf.md jangan ikut ditiru.
8. node tools/cicil.mjs --scene [NAMA] --size 270x480, lalu lihat geraknya per detik. Kejar-kejaran harus menempuh jarak, pukulan harus terasa berat.
9. node tools/lembar.mjs --scene [NAMA] --sambungan, lalu BUKA. Tidak ada tokoh yang dobel atau meloncat.

Kirim dua lembar itu, filmmu dan patokan, video kecilnya, plus yang kamu ubah di tiap putaran dan cacat yang masih tersisa. Jangan render penuh sebelum aku setuju.
```

## Prompt 4 · Suara dan film jadi

```
Gambarnya setuju, catat dengan node tools/status.mjs --scene [NAMA] --setuju gambar. Selesaikan filmnya.

1. Tulis bunyi dan MUSIC gaya skor dari references/audio.md, jalankan tools/bunyi.mjs sampai tidak ada shot bisu tanpa alasan. Suara: tools/phonon.py (bahasa Inggris), tools/suara.py, lalu tools/audio.mjs --vo. Coba beberapa seed untuk kalimat yang salah baca.
2. Periksa dengan tools/dengar.py. Tidak boleh ada kalimat yang tertutup bunyi.
3. Pratinjau kecil: node tools/cicil.mjs --scene [NAMA] --size 360x640, lalu tools/lonjak.py. Perbaiki yang meloncat.
4. Render penuh: node tools/cicil.mjs --scene [NAMA] --format [portrait] --wav out/[NAMA]-mix.wav. Ulangi perintah yang sama sampai tertulis SELESAI. Kalau tertulis DITOLAK, betulkan baris GAGAL di bawahnya. Jangan mencari jalan render lain.
5. python3 tools/media.py qc, lalu buka storyboard hasilnya.

Kirim out/[NAMA]/[NAMA].mp4 apa adanya: jangan menempel subtitle, musik, atau efek sendiri. Salin juga baris SELESAI dari cicil.mjs, dan sebutkan detik mana yang perlu kudengar sendiri.
```

## Prompt Raja Emas · Mengulang film yang kemarin

Tempel ini sebagai ganti Prompt 2, sesudah Prompt 1. Prompt 3 dan 4 tetap dipakai sesudahnya, dengan nama `raja-emas-penuh`.

```
Buat film raja emas versi penuh, portrait, 60 sampai 70 detik. Khusus film ini kamu boleh memakai tokoh, set, dan lawan dari scenes/raja-emas.js: salin berkas itu jadi scenes/raja-emas-penuh.js, ganti meta.id jadi 'raja-emas-penuh', hapus durasiKhusus, dan arahkan suaranya ke ./raja-emas-penuh.suara.json. Film raja emas lamamu jangan dipakai.

Lawannya emas itu sendiri: dia menjalar, bangun, dan mengejar yang masih hidup. Enam shot yang ada itu tulang ceritanya; panjangkan jadi 15 sampai 18 shot dengan tangga ini:
1. Ruang harta: raja minta semua yang dia sentuh jadi emas. Emasnya merambat ke tiang, panji, guci.
2. Meja makan: roti dan gelas membeku di tangannya. Tanda bahaya pertama, dan dia tertawa.
3. Tumpukan emas bangun jadi raksasa. Raja menyuruhnya berhenti, dan tidak didengar. Dia dihantam.
4. Lorong: raksasa itu mengejar putrinya. Obornya padam jadi emas satu per satu.
5. Taman kaca (tempat baru, rancang sendiri): putrinya bersembunyi. Raja memeluknya untuk melindungi, dan justru dia yang membuatnya membeku. Ini kekalahan terbesarnya. Pakai patung().
6. Jembatan: raja membawa patung putrinya ke sungai. Emasnya menghadang, mengangkat dia, dan jembatannya runtuh.
7. Sungai: arus menyeret raja dan emasnya turun. Emasnya luruh jadi koin.
8. Tepi sungai, pagi: putrinya bernapas. Tangan raja kosong, dan putrinya yang menggenggamnya duluan.
Jangan berakhir dengan pertanyaan. Jangan ada tokoh penasihat atau cerita pajak. Sebutkan ke aku bagian mana yang tambahan kita, bukan dari legendanya.

Isi semua SHOT dalam satu sunting, lengkap dengan aksi dan dunia. Jalankan node tools/cek.mjs --scene raja-emas-penuh sampai BERHENTI, render lembarnya, BUKA, lalu tunjukkan narasi, tabel tempat, tabel shot, dan lembarnya. Berhenti dan tunggu persetujuanku.
```

## Prompt lanjut · Sesi putus atau pindah chat

```
Lanjutkan film [NAMA] di folder diorama-studio yang sudah ada. Jangan mulai dari awal dan jangan membaca ulang semua panduan.

1. Jalankan node tools/status.mjs --scene [NAMA] dan tunjukkan hasilnya.
2. Kerjakan HANYA langkah BERIKUTNYA yang tertulis di situ. Yang sudah tertulis sah tidak diulang.
3. Kalau langkah itu butuh persetujuanku, tunjukkan bagian yang berubah saja, lalu tunggu.
4. Masalah yang sama gagal tiga kali: berhenti. Kirim perintahnya, pesan galatnya, dan berkas filmnya.
```

## Prompt 5 · Memperbaiki film yang sudah jadi tapi ceritanya patah

```
Film [JUDUL] gambarnya sudah bagus, ceritanya patah-patah. Perbaiki ceritanya, jangan ulang dari nol.

1. Perbarui folder skill ke versi 2.5.0. Berkas filmku di scenes/ jangan ditimpa.
2. Baca references/cerita.md bagian "Sambungan" dan references/contoh-ratu-salju.md.
3. Isi CERITA (tokoh, tujuan, lawan, puncak) dan ALUR untuk film yang ADA SEKARANG, sejujurnya. Pakai "lalu" kalau memang cuma urutan. Jalankan tools/naskah.mjs dan tunjukkan kegagalannya.
4. Usulkan naskah baru yang lolos. Pakai lagi tokoh dan tempat yang sudah ada; buang tempat yang tidak menyebabkan apa pun. Tandai tiap shot: tetap, diubah, baru, atau dibuang.
5. Isi PINDAH. Shot berturut-turut di tempat yang sama disatukan jadi satu take dengan kamera bergerak; ganti tempat dilebur 0,5 detik lewat engine/pindah.js dengan bentuk yang disamakan. Musik satu alas, tidak mati di sambungan.
6. Tunjukkan narasi saja sebagai satu paragraf, tabel shot lama dan baru, daftar pindah tempat, dan berapa shot yang harus digambar ulang. Lalu berhenti dan tunggu persetujuanku.
```

Untuk Ratu Salju, naskah barunya sudah ada di `contoh/ratu-salju-sesudah.mjs`. Tambahkan kalimat ini di akhir prompt: `Pakai contoh/ratu-salju-sesudah.mjs sebagai naskah barunya, lompati nomor 4.`

## Kalau hasilnya kurang

| Yang terjadi | Tempel ini |
|---|---|
| dia lama sekali sebelum ada gambar | `Berhenti membaca. Buka references/cepat.md saja, isi semua blok SHOT dalam satu sunting, jalankan tools/cek.mjs, lalu kirim papan kasarnya. Jangan menggambar dan jangan menjalankan npm test.` |
| ceritanya patah-patah | `Cetak ALUR dan BACA KERAS. Untuk tiap shot jawab: kalau shot ini dihapus, apa yang tidak lagi masuk akal di shot berikutnya? Yang jawabannya "tidak ada" dibuang. Jangan menambah tempat.` |
| kebanyakan potongan | `Hitung sambungannya. Satukan semua shot di tempat yang sama jadi satu take dengan kamera bergerak, lalu ganti sisanya dengan lebur lewat PINDAH dan engine/pindah.js. Sebutkan bentuk yang disamakan di tiap sambungan.` |
| leburnya terasa lambat | `Pendekkan lebur jadi 0,3 sampai 0,4 detik, dan pastikan kamera serta tokoh masih bergerak selama melebur.` |
| semua shot sama panjang | `Tulis panjang tiap shot sebagai deret angka. Pendekkan yang isinya satu gerak, panjangkan puncak dan balasan. Tunjukkan deret lama dan baru.` |
| gambarnya datar atau kosong | `Buka lembar gambar filmku dan contoh/patokan-beowulf.jpg berdampingan. Sebutkan lima hal yang membuat Beowulf lebih kaya. Rancang ulang tempat yang paling lemah dengan references/set.md, lalu terapkan kelimanya.` |
| membosankan, orangnya cuma berdiri bicara | `Jalankan node tools/dinamika.mjs --scene [NAMA] dan tunjukkan hasilnya. Ganti tiga shot yang isinya bicara jadi kejadian fisik dari references/aksi.md, dan beri satu saat tokohnya kalah. Jangan menambah narasi.` |
| tempatnya itu-itu saja | `Tulis tabel tempat dari references/set.md untuk filmku. Dua tempat berturut-turut yang bentuk besarnya sama harus diganti. Pindahkan satu kejadian ke tempat yang belum pernah muncul.` |
| semua shot terasa sama | `Tulis ukuran, tinggi kamera, dan arah gerak tiap shot dalam satu tabel. Tidak boleh ada tiga shot berturut-turut dengan ukuran sama. Ubah yang melanggar dan beri alasannya dari kartu shot.` |
| kameranya itu-itu saja | `Jalankan tools/ragam.mjs. Untuk tiap teguran, tulis ulang KARTU dulu: apa yang harus dirasakan penonton di shot itu, baru ukuran, serong, dan lensanya.` |
| bunyi atau musik monoton | `Jalankan tools/bunyi.mjs. Musik harus berganti di kejadian cerita, bukan di menit tertentu. Tulis kenapa untuk tiap bagian, beri satu hening sebelum kejadian terbesar.` |
| tokoh kaku | `Untuk shot [N], tulis kata kerja batin tokohnya, lalu susun ulang reaksinya: mata, jeda 4 frame, kepala, badan, tangan, tahan 0,6 detik.` |
| wajah tertutup atau terpotong | `Berhenti. Film ini seharusnya ditolak gerbang. Tunjukkan keluaran node tools/cek.mjs --scene [NAMA] --tahap gambar apa adanya, dan sebutkan perintah apa yang kamu pakai untuk merender.` |
| subtitle-nya berkotak atau sepotong-sepotong | `Itu bukan subtitle dari mesin. Hapus subtitle tempelanmu dan kirim out/[NAMA]/[NAMA].mp4 dari tools/cicil.mjs apa adanya.` |
| ada tulisan PRATINJAU di videonya | `Itu pratinjau. Selesaikan render penuh dengan tools/cicil.mjs --format [portrait] sampai tertulis SELESAI.` |
| dia bilang selesai tapi belum melihat | `Sebutkan nama berkas gambar yang terakhir kamu buka dan tiga hal yang kamu lihat di dalamnya. Kalau belum membuka, buka sekarang.` |
| dia mengulang dari nol sesudah putus | `Berhenti. Jalankan node tools/status.mjs --scene [NAMA] dan kerjakan hanya langkah BERIKUTNYA.` |
| render gagal terus | `Bacakan sebab dari tools/cicil.mjs. Jalankan lagi dengan --jobs 1. Jangan memakai --paksa.` |
| dia menulis ulang mesin | `Kembalikan folder engine dan tools dari zip asli. Semua perubahan hanya di scenes/.` |
