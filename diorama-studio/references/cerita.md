# Cerita dan format

Cerita adalah tulang punggungnya. Gambar bagus tidak menolong film yang tidak punya taruhan. Jangan membuat adegan sebelum naskah lolos `node tools/naskah.mjs --scene X`.

## Pola utama: dongeng "what if"

Dunia sehari-hari, satu tokoh kecil, satu "bagaimana kalau", satu pengorbanan, lalu dunia membalas. Cocok dengan boneka kain: terlihat dibuat tangan, wajahnya polos, jadi kebaikan kecil terasa besar.

Isi enam hal ini dulu, satu kalimat masing-masing, sebagai `export const CERITA` di berkas adegan:

| Kunci | Isi | Contoh |
|---|---|---|
| `masalah` | satu masalah konkret: siapa, benda apa, kurang apa | Damar cuma punya seceret teh untuk dijual |
| `taruhan` | apa yang hilang kalau gagal, hari ini juga | tidak terjual berarti tidak ada makan malam |
| `andai` | satu "what if" yang melawan akal sehat tokoh | bagaimana kalau tehnya malah dibagikan? |
| `tanya` | pertanyaan yang muncul **di kepala penonton** | kenapa dia rela, dan apa jadinya nanti? |
| `harga` | yang dikorbankan tokoh lewat tindakan yang terlihat | cangkir terakhir, jatahnya sendiri |
| `balasan` | gambar akhir yang membalas gambar pertama | perahu yang tadinya kosong jadi paling penuh |
| `tokoh` | sebutan tokoh utama, persis seperti yang diucapkan | `'Beowulf'`. Terdengar sebelum 20% film |
| `tujuan` | id kalimat yang menyatakan apa yang dia kejar | `'n3'`: "One man sails toward the monster." Sebelum 25% film |
| `lawan` | `[siapa, [nomor shot]]` tempat dia atau kekuatannya terlihat | masih terasa menjelang puncak |
| `puncak` | `[detik, perubahan yang terlihat mata]` | di tengah satu take, bukan di sambungan |

## Sambungan: yang membuat cerita mengalir

Bagian ini lahir dari film Ratu Salju: gambarnya bagus, semua aturan lama terpenuhi, tapi terasa patah-patah. Dua sebabnya: shot-nya tidak saling **menyebabkan**, dan gambarnya dipotong keras tiap 4 detik.

**Dua kata yang dipakai di seluruh skill ini**

| Kata | Artinya | Ditulis di |
|---|---|---|
| shot | satu gambar: satu kejadian baru. Berganti cepat, tiap 3 sampai 6 detik | baris `ADEGAN` |
| take | beberapa shot berturut-turut di tempat yang sama, **tanpa sambungan**. Kamera dan tokoh yang bergerak | dihitung dari `ADEGAN` dan `PINDAH` |

Film 66 detik yang baik kira-kira punya 15 sampai 18 shot tetapi cuma 5 sampai 8 take.

**1. Tulis rantainya dulu, baru kalimatnya.** `export const ALUR = [[sambungan, dari shot berapa, sebabnya], ...]`, satu untuk tiap shot mulai dari shot 2.

| Sambungan | Artinya |
|---|---|
| `makanya` | shot ini akibat dari shot yang ditunjuk |
| `tapi` | shot ini menggagalkan shot yang ditunjuk |
| `sementara` | di tempat lain, dari shot yang ditunjuk. Penonton harus tahu kenapa kita ke sana |
| `lalu` | cuma urutan waktu. Paling banyak dua dalam satu film |

Shot yang tidak pernah ditunjuk shot lain **dibuang**, sebagus apa pun gambarnya. Tes yang sama dengan mulut: tutup satu shot, ceritakan filmnya. Kalau ceritanya tetap sama, shot itu hiasan. Isi `ALUR` dengan jujur; mengarang sebab hanya memindahkan patahannya ke penonton.

**2. Narator adalah benang, bukan label.** Dibaca sendirian, tanpa gambar dan tanpa dialog, narasi harus tetap jadi cerita. `tools/naskah.mjs` mencetaknya di BACA KERAS.

