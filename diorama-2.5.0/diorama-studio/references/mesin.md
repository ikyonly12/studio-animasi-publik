# Mesin

Satuan: tokoh sekitar 3 satuan. x ke kanan, y ke atas, z ke kamera. Warna selalu `#rrggbb`.

## Kepingan

```js
kit.piece('nama-unik', (st) => [            // st = gaya aktif; st.pal = palet; st.orn = 0, 1, 2 kepadatan ornamen
  { p: rrect(-1, 0, 2, 1, .1), c: st.pal.wall, c2: '#c99', h: .6, r: .1, seam: .06 },
  { stroke: { p: [[-.8, .3], [.8, .3]], w: .03, c: '#f3dfb4', dash: [.05, .05] } },
], { at: [0, 0, 0] })
```

| Kunci | Arti | Nilai yang enak |
|---|---|---|
| `p` | titik bentuk, atau `[luar, lubang]` | dari `engine/shapes.js` |
| `c`, `c2` | warna atas dan bawah | beda gelap 10 sampai 20% |
| `h`, `r` | tinggi dan lebar lereng relief | badan 0,9 dan 0,3; detail 0,4 dan 0,05 |
| `seam` | jahitan sejauh ini dari tepi | 0,05 |
| `line`, `lip` | pengali garis tepi dan bibir; `false` mematikan | detail kecil 0,5 |
| `glow` | bagian yang menyala; dikalikan `uGlow` bahan | jendela 1 |
| `drop` | bayangan ke lapis bawah | 0,5; 0 untuk noda warna |
| `stroke` | garis cekung (`dent` positif) atau timbul (negatif) | jahitan, urat, serat kayu |
| `ink: true` | goresan boleh berdiri sendiri tanpa alas | mulut, ekspresi |

Bentuk: `ellipse rrect curve blob scallop capsule star leaf strip`, plus `move` dan `flipX`. `curve` melewati semua titik, jadi 6 sampai
10 titik cukup. Kunci yang sama memakai ulang tekstur. Cetakan disimpan di `cache/` dan dicetak ulang otomatis saat isinya berubah.

## Modul mana untuk apa

| Mau | Modul | Panduan |
|---|---|---|
| film dari satu tabel `SHOT`, kamera dari kartu, tempat cepat (`panggung`) | `engine/film.js` | `cepat.md` |
| gerakan siap pakai (kejar, tarung, seret, ...) | `engine/aksi.js` | `aksi.md` |
| set rancangan sendiri dan keadaannya, bahan, siluet | `engine/rancang.js`, `engine/bahan.js` | `set.md` |
| monster, senjata, butiran | `engine/monster.js`, `engine/benda.js`, `engine/butir.js` | `aksi.md` |
| tempat jadi yang sudah penuh, benda hias | `engine/latar.js` | `cepat.md`, "Tempat" |
| wajah tertutup: pencegahan dan pemeriksaan | `engine/halang.js` | `cepat.md`, "Gerbang" |
| alasan shot, riwayat benda | `engine/sutradara.js` | `sutradara.md`, `mise-en-scene.md` |
| kamera dari ukuran, serong, lensa | `engine/kamera.js` | `kamera.md` |
| suasana, naskah warna, lampu, gobo, berkas cahaya | `engine/cahaya.js` | `cahaya.md` |
| angin, salju, benda depan, warga latar | `engine/dunia.js` | `cahaya.md`, `mise-en-scene.md` |
| badan lentur, umur, bentuk tangan | `engine/tokoh.js`, `tangan.js`, `anatomi.js` | `anatomi.md` |
| emosi, tatapan, gerak menyusul, tempo | `engine/akting.js`, `pegas.js` | `gerak.md` |
| musik dan bunyi | `tools/skor.mjs`, `tools/audio.mjs` | `audio.md` |

Semuanya pilihan: film lama yang tidak memakainya tetap menghasilkan gambar yang sama.

## Panggung

