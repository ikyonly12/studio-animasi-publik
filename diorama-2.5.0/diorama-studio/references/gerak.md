# Gerak

Angka video diambil dari frame berurutan 30 fps. "Dipakai" adalah pilihan kita.

| Peristiwa | Terukur di referensi | Dipakai |
|---|---|---|
| Tahan pose tokoh | video 1: 3, 4, lalu 5 frame, beda tiap shot. Video 2 dan 3: kamera baru tiap frame | tidak ditahan: tokoh dan kamera sama-sama tiap frame |
| Kartu bangkit | video 3: stasiun terbuka f791 sampai f800, kincir sekitar 3 frame | naik 0,2 dtk, lewat 13% |
| Rumah bangkit | video 3: sekitar 9 frame | naik 0,27 dtk, lewat 7% |
| Tarik mundur untuk punchline | video 2: f1504 sampai f1518, cepat di awal lalu melambat | 0,45 dtk, `easeOut` |
| Gelembung pikiran | video 2: muncul f1348, lebih besar dari ukuran akhir di f1352, tenang f1360 | naik 0,13 dtk, lewat 16% |
| Lengan ganti pose | video 2: selesai dalam 3 frame (f378 ke f381) | 3 sampai 5 frame dengan `spring` |
| Iris | video 2: titik kecil, menahan intipan sampai 0,33 dtk, lalu terbuka 3 frame; tepi luar mendahului | `irisOpen` |
| Awan debu | video 2: f2361 sampai sekitar f2524; layar tertutup penuh f2494 sampai f2506, tempat menukar adegan | tutup penuh minimal 6 frame |
| Cipratan | video 1: puncak naik f729 sampai f749, tubuh tenggelam f759 sampai f804, cincin tetap | naik cepat, turun 2x lebih lambat |

## Urutan akting

Antisipasi 3 sampai 6 frame ke arah lawan, aksi 3 sampai 5 frame, lewat sedikit, tenang 6 sampai 10 frame, lalu tahan. Kalau tangan berganti tugas, beri 0,3 sampai 0,45 dtk dan campur letaknya. Tahan reaksi (tetap bernapas, jangan beku) minimal 0,6 dtk supaya
penonton sempat membaca wajah. Kedip 4 frame, satu kali tiap 2 sampai 4 dtk, dan di saat pandangan pindah.

Tokoh latar bereaksi terlambat 4 sampai 8 frame. Kalau semua bereaksi serempak, pakai sengaja sebagai lelucon seperti di video 2 detik 12.

Benda yang dipegang tertinggal di belakang tangan (`ayun`), dengan ayunan mengecil. Angin punya tiga gejala bersamaan: topi, lampu dan tanaman.

## Akting otomatis: `engine/akting.js`

Tulis pose sependek mungkin, biarkan `rakit` mengisi sisanya. **Kanal yang kamu tulis keluar persis seperti yang kamu tulis.** Kanal yang tidak ditulis diisi emosi, tatapan, napas, kedip, bicara, dan susulan kain.

```js
import * as A from '../engine/akting.js';
const gerak = A.rangkai([[0, { lenA: { to: [0.6, 0.4], wrist: 40 } }], [3.05, { lenA: { to: [0.66, 0.6], wrist: 60 } }]]);
const p = A.rakit((t) => ({ at: [0, 0, 0.3], ...gerak(t) }), t, {
  seed: 7, siapa: 'runa', ucap: UCAP, titik: { serigala: (t) => [2.2, 3, -3] },
  emosi: [[0, 'gembira', 0.5], [3, 'kaget'], [4, 'takut'], [7.3, 'tekad', 1, 'meledak']],   // [detik, nama, kuat, cara]
  tatap: [[0, 'kamera'], [2.9, 'serigala'], [5.5, [0.4, -0.5], { lirik: true }]] });
A.pasang(runa, p, t);   // sama dengan runa.pose(p, t), ditambah gepeng dan getar benturan
```