| Label (patah) | Benang (mengalir) |
|---|---|
| "The garden made her forget. A prince slept in the palace." | "But the road north belongs to robbers. So the robber girl gives her a reindeer." |
| menamai yang sedang terlihat | membawa akibat shot tadi masuk ke shot ini |

- Pakai kata sambung yang diucapkan: but, so, until, then, and still. Kalimat pertama di tempat baru menjawab "kenapa kita di sini", dan biasanya milik narator.
- "She" dan "he" hanya setelah orangnya disebut atau jelas terlihat. Minimal 60% kalimat milik narator, dan narator tidak diam lebih dari 10 detik.
- Dialog dipakai untuk keputusan dan pukulan, bukan untuk menerangkan. Dialog tidak boleh menggantikan kalimat narator yang membawa sebab.
- **Kalimat menyeberangi sambungan.** Kalimat narator yang mulai di tempat lama dan selesai di tempat baru adalah jahitan paling kuat. Mulai sekitar 0,3 detik sebelum pindah. Satu kalimat per shot, dimulai di titik yang sama tiap kali, terdengar seperti keterangan slide.
- Bunyi juga menyeberang. Musik atau bunyi tempat tidak boleh mati di sambungan, kecuali disengaja lewat `MUSIC.diam`. Periksa dengan `tools/lubang.py`.

**3. Perubahan terbesar terjadi di layar.** Hati yang mencair, kutukan yang patah, keputusan pergi: penonton melihat sebelum, saat, dan sesudahnya dalam **satu take**. Kalau tokohnya sudah berubah saat gambar baru dimulai, puncaknya hilang di sela gambar. Sebabnya juga terlihat lebih dulu dari akibatnya.

**4. Tempat boleh sedikit, asal nasibnya berubah.** Lebih baik tiga sampai enam tempat yang didatangi lagi dengan arti baru daripada sepuluh yang dilewati. Paling banyak dua tempat yang cuma disinggahi satu shot.

**5. Ganti tempat dileburkan, tempat yang sama tidak dipotong.** Tulis `export const PINDAH = [[detik, 'lebur', apa yang disamakan, lama?], ...]`, satu untuk tiap ganti tempat.

| Perubahan | Pakai |
|---|---|
| ganti tempat | `lebur` (dissolve) 0,5 detik. Boleh 0,3 sampai 0,8 |
| ukuran atau sudut berubah, tempat sama | long take: kamera maju, mundur, atau memutar |
| waktu berubah, tempat sama | long take, cahayanya yang berubah |
| kejutan: pintu didobrak, dia menoleh | `potong` keras, paling banyak dua per film |

- **Samakan bentuknya.** Benda, ukuran, letak, atau gerak di akhir gambar lama sama dengan awal gambar baru: api lilin jadi mata anjing, telunjuk jadi garis tangga. Kalau tokohnya sama, samakan posenya juga; dia akan terlihat diam sementara dunianya berganti.
- **Bunyi melewatinya.** Musik satu alas dari awal sampai akhir. Bunyi tempat baru masuk 0,3 sampai 0,7 detik sebelum gambarnya. Paling sedikit satu kalimat narator menyeberangi sambungan.
- **Kamera tidak berhenti** di sambungan. Gerak di gambar lama diteruskan gambar baru dengan arah yang sama.
- **Arah layar tetap.** Pergi selalu ke satu sisi, pulang ke sisi lain.
- Paling banyak delapan kali ganti tempat dalam 66 detik, dan tiap take minimal 2 detik. Dissolve menghaluskan sambungan gambar, bukan sambungan cerita: `ALUR` tetap wajib.

Contoh rencana sambungan yang lengkap: `contoh/orpheus.mjs` (17 shot, tujuh take, lima lebur, satu potong).

Contoh lengkap sebelum dan sesudah, dengan alasannya: `references/contoh-ratu-salju.md`.

### Legenda panjang dalam 66 detik

Jangan diringkas merata. Meringkas semua episode menghasilkan daftar isi.

