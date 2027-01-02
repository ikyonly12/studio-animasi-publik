# Riset kisah asli: langkah pertama, sebelum merancang apa pun

Cerita di sini lahir dari dongeng dan legenda yang sungguh ada. Orang yang mengenal kisahnya langsung tahu kalau rumahnya salah negara atau bajunya salah abad. Riset juga obat paling manjur untuk gambar yang itu-itu saja: yang aneh dan khas hampir selalu ada di sumbernya, bukan di bayangan.

**Yang dibuat tetap naskah pembuat film.** Riset mengisi yang tidak disebut naskah: wujud rumahnya, potongan bajunya, bentuk alatnya, cara jalannya. Kalau naskah dan kisah asli bertentangan, naskah yang menang, lalu bedanya dicatat dan disebutkan ke pembuat film.

## Cara mencarinya

1. **Kenali kisahnya.** Judul, nama tokoh, daerah. Cari juga dengan bahasa asalnya dan nama lain tokohnya. Naskah karangan baru yang tidak punya kisah asli: riset dunianya (daerah, zaman, pekerjaan, pakaian) dan kerabat ceritanya.
2. **Baca halamannya, bukan cuplikan pencarian.** Minimal tiga sumber dari dua situs: satu yang menceritakan kisahnya utuh, satu versi lain untuk dibandingkan, satu tentang kehidupan di tempat dan zaman itu (rumah, pakaian, alat).
3. **Utamakan** teks lama, catatan pengumpul cerita rakyat, museum, perpustakaan, ensiklopedia. Film kartun dan gambar buatan AI bukan sumber.
4. **Catat yang bisa digambar.** "Dia miskin" belum temuan. "Atapnya daun kering, dindingnya anyaman, tidak berjendela" sudah.
5. **Cari yang mengejutkan.** Tiap segi, tanya: apa yang tidak akan kutebak kalau tidak membaca ini? Itu yang dipakai paling dulu.

Tidak bisa membuka internet? `node tools/riset.mjs --scene X --tautan` membuka alamatnya, dan yang tidak ada ditolak.

## Catatannya: `scenes/X.riset.md`

```
## Sumber
S1 | NAMA HALAMAN ATAU BUKU | ALAMAT YANG DIBUKA | SATU KALIMAT: APA YANG DIKATAKANNYA
## Temuan
T1 | SEGI | YANG DITEMUKAN, CUKUP RINCI UNTUK DIGAMBAR | S1, S2
## Beda dari naskah
- YANG DI NASKAH PENGGUNA LAIN DARI KISAH ASLI (atau: tidak ada)
```

Minimal sepuluh temuan, dan tiap segi punya isi:

| Segi | Menentukan |
|---|---|
| `cerita` | urutan kejadian, siapa menghalangi siapa, akhir aslinya |
| `zaman` | kapan, dan **apa yang belum ada** waktu itu |
| `tempat` | bentang alam, bentuk dan bahan bangunan, tumbuhan, cuaca |
| `busana` | potongan, bahan, warna, penutup kepala, alas kaki, beda kaya dan miskin |
| `rupa` | umur, badan, rambut, pekerjaan, bekas pekerjaan itu di badannya |
| `benda` | alat dan benda penting: bentuk, bahan, cara memegangnya |
| `makhluk` | hanya kalau lawannya makhluk: wujudnya menurut kisah itu, bukan menurut film |

Sumber berbeda pendapat? Tulis dua-duanya, pilih yang paling cocok dengan naskah, sebutkan alasannya.

## Dari temuan ke gambar

```js
export const RISET = { NAMA: 'T3 T7: YANG JADI TERLIHAT DI GAMBAR KARENA TEMUAN ITU' };   // tiap tokoh, tempat, dan benda di tangan
```

Tulis yang **terlihat**, bukan pengulangan temuannya. Lebih dari dua hal yang menunjuk temuan persis sama ditolak: masing-masing butuh alasannya sendiri.

Riset juga mengarahkan penyutradaraan. Sebelum mengisi `SHOT`, jawab tertulis:

- Apa yang paling ditakuti orang di tempat dan zaman itu? Di situ letak tegangnya.
- Cahayanya dari mana kalau listrik belum ada?
- Bagaimana orang di sana memberi hormat, menolak, berduka? Itu gerak tangannya.
- Bunyi apa yang selalu ada di sana?
- Bagian mana dari kisah ini yang selalu diceritakan ulang orang? Itu calon `puncak`.

Yang peka: pakaian adat, tempat suci, dan makhluk kepercayaan digambar hormat dan sesuai sumbernya. Suku dan bangsa tidak dijadikan lelucon.

Alat cuma bisa memastikan catatannya lengkap dan ditunjuk.
