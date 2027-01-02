# Anatomi: boneka lentur

Boneka lama (`tokoh()` tanpa field baru) tidak berubah. Salah satu dari `tubuh: 'lentur'`, `umur`, `sosok`, `belakang` sudah memakai boneka lentur: leher, dada, dan pinggul terpisah di dalam satu kain yang menekuk, jadi tidak ada celah saat miring atau berputar.

```js
const runa = tokoh(kit, 'runa', { umur: 'anak', sosok: 'feminin', belakang: true, baju: '#c4532f', aksen: '#f3dfb4', motif: 'zig', rambut: 'bob' });
runa.gantung.A.add(lentera);                 // sekali saja; gagang lentera di (0, 0)
runa.pose({ at: [0, 0, 0], putar: 20, toleh: 25, berat: 0.6, tanganA: 'genggam', lenA: { to: [0.62, 0.66], wrist: 40 } }, t);
```

## Spek

Rancangan muka, rambut, dan potongan baju: `references/tokoh.md`. Tabel ini dasarnya.

| Field | Isi |
|---|---|
| `umur` | `anak` 2,1 kepala (tinggi 2,21), `remaja` 2,7 (2,75), `dewasa` 3,0 (2,98; bawaan), `lansia` 2,7 (2,73, bungkuk, rambut pucat, garis kulit) |
| `proporsi` | `boneka` (bawaan `film.js`): kepala besar, kaki pendek, tinggi total sama, wajah terbaca di ponsel. `biasa`: jangkung berkepala kecil |
| `mahkota`, `jenggot`, `jubah` | warna. `pakai: [{ nama, induk, at, lapis }]` untuk kostum rancangan sendiri |
| `sosok` | `netral`, `feminin` (bahu lebih sempit, pinggang, keliman lebar), `maskulin` (bahu lebih lebar, baju lurus bersabuk). Siluet anak sama untuk semua sosok |
| `belakang: true` | wajib kalau ada pose `balik`; menambah dua tekstur |
| `celana` | warna; bawaan turunan baju. `false` = kaki polos di bawah baju |
| `sarung` (atau `rok`) | warna kain panjang, `aksenSarung` |
| `sabuk`, `bungkuk` | warna sabuk; derajat bungkuk |

Field lama tetap: kulit, baju, aksen, motif, lebar, rambut, topi, kumis, kerah, sepatu, tinggi, ppu. `tinggi` mengalikan semuanya: Runa lama setinggi 2,98, jadi untuk mempertahankan ukurannya di layar beri anak `tinggi: 1.3`, atau rapatkan kamera lewat `b.ukur(p)`. Pose memasang skala `tinggi` sendiri tiap frame, jadi `root.scale` dari luar tidak berlaku.

## Pose (derajat, kecuali disebut lain)

| Pose | Arti |
|---|---|
| `berat: -1..1` | tumpuan. 1 = kaki A (kanan layar): pinggul bergeser dan naik ke sana, bahu melawan, kaki lain menekuk santai. Telapak tidak bergeser |
| `pinggul: [geser, miring]`, `dada: [miring, putar]`, `leher: [miring, maju 0..1]` | tambahan per ruas |
| `lengkung` | garis badan melengkung C; pasangkan dengan `lean` searah |
| `lenA`, `lenB` | `{ to, wrist, siku }` atau `[bahu, siku]`. Tulis letak tangannya saja; arah siku dipilih mesin dari letak itu. `siku: 0..1` mengangkat siku ke samping. `bend` dari film lama cuma dianggap petunjuk. Tanpa `wrist`, tangan lurus mengikuti lengan bawah |
| `tanganA`, `tanganB` | `lepas` `genggam` `kepal` `tunjuk` `buka` `pegang` `tadah` |
| `langkah: { fase, jauh, angkat }` | jalan. `fase = faseJalan(jarakTempuh, jauh)` supaya telapak tidak meluncur. `putar` di bawah 6 derajat = jalan ke arah kamera |
| `balik` | `true` atau 0..1. Di antaranya badan berputar seperti kartu tipis; beri 0,2 sampai 0,3 detik. Seluruh pose ikut tercermin: tangan A jadi di kiri layar, dan `putar`/`toleh` positif mengarah ke KIRI layar. `toleh` di atas 20 memunculkan seiris pipi, cocok untuk shot lewat bahu |
| `susul: { rambut, topi, kain, benda }` | radian tambahan dari gerak susulan |
| `tanda: { airmata, keringat, merah, pucat }`, `pipi` | 0..1 |
| `depanA`, `depanB` | `true` memaksa lengan jauh tetap di depan badan saat `putar` di atas 30 |

