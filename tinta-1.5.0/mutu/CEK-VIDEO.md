# Cek gambar, cek suara, dan ubah satu angka

Tiga alat kecil yang memakai ffmpeg saja. Ketiganya sama di kelima gaya.

## Gambar

```
node mutu/video.mjs pratinjau.mp4 --gambar loncat.jpg
```

Dijalankan di video pratinjau, jadi cacatnya ketahuan sebelum master. Resolusinya boleh kecil, kecepatan framenya harus sama dengan film. `kirim` menjalankannya sekali lagi di master.

| Keluaran | Artinya | Yang dilakukan |
|---|---|---|
| `KILAT` | lebih dari tiga kedipan per detik di seperempat layar atau lebih. Bisa membahayakan penonton yang peka cahaya | perlambat, lembutkan, atau perkecil. `kirim` menolak sampai hilang |
| `LONCAT ... meloncat` | sebagian gambar berubah mendadak dalam satu frame, padahal sekitarnya tenang: pose tersentak, benda muncul, rambut berganti warna | buka gambarnya: kiri sebelum, tengah saat kejadian, kanan sesudah |
| `LONCAT ... berkedip satu frame` | benda muncul atau hilang cuma satu frame | hampir selalu rusak |
| `CEPAT` | seluruh gambar bergeser lebih dari sepersepuluh lebar layar tiap frame, seperempat detik atau lebih | perpanjang gerak kameranya atau ganti jadi potongan |
| `GETAR` | bagian gambar terang gelap bergantian tiap frame | dua permukaan berebut tempat, tekstur terlalu rapat, atau kamera gemetar |

Loncatan, kamera kencang, dan getaran yang memang dimaksud cerita, misalnya tokoh menghilang dalam sekejap atau gempa, diberi alasan di `seri-mutu/S/loncat.json`, minimal empat kata. Pergantian shot dan subtitle tidak dihitung. Yang lebih kecil dari 2% layar tidak dicatat, jadi benda kecil tetap dilihat dengan mata.

## Suara

```
node mutu/dengar.mjs FOLDER/audio/stem-vo.wav FOLDER/audio/mix.wav --seri S
```

`FOLDER` adalah folder animatic yang dicetak `produksi.py S animatic`. Angkanya adalah berapa dB ucapan di atas semua bunyi lain, di pita suara tempat kata dikenali. `--seri S` menyimpan jalur ucapannya, lalu `kirim` mengukurnya sekali lagi di master. Kalau rekaman atau waktunya berubah, jalankan lagi.

| Keluaran | Artinya | Yang dilakukan |
|---|---|---|
| `TERTUTUP` | ucapan kurang dari 4 dB di atas musik dan efek | kecilkan musik atau efek di detik itu. `kirim` menolak, kecuali diberi alasan di `seri-mutu/S/dengar.json` |
| `TIPIS` | 4 sampai 8 dB | dengarkan di speaker ponsel |
| `BUNYI` | bunyi meleset lebih dari 0,08 detik dari kejadiannya | geser bunyinya |

`--detik 3.2,7.5` memeriksa kejadian lain yang harus berbunyi tepat waktu, misalnya pintu terbanting. Lafal dan perasaan tetap dinilai dengan telinga.

## Ubah satu angka

`lihat` menampilkan alamat tiap angka. `coba` menggambar versi sekarang dan tiap nilai baru berdampingan, lalu mengembalikan berkasnya. `simpan` menulis pilihannya.

```
node mutu/ubah.mjs lihat scenes/TEMPAT/adegan.js fov
node mutu/ubah.mjs coba scenes/TEMPAT/adegan.js 90:fov=20,28 --hasil cache/coba/LAKON-KAMERA-f40.png -- node tools/draft.mjs --adegan scenes/TEMPAT/stage.js --varian scenes/TEMPAT/varian.js --v LAKON-KAMERA --f 40 --s 4 --k 0.3 --out cache/coba
node mutu/ubah.mjs simpan scenes/TEMPAT/adegan.js 90:fov=20
```

- Beberapa nilai sekaligus dipisah koma, cuma untuk satu alamat. Versi sekarang tidak digambar ulang kalau berkasnya sama.
- `GAMBAR` di perintah diganti otomatis. Perintah yang menulis ke tempatnya sendiri memakai `--hasil JALUR`.
- `--potong 0.3,0.2,0.4,0.3` memperbesar satu bagian: kiri, atas, lebar, tinggi, dalam pecahan layar.
- `TIDAK ADA YANG BERUBAH` berarti alamatnya bukan yang mengatur gambar itu.
- Sesudah `simpan`, filmnya dicek dan dinilai lagi seperti perubahan lain.
- Ini untuk menyetel yang sudah dirancang. Tempat, tokoh, atau aksi yang salah rancangannya dirancang ulang.

`LAKON-KAMERA` adalah nama varian, `40` nomor frame adegannya.