- `standee(kit, kunci, lapis, {at, yaw, scale, cross})`: kartu berengsel. `userData.set(s)`, 0 rebah sampai 1 tegak, boleh lewat dari 1. `cross: true` untuk pohon.
- `foldBox(kit, sisi, {at, yaw, scale})`: rumah lipat paralel. Satu matriks melipat dinding dan atap sekaligus, tanpa celah.
- `tileGround(kit, {rect, color, line, delay})`: lantai gambar garis yang ubinnya membalik jadi berwarna. `delay(x, z)` menentukan urutannya.
- `bukaan(kit, scene, { rect, warna, pusat, laju, sketsa, dasar })` di `engine/buka.js`: dunia yang terbuka dari kertas. `warna` adalah lapisan lantai jadi, gambar garisnya diturunkan sendiri. `tambah(benda, x, z, { jenis: kartu|rumah|dinding|kecil, jeda })` mendaftarkan apa pun dari `standee` atau `foldBox`; `set(u)` dengan u detik sejak pemicu. `laju` 5 sampai 6 selesai sekitar 2 detik.
- `S.bulu(titik, tinggi, jarak, seed)`: tepi berbulu untuk hewan, monster, pinus, salju di atap.
- `Puppet`: `part(nama, induk, [x,y,z], lapis)` berporos di titik asal; `swap(set, induk, at, {bentuk})` untuk mulut dan mata.
- Pose Sari (`b.pose` di `cast.js`): `putar` dan `toleh` derajat, `dongak` -1..1, `mata2` [x, y], `telapakA/B` [geser, angkat, miring], `bob`, `lean`, `lenA/lenB` radian dari `lengan()`. Lutut dan kontak tangan dihitung IK.
- `aim(cam, {pos, at, fov}, aspect)`. Tulis lintasan untuk format yang dipilih dengan `track()`. `studio.W < studio.H` berarti portrait.
- `mixPose(a, b, k)` di `engine/util.js`; lengan memakai sudut dari `lengan()` di `cast.js`.
- `irisOpen(u, {at, full})`: buka adegan dari lubang kertas. `visemes(teks, t0, t1)`: bentuk mulut dari ejaan.

## Tokoh dan warga

`tokoh(kit, id, spek)` di `engine/tokoh.js` membuat siapa pun; beda orang cukup beda spek. Warga memakai badan yang sama dengan pemeran utama, jadi semuanya bisa menoleh, bicara, dan memegang benda.

- `rambut`: cepak, bob, sanggul, kerudung, botak. `topi`: tanggui, caping, peci, ikat. `motif`: polos, garis, kotak, zig, bunga. Lalu `kumis`, `keriput`, `lebar`, `tinggi`, `kaki`, dan warna. Nilai yang tidak dikenal langsung ditolak.
- `sarung: warna` membuat tokoh berdiri dan berjalan dengan kain panjang; `aksenSarung` untuk hiasannya. `topiLapis` menerima lapisan gambar sendiri untuk mahkota atau penutup kepala khas daerah, `topiY` tingginya. `hidung` untuk warna hidung, misalnya tokoh batu.
- Benda yang dipakai tokoh (selendang, sabuk) ditambah dengan `b.part(nama, 'badan', ...)`, contohnya `pakaikan` di `scenes/malin-isi.js`. **Nama ruas harus unik per boneka**: nama yang sama memakai ulang tekstur lama, jadi benda kedua tidak pernah muncul.
- Bedakan siluet dulu (rambut, topi, lebar, tinggi), baru warna. Lima orang harus bisa dibedakan dari bayangan hitamnya.
- Tangan ditulis sebagai sasaran `{to: [x, y], bend, wrist}`. `b.ke(x, y)` mengubah titik di perahu atau panggung menjadi titik di ruang badan.
- Campur tugas tangan dengan `campurTangan` dan pose dengan `campurPose`. Yang dicampur letak tangannya, bukan sudut sendi.
- `peredam([boneka], atur, N)` di `engine/redam.js` menghitung seluruh film sekali tanpa menggambar, lalu mengayun ulang perpindahan lengan yang melompat: dari pose tenang ke pose tenang lewat sudut sendi, siku berganti arah lewat lengan lurus. Selama ayunan itu tangan tidak mengikuti garis lurus di pose, jadi jangan menaruh kontak benda di tengah perpindahan. Pisahkan `atur(n)` dari render supaya ini bisa jalan.
- Film yang punya cut: isi `opt.potong` dengan nomor frame cut (dan saat boneka ditukar), supaya peredaman tidak menyeret tangan melewati cut.
- Tiap warga punya lintasan pandang sendiri dan selisih waktu. Tidak ada yang boleh diam lebih dari 6 frame.

