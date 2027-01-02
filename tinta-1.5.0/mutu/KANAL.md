# Menjaga kanal tetap boleh menghasilkan

YouTube dan Facebook menilai seluruh kanal, bukan satu film. AI dan animasi lewat kode boleh. Yang kehilangan monetisasi adalah kanal yang filmnya terasa dari satu cetakan, atau mengandalkan kaget dan sedih tanpa cerita.

## Yang diperiksa YouTube

Tema utama, video terbanyak ditonton, video terbaru, porsi terbesar waktu tonton, judul, sampul, keterangan, dan halaman About.

| Masalah | Ciri di film cerita | Yang menangkapnya |
|---|---|---|
| konten generik atau berulang | tokoh mengalami situasi sama dengan akhir sama, judul satu rangka, beda cuma di permukaan | `naskah` membandingkan `kanal` dengan 20 film terakhir |
| konten tidak memuaskan atau mengganggu | kekerasan atau kehilangan berulang tanpa cerita utuh, adegan tidak bersambung, judul memancing kaget | `kanal.alasan_kejam`, pemeriksaan judul, nilai `cerita_terbaca` |
| produksi massal (Facebook) | posting banyak dari satu rumus tanpa masukan kreatif sendiri | `node mutu/kanal.mjs audit` |

## Isian `kanal` di episode.json

| Isian | Isinya |
|---|---|
| `situasi` | yang dialami tokoh dari awal sampai akhir, tanpa nama dan tempat. Dua film yang kalimatnya bisa ditukar berarti satu film |
| `penonton_dapat` | yang dibawa pulang penonton dan tidak ada di video lain: versi asli yang jarang diceritakan, sudut pandang baru, kebiasaan yang dijelaskan |
| `pembuka` | `pertanyaan`, `larangan`, `tindakan`, `akibat`, `penemuan`, `percakapan`, `janji` |
| `selesai` | `akal`, `kekuatan`, `pengorbanan`, `pengakuan`, `kerja sama`, `melepas`, `kabur`, `kalah`, `tukar` |
| `nada` | `tegang`, `hangat`, `lucu`, `sedih`, `misteri`, `kagum` |
| `alasan_kejam` | diisi kalau ada kematian atau kekerasan: apa yang berubah di cerita karenanya |

Pembuka, cara selesai, dan nada tidak boleh sama tiga film berturut-turut. Kekerasan paling banyak dua dari lima film.

Catatan kanalnya satu berkas untuk semua gaya: `kanal-video.json` di sebelah folder paket. Paket yang ditaruh bersebelahan saling melihat. Tempat lain dipakai lewat `KANAL=/jalur/kanal-video.json`. Film masuk waktu naskahnya disetujui, dan keluar kalau gagal atau ditolak.

## Gaya ini

Tokoh tetap boleh: seri dengan tokoh yang sama di tiap episode disebut contoh yang diterima. Yang harus berubah adalah misi, akibat, dan apa yang dipelajari Arsy.

## Kanal yang sudah berjalan

```
node mutu/kanal.mjs audit daftar.csv
```

Isinya satu baris per video: `2027-01-31,Judul videonya`. Alat ini mencari judul yang berangka sama, judul yang memancing kaget, dan hari yang terlalu padat. Isi videonya tetap ditonton.

## Label dan sumber

- Animasi yang jelas tidak nyata tidak wajib diberi label AI di YouTube. Adegan yang tampak nyata, orang sungguhan, dan musik AI yang jadi fokus utama wajib.
- Keterangan menyebut asal ceritanya: "based on ..." atau "original story".
- Halaman About menyebut siapa pembuatnya dan bagian mana yang dikerjakan sendiri.

Lolos pemeriksa ini tidak menjamin monetisasi. Keputusannya di YouTube dan Facebook.
