# Dasar

## Yang tetap dan yang berubah

| Tetap di semua episode | Dibuat baru tiap episode |
|---|---|
| Garis, bahan, arsiran, dua tampilan cahaya | Tempat, denah, perabot, properti |
| Wajah, tubuh, dan sifat Arsy | Misi, masalah, dan pemeran pendamping |
| Cara gerak yang lentur dan berberat | Blocking, akting, gestur kunci |
| Mutu kontak tangan dan kaki | Kamera, ritme potongan, transisi |
| Aturan suara dan gerbang mutu | Musik (`score`), efek, suasana |

Kemampuan yang belum ada **ditambahkan ke mesin**, bukan dihindari dengan mengubah cerita diam-diam. Cara menambah: bagian akhir [docs/ADEGAN-DARI-NOL.md](ADEGAN-DARI-NOL.md).

## Sebelum menulis kode adegan, jawab ini

1. Apa yang terlihat saat tiap kalimat diucapkan? Tangan siapa, menyentuh apa, siapa yang bereaksi?
2. Tempat apa yang membuat masalahnya lebih sulit atau lebih lucu? Dari mana orang masuk, ke mana keluar?
3. Benda mana yang berubah keadaan antara awal dan akhir?
4. Dari mana cahaya datang, dan apa artinya bagi cerita?
5. Apa yang hidup di latar tanpa merebut perhatian?
6. Kamera mana yang memberi informasi yang belum diketahui penonton?

Bila dua episode berurutan punya jawaban yang mirip, ulangi dari nomor 2.

## Aturan gambar dan sambungan

- **Overlay transisi hanya saat ganti set.** Di set yang sama, atau bila geraknya bersambung (match on action), selalu potong langsung. Mesin menolak yang lain.
- Satu gerak boleh dilihat beberapa kamera memakai `from: "continue"`.
- Kamera diam adalah bawaan. Kamera bergerak hanya bila tokoh atau informasi menuntutnya.
- Muka tokoh yang bereaksi harus terbaca. Benda depan hanya di tepi layar.
- Tokoh yang berbicara, bereaksi, dan memegang benda dibuktikan di gambar diam, bukan dianggap benar karena kodenya ada.
