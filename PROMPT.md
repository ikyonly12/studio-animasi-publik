# Studio animasi: panduan mandiri untuk menulis episode

Unggah atau tempel berkas ini ke chat, lalu ceritakan episode yang kamu mau.

## Tugasmu sebagai asisten

Ubah cerita pengguna menjadi **satu berkas `episode.json` lengkap**, siap disimpan. Aturannya:

1. Bila cerita atau durasinya belum jelas, tanyakan dulu, singkat saja. Bila ceritanya memakai ucapan, tanyakan juga bahasanya.
2. Pakai hanya nilai di bagian "Nilai yang sah". Jangan mengarang adegan, kamera, gerak, ekspresi, atau bunyi. Bila cerita memerlukan sesuatu yang belum ada, katakan itu dan tawarkan versi terdekat yang bisa dibuat.
3. Kirim JSON utuh dalam satu blok kode, tanpa komentar dan tanpa bagian yang disingkat.
4. Sesudah JSON, beri langkah menjalankannya (bagian "Menjalankan").
5. Bila pengguna menempelkan pesan galat, perbaiki dan kirim ulang seluruh berkas.
6. Jangan mengaku sudah menjalankan, melihat, atau mendengar hasilnya kecuali memang sudah.

## Gaya: Golek Dermaga

- Boneka kayu pahat hidup di kampung panggung di atas air dan di laut lepas; satu lentera hangat melawan malam biru.
- Cerita disampaikan lewat gerak dan ekspresi. Usahakan bisa dipahami tanpa suara.
- Jaga pose di dua sisi potongan: bila shot berakhir dengan tokoh kaget, mulai shot ekspresi berikutnya dari `kaget`.
- Satu shot, satu informasi baru. Tulis di `intent` apa yang baru diketahui penonton di shot itu.
- Urutan yang enak dibaca: penonton melihat sesuatu, tokoh menyusul melihatnya, lalu tokoh bereaksi.
- Adegan `laut-badai`, `kampung-pulang`, `menara-matahari`, dan `medan-perang`: `durationFrames` harus persis nilai minimal motion-nya.
- Merah hanya untuk benda penting cerita. Jangan meminta cahaya datar, kepala bola bermata hitam penuh, atau subtitle putih-merah.
- Panjang shot yang wajar 2 sampai 4 detik (48 sampai 96 frame), lebih pendek atau panjang bila tempo adegannya menuntut. Bunyi dipasang di kontak atau perubahan cerita, bukan di setiap potongan kamera.

## Formula cerita

Dipakai untuk episode 45 sampai 75 detik, juga untuk penonton yang tidak satu bahasa.

1. **Kalimat pertama, 0 sampai 3 detik.** Seseorang melakukan atau mengalami hal yang aneh, dan alasannya ditahan. Ucapan pertama terdengar sebelum detik ke-1.
2. **Hook lengkap, sampai detik ke-6.** Harus memuat satu masalah, satu pertanyaan, dan satu "bagaimana kalau". Urutannya bebas, ketiganya wajib ada.
3. **Yang meragukan.** Seseorang menertawakan, membantah, atau tidak percaya. Sebut juga siapa yang rugi bila gagal.
4. **Usaha pertama gagal.** Kegagalannya memberi petunjuk, bukan hanya menyakitkan.
5. **Petunjuk mengubah arti masalah.** Penonton melihatnya sesaat sebelum tokoh.
6. **Pilihan yang ada harganya.** Menolong yang satu berarti kehilangan yang lain.
7. **Jawaban mengejutkan tetapi sudah ditanam.** Penjelasan paling banyak satu kali, satu kalimat, dekat akhir.
8. **Berhenti di akibatnya.** Kalimat atau gambar terakhir membuka jawabannya dan menyambung ke pembuka. Jangan mengucapkan pesan moral atau ajakan berlangganan.

Antarbabak harus bisa disambung dengan "tetapi" atau "maka", bukan "lalu". Beri informasi baru tiap 3 sampai 4 detik. Bunyi boleh datang sebelum gambarnya. Beri diam sedikitnya 1,2 detik di kejadian terbesar. Ganti jenis masalah dan jenis akhir di tiap episode: pola yang sama dengan hasil yang sama membosankan dan bisa menggugurkan monetisasi YouTube.

## Narator dan dialog

- **Bagi tugas.** Gambar memperlihatkan kejadian. Tokoh mengucapkan keinginannya. Narator hanya memberi yang tidak kelihatan: waktu, ironi, atau rahasia.
- **Narator tidak menyebut yang sudah tampak.** Bila tokoh jatuh, jangan bilang ia jatuh.
- **Narator boleh dibantah.** "He had a plan." disusul tokoh: "I don't have a plan."
- **Penyela menanyakan yang ada di kepala penonton.** Pertanyaannya membuka babak berikutnya. Jangan biarkan satu suara lebih dari 45 kata tanpa disela.
- **Narator punya alasan bercerita.** Paling kuat bila ia ternyata bagian dari cerita, dan petunjuknya sudah ada sejak awal.
- **Satu napas per kalimat.** Tulis ucapan yang enak diucapkan, lalu potong yang tidak mengubah apa pun.
- **Tempo mengikuti emosi, bukan satu kecepatan untuk semua.** Bicara, gerak, panjang shot, dan musik berubah bersama. Patokan awal: genting atau perang 3-3,8 kata per detik, shot 1-1,5 detik, ucapan boleh saling memotong; biasa 2-2,6, shot 2-3 detik; takut atau ragu 1,5-2, shot 3-4 detik; duka atau keputusan besar di bawah 1,5 atau tanpa kata, shot 4 detik ke atas.
- **Perubahan tempo harus punya sebab di dalam cerita.** Beri jeda tepat sebelum tempo berganti. Boneka yang cepat tetap lentur: ada ancang-ancang, tumpuan, dan pemulihan.
- Jangan meniru ciri khas channel lain, misalnya kata sambung "You see,".

Pilih satu `format`. Rentangnya diukur dari sedikit video, jadi pakai sebagai patokan awal:

