# Cahaya, warna, transisi, dan dunia hidup

Semuanya di `engine/cahaya.js`, `engine/dunia.js`, `engine/pindah.js`. Semuanya fungsi waktu, dan mati kalau tidak dipanggil. Tulis dulu `emosi` dan `warna` di KARTU, baru pilih cahayanya: cahaya menjawab "apa yang dirasakan", bukan "apa yang indah".

## 1. Suasana

```js
const look = suasana(sty.looks, 'bulan');                              // turunan look gaya, jadi bahan tetap sama
const lebih = suasana(sty.looks, 'fajar', { hangat: 0.2, kabut: 1.3, vig: 0.5 });
```

`ubah`: `hangat` -1..1, `pudar` 0..1, `terang` (pengali), `kontras` (tambahan), `kabut` (pengali), ditambah field look apa pun. Nama yang salah ditolak.

| Suasana | Artinya di cerita | Hati-hati |
|---|---|---|
| fajar | harapan yang masih rapuh | jangan untuk kemenangan penuh, pakai siang |
| siang | keadaan biasa, aman | |
| terik | gerah, tidak ada tempat sembunyi | putih mudah terbakar, cek `terang.mjs` |
| mendung | ragu, menunggu | datar; beri satu benda berwarna hangat |
| hujan | sedih yang ditahan | tambah guratan hujan, bukan warnanya saja |
| senja, emas | waktu hampir habis; bahagia yang akan berakhir | emas paling banyak satu tempat per film |
| malam | sendiri, rahasia | wajib ada satu lampu beralasan |
| bulan | jujur dan dingin | latar dan tokoh terpisah oleh `rim` |
| malam-api | berkumpul, hangat di tengah gelap | apinya harus terlihat atau terdengar |
| salju | sunyi, jarak antarorang | baju tokoh jangan putih |
| hutan | tersesat, diawasi | paling hidup dengan `gobo('daun')` |
| gua | mencari ke dalam diri | sumber cahaya dari lubang atau yang dipegang |
| badai | kehilangan kendali | angin ikut dikeraskan |
| kenangan | masa lalu yang dipercantik | masuk dan keluar dengan jelas |
| mimpi | aturan dunia tidak berlaku | jangan dipakai hanya supaya indah |
| duka | sesudah kehilangan | sebentar; warna kembali saat tokoh memilih |
| ancaman | yang jahat sudah masuk | simpan sampai ancamannya benar-benar dekat |

Warna kulit dan baju tokoh dijaga mesin (`even`), jadi suasana terutama mengubah dunia di sekitar tokoh.

## 2. Naskah warna

```js
const warna = naskahWarna([[0, suasana(L, 'siang')], [6, suasana(L, 'mendung')], [31, suasana(L, 'badai'), 2.5], [58, suasana(L, 'fajar')]]);
look: warna(t)
```

Look tercapai penuh di detiknya. Tanpa angka ketiga, warna merambat sejak kunci sebelumnya. Dengan angka ketiga, warna tertahan lalu berubah selama sekian detik. Untuk tempat yang suasananya berbeda-beda, geser dengan emosi dan berikan look tempatnya:

```js
const warna = naskahWarna([[0, (d) => d], [12, (d) => rasa(d, 'takut')], [50, (d) => rasa(d, 'lega')]]);
look: warna(t, suasana(L, 'hutan'))
```

`rasa`: tenang, gembira, hangat, kagum, rindu, sepi, sedih, tegang, takut, marah, lega. Argumen ketiga 0..1 = kadarnya.

- Tiga sampai lima kunci untuk film 60 sampai 70 detik. Tiap kunci menunjuk satu perubahan nasib di ALUR.
- Warna akhir jangan sama persis dengan warna awal, kecuali ceritanya memang tentang tidak berubah.
- Satu warna disimpan: warna taruhan (misalnya jingga lentera) tidak dipakai di tempat lain.

## 3. Sumber cahaya

Tiap lampu harus bisa ditunjuk asalnya di gambar. Hasilnya langsung untuk `lamps`:

```js
lamps: lampu(lentera(t, { at: [0.75, 1.2, 0.5] }), pantul({ wajah: [0, 2.3, 0.5], warna: '#8fc0ff' }), bulan({ pada: [0, 1.5, 0], sisi: -1 }), jendela(t, { at: [2.4, 0.9, -2.4] }), api(t, { at: [1.3, 0, 1] }))
```

- `api` dua lampu berkedip, `lentera` hampir tenang, `jendela` punya `nyala` 0..1 dan `hadap: [x, z]`, `bulan` memisahkan tokoh dari latar.
- `pantul` membuat tokoh terasa ada di tempatnya: salju `#8fc0ff`, tanah kering `#e09a5a`, daun `#a8c860`. `dari`: bawah, kiri, kanan. Satu saja, `kuat` di bawah 1,5.
- Mesin punya 8 lampu. Beri `utama: true` pada lampu yang membawa cerita: ia tidak pernah tersisih. Selebihnya yang ditulis lebih dulu, kecuali ada yang dua kali lebih kuat. `terang.mjs` menyebut yang tersisih.

## 4. Gobo dan berkas

```js
gobo: gobo('daun', { t, skala: 5, kuat: 0.75, wajah: 0.6, pusat: [0, 0, 0] })   // field studio.render
const b = berkas(kit, { at: [-2.6, 6.6, -1.4], ke: [0.9, 0, 0], lebar: [0.9, 3.2] }); scene.add(b); b.userData.set(t, 1);
```

