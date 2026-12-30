# Bahasa cerita.txt

## Kerangka, salin lalu isi
```
JUDUL ...
TEMPAT gang waktu=malamlukis ramai=0 benih=7

ORANG bocah = utama
ORANG pak = Bambang senter
ANCAMAN keranda = keranda
BENDA rantang = kotak 0,.09,0 .22,.18,.22 logam #4a9fb5

MULAI satu kalimat: apa yang salah sejak detik pertama
  siapa laku siapa
  siapa bilang "kalimatnya" teriak

TAPI satu kalimat: apa yang menghalangi
  ...

MAKA satu kalimat: akibatnya
  ...
```
Baris momen (`MULAI` `MAKA` `TAPI` `SEMENTARA`) tidak menjorok. Baris kejadian menjorok dua spasi. `#` di depan kata = catatan.

## Momen
| Kata | Artinya |
|---|---|
| `MULAI` | momen pertama. Harus langsung ada kejadian: ancaman, orang lari, atau teriakan |
| `MAKA` | akibat dari momen sebelumnya |
| `TAPI` | yang diinginkan tadi terhalang |
| `SEMENTARA` | orang lain, di waktu yang sama |

`LALU`, `KEMUDIAN`, dan `TERUS` ditolak: itu cuma urutan, bukan sebab.
Satu momen 2 sampai 7 detik.

## Kejadian: `siapa laku siapa`
**Badan. Diteruskan sampai ada baris yang menggantinya:**
`diam` `jalan` `lari` `kejar` `mundur` `berhenti` `jatuh` `bangun` `jongkok` `duduk` `pergi` `datang`

**Lapisan. Ditumpuk di atas gerak badan, jadi orang bisa lari sambil bicara:**
`bilang "..."` `lihat` `nengok` `lambai` `tunjuk` `tahan` (dua tangan ke depan) `ulur` `dada` (tangan di dada) `tutupmuka` `angguk` `geleng` `rasa takut` `pegang` `kasih` `lepas`

**Rasa:** biasa senang takut panik bingung sedih marah kaget heran lega tegar malu. Boleh langsung di belakang laku: `pak bilang "Siapa?" takut`.
**Cara bicara:** `teriak` `pelan` `bisik` `ke kamera`.

**Ancaman yang melayang (keranda):** `melayang` (di atas orang) `mengintai` (jauh di belakang) `dekati` `kejar` `turun` `hadang` `telan` `guncang` `ketuk` (dari dalam) `pergi`

**Alam:** `lampu mati` `lampu nyala` `kejadian gempa` `kejadian kilat` `sisa sandal` (cuma ini yang tertinggal)

## Waktu
Baris berjalan berurutan. `sambil` di depan baris = mulai bersamaan dengan baris di atasnya. `jeda .5` = diam setengah detik. Kalimat orang tidak pernah bertabrakan, mesin yang mengantre.

## Tempat
`kampung` `pasar` `kota` `gang` `dermaga` `sawah` `hutan` `kuburan` `ruang isi=kantor`
Isi ruang: rumah tamu dapur kelas kantor klinik warung duka.
Waktu: `malamlukis` (malam yang paling cantik) pagi siang sore senja malam tengahmalam mendung.
`ramai=0` (tidak ada orang) sampai `1` (penuh). `benih=` angka bebas: angka lain, tempatnya lain.

**Pindah tempat:** tulis dua baris `TEMPAT`, lalu `TAPI @2 ...`. Yang disebut di momen itu ikut pindah. Yang tidak disebut tertinggal, sampai kamu menulis `satpam datang rina`.

## Orang
`utama` = anak yang jadi tokoh tetap. Warga lain, pilih sesuai umur dan tingginya:
anak: Dodo 3, Kirana 4, Bagas 5, Rafi 7, Sekar 8, Nabila 9, Gilang 10, Wulan 12, Seno 12 · remaja: Iqbal 14, Tasya 16, Yohanes 17, Hana 17 · dewasa: Laras 20, Reza 22, Maya 25, Joko 27, Kevin 29, Rina 30, Agus 33, Dewi 35, Bambang 39, Yati 43, Hasan 46, Surti 49, Togar 52, Murni 55 · tua: Pak Slamet 63, Opa Liem 66, Nek Inah 68, Mbah Karto 71, Nek Asih 75
Tambah `senter` atau `petromax` di belakang namanya kalau ia membawanya.

## Barang
`BENDA nama = barang`, lalu `sari pegang nama`, `ibu kasih nama sari` atau `ibu kasih sari`, `sari lepas nama`.
Barang jadi: ember tong galon jerigen karung peti kardus keranjang payung panci pot sandal kucing ayam cangkul bendera. Bentuk sendiri: `kotak x,y,z lebar,tinggi,dalam bahan #warna` (meter). Bahan: papan logam kain kertas anyam kaca karung polos.
Barang yang penting harus sudah kelihatan dipegang **sebelum** dibicarakan.

## Salah dan benar
**1. Lari, lalu tiba-tiba berdiri bicara**
```
salah:  bocah bilang "Tungguin!" teriak
        bocah berhenti                      <- kenapa berhenti? kerandanya masih di belakang
        bocah bilang "Dia di belakangku."
benar:  bocah nengok keranda                <- ia lihat dulu
        bocah bilang "Dia di belakangku."   <- sambil tetap lari
        bocah nengok keranda
        bocah jatuh                         <- karena menengok, ia tersandung
```
**2. Ditangkap tanpa sebab**
```
salah:  keranda telan bocah                 <- ia masih lari, kok bisa kena?
benar:  bocah jatuh
        keranda telan bocah
```
**3. Kalimat yang menjelaskan gambar**
```
salah:  pak bilang "Aku takut sekali melihat keranda terbang itu!"
benar:  pak bilang "Jangan ke sini!" teriak
        pak pergi                           <- takutnya kelihatan
```
**4. Muncul tiba-tiba**
```
salah:  surti bilang "Berhenti kamu!"       <- dari mana dia?
benar:  surti datang dodo
        surti tahan
        surti bilang "Berhenti kamu!" teriak
```
**5. Memberi dari jauh**: `kasih` membuat orangnya berjalan mendekat dulu. Tidak perlu ditulis.

## Kamera
**Jangan ditulis.** Mesin memilih: dari mata orang yang pertama melihat ancaman, muka orang yang bicara, ikut lari, turun ke tanah waktu jatuh. Ia cuma memotong gambar kalau yang ditonton berganti orang, tempat, atau arah.
Terpaksa saja: `kamera lebar bocah`, `kamera mata pak`, `kamera dekat bocah`, satu baris di dalam momen.

## Yang ditambahkan mesin sendiri
Berhenti sebelum duduk, bangun sebelum lari, jatuh sebelum tertelan, datang sebelum bicara, berjalan sebelum memberi. Semuanya dicetak di `CATATAN`. Baca: kalau bukan itu maksudmu, tulis sendiri barisnya.