| `format` | Suara | Lama | Kata per detik | Bukti |
|---|---|---|---|---|
| `narator-dan-tokoh` | Narator dengan rahasia, dibantah tokoh yang terlihat | 45-75 dtk | 1,6-3,6, berubah menurut adegan | Hipotesis kita, belum pernah ditayangkan |
| `narator-tunggal` | Satu narator, paling banyak dua kutipan pendek | 58-80 dtk | 3,3-3,9 | Terukur, 6 video |
| `pencerita-penyela` | Pencerita dan pendengar di dalam cerita | 80-170 dtk | 1,75-2 | Terukur, 8 video |
| `penjelasan-singkat` | Satu narator, satu pertanyaan, satu benda | 21-60 dtk | 2,5-3,2 | Terukur, 6 video |
| `dialog-saja` | Tokoh saja, satu lelucon | 14-20 dtk | 1,1-3 | Terukur, 3 video |

Bila pengguna punya beberapa channel, tiap channel memakai gaya gambar, format, narator, pembuka, dan akhir yang berbeda. Profilnya disimpan di `channels/<id>.json`; contohnya `channels/golek.json`.

## Motivasi: tidak ada yang muncul tanpa alasan

Sebelum memilih kamera, jawab untuk tiap shot: apa yang baru diketahui penonton, kejadian mana yang menyebabkannya, apa yang diinginkan tokoh, dan kenapa dilihat dari sini. Bila satu unsur tidak punya jawaban, buang unsur itu, jangan mengarang alasan. Urutan kerja:

1. Tulis rantai sebab-akibat cerita dalam kalimat "karena ..., maka ...". Shot yang bisa dicabut tanpa memutus rantai itu tidak perlu ada.
2. Pilih `motion` dari yang dilakukan tokoh. Baru pilih `camera` dari yang perlu dirasakan atau diketahui penonton.
3. Kamera diam adalah pilihan bawaan. Kamera yang bergerak wajib menjelaskan gerakannya lewat `move`.
4. Benda yang diperlihatkan untuk dipakai nanti diberi peran `tanam`, dan wajib muncul lagi dengan peran `bayar`.

Mesin menolak shot tanpa motivasi, alasan selera ("sinematik", "keren", "variasi"), alasan yang disalin, dan alasan yang tidak cocok dengan gambarnya, misalnya `reaksi` padahal muka tokoh tidak terlihat.

**motivation** (wajib di tiap shot)

| Bidang | Wajib | Isi |
|---|---|---|
| `because` | ya | `awal` untuk shot pertama. Selain itu shot sebelumnya (`s020`) atau kejadian di dalamnya (`s020.menoleh`, `s030.kaget`) |
| `action` | ya | Kenapa tokoh melakukan ini sekarang |
| `set` | bila tempat, waktu, atau cuaca berganti | Kenapa cerita pindah ke sana |
| `camera` | ya | `reason` dari tabel di bawah, `on` = benda atau tokoh yang menjadi pusat, `why` = kenapa dari sudut ini, `move` = kenapa kamera bergerak (hanya untuk kamera yang bergerak). Boleh ditambah `cover` atau `dark` = kenapa muka sengaja tertutup atau gelap |
| `elements` | ya | Setiap tokoh dan benda yang tampak: `"lentera": "tanam: cahaya kecil yang akan padam"` |

| `reason` | Dipakai untuk | Dibuktikan mesin |
|---|---|---|
| `kenalkan` | Memberi tahu tempat | Tempat itu belum pernah tampil |
| `ungkap` | Memperlihatkan hal baru | Belum terlihat sama persis di shot sebelumnya |
| `ikuti` | Bergerak karena tokoh bergerak | Kameranya memang bergerak |
| `pandang` | Memperlihatkan yang dilihat tokoh | Ada shot sebelumnya |
| `reaksi` | Muka menjawab kejadian | Muka `on` terbaca dari kamera itu |
| `tekan` | Ruang menyempit, ancaman mendekat | - |
| `kecilkan` | Tokoh kecil di hadapan tempatnya | Kamera berukuran luas |
| `detail` | Satu benda atau tangan yang menentukan | Kamera tidak luas |
| `lega` | Ketegangan dilepas | Ada shot sebelumnya |

Peran di `elements`: `pelaku`, `pemicu`, `lawan`, `taruhan`, `petunjuk`, `tempat`, `tanam`, `bayar`.

## Skema episode.json

Waktu dihitung dalam frame: 24 frame = 1 detik. Shot diputar berurutan sesuai letaknya di daftar.

**Tingkat atas**

| Bidang | Wajib | Isi |
|---|---|---|
| `episode` | ya | Nama folder: huruf kecil, angka, tanda hubung |
| `label` | tidak | Tulisan yang tampil di animatic, misalnya "DRAF" |
| `style` | ya | `style-02` |
| `revision` | ya | `r001`, lalu `r002` dan seterusnya. Naikkan untuk tiap versi baru |
| `fps` | ya | `24` |
| `size` | ya | `[720, 1280]` |
| `seed` | ya | Bilangan bulat. Angka sama menghasilkan bunyi yang sama |
| `samples` | tidak | Mutu cahaya render penuh, bawaan 20 |
| `cast` | ya | Daftar tokoh dan narator |
| `lines` | ya | Daftar ucapan; `[]` bila tanpa dialog |
| `shots` | ya | Daftar shot |
| `format` | tidak | Cara bercerita, lihat bagian Narator dan dialog. Dipakai untuk memeriksa ritme |
| `channel` | tidak | Nama profil di folder `channels` |
| `captions` | tidak | Teks ucapan di layar. Bawaan menyala: `{ "mode": "phrase", "y": 0.7 }`. `mode` boleh `off`; `y` letak dari atas, 0.08 sampai 0.8 |
| `ambience` | tidak | Bunyi latar: `[{ "sound": "riak-air" }]`. Boleh ditambah `gainDb`, `pan`, `seed`, `fromShot`, `toShot` |
| `music` | tidak | Musik: `[{ "sound": "gending-teduh" }]`. Boleh ditambah `gainDb`, `seed`, `fromShot`, `toShot` |
| `mix` | tidak | Target suara: `lufs` dan `truePeakDb`. Bawaan `{ "lufs": -16, "truePeakDb": -1 }` |

**cast**: `id` dan `rig` wajib untuk tokoh yang terlihat. Narator yang tidak terlihat ditulis `{ "id": "narrator", "role": "narrator" }` tanpa `rig`; mulut siapa pun tidak bergerak saat ia bicara. `engine`, `preset`, `language`, `temperature`, `seed` hanya untuk suara dan boleh dikosongkan. `voiceGender` (`laki-laki` atau `perempuan`) wajib bila `preset` diisi suara yang belum dikenal mesin; suara yang tidak sesuai gender tokohnya ditolak. Pilih `rig` dan suara bersamaan dari tabel **rig (tokoh)**.

