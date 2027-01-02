# Tinta Hidup Arsy 1.5.0

Episode animasi tegak "Tinta Hidup" dengan tokoh tetap Arsy, seluruhnya dari kode dan dirender dengan Remotion.

Portrait, 60 sampai 70 detik, ucapan dan subtitle bahasa Inggris. Identitas seri: petualangan Arsy, anak yang tintanya bisa hidup, dilihat orang ketiga. Inggris, portrait, 60 sampai 70 detik. Yang tetap: Arsy dan garis tinta. Yang selalu baru: misi, set, pemeran lain, akibat.

## Memasang

Node 22 atau lebih baru. Di Ubuntu atau Debian:

```
apt-get install -y ffmpeg libnss3 python3-numpy python3-scipy python3-opencv python3-soundfile python3-pil
npm ci
node mutu/siap.mjs
```

`siap.mjs` cuma memeriksa: tidak memasang dan tidak mengunduh apa pun. Baris terakhirnya `SIAP` atau `BELUM SIAP` beserta yang kurang. Chromium datang dari paket npm `@sparticuz/chromium`. Browser lain dipakai lewat variabel `CHROME` atau `CHROME_PATH`. Di sistem tanpa apt, modul Python ada di `requirements.txt`.

## Alur produksi

`S` adalah slug film: huruf kecil, angka, dan tanda hubung.

| | Perintah | Selesai kalau |
|---|---|---|
| 1 | `node mutu/mutu.mjs mulai S`, lalu isi `seri-mutu/S/episode.json` | cerita, riset, pembuka, akhir, semua ucapan tertulis |
| 2 | `node mutu/mutu.mjs naskah S`, `setuju S naskah "..."` | NASKAH LOLOS, kutipan sumbernya cocok, disetujui |
| 3 | `node tools/bedah_naskah.mjs --episode S --naskah naskah.txt`, isi `pembedahan.json` ([docs/BEDAH-NASKAH.md](docs/BEDAH-NASKAH.md)) | tiap kalimat punya bukti gambar dan motivasi yang cuma cocok untuk kalimat itu |
| 4 | bangun set dari kosong: `node tools/adegan_baru.mjs --id TEMPAT --episode S` ([docs/ADEGAN-DARI-NOL.md](docs/ADEGAN-DARI-NOL.md)) | tiga set berbeda, berlapis, ada yang hidup di dalamnya |
| 5 | tulis `episode.json` dan `misi.json` ([docs/AKSI.md](docs/AKSI.md)), `python tools/produksi.py S direct` | gratis, ulangi sampai bersih |
| 6 | `python tools/produksi.py S pratinjau`, buka lembarnya | tidak ada wajah tertutup, tokoh kembar, atau set kosong |
| 7 | `node mutu/mutu.mjs lihat S LEMBAR` (jalur lembarnya dicetak langkah 6), buka semua halaman yang disebutnya, isi `nilai.json`, `nilai S`, `setuju S gambar "..."` | NILAI LOLOS. Master memerlukan persetujuan naskah dan gambar |
| 8 | rekam dan impor suara ([docs/AUDIO.md](docs/AUDIO.md)), `python tools/produksi.py S animatic`, tonton, lalu `node mutu/video.mjs` ke berkas animatic-nya dan `node mutu/dengar.mjs` ke suaranya ([mutu/CEK-VIDEO.md](mutu/CEK-VIDEO.md)) | semua temuannya sudah dilihat, tiap kalimat terdengar; gerak dan suaranya sudah dilihat dan didengar: `setuju S suara "..."` |
| 9 | `python tools/produksi.py S siap`, lalu master: `node tools/render.mjs --episode S --kirim 1` (Actions) atau `--lokal 1` | `qc_master.py` lulus |
| 10 | `node mutu/mutu.mjs kirim S master.mp4` | KIRIM LOLOS, `setuju S master "..."` |
| 11 | `putusan S lolos` atau `tolak "..."`, isi `postmortem.json`, `tutup S` | pelajarannya tercatat, film berikutnya boleh mulai |

`node mutu/mutu.mjs status` mencetak keadaan tiap film. `node mutu/mutu.mjs laporan S` mencetak tabel yang sudah dan belum selesai untuk satu film.

## Panduan

| Untuk | Berkas |
|---|---|
| mengisi `episode.json` | [mutu/ISIAN.md](mutu/ISIAN.md) dan [mutu/PELAJARAN.md](mutu/PELAJARAN.md) |
| mencari ide | [docs/CERITA.md](docs/CERITA.md) |
| membangun set dan gerak | [docs/GAYA.md](docs/GAYA.md), [docs/AKSI.md](docs/AKSI.md), [docs/API.md](docs/API.md) |
| tokoh baru | [docs/TOKOH.md](docs/TOKOH.md) |
| kamera dan potongan | [docs/SUTRADARA.md](docs/SUTRADARA.md) |
| ada yang gagal | [docs/MASALAH.md](docs/MASALAH.md) |
| menilai gambar | [mutu/MENILAI.md](mutu/MENILAI.md) |
| cek gambar dan suara, mengubah satu angka | [mutu/CEK-VIDEO.md](mutu/CEK-VIDEO.md) |
| menjaga kanal tetap boleh menghasilkan di YouTube dan Facebook | [mutu/KANAL.md](mutu/KANAL.md) |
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
- **Rig**: badan tokoh di mesin, namanya `kuas-` ditambah nama tokohnya.
- **Rute**: urutan hambatan yang dilewati Arsy di `misi.json`.

## Isi folder

| Folder | Isi | Boleh dipakai di episode? |
|---|---|---|
| `engine/` | perender, rig, gerak, sutradara, suara | ya, dan boleh diperluas |
| `styles/style-03/` | palet, cahaya, warna tokoh | ya |
| `assets/shared/bunyi/` | efek dan nada alat musik | ya |
| `tools/` | perintah produksi dan pemeriksaan | ya |
| `scenes/uji-mesin/` | acuan mesin | **tidak**, ditolak mesin |
| `scenes/<lain>/` | adegan yang penulis buat | ya, untuk episodenya |
| `contoh/lembar/` | wajah dan badan Arsy, untuk menjaga ia tetap sama | dibandingkan, bukan disalin |
| `mutu/` | naskah, nilai mata, suara, kirim, pelajaran | ya |
| `docs/`, `tests/` | panduan dan uji | - |

## Batas yang diketahui

- Tidak ada mesin suara manusia di paket ini. Suara diimpor dari berkas; tanpa itu dipakai dengungan pengganti.
- Gerak mulut adalah perkiraan dari ejaan atau kamus bunyi, bukan penyelarasan fonem.
- Diuji di Windows 11 dan Linux. macOS belum.
- GitHub Actions: lihat [docs/BATASAN.md](docs/BATASAN.md).
- Mesin memeriksa kecocokan data dan cacat yang terukur. Lucu, haru, dan indah tetap dinilai manusia.

Daftar lengkap: [docs/BATASAN.md](docs/BATASAN.md). Lisensi: [LICENSES.md](LICENSES.md).
