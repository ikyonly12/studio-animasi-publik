# Melatih mata: menilai still dan memperbaikinya

Kerjakan setiap kali selesai membuat lembar gambar. **Buka gambarnya**, jangan menilai dari kode. Kalau alatmu tidak bisa membuka gambar, katakan ke pengguna dan minta dia melihat; jangan mengaku sudah memeriksa.

## Putaran periksa

1. `node tools/lembar.mjs --scene X --per-shot 3` lalu buka hasilnya.
2. Tulis daftar cacat dengan detiknya, urut dari yang terbesar: cerita, wajah, bentuk, detail. Betulkan tiga sampai lima yang **teratas** dalam satu sunting.
3. Perbaiki tiga sampai enam teratas sekaligus, render ulang hanya detik yang berubah, buka lagi.
4. Kerjakan tiga putaran, lalu berhenti. Kalau sisanya cuma detail, laporkan ke pengguna; jangan dikejar. Kalau cerita atau wajah masih cacat sesudah tiga putaran, tunjukkan gambarnya dan tanya.

Kalau satu hal gagal dua kali dengan cara yang sama, ganti pendekatan (pindahkan kamera, ganti pose), jangan menggeser angka lagi.

## Yang harus selalu lolos

- **Wajah:** mata terbaca, tidak tertutup tangan, senjata, rambut, butiran, atau subtitle. `node tools/bingkai.mjs --scene X` mencari yang terpotong tepi.
- **Dua tokoh di portrait:** kelemahan yang paling sering berulang di film kita. Wajah keduanya utuh, celah di antara mereka berisi benda yang diperebutkan. Kalau tidak muat, mundur (jarak 8,5 sampai 10), tumpuk depan-belakang, atau taruh yang satu lebih tinggi. Jangan memotong tokoh utama.
- **Tangan** benar-benar menyentuh bendanya, dan bendanya di depan badan tapi di belakang jari.
- **Kaki** menapak dengan bayangan kontak.
- **Kedalaman terbaca:** biasanya tiga lapis (kabur di depan, subjek tajam, latar pudar). Ruang lapang tanpa benda depan sah kalau yang disampaikan justru luasnya.
- **Mata langsung sampai ke benda yang menentukan**, di ukuran ponsel dan tanpa teks. Caranya bebas: paling terang, siluet gelap di latar terang, satu-satunya yang bergerak, atau ruang kosong di sekelilingnya.

## Cacat yang pernah terjadi, sebab, dan obatnya

| Terlihat | Sebab | Obat |
|---|---|---|
| lengan terlipat menutupi wajah sendiri | siku menekuk ke dalam saat tangan diangkat | turunkan atau jauhkan `to` dari bahu; boneka lama tanpa `umur`: balik tanda `bend` |
| kepala tokoh rebah keluar layar | `root.rotation.z` memutar di kaki | geser `at` sejauh kira-kira tinggi kepala ke arah lawan |
| senjata melintang di muka | sudut benda searah wajah | miringkan ke luar badan, ingat positif = ke kiri |
| ledakan kapas menutupi mata | titik lahir butiran di depan wajah | lahirkan di sendi, z di belakang kepala |
| gelembung atau hujan jadi garis hitam | siluet dan garis tepi aktif di benda tipis | `line: false, lip: false, burn: 0`, `sil: 0` |
| kepingan salju atau hujan raksasa | terlalu dekat kamera | batasi z paling dekat 3 satuan dari kamera |
| benda besar terlihat buram kotak-kotak | `ppu` terlalu kecil untuk jarak itu | naikkan `ppu` ke 110 sampai 200 untuk yang didekati |
| kostum atau benda kedua tidak pernah muncul | dua ruas bernama sama memakai tekstur pertama | nama unik per boneka |
| tokoh tampak belakang tapi perutnya terlihat | lapis depan masih menyala | buat lapis punggung sendiri |
| semuanya cokelat, tokoh tenggelam | tidak ada jarak terang antara subjek dan latar | gelapkan latar, beri `rim`, satu lampu dekat wajah |
| pose loncat satu frame | siku melewati titik balik | `peredam`, atau beri 0,3 detik; cari dengan `tools/lonjak.py` |
| langit atau tanah berwarna beda di garis cakrawala saat pembuka | dua pudaran tidak serempak | samakan `pudar` lantai dengan langit |

## Tatapan dan kedip

Dikerjakan `tatap` dan `kedip` di `engine/akting.js`. Yang perlu diputuskan penulis hanya ke mana dan kapan.

- Mata sampai dalam 2 sampai 3 frame, kepala menyusul, badan terakhir. Mata yang bergeser pelan terlihat seperti mesin.
- Pindahkan tatapan **sebelum** bergerak atau bicara, sekitar 0,2 sampai 0,4 detik. Di situlah penonton melihat tokoh berpikir.
- `{ lirik: true }` untuk niat yang disembunyikan: hanya pupil yang pindah, kepala diam. Paling jauh `x` 0,27.
- Sasaran di belakang tokoh dilihat lewat bahu. Kalau hampir tepat di belakang, tentukan bahunya dengan `{ sisi: 1 }` atau `{ sisi: -1 }`.
- Boneka lentur atau anak: isi `tatap: { kunci, mataY: b.ukur().kepala[1] / tinggi }`. Tanpa itu garis pandangnya memakai tinggi boneka lama.
- Menoleh lebih dari 25 derajat otomatis berkedip. Isi `hindari: [[a, b]]` (detik film) saat wajah harus terbaca penuh: keputusan, ancaman pertama kali terlihat, kalimat puncak.
- Pendengar menatap pembicara dan menjawab lewat alis (otomatis dari UCAP). Jangan biarkan pendengar menatap kamera.

Periksa di still: putih mata masih ada di kedua sisi pupil kecuali sedang melirik, dan garis pandang sampai ke wajah atau benda yang dimaksud.

## Standar "cakep" rumah ini

Bandingkan stillmu dengan `scenes/beowulf.js` di detik 6,6 (ibu di belakang bukit), 24 (lengan robek), 50,9 (pedang), dan `scenes/kerangka.js` di detik 1,2 (rumah bangkit) dengan ukuran yang sama. Tanya: apakah punyaku sekaya itu di tepi, bayangan, dan kedalaman? Kalau kalah, sebutkan kalah di mana, baru perbaiki.

- Setiap permukaan besar punya sesuatu: jahitan, tambalan, urat kayu, lipatan. Setiap permukaan kecil polos.
- Bentuk dibuat dari siluet yang bisa dikenali sebagai bayangan hitam.
- Monster boleh menakutkan lewat ukuran, mata, dan gigi, tetap terbuat dari kain dan tambalan. Tidak ada darah.
