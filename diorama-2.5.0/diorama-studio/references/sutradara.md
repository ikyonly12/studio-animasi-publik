# Berpikir seperti sutradara

Baca ini sebelum menulis `ADEGAN`, dan sekali lagi sebelum menulis kamera. Mesinnya sudah bisa membuat gambar cantik. Yang membedakan film dari kumpulan gambar cantik adalah keputusan di bawah ini, dan semuanya diambil **sebelum** ada kode.

## Tiga pertanyaan untuk seluruh film

1. **Apa yang ditakuti atau diinginkan tokoh, dan benda apa yang mewakilinya?** Satu benda, terlihat di frame pertama, kembali di frame terakhir dengan arti lain. Lampu kecil di Beowulf: padam di shot 1, dijaga di shot 4, tetap menyala di shot 18. Tidak ada narasi yang menerangkannya.
2. **Kapan penonton tahu lebih dulu dari tokoh, dan kapan sebaliknya?** Lebih dulu berarti tegang (ibu Grendel terlihat di detik 5, Beowulf baru tahu di detik 31). Bersamaan berarti kejutan. Pilih sengaja untuk tiap balikan.
3. **Apa satu gambar yang diingat orang besok?** Tulis dalam satu kalimat, lalu lindungi: jangan ada shot lain yang mirip, beri ruang diam sebelum dan sesudahnya.

## Kartu shot

Satu kartu untuk **setiap** baris `ADEGAN`, ditulis sebagai data (`export const KARTU`) sebelum ada kamera. `tools/naskah.mjs` memeriksanya. Kalau `karena` atau `berubah` tidak bisa diisi, shot itu dibuang.

```js
export const KARTU = [
  { kenapa: 'ungkap',                                   // alasan shot ini ada, lihat tabel
    karena: 'dunia selesai tegak dan yang bangkit terakhir adalah serigala',   // kejadian, bukan selera
    berubah: 'kita tahu dia lebih besar dari semua rumah, Runa juga sudah melihatnya',
    lihat: 'serigala',                                  // kunci di film.orang, film.monster, atau film.benda; boleh daftar
    ukuran: 'sedang', sudut: 'mata', serong: 0, lensa: 'normal', gerak: 'fokus',
    sisi: { runa: 'kiri', serigala: 'kanan' },          // kiri, tengah, kanan layar
    jarak: 'jauh', kuasa: 'serigala',                   // blocking: references/mise-en-scene.md
    benda: { lentera: 'taruhan' },                      // satu peran, atau daftar: ['taruhan', 'tanam']
    reaksi: [3.0, 'runa', 'mata melirik, baru kepalanya menoleh'],   // detik, siapa, apa
    emosi: 'kaget', warna: 'malam biru, satu titik jingga' }];
```

| `kenapa` | Pakai kalau | Diperiksa |
|---|---|---|
| `kenalkan` | tempat atau tokoh baru | ditegur kalau tempatnya sudah pernah terlihat |
| `ungkap` | penonton melihat hal yang belum diketahui | harus dijawab reaksi |
| `tekan` | ruang menyempit, ancaman mendekat | harus dijawab reaksi; jarak tidak boleh melebar |
| `reaksi` | wajah menjawab kejadian sebelumnya | bukan shot pertama; jangan `lebar` |
| `ikuti` | kamera bergerak karena tokohnya bergerak | `gerak` tidak boleh `diam` |
| `pandang` | memperlihatkan yang sedang dilihat tokoh | bukan shot pertama |
| `kecilkan` | tokoh kecil di hadapan tempat atau lawan | jangan `dekat` |
| `detail` | satu benda atau tangan menentukan cerita | tidak boleh `lebar` |
| `lega` | ketegangan dilepas | bukan shot pertama |

Peran benda: `pelaku pemicu lawan taruhan petunjuk tempat tanam bayar`. `taruhan` harus muncul lagi di shot lain, `tanam` harus punya `bayar` sesudahnya.

