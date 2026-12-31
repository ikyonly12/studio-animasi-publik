# Kamera

Tulis niatnya, jangan mengetik koordinat. `engine/kamera.js` menghitung jarak, sasaran, bukaan, dan lebar bayangan. Hasilnya `{ pos, at, fov, ap, sun }`, bentuk yang sama dengan `camera(t)` lama.

```js
import { bidik, lintasan, jagaTajam, pindahFokus, getar, putarHadap } from '../engine/kamera.js';
const RUNA = { kaki: [0, 0, 0.3] };                       // sama dengan `at` di pose; tinggi bawaan 2,98
const kam = lintasan([
  [0,   { pada: RUNA, ukuran: 'lebar', serong: 14, sisi: 'kiri' }],
  [2,   { pada: RUNA, ukuran: 'lebar', serong: 14, sisi: 'kiri' }],                  // dua kunci sama = diam
  [2.8, { pada: RUNA, ukuran: 'dekat', serong: 8, lensa: 'panjang', hadap: 30 }]]);  // merapat karena dia menoleh
```

Yang bisa dilihat (`pada`): `{ kaki, tinggi?, topi? }`, `{ kepala }`, `{ titik, tinggi }` untuk benda, atau daftar beberapa tokoh (semua wajah dimuat, kamera mundur sendiri). Kartu shot bisa dituang: `bidik({ ...KARTU[i], pada: RUNA })`. Untuk landscape isi `aspek: 16 / 9`. Kalau permintaanmu diubah (serong dibatasi, lensa tidak muat), sebabnya ada di `view.catatan`.

## Memilih

| Ukuran | Muka / tinggi layar portrait (landscape) | Artinya | Jangan |
|---|---|---|---|
| `lebar` | 17% (20%) | di mana dia, siapa lebih besar, kesepian | saat ekspresi yang bercerita |
| `sedang` | 28% (34%) | tindakan tangan, dua tokoh | jadi bawaan semua shot |
| `dekat` | 41% (50%) | memutuskan, takut, berbohong | lebih dari tiga kali per film |
| `detail` | 52% (70%), atau benda | satu hal yang mengubah cerita | kalau bendanya belum pernah terlihat di shot lebih lebar |

Boneka kita berkepala besar, jadi di portrait `sedang` masih memperlihatkan kaki. `isi: 0.33` mengatur besar muka sendiri.

| Sudut | Derajat | Artinya | Catatan |
|---|---|---|---|
| `mata` | 3 | setara, jujur | bawaan |
| `bawah` | -14 | berkuasa, menang | musuh di belakang ikut turun di layar dan bisa hilang di balik kepala |
| `tinggi` | 18 | kecil, diawasi | aman untuk kartu |
| `atas` | 30 | terjebak, peta tempat | boneka gepeng; rebahkan dengan `rebahHadap` |

| Lensa | fov | Artinya | Kapan tidak |
|---|---|---|---|
| `lebar` | 50 | ruang terasa luas, dia terancam sendirian | menjepit dua wajah berdekatan |
| `normal` | 36 | netral | |
| `panjang` | 24 | intim, latar rapat dan kabur, ancaman terasa menempel | shot lebar: butuh jarak 13 lebih, keluar dari lantai |

Ukuran tokoh tetap sama di ketiga lensa; yang berubah besar latarnya. Ganti lensa di antara dua kunci `lintasan` tanpa mengganti ukuran = latar mengembang atau menyusut di belakang tokoh. Pakai sekali per film, di saat dia sadar.

## Serong dan boneka kartu

Serong = kamera ke samping, + ke kanan; latar jauh ikut bergeser ke kanan di layar. Dilihat di still kerangka:

| Serong | Boneka diam | Dengan `putarHadap` |
|---|---|---|
| 10 sampai 20 | wajar, latar jadi berlapis | tidak perlu |
| 25 | mulai kurus | baik |
| 30 | jelas gepeng | baik, juga untuk dua tokoh |
| 40 | rusak | satu tokoh masih baik; benda di tangan bisa menembus tokoh sebelah |

Batasnya `SERONG = { polos: 20, putar: 30 }`. Lewat 20 derajat putar bonekanya sesudah pose, dan isi `putar: true` di `bidik`:

```js
runa.pose({...}, t); runa.root.rotation.y = putarHadap(view, [0, 0, 0.3]);
runa.root.rotation.order = 'YXZ'; runa.root.rotation.x = rebahHadap(view, [0, 0, 0.3]);   // hanya untuk sudut atas
```

Pose `putar`/`toleh` bukan penggantinya: wajah menoleh ke kamera, tetapi kartunya tetap menyempit. Sampai serong 25 boleh, dan memberi kesan tiga perempat. Yang tidak ikut diputar: pohon depan. Di serong -30 pohon hutan kerangka menutup wajah; jalankan `tools/bingkai.mjs`.

## Gerak

