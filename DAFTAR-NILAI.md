# Daftar nilai yang sah

Dibangkitkan oleh `tools/nilai.mjs` dari kode. Nilai di luar daftar ini akan ditolak.

**expressions:** `senang`, `netral`, `curiga`, `kaget`, `takut`, `lega`, `tertawa`

**sound di events:** `drum-pukul`, `stik-jatuh`, `kayu-pecah`, `kayu-tumbang`, `derak-gigi`, `macet`, `embun-beku`, `lampu-padam`, `roda-balik`, `bruk`, `putar-kunci`, `cabut-kunci`, `pegas-habis`, `jari-kayu`, `sinar-hangat`, `matahari-bangun`, `kayu-derit`, `bakiak`, `kotak-buka`, `kertas-kibar`, `angin-hembus`, `denting`, `guntur`, `hantam-air`, `percik`, `dayung`, `api-nyala`

**sound di ambience:** `riuh-perang`, `detak-loteng`, `mesin-menara`, `riak-air`, `jangkrik`, `angin`, `hujan`, `ombak-besar`, `angin-ribut`, `kampung-pagi`

**sound di music:** `musik-perang`, `musik-kalut`, `musik-genting`, `musik-habis`, `musik-fajar`, `musik-penuh`, `gending-badai`, `gending-teduh`

**rig (tokoh):** suara tokoh harus sesuai gender dan umurnya.

| rig | tokoh | gender | umur |
|---|---|---|---|
| `keeper` | Kakek penjaga | laki-laki | tua |
| `pengantar` | Cucu bercaping | laki-laki | anak |
| `murid` | Murid menara | laki-laki | anak |
| `guru` | Guru penjaga menara | laki-laki | tua |
| `drummer` | Penabuh drum | perempuan | anak |
| `jenderal` | Jenderal | laki-laki | dewasa |

### scene `kampung-pulang`

Pulang ke kampung saat fajar, perahu dan awak yang sama dengan laut-badai. Isi: `merapat` kampung menyambut; laut sudah tenang; `pulang` berjalan pulang bergandengan, membawa lentera yang sama.

style: style-02 · rig: keeper, pengantar

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `merapat` | `merapat` | `kampung-dini` | keeper, pengantar, perahu, lentera |
| `pulang` | `pulang` | `kampung-fajar` | keeper, pengantar, perahu, lentera |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `merapat` | sedang | 2.81 m, perlu `move` | tidak diukur |
| `pulang` | dekat | 0.5 m, perlu `move` | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `merapat` | 87 | `merapat.start`, `merapat.end` |
| `pulang` | 111 | `pulang.start`, `pulang.end`, `pulang.kontak` |

### scene `laut-badai`

Laut lepas malam hari: kakek dan cucu di perahu bercadik. Badai sampai reda. Motion dan camera boleh dicampur; campuran yang membuat kamera masuk air atau muka tertutup sudah dibuang. Isi motion, dan sudut camera bernama sama: `luas` betapa kecil perahu di hadapan laut; `haluan` haluan menghantam ombak, keduanya melawan; `cucu` rasa takut cucu, dilihat dari dekat; `kakek` kakek mengerahkan tenaga, lalu melihat sesuatu; `raja` ombak raja berdiri di depan mereka; `hantam` puncak ombak pecah di atas perahu, lentera padam; `nyala` lentera hidup lagi; mereka masih bersama; `lampu` lampu rumah terlihat di ujung laut. Acuan `kontak` = tiap kayuhan masuk air, `haluanN` = haluan menghantam ombak, `kilatN` = sambaran kilat.