- **Dua kekecualian**: mulut dari UCAP menimpa `mulut` selama bicara (`kunciMulut: true` mematikannya); kanal di `tumpang: ['lean', 'kepala']` ditambahi gerak kecil.
- Tulis kanal yang sama sepanjang take. Kanal yang ditulis cuma di sebagian detik meloncat di batasnya, karena berpindah antara nilaimu dan nilai otomatis.
- Beri `seed` berbeda tiap tokoh. Seed sama = kedip dan napas serempak.
- `rakit` memakan beberapa milidetik per tokoh per frame. Untuk kerumunan jauh cukup `hidup` dan `kedip`.
- Boneka dengan `umur` memilih arah sikunya sendiri; tiga baris `bend` di berkas ini hanya untuk boneka lama tanpa `umur`.
- Tangan terangkat dengan siku di bawah: `bend: -1` untuk lenA, `1` untuk lenB, dan `to` lebih tinggi dari bahu (y di atas 0,86). Di bawah bahu, tanda itu melipat lengan menyilang dada.
- Kalau `bend` harus berganti tanda, sisipkan kunci yang menurunkan tangan jauh dari bahu dulu. Berganti selagi tangan dekat bahu membuat siku meloncat (terukur 0,36 satuan per frame, jadi 0,18 sesudah disisipi).

| Emosi | Dipakai saat |
|---|---|
| takut, kaget, curiga | mundur dari lawan; arah mundur ikut `hadap` atau sasaran tatapan |
| marah, tekad, bangga | maju atau tegak. Marah = bergerak dan mengepal; tekad = diam dan jarang berkedip |
| sedih, rindu, lelah, lega | tempo lambat, bahu jatuh |
| gembira, malu, ragu, netral | sisanya |

| Cara masuk | Yang terlihat |
|---|---|
| `biasa` | muka dulu, badan menyusul |
| `hentak` | terlempar dalam 3 sampai 4 frame (bawaan `kaget`) |
| `tahan` | cuma sepertiga yang tampak, sampai kunci berikutnya |
| `bocor` | ditahan, tapi muka terlepas dua kali sebentar |
| `meledak` | tersedot 0,2 detik sebelum kunci, lalu lepas penuh dalam 4 frame |

Urutan yang kuat: `tahan`, lalu `bocor`, lalu `meledak`. Simpan `meledak` untuk satu puncak film.

### Tempo dan benturan

`T = A.tempo([{ t: 2.1, beku: 3 }, { dari: 3, sampai: 3.6, laju: 0.4 }])` membekukan 3 frame di benturan dan melambat ke 0,4 kali. Gerak ditulis dalam detik lakon seperti biasa; `rakit(..., { tempo: T })` memakai `T.ke(detik film)`. **Bunyi, subtitle, dan ADEGAN wajib lewat `T.dari(detik lakon)`**, dan film bertambah panjang `T.tambah(detik)`. Jangan beku di luar benturan, dan jangan melambat saat ada dialog.

`bentur: [[2.1, 0.12]]` menggepengkan tubuh dengan luas tetap (perlu `A.pasang`). `A.lompat(t, { mulai, lama, tinggi })` memberi y, jongkok, gepeng; `lompat.kontak(...)` memberi detik bunyi mendaratnya. `A.antisipasi(t, t0, { tiba: true })` dipakai kalau aksinya harus sampai tepat di `t0`.

### Jalan

```js
const J = A.langkah([[0, [-2, 0]], [2.4, [1, 0]]], { tinggi: 1 });   // detik, [x, z]
const p = A.rakit((t) => { const j = J(t); return { ...j, putar: 50, ...A.ayunLengan(j, { putar: 50 }) }; }, t, { seed: 2 });
film.kontak = () => J.kontak();   // [{ t, bunyi: 'langkah', keras, x, kaki }]
```

Telapak dikunci ke titik lintasan, jadi tidak selip juga saat mengerem, dan mulai serta berhentinya rapat. Boneka tidak punya geser kaki ke arah z: jalan lurus ke kamera hanya terlihat sebagai angkat kaki. Boneka lentur: beri `tungkai: [(u.H - u.mataKaki) * 1.018, u.H - u.mataKaki]` dengan `u = b.ukuran`. Jangan mencampur `telapakA/B` dari sini dengan pose `langkah` milik boneka lentur; keduanya menggerakkan kaki yang sama.

## Lebur: ganti tempat tanpa patah

Mesinnya `engine/pindah.js`, contoh jalan `scenes/kerangka.js`. Tidak perlu membuat transisi sendiri.

