# Bentuk cerita dan sumbernya

Buka satu bagian saja di tahap cerita, kalau legendanya tidak pas dengan pola "what if", atau filmnya terasa mirip film sebelumnya.

## Pilih bentuknya dari legendanya

Jangan semua legenda dijadikan "berkorban lalu diberi hadiah". Pilih satu:

| Bentuk | Pertanyaan yang dipegang penonton | Gambar dan akhirnya |
|---|---|---|
| asal-usul | kenapa bekas ini ada sampai sekarang? | bekasnya terlihat di awal; saat terciptanya terlihat utuh |
| tragedi | kapan terakhir kali dia masih bisa memilih lain? | kembali ke tempat yang dulu bisa ia masuki. Tidak dihibur paksa |
| si cerdik | apa yang dipercaya lawan, dan salah di mana? | petunjuknya terlihat lawan juga; kepercayaannya yang menjatuhkannya |
| pencarian | apa yang berubah di dirinya di tiap tempat? | yang didapat di tempat lama dipakai di tempat baru |
| tabu | apa arti larangan itu bagi orang kampungnya? | larangannya terlihat sebagai kebiasaan sebelum dilanggar. Jangan mengarang kutukan |
| timbal balik | siapa yang kena akibat yang tidak ia duga? | ikuti jejak pemberiannya, termasuk kalau balasannya tidak adil |

`andai`, `harga`, dan `balasan` di `CERITA0` tetap diisi, dengan arti menurut bentuknya. Di tragedi, `balasan` adalah gambar yang menutup pintu yang tadinya terbuka.

**Taruhan tidak harus berbunyi "what if".** "Gerda's best friend has forgotten how to love her" sudah taruhan. Tunjuk kalimatnya:
`buktiTaruhan: { kutipan: 'forgotten how to love her', risiko: 'Gerda kehilangan Kai selamanya' }`.
Alat memeriksa kutipan dan waktunya. Apakah pendengar menangkap risikonya, itu dinilai orang.

**Menyimpang dengan sengaja** boleh, kalau pengguna setuju: `meta.sengaja = { ulang: 'alasannya' }` untuk sebab yang berulang seperti pantun, `{ taruhan: 'alasannya' }` untuk misteri yang taruhannya dibuka belakangan. Alat selalu mencetaknya lagi. Cerita yang memang satu tempat: `meta.tempo = 'pelan'`, jangan menambah tempat kosong.

## Catatan sumber

Tulis sebagai komentar di atas `CERITA0`, tiga baris:

1. **Sumber**: judul, versi, dan yang benar-benar dibaca. Tidak sempat riset: tulis "belum diverifikasi".
2. **Dipilih**: versi mana dan kenapa, kalau sumbernya berbeda.
3. **Tambahan**: yang kamu karang. Sebutkan ke pengguna. Moral atau kutukan baru termasuk tambahan.

## Siapa yang bercerita

Pilih satu dan jangan berganti di tengah: **orang kampung** (tahu kebiasaan, bisa salah menebak niat), **serba tahu** (boleh memberi kabar yang belum dilihat tokoh), atau **saksi** (membedakan yang ia lihat dari yang ia dengar).

## Menguji sebelum menggambar

- **Buang sebabnya.** Untuk tiap shot: kalau `sebab`-nya dihapus, apakah shot sesudahnya berubah? Kalau tidak, sebabnya karangan.
- **Lipatan pembuka ikut masalahnya.** Yang bangkit pertama atau terakhir adalah yang mengancam atau yang hilang, dan berbeda di tiap film.
- **Panggung tenang di puncak.** Tidak ada dunia yang bergerak besar saat kebenaran terlihat.
- **Subtitle dan judul tidak mendahului** nama atau jawaban yang baru diungkap narator nanti.
- **Coba dua cara untuk momen terpenting**, papan kasar saja, lalu pilih. Sebutkan kapan pilihan yang kalah akan lebih baik.
- **Bandingkan dengan film sebelumnya** tanpa nama dan tempat. Kalau ringkasannya sama, ganti sebab titik baliknya.

Tanya orang yang belum tahu ceritanya, sebelum menjelaskan apa pun:

1. Apa yang terancam?
2. Kenapa tokohnya harus ke tempat berikutnya?
3. Di bagian mana terasa melompat, atau terlalu diterangkan?

Jawaban model sendiri bukan pengganti. Kalau belum ada penonton, tulis "belum diuji ke orang".
