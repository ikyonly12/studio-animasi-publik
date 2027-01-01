# Mise en scene: letak, set, lapisan, benda

Yang terlihat di dalam bingkai harus bercerita walau tanpa suara. Baca sesudah `sutradara.md`, saat mengisi `jarak`, `kuasa`, `benda` di `KARTU`, dan sebelum membuat tempat. Satuan: tokoh dewasa sekitar 3; x ke kanan, z ke kamera.

## 1. Blocking dari relasi

Tanya dulu: siapa menginginkan apa dari siapa, dan siapa yang menang **di shot ini**. Baru letakkan tokohnya.

| Relasi | Jarak badan (x) | Tinggi dan ukuran | Hadap |
|---|---|---|---|
| asing, curiga (`jauh`) | 3 satuan atau lebih, atau beda kedalaman 5 ke atas | yang berkuasa lebih tinggi di layar | badan menyerong keluar, mata melirik |
| berunding, mengancam (`dekat`) | 1,5 sampai 2,5 | yang menekan condong, yang ditekan turun | saling hadap tiga perempat |
| percaya, memeluk, mencekik (`menempel`) | di bawah 1 | sejajar kalau setara | badan bertemu, tangan menyentuh |
| ditinggalkan | melebar selama shot | yang ditinggal mengecil di gambar | yang pergi membelakangi |

- **Kuasa terlihat dari tiga hal**: lebih tinggi, lebih besar di gambar, lebih sedikit bergerak. Pakai minimal dua. Yang gelisah kalah.
- **Hubungan berubah, letak berubah.** Balikan yang tidak menggeser siapa pun hanya ada di naskah. `naskah.mjs` memeriksa `jarak` dan `kuasa` di sekitar tiap `CERITA.balikan`.
- **Punggung itu kalimat.** Membelakangi lawan berarti percaya atau meremehkan. Membelakangi penonton berarti menyembunyikan sesuatu. Pakai paling lama 2 detik, lalu perlihatkan wajahnya.
- **Celah di antara dua tokoh milik benda yang diperebutkan.** Kalau celahnya kosong, dekatkan mereka atau isi.
- **Dua tokoh di portrait**: tumpuk ke dalam (z), bukan berdampingan. Yang berkuasa di belakang, lebih besar dan lebih tinggi; yang terancam di depan bawah.

```js
// "Serigala menekan Runa": jarak 'jauh' ke 'dekat', kuasa 'serigala'. Badannya turun ke arah lentera, Runa mengecil memeluknya.
const dekat = ramp(t, 4.6, 5.8), peluk = ramp(t, 5.7, 6.1);           // reaksi terlambat sesudah ancamannya bergerak
sg.pose({ at: [lerp(1.9, 1.05, dekat), 0, -0.7], hadap: -0.55 * dekat, tunduk: 0.35 * dekat, mata: [-0.8, -0.7] }, t);
pose({ at: [-0.76, 0, 0.5], putar: 26, toleh: 30, lean: 5 * peluk, bob: -0.05 * peluk, mata2: [0.6, 0.6], lenA, lenB }, t);
// "Runa menolak": kuasa pindah. Dia maju dan menegak, serigala turun sampai di bawah garis atap.
```

Tulis `sisi` di kartu dan pertahankan selama satu tempat. Bertukar sisi berarti nasib berbalik, jadi lakukan di depan kamera, bukan di sambungan. `node tools/sambungan.mjs --scene X` mencetak letak dan besar tiap tokoh (awal, tengah, akhir) supaya kartu bisa dibandingkan dengan gambarnya.

## 2. Set yang bercerita

Sebelum menambah hiasan, jawab tiga pertanyaan. Tiap tempat butuh minimal **dua** jawaban yang terlihat.

| Pertanyaan | Contoh di diorama | Peran di kartu |
|---|---|---|
| Apa yang **baru saja** terjadi di sini? | tiga tiang lampu, dua sudah padam; jejak cakar di salju; kursi terguling | `petunjuk` |
| **Milik** siapa tempat ini? | tambalan warna baju pemiliknya di tirai; rak setinggi anak kecil; satu cangkir, bukan dua | `tempat` |
| Apa yang **ditinggal** atau belum selesai? | sepatu sebelah di ambang pintu, jahitan yang jarumnya masih menancap | `tanam` |