| Fungsi | Untuk | Jangan |
|---|---|---|
| `lintasan([[t, view atau isi bidik atau t => isi], ...])` | tulang punggung satu take; mengitari subjek, bukan memotong lurus | kunci tiap setengah detik |
| `dolly(a, b, [t0, t1], kurva)` | mendekat karena sesuatu disadari; `b` angka = pengali besar | mendekat pelan tanpa sebab |
| `orbit(a, derajat, [t0, t1])` | kedudukan dua tokoh berubah | lebih dari 25 derajat |
| `lacak(t => kaki, isi, { jendela, ikut })` | tokoh berjalan; kamera tertinggal sedikit | tokoh yang hanya bergoyang |
| `bahu({ depan, lihat, sisi })` | siapa menghadapi siapa. Boneka depan lebih dekat ke kamera, `balik: true` | ukuran `dekat` di portrait: kepala depan menutup atau keluar layar |
| `getar(view, t, [[t0, kuat]])` | benturan yang ada di gambar, kuat 0..1 | suasana tegang terus-menerus |

`kurva`: `halus`, `masuk`, `keluar`, `rata`. `getar` dipasang paling akhir. Bentuk lengkapnya di komentar atas tiap fungsi.

## Kolom `gerak` di SHOT

Di film dari `baru.mjs`, `gerak` langsung jadi lintasan: `orbit` berputar 16 derajat, `lacak` menyusul tokoh yang berjalan (naik turunnya diikuti 60% supaya tingginya terasa), `fokus` memindahkan ketajaman di detik `reaksi`, `bahu` membalik badan pemilik bahunya. Yang tidak mungkin jatuh ke `dolly` dan ditulis `ragam.mjs`, lengkap dengan syarat yang kurang.

Di titik balik utama, bandingkan dua rancangan yang mengubah **siapa yang tahu lebih dulu**, bukan angka lensanya:

| Yang dibutuhkan | Pilihan | Pilihan lain yang beda arti |
|---|---|---|
| rahasia yang belum diketahui tokoh | saksi melihat keduanya di kedalaman berbeda | penonton hanya melihat yang dilihat korban |
| kuasa berpindah | turun ke yang terdesak, lawan mendekat | kamera tetap, yang berkuasa kehilangan ruang depan |
| naik atau jatuh | saksi diam di bawah, ada patokan tetap | ikuti sebagian, lalu buka pandangan ke bawah |
| kehilangan | tahan tempat yang kini kosong | ikuti orang yang masih mengulang kebiasaannya |

## Long take: kamera bergerak karena ada sebab

1. Tulis sebabnya dulu di kartu (`karena`). Mata bergerak, tangan bergerak, sesuatu muncul. Kamera menyusul 3 sampai 6 frame **sesudah** sebabnya.
2. Satu take 2 sampai 4 ukuran, dan ada diam di antaranya. Dua kunci bernilai sama berjarak 0,6 detik atau lebih.
3. Ganti dua hal sekaligus (ukuran + serong, atau lensa + sudut). Hanya mendekat lurus terasa seperti zoom.
4. Di sambungan `lebur`, samakan `sisi`, `isi`, `atas`, `serong`, dan `lensa` tokoh utama di kedua take. Kunci pertama 0,4 detik sebelum take, kunci terakhir 0,4 detik sesudahnya.
5. Garis 180 derajat: siapa di kiri tetap di kiri. `garis(KARTU, ADEGAN)` memeriksanya; kalau sengaja dibalik, isi `tukar: 'sebab'` di kartu.
6. Benda taruhan ikut dibingkai. Muka di 0,36 menyisakan tempat untuk lentera di tangan kanan; di tengah layar lenteranya terpotong.

## Fokus sebagai alat cerita

Fokus pindah = penonton diberi tahu sebelum tokohnya. Lama 0,3 sampai 0,6 detik, satu kali per take.

```js
const fokus = pindahFokus(t, [[2.7, [0, 2, 0.3]], [3.1, [0.2, 3.6, -8]]]);
const view = jagaTajam(kam(t), fokus, [0, 2.2, 0.3]);   // Runa tetap terbaca walau fokus ke serigala
```

Tanpa `jagaTajam` wajah tokoh utama hilang total (itulah kerangka v1.2 di detik 3,6). `maks` bawaannya 0,02 kali tinggi muka; 0,03 mulai lunak; 0,045 tidak terbaca. Naikkan hanya kalau dia sengaja dihapus dari perhatian. `bidik` dengan beberapa tokoh, atau `jaga: [titik]`, sudah menjaganya sendiri.

## Periksa

- `node tools/ragam.mjs --scene X`: tabel per shot dan teguran kamera itu-itu saja, tanpa render. Jalankan sebelum still pertama.
- `node tools/bingkai.mjs --scene X`: `LIHAT` = cacat (terpotong, tertutup, tertimpa subtitle). `saran` = mungkin disengaja (tangan sendiri di wajah, terlalu kecil, ruang kepala, tombol aplikasi, sisi tertukar).
- Letak tombol aplikasi di kanan bawah (`TOMBOL`) adalah perkiraan, belum diukur dari aplikasinya.

Kamera rendah memperlihatkan tepi lantai kalau mundur jauh, jadi `sudut: 'bawah'` dibatasi jarak 8. Tempat yang memakainya butuh lantai sampai z 9 atau lebih.
