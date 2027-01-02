# Aksi, rute, dan tatapan

Dipakai sesudah naskah disetujui dan sebelum menulis `episode.json`.

## Dari misi menjadi film

1. Satu kalimat: apa yang Arsy pertaruhkan. Satu bukti visual bahwa waktunya menipis.
2. Jenis rute lahir dari yang dilindungi. Barang rapuh memaksa pelan, mengejar orang memaksa jalan pintas, menolong orang memaksa memilih.
3. Gambar peta tiap set: pintu masuk, pintu keluar, penanda yang dikenali lagi, rintangan yang bergerak, benda yang berubah karena pilihan Arsy.
4. Bawa satu bukti dari set lama ke set baru, dan jaga arah layar.
5. Hapus rintangannya secara mental. Kalau gerak Arsy tetap sama, rintangannya cuma hiasan.

Ganti warna, arah kamera, atau nama tidak membuat tempat baru. Arsy menilai, kadang salah, lalu memperbaiki keputusannya sendiri. Lucunya dari taktik dan akibatnya.

## Gerak

`engine/motion/lintasan.js`: panjang dalam meter, waktu dalam detik. Koordinatnya dari permukaan set milik.

```js
const r = lintasan(titikAwal, [{ move: 'sprint', to: titikA }, { move: 'hurdle', to: titikB, top: tinggiPalang }, { move: 'rem' }], { hadap })
const cam = ikuti(r, { offset, aim, lead: .1, ukuran: 'sedang' })   // pasang di lakon.kamera.lacak sebelum adegan()
S.aktor('anak', { aksi: r, fokus: (t) => (t < batas ? sasaran : null) })
S.info.hentak = r.contacts.filter((c) => c.kuat > .55)
```

`gap` dan `hurdle` memakai loncat, `drop` jatuh, `step` jalan. `r.cues` waktu lokal, `r.contacts` untuk bunyi langkah dan mendarat, `r.response(t)` berisi `p`, `age`, `energy` untuk menggerakkan benda yang tersenggol.

Tidak ada pendeteksi tabrakan dan panjat dinding otomatis. Palang, pijakan, dan kontak tangan penulis letakkan, lalu periksa kakinya sebelum, saat, dan sesudah. Kamera `ikuti` tidak mengenal tembok.

Tunjukkan jarak sebelum lompat, tumpuan, puncak, benturan, pulih. Variasikan mendekat, menjauh, menyilang, naik, berhenti.

## Tatapan

`fokus: 'ibu'` atau fungsi yang mengembalikan posisi dunia. Mata pindah dulu, baru badan. Sasaran di belakang: putar badan. Perlihatkan sebab, garis pandang, reaksi. Di dua tokoh, `mutual` cuma kalau kedua wajah terlihat.

## misi.json

`episodes/S/misi.json`. Semua id shot dan rig harus yang benar-benar ada.

| Isian | Wajib | Isi |
|---|---|---|
| `hero` | ya | rig Arsy, biasanya `kuas-arsy` |
| `route` | ya | minimal tiga `{ shot, challenge, decision, result, bekas }` yang benar-benar berbeda. `bekas`: yang berubah di tempat itu karena aksi ini dan tetap terlihat sesudahnya, minimal tiga kata |
| `gaze` | ya | `{ shot, actor, target, mutual? }`; sasaran benda: `"titik"` |
| `puncak` | ya, film 40 detik ke atas | id shot titik balik. Wajah Arsy dan akibatnya harus terlihat di sana |
| `sepi` | tidak | `{ "namaSet": "kenapa memang tidak ada orang, minimal enam kata" }` |
| `kembar` | tidak | `{ "rigA+rigB": "kenapa memang mirip, minimal enam kata" }` |
| `polos` | tidak | `{ "idShot": "kenapa latar shot ini memang polos, minimal enam kata" }` |
| `calm` | tidak | shot tanpa gerak, ucapan, atau tatapan. Cuma menghemat waktu animatic. Ragu: kosongkan |

## Yang diukur sebelum render

| Hal | Batas |
|---|---|
| Durasi | 60 sampai 70 detik |
| Set aktif | minimal 3, masing-masing 2 detik; satu set paling banyak 70% |
| Jenis aksi selain diam dan jalan | minimal 3 |
| Wajah pembicara | terlihat minimal setengah ucapannya; kepala 10% atau badan 35% tinggi layar |
| Shot yang isinya punggung Arsy | paling banyak 25% |
| Beda badan dua tokoh | minimal 3 dari tinggi, gemuk, kepala, rambut, pakaian, umur |
| Irama | tidak ada empat shot berurutan yang sama panjang |
| Puncak | badan Arsy minimal 35% layar, minimal 1,5 detik |
| Kedalaman set | minimal 3 lapis dan tepi terlihat 0,26 |
| Tatapan terdaftar | seperempat detik berturut-turut, meleset paling banyak 10 derajat |

Angka awal, belum dikalibrasi penonton. Hindari menggeser koordinat sedikit demi angkanya.

## Jatah

`direct`, `rute`, dan `siap` gratis. Yang menggambar: 20 putaran per film (pratinjau satu shot dihitung seperempat) dan 5400 detik. Gangguan Chrome atau disk tidak dihitung; tiga kali berturut-turut berhenti supaya mesinnya dibetulkan. Mengulang tanpa mengubah apa pun ditolak.

`python tools/produksi.py S pratinjau s020,s050` cuma menggambar shot itu. Hindari menilai tempo dari gambar diam.
