# Studio animasi

Membuat episode animasi 3D pendek dari satu berkas `episode.json`. Bisa dipakai dengan asisten AI apa pun.

## Cara pakai

- **Paling mudah:** lampirkan ZIP ini dan `PROMPT-MUSE.md` ke asistenmu, lalu tulis ide ceritanya. Berkas itu berlaku untuk asisten mana pun.
- **Asisten chat biasa:** unggah `PROMPT.md`, ceritakan episodemu, simpan JSON yang ditulisnya, lalu jalankan dua perintah di bagian akhir berkas itu.
- **Asisten dengan akses berkas dan terminal:** buka folder ini dan minta asisten membaca `SKILL.md`.

Pada asisten chat biasa, videonya dibuat di komputermu, bukan di dalam chat.

## Yang harus terpasang

| Program | Versi yang pernah dipakai |
|---|---|
| Node.js | 24 atau 25. Versi lain belum dicoba |
| Python | 3.11 |
| FFmpeg dan ffprobe | 9.0, harus bisa dipanggil dari terminal |
| Chrome, Chromium, atau Edge | Dicari otomatis; bila tidak ketemu, isi `CHROME_PATH` |

## Pasang

    npm ci
    pip install -r requirements.txt

## Coba

    node tools/direct.mjs --episode uji-netral
    node tools/pratinjau.mjs --episode uji-netral
    node tools/animatic.mjs --episode uji-netral

Hasilnya di `out/style-02/animatic/r001/`.

Untuk memastikan pemasangannya benar, jalankan semua uji (sekitar satu menit):

    node tools/uji.mjs

## Render final

    node tools/render.mjs --episode uji-netral --lokal 1

Merender di komputer sendiri dan bisa dilanjutkan bila terhenti. Untuk hasil cepat dan kasar, tambahkan `--mutu draf`.

## Pakai suara sendiri

    python -m engine.audio.rekaman --episode <id> --baris l01 --berkas jalur/suara.wav
    node tools/direct.mjs --episode <id>

Lama shot dan gerak mulut mengikuti rekaman itu. Rekamannya tetap di komputermu dan tidak ikut Git.

## Variabel lingkungan

| Nama | Guna |
|---|---|
| `CHROME_PATH` | Jalur lengkap ke Chrome, Chromium, atau Edge |
| `GL` | `swangle` untuk komputer tanpa GPU |
| `PYTHON` | Nama atau jalur program Python |

## Yang sudah dan belum diuji

Paket ini sudah diekstrak ke folder kosong, dipasang dengan `npm ci`, lulus semua uji, dan menghasilkan video di dua tempat: Windows 11 dengan GPU Intel, dan Linux tanpa GPU (`GL=swangle`). Di Windows, pustaka Python-nya sudah terpasang sebelumnya; di Linux dipasang dari nol.

Belum dicoba: macOS, dan percobaan langsung oleh LLM selain Claude. Suara baru diukur, belum dinilai dengan telinga.

Remotion gratis untuk perorangan dan perusahaan kecil, tetapi perusahaan yang lebih besar perlu lisensi. Periksa ketentuannya sebelum pemakaian komersial.