- **Selera bukan alasan.** "Biar sinematik", "supaya epik", "make it look cool" ditolak. "Dramatis karena serigala merebut lentera" diterima, karena ada kejadiannya.
- **Alasan tidak boleh disalin** antarkartu. Kalau dua shot punya alasan yang sama, salah satunya tidak perlu.
- **Kejadian besar dijawab wajah**: shot berikutnya `reaksi`, atau isi `reaksi: [detik, siapa, apa]` di kartu itu. Penonton merasa dari yang bereaksi, bukan dari ledakannya.
- `hubungan: 'curiga'` (opsional, teks bebas) menandai hubungan tokoh. Begitu berganti, `jarak` atau `kuasa` juga harus berganti.
- `GAGAL` harus dibetulkan. `saran` boleh dibiarkan asal kamu bisa menyebut alasannya.
- Film lama tanpa `KARTU` tetap jalan; alat hanya mencetak satu baris info.

Yang tidak bisa jadi data tetap dipikirkan, tulis di komentar di atas fungsi shotnya:

1. **Mata ke mana**: titik pertama, lalu titik kedua. Apa yang menariknya: terang, gerak, wajah, atau warna panas.
2. **Pemicu kamera**: gerak apa di dalam gambar yang membuat kamera ikut bergerak.
3. **Masuk dan keluar**: tempat sama, gerak kamera apa yang membawa kita ke sini tanpa potongan. Tempat baru, bentuk, letak, dan gerak apa yang disamakan selama melebur (`PINDAH`), dan bunyi apa yang masuk duluan.
4. **Diam di mana**: frame mana yang ditahan supaya wajah sempat dibaca.

Contoh, shot robeknya lengan di `scenes/beowulf.js`: monster yang tak terkalahkan ternyata bisa kalah. Jahitan bahu putus satu per satu sampai lengan lepas. Mata ke jahitan dulu, lalu ke mata Grendel yang melebar. Dekat, karena yang penting benang, bukan ruangan. Kamera merapat bersama tarikan, lalu terlempar mundur saat putus. 1,9 detik menegang sebelum putus: ketegangannya ada di penantian, bukan di ledakan.

## Riwayat benda dan kostum

```js
export const RIWAYAT = {                       // [mulai shot, keadaan, sebab?]; yang tidak ditulis = sama seperti sebelumnya
  lentera: [[1, 'di tangan Runa, menyala'], [3, 'di tangan Runa, dipeluk ke dada', 'serigala mendekat']],
  sepatu:  [[1, 'utuh'], [6, 'hilang satu', 'tersangkut akar'], [9, 'telanjang kaki', 'dia melepas yang tersisa']] };
```

Alat menolak keadaan yang berubah tanpa sebab, dan benda yang dipakai padahal keadaannya "hilang". Sebab boleh kosong kalau `karena`, `berubah`, `reaksi`, `ALUR`, atau `ADEGAN` di shot itu sudah menyebut nama bendanya. Tabelnya dicetak `naskah.mjs`: baca dari atas ke bawah satu kolom sekaligus. Tulis hanya benda yang berubah atau penting; lima kolom sudah banyak.

## Urutan kerja dan alatnya

| Kapan | Perintah | Menjawab |
|---|---|---|
| sebelum menggambar | `node tools/naskah.mjs --scene X` | kartu, riwayat, sebab-akibat |
| tokoh dan kamera sudah ada | `node tools/sambungan.mjs --scene X` | tokoh dobel saat melebur, pose atau benda yang meloncat, `sisi` dan `lihat` yang tidak sesuai gambar |
| sebelum render | `node tools/papan.mjs --scene X` | papan gerak: awal, tengah, akhir tiap shot dengan kartunya |

`sambungan.mjs` membutuhkan `create()` yang mengembalikan `{ atur, cam, orang, monster, benda }`. Dia menghitung letak, bukan melihat: tokoh yang tertutup benda atau kabur karena fokus tetap dihitung terlihat. Karena itu buka juga `tools/lembar.mjs --scene X --sambungan`.