1. `PINDAH = [[4, 'lebur', 'yang disamakan', 0.5], ...]`, lalu `TAKE = susunTake({ meta, ADEGAN, PINDAH })` dan `SHOTS = TAKE.map((k) => [k.nama, k.a, k.b])`.
2. Satu daftar kamera dan satu fungsi per take. Keduanya juga dipanggil sekitar 0,25 detik **di luar** batas take, jadi kunci kamera harus mulai sebelum dan berakhir sesudahnya.
3. `perekat({ studio, TAKE, fps, atur, boneka })` menggambar kedua tempat dan mencampurnya. Lebur berpusat di detik pindah, jadi panjang film, subtitle, dan bunyi tidak bergeser. Boneka yang sama boleh ada di dua sisi.
4. Lihat dengan `node tools/lembar.mjs --scene X --sambungan`: enam gambar di sekitar tiap pindah tempat.

| Terlihat di tengah lebur | Obat |
|---|---|
| tokoh yang sama terlihat dobel | samakan jarak kamera, letak, pose, dan arah kepala di akhir take lama dan awal take baru; baru bergerak sesudah lebur selesai |
| wajah lama menumpuk di wajah lain | geser salah satunya ke sepertiga layar yang kosong |
| layar berkedip terang | samakan terang kedua gambar di detik itu, atau biarkan cahaya berubah sebelum pindah |
| terasa berhenti sebentar | kamera berhenti di sambungan: teruskan kuncinya melewati batas take |

## Potongan keras, waktu yang berlalu, dan ganti boneka

Contoh jalan di `scenes/malin-kundang.js`.

- Malin Kundang dan Beowulf dibuat sebelum ada lebur, jadi semua sambungannya potongan keras. Tiru dunia dan aktingnya, bukan cara menyambungnya.
- Dialog tokoh selesai sebelum tokohnya melebur. Kalimat narator boleh menyeberangi sambungan; subtitlenya ikut tampil sampai selesai (`SUBS` di `scenes/kerangka.js` sudah begitu).
- Bertahun-tahun dalam 5 detik: satu long take, matahari dan bulan berputar lewat `fase`, pohon tumbuh bertahap. Beri fajar dan senja masing-masing sekitar 1 detik dan pakai `suasana(..., landai = true)`; kalau lebih cepat, layar terasa berkedip dan `media.py qc` menandainya.
- Tukar boneka (muda ke tua, hidup ke batu) di frame paling gelap atau di puncak kilat, dengan pose yang sama persis di kedua boneka.
- Kilat paling banyak dua kali, naik 2 frame dan turun setengah detik. Jangan pernah berkedip beruntun.
- Cut besar bisa ditutup benda dari dunia itu sendiri: gelombang menelan layar di akhir badai, lalu surut di pagi hari.
- Fokus lensa punya lintasan sendiri. Kunci fokusnya harus tetap di wajah selama tokoh itu bicara.

## Badan: menoleh, berputar, berjalan

Tokoh tetap boneka kertas, tapi kepingannya ditaruh di silinder. `putar` memutar badan, `toleh` memutar kepala, dalam derajat, 0 ke kamera dan positif ke kanan layar.

- Titik di sudut φ pada silinder berjari R: `x = R sin(φ + θ)`, lebarnya `cos(φ + θ) / cos φ`. Berlaku untuk mata, alis, pipi, mulut, kancing, bahu, pinggul.
- Hidung hanya bergeser. Telinga jauh pindah ke belakang wajah, rambut samping terbuka di sisi dekat. Batas aman `toleh` 70 derajat.
- `ARAH` di `scenes/penjaga-lampu.js` adalah satu lintasan untuk seluruh film. Pupil 4 frame lebih dulu dari kepala, badan 2 frame di belakang kepala.
- Jalan: badan 62 derajat, kepala 44. Langkah dihitung dari jarak tempuh, bukan waktu: `kaki(t, geser)` membuat kaki yang menapak diam di tanah, termasuk saat mengerem. Lutut dari IK.
- Bunyi langkah diambil dari `tapakan()`, saat kaki menyentuh tanah di gambar.
- Lompat: jongkok dulu, telapak menunjuk ke bawah di udara, topi dan lampu menyusul.
- Lengan yang diangkat lewat luar kepala, jangan di belakangnya.
- Tes: kaki menapak bergeser di bawah 0,02 per frame, dan tidak ada dua frame dengan pose yang sama selama berjalan.

