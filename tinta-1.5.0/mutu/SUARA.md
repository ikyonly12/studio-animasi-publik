# Suara

Berlaku untuk layanan mana pun atau rekaman orang. Paket ini tidak memanggil layanan suara dan tidak menyimpan kunci akun.

## Urutan yang hemat

1. Naskah sudah final. Mengubah kalimat sesudah direkam berarti merekam dua kali.
2. `suara <slug>` mencetak daftar rekaman, cara membaca nama asing, jumlah huruf, dan kira-kira kreditnya.
3. Waktu dan gambar diatur dengan suara gratis.
4. Suara final direkam sesudah gambarnya dinilai.
5. Yang diulang cuma nomor yang salah.

## Yang sama di seluruh seri

- Tokoh tetap punya satu suara, ditulis di `suara_tetap`. Sesudah episode ditutup, episode lain yang memakai suara berbeda ditolak.
- Catatan suara berisi nama, ID, model, dan angka pengaturannya.
- Hak pakai komersial mengikuti paket akun layanan waktu rekaman dibuat.

## Mengarahkan bacaan

- `cara` berisi keadaan, bukan kata sifat umum: sedang apa badannya, kepada siapa, apa yang ia sembunyikan. "angry" kalah jelas dibanding "quiet, teeth closed, does not want the child to hear".
- Nama asing ditulis bunyinya di `lafal` dengan ejaan yang dibaca orang Inggris, lalu dites sendiri lebih dulu.
- Satu kalimat satu gagasan. Jeda dibuat titik, bukan spasi panjang.

## Pemeriksaan

`suara <slug> folder/` menolak rekaman yang hilang, kosong, kembar, pecah, terpotong, atau total bicaranya tidak muat. Alat ini tidak mendengar isi kalimatnya. Salah baca bisa dicari dengan membandingkan hasil ubah suara ke teks dengan naskah; perasaan dan lafal nama dinilai telinga orang, lalu dicatat dengan `setuju <slug> suara "..."`.

Hasil akhir sekitar -14 sampai -16 LUFS, puncak di bawah -1 dBFS. Musik mengalah waktu orang bicara.