Kalau `sambungan.mjs` bilang tokoh dobel, samakan di sisi lama, **sebelum** lebur mulai: gerakkan tokoh ke pose tempat berikutnya selama 0,4 sampai 0,6 detik terakhir, geser lawannya ke sisi layar yang sama, lalu lepaskan gerak barunya setelah lebur selesai. Cara paling pasti untuk kamera: hitung beda letak tokoh antara kedua tempat, lalu pakai kamera tempat baru ditambah beda itu sebagai kunci terakhir di tempat lama, mulai sebelum lebur. Selisih 4% layar sudah terlihat berwajah dua.

## Memilih ukuran, sudut, dan gerak

| Yang ingin dirasakan | Keputusan |
|---|---|
| kecil, terancam | kamera agak tinggi, tokoh di sepertiga bawah, ancaman di belakang dan lebih besar dari bingkai |
| tekad | setinggi mata, wajah lurus ke kamera, latar mati |
| ancaman datang | kamera diam, ancaman yang bergerak. Kamera yang ikut mengejar membuatnya terasa seru, bukan seram |
| kekuatan atau kemenangan | kamera rendah, senjata atau tangan menembus tepi atas |
| kesepian | paling lebar di film, tokoh kecil, satu titik cahaya |
| rahasia | fokus pindah dari depan ke belakang tanpa cut. Penonton menemukan sendiri |

- **Kontras ukuran antarshot minimal dua tingkat** (sangat lebar, sedang, dekat). Tiga shot sedang berturut-turut terasa datar walau isinya bagus.
- **Arah layar tetap.** Tokoh utama bergerak ke kanan sepanjang film; ancaman datang dari kanan. Balik arah hanya saat nasib berbalik.
- **Ukuran berganti lewat kamera, bukan lewat potongan.** Di tempat yang sama, dari lebar ke dekat berarti kamera mendorong masuk karena sesuatu terjadi: tangan bergerak, mata menoleh. Satu take biasanya berisi dua sampai empat ukuran.
- **Kamera tidak bergerak tanpa alasan di dalam gambar.** Kalau tidak ada pemicu, biarkan diam dan hidupkan tokohnya.
- **Barang dan pakaian punya riwayat** (`RIWAYAT`). Kalau narasi bilang "barefoot", kakinya harus telanjang mulai dari shot itu. Benda yang hilang satu adegan lalu muncul lagi butuh sebab.
- **Puncak butuh satu take utuh.** Perubahan terbesar tidak boleh jatuh di sambungan. Beri shot terpanjang kedua di film, dan jangan taruh subtitle di detik perubahannya.
- **Dekat itu mahal.** Paling banyak dua atau tiga close-up penuh dalam 66 detik, di tempat tokoh memutuskan sesuatu.

## Take dan sambungan

- **Satu tempat, satu take.** Selama tempatnya sama tidak ada potongan. Kejadian baru datang lewat gerak tokoh dan kamera.
- **Tempat baru, lebur 0,5 detik** dengan bentuk yang disamakan. Bila kedua gambar memuat tokoh yang sama, pose, ukuran, dan letaknya juga sama; kalau tidak dia terlihat dobel.
- **Potongan keras paling banyak dua per film**, hanya untuk kejutan, dan kedua gambarnya harus jelas berbeda.
- Kamera tidak berhenti di sambungan, dan geraknya searah di kedua sisi.

## Ritme

