# Mutu: yang membuat film terasa hidup

Ukuran ini diambil dari film yang dinilai pengguna paling bagus dan dari yang dinilai jelek. Ini ukuran, bukan resep: cara mencapainya harus datang dari naskahmu.

| Yang dicari | Ukurannya | Alatnya |
|---|---|---|
| tempat yang lain bentuk dan rasanya | tiga atau lebih, tidak ada yang di atas separuh durasi | `rancang()`, `references/set.md` |
| badan yang melakukan sesuatu | minimal 45% durasi | `SHOT.aksi`, `references/aksi.md` |
| yang menghalangi tampak di layar | minimal 30% shot | `lawan: true` |
| dunia berubah karena kejadian | minimal tiga kali di depan mata | `SHOT.dunia` |
| keadaan tokoh terburuk terlihat di badannya | sekali, sebelum titik balik | aksi yang cocok dengan naskah |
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
| penutup yang diam | shot terakhir juga punya gerak atau perubahan dunia |
| gambar rapi, tapi bisa dipakai di cerita mana pun | kembali ke `references/dari-naskah.md`, langkah 3 |

## Menilai filmmu sendiri

1. `node tools/lembar.mjs --scene X --per-shot 2 --size 270x480`, buka, **tutup teksnya**. Ceritakan filmnya dari gambar saja, lalu bandingkan dengan naskah.
2. Tunjuk tiap tempat: benda apa yang cuma mungkin ada di sini?
3. Siapa yang sedang berkuasa di tiap gambar? Kalau jawabannya sama terus, kuasanya belum pernah pindah.
4. `node tools/cicil.mjs --scene X --size 270x480`, lalu tonton geraknya. Gambar diam yang rapi bisa jadi film yang membosankan.
5. Tulis tiga hal terlemah beserta detiknya. Betulkan dalam satu sunting.
