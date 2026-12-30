# Film Lampion

Sistem produksi film pendek 3D bergaya Orang Lampion. Episode ditulis sebagai data, gambar dan bunyi dibuat dari kode. Panduan agen: [SKILL.md](SKILL.md). Prompt siap tempel: [PROMPT-MUSE.md](PROMPT-MUSE.md). Yang berubah dari 1.0: [docs/PERUBAHAN.md](docs/PERUBAHAN.md).

![Contoh gambar dari tiga seri uji](contoh/papan.jpg)

## Kebutuhan

- Node.js 24 atau lebih baru, Python 3.11 atau lebih baru, FFmpeg di PATH
- Chrome, Edge, atau Chromium. Bila tidak ditemukan, isi `CHROME_PATH`
- RAM 4 GB cukup bila tidak ada pekerjaan berat lain

```
npm ci
pip install -r requirements.txt
npm test
```

## Percobaan pertama

```
node tools/film.mjs seri-baru --seri nama-seri
node tools/film.mjs baru --seri nama-seri --episode e01
node tools/film.mjs cek --seri nama-seri --episode e01
```

`cek` menyebut medan yang masih kosong. Untuk melihat mesin bekerja tanpa menulis apa pun, pakai bahan tes:

```
node tools/film.mjs papan --seri payung --episode uji-10 --akar tests/seri-uji
node tools/film.mjs cuplik --seri payung --episode uji-10 --akar tests/seri-uji --dari 0 --sampai 240
```

## Susunan

| Folder | Isi | Diubah saat membuat episode |
|---|---|---|
| `seri/<seri>/profile.json` | janji, aturan, tokoh, tempat | ya |
| `seri/<seri>/episodes/<ep>/episode.json` | satu episode | ya |
| `seri/<seri>/state.json` | kanon, hanya lewat perintah `kanon` | tidak langsung |
| `out/<seri>/<ep>/` | semua hasil, aman dibuat ulang | tidak |
| `engine/` | mesin, tidak mengenal nama seri apa pun | tidak |
| `tests/seri-uji/` | bahan tes, bukan templat cerita | tidak |

Three.js berlisensi MIT. Semua tokoh, tempat, dan bunyi dibuat dari kode.
