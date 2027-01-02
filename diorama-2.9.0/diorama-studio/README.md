# Diorama Studio 2.9.0

Film pendek bergaya diorama kain dan kertas: boneka potongan berjahit, dunia yang terbuka dari lipatan, lensa miniatur. Dirender dari Three.js lewat Node, tanpa browser.

Portrait, 60 sampai 70 detik, ucapan dan subtitle bahasa Inggris. Identitas seri: dongeng dan legenda dunia, dunia kertas dan kain yang terbuka dari lipatan. Inggris, portrait, 60 sampai 70 detik. Yang tetap: bahan kerajinan, lipatan pembuka, narator. Yang selalu baru: tokoh, tempat, lawan, cara menang.

## Memasang

Node 22, 24, atau 26. Di Ubuntu atau Debian:

```
apt-get install -y ffmpeg xvfb libgl1-mesa-dri libglx-mesa0 python3-numpy python3-pil
npm ci
node mutu/siap.mjs
```

`siap.mjs` cuma memeriksa: tidak memasang dan tidak mengunduh apa pun. Baris terakhirnya `SIAP` atau `BELUM SIAP` beserta yang kurang. 
## Alur produksi

`S` adalah slug film: huruf kecil, angka, dan tanda hubung.

| | Perintah | Selesai kalau |
|---|---|---|
| 1 | `node mutu/mutu.mjs mulai S`, lalu isi `seri-mutu/S/episode.json` | cerita, riset, pembuka, akhir, semua ucapan tertulis |
| 2 | `node mutu/mutu.mjs naskah S`, `setuju S naskah "..."` | NASKAH LOLOS, kutipan sumbernya cocok, disetujui |
| 3 | simpan naskah utuh, `node tools/baru.mjs ...`, isi riset dan tabel `SHOT` ([references/dasar.md](references/dasar.md)) | berkas film siap diisi |
| 4 | `node tools/cek.mjs --scene S` | `BERHENTI`: bentuk naskahnya lolos |
| 5 | rancang tokoh, set, dan aksi dari naskah, `node tools/cek.mjs --scene S --tahap gambar` | `BERHENTI`: angkanya lolos |
| 6 | `node tools/lembar.mjs --scene S --per-shot 2 --size 270x480`, buka gambarnya | cerita terbaca dari gambarnya tanpa naskah |
| 7 | `node mutu/mutu.mjs lihat S out/lembar.png`, buka semua halaman yang disebutnya, isi `nilai.json`, `nilai S`, `setuju S gambar "..."` | NILAI LOLOS. Master memerlukan persetujuan naskah dan gambar |
| 8 | rekam suara, `tools/suara.py`, `tools/audio.mjs`, `tools/bunyi.mjs`, dengarkan campurannya | tidak ada shot bisu tanpa alasan, sudah didengar: `setuju S suara "..."` |
| 9 | master di Actions (`render-diorama`) atau `node tools/cicil.mjs --scene S --format portrait --wav out/S-mix.wav` | SELESAI |
| 10 | `node mutu/mutu.mjs kirim S out/S/S.mp4` | KIRIM LOLOS, `setuju S master "..."` |
| 11 | `putusan S lolos` atau `tolak "..."`, isi `postmortem.json`, `tutup S` | pelajarannya tercatat, film berikutnya boleh mulai |

`node mutu/mutu.mjs status` mencetak keadaan tiap film. `node mutu/mutu.mjs laporan S` mencetak tabel yang sudah dan belum selesai untuk satu film.

## Panduan

| Untuk | Berkas |
|---|---|
| mengisi `episode.json` | [mutu/ISIAN.md](mutu/ISIAN.md) dan [mutu/PELAJARAN.md](mutu/PELAJARAN.md) |
| menulis film | [references/dasar.md](references/dasar.md) dan daftar berkas di dalamnya |
| angka batas mana pun | `node tools/angka.mjs`, langsung dari mesinnya |
| rancangan set, tokoh, aksi | `references/set.md`, `references/tokoh.md`, `references/aksi.md` |
| menilai gambar | [mutu/MENILAI.md](mutu/MENILAI.md) |
| merekam | [mutu/SUARA.md](mutu/SUARA.md) |
| render master | [mutu/RENDER-AWAN.md](mutu/RENDER-AWAN.md) |
| menyerahkan | [mutu/TAYANG.md](mutu/TAYANG.md) |

## Sifat paket

- Tidak ada film contoh. Film yang terlalu mirip film lain ditolak, juga kalau cuma warnanya yang berbeda.
- Render master terkunci sampai naskah dan gambarnya dinilai dan dicatat disetujui. Film yang berubah sesudahnya dinilai ulang.
- `mutu/segel.json` berisi sidik berkas mesin. Mesin yang berbeda dari isi paket disebut di `laporan`.
- Film sebelumnya ditutup dulu sebelum film baru dimulai.
- Yang sama antarfilm: identitas seri, suara tokoh tetap, bentuk layar, durasi. Tokoh lain, tempat, lawan, dan cara berakhir dirancang per film.

## Istilah

- **Lembar**: satu gambar berisi banyak potongan film, untuk dilihat sekaligus.
- **Master**: video final 1080x1920. **Ringan**: salinannya di bawah 16 MB untuk dikirim lewat chat.
- **Lantai mutu**: skor terendah yang boleh dirender. Naik mengikuti penilaian pembuat film.
- **Kunci**: penahan render master sampai gambarnya dinilai dan filmnya tidak berubah lagi.
- **Slug**: nama pendek film di semua perintah.
- **Shot**: satu baris di tabel `SHOT`. **Take**: beberapa shot menerus di satu tempat.
- **Lebur**: pindah tempat dengan dua gambar bercampur sebentar.