1. Tulis satu kalimat: **[tokoh] mau [apa], tapi [siapa menghalangi], jadi dia harus [harga].**
2. Buang semua episode yang tidak mengubah kemampuan, pengetahuan, atau harga tokoh dalam kalimat itu. Satu penolong cukup, dan boleh memikul tugas dua penolong dari versi lama.
3. Paling banyak empat tokoh yang perlu dikenali. Orang yang baru muncul di adegan penutup dibuang, atau diperkenalkan di awal.
4. Beri tahu pengguna episode mana yang dibuang dan apa yang kamu gabungkan. Akhir aslinya tetap.

## Pembagian waktu

Durasi bawaan **60 sampai 70 detik**, dan **subtitle selalu dipasang**. Pakai durasi lain hanya kalau pengguna memintanya (tulis alasannya di `meta.durasiKhusus`).

| Bagian | 65 dtk | Isi |
|---|---|---|
| Masalah | 0 sampai 4 | satu tindakan yang menimbulkan tanya sudah terjadi di frame pertama. Bukan pemandangan, bukan perkenalan |
| What if | 4 sampai 9 | taruhannya jelas, lalu "what if" |
| Janji dan penantian | 9 sampai 25 | hubungan tokoh dan benda yang akan kembali di akhir. Satu harapan, satu gangguan kecil |
| Tapi, makanya | 25 sampai 40 | harapan datang, lalu retak. Balikan pertama |
| Pilihan mahal | 40 sampai 50 | tokoh memilih, dan harganya terlihat. Balikan kedua |
| Makanya | 50 sampai 58 | akibatnya lebih besar dari dugaan. Balikan ketiga. Boleh beberapa detik tanpa narasi |
| Balasan | 58 sampai 66 | satu gambar yang membalas gambar pertama, lalu selesai |

### Pembuka lipatan kertas

Ciri khas seri: tiap film dibuka dengan dunia yang membuka diri dari kertas. Selembar gambar garis membalik jadi berwarna, rumah dan pohon bangkit dari lipatannya, menyebar dari kaki tokoh. Contoh jalan: shot 1 `scenes/kerangka.js`, alatnya `bukaan()` di `engine/buka.js`.

| Detik | Yang terjadi |
|---|---|
| 0 | tokoh sudah ada, berwarna, di atas kertas gambar garis. Kamera dari atas |
| 0 sampai 0,3 | ubin kertas pertama membalik di kakinya. Narasi masalah mulai |
| 0,3 sampai 1,6 | warna menyebar, benda bangkit dari yang terdekat. Kamera turun |
| 1,6 sampai 2,4 | langit berubah ke suasana film, lampu menyala, dunia tegak |
| 2,4 sampai 4 | **ancaman bangkit paling akhir**, lebih besar dari semuanya |

- Lipatan bukan hiasan sebelum cerita. Masalah harus ikut bergerak: diucapkan sejak detik 0,3 dan terlihat sebelum detik 3.
- Tokoh tidak ikut dilipat. Dialah yang membuat dunia terbuka.
- Hanya di pembuka. Ganti tempat berikutnya memakai lebur pendek. Boleh muncul sekali lagi di gambar terakhir, terbalik: dunia melipat kembali dan yang tertinggal benda kecilnya.
- Tempat di dalam ruangan juga bisa: lantai kayu membalik, dinding bangkit sebagai `jenis: 'dinding'`, perabot menyusul.
- Tulis `PEMBUKA = { mulai: 0, tegak, masalah }`; `tools/naskah.mjs` memeriksanya. `meta.pembuka = 'langsung'` hanya kalau pengguna memintanya. Malin Kundang dan Beowulf dibuat sebelum aturan ini.

### Tempo dan tempat