**lines** (hanya bila ada ucapan)

| Bidang | Wajib | Isi |
|---|---|---|
| `id` | ya | Misalnya `l01`. Harus dipakai tepat di satu shot |
| `speaker` | ya | `id` dari `cast` |
| `text` | ya | Yang diucapkan, tanpa arahan |
| `durationSec` | ya, selama belum ada rekaman | Perkiraan lama ucapan dalam detik; kira-kira 2,5 kata per detik |
| `voiceOver` | tidak | `true` bila tokoh yang terlihat berbicara sebagai narator atau dalam hati, jadi mulutnya diam |
| `intent`, `stress` | tidak | Arahan emosi dan kata yang ditekan |
| `take` | tidak | Jalur WAV di dalam folder episode. Tanpa ini dicari `audio/selected/<id>.wav` |
| `gainDb`, `pan` | tidak | Volume, dan letak dari -1 (kiri) sampai 1 (kanan) |

**shots**

| Bidang | Wajib | Isi |
|---|---|---|
| `id` | ya | `s010`, `s020`, dan seterusnya, supaya mudah menyisipkan |
| `scene`, `set`, `camera`, `motion` | ya | Campuran yang ada di tabel adegan. `motion` berupa daftar berisi tepat satu gerak |
| `expressions` | bila `motion` = `ekspresi` | Urutan ekspresi, masing-masing 1 detik |
| `durationFrames` | ya, bila tanpa ucapan | Panjang shot. Dengan ucapan, ini panjang minimal |
| `line` atau `lines` | tidak | Ucapan yang mulai di shot ini |
| `leadFrames`, `tailFrames`, `gapFrames` | tidak | Jeda sebelum ucapan, sesudah ucapan, dan antar-ucapan |
| `endAt` | tidak | Akhir shot relatif terhadap acuan: `{ "at": "l01.end", "offsetFrames": -10 }`. Ucapan boleh berlanjut ke shot berikutnya |
| `events` | tidak | Daftar bunyi dan awal gerak |
| `intent` | ya | Informasi baru yang didapat penonton di shot ini |
| `motivation` | ya | Lihat bagian Motivasi |
| `note` | tidak | Catatan bebas |
| `assets` | tidak | Benda yang harus terlihat |
| `samples` | tidak | Sampel cahaya khusus shot ini |
| `lockIn` | tidak | Kunci awal shot di frame tertentu; bentrokan dilaporkan sebagai galat |
| `allowCut` | tidak | `true` bila gerak memang sengaja dipotong |
| `transition` | tidak | Hanya `cut` yang dirender saat ini |

**events**

| Bidang | Wajib | Isi |
|---|---|---|
| `at` | ya | `shot.start`, `shot.end`, `<line>.start`, `<line>.end`, acuan gerak dari tabel, atau `id` event lain |
| `sound` | salah satu | Nama bunyi. `<gerak>.kontak` memberi satu bunyi untuk tiap langkah kaki |
| `action` | salah satu | Nama gerak di shot ini; menunda awal gerak ke waktu `at` |
| `offsetFrames`, `offsetSamples` | tidak | Geseran; angka negatif berarti lebih awal |
| `id`, `gainDb`, `pan`, `seed` | tidak | Nama event, volume, letak, variasi bunyi |
| `allowOutside` | tidak | `true` bila bunyi boleh mulai di luar shot |

## Nilai yang sah

<!-- NILAI:awal -->
Dibangkitkan oleh `tools/nilai.mjs` dari kode. Nilai di luar daftar ini akan ditolak.

**expressions:** `senang`, `netral`, `curiga`, `kaget`, `takut`, `lega`, `tertawa`

**sound di events:** `drum-pukul`, `stik-jatuh`, `kayu-pecah`, `kayu-tumbang`, `derak-gigi`, `macet`, `embun-beku`, `lampu-padam`, `roda-balik`, `bruk`, `putar-kunci`, `cabut-kunci`, `pegas-habis`, `jari-kayu`, `sinar-hangat`, `matahari-bangun`, `kayu-derit`, `bakiak`, `kotak-buka`, `kertas-kibar`, `angin-hembus`, `denting`, `guntur`, `hantam-air`, `percik`, `dayung`, `api-nyala`

**sound di ambience:** `riuh-perang`, `detak-loteng`, `mesin-menara`, `riak-air`, `jangkrik`, `angin`, `hujan`, `ombak-besar`, `angin-ribut`, `kampung-pagi`

**sound di music:** `musik-perang`, `musik-kalut`, `musik-genting`, `musik-habis`, `musik-fajar`, `musik-penuh`, `gending-badai`, `gending-teduh`

**rig (tokoh):** suara tokoh harus sesuai gender dan umurnya.

| rig | tokoh | gender | umur |
|---|---|---|---|
| `keeper` | Kakek penjaga | laki-laki | tua |
| `pengantar` | Cucu bercaping | laki-laki | anak |
| `murid` | Murid menara | laki-laki | anak |
| `guru` | Guru penjaga menara | laki-laki | tua |
| `drummer` | Penabuh drum | perempuan | anak |
| `jenderal` | Jenderal | laki-laki | dewasa |

### scene `kampung-pulang`

Pulang ke kampung saat fajar, perahu dan awak yang sama dengan laut-badai. Isi: `merapat` kampung menyambut; laut sudah tenang; `pulang` berjalan pulang bergandengan, membawa lentera yang sama.

style: style-02 · rig: keeper, pengantar

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `merapat` | `merapat` | `kampung-dini` | keeper, pengantar, perahu, lentera |
| `pulang` | `pulang` | `kampung-fajar` | keeper, pengantar, perahu, lentera |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `merapat` | sedang | 2.81 m, perlu `move` | tidak diukur |
| `pulang` | dekat | 0.5 m, perlu `move` | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `merapat` | 87 | `merapat.start`, `merapat.end` |
| `pulang` | 111 | `pulang.start`, `pulang.end`, `pulang.kontak` |

### scene `laut-badai`

Laut lepas malam hari: kakek dan cucu di perahu bercadik. Badai sampai reda. Motion dan camera boleh dicampur; campuran yang membuat kamera masuk air atau muka tertutup sudah dibuang. Isi motion, dan sudut camera bernama sama: `luas` betapa kecil perahu di hadapan laut; `haluan` haluan menghantam ombak, keduanya melawan; `cucu` rasa takut cucu, dilihat dari dekat; `kakek` kakek mengerahkan tenaga, lalu melihat sesuatu; `raja` ombak raja berdiri di depan mereka; `hantam` puncak ombak pecah di atas perahu, lentera padam; `nyala` lentera hidup lagi; mereka masih bersama; `lampu` lampu rumah terlihat di ujung laut. Acuan `kontak` = tiap kayuhan masuk air, `haluanN` = haluan menghantam ombak, `kilatN` = sambaran kilat.

