# Dari 2.2.0 ke 2.3.0: subtitle dan bahasa Inggris

Data 2.2 dengan `locale: "id"` tetap jalan. Tanpa `locale`, bawaannya sekarang `en` dan kata Indonesia ditolak.

| Dulu | Sekarang |
|---|---|
| Satu kalimat penuh, fon komputer | paling banyak 3 kata, dipotong mengikuti napas kalimat, huruf buatan sendiri |
| Satu rupa | 6 rupa: `lantern`, `paper`, `signboard`, `brush`, `quiet`, `bunting` |
| Letak tetap | letak dipilih per ucapan supaya tidak menutup wajah |
| Tampil hanya dengan `--teks` | tampil sendiri; `--teks mati` untuk mematikan |
| Papan dan poster uji berbahasa Indonesia | Inggris, dan `cek` menjaganya |

# Dari 2.1.0 ke 2.2.0: latar yang bercerita

Data 2.1 tetap bisa dibaca, tetapi `cek` akan menegur tempat yang sepi.

| Dulu | Sekarang |
|---|---|
| Rumah dan rumput umum, cocok untuk cerita apa pun | `theme`: lambang, kata, dan warna seri diulang di papan, poster, kain, lantai, dan dagangan |
| Sedikit perabot | 14 perabot pengisi dan 17 jenis barang, digambar dari kode |
| Papan bangunan kosong | `sign` pada bangunan |
| Warga berupa bentuk polos yang mondar-mandir | warga bermuka, bertopi, berdagang atau mengantre, dan bereaksi lewat `crowd` |
| Tempat sepi lolos | `cek` memberi saran apa yang kurang |

# Dari 2.0.0 ke 2.1.0: perbaikan gambar

Data episode 2.0 tetap bisa dibaca. Semua frame lama harus digambar ulang.

| Yang rusak | Sebab | Perbaikan |
|---|---|---|
| Blur tampak sebagai bayangan ganda | bokeh hanya menumpuk beberapa foto dari titik lensa berbeda | tiap foto dilembutkan menurut jarak piksel ke bidang fokus, jadi celahnya tertutup |
| Kamar bocor biru | kamera mundur menembus dinding, lalu dinding dan plafonnya disembunyikan; ada celah di atas dinding | kamera dikurung di ruang dan lensanya melebar; plafon menutup rapat; bayangan mencakup seluruh ruang |
| Dunia kosong | tanah dan bukit polos, tidak ada isi di luar jalan | bukit berlekuk dan berpohon, kerikil, semak, rumah di belakang kamera, halaman di luar kamar |
| Dinding polos | satu warna | papan setengah dinding, gambar tempel, tirai, daun pintu |
| Cahaya rata | isi terlalu kuat dibanding kunci, kabut mulai dari lensa | rasio kunci dan isi dinaikkan, kabut mulai 5 m, kunci lebih putih, lampu utama tempat kini membayangi, bulan |
| Tokoh kusam | rambut tanpa kilap, mata hitam penuh, baju polos | rambut berhelai, bagian putih mata dan warna iris, kerah, kancing, motif, hidung bulat |

`room.front: false` tidak lagi berpengaruh: ruang selalu tertutup. Kunci baru: `scatter`, `room.panel`, `room.decor`, `open` pada pintu, `curtain` pada jendela.

# Dari 1.0.0 ke 2.0.0

## Yang berubah

| Bidang | 1.0 | 2.0 |
|---|---|---|
| Episode | adegan ditulis sebagai kode untuk satu cerita | data JSON yang diperiksa; mesin tidak mengenal nama seri apa pun |
| Seri | tidak ada | profil, kanon bertahap, pencegah pengulangan tiga episode terakhir |
| Bahan | warna rata | 13 bahan dengan serat, relief, kasar-licin, aus, dan basah dalam ukuran fisik |
| Dunia | latar satu arah | denah, enam jenis bangunan, ruang dalam, air, vegetasi bercabang, dunia di belakang kamera |
| Cahaya | cahaya rata | delapan profil, satu matahari, bayangan mengikuti shot, bayangan kontak, tembus kertas dan daun |
| Tangan | pose ditulis per adegan | benda memimpin, tangan menjangkau titik pegang, satu pemilik per frame |
| Kaki | pose per adegan | langkah tertanam, bunyi tapak dari langkah yang sama |
| Kamera | koordinat ditulis tangan | ukuran shot dan sudut terhadap subjek; halangan benda dan tubuh diuji |
| Sutradara | tidak ada | usulan shot beralasan dan pemeriksa potongan, garis aksi, alasan kembar, shot tanpa perubahan |
| Bunyi | satu berkas untuk satu film | empat jalur dari kejadian, arah kiri-kanan, jarak, musik menurut suasana, hening |
| Render | satu mesin | 1 sampai 40 bagian, bisa dilanjutkan, ubah satu shot hanya membuang shot itu |

## Yang dipertahankan

Identitas Orang Lampion (kepala kertas berusuk yang menyala dari dalam, badan berlipat, mata besar gelap), 24 frame per detik, rana 180 derajat, format 720x1280.

## Yang sengaja dilepas

- **"Terserah"** tidak ikut paket: alurnya mengikuti video pihak lain, dan contoh cerita utuh paling mudah ditiru model.
- **GSAP**: gerak memakai pegas dan kurva sendiri yang bisa dihitung dari frame mana pun.
