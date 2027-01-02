# Bunyi dan musik

Bunyi ditulis dari cerita, bukan ditempel di akhir. Musik berganti karena ceritanya berganti.

## Urutan kerja
1. Tulis `CUE` dan `MUSIC` di berkas adegan, sesudah `ADEGAN` dan `NASKAH`.
2. `node tools/bunyi.mjs --scene X` : lembar bunyi per shot, tanpa render. Isi semua yang BISU, atau tulis alasannya dengan `sunyi`.
3. `node tools/audio.mjs --scene X --vo out/X-vo.wav` : keluar `X-dialog`, `efek`, `foley`, `suasana`, `musik`, `mix` (.wav) dan `X-bunyi.json`.
4. `python3 tools/dengar.py --scene X --wav out/X-mix.wav --ukur` : tenggelam, berulang, hening yang tidak direncanakan. `python3 tools/lubang.py --scene X --file FILM.mp4` : lubang di sambungan.
5. Minta manusia mendengarkan. Semua angka di sini mengukur, tidak ada yang menilai enak.

## CUE
```js
export const CUE = [
  { t: 0, bunyi: 'angin', keras: 0.5, lama: 6.5, ekor: 1, sebab: 'desa di musim dingin' },
  { t: 2.45, bunyi: 'geram', keras: 0.9, jarak: 'jauh', pan: 0.2, sebab: 'serigala bangkit' },
  { t: 5, sunyi: 'pintu bergerak tanpa bunyi, dia hanya membayangkan', lama: 0.5 }];
export const RUANG = { balai: 'aula' };   // kalau tebakan dari nama tempat salah
```
| Bidang | Isi | Bawaan |
|---|---|---|
| `t` | detik saat **kontak**, bukan saat gerak dimulai | wajib |
| `keras` | 0 sampai 1,2. Langkah 0,3-0,5; benda 0,5-0,7; pukulan cerita 0,9 | 0,7 |
| `jarak` | `dekat` (juga `menempel`), `sedang`, `jauh`: lebih pelan, gelap, sempit, bergema | dekat |
| `ruang` | `luar` `hutan` `kamar` `aula` `gua` `kering` | ruang shot itu |
| `stem` | `efek` `foley` `suasana` | dari nama bunyi |
| `lama`, `masuk`, `ekor` | untuk suasana: badan, naik, dan sisa yang menyeberangi pindah tempat | -, 0,6, 0,9 |
| `dahulu` | bunyi mendahului `t` sekian detik | 0 |
| `pan` | -1 kiri, 1 kanan | 0 |
| `sebab` | alasan dari cerita | ditagih |

- **Menyeberang tempat**: mulai suasana tempat baru 0,3 sampai 0,7 detik sebelum gambarnya, beri `ekor` pada tempat lama.
- **Di dalam rumah**: `hujan`, `angin`, `ombak`, `jangkrik`, `camar`, dan apa pun yang ditulis `ruang: 'luar'` otomatis terdengar lewat dinding selama shotnya di `kamar` atau `aula`.
- **Kontak dari gerakan**: ekspor `KONTAK` atau `kontak()` berisi `[{ t, bunyi, keras, x }]`, atau pakai `--kontak` sekali (membuka studio, membaca `film.kontak()`, menyimpan `out/X-kontak.json` untuk panggilan berikutnya; hapus kalau gerakan berubah). Kontak mengalah pada CUE bernama sama dan pada `sunyi`.
- `EVENTS` lama tetap jalan, tanpa ruang. Boleh dipakai bersama CUE.

Bunyi yang ada: jalankan dengan nama asal, daftarnya dicetak. Dari rekaman: `langkah` `langkah-batu` `langkah-kayu` `langkah-basah` `mendarat-batu` `mendarat-air` `jatuh-badan` `kain-kibar` `kain-sambar` `genggam` `pintu-kayu` `korek-nyala` `desir-udara` `desir-cepat` `desir-besar` `cakar-kucing` `kucing-ngeong` `guntur` `hujan` `angin`. Dari rumus: `geram` `raung` `sorak` `gumam` `camar` `langkah-salju` `lentera` `derit` `lonceng` `jangkrik` `nyala` `napas` `kartu` `sobek` `gelombang-kertas` `detak` `kelip` dan lainnya. Bunyi khayal dan kertas cukup dari rumus; benda nyata utamakan rekaman. Versi berganti sendiri. Lisensi: `assets/bunyi/SUMBER.md`.