## Dunia yang kaya

Contoh di `scenes/pasar.js`. Tiga lapis: jauh (gunung, pohon, langit), tengah (rumah, titian, jembatan), dekat (tokoh, benda depan yang kabur). Di tiap lapis ada satu hal yang bergerak.

- Air: baris kain ombak yang bergeser berlawanan arah. `ombak(x, z, t)` dipakai bersama oleh ombak, perahu, bebek dan enceng, jadi semuanya naik turun serempak.
- Hujan: kartu guratan, riak di air, awan turun, warna `HUJAN`, jendela menyala. Guratan tipis wajib `sil: 0`, kalau tidak garis tepinya membuat hujan jadi hitam.
- Papan nama: `tulis('KOPI', ...)` menjahit huruf. Huruf yang belum ada akan ditolak.
- Rem: shot lebar pakai `aperture` 9 sampai 13 supaya detail latar terbaca, close-up 28 sampai 30.
- Benda yang dipegang harus di antara badan dan tangan (z sekitar 0,1), kalau tidak tangannya tertutup.

## Menulis film

Berkas adegan mengekspor `meta`, `SHOTS`, `BEATS`, `CERITA`, `ADEGAN`, `ALUR`, `KARTU`, `RIWAYAT`, `PINDAH`, `TAKE`, `NASKAH`, `SUBS`, `CUE` (atau `EVENTS` di film lama), `MUSIC`, dan `create(studio, {style}) => { frame(n) }`. Di `frame(n)`: hitung `t`, pilih shot,
tentukan pose, kamera, lampu dan suasana, lalu panggil `studio.render({ scene, camera, focus, aperture, sun, lamps, look, iris, overlay, fade, frame })`.

- `EVENTS`: `[detik, bunyi, keras, panjang?]`. Bunyi yang ada antara lain `ombak`, `camar`, `sobek`, `hujan`, `guntur`, `angin`, `langkah`, `kartu`, `kayuh`; nama yang salah ditolak dan daftarnya dicetak. `MUSIC`: `from`, `to`, `dip` (tipis), `diam` (berhenti total, untuk kalimat paling berat), `minor` (nada sedih).
- `engine/pindah.js`: `susunTake` (take dari `ADEGAN` dan `PINDAH`), `perekat` (menggambar take dan melebur antartempat). `studio.lebur(a, b, k)` mencampur dua gambar jadi satu frame.
- `focus` adalah jarak ke bidang tajam. `aperture` 24 untuk dunia, 30 untuk close-up. `sun.size` setengah lebar peta bayangan: sekecil mungkin tapi menutup layar.
- Maksimal 8 `lamps`: `{p, c, i, r}`. `lampu(...)` di `engine/cahaya.js` menggabungkan dan memilih yang penting.
- Kembalikan juga `orang`, `monster`, dan `benda` dari `create()`: itu yang dibaca `bingkai`, `sambungan`, dan `terang`.
- `mixLook(a, b, k)` memudar antara `sty.looks.siang`, `senja`, `malam`.

## Alat periksa

