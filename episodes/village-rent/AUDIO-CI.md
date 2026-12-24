# Audio di repo publik

`audio/selected/*.wav` di repo ini adalah placeholder SENYAP berdurasi
persis sama dengan take asli, plus `*.json` gerak mulutnya. Keduanya perlu
agar gerbang `tools/siap.mjs` di GitHub Actions menghitung sidik shot yang
sama dengan pratinjau lokal (durasi baris + gerak mulut menentukan gambar).
Suara asli tidak diunggah ke repo publik; mix final dirakit lokal
(`--rakit`) memakai take asli di mesin produksi.