- Tempat yang didatangi lagi harus **berubah karena cerita**: lampu berkurang, pintu yang tadi terbuka sekarang dipalang. Ubah satu hal, dan tulis di `RIWAYAT`.
- Bekas kejadian diletakkan di jalur mata: antara subjek dan titik paling terang. Bekas di pojok gelap tidak ada bagi penonton ponsel.
- Satu petunjuk per shot. Lima petunjuk sama dengan nol.

```js
// Desa yang cahayanya diambil satu per satu: jendela mati bertambah tiap kali kita kembali. Tidak perlu kalimat.
const padam = [0, 2, 3][kunjungan];                                     // kunjungan ditentukan dari take, bukan dihitung menumpuk
lamps: W.jendela.map((l, i) => ({ ...l, i: i < padam ? 0 : 1.3 }))
export const RIWAYAT = { 'jendela desa': [[1, 'empat menyala'], [5, 'dua menyala', 'serigala lewat semalam']] };
```

## 3. Tiga lapisan

| Lapis | z kira-kira | Isi | Tugas |
|---|---|---|---|
| depan | 2 sampai 4 (minimal 3 satuan dari kamera) | satu atau dua benda gelap dan kabur di tepi: dahan, kusen, bahu orang | membuat kita mengintip, menutup tepi yang kosong |
| tengah | -1 sampai 1 | tokoh dan benda ceritanya, tajam, paling terang | cerita |
| belakang | -3 ke bawah | tempat, ancaman, akibat; lebih pudar dan tenang | konteks, atau kejutan |

- Lapisan juga bercerita: ancaman yang **naik lapis** (belakang, tengah, lalu depan) menekan tanpa menambah kecepatan.
- Kejadian di belakang yang tidak dilihat tokoh depan memberi tegang. Pindahkan fokus baru setelah penonton sempat curiga, sekitar 0,5 detik.
- Bingkai depan jangan menyentuh wajah, tangan yang memegang benda cerita, atau daerah subtitle.
- Alat bantu lapisan depan ada di `engine/dunia.js` (`latarDepan`), cara pakainya di `cahaya.md`.

## 4. Kostum dan benda sebagai cerita

- **Satu benda membawa seluruh film.** Kenalkan di shot 1 (`taruhan` atau `tanam`), ubah keadaannya di tengah, bayar di akhir. Gambar terakhir memakai benda yang sama dengan arti lain.
- **Benda berpindah tangan di layar.** Perlihatkan memberi, merebut, atau meletakkan, sekitar 0,6 detik dengan tangan terlihat. Benda yang hilang di sambungan terbaca sebagai kesalahan, dan `sambungan.mjs` mencarinya.
- **Kostum mencatat harga.** Syal sobek setelah lolos, lumpur sampai lutut setelah rawa. Kerusakan tidak pulih tanpa sebab.
- **Warna kostum adalah kubu.** Satu warna panas untuk tokoh utama. Kalau dia tergoda ke pihak lawan, satu aksen dingin menempel dulu di bajunya.
- Kembalikan benda cerita dari `create()` supaya bisa diperiksa: `return { ..., orang: { runa }, monster: { serigala }, benda: { lentera } }`.

```js
KARTU[0].benda = { lentera: ['taruhan', 'tanam'] };  KARTU[3].benda = { lentera: 'bayar' };
RIWAYAT.syal = [[1, 'utuh, merah'], [3, 'sobek di ujung', 'tersangkut gigi serigala'], [6, 'melilit lentera', 'Runa menutup apinya dari angin']];
```

## Periksa di papan

`node tools/papan.mjs --scene X`, lalu tutup teksnya dan jawab dari gambar saja: siapa yang berkuasa di tiap shot, apa yang baru terjadi di tempat itu, benda mana yang penting. Yang tidak terjawab diperbaiki lewat letak dulu, benda baru belakangan.

## Kapan TIDAK dipakai

- Jangan mengisi semua sudut. Kesepian dan duka butuh ruang kosong; satu benda di lantai polos lebih kuat daripada kamar penuh.
- Jangan memakai lapisan depan di puncak: tidak boleh ada yang menghalangi perubahan terbesar.
- Jangan membuat simbol yang harus diterangkan narator. Kalau perlu diterangkan, buang.
- Angka jarak di atas adalah titik awal dari film contoh, bukan hukum. Gambarnya yang menentukan.