Bawaannya **cepat**: rata-rata paling lama 5 detik per shot, tidak ada shot di atas 7 detik tanpa kejadian baru, minimal 3 tempat berbeda (biasanya 4 sampai 6), paling banyak 2 yang cuma disinggahi sekali, dan paling lama 20 detik berturut-turut di satu tempat. Ini batas **kejadian**, bukan ajakan memotong: take boleh 15 detik asal di dalamnya ada tiga atau empat shot. Tulis `export const ADEGAN = [[mulai, tempat, gambar], ...]`; `tools/naskah.mjs` memeriksanya.
Alasannya nyata: film Malin Kundang (66 detik, lima shot, satu pantai) dinilai bagus tapi terasa lama. Dunia yang hidup tidak menggantikan tempat yang berganti. Sebaliknya juga nyata: Ratu Salju (16 shot, sekitar sepuluh tempat, semua dipotong keras tepat tiap 4 detik) cepat tapi terasa patah. **Cepat berarti nasib yang cepat berubah, bukan tempat yang cepat berganti.**
Panjang shot harus berbeda-beda: yang terpanjang minimal 1,5 x yang terpendek, dan tidak lebih dari tiga shot berturut-turut sama panjang. Jangan membagi durasi rata lalu mengisinya; tulis isi shot dulu, baru panjangnya.
 Pakai `meta.tempo = 'pelan'` hanya kalau pengguna memintanya.
Ganti tempat berarti **lebur**, bukan potongan keras. Di satu tempat selalu long take.
Cerita pertarungan: bergantian antara tegang (gelap, diam, menunggu) dan pukulan (cepat, terang, benda beterbangan). Tidak ada darah: kain sobek, jahitan lepas, kapas berhamburan.

Tiap 8 sampai 10 detik nasib tokoh harus berubah: dia tahu, punya, atau kehilangan sesuatu. Ganti tempat atau cahaya saja tidak dihitung. Film sepanjang ini mudah kendur di detik 12 sampai 25.

## Aturan

1. **Masalah dulu, baru pertanyaan.** Kalimat pertama berupa pernyataan konkret. Pertanyaan yang berdiri sendiri di awal terasa kosong. Boleh "What if he gives it away?" sebagai kalimat kedua.
2. **Satu masalah, satu what if.** Kalau butuh dua kalimat untuk menjelaskan masalahnya, masalahnya belum cukup sederhana.
3. **Pembuka selesai sebelum detik 10**, jauh sebelum 20% durasi. Di titik itu penonton sudah tahu siapa, kurang apa, dan apa yang dipertaruhkan.
4. **Sambungan antarshot "tapi" atau "makanya"**, bukan "terus", ditulis di `ALUR` dan diperiksa alat. Kalau dua shot bisa ditukar tempatnya, salah satunya dibuang.
5. **Minimal tiga balikan nasib** untuk 60 sampai 70 detik (dua untuk film di bawah 40 detik), dan bedanya harus terasa: dari senang ke susah, lalu sebaliknya.
6. **Pengorbanan terlihat di tangan tokoh**, bukan diucapkan narator. Tanpa harga, kebaikan terasa gratis.
7. **Jaga harapan, jangan murung.** Narasi memakai kata sederhana, nada penuh harap dan belum pasti. Kesedihan cukup di wajah.
8. **Jangan bocorkan akhirnya** di narasi, judul, atau gambar pertama.
9. **Akhir tidak diterangkan.** Tidak ada kalimat pesan moral.
10. **Benda yang kembali.** Satu benda dari frame pertama muncul lagi di gambar penutup dengan arti baru.

## Legenda dari seluruh dunia

Pola ini cocok untuk legenda. Baca dua sumber dulu dan pakai versi lama, bukan versi film. Akhir aslinya tidak diubah, tapi gambar penutupnya boleh hangat. Tambahan karanganmu harus disebut ke pengguna. Desain tokoh selalu buatan sendiri. Hindari tokoh yang disucikan suatu agama.

Setelah lolos alat, baca lagi tanpa suara: kalau urutan gambarnya saja tidak bercerita, ulangi.

Pola kedua, untuk fabel, fakta dan daftar (dipelajari dari video 2): ulangi struktur dengan isi baru (lima orang, lima salah paham), lalu kumpulkan semuanya di satu gambar penutup yang menjelaskan.

Dasar aturan ini, kekuatan buktinya dan batasnya: `references/riset-cerita.md`. Jangan menjanjikan retensi tertentu ke pengguna.

