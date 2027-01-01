# Kepal Vinil 3 beta 3 • produksi episode

Pegang tanggung jawab sutradara sampai gambar terakhir. Tujuan tiap episode adalah perubahan yang terbaca bahkan saat suara dimatikan. Jangan berhenti setelah MP4 selesai. Pakai Node 22+, Chrome WebGL2, Python 3 dengan numpy, scipy dan Pillow, ffmpeg dengan libass, ffprobe dan DejaVu Sans. Kerja dari folder yang berisi SKILL.md. CHROME dapat menunjuk executable lokal. Tidak perlu npm install.

## Sebelum menulis aksi

Buat tiga versi singkat konflik dengan biaya yang berbeda bagi pemenang. Pilih yang motif, lokasi dan pembalikannya paling mudah dibaca tanpa narasi. Simpan alasan dan satu alternatif yang ditolak di berkas produksi. Tidak ada set, template scene atau demo jadi di paket ini. Jangan kejar 60 detik dengan menambah jab. Jika brief panjang, petakan awal, perubahan taktik, kerugian, penemuan, keputusan dan akibat. Tulis tujuan dan bukti layar setiap bagian. Jika perlu adegan nonduel atau interaksi properti yang belum didukung, buat modul adegan dan uji still sebelum menggabungkan hasil. Jangan mengklaim kemampuan yang belum ada.

Tentukan perbedaan dua petarung melalui jarak, sisi serang, risiko dan pemulihan. Contoh penekan maju dengan cross berat. Pengelak membaca bahu, mundur, kemudian masuk ke jarak siku. Setelah guard pecah, perubahan taktik harus terlihat. Hindari keterangan seperti “the crowd goes quiet” kecuali penonton terlihat dan terdengar. Bandingkan tiga episode terakhir jika ada. Ubah cara konflik diselesaikan, hubungan petarung dan geografi.

## Kontrak

Satu JSON per duel. Isi hero, rival, script, story, beats, naskah, episode dan locations. Satu baris script per aksi, satu beats per baris. Gunakan hero, rival, jarum, benteng, titan atau bos. Sebut penyerang, aksi, sasaran dan respons. Kata blok, tangkap, hindar, cepat dan berat memengaruhi hasil. Cek plan.json karena blok dapat pecah. Jangan menjanjikan dodge spesifik tanpa melihat gerak hasil. Lihat panduan 19 untuk variasi dodge. Palu memerlukan weapon hammer dan dukungan karakter. Jika senjata menghilang antargerak, ganti rangkaian atau bangun transisi sebelum lanjut.

- story.premise, turn, ending menjelaskan keputusan. Mesin tidak mengubah prosa menjadi animasi otomatis.
- intent menjelaskan bukti yang dapat dilihat. shot wide untuk geografi, track untuk tekanan, low untuk dominasi, high untuk kehilangan ruang, contact untuk detail, reaction untuk ekspresi, finish untuk konsekuensi. Pertahankan sisi sumbu. Jangan memilih sudut acak demi lolos tes. Gerakan cepat berurutan boleh berbagi shot, periksa potongan dan perpindahan jarak antargerak. Kamera saat ini dihitung per aksi.
- hero dan rival di setiap beat adalah emosi sesuai peran. Pilih tenang, takut, nyengir, marah, sakit atau babak. Respons cedera dan akhir dapat mengambil alih. hold 0–24 frame memperpanjang pose akhir aksi. Gunakan hanya jika diperlukan.
- power none, ice, ember atau volt memberi warna cincin dan partikel. Ini efek visual kontak. Jangan menjualnya sebagai simulasi elemen atau sistem kekuatan lengkap. Serangan meleset tidak menghasilkan ledakan. Material dan bekas kerusakan wajib dirancang oleh Muse di react. Jangan menerapkan retak beton pada semua material.
- subs opsional berisi [frameAwal,frameAkhirEksklusif,teks]. Maksimal dua baris, 32 karakter tiap baris. Pakai waktu hasil setelah hold. Jangan menutupi kaki atau titik kontak. Taruh muse.wav untuk voice, sfx.wav untuk mix SFX ElevenLabs dan bed.wav untuk musik berizin di episodes/ID/audio sebelum penggabungan. SFX eksternal menggantikan efek sintetis. Lampirkan bed-license.json dengan author, source, license dan authorized true. Jangan anggap semua trek Pixabay CC0. Jangan mengirim audio privat ke repo.

