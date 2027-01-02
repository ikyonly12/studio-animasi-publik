# Isian episode.json

Satu berkas per film: `seri-mutu/<slug>/episode.json`, dibuat oleh `mulai` dan diperiksa oleh `naskah`.

| Isian | Isinya | Yang ditolak atau lemah |
|---|---|---|
| `judul` | nama film di seri | sama dengan episode lain |
| `satu_kalimat` | siapa, mau apa, terhalang apa, apa yang berubah | tema atau pesan moral |
| `cerita_nyata` | `true` untuk dongeng, legenda, sejarah; `false` untuk karangan sendiri | |
| `sumber` | minimal dua `{"fakta","asal","kutipan"}`. Fakta = yang terlihat di film. Asal = alamat halaman (minimal satu) atau judul buku. Kutipan = minimal 6 kata persis dari halaman itu | ringkasan umum |
| `sering_salah` | versi keliru yang banyak beredar | kosong |
| `hook.suara` | kalimat pertama yang terdengar, paling banyak 14 kata | perkenalan |
| `hook.gambar` | yang terlihat di detik 0 sampai 2: siapa, sebesar apa, sedang apa | pemandangan |
| `tokoh_mau` | keinginan yang bisa difoto | perasaan |
| `halangan` | siapa atau apa yang melawan, dan dengan cara apa | nasib buruk |
| `akhir_berubah` | beda gambar terakhir dengan gambar pertama | "ia bahagia" |
| `detail_wajib` | 1 sampai 6 `{"apa","kapan"}`: jumlah, benda, tanda, atau perubahan yang menentukan cerita | daftar semua benda |
| `ucapan` | semua kalimat yang terdengar, urut: `{"siapa","teks","cara"}`. Inggris lisan, satu napas, paling banyak 22 kata | kalimat yang menceritakan gambar |
| `suara` | nama tokoh ke suaranya, tiap orang beda | dua orang satu suara |
| `suara_tetap` | tokoh yang suaranya sama di seluruh seri | semua orang |
| `lafal` | nama asing ke bunyinya dalam ejaan Inggris | kosong |
| `berkas` | berkas atau folder sumber film ini, dari akar paket | berkas mesin |
| `tayang` | lihat [TAYANG.md](TAYANG.md) | |
| `kanal` | pembeda film ini dari film lain di kanal, lihat [KANAL.md](KANAL.md) | situasi, pembuka, atau akhir yang berulang |

## Sumber cerita

Dongeng, legenda, dan sejarah memakai dua sumber yang tidak saling menyalin, satu sedekat mungkin dengan teks tertua. Yang berguna dicatat: urutan kejadian, nama, jumlah, benda, tempat, pakaian, akhir yang asli, dan satu hal yang hampir selalu salah di versi populer. Dari situ lahir tempat, wujud lawan, cara menang, dan warna.

`naskah` membuka tiap alamat dan mencari kutipannya. Halaman yang tidak ada atau kutipan yang tidak ditemukan ditolak. Halaman yang tidak bisa dibuka ditandai "belum terbukti".

## Jumlah kata

`naskah` menghitungnya. Naskah yang terlalu panjang tidak tertolong di belakang: suara yang dipercepat terdengar panik. Yang pertama dibuang adalah kalimat yang sudah terlihat di gambar.