## Naskah dan suara

Naskah: maksimal 2,5 kata per detik. Subtitle paling banyak dua baris, sekitar 50 huruf. Jangan memotong kata sambung demi pendek: "So the robber girl gives her a reindeer" lebih baik daripada "A reindeer". Jangan menerangkan yang sudah terlihat, tapi sebabnya hampir selalu tidak terlihat, jadi sebutkan.

Suara: isi `NASKAH` dengan `[id, siapa, mulai, teks]`. Taruh rekaman per baris di satu folder (`n1.mp3`, `d1.wav`), atau satu berkas dialog dengan `--giliran`. `tools/suara.py` memotong hening, menyamakan keras suara, mengukur durasi asli, dan menulis `scenes/X.suara.json`. Bentuk mulut berasal dari ejaan yang disebar di bagian bersuara; mulut mengecil saat pelan dan menutup saat jeda. Tanpa berkas itu film tetap jalan dengan perkiraan ejaan.

### Mesin suara: Phonon

Untuk naskah **bahasa Inggris** (juga saat kamu yang menulis dan menyutradarai suaranya), Phonon adalah pilihan pertama. Mesinnya kecil, jalan di CPU, gratis, tanpa akun. Model `gradium/phonon-31m-en` berlisensi Apache 2.0, jadi boleh untuk video yang dimonetisasi.

1. Bahasa bawaan film adalah **Inggris**: narasi, dialog dan subtitle, dengan `bahasa: 'en'` di `meta` supaya bentuk mulut mengikuti ejaan Inggris. Pakai bahasa lain hanya kalau pengguna memintanya. **Bahasa Indonesia tidak didukung**: jangan dipaksakan dengan `--lang en`, karena lafalnya salah. `tools/phonon.py` menolaknya. Untuk film berbahasa Indonesia pakai rekaman atau TTS lain di bawah.
2. `pip install ptts`. Pertama kali jalan, model sekitar 65 MB diunduh. Yang harus terbuka bukan cuma `huggingface.co`, tetapi juga tempat berkasnya: `cas-server.xethub.hf.co`, `transfer.xethub.hf.co`, `us.aws.cdn.hf.co`, `us.gcp.cdn.hf.co`. Kalau ditolak, alatnya langsung menyebut situsnya. Minta pengguna mengizinkan dengan **nama lengkap** (di satu tempat yang sudah diuji, `*.hf.co` tidak cukup); jangan cari jalan memutar. Folder model yang diunduh pengguna sendiri bisa dipakai lewat `--model FOLDER --katalog FOLDER`.
3. Pilih suara. Contoh tiap suara bisa diputar pengguna di halaman `huggingface.co/gradium/phonon-voices`. Daftarnya: `python3 tools/phonon.py --daftar --lang en`. Daftar itu menampilkan gambaran tiap suara. Beri tiap tokoh suara berbeda. Titik awal: pendongeng Master Aldric, Hugh, Spencer, Bryony; anak Lottie; nenek Fairy Godmother. Jangan percaya gambaran saja: alat mencetak tinggi nada (Hz), dan Fennick yang disebut anak 10 tahun terukur 125 Hz, serendah laki-laki dewasa. Lottie terukur sekitar 275 Hz. Kalau pengguna menyerahkan pilihannya, buat naskah yang sama dengan beberapa suara, lalu bandingkan rentang nada dan beda antar baris (lebih lebar berarti lebih hidup), dan bilang terus terang bahwa kamu tidak mendengarnya. Di Seceret Teh naratornya Hugh dengan alasan itu. Kamu tidak bisa mendengar, jadi buat contoh dan **biarkan pengguna yang memilih**: `python3 tools/phonon.py --contoh "One full kettle, and nowhere to go." --suara Easton --lang en --out contoh.wav`.
4. Tulis dialog untuk telinga: kalimat pendek, satu gagasan per baris. Koma dan titik mengatur jeda. Nama yang salah baca diganti ejaannya hanya untuk mesin suara: `export const LAFAL = { Damar: 'Dahmar' }` di adegan, atau `--lafal Damar=Dahmar`. Subtitle tetap memakai naskah asli. Nama non-Inggris hampir selalu perlu dicek pengguna. `LAFAL` juga menerima frasa: `'is stone': 'is... stone'` memberi jeda, karena tanpa jeda akhir kalimat terbaca "stoned". Dengarkan ulang lewat pengenal suara, coba 3 sampai 5 seed per baris (`n9=Hugh@9`), lalu pilih yang terbaca benar. Periksa sekali lagi di campuran penuh: kalimat yang jelas sendirian bisa kabur di atas ombak atau hujan.
5. `python3 tools/phonon.py --scene X --lang en --suara "narator=Hugh,damar=Lottie@9,nenek=Fairy Godmother@5" --folder vo/`. Angka setelah `@` adalah seed tokoh itu, jadi satu suara bisa diulang tanpa mengubah yang lain. Satu baris saja diganti lewat idnya: `n3=Hugh@5`. Kalau keluar "TERLALU PANJANG", pendekkan kalimat atau geser waktu di `NASKAH`; jangan percepat suaranya. Kalau pengucapannya aneh, ganti seed. Panjang yang dicetak sudah tanpa hening di ujung.
   Suara film contoh Seceret Teh yang sudah jadi: `--suara "n1=Hugh@4,n2=Hugh@3,n3=Hugh@5,n4=Hugh@3,n5=Hugh@4,damar=Lottie@9,nenek=Fairy Godmother@5"`.