## Kamera: kapan long take, kapan cut

| Perubahan dari A ke B | Pakai |
|---|---|
| ukuran shot saja | dorong masuk atau mundur, 1 sampai 2 dtk |
| sudut saja, set sama | memutar atau turun naik, 1,2 sampai 2 dtk |
| tokoh pindah di set yang sama | kamera ikut |
| waktu berubah di set yang sama | long take, cahaya yang berubah |
| set atau lokasi baru | **lebur** 0,5 dtk dengan bentuk yang disamakan. Sesekali transisi benda (`irisOpen`, awan debu, gelombang) |
| kejutan | **potong** keras, paling banyak dua per film |

`SHOTS` berisi take. Gambar di dalamnya ditulis di `ADEGAN` (atau `BEATS` di film lama).

Cara menulisnya, contoh di `scenes/penjaga-lampu.js`:

- `track(t, kunci)`: posisi, sasaran, fov, aperture dan ukuran bayangan dalam satu lintasan mulus. Beri dua kunci berdekatan nilainya untuk menahan.
- Gerak kamera dimulai bersama aksi: angin datang, tangan bergerak, tokoh melihat ke atas. Kamera yang jalan tanpa pemicu terasa mengambang.
- `mixPose(lama, baru, k)`: sambung akting antarbeat 0,4 dtk. Tanpa cut, pose yang meloncat langsung kelihatan.
- Lampu, langit, jendela, benda dan tokoh latar harus fungsi waktu yang menyambung, tidak bergantung nama shot.
- Kalau siku perlu pindah sisi, gerakkan `bend` dari -1 ke 1; lengan lurus dulu, baru melipat.
- Tes: kamera tidak meloncat, sendi menyambung, benda di tangan tidak menyapu wajah.

Dunia: fov 27. Dialog: fov 28, setinggi dada. Penutup: naik dan mundur.

## Portrait bukan potongan landscape

Baca bagian ini hanya kalau pengguna memilih portrait.

Tulis lintasan `TEGAK` sendiri. Mundur 20 sampai 30% dan pakai fov 34 sampai 38 supaya topi dan tangan muat. Ruang ekstra dipakai untuk langit, bulan dan pohon. Kaki tokoh di atas 72% tinggi layar, subtitle di 72 sampai 77%.
Benda penting yang menjauh, seperti Kelip, dipersempit jaraknya supaya tetap di layar.

## Pertarungan dan banyak tempat (dari `scenes/beowulf.js`)

- **Satu `THREE.Scene` per tempat, satu `Kit` bersama.** Tokoh dan butiran dipindah ke scene yang aktif di awal tiap frame (`pakai(W, ...)`), sisanya disembunyikan. Satu fungsi per take (di Beowulf per shot) mengembalikan `{ W, look, lamps, fokus }`. Properti yang bisa terbang dikembalikan ke posisi asal dulu di tiap frame, supaya `frame(n)` tetap murni.
- **Bingkai dua petarung lebih lebar dari dugaan.** Di portrait fov 36, lebar gambar sekitar 0,37 x jarak. Dua badan butuh jarak 8,5 sampai 10. Lebih dekat dari itu, salah satu wajah terpotong.
- **Pukulan = empat hal di frame yang sama:** tubuh lawan bereaksi, kamera bergetar sekitar 0,4 detik lalu diam, butiran menyembur, bunyi. Kurang satu saja, pukulannya terasa ringan.
- **Butiran dari `sembur()`** lahir di sendi atau titik kontak, bukan di depan wajah. Taruh sedikit di belakang tokoh kalau menutupi mata.
- **Lengan panjang yang diangkat menutupi wajah sendiri** kalau sikunya menekuk ke dalam. Balik `bend`, lalu lihat stillnya. Senjata, rambut, dan rumput depan juga harus lepas dari mata.
- **Tokoh rebah** (`root.rotation.z`) memindahkan kepala sejauh tinggi badan: geser `at` ke arah sebaliknya, dan kembalikan putarannya sebelum pose berikutnya di shot yang sama.
- **Kilatan terang** paling banyak satu dua kali, jangan berulang.
- Lawan yang kalah lepas menjadi kapas dan benang. Tidak ada darah.
