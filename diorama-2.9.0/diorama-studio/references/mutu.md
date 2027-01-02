# Mutu: yang membuat film terasa hidup

Ukuran ini diambil dari film yang dinilai pembuat film paling bagus dan dari yang dinilai jelek. Ini ukuran, bukan resep: cara mencapainya harus datang dari naskah.

| Yang dicari | Ukurannya | Alatnya |
|---|---|---|
| tempat yang lain bentuk dan rasanya | tiga atau lebih, tidak ada yang di atas separuh durasi | `rancang()`, `references/set.md` |
| badan yang melakukan sesuatu | minimal 45% durasi | `SHOT.aksi`, `references/aksi.md` |
| yang menghalangi tampak di layar | minimal 30% shot | `lawan: true` |
| dunia berubah karena kejadian | minimal tiga kali di depan mata | `SHOT.dunia` |
| keadaan tokoh terburuk terlihat di badannya | sekali, sebelum titik balik | aksi yang cocok dengan naskah |
| kedalaman | tiap tempat punya depan, tengah, jauh, dari kamera filmnya | `jalur`, `undak`, `tools/kedalaman.mjs` |
| orang yang tidak tertukar | beda di minimal 5 dari 8 segi | `references/tokoh.md`, `tools/tokoh.mjs` |
| sebab yang terlihat | tiap sambungan punya bukti | `tools/sebab.mjs --gambar` |
| satu benda kecil dari awal sampai akhir | muncul lagi dengan arti baru | `benda: { NAMA: 'taruhan' }` |
| wajah besar di saat memutuskan | minimal 10% durasi | `reaksi`, `ukuran: 'dekat'` |

## Penyakit yang sudah pernah terjadi

| Penyakit | Obat |
|---|---|
| kamera selalu lurus, satu lensa, satu tinggi | `serong`, `lensa`, `sudut` dari perasaan shot itu |
| orang berdiri bicara di satu tempat | kembali ke kata kerja naskah |
| wajah terpotong atau tertutup tangan, benda, subtitle | `bingkai.mjs`; geser `letak`, kecilkan benda |
| lawan gelap dan menyatu dengan dinding | warna badan beda dari latar; `terang.mjs` |
| banyak potongan keras | `lebur` dengan letak dan ukuran tokoh yang sama |
| satu orang selalu di kiri dan lawannya di kanan | tukar `letak` waktu kuasanya berpindah |
| semua orang satu cetakan, ganti warna | rancang bersamaan dari riset: `references/tokoh.md` |
| tempat seperti layar panggung rata | `jalur`, `undak`, benda yang saling menutup: `references/set.md` |
| shot terasa seperti potongan acak | mulai shot dari bekas kejadian sebelumnya; isi bukti di `sebab` |
| cerita daerah dengan rumah dan baju dari mana saja | kembali ke `X.riset.md`, segi `tempat` dan `busana` |
| bug baru ketahuan di video | `tools/praproduksi.mjs --tahap gambar` sebelum render pertama |
| penutup yang diam | shot terakhir juga punya gerak atau perubahan dunia |
| gambar rapi, tapi bisa dipakai di cerita mana pun | kembali ke `references/dari-naskah.md`, langkah 3 |

## Menilai film sendiri

1. `node tools/lembar.mjs --scene X --per-shot 2 --size 270x480`, buka, **tutup teksnya**. Ceritakan filmnya dari gambar saja, lalu bandingkan dengan naskah.
2. Tunjuk tiap tempat: benda apa yang cuma mungkin ada di sini? Temuan riset mana yang terlihat?
3. Siapa yang sedang berkuasa di tiap gambar? Kalau jawabannya sama terus, kuasanya belum pernah pindah.
4. `node tools/cicil.mjs --scene X --size 270x480`, lalu tonton geraknya. Gambar diam yang rapi bisa jadi film yang membosankan.
5. Tulis tiga hal terlemah beserta detiknya. Betulkan dalam satu sunting.