## Desain dunia dari naskah

Muse membuat dua rancangan lokasi secara tertulis. Pilih yang memberi alasan untuk gerakan, hambatan, perubahan strategi dan akibat. Tentukan skala terhadap tokoh setinggi kira-kira 4 unit, ruang gerak, rute masuk dan keluar, tiga lapisan jarak, arah cahaya termotivasi, bahan, penanda ruang dan sesuatu yang berubah permanen. Uji tanpa subtitle. Jika adegan dapat dipindah ke tempat lain tanpa perubahan aksi, revisi blocking atau hubungan terhadap benda. Adegan intim boleh minim properti selama konteksnya jelas.

Buat sendiri episodes/ep01/story.json dan episodes/ep01/set.js. Ganti ep01 dengan ID unik. Tidak ada pemilihan arena. JSON memuat episode berupa ID itu, naskah berupa teks lengkap dan locations berupa daftar objek. Tiap objek memiliki id huruf kecil awal, quote kutipan persis dari naskah, reason fungsi ruang dan landmarks daftar minimal dua nama unik objek naratif. Setiap beat wajib menulis location berupa id, focus berupa nama salah satu landmark dan consequence berupa perubahan yang terlihat. Selain itu isi bidang directing di atas. Tulis tujuan pembuka, pembalikan, klimaks dan akibat, lalu pilih frame kunci untuk menguji relasi tokoh dan set. Jangan pakai objek tidak terlihat untuk memenuhi jumlah.

Modul set.js ditulis Muse dari nol sebagai ES module mandiri, tanpa import. Gunakan hanya kode lokal yang sudah diperiksa. Semua fungsi sinkron dipanggil ulang berdasarkan nomor frame absolut. Hindari waktu nyata, Math.random dan ketergantungan pada frame sebelumnya. API yang disuntikkan lewat satu objek ctx berikut.

- build(ctx) wajib membuat geometri Three.js di ctx.world termasuk permukaan penopang. Beri Object3D.name persis untuk tiap landmark dengan mesh di dalamnya. Kembalikan objek sky berisi string GLSL fungsi vec3 langit(vec2 u) yang ditulis sesuai lokasi, beserta bloom dan vignette opsional. Atur U.sun, U.sunD, U.rim, U.amb, U.kab0 melalui .value sesuai waktu dan sumber cahaya. Jangan gunakan satu palet untuk semua cerita.
- direct(ctx) wajib mengatur kamera perspektif C, target, jarak dan FOV mengikuti fokus, arah gerak dan perubahan geografi. Panggil C.lookAt setelah memindahkan kamera. Pertahankan C.position.z positif untuk sumbu aksi X. Jangan menaruh kamera di dalam benda. Shot default hanya titik awal. Tahan shot bila kontinuitas gerak lebih penting, gunakan bidang luas untuk lintasan jauh dan detail hanya saat informasi membutuhkannya.
- react(ctx) wajib menjalankan konsekuensi lokal sesuai bahan dan arah benturan. impacts berisi kontak tidak tertahan sampai frame ini di lokasi aktif, dengan hit, x, dir, weight dan origin dalam kerangka duel. Tentukan titik kontak dengan set secara terpisah sebelum memicu reaksi. Jangan meledakkan benda jauh hanya karena terjadi pukulan. Akumulasi bekas sampai perpindahan waktu yang masuk akal. Blok tidak memicu lontaran.
- motion(ctx) opsional dipanggil sebelum stage dengan T, V, sm, rng, clamp, s, f, t, beat, location, spec dan q. Untuk koreografi khusus sesuaikan posisi s.a dan s.b bersama tip, grip dan fist. Motion juga dievaluasi pada waktu subframe untuk blur. Jika memindah kontak, sesuaikan juga origin dan validasi manual. Tes kontak bawaan mengukur gerak dasar sebelum modifikasi. Jangan mengklaim gerak terbang atau benturan khusus otomatis terpecahkan.
- build, direct dan react menerima semua bidang di atas ditambah world, C, g grup petarung, impacts, U, part(parent,geometry,warnaHex,emisi), rod(parent,radius,warnaHex,emisi).place(a,b), bolt dan breakFloor. T adalah Three.js, V membuat Vector3, sm(a,b,x) interpolasi halus, rng(seed) mengembalikan fungsi acak deterministik. f adalah frame episode, t relatif benturan, q.at/hit/end batas aksi. Perhatikan g dapat berputar 180 derajat ketika rival menyerang. Pada shot baru tetapkan penanda geografi bersama, posisi dan arah pandang agar orientasi tetap terbaca.