- Gobo: daun, ranting, pinus, awan, kisi, jeruji, jendela. `skala` = lebar satu pola. `wajah` 0..1 melindungi tokoh dari bayangannya. Pola dipaku ke dunia, jadi tidak ikut kamera.
- `jendela` hanya sekali: di luar petaknya semua gelap, dan `pusat` menentukan jatuhnya.
- Gobo hanya memotong cahaya utama. Di look yang `key`-nya lemah (malam, gua) hampir tidak terlihat; pakai `bulan` atau `emas`.
- Berkas adalah kain tipis yang menambah terang. Asalnya harus masuk akal (celah atap, jendela, sela pohon). Satu per tempat, `kuat` 0,3 sampai 0,6, jangan lewat di depan mata tokoh.

## 5. Fokus dan kabur gerak

- Pindah fokus hanya kalau perhatian berpindah: yang dilihat tokoh, atau yang belum dia lihat. Gerakkan `fokus` 0,3 sampai 0,5 detik.
- `motion` bawaannya mati. Dua cara:
  - Kamera mengibas: `motion: { dulu: jejakKamera(cam, camera(t - 1 / 30, i)), kuat: 0.5 }` di `studio.render`. Tokoh yang bergerak sendiri tidak ikut kabur.
  - Benturan: `perekat({ ..., motion: { kapan: (t) => t > 24 && t < 24.3, sub: 3 } })` merata-ratakan 3 gambar, tokoh ikut kabur. Biayanya kali 3.
- Tidak dipakai untuk kamera pelan, wajah yang sedang bicara, atau seluruh film.

## 6. Pindah tempat

Bawaan tetap `lebur` 0,5 detik. Jenis berbahan hanya kalau bahannya punya arti, paling banyak dua per film. Lama 0,5 sampai 0,8 detik, bawaan 0,7. Kedua sisi tetap bergerak dan subtitle tetap utuh.

| Jenis | Pakai saat | Opsi (kolom kelima) |
|---|---|---|
| `lebur` | hampir selalu | |
| `potong` | kejutan, paling banyak dua | |
| `kain` | babak ditutup, waktu melompat, ada yang disembunyikan | `arah` gerak kain: kanan, kiri, atas, bawah; `warna`; `aksen`; `seed` |
| `sobek` | janji putus, dunia lama hancur, kebohongan terbongkar | `arah`: tegak, datar; `miring`; `seed` |
| `bentuk` | dua benda serupa punya hubungan (bulan jadi lentera) | `dari` dan `ke` wajib; `rupa`: bulat, kotak, nyala; `warna`: tiga warna kertas; `seed` |

```js
export const PINDAH = [
  [12, 'kain', 'tirai panggung menutup malam pertama', 0.7, { arah: 'kiri', warna: '#7d3f4a' }],
  [31, 'sobek', 'surat perjanjian sobek', 0.7],
  [44, 'bentuk', 'bulan menjadi lentera', 0.7, { dari: (t) => lingkar(camera(t, 2), [1.2, 5, -8], 0.6, 9 / 16), ke: (t) => lingkar(camera(t, 3), [0.75, 0.9, 0.5], 0.2, 9 / 16), rupa: 'bulat' }]];
```

`dari` dan `ke` = `[x, y, jari]`: x dan y 0..1, **y dari bawah layar**, jari dalam bagian tinggi layar. `lingkar(view, titik, jari dunia, lebar / tinggi)` menghitungnya dari kamera.

Jangan memakai jenis berbahan di dalam satu tempat, di tengah kalimat paling berat, atau hanya karena lebur terasa biasa. `sobek` tidak dipakai untuk kabar baik.

## 7. Dunia hidup

```js
const depan = latarDepan(kit, scene, 'ranting', { sisi: 'kiri', salju: true });          // ranting, dahan, rumput, kusen, tirai
depan.userData.set(cam, t, { jaga: [[0, 2.35, 0.5]], k: 1 });                             // sesudah kamera ditata
const orang = kerumunan(kit, scene, { orang: [{ at: [-2, -1], kegiatan: 'sapu' }, { at: [2, -1.4], kegiatan: 'jaga', topi: 'kerudung' }], reaksi: [{ t: 2.7, jenis: 'kaget', ke: [0, -8] }] });
orang.set(t);
const salju = jatuhan(kit, scene, { n: 45, jenis: 'salju' }); salju(t, 1); tiup(t, pohon, { kuat: 0.8 });
```

- `latarDepan` menyingkir sendiri dari kepala di `jaga`. Maksudnya: siapa yang mengintip, atau tempat apa yang mengurung. `kusen` dan `tirai` = kita melihat dari dalam. Tidak dipakai saat pembuka lipatan kertas atau close-up yang sudah penuh.
- Kegiatan: diam, bincang, pikul, sapu, belah, jaga, hangat. Reaksi: kaget, lihat, mundur, bubar, sorak, tunduk. `ke` = arah kejadian, `lama` = detik sampai kembali bekerja (tanpa itu bertahan).
- Tiap warga terlambat 0,05 sampai 0,45 detik dan kuatnya beda. Tiga sampai enam orang sudah terasa ramai di portrait. Warga kartu tidak bicara dan tidak didekati kamera; yang punya kalimat memakai `tokoh()`.
- Satu `angin` untuk semua benda. Ubah `kuat` bersama-sama kalau badai datang.

## 8. Periksa

`node tools/terang.mjs --scene X` menegur wajah gelap, terbakar, atau menyatu dengan latar, per shot. Buka gambarnya sebelum mengubah apa pun. Urutan obatnya: pindahkan latar (kabur, gelap), beri `rim` atau `bulan`, baru tambah lampu.