## MUSIC gaya `skor`
```js
export const MUSIC = { gaya: 'skor', from: 0, to: 64, tema: 'runa', bagian: [
  { a: 0, b: 9, suasana: 'hangat', energi: [0.25, 0.4], tema: 'buka', kenapa: 'desa masih punya cahaya' },
  { a: 9, b: 20, suasana: 'mencekam', energi: [0.35, 0.6], kenapa: 'serigala datang' }],
  aksen: [[19.4, 'hentak', 'cakar menghantam pintu']], hening: [[18.6, 19.4]] };
```
- `tema`: nama tokoh. Nama yang sama selalu memberi lagu yang sama. Bisa ditulis sendiri: `{ buka, tanya, jawab }`, tiap bagian daftar birama `[[derajat, ketuk], ...]`.
- `bagian`: ganti di kejadian, tidak harus di pergantian shot. `kenapa` berisi alasan cerita. Boleh menimpa `tempo`, `lagu`, `alat`. Alat: `felt_piano` `harp` `marimba` `pizzicato` `celesta` `upright_bass` `string_pad`.
- `suasana`: hangat riang penasaran jahil kejar tegang mencekam cemas melayang sepi haru duka megah lega.
- `tema` per bagian: `buka` (terbuka), `potong` (putus), `tanya` (menggantung), `jawab`, `utuh`, `tidak`. Simpan `utuh` sampai masalahnya selesai. Tanpa diisi, mesin memilih menurut letaknya.
- `aksen` `[detik, jenis, sebab, { kuat, lama }?]`: `hentak` `naik` (memuncak tepat di detiknya) `henti` `mekar` `lega` `jenaka` `turun` `gantung`. Tempo dilenturkan supaya aksen jatuh di ketukan pertama.
- `hening`: musik diam, bunyi tempat tetap ada. Lagu diam sendiri selama orang bicara.

Aturan sutradara: energi punya satu puncak. Paling banyak satu aksen per 1,6 detik. Tidak ada bagian di atas 14 detik. Diam 0,5 sampai 1 detik sebelum atau sesudah kejadian terbesar. Lucu: musik berhenti dulu, leluconnya menyusul. Haru: alat dikurangi.

**Kapan TIDAK dipakai**: kalau pembuat film memberi musik sendiri, kosongkan `MUSIC`. Gaya `perang` dan petikan (tanpa `gaya`) hanya untuk film lama; polanya berulang. Pada `perang`, `ketuk: [[a, b]]` menentukan bagian `hangat` yang tetap memakai drum.

## Membaca hasil
| Tulisan | Arti | Tindakan |
|---|---|---|
| `diangkat` | tadinya tertutup musik, sudah dinaikkan (paling banyak 8 dB) atau musiknya ditundukkan sebentar | biarkan |
| `tenggelam` | masih tertutup sesudah semua itu | turunkan energi musik di situ, atau buang bunyinya |
| `mengalahKeDialog` | dikecilkan karena ada orang bicara | geser ke jeda kalimat kalau pukulannya penting |
| `diturunkanDemiPuncak` | puncaknya memaksa limiter | biasanya dua pukulan bertumpuk; pisahkan 0,15 detik |
| `limiterPersen` di atas 10 | campuran padat | kurangi bunyi keras yang berbarengan |

Sasaran bawaan -14 LUFS dan puncak sejati di bawah -1 dBTP sesudah AAC. Kalau limiter harus menekan lebih dari 6 dB, sasarannya diturunkan sendiri (paling jauh 2 LU) dan dilaporkan.
