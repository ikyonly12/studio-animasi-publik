# Prompt siap tempel

Untuk Muse atau model lain yang punya komputer sendiri (bisa menjalankan Node 22, 24, atau 26, ffmpeg, Python, dan membuka gambar). Kirim zip-nya, lalu tempel prompt satu per satu. Ganti yang di dalam [kurung].

**Cara memasang**

- Muse di aplikasi atau web: mulai **chat baru**, lampirkan zip, tempel Prompt 1. Jangan melanjutkan chat yang masih memegang versi lama: di sana masih ada film contoh yang dia salin.
- Muse Code di terminal: ekstrak zip, jalankan `muse skills install ./diorama-studio --scope user`, lalu tempel Prompt 1 mulai kalimat kedua.
- Kalau dia minta izin mengunduh: yang dibutuhkan registry.npmjs.org, github.com, pypi.org dan files.pythonhosted.org untuk alat, serta huggingface.co dan cas-server.xethub.hf.co untuk suara.

## Prompt 1 · Pemanasan (sekali saja)

```
Ekstrak zip diorama-studio versi 2.6.0 ini ke folder kerja baru yang tidak akan terhapus. Folder diorama-studio lama dan film lama di dalamnya jangan dipakai dan jangan dibuka. Ini alat animasi kain dan kertas yang sudah jadi. Kamu sutradara, perancang, dan animatornya; engine/ dan tools/ jangan diubah.

Skill ini sengaja tidak berisi film contoh. Tugasmu berpikir dari naskah: tokoh, lawan, tempat, benda, dan gerak kamu rancang sendiri dari kata-katanya. Film yang mirip film lain atau tidak sesuai naskah akan ditolak alatnya, dan olehku.

Baca empat berkas saja, utuh: SKILL.md, references/dari-naskah.md, references/cepat.md, references/aksi.md. Berkas lain dibuka nanti, saat tahapnya menyebutnya.

Lalu:
1. npm install, lalu npm run doctor. Semua harus ok. Kalau ada yang gagal, beri tahu aku persis apa yang kurang.
2. Jawab dengan kata-katamu sendiri: bagaimana satu kalimat naskah berubah jadi satu shot? Apa bedanya ciri dengan warna? Kapan cerita tidak butuh monster?

Jangan membuat film dulu. Kalau kamu tidak bisa menjalankan Node atau tidak bisa membuka gambar, bilang sekarang. Jangan mengganti hasilnya dengan generator video.
```

## Prompt 2 · Naskah jadi rencana shot

```
Buat film dari naskah di bawah dengan skill diorama-studio. Format [portrait], 60 sampai 70 detik, narasi, dialog, dan subtitle bahasa Inggris. Rasa yang kumau: [mencekam / haru / lucu / petualangan].

NASKAH:
[TEMPEL NASKAHMU DI SINI, utuh. Cuma punya judul? Tulis: "Belum ada naskah, judulnya ...". Dia akan menulis ceritanya dulu dan menunggu persetujuanmu.]

Kerjakan tahap rencana saja, menurut references/dari-naskah.md dan references/cepat.md:
1. Simpan naskahku kata demi kata. Jangan diringkas, jangan diterjemahkan, jangan ditambah. Kalau aku cuma memberi judul, tulis ceritanya sebagai prosa, tunjukkan, lalu BERHENTI menunggu setujuku.
2. Tabel bedah: satu baris per kalimat naskah. Siapa, kata kerjanya, bendanya, di mana, apa yang berubah.
3. Lembar rancangan untuk tiap tokoh, lawan, tempat, dan benda: jawab pertanyaan di panduan itu secara tertulis. Jawaban yang cocok juga untuk cerita lain berarti belum selesai. Lawan yang bukan makhluk jangan dijadikan monster. Senjata cuma kalau naskahnya menyebutnya.
4. node tools/baru.mjs dengan tokoh, urutan tempat, dan naskahnya. Lalu isi CERITA0, PEMBUKA.masalah, ASAL, dan SEMUA blok SHOT dalam SATU kali sunting. Di tiap blok isi kutip dulu, lalu gambar, sebab, aksi, dan dunia, baru kalimatnya.
5. node tools/cek.mjs. Betulkan semua baris GAGAL sekaligus, ulangi sampai tertulis BERHENTI.
6. Baca tabel KESESUAIAN baris demi baris. Untuk tiap baris jawab: kalau orang cuma melihat gambarnya, apakah dia akan menebak kalimat naskahnya? Yang tidak, ubah.
7. node tools/lembar.mjs --scene [NAMA] --per-shot 1 --size 270x480, lalu BUKA.

Tunjukkan dalam bahasa Indonesia, berurutan: (a) tabel bedah, (b) lembar rancangan, (c) tabel KESESUAIAN: kalimat naskah, gambar, aksi, (d) narasi sebagai satu paragraf, Inggris dan artinya, (e) apa saja yang tambahanmu dan tidak ada di naskah, (f) lembar gambarnya. Lalu berhenti dan tunggu persetujuanku.
```

## Prompt 3 · Gambar (setelah rencananya disetujui)

