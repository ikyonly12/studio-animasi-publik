# Dasar

Setiap benda adalah potongan kain atau kertas: ada tepi gunting, relief, serat dan bayangan. Tokoh berakting seperti boneka tangan. Dunia bangkit dari lembar gambar. Kamera memotretnya seperti miniatur. Angka batas dicetak oleh `node tools/angka.mjs`.

## Perintah

```
npm run doctor              # harus mencetak "gambar uji" ok sebelum lanjut
node tools/angka.mjs                                     # semua batas, langsung dari kode
node tools/baru.mjs --scene X --format portrait --tokoh A,B --tempat P,Q,P --naskah naskah.txt   # berkas kosong, diisi dari naskah
node tools/cek.mjs --scene X                              # satu daftar pendek, lalu bilang kapan berhenti
npm run still  -- --scene X --format portrait --at 1.2,2.8,6.6
node tools/lembar.mjs --scene X --per-shot 3     # satu lembar gambar, buka dan lihat
node tools/cicil.mjs --scene X --format portrait   # render penuh, ulangi sampai tertulis SELESAI
node tools/status.mjs --scene X                           # sampai mana, apa yang masih sah, satu langkah berikutnya
node tools/riset.mjs --scene X --tautan                  # risetnya cukup belum, dan alamatnya sungguh ada
node tools/praproduksi.mjs --scene X --tahap gambar      # semua bug yang bisa dicari tanpa menggambar
node tools/tokoh.mjs --scene X                           # seberapa beda tiap pasangan tokoh
node tools/kedalaman.mjs --scene X                       # isi depan, tengah, jauh tiap tempat
node tools/sebab.mjs --scene X --gambar                  # akhir shot sebab di sebelah awal shot akibat
node tools/asli.mjs --scene X                            # tabel naskah lawan gambar, dan kemiripan dengan film lain
```

## Dua belas aturan yang membuatnya bagus

1. **Semua benda lahir dari `compile()`**: lapisan `{p, c, h, r, seam}` ditumpuk. Hindari kotak dan bola polos.
2. **Tepi bercerita**: garis cokelat tipis, lalu bibir pucat yang terang hanya di sisi cahaya. Bibir rata di semua sisi terbaca sebagai stiker.
3. **Kaya di depan, tenang di belakang.** Tiga sampai lima warna per benda, satu ornamen, satu aksen kontras.
4. **Wajah menang, dan kulit tetap sama orangnya.** Kepala sekitar 40% tinggi tokoh. `even` di `Puppet` menahan warna tokoh supaya cahaya mengubah suasana, bukan identitas. Ada tesnya.
5. **Mata, lalu kepala, lalu badan**, masing-masing selisih 2 sampai 4 frame. `rakit()` di `engine/akting.js` mengurusnya, termasuk kedip, napas, dan kain yang menyusul.
6. **Tokoh dan kamera jalan di fps yang sama.** Pose dihitung ulang tiap frame. Menahan pose 2 frame sementara kamera 30 fps terbaca patah-patah, jadi hindari `onStep` untuk tokoh di long take.
   Badan menoleh dengan memutar silinder (`putar`, `toleh`), bukan memutar kartu; kaki yang menapak diam di tanah. Rincian: `references/gerak.md`.
7. **Kontak dihitung, tidak dikira-kira.** Tangan mengejar titik di benda lewat IK (`b.ke` di `engine/tokoh.js`), dan ada tesnya.
8. **Kertas berputar di engsel.** Bangkit 0,2 dtk, lewat 7 sampai 13%, lalu diam. Hindari memunculkan benda dengan skala atau pudar.
9. **Long take, lalu lebur.** Selama set-nya sama, ganti ukuran atau sudut lewat gerak kamera. Set baru: lebur 0,5 detik dengan bentuk yang disamakan. Potongan keras hanya untuk kejutan. Rincian: `references/gerak.md`.
10. **Cahaya mengikuti emosi.** Tiap film butuh minimal satu perubahan cahaya yang disebabkan cerita.
11. **Fokus di tokoh, latar kabur, satu atau dua benda depan kabur besar.** Ini yang membuatnya terasa kecil dan nyata.
12. **`frame(n)` murni.** Tanpa `Math.random`, tanpa waktu nyata, tanpa keadaan yang menumpuk antarframe.

## Daftar berkas

- `references/riset-kisah.md`: mencari kisah aslinya dan mengubah temuan jadi gambar.
- `references/tokoh.md`: badan, muka, rambut, dan baju yang tidak berulang. Dipakai saat mengisi `TOKOH`.
- `references/dari-naskah.md`: mengubah kalimat jadi tokoh, tempat, gerak, dan shot; yang ditolak.
- `references/aksi.md`: kosakata gerak, lawan yang bukan manusia, benda di tangan. Dipakai saat menulis `SHOT`.
- `references/set.md`: merancang tempat sendiri dan mengubahnya lewat `dunia`. Dipakai saat mengisi `TEMPAT`.
- `references/mutu.md`: ukuran mutu, penyakit yang pernah terjadi dan obatnya. Saat menilai film.
- `references/sutradara.md`: cara mengambil keputusan shot, ritme, akting, cahaya. Saat susunan shot terasa datar.
- `references/mata.md`: cara menilai still, daftar cacat dan obatnya. Saat menilai gambar.
- `references/mesin.md`: API, bentuk data, cara membuat tokoh, benda, shot, gaya. Saat membuat bentuk atau boneka yang tidak ada di `cepat.md`.
- `references/gaya.md`: angka tampilan, asal tiap keputusan dari video 1, 2, 3, daftar cacat dan obatnya.
- `references/gerak.md`: angka waktu untuk akting, pop-up, transisi, kamera.
- `references/riset-cerita.md`: riset di balik aturan cerita dan batas buktinya.
- `references/lanjut.md`: melanjutkan sesi putus, kapan berhenti mencoba, menyerahkan dan mengunggah.
- `references/bentuk-cerita.md`: enam bentuk legenda, catatan sumber, uji cerita. Saat pola "what if" tidak pas.
- `references/cerita.md`: pola cerita, sambungan antarshot, pembuka, naskah, subtitle, format 16:9 dan 9:16.
- `references/kamera.md`: ukuran, serong, lensa, gerak, fokus. Saat satu take butuh lintasan khusus.
- `references/mise-en-scene.md`: letak tokoh, benda depan, riwayat benda, dunia yang hidup.
- `references/cahaya.md`: suasana, naskah warna, lampu beralasan, transisi bahan, blur gerak.
- `references/anatomi.md`: umur, sosok, tangan, tumpuan, sarung. Saat memilih badan dan tangan.
- `references/audio.md`: `CUE`, `MUSIC`, jarak dan ruang, cara membaca hasil ukur. Saat tahap bunyi.
- `references/bedah.md`: cara membedah video lain dan batas kejujurannya.