- Tulis panjang shot sebagai deret angka dan lihat bentuknya. Beowulf: 3,4 4 3,8 3,8 2,6 3,6 3,4 3,4 3 3,4 3,6 3,6 3,8 3,6 3,6 4,4 4 5. Itu panjang shot, yaitu kejadian, dan bukan jumlah potongan. Serangan paling pendek (2,6), balasan paling panjang (5). Deret yang salah: 4 4 4 4 4 4 4 4. Titik masuk kalimat juga jangan selalu sama.
- **Diam sebelum keras.** Musik berhenti atau menipis 0,5 sampai 1,5 detik sebelum pukulan terbesar dan sebelum nama penting.
- Gambar mendahului kata 0,3 sampai 0,6 detik. Penonton melihat dulu, lalu narator menyambungkannya: kenapa ini terjadi, atau apa akibatnya. Bukan nama untuk gambarnya.
- Kalimat narator dan gambar tidak boleh mengatakan hal yang sama. "Grendel crawls home. Someone is waiting." dipasangkan dengan dua mata yang terbuka di air: katanya memberi tanya, gambarnya memberi jawab.

## Akting boneka

Urutan tiap reaksi: **mata, jeda, kepala, badan, tangan**. Jedanya 3 sampai 5 frame. Reaksi yang dimulai dari badan terbaca sebagai gerak mekanis.

- Tulis dulu kata kerja batinnya: menahan, menimbang, menolak, menyerah, berpura-pura. "Sedih" bukan kata kerja, jadi tidak bisa dimainkan.
- Tangan bercerita. Meletakkan, menggenggam, menahan, melepas. Kalau tangan tidak punya tugas di sebuah shot, beri satu.
- Orang kedua di gambar harus punya pendapat. Reaksinya terlambat 4 sampai 8 frame dan berbeda dari tokoh utama.
- Setelah momen besar, **tahan wajah 0,6 detik**. Di situlah penonton merasa.

## Cahaya dan warna sebagai cerita

- Satu warna panas milik harapan (lampu, orang), satu keluarga dingin milik ancaman. Jangan dilanggar kecuali di satu titik balik.
- Tiap tempat punya satu warna udara sendiri, jadi penonton tahu pindah tempat sebelum membaca gambarnya: balai cokelat hangat, bukit biru, rawa hijau, danau toska, pantai persik.
- Cahaya berubah **karena sesuatu terjadi**: lampu padam satu per satu, pedang ditemukan, matahari terbit setelah putus asa.

## Tiga kali menonton sebelum merender penuh

Kerjakan terpisah. Menonton sekali untuk semuanya selalu melewatkan sesuatu.

1. **Bisu.** `tools/lembar.mjs --per-shot 3`. Tutup subtitle (atau pakai `tools/papan.mjs`). Ceritakan ulang filmnya dari gambar. Bagian yang tidak bisa kamu ceritakan, belum jadi.
2. **Kecil.** Lebar 180 px, seperti di ponsel sambil lalu. Siapa subjeknya harus jelas dalam setengah detik per gambar.
3. **Hanya bunyi.** Baca daftar `EVENTS` dan `NASKAH` berdampingan. Tiap pukulan punya bunyi, tiap kalimat penting punya ruang.

Lalu jawab jujur, tertulis: apa tiga shot terlemah, dan kenapa? Perbaiki ketiganya. Kalau jawabanmu "tidak ada", kamu belum melihat; ulangi dari nomor 1.

## Jebakan sutradara pemula (dan model AI)

- Cerita dipecah jadi kartu pos: tiap shot punya tempat baru, tokoh baru, dan kalimat sendiri. Tiap kartu bagus, tidak ada yang menyebabkan yang berikutnya.
- Dua boneka berdiri berdampingan, setinggi pinggang, saling melirik, dari shot ke shot. Beri mereka sesuatu untuk diperebutkan, atau jarak.
- Semua shot setinggi mata, tokoh di tengah, menghadap kamera. Itu foto pasfoto, bukan film.
- Pembuka berupa pemandangan. Dunia yang indah tanpa masalah membuat orang pergi.
- Tokoh berpose, bukan bertindak. Tanyakan: apa yang dia kerjakan satu detik sebelum dan sesudah gambar ini?
- Menambah benda ketika gambar terasa kosong. Biasanya yang kurang adalah kontras, bukan benda.
- Menganggap tes yang lolos sama dengan gambar yang bagus. Alat memeriksa bentuk. Matamu yang memeriksa film.
