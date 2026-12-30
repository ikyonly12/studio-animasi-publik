# Seri baru dan kelanjutannya

## Dari brief kosong

1. Tulis pusat seri: janji kepada penonton, aturan dunia, tanda khas, larangan.
2. Tulis enam premis episode. Bila yang keenam terasa sama dengan yang pertama, ubah pusatnya.
3. Turunkan tempat dan benda **dari perbuatan** dalam premis itu.
4. Dua tokoh harus berbeda pada siluet (`shape`), warna, tempo, dan cara mengambil keputusan.
5. Buat satu pratinjau 10 detik. Statusnya `provisional` sampai pengguna menyetujui.
6. Uji ketahanan: buat satu premis di tempat dan waktu lain. Bila butuh kode baru, catat di laporan.

`brand_mode`: `tokoh-tetap` (tokoh yang sama), `dunia-tetap` (tempat sama, tokoh berganti), `antologi` (hanya aturan dan tanda khas yang tetap).

## Lanjutan

`baru` membaca `state.json`, mengisi `continuity.rev` dan `continuity.in`, dan menampilkan tiga episode terakhir. Tulis hanya perubahan nyata di `continuity.delta`, misalnya `"payung.bimo": "sudah dijahit"`.

`kanon --setuju "..."` dijalankan setelah pengguna menyetujui. Diulang: tidak menambah apa pun. Bila kanon sudah berubah sejak episode dibuat, pencatatan ditahan dan alasannya disebut. Jangan menyunting `state.json` dengan tangan.