Buat tes pencahayaan, sambungan kamera dan perubahan benda untuk setiap lokasi. Gate memeriksa nama serta mesh, bukan relevansi, occlusion atau mutu seni. Setelah render cek setiap focus di lembar gambar. Di inspection.json isi setEvidence per beat dengan apa yang benar-benar terlihat, kapan dan bagaimana itu sesuai dengan naskah. Bila tidak terlihat, perbaiki dan ulangi.

## Alur yang harus dijalankan

Pertahankan ID dan nama output sepanjang revisi. Perintah dari akar paket.

```sh
node alat/test-regi.mjs
node alat/serial.mjs episodes/ep01/story.json uji01 draft plan
node alat/serial.mjs episodes/ep01/story.json uji01 draft board
node alat/serial.mjs episodes/ep01/story.json uji01 draft
```

Plan memeriksa aturan tanpa menggambar. Board hanya merender JPG terpilih. Draft lengkap menghasilkan MP4 270×480, board-*.jpg, plan.json, inspection.json, QC.json dan STATE.json di output/uji01/draft. Ganti draft menjadi preview untuk 540×960. Semua 24 fps. Lihat seluruh board dan putar video utuh. Cek pada kecepatan normal dan seperempat di sekitar setiap kontak. Amati ancang-ancang, titik benturan, reaksi dan pemulihan. Tinjau kepala kosong, tangan tembus, kaki mengambang, sliding, reset posisi, kamera melompat, blocking dan kontinuitas senjata. Periksa frame sebelum dan sesudah cut. Bandingkan akhir dengan awal. Jika lawan langsung kembali netral, perbaiki akhir.

Jika gagal, sebutkan frame, penyebab, perubahan dan hasil render ulang. Jangan mengisi review dari naskah saja. Dilarang memalsukan catatan, menonaktifkan pemeriksaan, menyalin hash lama, mengganti label draft atau memakai jalur lama untuk melewati kegagalan. Bila tidak bisa melihat gambar, nyatakan review tertunda.

Setelah lolos secara visual, salin inspection.json dari draft atau preview ke samping input sebagai episodes/ep01/story.json.review.json. Isi observations[].note unik tiap kontak termasuk fakta visual dan kelemahan yang diperiksa. Simpan daftar revisi di fixes. Isi approved true hanya setelah benar-benar meninjau. Ini persetujuan teknis reviewer, bukan izin publikasi. Arsipkan sebelum menjalankan ulang. Perubahan JSON atau mesin membatalkan review.

```sh
node alat/serial.mjs episodes/ep01/story.json uji01 master
```

Master 1080×1920. Untuk workflow Episode, sertakan JSON, inspection dan review di repo yang diizinkan. Masukkan path JSON saat dispatch. Sertakan set.js untuk ID yang sama. Audio lokal tidak otomatis dikirim. Workflow 40 shard belum divalidasi di GitHub. Periksa master ulang dan laporkan bukti, durasi, keterbatasan dan sisa risiko. Tidak mengunggah tanpa instruksi pemilik.

## Batas pemeriksaan

Algoritme menguji waktu, variasi, kontak proksi, catatan review, ukuran, gambar hampir polos dan 12 frame identik. Algoritme tidak dapat membuktikan kejujuran reviewer, bagusnya cerita atau kontak permukaan mesh. Penilaian visual wajib. Bila durasi panjang menabrak batas panggung, pecah di perpindahan lokasi yang termotivasi dan jaga keadaan awal adegan berikutnya secara manual. State antarduel belum terbawa otomatis.