| Perintah | Menjawab |
|---|---|
| `node tools/naskah.mjs --scene X` (atau `--berkas contoh/Y.mjs`) | rantai sebab-akibat, sambungan antartempat, tokoh dan tujuan, narator, puncak, pembuka, tempo, tempat; lalu mencetak BACA KERAS |
| `node tools/lembar.mjs --scene X --sambungan` | tokoh dobel, wajah menumpuk, dan kedipan saat melebur |
| `python3 tools/lubang.py --scene X --file FILM.mp4` | bunyi yang mati di sekitar cut |
| `node tools/lembar.mjs --scene X --per-shot 3` | satu lembar still seluruh film |
| `node tools/bingkai.mjs --scene X` | wajah terpotong tepi atau tertutup subtitle. Film harus mengembalikan `{ atur, cam, orang, monster }` |
| `node tools/papan.mjs --scene X` | papan gerak: awal, tengah, akhir tiap shot dengan isi kartunya |
| `node tools/baru.mjs --scene X --format portrait --tokoh a,b --tempat p,q,p` | berkas film kosong yang tinggal diisi |
| `node tools/cek.mjs --scene X [--tahap gambar]` | semua pemeriksaan sebelum render dalam satu daftar pendek, lalu bilang kapan berhenti |
| `node tools/sambungan.mjs --scene X` | tokoh atau benda yang meloncat, dobel, atau berpindah tangan di sambungan; kartu yang tidak cocok dengan gambar |
| `node tools/gerbang.mjs` | dipakai `cicil` dan `render` sendiri: menolak render penuh film yang belum lolos |
| `node tools/ragam.mjs --scene X` | kamera yang itu-itu saja (tanpa render) |
| `node tools/terang.mjs --scene X` | wajah gelap, terbakar, atau menyatu dengan latar |
| `node tools/bunyi.mjs --scene X` | lembar bunyi per shot, shot yang bisu (tanpa membuat audio) |
| `python3 tools/lonjak.py FILM.mp4 --scene X` | pose tersentak di dalam shot |
| `python3 tools/dengar.py --scene X --wav out/X-mix.wav --vo out/X-vo.wav` | kalimat yang tertutup musik atau bunyi |
| `python3 tools/media.py qc FILM.mp4 --out qc` | frame rusak, kedip, durasi |
| `node tools/cicil.mjs --scene X --format portrait --wav ...` | render penuh yang boleh diputus dan dilanjutkan. Hanya potongan yang isinya berubah dibuat ulang; `--rencana` menyebut yang mana dan kenapa. Kode keluar: `references/lanjut.md` |
| `node tools/status.mjs --scene X` | sampai mana filmnya, apa yang masih sah, satu langkah berikutnya |

## Gaya baru

Tambah satu entri `mk(id, nama, bahan, palet, tampilan)` di `engine/styles.js`. `puff` mengatur empuk atau datar, `fibN` serat, `orn` ornamen. Jangan timpa gaya yang
sudah disetujui; buat id baru.

## Biaya nyata

Diukur di 4 inti CPU tanpa GPU, 1280x720, sekitar 250 kepingan: 0,4 sampai 0,6 dtk per frame lewat `xvfb-run` (Mesa llvmpipe), 1,5 sampai 2 dtk dengan
SwiftShader bawaan. Film contoh 18 dtk dalam 1080p butuh sekitar 8 menit per format dengan 4 pekerja. Paket `gl` 10 masih rilis kandidat, versinya sengaja dikunci. GPU dan macOS belum diuji. Windows 11 (4 inti, RAM 4 GB, tanpa GPU): jalan, jauh lebih lambat, dan pekerja render dibatasi otomatis menurut sisa RAM.

Preview di browser dan Remotion tidak disertakan karena belum bisa diuji. `Studio` hanya butuh kanvas WebGL2 dan `setCanvasFactory`, jadi keduanya bisa dibuat
sebagai tuan rumah lain seperti `engine/node-host.js`, dengan `frame(n)` yang sama.
