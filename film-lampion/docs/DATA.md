# Data seri dan episode

Satuan meter dan derajat. `x` ke kanan, `y` ke atas, `z` ke arah kamera bawaan. Tinggi tokoh sekitar 1,2 sampai 1,6 m. 24 frame per detik. Medan yang salah tulis ditolak beserta sebabnya.

## Waktu

Setiap `at` menerima angka frame, id (`"buka"`), atau id bergeser (`"buka+12"`, `"buka-4"`). Id berasal dari `beats`, `events`, dialog (`l1.start`, `l1.end`), `start`, dan `end`. Tulis kejadian yang saling menyebabkan sebagai rantai, supaya gambar, kamera, dan bunyi bergeser bersama:

```json
"events": [{ "id": "lepas", "at": 80 }, { "id": "jatuh", "after": "lepas", "plus": 9 }]
```

## profile.json (seri)

| Medan | Isi |
|---|---|
| `return_promise` | alasan penonton kembali, satu kalimat |
| `world_rule` | satu aturan dunia yang bisa dilihat |
| `signature` | satu tanda khas gambar atau bunyi |
| `speech_mode` | `none`, `dialogue`, `narration` |
| `forbid` | hal yang tidak boleh muncul |
| `baseline_status` | `provisional`, menjadi `approved` hanya oleh pengguna |
| `characters` | `{id: {name, shape, colors: {kulit, rambut, baju, iris, pita, celana, sepatu}, acting: {energy, tempo}, voice: {pitch}}}` |
| `places` | `{id: tempat}` |

### Bahasa dan subtitle

`locale`: `en` bila tidak ditulis. Semua teks yang tampak harus Inggris; `cek` menolak kata Indonesia di dialog, judul, `sign`, `text`, dan `theme.words`. Nama tokoh dikecualikan. Pemeriksanya daftar kata, jadi baca ulang sendiri.

`subtitle`: `{"style": "lantern", "max": 3, "y": 0.74}`. `max` 1 sampai 3 kata. `y` opsional; tanpa itu mesin memilih letak per ucapan per shot supaya tidak menutup wajah.

| `style` | Rupa | Cocok untuk |
|---|---|---|
| `lantern` | kata yang diucapkan menyala seperti lampion | bawaan, malam dan hangat |
| `paper` | potongan kertas; kata aktif sewarna baju penutur | percakapan dua tokoh |
| `signboard` | papan kayu bertali | lucu, pengumuman |
| `brush` | sapuan kuas di belakang kata aktif | aksi, latar ramai |
| `quiet` | kecil, tanpa pantulan | sedih, adegan pelan |
| `bunting` | tiap huruf sehelai bendera | pesta, satu dua kata |

Waktu kata mengikuti `words` rekaman. Tanpa rekaman, waktunya perkiraan.

### Tempat

| Medan | Isi |
|---|---|
| `mode` | `luar` atau `dalam` |
| `ground` | `{type, color}`; `plaza: [x0,z0,x1,z1]`; `paths: [{w, points: [[x,z],...]}]` |
| `build` | `{id, type, at: [x,z], ry, w, d, h, palette}` |
| `items` | `{id, type, at, ry, y, w, h, s}`; `taliLampion` memakai `from`, `to`, `n` |
| `trees` | `{type, at, h}`; `grass: {n, area}` atau `false` |
| `water` | `{rect: [x0,z0,x1,z1], y, color}` |
| `far` | `{type: [...], n, z}` latar jauh; dunia di belakang kamera terisi sendiri |
| `theme` | `{motif: [lambang], words: [KATA], colors: [warna]}`: benang merah cerita. Diulang mesin di papan, poster, kain, dagangan, dan dinding kamar. Lihat `kosakata lambang` |
| `sign` | pada satu isi `build`: `{text, icon}` papan nama bangunan |
| `folk` | `{id, at, to, carry, phase, ry, h, hat, hair, color, apron, idle}`; tanpa `to` ia berdiri bekerja. `carry`: `true` atau daftar barang. `hat`: `caping`, `kain`, atau `""` |
| `scatter` | `false` mematikan kerikil dan semak otomatis di luar jalan dan plaza |
| `room` | untuk `dalam`: `{w, d, h, wall, panel` (warna papan bawah)`, decor` (`false` = tanpa gambar tempel)`, openings: [{id, wall: belakang/kiri/kanan/depan, type: jendela/pintu, x, w, h, y, open` (pintu terbuka)`, curtain` (`false` = tanpa tirai)`}]}`. Kamera selalu di dalam ruang |
| `points` | titik bernama `[x,y,z]` untuk `at`, `to`, dan sasaran pandang |