style: style-02 · rig: keeper, pengantar

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `luas` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `haluan` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `cucu` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `kakek` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `raja` | `luas`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `hantam` | `luas`, `raja`, `hantam`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `nyala` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-badai` | keeper, pengantar, perahu, lentera |
| `lampu` | `luas`, `haluan`, `cucu`, `kakek`, `raja`, `hantam`, `nyala`, `lampu` | `laut-reda` | keeper, pengantar, perahu, lentera |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `luas` | luas | 1.3 m, perlu `move` | tidak ada |
| `haluan` | sedang | 0.4 m, perlu `move` | keeper, pengantar |
| `cucu` | dekat | 0.23 m, perlu `move` | pengantar |
| `kakek` | dekat | 0.27 m, perlu `move` | keeper |
| `raja` | dekat | 0.46 m, perlu `move` | tidak ada |
| `hantam` | dekat | 0.32 m, perlu `move` | keeper, pengantar |
| `nyala` | dekat | 0.28 m, perlu `move` | keeper, pengantar |
| `lampu` | dekat | 0.37 m, perlu `move` | tidak ada |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `luas` | 84 | `luas.start`, `luas.end`, `luas.kilat1`, `luas.kilat2`, `luas.haluan1`, `luas.haluan2`, `luas.haluan3`, `luas.haluan4`, `luas.kontak` |
| `haluan` | 72 | `haluan.start`, `haluan.end`, `haluan.kilat1`, `haluan.haluan1`, `haluan.haluan2`, `haluan.kontak` |
| `cucu` | 63 | `cucu.start`, `cucu.end`, `cucu.kilat1`, `cucu.haluan1`, `cucu.haluan2`, `cucu.kontak` |
| `kakek` | 72 | `kakek.start`, `kakek.end`, `kakek.kilat1`, `kakek.haluan1`, `kakek.haluan2`, `kakek.kontak` |
| `raja` | 82 | `raja.start`, `raja.end`, `raja.kilat1`, `raja.kilat2`, `raja.haluan1`, `raja.kontak` |
| `hantam` | 72 | `hantam.start`, `hantam.end`, `hantam.kilat1`, `hantam.hantam`, `hantam.haluan1`, `hantam.haluan2`, `hantam.haluan3`, `hantam.kontak` |
| `nyala` | 80 | `nyala.start`, `nyala.end`, `nyala.kilat1`, `nyala.haluan1`, `nyala.haluan2`, `nyala.kontak` |
| `lampu` | 77 | `lampu.start`, `lampu.end`, `lampu.kontak` |

### scene `medan-perang`

Medan perang mainan: penabuh drum cilik, jenderal, dan dua pasukan kayu yang hanya bergerak saat drum berbunyi. Boleh berdialog (rig drummer dan jenderal). Isi: `perang` dua pasukan kayu bertempur mengikuti drum seorang anak di atas menara; `jatuh` stik terlepas dari tangan penabuh di tengah pukulan; `stik` stik menghantam papan dan di belakangnya semua prajurit berhenti serentak; `beku` seluruh medan membeku di tengah tebasan, hanya si anak yang masih bergerak; `tanya` si anak bertanya kenapa semua berhenti; `kayu` muka prajurit musuh dari dekat: cat dan kayu, bukan orang; `pikir` si anak menimbang untuk tidak mengambil stiknya; `teriak` jenderal ikut membeku; hanya mulut dan matanya yang bisa memerintah; `ambil` tangan kecil menyambar stik; `genjot` si anak memukul makin cepat dan melihat prajurit mulai pecah; `pecah` tebasan terlalu cepat mematahkan lengan prajurit; `desak` jenderal yang bergerak lagi menyuruh memecahkan musuh lebih dulu; `mana` cat semua prajurit sudah terkelupas; kawan dan lawan sama saja; `gas` jenderal tidak peduli siapa yang tersisa; `roboh` barisan prajurit bertumbangan mengikuti drum yang terlalu cepat; `puncak` tangan masih menabuh sekuat tenaga, tetapi mata si anak berhenti di barisan musuh. Acuan `kontak` = tiap pukulan drum.

style: style-02 · rig: drummer, jenderal

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `perang` | `perang` | `medan-senja` | drummer, pasukan, drum |
| `jatuh` | `jatuh` | `medan-senja` | drummer, drum, stik |
| `stik` | `stik` | `medan-senja` | stik, pasukan |
| `beku` | `beku` | `medan-senja` | drummer, pasukan |
| `tanya` | `tanya` | `medan-senja` | drummer, drum |
| `kayu` | `kayu` | `medan-senja` | pasukan |
| `pikir` | `pikir` | `medan-senja` | drummer, stik, drum |
| `teriak` | `teriak` | `medan-senja` | jenderal |
| `ambil` | `ambil` | `medan-senja` | drummer, stik |
| `genjot` | `genjot` | `medan-senja` | drummer, drum, stik |
| `pecah` | `pecah` | `medan-senja` | pasukan |
| `desak` | `desak` | `medan-senja` | jenderal |
| `mana` | `mana` | `medan-senja` | drummer, pasukan, drum |
| `gas` | `gas` | `medan-senja` | jenderal |
| `roboh` | `roboh` | `medan-senja` | pasukan |
| `puncak` | `puncak` | `medan-senja` | drummer, drum, stik |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `perang` | luas | 1.94 m, perlu `move` | tidak diukur |
| `jatuh` | dekat | diam | tidak diukur |
| `stik` | dekat | diam | tidak diukur |
| `beku` | luas | diam | tidak diukur |
| `tanya` | dekat | diam | tidak diukur |
| `kayu` | dekat | 0.37 m, perlu `move` | tidak diukur |
| `pikir` | sedang | diam | tidak diukur |
| `teriak` | dekat | diam | tidak diukur |
| `ambil` | dekat | diam | tidak diukur |
| `genjot` | sedang | diam | tidak diukur |
| `pecah` | sedang | diam | tidak diukur |
| `desak` | dekat | diam | tidak diukur |
| `mana` | luas | 0.3 m, perlu `move` | tidak diukur |
| `gas` | dekat | 0.27 m, perlu `move` | tidak diukur |
| `roboh` | luas | 1 m, perlu `move` | tidak diukur |
| `puncak` | sedang | diam | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `perang` | 42 | `perang.start`, `perang.end`, `perang.benturan`, `perang.kontak` |
| `jatuh` | 36 | `jatuh.start`, `jatuh.end`, `jatuh.lepas`, `jatuh.sadar`, `jatuh.kontak` |
| `stik` | 30 | `stik.start`, `stik.end`, `stik.jatuh`, `stik.pantul`, `stik.diam` |
| `beku` | 42 | `beku.start`, `beku.end`, `beku.hening` |
| `tanya` | 54 | `tanya.start`, `tanya.end`, `tanya.cari` |
| `kayu` | 77 | `kayu.start`, `kayu.end` |
| `pikir` | 72 | `pikir.start`, `pikir.end`, `pikir.tunduk` |
| `teriak` | 60 | `teriak.start`, `teriak.end`, `teriak.lirik` |
| `ambil` | 21 | `ambil.start`, `ambil.end`, `ambil.raih` |
| `genjot` | 36 | `genjot.start`, `genjot.end`, `genjot.mulai`, `genjot.pecah`, `genjot.kontak` |
| `pecah` | 30 | `pecah.start`, `pecah.end`, `pecah.patah`, `pecah.kontak` |
| `desak` | 42 | `desak.start`, `desak.end`, `desak.tunjuk`, `desak.kontak` |
| `mana` | 42 | `mana.start`, `mana.end`, `mana.sadar`, `mana.kontak` |
| `gas` | 39 | `gas.start`, `gas.end`, `gas.kontak` |
| `roboh` | 30 | `roboh.start`, `roboh.end`, `roboh.tumbang`, `roboh.tumbang2`, `roboh.kontak` |
| `puncak` | 24 | `puncak.start`, `puncak.end`, `puncak.lihat`, `puncak.kontak` |

### scene `menara-matahari`

Menara tempat matahari kayu diputar naik tiap fajar: murid, guru yang ternyata mainan putar, kunci, roda, dan loteng. Tanpa dialog. Isi: `macet` matahari kayu naik berderak lalu macet di ufuk; `murid` harapan di muka murid berubah menjadi takut saat cahaya meredup; `kota` embun beku merambat ke kota dan jendelanya padam satu per satu; `gantungan` kuncinya tidak ada di gantungan; hanya bayangannya tertinggal; `putar` memutar roda dengan tangan; roda berbalik dan melempar murid; `jejak` jejak embun dari gantungan menuju tangga loteng; `loteng` kunci matahari menancap di punggung gurunya sendiri; `jari` jari guru bergerak hanya selama tersentuh cahaya; `pilih` mencabut kunci berarti menghentikan gurunya; `cabut` guru mencabut kuncinya sendiri, memberikannya, lalu berhenti; `pasang` dengan kunci itu mesinnya mau berputar; `terbit` matahari terangkat penuh dan membuka mata; `bangun` cahaya matahari menyentuh guru dan jarinya bergerak lagi; `berdua` mereka memutar matahari bersama; `ulang` fajar berikutnya mereka menunggu bersama; matahari mulai berderak lagi. Acuan `kontak` = langkah kaki (gantungan, loteng) atau ketukan mesin (macet, pilih, cabut, terbit, ulang).

style: style-02 · rig: murid, guru

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `macet` | `macet` | `menara-luar` | murid, matahari, menara, kota |
| `murid` | `murid` | `menara-galeri` | murid, menara |
| `kota` | `kota` | `menara-kota` | kota |
| `gantungan` | `gantungan` | `menara-roda` | murid, gantungan, menara |
| `putar` | `putar` | `menara-roda` | murid, roda, menara |
| `jejak` | `jejak` | `menara-roda` | murid, jejak, menara |
| `loteng` | `loteng` | `menara-loteng` | murid, guru, kunci, lentera |
| `jari` | `jari` | `menara-loteng` | guru, lentera |
| `pilih` | `pilih` | `menara-loteng` | murid, guru, kunci |
| `cabut` | `cabut` | `menara-loteng` | murid, guru, kunci |
| `pasang` | `pasang` | `menara-roda` | murid, kunci, roda |
| `terbit` | `terbit` | `menara-fajar` | murid, matahari, kota |
| `bangun` | `bangun` | `menara-loteng` | guru, loteng |
| `berdua` | `berdua` | `menara-pagi` | murid, guru, kunci, roda |
| `ulang` | `ulang` | `menara-luar` | murid, guru, matahari, menara |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `macet` | luas | diam | tidak diukur |
| `murid` | dekat | 0.25 m, perlu `move` | tidak diukur |
| `kota` | luas | 1.3 m, perlu `move` | tidak diukur |
| `gantungan` | sedang | 0.3 m, perlu `move` | tidak diukur |
| `putar` | sedang | diam | tidak diukur |
| `jejak` | sedang | 0.18 m, perlu `move` | tidak diukur |
| `loteng` | sedang | 0.27 m, perlu `move` | tidak diukur |
| `jari` | dekat | diam | tidak diukur |
| `pilih` | sedang | 0.25 m, perlu `move` | tidak diukur |
| `cabut` | sedang | 1.66 m, perlu `move` | tidak diukur |
| `pasang` | sedang | 0.17 m, perlu `move` | tidak diukur |
| `terbit` | sedang | 0.27 m, perlu `move` | tidak diukur |
| `bangun` | dekat | 0.33 m, perlu `move` | tidak diukur |
| `berdua` | sedang | 0.2 m, perlu `move` | tidak diukur |
| `ulang` | luas | diam | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `macet` | 77 | `macet.start`, `macet.end`, `macet.macet`, `macet.merosot`, `macet.kontak` |
| `murid` | 53 | `murid.start`, `murid.end` |
| `kota` | 63 | `kota.start`, `kota.end`, `kota.padam1`, `kota.padam2`, `kota.padam3`, `kota.padam4`, `kota.padam5` |
| `gantungan` | 72 | `gantungan.start`, `gantungan.end`, `gantungan.raih`, `gantungan.tepuk`, `gantungan.kontak` |
| `putar` | 89 | `putar.start`, `putar.end`, `putar.tarik1`, `putar.tarik2`, `putar.tarik3`, `putar.lepas`, `putar.jatuh` |
| `jejak` | 68 | `jejak.start`, `jejak.end`, `jejak.lihat`, `jejak.atas` |
| `loteng` | 72 | `loteng.start`, `loteng.end`, `loteng.lihat`, `loteng.kontak` |
| `jari` | 68 | `jari.start`, `jari.end`, `jari.cahaya`, `jari.gerak1`, `jari.gerak2`, `jari.gelap` |
| `pilih` | 72 | `pilih.start`, `pilih.end`, `pilih.sentuh`, `pilih.lepas`, `pilih.jendela`, `pilih.kontak` |
| `cabut` | 104 | `cabut.start`, `cabut.end`, `cabut.cabut`, `cabut.terima`, `cabut.beku`, `cabut.kontak` |
| `pasang` | 68 | `pasang.start`, `pasang.end`, `pasang.masuk`, `pasang.putar1`, `pasang.putar2`, `pasang.putar3` |
| `terbit` | 89 | `terbit.start`, `terbit.end`, `terbit.naik`, `terbit.buka`, `terbit.kontak` |
| `bangun` | 106 | `bangun.start`, `bangun.end`, `bangun.sinar`, `bangun.jari1`, `bangun.jari2`, `bangun.mata` |
| `berdua` | 65 | `berdua.start`, `berdua.end`, `berdua.putar1`, `berdua.putar2`, `berdua.putar3` |
| `ulang` | 58 | `ulang.start`, `ulang.end`, `ulang.kontak` |

### scene `probe-01`

Adegan yang sudah ada: dermaga malam/senja, meja, kotak, tokoh penjaga. Satu berkas JSON di folder ini = satu adegan.

style: style-02 · rig: keeper

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `buka-kotak` | `depan`, `samping` | `dermaga-malam` | keeper, kotak, kertas, meja, lentera |
| `buka-kotak` | `depan` | `dermaga-senja` | keeper, kotak, kertas, meja |
| `jalan-berhenti` | `penuh` | `dermaga-malam`, `dermaga-senja` | keeper |
| `jalan-berhenti` | `serong` | `dermaga-senja` | keeper |
| `ekspresi` | `muka` | `dermaga-malam`, `dermaga-senja` | keeper |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `depan` | sedang | diam | tidak diukur |
| `samping` | sedang | diam | tidak diukur |
| `penuh` | sedang | 1.5 m, perlu `move` | tidak diukur |
| `serong` | sedang | 1.5 m, perlu `move` | tidak diukur |
| `muka` | dekat | diam | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `buka-kotak` | 72 | `buka-kotak.start`, `buka-kotak.end`, `buka-kotak.tutup-gerak`, `buka-kotak.tutup-terbuka`, `buka-kotak.kertas-getar`, `buka-kotak.kertas-terbang`, `buka-kotak.lihat-kertas`, `buka-kotak.tangan-naik`, `buka-kotak.lirik-kotak`, `buka-kotak.lihat-lagi` |
| `jalan-berhenti` | 66 | `jalan-berhenti.start`, `jalan-berhenti.end`, `jalan-berhenti.berhenti`, `jalan-berhenti.menoleh`, `jalan-berhenti.kontak` |
| `ekspresi` | (jumlah expressions - 1) x 24 + 12 | `ekspresi.start`, `ekspresi.end`, `ekspresi.<nama>` |

### scene `probe-03-dua-tokoh`

Anak pengantar dan kakek penjaga di dermaga. Gerak `serah`: anak datang, menyerahkan kotak merah, kotak bergetar, keduanya kaget. Ekspresi di gerak `serah` sudah terikat.

style: style-02 · rig: keeper, pengantar

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `serah` | `depan` | `dermaga-malam`, `dermaga-senja` | keeper, pengantar, kotak |
| `serah` | `samping` | `dermaga-malam` | keeper, pengantar, kotak |
| `ekspresi` | `muka-anak` | `dermaga-malam` | pengantar |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `depan` | sedang | diam | tidak diukur |
| `samping` | sedang | diam | tidak diukur |
| `muka-anak` | dekat | diam | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `serah` | 144 | `serah.start`, `serah.end`, `serah.sampai`, `serah.sodor`, `serah.raih`, `serah.pindah`, `serah.lepas`, `serah.dekap`, `serah.getar`, `serah.kontak` |
| `ekspresi` | (jumlah expressions - 1) x 24 + 12 | `ekspresi.start`, `ekspresi.end`, `ekspresi.<nama>` |

### scene `probe-04-kampung`

Kampung di atas air dengan lima waktu dan pilihan hujan; kakek penjaga saja. Isi kamera: `tinggi` peta: dermaga, jembatan, warung, menara dalam satu bingkai; `mata` kakek di rumahnya, lentera sebagai kunci; `dekat` muka dan serat kayu; `sedang` tokoh di jembatan, jaring di sebelah; `bawah` tokoh tampak berwibawa; `atas` tokoh kecil di atas air; `warung` lokasi cerita kedua; `rumah` tangga tiga anak, tempayan, siluet jendela; `bahu` melihat meja warung dari balik bahu; `detail` peti ikan dan tali tambat; `hidup` pendayung lewat, menara jaga, kampung seberang; `jemuran` jemuran, perahu tambat, rumah kakek; `gerak` melacak kakek pulang; warung tertinggal, menara tetap terlihat; `fokus` pindah fokus dari kakek ke menara; `orbit` orbit kecil; `potong` lebar, dekat, dari bawah: tiga potongan di satu sisi garis aksi.

style: style-02 · rig: keeper

`motion` dan `camera` boleh dicampur selama ada di baris yang sama. Yang tidak tercantum ditolak, misalnya karena kamera masuk air atau muka tertutup. Pilih karena motivasi, bukan variasi.

| motion | camera (pilih satu) | set (pilih satu) | benda yang tampak |
|---|---|---|---|
| `diam` | `tinggi`, `mata`, `dekat`, `sedang`, `bawah`, `atas`, `warung`, `rumah`, `bahu`, `detail`, `hidup`, `jemuran` | `kampung-malam`, `kampung-malam-hujan`, `kampung-dini`, `kampung-dini-hujan`, `kampung-pagi`, `kampung-pagi-hujan`, `kampung-siang`, `kampung-siang-hujan`, `kampung-senja`, `kampung-senja-hujan` | keeper |
| `jalan-pulang` | `gerak` | `kampung-malam`, `kampung-malam-hujan`, `kampung-dini`, `kampung-dini-hujan`, `kampung-pagi`, `kampung-pagi-hujan`, `kampung-siang`, `kampung-siang-hujan`, `kampung-senja`, `kampung-senja-hujan` | keeper |
| `pindah-fokus` | `fokus` | `kampung-malam`, `kampung-malam-hujan`, `kampung-dini`, `kampung-dini-hujan`, `kampung-pagi`, `kampung-pagi-hujan`, `kampung-siang`, `kampung-siang-hujan`, `kampung-senja`, `kampung-senja-hujan` | keeper |
| `orbit` | `orbit` | `kampung-malam`, `kampung-malam-hujan`, `kampung-dini`, `kampung-dini-hujan`, `kampung-pagi`, `kampung-pagi-hujan`, `kampung-siang`, `kampung-siang-hujan`, `kampung-senja`, `kampung-senja-hujan` | keeper |
| `tiga-potong` | `potong` | `kampung-malam`, `kampung-malam-hujan`, `kampung-dini`, `kampung-dini-hujan`, `kampung-pagi`, `kampung-pagi-hujan`, `kampung-siang`, `kampung-siang-hujan`, `kampung-senja`, `kampung-senja-hujan` | keeper |

| camera | ukuran | gerak kamera | muka yang terbaca |
|---|---|---|---|
| `tinggi` | luas | diam | tidak diukur |
| `mata` | luas | diam | tidak diukur |
| `dekat` | dekat | diam | tidak diukur |
| `sedang` | sedang | diam | tidak diukur |
| `bawah` | sedang | diam | tidak diukur |
| `atas` | luas | diam | tidak diukur |
| `warung` | luas | diam | tidak diukur |
| `rumah` | luas | diam | tidak diukur |
| `bahu` | sedang | diam | tidak diukur |
| `detail` | dekat | diam | tidak diukur |
| `hidup` | luas | diam | tidak diukur |
| `jemuran` | luas | diam | tidak diukur |
| `gerak` | luas | 2.96 m, perlu `move` | tidak diukur |
| `fokus` | sedang | diam | tidak diukur |
| `orbit` | sedang | 0.72 m, perlu `move` | tidak diukur |
| `potong` | luas | 6.33 m, perlu `move` | tidak diukur |

| motion | durationFrames minimal | acuan waktu untuk events |
|---|---|---|
| `diam` | 24 | `diam.start`, `diam.end` |
| `jalan-pulang` | 82 | `jalan-pulang.start`, `jalan-pulang.end`, `jalan-pulang.kontak` |
| `pindah-fokus` | 48 | `pindah-fokus.start`, `pindah-fokus.end` |
| `orbit` | 72 | `orbit.start`, `orbit.end` |
| `tiga-potong` | 72 | `tiga-potong.start`, `tiga-potong.end` |
