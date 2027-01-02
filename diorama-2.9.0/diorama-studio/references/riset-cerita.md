# Riset di balik aturan cerita

Dibaca 23 Desember 2026. **Tidak ditemukan riset yang menguji langsung "pola cerita X menaikkan retensi Shorts sekian persen".** Aturan kita gabungan dari temuan di bawah; sisanya pertimbangan penulisan. Angka retensi yang beredar di blog alat video tidak dipakai karena datanya tidak bisa diperiksa.

| Temuan | Sumber | Kekuatan | Dipakai untuk |
|---|---|---|---|
| Sekitar 70% sesi menonton berakhir sebelum 20% video. 100 YouTube Shorts, 50 penonton umur 18 sampai 30 | Yen dkk. 2026, arXiv 2603.22663 | langsung soal Shorts, tapi pracetak dan sampel kecil | pembuka selesai sebelum 20% |
| 29% usapan terjadi di 20% pertama, 42% di 20% terakhir. 133 penonton, 15.344 usapan | Dashlet, NSDI 2023 | langsung soal video pendek, sudah ditinjau. Angkanya jauh dari baris di atas, jadi hindari dianggap pasti | awal dan akhir sama-sama rawan: tutup cepat setelah balasan |
| Judul berbentuk pertanyaan menurunkan keterlibatan karena terasa kurang informatif. Reddit 53.030, artikel ilmiah 3 juta, uji judul berita 22.743 | Fang dan Wheeler 2026, Journal of Consumer Psychology | kuat, tapi soal judul, bukan narasi video | masalah konkret dulu, baru pertanyaan |
| Judul terbaik tidak terlalu kabur dan tidak terlalu membocorkan. 8.977 uji A/B Upworthy | "When curiosity gaps backfire", PMC11704130 | kuat, tapi soal klik judul | sebut masalahnya, tahan jawabannya |
| Bahasa mudah, dan emosi yang belum pasti seperti harap dan cemas, menahan perhatian; bahasa sedih melepasnya. 600.000 sesi baca, 35.000 konten | Berger, Moe, Schweidel 2023, Journal of Marketing | kuat, tapi soal teks | kata sederhana, nada harap |
| Cerita dengan balikan lebih banyak dan lebih besar lebih disukai. Hampir 30.000 film, episode, novel, penggalangan dana | "Narrative reversals and story success", Science Advances 2024, PMC11421681 | besar, tapi korelasi dan bukan video pendek | minimal dua balikan |
| Membocorkan hasil di depan menurunkan rasa suka (4,85 ke 3,65 dari skala penilaian) | Brewer dan Lichtenstein 1981 | percobaan klasik, cerita teks | hindari bocorkan akhir |
| Menambahkan "seandainya" ke cerita membuatnya lebih meyakinkan. 50 dan 61 peserta | "Counterfactual thinking as a mechanism in narrative persuasion", Universitas Haifa | kecil, soal sikap, bukan retensi | alasan memakai what if |
| Video kebaikan dan pengorbanan membuat orang terharu dan merasa dekat dengan tokohnya. 394 dan 221 peserta | Blomster Lyshol dkk. 2020, Frontiers in Psychology | percobaan video, soal rasa, bukan retensi | pola kebaikan berbalas |
| Benda yang disebut buatan tangan dianggap mengandung cinta; mau dibayar sampai 17% lebih mahal | Fuchs dkk. 2015, Journal of Marketing | kuat, tapi soal produk. Menerapkannya ke gaya boneka adalah dugaan | gaya kain cocok dengan cerita hangat |

| Orang mengingat kejadian dalam tayangan terutama lewat hubungan sebab-akibatnya, dan pengaruhnya makin kuat pada umur yang lebih tua. Anak 4 dan 6 tahun serta orang dewasa, cerita Sesame Street | van den Broek, Lorch, Thurlow 1996, Child Development 67(6) | percobaan dengan tayangan sungguhan, tapi soal ingatan, bukan rasa mengalir atau retensi | `ALUR`, shot tanpa akibat dibuang |
| "But" dan "therefore" memberi sebab-akibat antarbeat; "and then" cuma menumpuk kejadian | Trey Parker dan Matt Stone, dikutip No Film School 2015 | nasihat praktisi, bukan riset | nama sambungan di `ALUR` |

Aturan lebur, long take, dan paling banyak tiga potongan keras berasal dari permintaan pembuat film, bukan dari riset. Film pendek lain banyak yang memotong keras dan tetap enak ditonton, jadi ini gaya seri, bukan hukum.

Angka batas di `tools/naskah.mjs` (narator 60%, jeda 10 detik, dua tempat sekali singgah, beda panjang 1,5 x) dipasang di antara satu film yang dinilai bagus dan satu yang dinilai patah. Itu dua film dan satu penonton, jadi anggap sebagai pagar, bukan bukti.

Cara membuktikannya untuk kanal sendiri: unggah dua film dengan dunia dan durasi serupa, bedakan **hanya** enam detik pertamanya, lalu bandingkan "ditonton atau diusap" dan kurva retensi di YouTube Studio. Itu bukti yang lebih berharga daripada tabel ini.