style: style-02 · rig: keeper, pengantar

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `luas` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `haluan` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `cucu` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `kakek` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `raja` | `luas`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `hantam` | `luas`, `raja`, `hantam`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `nyala` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `lampu` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-reda` | keeper, pengantar, perahu, lentera |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `luas` | luas | 1.3 m, perlu `move` | tidak ada |
| `haluan` | sedang | 0.4 m, perlu `move` | keeper, pengantar |
| `cucu` | dekat | 0.23 m, perlu `move` | pengantar |
| `kakek` | dekat | 0.27 m, perlu `move` | keeper |
| `raja` | dekat | 0.46 m, perlu `move` | tidak ada |
| `hantam` | dekat | 0.32 m, perlu `move` | keeper, pengantar |
| `nyala` | dekat | 0.28 m, perlu `move` | keeper, pengantar |
| `lampu` | dekat | 0.37 m, perlu `move` | tidak ada |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `luas` | 84 | `luas.start`, `luas.end`, `luas.kilat1`, `luas.kilat2`, `luas.haluan1`, `luas.haluan2`, `luas.haluan3`, `luas.haluan4`, `luas.kontak` |
| `haluan` | 72 | `haluan.start`, `haluan.end`, `haluan.kilat1`, `haluan.haluan1`, `haluan.haluan2`, `haluan.kontak` |
| `cucu` | 63 | `cucu.start`, `cucu.end`, `cucu.kilat1`, `cucu.haluan1`, `cucu.haluan2`, `cucu.kontak` |
| `kakek` | 72 | `kakek.start`, `kakek.end`, `kakek.kilat1`, `kakek.haluan1`, `kakek.haluan2`, `kakek.kontak` |
| `raja` | 82 | `raja.start`, `raja.end`, `raja.kilat1`, `raja.kilat2`, `raja.haluan1`, `raja.kontak` |
| `hantam` | 72 | `hantam.start`, `hantam.end`, `hantam.kilat1`, `hantam.hantam`, `hantam.haluan1`, `hantam.haluan2`, `hantam.haluan3`, `hantam.kontak` |
| `nyala` | 80 | `nyala.start`, `nyala.end`, `nyala.kilat1`, `nyala.haluan1`, `nyala.haluan2`, `nyala.kontak` |
| `lampu` | 77 | `lampu.start`, `lampu.end`, `lampu.kontak` |

### scene `medan-perang`

Medan perang mainan: penabuh drum cilik, jenderal, dan dua pasukan kayu yang hanya bergerak saat drum berbunyi. Boleh berdialog (rig drummer dan jenderal). Isi: `perang` dua pasukan kayu bertempur mengikuti drum seorang anak di atas menara; `jatuh` stik terlepas dari tangan penabuh di tengah pukulan; `stik` stik menghantam papan dan di belakangnya semua prajurit berhenti serentak; `beku` seluruh medan membeku di tengah tebasan, hanya si anak yang masih bergerak; `tanya` si anak bertanya kenapa semua berhenti; `kayu` muka prajurit musuh dari dekat: cat dan kayu, bukan orang; `pikir` si anak menimbang untuk tidak mengambil stiknya; `teriak` jenderal ikut membeku; hanya mulut dan matanya yang bisa memerintah; `ambil` tangan kecil menyambar stik; `genjot` si anak memukul makin cepat dan melihat prajurit mulai pecah; `pecah` tebasan terlalu cepat mematahkan lengan prajurit; `desak` jenderal yang bergerak lagi menyuruh memecahkan musuh lebih dulu; `mana` cat semua prajurit sudah terkelupas; kawan dan lawan sama saja; `gas` jenderal tidak peduli siapa yang tersisa; `roboh` barisan prajurit bertumbangan mengikuti drum yang terlalu cepat; `puncak` tangan masih menabuh sekuat tenaga, tetapi mata si anak berhenti di barisan musuh. Acuan `kontak` = tiap pukulan drum.

style: style-02 · rig: drummer, jenderal

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `perang` | `perang` | `medan-senja` | drummer, pasukan, drum |
| `jatuh` | `jatuh` | `medan-senja` | drummer, drum, stik |
| `stik` | `stik` | `medan-senja` | stik, pasukan |
| `beku` | `beku` | `medan-senja` | drummer, pasukan |
| `tanya` | `tanya` | `medan-senja` | drummer, drum |
| `kayu` | `kayu` | `medan-senja` | pasukan |
| `pikir` | `pikir` | `medan-senja` | drummer, stik, drum |
| `teriak` | `teriak` | `medan-senja` | jenderal |
| `ambil` | `ambil` | `medan-senja` | drummer, stik |
| `genjot` | `genjot` | `medan-senja` | drummer, drum, stik |
| `pecah` | `pecah` | `medan-senja` | pasukan |
| `desak` | `desak` | `medan-senja` | jenderal |
| `mana` | `mana` | `medan-senja` | drummer, pasukan, drum |
| `gas` | `gas` | `medan-senja` | jenderal |
| `roboh` | `roboh` | `medan-senja` | pasukan |
| `puncak` | `puncak` | `medan-senja` | drummer, drum, stik |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `perang` | luas | 1.94 m, perlu `move` | tidak diukur |
| `jatuh` | dekat | diam | tidak diukur |
| `stik` | dekat | diam | tidak diukur |
| `beku` | luas | diam | tidak diukur |
| `tanya` | dekat | diam | tidak diukur |
| `kayu` | dekat | 0.37 m, perlu `move` | tidak diukur |
| `pikir` | sedang | diam | tidak diukur |
| `teriak` | dekat | diam | tidak diukur |
| `ambil` | dekat | diam | tidak diukur |
| `genjot` | sedang | diam | tidak diukur |
| `pecah` | sedang | diam | tidak diukur |
| `desak` | dekat | diam | tidak diukur |
| `mana` | luas | 0.3 m, perlu `move` | tidak diukur |
| `gas` | dekat | 0.27 m, perlu `move` | tidak diukur |
| `roboh` | luas | 1 m, perlu `move` | tidak diukur |
| `puncak` | sedang | diam | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `perang` | 42 | `perang.start`, `perang.end`, `perang.benturan`, `perang.kontak` |
| `jatuh` | 36 | `jatuh.start`, `jatuh.end`, `jatuh.lepas`, `jatuh.sadar`, `jatuh.kontak` |
| `stik` | 30 | `stik.start`, `stik.end`, `stik.jatuh`, `stik.pantul`, `stik.diam` |
| `beku` | 42 | `beku.start`, `beku.end`, `beku.hening` |
| `tanya` | 54 | `tanya.start`, `tanya.end`, `tanya.cari` |
| `kayu` | 77 | `kayu.start`, `kayu.end` |
| `pikir` | 72 | `pikir.start`, `pikir.end`, `pikir.tunduk` |
| `teriak` | 60 | `teriak.start`, `teriak.end`, `teriak.lirik` |
| `ambil` | 21 | `ambil.start`, `ambil.end`, `ambil.raih` |
| `genjot` | 36 | `genjot.start`, `genjot.end`, `genjot.mulai`, `genjot.pecah`, `genjot.kontak` |
| `pecah` | 30 | `pecah.start`, `pecah.end`, `pecah.patah`, `pecah.kontak` |
| `desak` | 42 | `desak.start`, `desak.end`, `desak.tunjuk`, `desak.kontak` |
| `mana` | 42 | `mana.start`, `mana.end`, `mana.sadar`, `mana.kontak` |
| `gas` | 39 | `gas.start`, `gas.end`, `gas.kontak` |
| `roboh` | 30 | `roboh.start`, `roboh.end`, `roboh.tumbang`, `roboh.tumbang2`, `roboh.kontak` |
| `puncak` | 24 | `puncak.start`, `puncak.end`, `puncak.lihat`, `puncak.kontak` |

### scene `menara-matahari`

Menara tempat matahari kayu diputar naik tiap fajar: murid, guru yang ternyata mainan putar, kunci, roda, dan loteng. Tanpa dialog. Isi: `macet` matahari kayu naik berderak lalu macet di ufuk; `murid` harapan di muka murid berubah menjadi takut saat cahaya meredup; `kota` embun beku merambat ke kota dan jendelanya padam satu per satu; `gantungan` kuncinya tidak ada di gantungan; hanya bayangannya tertinggal; `putar` memutar roda dengan tangan; roda berbalik dan melempar murid; `jejak` jejak embun dari gantungan menuju tangga loteng; `loteng` kunci matahari menancap di punggung gurunya sendiri; `jari` jari guru bergerak hanya selama tersentuh cahaya; `pilih` mencabut kunci berarti menghentikan gurunya; `cabut` guru mencabut kuncinya sendiri, memberikannya, lalu berhenti; `pasang` dengan kunci itu mesinnya mau berputar; `terbit` matahari terangkat penuh dan membuka mata; `bangun` cahaya matahari menyentuh guru dan jarinya bergerak lagi; `berdua` mereka memutar matahari bersama; `ulang` fajar berikutnya mereka menunggu bersama; matahari mulai berderak lagi. Acuan `kontak` = langkah kaki (gantungan, loteng) atau ketukan mesin (macet, pilih, cabut, terbit, ulang).

style: style-02 · rig: murid, guru

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `macet` | `macet` | `menara-luar` | murid, matahari, menara, kota |
| `murid` | `murid` | `menara-galeri` | murid, menara |
| `kota` | `kota` | `menara-kota` | kota |
| `gantungan` | `gantungan` | `menara-roda` | murid, gantungan, menara |
| `putar` | `putar` | `menara-roda` | murid, roda, menara |
| `jejak` | `jejak` | `menara-roda` | murid, jejak, menara |
| `loteng` | `loteng` | `menara-loteng` | murid, guru, kunci, lentera |
| `jari` | `jari` | `menara-loteng` | guru, lentera |
| `pilih` | `pilih` | `menara-loteng` | murid, guru, kunci |
| `cabut` | `cabut` | `menara-loteng` | murid, guru, kunci |
| `pasang` | `pasang` | `menara-roda` | murid, kunci, roda |
| `terbit` | `terbit` | `menara-fajar` | murid, matahari, kota |
| `bangun` | `bangun` | `menara-loteng` | guru, loteng |
| `berdua` | `berdua` | `menara-pagi` | murid, guru, kunci, roda |
| `ulang` | `ulang` | `menara-luar` | murid, guru, matahari, menara |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `macet` | luas | diam | tidak diukur |
| `murid` | dekat | 0.25 m, perlu `move` | tidak diukur |
| `kota` | luas | 1.3 m, perlu `move` | tidak diukur |
| `gantungan` | sedang | 0.3 m, perlu `move` | tidak diukur |
| `putar` | sedang | diam | tidak diukur |
| `jejak` | sedang | 0.18 m, perlu `move` | tidak diukur |
| `loteng` | sedang | 0.27 m, perlu `move` | tidak diukur |
| `jari` | dekat | diam | tidak diukur |
| `pilih` | sedang | 0.25 m, perlu `move` | tidak diukur |
| `cabut` | sedang | 1.66 m, perlu `move` | tidak diukur |
| `pasang` | sedang | 0.17 m, perlu `move` | tidak diukur |
| `terbit` | sedang | 0.27 m, perlu `move` | tidak diukur |
| `bangun` | dekat | 0.33 m, perlu `move` | tidak diukur |
| `berdua` | sedang | 0.2 m, perlu `move` | tidak diukur |
| `ulang` | luas | diam | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `macet` | 77 | `macet.start`, `macet.end`, `macet.macet`, `macet.merosot`, `macet.kontak` |
| `murid` | 53 | `murid.start`, `murid.end` |
| `kota` | 63 | `kota.start`, `kota.end`, `kota.padam1`, `kota.padam2`, `kota.padam3`, `kota.padam4`, `kota.padam5` |
| `gantungan` | 72 | `gantungan.start`, `gantungan.end`, `gantungan.raih`, `gantungan.tepuk`, `gantungan.kontak` |
| `putar` | 89 | `putar.start`, `putar.end`, `putar.tarik1`, `putar.tarik2`, `putar.tarik3`, `putar.lepas`, `putar.jatuh` |
| `jejak` | 68 | `jejak.start`, `jejak.end`, `jejak.lihat`, `jejak.atas` |
| `loteng` | 72 | `loteng.start`, `loteng.end`, `loteng.lihat`, `loteng.kontak` |
| `jari` | 68 | `jari.start`, `jari.end`, `jari.cahaya`, `jari.gerak1`, `jari.gerak2`, `jari.gelap` |
| `pilih` | 72 | `pilih.start`, `pilih.end`, `pilih.sentuh`, `pilih.lepas`, `pilih.jendela`, `pilih.kontak` |
| `cabut` | 104 | `cabut.start`, `cabut.end`, `cabut.cabut`, `cabut.terima`, `cabut.beku`, `cabut.kontak` |
| `pasang` | 68 | `pasang.start`, `pasang.end`, `pasang.masuk`, `pasang.putar1`, `pasang.putar2`, `pasang.putar3` |
| `terbit` | 89 | `terbit.start`, `terbit.end`, `terbit.naik`, `terbit.buka`, `terbit.kontak` |
| `bangun` | 106 | `bangun.start`, `bangun.end`, `bangun.sinar`, `bangun.jari1`, `bangun.jari2`, `bangun.mata` |
| `berdua` | 65 | `berdua.start`, `berdua.end`, `berdua.putar1`, `berdua.putar2`, `berdua.putar3` |
| `ulang` | 58 | `ulang.start`, `ulang.end`, `ulang.kontak` |

### scene `probe-01`

Adegan yang sudah ada: dermaga malam/senja, meja, kotak, tokoh penjaga. Satu berkas JSON di folder ini = satu adegan.

style: style-02 · rig: keeper

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `buka-kotak` | `depan`, `samping` | `dermaga-malam` | keeper, kotak, kertas, meja, lentera |
| `buka-kotak` | `depan` | `dermaga-senja` | keeper, kotak, kertas, meja |
| `jalan-berhenti` | `penuh` | `dermaga-malam`, `dermaga-senja` | keeper |
| `jalan-berhenti` | `serong` | `dermaga-senja` | keeper |
| `ekspresi` | `muka` | `dermaga-malam`, `dermaga-senja` | keeper |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `depan` | sedang | diam | tidak diukur |
| `samping` | sedang | diam | tidak diukur |
| `penuh` | sedang | 1.5 m, perlu `move` | tidak diukur |
| `serong` | sedang | 1.5 m, perlu `move` | tidak diukur |
| `muka` | dekat | diam | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `buka-kotak` | 72 | `buka-kotak.start`, `buka-kotak.end`, `buka-kotak.tutup-gerak`, `buka-kotak.tutup-terbuka`, `buka-kotak.kertas-getar`, `buka-kotak.kertas-terbang`, `buka-kotak.lihat-kertas`, `buka-kotak.tangan-naik`, `buka-kotak.lirik-kotak`, `buka-kotak.lihat-lagi` |
| `jalan-berhenti` | 66 | `jalan-berhenti.start`, `jalan-berhenti.end`, `jalan-berhenti.berhenti`, `jalan-berhenti.menoleh`, `jalan-berhenti.kontak` |
| `ekspresi` | (jumlah expressions - 1) x 24 + 12 | `ekspresi.start`, `ekspresi.end`, `ekspresi.<nama>` |

### scene `probe-03-dua-tokoh`

Anak pengantar dan kakek penjaga di dermaga. Gerak `serah`: anak datang, menyerahkan kotak merah, kotak bergetar, keduanya kaget. Ekspresi di gerak `serah` sudah terikat.

style: style-02 · rig: keeper, pengantar

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `serah` | `depan` | `dermaga-malam`, `dermaga-senja` | keeper, pengantar, kotak |
| `serah` | `samping` | `dermaga-malam` | keeper, pengantar, kotak |
| `ekspresi` | `muka-anak` | `dermaga-malam` | pengantar |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `depan` | sedang | diam | tidak diukur |
| `samping` | sedang | diam | tidak diukur |
| `muka-anak` | dekat | diam | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `serah` | 144 | `serah.start`, `serah.end`, `serah.sampai`, `serah.sodor`, `serah.raih`, `serah.pindah`, `serah.lepas`, `serah.dekap`, `serah.getar`, `serah.kontak` |
| `ekspresi` | (jumlah expressions - 1) x 24 + 12 | `ekspresi.start`, `ekspresi.end`, `ekspresi.<nama>` |

### scene `probe-04-kampung`

Kampung di atas air dengan lima waktu dan pilihan hujan; kakek penjaga saja. Isi kamera: `tinggi` peta: dermaga, jembatan, warung, menara dalam satu bingkai; `mata` kakek di rumahnya, lentera sebagai kunci; `dekat` muka dan serat kayu; `sedang` tokoh di jembatan, jaring di sebelah; `bawah` tokoh tampak berwibawa; `atas` tokoh kecil di atas air; `warung` lokasi cerita kedua; `rumah` tangga tiga anak, tempayan, siluet jendela; `bahu` melihat meja warung dari balik bahu; `detail` peti ikan dan tali tambat; `hidup` pendayung lewat, menara jaga, kampung seberang; `jemuran` jemuran, perahu tambat, rumah kakek; `gerak` melacak kakek pulang; warung tertinggal, menara tetap terlihat; `fokus` pindah fokus dari kakek ke menara; `orbit` orbit kecil; `potong` lebar, dekat, dari bawah: tiga potongan di satu sisi garis aksi.

style: style-02 · rig: keeper

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `diam` | `tinggi`, `mata`, `dekat`, `sedang`, `bawah`, `atas`, `warung`, `rumah`, `bahu`, `detail`, `hidup`, `jemuran` | `kampung-malam`, `kampung-malam-hujan`, `kampung-dini`, `kampung-dini-hujan`, `kampung-pagi`, `kampung-pagi-hujan`, `kampung-siang`, `kampung-siang-hujan`, `kampung-senja`, `kampung-senja-hujan` | keeper |
| `jalan-pulang` | `gerak` | `kampung-malam`, `kampung-malam-hujan`, `kampung-dini`, `kampung-dini-hujan`, `kampung-pagi`, `kampung-pagi-hujan`, `kampung-siang`, `kampung-siang-hujan`, `kampung-senja`, `kampung-senja-hujan` | keeper |
| `pindah-fokus` | `fokus` | `kampung-malam`, `kampung-malam-hujan`, `kampung-dini`, `kampung-dini-hujan`, `kampung-pagi`, `kampung-pagi-hujan`, `kampung-siang`, `kampung-siang-hujan`, `kampung-senja`, `kampung-senja-hujan` | keeper |
| `orbit` | `orbit` | `kampung-malam`, `kampung-malam-hujan`, `kampung-dini`, `kampung-dini-hujan`, `kampung-pagi`, `kampung-pagi-hujan`, `kampung-siang`, `kampung-siang-hujan`, `kampung-senja`, `kampung-senja-hujan` | keeper |
| `tiga-potong` | `potong` | `kampung-malam`, `kampung-malam-hujan`, `kampung-dini`, `kampung-dini-hujan`, `kampung-pagi`, `kampung-pagi-hujan`, `kampung-siang`, `kampung-siang-hujan`, `kampung-senja`, `kampung-senja-hujan` | keeper |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `tinggi` | luas | diam | tidak diukur |
| `mata` | luas | diam | tidak diukur |
| `dekat` | dekat | diam | tidak diukur |
| `sedang` | sedang | diam | tidak diukur |
| `bawah` | sedang | diam | tidak diukur |
| `atas` | luas | diam | tidak diukur |
| `warung` | luas | diam | tidak diukur |
| `rumah` | luas | diam | tidak diukur |
| `bahu` | sedang | diam | tidak diukur |
| `detail` | dekat | diam | tidak diukur |
| `hidup` | luas | diam | tidak diukur |
| `jemuran` | luas | diam | tidak diukur |
| `gerak` | luas | 2.96 m, perlu `move` | tidak diukur |
| `fokus` | sedang | diam | tidak diukur |
| `orbit` | sedang | 0.72 m, perlu `move` | tidak diukur |
| `potong` | luas | 6.33 m, perlu `move` | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `diam` | 24 | `diam.start`, `diam.end` |
| `jalan-pulang` | 82 | `jalan-pulang.start`, `jalan-pulang.end`, `jalan-pulang.kontak` |
| `pindah-fokus` | 48 | `pindah-fokus.start`, `pindah-fokus.end` |
| `orbit` | 72 | `orbit.start`, `orbit.end` |
| `tiga-potong` | 72 | `tiga-potong.start`, `tiga-potong.end` |
<!-- NILAI:akhir -->

## Contoh lengkap

```json
{
 "episode": "nama-episode",
 "label": "DRAF",
 "style": "style-02",
 "revision": "r001",
 "fps": 24,
 "size": [
  720,
  1280
 ],
 "seed": 82,
 "samples": 20,
 "cast": [
  {
   "id": "penjaga",
   "rig": "keeper"
  }
 ],
 "lines": [],
 "shots": [
  {
   "id": "s010",
   "scene": "probe-01",
   "set": "dermaga-malam",
   "camera": "penuh",
   "intent": "Memperkenalkan tokoh dan tempat; tokoh berhenti karena sesuatu.",
   "assets": [
    "keeper"
   ],
   "motion": [
    "jalan-berhenti"
   ],
   "durationFrames": 72,
   "samples": 12,
   "events": [
    {
     "at": "jalan-berhenti.kontak",
     "sound": "bakiak"
    },
    {
     "at": "jalan-berhenti.menoleh",
     "sound": "kayu-derit",
     "gainDb": -4
    }
   ],
   "motivation": {
    "because": "awal",
    "action": "Ia berhenti karena mendengar bunyi dari arah meja",
    "set": "Malam di dermaga saat orang lain sudah tidur",
    "camera": {
     "reason": "ikuti",
     "on": "keeper",
     "why": "Kita berjalan bersamanya supaya berhentinya terasa tiba-tiba",
     "move": "Berjalan di sampingnya lalu ikut berhenti"
    },
    "elements": {
     "keeper": "pelaku: pulang seperti biasa sampai ada yang janggal"
    }
   }
  },
  {
   "id": "s020",
   "scene": "probe-01",
   "set": "dermaga-malam",
   "camera": "depan",
   "intent": "Kotak dibuka, kertas terbang; penonton melihatnya sebelum tokoh.",
   "assets": [
    "keeper",
    "kotak",
    "kertas"
   ],
   "motion": [
    "buka-kotak"
   ],
   "durationFrames": 72,
   "events": [
    {
     "at": "buka-kotak.tutup-gerak",
     "sound": "kotak-buka"
    },
    {
     "at": "buka-kotak.kertas-getar",
     "sound": "kertas-kibar"
    },
    {
     "at": "buka-kotak.kertas-terbang",
     "sound": "angin-hembus"
    },
    {
     "at": "buka-kotak.lihat-kertas",
     "sound": "denting",
     "offsetFrames": 2
    }
   ],
   "motivation": {
    "because": "s010.menoleh",
    "action": "Ia membuka tutup kotak untuk mencari sumber bunyi",
    "camera": {
     "reason": "ungkap",
     "on": "kotak",
     "why": "Kotak dan muka ada dalam satu bingkai, jadi penonton tahu lebih dulu"
    },
    "elements": {
     "keeper": "pelaku: membuka kotak dengan hati-hati",
     "kotak": "pemicu: bunyinya yang menghentikan langkah",
     "kertas": "petunjuk: terbang sebelum ia sempat membaca",
     "meja": "tempat: meja kerjanya, kotak itu bukan miliknya",
     "lentera": "petunjuk: satu-satunya cahaya untuk melihat isi kotak"
    }
   }
  },
  {
   "id": "s030",
   "scene": "probe-01",
   "set": "dermaga-malam",
   "camera": "muka",
   "intent": "Reaksi tanpa kata: masih kaget, curiga, lalu lega.",
   "assets": [
    "keeper"
   ],
   "motion": [
    "ekspresi"
   ],
   "expressions": [
    "kaget",
    "curiga",
    "lega"
   ],
   "durationFrames": 72,
   "samples": 12,
   "events": [
    {
     "at": "ekspresi.curiga",
     "sound": "denting",
     "gainDb": -5
    }
   ],
   "motivation": {
    "because": "s020.kertas-terbang",
    "action": "Ia menimbang apakah kertas itu berbahaya",
    "camera": {
     "reason": "reaksi",
     "on": "keeper",
     "why": "Hanya mukanya yang bisa menjawab apa arti kertas itu"
    },
    "elements": {
     "keeper": "pelaku: dari kaget menjadi curiga lalu lega"
    }
   }
  }
 ],
 "ambience": [
  {
   "sound": "riak-air"
  },
  {
   "sound": "jangkrik",
   "pan": 0.35
  },
  {
   "sound": "angin",
   "pan": -0.2
  }
 ],
 "music": [
  {
   "sound": "gending-teduh"
  }
 ]
}
```

## Kesalahan umum

| Kode galat | Penyebab | Perbaikan |
|---|---|---|
| `GERAK_TIDAK_SELESAI` | `durationFrames` lebih pendek dari gerak, atau gerak ditunda | Panjangkan shot sampai batas minimal di tabel |
| `KOMBINASI_TAK_ADA` | Campuran `set`, `camera`, dan `motion` tidak ada di tabel, atau lebih dari satu `motion` | Pilih campuran dari satu baris; pecah menjadi dua shot |
| `MOTIVASI_KOSONG` | Shot, kamera, gerak kamera, tempat, atau benda belum punya alasan, atau alasannya disalin | Jawab dari cerita; bila tidak ada jawabannya, buang unsurnya |
| `MOTIVASI_HIASAN` | Alasannya selera, bukan cerita | Sebut perasaan tokoh atau pengetahuan penonton |
| `MOTIVASI_TIDAK_TERBUKTI` | Alasan tidak cocok dengan gambar | Ganti `reason` atau pilih kamera yang sesuai |
| `SEBAB_TIDAK_SAH` | `because` menunjuk shot sesudahnya atau kejadian yang tidak ada | Tunjuk kejadian yang sudah dilihat penonton |
| `TANAM_TANPA_BAYAR` | Benda ditanam tetapi tidak dipakai, atau sebaliknya | Lengkapi pasangannya atau ganti perannya |
| `PERAN_TAK_DIKENAL` | Narator diberi `rig`, atau `role` selain `narrator` | Narator tanpa `rig`; untuk tokoh yang ikut bernarasi pakai `voiceOver` |
| `SUARA_TAK_COCOK` | Gender suara berbeda dengan tokohnya, atau belum disebut | Ganti suara, isi `voiceGender`, atau pilih `rig` lain |
| `FORMAT_TAK_DIKENAL` | Nama `format` dikarang | Pilih dari tabel format |
| `KAMERA_TAK_DIKENAL`, `SET_TAK_DIKENAL`, `AKSI_TAK_DIKENAL`, `EKSPRESI_TAK_DIKENAL`, `SUARA_TAK_DIKENAL`, `ADEGAN_TAK_DIKENAL`, `ASET_TAK_DIKENAL` | Nama dikarang atau salah ketik | Salin persis dari daftar nilai yang sah |
| `SHOT_KOSONG` | Tidak ada `durationFrames`, `line`, atau `endAt`; atau `ekspresi` tanpa `expressions` | Isi salah satunya |
| `CUE_DI_LUAR_BATAS` | Bunyi jatuh sebelum atau sesudah shot | Kecilkan `offsetFrames` atau pindahkan ke shot yang tepat |
| `ACUAN_TAK_DIKENAL` | `at` menunjuk gerak atau ucapan yang tidak ada di shot itu | Pakai acuan milik gerak shot itu |
| `ID_GANDA` | Dua shot atau dua ucapan memakai `id` yang sama | Beri nomor baru |
| `BARIS_TAK_DIPAKAI` | Ada ucapan yang tidak dipasang di shot | Pasang lewat `line`, atau hapus |
| `TAKE_HILANG` | Belum ada rekaman dan `durationSec` kosong | Isi `durationSec` |
| `BENTUK_SALAH` | `motion`, `expressions`, `assets`, `lines`, atau `events` bukan daftar | Tulis dalam kurung siku, misalnya `["ekspresi"]` |
| `SATUAN` | Angka di luar rentang, atau ditulis sebagai teks | Tulis angka tanpa tanda kutip; `pan` antara -1 dan 1, `samples` 4 sampai 256 |
| `BIDANG_TAK_DIKENAL` | Nama bidang salah ketik atau dikarang | Pakai nama dari tabel skema |

## Menjalankan

Simpan JSON sebagai `episodes/<id>/episode.json` di folder studio, buka terminal di folder itu, lalu:

    node tools/direct.mjs --episode <id>
    node tools/pratinjau.mjs --episode <id>
    node tools/naskah.mjs --episode <id>
    node tools/animatic.mjs --episode <id>

Perintah naskah mengukur ritme ucapan dan memberi catatan, bukan penolakan. Perintah pertama memeriksa dan menyusun jadwal. Pratinjau menggambar empat gambar kecil per shot dan menahan shot yang mukanya tertutup atau terlalu gelap. Perintah terakhir membuat `animatic.mp4`, `storyboard.png`, dan suara di `out/style-02/animatic/<revision>/`. Tempelkan pesan galatnya ke chat bila ada.

## Memasang suara

Satu berkas audio untuk tiap ucapan (WAV, MP3, atau M4A), direkam sendiri atau dari sumber yang boleh dipakai:

    python -m engine.audio.rekaman --episode <id> --baris l01 --berkas jalur/suara.wav
    node tools/direct.mjs --episode <id>

Untuk bahasa selain Indonesia tambahkan `--bahasa en` dan `--kamus kamus.json`, yaitu daftar bunyi tiap kata: `{ "drum": "TD R AA MBP" }`. Kelasnya: `AA EH IY OH UW AX MBP FV L SZ SH TD KG R WQ`. Tanpa kamus, mulut hanya mengikuti kerasnya suara. Satu rekaman panjang bisa dipotong per baris dengan `python -m engine.audio.potong` (bentuk berkas batasnya ada di awal `engine/audio/potong.py`).

Sesudah ini lama shot mengikuti rekaman, muka tokoh ikut berbicara di semua adegan, dan musik mengecil saat ada ucapan.

## Render final

    node tools/render.mjs --episode <id>
    node tools/render.mjs --episode <id> --lokal 1

Baris pertama hanya menampilkan rencana. Baris kedua merender di komputer sendiri, bisa dihentikan dan dilanjutkan, lalu merakit `out/style-02/<id>/<id>-<revision>.mp4` bersuara.

## Yang belum bisa

- Mesin pembuat suara manusia belum terpasang. Pengguna bisa memakai rekamannya sendiri (lihat "Memasang suara"). Tanpa rekaman, ucapan hanya memengaruhi waktu dan mulut tokoh diam.
- Gerak mulut dari rekaman adalah perkiraan. Paling pas untuk bahasa Indonesia, atau bahasa lain yang diberi kamus bunyi.
- Transisi selain potongan langsung belum ada.
- Teks di layar hanya mengikuti ucapan, per frasa, dan waktunya perkiraan dari jumlah huruf. Judul atau tulisan bebas belum ada.
