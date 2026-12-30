# Suara, render, dan biaya

## Suara

`suara` membuat empat jalur (suara, efek, suasana, musik) dan `campuran.wav`, sekitar -16 LUFS dengan puncak di bawah -1 dBTP. Tanpa rekaman, dialog menjadi gumaman sintetis dan laporan berstatus `PREVIEW_VO_PENDING`. Gambar tetap bisa dikerjakan. Episode `release` menolak suara sementara.

Rekaman asli: taruh `seri/<S>/episodes/<E>/audio/selected/<id dialog>.wav`, dan `<id>.json` berisi `{"duration": detik, "words": [...]}` bila ada. Waktu dialog ikut durasinya.

## Subtitle dan judul

Ditumpuk saat `cuplik` dan `rakit`, bukan digambar ke frame. Ganti rupa cukup `rakit` lagi, frame tidak diulang. `--teks paper` mencoba rupa lain, `--teks mati` menghilangkan dialog tertulis. Huruf dibuat dari kode, jadi tidak perlu memasang fon. Butuh Chrome, sama seperti `render`.

## Render

- Lokal: `render`, lalu `rakit`. Bawaan 720x1280, 12 sampel. `--k 1.5` menghasilkan 1080x1920.
- Banyak mesin: `render --shard 3/40`. Tiap bagian hanya mengerjakan rentangnya. Kumpulkan isi `out/<S>/<E>/frame/`, lalu `rakit`.
- GitHub Actions: salin [templat/github/render-lampion.yml](../templat/github/render-lampion.yml) ke `.github/workflows/` pada repositori yang akarnya folder ini. Memakai kuota pemilik repositori, jadi minta izin dulu.
- Render dari satu episode harus memakai jenis mesin yang sama. Kartu grafis berbeda menghasilkan piksel yang sedikit berbeda.

## Mesin tanpa kartu grafis

Tambahkan `--gl swangle`. Lebih lambat. Lihat angka terukur di [BATASAN.md](BATASAN.md).