Perabot pengisi (`goods` = daftar dari `kosakata barang`):

| `type` | Medan |
|---|---|
| `gerai` | `w d goods text icon color` lapak beratap kain; pedagangnya warga di `folk` |
| `gerobak` | `goods text icon` |
| `tumpuk`, `keranjang` | `goods n spread` / `goods n r tall`; pakai `y` untuk menaruh di atas meja |
| `gantung` | `from to n sag goods` barang di tali |
| `umbul` | `from to n sag` bendera segitiga |
| `papanNama`, `panji` | `w h text icon color`, `post: true` = bertiang, `y` = tinggi tengah |
| `poster` | `w h icon text i` (`i` mengganti rancangan) |
| `tikar`, `gambarLantai`, `taplak` | `w d icon color`; taplak juga `h drop`. Naikkan titik benda di atas taplak 0,008 m |
| `perahu` | `w sail icon goods`, `y` setinggi air |
| `serpih` | `n r kind`: `kain`, `kertas`, `jerami`, `daun`, `serbuk` |

Beri tinggi nyata pada titik di atas meja (`y` = tinggi meja). Taruh titik benda paling jauh sekitar 0,25 m dari tepi.

## episode.json

`lead`, `rule`, `setup`, `change`, `proof`, `question` wajib dan pendek. `light`: satu nama, atau `[{at, use}]`; pergantian berlaku mulai shot pertama sesudah `at`, bukan memudar di tengah shot. `weather`: `{wind, rain, fog, dust, wet, fireflies, petals, gusts: [{at, for, k}]}`.

| Daftar | Medan |
|---|---|
| `beats` | `id at why show on`; `show`: tempat, pelaku, benda, reaksi, akibat, hubungan |
| `cast` | `id char at yaw feel look`; `yaw` 0 menghadap kamera bawaan, 180 membelakangi |
| `props` | `id type`, lalu `at` (diam) atau `in`, `hand`, `carry` (dipegang), `state` |
| `actions` | `who do at` dan medan aksi (lihat `kosakata aksi`); `for` = lama |
| `lines` | `id who at text feel to` |
| `sounds` | `at play from gain until`; bunyi kontak dan langkah dibuat sendiri |
| `music` | `at until mood gain` |
| `crowd` | `at do to who`; `do`: `lihat`, `sorak`, `kaget`, `kerja`. Tanpa `who` semua warga ikut, masing-masing telat sedikit |
| `machines` | `id at for turns` untuk menara berkincir |
| `titles` | `at for text sub` |
| `continuity` | `rev`, `in` (kanon yang dipakai), `delta` (yang berubah) |

Yang diurus mesin: `take`, `put`, `give`, `touch`, dan `work` membuat tokoh berjalan mendekat, menunduk, menjangkau, dan menoleh. Frame `at` adalah saat **kontak**, jadi sisakan waktu sebelumnya. Bila kurang, `cek` menyebut jumlah frame yang dibutuhkan.

### shots

| Medan | Isi |
|---|---|
| `size` | sangat-lebar, lebar, penuh, sedang, dekat, sangat-dekat, sisip |
| `on` | id tokoh, benda, atau titik; boleh daftar |
| `az` | sudut kamera **relatif terhadap arah hadap subjek**: 0 dari depan, 90 samping, 180 punggung. Kosongkan agar dicarikan |
| `el` | derajat; positif dari atas, negatif dari bawah |
| `move` | kunci, dorong, tarik, truk, krane, orbit, ikut, geser, genggam; `amount` bila perlu |
| `why` | informasi baru yang didapat penonton |
| `focus`, `pos`, `lens`, `roll` | pilihan lanjutan; `pos: [x,y]` menggeser subjek dalam bingkai |
| `exact`, `behind` | `exact: true` memaksa sudut walau tertutup; `behind: true` bila punggung memang disengaja |
| `cam` | `{from, to, look, lookTo, fov}` letak kamera penuh, hanya bila perlu |

Titik awal bingkai dikunci di awal shot, lalu bergerak. Subjek yang berjalan jauh memakai `ikut`.