6. `python3 tools/suara.py --scene X --folder vo/`, lalu lanjut seperti biasa. Jadwalkan ulang shot kalau panjang suara berbeda dari rencana, dan lihat still di awal tiap dialog: **tokoh yang bicara harus terlihat wajahnya**.

Model Phonon bahasa lain (Prancis, Jerman, Spanyol, Portugis dan seterusnya) berlisensi CC BY-NC 4.0: bukan untuk kanal yang dimonetisasi. Jangan meniru suara orang nyata, dan sebutkan di deskripsi video bahwa suaranya sintetis kalau platform memintanya.

### Sumber suara lain

Sumber suara bebas: rekaman sendiri, aktor, atau TTS. Periksa lisensinya untuk pemakaian komersial. Contoh: suara Indonesia bawaan Piper (`id_ID-news_tts`) memakai data CC BY-NC-SA, jadi tidak aman untuk YouTube yang dimonetisasi. Layanan berbayar selalu perlu izin pengguna dulu, dengan harganya.

Jadwal: kunci berkas VO dulu, ukur panjang dan jeda, baru jadwalkan shot. `visemes()` hanya membagi waktu dari ejaan. Kalau ada alignment kata, panggil per kata dengan waktu aslinya.

Format: satu, sesuai jawaban pengguna di awal (`--format landscape` atau `--format portrait`). Untuk portrait, lihat bagiannya di `gerak.md`. Di 9:16, jaga wajah di antara 15% dan 65% tinggi layar; bawah dan kanan dipakai tombol aplikasi. Cek ulang
tampilan aplikasi saat rilis karena bisa berubah.

## Suara untuk film pertarungan

- `MUSIC.gaya = 'perang'` punya bagian `tegang`, `hentak`, `hangat`, dan `diam`, masing-masing daftar `[dari, sampai]`. Hentikan `hentak` tepat sebelum nama tokoh atau kalimat penting diucapkan.
- Bunyi baru: `geram`, `raung`, `hantam`, `pecah`, `pedang`, `tebas`, `regang`, `detak`, `langkahB`, `cebur`, `gelembung`, `api`, `sorak`, `kain`.
- Pukulan yang jatuh di tengah kalimat dikecilkan ke sekitar 0,5. Ukur suara di campuran penuh: di bawah 4 dB di atas bunyi lain, kalimatnya mulai salah terdengar.
- Nama asing: coba beberapa seed dulu, karena ejaan akal-akalan sering lebih buruk. "Beowulf" terbaca benar dari ejaan aslinya di sebagian seed.