```
Rencananya setuju, catat dengan node tools/status.mjs --scene [NAMA] --setuju naskah. Sekarang gambar, menurut lembar rancanganmu.

1. TOKOH dan LAWAN dulu. Tiap orang beda siluetnya, bukan cuma warnanya: gambar kostum dan tanda kepalanya sendiri. Lawan makhluk pakai monster() dengan minimal dua ciri yang kamu gambar sendiri dan alasannya. Render satu lembar kecil, BUKA.
2. TEMPAT: baca references/set.md, lalu rancang satu per satu. Tiap tempat punya bentuk besar sendiri dan minimal tiga benda yang cuma ada di cerita ini. Sesudah tiap tempat, render, BUKA, baru lanjut.
3. BENDA: gambar sendiri dengan genggam(), hanya yang disebut naskah. Tidak ada yang boleh menutup muka.
4. node tools/cek.mjs --scene [NAMA] --tahap gambar sampai tertulis BERHENTI. Betulkan filmnya, bukan pemeriksanya.
5. Nilai menurut references/mutu.md: tutup teksnya, ceritakan filmnya dari gambar saja, bandingkan dengan naskahku. Tulis tiga hal terlemah beserta detiknya, betulkan dalam satu sunting, render ulang. Ulangi sampai tiga putaran.
6. node tools/cicil.mjs --scene [NAMA] --size 270x480, lalu lihat geraknya per detik.
7. node tools/lembar.mjs --scene [NAMA] --sambungan, lalu BUKA. Tidak ada tokoh yang dobel atau meloncat.

Kirim lembar filmnya, video kecilnya, yang kamu ubah di tiap putaran, dan cacat yang masih tersisa. Jangan render penuh sebelum aku setuju.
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

## Prompt lanjut · Sesi putus atau pindah chat

```
Lanjutkan film [NAMA] di folder diorama-studio yang sudah ada. Jangan mulai dari awal dan jangan membaca ulang semua panduan.

1. Jalankan node tools/status.mjs --scene [NAMA] dan tunjukkan hasilnya.
2. Kerjakan HANYA langkah BERIKUTNYA yang tertulis di situ. Yang sudah tertulis sah tidak diulang.
3. Kalau langkah itu butuh persetujuanku, tunjukkan bagian yang berubah saja, lalu tunggu.
4. Masalah yang sama gagal tiga kali: berhenti. Kirim perintahnya, pesan galatnya, dan berkas filmnya.
```

## Prompt khusus · Filmnya terasa seperti film lain, atau tidak sesuai naskah

```
Berhenti menggambar. Film ini [meniru film lain / tidak sesuai naskahku].

1. Jalankan node tools/asli.mjs --scene [NAMA] dan tunjukkan hasilnya apa adanya.
2. Untuk tiap shot, tulis dua kolom: kalimat naskahku, dan yang benar-benar terlihat di gambar. Jujur. Tandai yang tidak cocok.
3. Untuk lawan, tempat, dan benda: sebutkan tiga hal yang cuma masuk akal di cerita ini. Yang tidak punya tiga, rancang ulang dari kata-kata naskahnya, bukan dari yang sudah ada.
4. Ganti aksi yang tidak punya kata kerjanya di naskah.
5. Tunjukkan rencana barunya, lalu tunggu persetujuanku sebelum menggambar lagi.
```

## Kalau hasilnya kurang

| Yang terjadi | Tempel ini |
|---|---|
| dia lama sekali sebelum ada gambar | `Berhenti membaca. Buka references/cepat.md saja, isi semua blok SHOT dalam satu sunting, jalankan tools/cek.mjs, lalu kirim papan kasarnya. Jangan menggambar.` |
| ceritanya patah-patah | `Cetak ALUR dan BACA KERAS. Untuk tiap shot jawab: kalau shot ini dihapus, apa yang tidak lagi masuk akal di shot berikutnya? Yang jawabannya "tidak ada" dibuang. Jangan menambah tempat.` |
| kebanyakan potongan | `Hitung sambungannya. Satukan semua shot di tempat yang sama jadi satu take dengan kamera bergerak, lalu ganti sisanya dengan lebur lewat PINDAH dan engine/pindah.js. Sebutkan bentuk yang disamakan di tiap sambungan.` |
| leburnya terasa lambat | `Pendekkan lebur jadi 0,3 sampai 0,4 detik, dan pastikan kamera serta tokoh masih bergerak selama melebur.` |
| semua shot sama panjang | `Tulis panjang tiap shot sebagai deret angka. Pendekkan yang isinya satu gerak, panjangkan puncak dan balasan. Tunjukkan deret lama dan baru.` |
| gambarnya datar atau kosong | `Buka lembar gambar filmku. Untuk tiap tempat sebutkan bentuk besarnya, tiga benda milik cerita ini, dan sumber cahayanya. Yang tidak lengkap dirancang ulang dengan references/set.md.` |
| membosankan, orangnya cuma berdiri bicara | `Jalankan node tools/dinamika.mjs --scene [NAMA] dan tunjukkan hasilnya. Cari lagi kata kerja di naskahku yang belum kamu gambar, lalu ganti tiga shot yang isinya bicara. Jangan menambah kejadian yang tidak ada di naskah.` |
| monsternya itu-itu saja | `Jawab lagi pertanyaan lawan di references/dari-naskah.md: dia hidup di mana, makan apa, bergerak dengan apa, menyerang bagaimana menurut naskah. Ganti kerangkanya dan gambar cirinya dari jawaban itu. Ganti warna tidak dihitung.` |
| dia menambah kejadian sendiri | `Sebutkan semua yang ada di film tapi tidak ada di naskahku. Buang semuanya kecuali yang kusetujui sekarang: [sebutkan].` |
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
