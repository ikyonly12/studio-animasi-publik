# Melanjutkan, berhenti, dan menyerahkan

Buka berkas ini hanya kalau sesi baru dimulai di tengah film, ada yang macet, atau film sudah jadi. Bukan bacaan awal.

## Melanjutkan sesi yang putus

1. `node tools/status.mjs --scene X`. Ia memeriksa berkasnya, bukan ingatan siapa pun, lalu mencetak yang masih sah dan **satu** langkah berikutnya.
2. Kerjakan langkah itu saja. Yang tertulis `sah` tidak diulang: tidak membaca ulang semua panduan, tidak merender ulang pilihan gaya, tidak menawarkan format lagi.
3. Render dilanjutkan dengan perintah `tools/cicil.mjs` yang sama. Potongan yang rusak, terpotong, atau isinya berubah dibuat ulang sendiri. Mau tahu dulu apa yang akan dibuat: tambah `--rencana`.

Catatannya ada di `scenes/X.status.json`, ditulis oleh alat. Jangan disunting tangan, jangan diisi kata sandi atau data akun.

| Persetujuan | Perintah, hanya sesudah pengguna benar-benar setuju | Gugur kalau |
|---|---|---|
| naskah | `node tools/status.mjs --scene X --setuju naskah --catat "kata pengguna"` | kata, urutan, atau isi shot berubah. Warna dan pose tidak menggugurkannya |
| gambar | `--setuju gambar` | gambar, subtitle, atau suara berubah |
| master | `--setuju master` | berkas mp4-nya berubah |

Yang gugur ditunjukkan ulang **di shot yang berubah saja**. Keputusan lain dari pengguna: `--putusan "akhirnya tetap tragis"`.

## Kode keluar cicil.mjs

| Kode | Arti | Lakukan |
|---|---|---|
| 0 | selesai | lanjut |
| 3 | belum selesai, tidak ada yang salah | perintah yang sama lagi |
| 1 | satu potongan atau penggabungan gagal; yang lain aman | baca sebabnya. Kedua kali dengan sebab sama: `--jobs 1`, jangan cuma diulang |
| 2 | perintah atau bahannya salah (WAV hilang, masih ada kardus) | betulkan bahannya |

`--paksa` memakai potongan basi dan **tidak pernah** menghasilkan master. Gunanya cuma pratinjau cepat.

## Kapan berhenti mencoba

- Masukan sama, galat sama, dua kali: ganti cara. Tiga kali: berhenti dan tanya pengguna. `cek.mjs` menghitungnya per masalah.
- Alatnya yang tampak salah: jangan menambal `engine/` atau `tools/`. Kirim ke Claude tiga hal: perintahnya, pesan galatnya, dan berkas adegan terkecil yang masih gagal. Sementara itu kerjakan bagian lain.
- Tidak bisa membuka gambar: tulis "belum dilihat" dan minta pengguna melihat. Jangan menulis bahwa gambarnya bagus.

## Menyerahkan dan mengunggah

Skill ini tidak punya alat unggah. Bagian ini cara menyiapkannya supaya tidak terkirim dua kali.

1. Tonton master ukuran penuh, bukan salinan dari chat. Cek awal, puncak, penutup, dan subtitle di lebar ponsel.
2. Sampul: frame yang memberi alasan menonton tanpa membocorkan akhir. Judul dan keterangan juga tidak membocorkannya.
3. Izin mengunggah terpisah dari izin gambar: akun, tujuan, tampil untuk siapa, dan jam berapa. Yang belum dijawab ditanyakan.
4. Sebelum mengirim: `node tools/status.mjs --scene X --unggah youtube` mencatat niatnya. Sesudah layanannya memberi nomor atau tautan: ulangi dengan `--id NOMOR`.
5. Putus di tengah kirim: buka draf dan riwayat di layanannya dulu. Alatnya menolak niat kedua untuk master yang sama sampai nomornya diisi, atau dibatalkan dengan `--batal-unggah youtube` sesudah kamu memastikan tidak ada yang masuk.