`to` ditulis dalam **satuan baku** (bahu di 0,41 dan 0,86, pusat kepala di 1,58), jadi pose yang sama jatuh di tempat yang sama pada tubuh anak maupun dewasa: mulut tetap mulut, pinggang tetap pinggang. Dari titik dunia: `lenA: { to: b.ke(x, y, p) }` dengan `p` = pose yang sama, supaya miring dan tumpuan ikut dihitung.

## Benda di tangan

- `b.gantung.A`: titik genggaman, selalu tegak lurus. Lentera, ember, tas. Ayunannya lewat `susul.benda`.
- `b.pegang.A`: titik yang sama, ikut putaran telapak. Cangkir, buku, tongkat, pedang.
- Titik itu = sasaran `to`. Jari ada di depan benda dan jempol di belakangnya untuk `genggam` dan `pegang`. Taruh benda dengan z 0 dan pusat gagangnya di (0, 0). `pegang` menggeser pusat benda 0,09 ke arah jari supaya cangkir atau buku tidak tertutup punggung tangan. `tadah` menaruhnya di cekungan; arahkan tangan mendatar (`wrist` 90 untuk A, -90 untuk B).
- Benda diskalakan `tinggi` tokoh, bukan umurnya.

## Batas sendi

Siku 148, pergelangan 64 (melunak dari 48), lutut 135. Kelebihan putaran pergelangan dipikul lengan bawah yang melengkung. Jadi `wrist: 160` untuk tangan di bawah dada tidak akan tercapai: angkat tangannya. Lengan mengikuti aturan badan manusia, apa pun yang ditulis di pose: siku menekuk ke luar atau ke bawah, tidak menyilang dada; lengan atas tidak naik melewati bahu selama tangannya di bawah bahu; tangan yang dekat ke badan membuat lengan memendek ke arah kamera, bukan terlipat seperti huruf Z. Lengan bajunya satu potong kain dari bahu ke manset, jadi tidak ada engsel yang terlihat. Tangan yang lebih dekat dari setengah panjang lengan ke bahunya sendiri ditahan menjauh sedikit, jadi titik sentuh di daerah itu tidak tepat; pindahkan bendanya, bukan tangannya. Memeluk benda: tangan di `[0.3, 0.36]` dan `[0.08, 0.26]`, bukan setinggi bahu. `peredam` tetap jalan dan benda gantung ditegakkan lagi sesudahnya.

## Kamera dan bunyi

`b.ukur(p)` -> `{ kepala, tinggiKepala, tinggi, pinggul, dada, pegangA, pegangB, telapakA, telapakB, tapak: { A, B } }` di ruang induk, tanpa menggambar. `tapak` berubah jadi true saat telapak mendarat.

## Kapan tidak dipakai

- Warga jauh atau kerumunan: boneka lama lebih ringan.
- Boneka lama mengabaikan `berat`, `langkah`, `tanganA/B`, `balik`, `airmata`, `keringat`; yang jalan di sana hanya `pipi`, `susul.rambut`, `susul.topi`, `tanda.merah`, `tanda.pucat`.
- Film lama: hindari ditambahi `umur`; letak kepala dan tangannya berubah.
- `airmata` dan `keringat` bersamaan dengan `merah` penuh: terlalu ramai. Pilih satu, paling banyak dua.
- Dua boneka memakai `id` yang sama hanya kalau speknya sama persis, karena teksturnya dibagi.
