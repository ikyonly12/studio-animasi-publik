# Tokoh: tidak ada dua orang yang sama

Penyakit yang pernah terjadi: semua orang di film punya kepala, badan, dan potongan baju yang sama, cuma warnanya berganti. Sekarang itu **ditolak**. Dua tokoh di satu film harus beda di minimal **5 dari 8 segi**, dan badannya wajib beda. Terhadap tokoh film lain di `scenes/`, minimal 4. Warna tidak dihitung.

Delapan seginya: badan, umur, muka, hidung dan mata, rambut, baju, bawahan dan alas kaki, tambahan.

## Mulai dari hidupnya, bukan dari daftar pilihan

Jawab tertulis untuk tiap tokoh, memakai temuan di `X.riset.md`:

1. Kerjanya apa, dan badannya jadi bagaimana karena itu? (punggung, lengan, kulit, cara berdiri)
2. Makannya cukup tidak? Umurnya terlihat di mana?
3. Bajunya dijahit siapa, dari apa, sudah berapa tahun? Apa yang robek, ditambal, atau kebesaran?
4. Apa yang selalu dia bawa di badannya?
5. Kalau berdiri berjejer sebagai bayangan hitam, apa yang membedakannya dari yang lain?

Lalu letakkan semua tokoh di satu baris dan lihat sekaligus. Merancang satu per satu hampir selalu berakhir mirip.

## Isiannya

Semua boleh kosong, angka 1 = biasa. Isi yang punya alasan; mengisi semuanya dengan angka tengah sama saja dengan tidak merancang.

| Isian | Kunci dan batasnya |
|---|---|
| `umur`, `sosok` | anak remaja dewasa lansia; feminin maskulin netral |
| `raga` | `tungkai` (panjang kaki) 0,68 sampai 1,35; `batang` 0,82–1,22; `bahu` 0,72–1,4; `tebal` 0,75–1,5; `kepala` 0,84–1,16; `leher` 0,5–2,4; `perut` 0–1 |
| `wajah` | `lebar` 0,84–1,18; `panjang` 0,88–1,14; `dahi` 0,78–1,18; `rahang` 0,5–1,45; `dagu` 0,82–1,3; `pipi` 0,86–1,14 |
| `mata` | `besar` 0,7–1,3; `sipit` 0,45–1,15; `jarak` 0,84–1,14; `miring` -16–16; `iris` warna |
| `alis` | `tebal` 0,4–2,4; `panjang` 0,6–1,35; `miring` -22–22 |
| `hidungRupa`, `telinga` | `lebar` 0,6–1,9, `panjang` 0,6–2,6; `besar` 0,6–1,9, `runcing` 0–1 |
| `rambut` | `{ panjang 0–1, lebat 0–1, poni -1–1, belah -1–1, tepi: lurus ombak ikal jabrik, ikat: cepol samping kuda kepang dua, pita }`. Lapisan gambar sendiri: `belakang`, `depan` |
| `jenggot`, `kumis` | `{ panjang, lebat, ujung: bulat runcing belah kepang, warna }`; `{ panjang 0,5–2,2, tebal 0,5–2, arah -1–1, warna }` |
| `atasan` | tunik kaus kemeja rompi mantel silang gamis gaun zirah kutang ponco telanjang, atau potongan sendiri `{ dada, pinggang, pinggul, keliman, panjang }` |
| `lengan`, `leherBaju` | panjang siku pendek tanpa lebar lonceng; syal tanpa v tinggi bulu kelepak |
| `bawahan`, `alas` | celana longgar selutut cawat ketat, atau `rok`/`sarung`: warna; sepatu bot sandal telanjang |
| `dalaman`, `sabuk`, `jubah` | warna; `{ warna, lebar, gesper }`; `{ warna, panjang, lebar, tepi, kerah }` |
| `lusuh` | 0 sampai 1: tambalan, benang lepas, noda |
| `hias` | fungsi yang menggambar di atas baju: `({ lebar, leher, bahu, pinggang, keliman, lebarKeliman }) => [lapisan]`. Selendang, celemek, kancing, sulaman |
| `motif` | nama jadi, atau fungsi sendiri `(w, a, b) => [{ p, w, c }]` dari corak kain di riset |
| `pakai`, `topiLapis` | kostum dan penutup kepala yang digambar sendiri: `references/cepat.md` |

Salah nama atau di luar batas disebut `cek.mjs` satu per satu.

**Yang membuatnya khas adalah `hias`, `motif`, `topiLapis`, dan `pakai`, karena penulis yang menggambar.** Pilihan jadi cuma potongan dasarnya. Tiap tokoh utama punya minimal satu yang digambar sendiri dari temuan busana.

## Orang yang sama, waktu yang lain

Tokoh yang menua, menyamar, atau berganti baju ditulis sebagai tokoh kedua dengan `babak: 'NAMA_ASLINYA'`. Dia tidak dihitung kembar, dan penonton mengenalinya dari yang dipertahankan: mata, hidung, satu benda. Naskah bilang mereka kembar? Tulis di `ASAL`, dan beri satu beda yang terlihat.

## Periksa

`node tools/tokoh.mjs --scene X` mencetak tabel beda tiap pasangan. Lalu lihat jajarannya sendiri: kecilkan gambarnya sampai muka tidak terbaca. Masih tahu siapa siapa?
