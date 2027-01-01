# Dari naskah ke gambar

Baca ini sebelum menulis apa pun. Skill ini **tidak berisi film contoh**, dan itu disengaja: film contoh yang dulu ada malah disalin, monsternya dicat ulang, pedang dan pukulannya sama, padahal ceritanya lain. Yang ada di sini alat dan cara berpikir. Filmnya lahir dari naskah pengguna.

Tulisan BESAR di semua potongan kode panduan ini adalah lubang yang harus kamu isi sendiri. Tidak ada potongan yang boleh ditempel apa adanya.

## Langkah 1. Simpan naskahnya utuh

`scenes/X.naskah.md` berisi kata-kata pengguna, tanpa diringkas, tanpa diterjemahkan. Baris yang diawali `#` atau `>` dianggap catatan. Kalau pengguna cuma memberi judul, tulis ceritanya dulu sebagai prosa 8 sampai 16 kalimat, tunjukkan, tunggu setuju, baru simpan.

## Langkah 2. Bedah kalimat demi kalimat

Buat tabel ini dan **tunjukkan ke pengguna**. Satu baris per kalimat naskah.

| Kalimat | Siapa | Kata kerja | Benda | Di mana | Yang berubah sesudahnya |
|---|---|---|---|---|---|

- **Kata kerja** jadi `aksi`. Dia "menyelinap" bukan "berlari"; "memohon" bukan "menantang". Kalau kata kerjanya batin (rindu, curiga, memutuskan), tanya: tangan, kaki, dan matanya melakukan apa saat itu?
- **Kata benda** jadi bagian set atau benda di tangan. Yang tidak disebut naskah tidak ikut. Tidak ada pedang kalau naskahnya tidak menyebut pedang.
- **Yang berubah** jadi `dunia`.
- Kalimat tanpa kata kerja yang bisa digambar: gabungkan dengan tetangganya, jangan diganti kejadian karangan.

## Langkah 3. Rancang, satu lembar per hal

Jawab tertulis sebelum menulis bentuk. Jawaban yang cocok juga untuk cerita lain berarti belum selesai; ulangi.

**Tiap tokoh**
1. Kerjanya apa, dan apa yang selalu menempel di badannya karena itu?
2. Apa yang dia sembunyikan atau takuti? Di mana itu terlihat (pundak, tangan, pakaian yang kebesaran, tambalan)?
3. Kalau cuma bayangan hitam, apa yang membedakannya dari orang di sebelahnya?

**Lawan**
1. Apa dia di naskah: makhluk, orang, cuaca, utang, air, rasa bersalah? Kalau bukan makhluk, dia tidak dibuat jadi monster; dia jadi `dunia` yang mendekat.
2. Kalau makhluk: dia hidup di mana, makan apa, bergerak dengan apa? Dari situ pilih `bentuk`, `tepi`, `mataJenis`.
3. Dua sampai empat **ciri** yang cuma masuk akal di cerita ini, masing-masing dengan `karena`. Ciri yang bisa dipindah ke film lain bukan ciri.
4. Dia menyerang dengan cara apa menurut naskah? Yang melilit tidak memukul, yang membujuk tidak mencakar.

**Tiap tempat**
1. Siapa pemiliknya, dan tiga benda apa yang membuktikannya?
2. Bentuk besarnya apa: lorong sempit, dataran kosong, lingkaran, tangga, lubang? Harus beda dari tempat sebelum dan sesudahnya.
3. Apa yang berubah di sini karena kejadiannya?

**Tiap benda di tangan**
1. Dibuat oleh siapa, dari apa, sudah berapa lama dipakai?
2. Gambar sendiri dengan `genggam()`. Tidak ada daftar benda jadi.

## Langkah 4. Kamera dari perasaan, bukan dari kebiasaan

Untuk tiap shot tulis satu kalimat: **penonton harus merasa apa, dan siapa saksinya**. Baru pilih ukuran, sudut, dan geraknya. Urutan "lebar, sedang, dekat" yang berulang di tiap tempat adalah tanda tidak berpikir.

## Langkah 5. Tunjuk buktinya di kode

| Di `SHOT` dan `ASAL` | Isi | Yang diperiksa `cek.mjs` |
|---|---|---|
| `kutip: 'KATA NASKAH'` atau daftar | kata-kata naskah yang digambar shot itu, disalin persis, minimal tiga kata | ada di naskah; urutannya ikut naskah (mundur paling banyak dua kali); minimal 85% kalimat naskah tergambar |
| `kata: 'KATA KERJA'` di tiap aksi | kata di `kutip` yang menyuruh gerak itu | ada di `kutip` shot itu. `'tambahan: ALASAN'` boleh untuk paling banyak 30% aksi |
| `ASAL = { NAMA: 'SEBUTANNYA' }` | sebutan tiap tokoh, tempat, dan benda di tangan | ada di naskah. `'tambahan: ALASAN'` paling banyak dua |

Alat cuma tahu kutipannya ada. **Apakah gambarnya benar, kamu yang menilai**: baca tabel KESESUAIAN yang dicetak `cek.mjs` baris demi baris dan tanya, kalau orang cuma melihat gambarnya, apakah dia akan menebak kalimat itu? Yang tidak, perbaiki, lalu tunjukkan tabelnya ke pengguna.

## Yang ditolak

`node tools/asli.mjs --scene X` membandingkan bentuk dan susunan filmmu dengan film lain di `scenes/` dan dengan sidik film contoh lama. Warna tidak dihitung, jadi mengecat ulang tidak menolong. Ditolak kalau:

- lawannya satu kerangka dengan lawan film lain dan nyaris cuma beda warna, atau cirinya disalin
- dua lawan di film yang sama satu badan beda cat
- ada benda, kostum, atau lebih dari seperlima bagian set yang bentuknya sama
- urutan aksinya atau susunan shotnya mirip film lain
- dua kalimat narasinya sama persis

Sambungan cerita yang memang diminta pengguna: `meta.lanjutan: 'NAMA-FILM-LAMA'`. Tokoh dan tempatnya boleh sama, kejadiannya tidak.
