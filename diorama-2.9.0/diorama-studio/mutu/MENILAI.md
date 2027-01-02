# Penilaian gambar

Pemeriksa angka cuma tahu yang bisa dihitung. Film yang lolos semuanya masih bisa membosankan, membingungkan, atau jelek. Karena itu render master memerlukan `nilai.json`.

## Urutannya

1. `lihat <slug> lembar.jpg` memecah lembar menjadi beberapa halaman di `seri-mutu/<slug>/halaman/` dan mencetak pertanyaannya. Gambar besar dikecilkan oleh banyak penampil, jadi yang dinilai halamannya.
2. Tiap halaman punya kode lima angka di kakinya, diisikan ke `kode_halaman`. Gunanya memastikan semua halaman terbuka.
3. `cerita_dari_gambar` berisi apa yang terjadi dari gambar saja, tanpa naskah dan subtitle, lalu dibandingkan dengan `satu_kalimat`.
4. Tiap pertanyaan mendapat skor, detik, dan yang terlihat di detik itu.
5. Tiap `detail_wajib` dijawab terbaca atau tidak, beserta detiknya.
6. `terlemah` berisi tiga cacat terburuk. Putaran berikutnya menanyakan keadaan ketiganya.
7. Film yang berubah membuat nilainya gugur.

## Arti angka

| Skor | Artinya |
|---|---|
| 9 sampai 10 | Orang asing berhenti menggulir karena ini. Perlu dua bukti. Jarang |
| 8 | Jelas, kuat, tidak ada yang perlu dijelaskan |
| 7 | Terbaca, tetapi biasa |
| 6 | Terbaca kalau diperhatikan. Penonton yang menggulir melewatkannya |
| 5 ke bawah | Salah baca, tertutup, kosong, atau patah |

Nilai pertama yang jujur biasanya 60 sampai 70. Semua butir 8 biasanya berarti lembarnya belum dilihat teliti.

## Contoh cacat bernilai 5 ke bawah

- Orang bicara, yang terlihat belakang kepalanya, atau mukanya tertutup benda.
- Tokoh pembuka sekecil semut di tengah pemandangan, padahal masalahnya ada di mukanya.
- Kampung, pasar, atau kota tanpa satu orang pun selain tokoh utama.
- Semua orang satu badan, cuma ganti warna baju dan rambut.
- Narasi menyebut delapan, gambarnya gerombolan gelap yang tidak bisa dihitung.
- Makhluk "tertidur" dengan mata terbuka.
- Pukulan dibalas reaksi, padahal tangannya tidak sampai.
- Monster, senjata, dan aksi dari film sebelumnya muncul lagi dengan warna lain.
- Babak akhir berlama-lama sesudah masalahnya selesai.
- Ruangan dengan dinding, lantai, meja, dan tidak ada apa-apa lagi.
- Judul atau subtitle menjanjikan kejadian yang tidak pernah terlihat.

## Lantai mutu

Lantai awal 72 adalah tebakan. `putusan <slug> lolos` atau `tolak` mencatat penilaian pembuat film. Lolos di atas lantai menaikkan lantai, dan ditolak pada skor tinggi juga menaikkannya.
