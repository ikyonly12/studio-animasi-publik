# Audit 134 keyword

Dipakai untuk **diagnosis**, bukan daftar efek. Status menurut kode dan gambar uji versi 2.0.0 (pembaruan gambar 2.1.0 ada di PERUBAHAN.md); penilaiannya pendapat pembuat, belum diperiksa orang lain.

Jumlah: 86 baik, 30 perlu revisi, 18 tergantung cerita atau tidak ada.

## Mulai dari gejala

| Gejala | Periksa |
|---|---|
| Dunia seperti panggung sempit | W11, W14, W20, V09, V16. Turunkan kamera setinggi mata, tambah jalur dan `far` |
| Benda seperti balok polos | V23, V26, V35. Tambah `items` yang dipakai, bukan hiasan |
| Kamera ramai tetapi monoton | V15, V19, V77. Hapus gerak yang `why`-nya kosong |
| Benda melayang | V43, V44, V69. Periksa tinggi titik `points` |
| Still bagus, video lemah | V64 sampai V77. Putar `cuplik` tanpa suara |

## Lima masalah terbesar 1.0 dan perbaikannya

| Gejala | Sebab | Perubahan |
|---|---|---|
| Dunia polos dan datar | warna rata tanpa bahan | `engine/render/materi.js`, `derau.js`: tekstur padat dalam meter |
| Siang kusam, benda melayang | cahaya rata, bayangan kecil | `engine/world/cahaya.js`, `panggung.js`: satu matahari, bayangan mengikuti shot, bayangan kontak |
| Tangan tidak bercerita | pose tangan ditulis manual | `engine/characters/akting.js`: benda memimpin, tangan mencari titik pegang |
| Kamera monoton dan tertutup | sudut ditulis tanpa diperiksa | `engine/director/kamera.js`, `engine/seni/arahan.js` |
| Hanya bisa satu cerita | adegan ditulis sebagai kode | `engine/director/naskah.js`: episode adalah data |

## Tabel

| ID | Keyword | Status | Catatan |
|---|---|---|---|
| W01 | Sejarah | tergantung cerita / tidak ada | keputusan seri |
| W02 | Budaya | tergantung cerita / tidak ada | keputusan seri |
| W03 | Struktur sosial | tergantung cerita / tidak ada | keputusan blocking episode |
| W04 | Ekonomi | baik | `goods` pada gerai, tumpukan, dan tali; pedagang di `folk` |
| W05 | Teknologi | baik | `machines` berputar pada event penyebab, bukan sejak awal |
| W06 | Hukum dunia | baik | `world_rule` dan `rule` wajib diisi |
| W07 | Tradisi | tergantung cerita / tidak ada | keputusan seri |
| W08 | Kepercayaan | tergantung cerita / tidak ada | keputusan seri |
| W09 | Konflik warga | cukup | `crowd`: warga menoleh, kaget, atau bersorak pada kejadian utama; belum ada konflik antarwarga |
| W10 | Hubungan pribadi | tergantung cerita / tidak ada | keputusan akting |
| W11 | Tata kota | baik | jalur, plaza, air, dan bangunan ditulis sebagai denah; `papan` menyertakan gambar atas |
| W12 | Hierarki lokasi | baik | menara dan warung memimpin bidang pada papan uji |
| W13 | Transportasi | perlu revisi | lebar jalur ditulis, tetapi muatan tidak diuji otomatis |
| W14 | Landmark | baik | letak tetap untuk semua shot |
| W15 | Elevasi | perlu revisi | tanah aksi datar; undakan dan lantai atas belum bisa dipijak |
| W16 | Topografi | perlu revisi | hanya gelombang tanah jauh dan bukit latar |
| W17 | Interior dan eksterior | perlu revisi | ruang dalam dan bangunan luar dua tempat terpisah |
| W18 | Skala | baik | pintu, meja, dan jangkauan tangan dalam meter yang sama |
| W19 | Publik dan privat | tergantung cerita / tidak ada | keputusan denah |
| W20 | Dunia luar frame | baik | bukit, rumah, dan pohon melingkar juga ada di belakang kamera |
| W21 | Bahasa arsitektur | baik | fondasi batu, rangka kayu, plester, genteng |
| W22 | Konstruksi | baik | tiang, balok, kuda-kuda, tritisan |
| W23 | Fasad | baik | rumah, bengkel, warung, gudang, bulat, menara berbeda bukaan |
| W24 | Atap | baik | genteng satuan dengan kemiringan dan bayangan |
| W25 | Pintu dan jendela | perlu revisi | kusen berkedalaman; daun belum bisa dibuka dalam cerita |
| W26 | Ornamen | baik | nok, lampion, kanopi; tidak diulang di semua bangunan |
| W27 | Fondasi | baik | semua bangunan berdiri di atas batu |
| W28 | Sambungan | perlu revisi | balok bertemu tiang; pasak dan ikatan belum dimodelkan |
| W29 | Usia bangunan | baik | aus tepi, cat terkelupas, noda dari tekstur padat |
| W30 | Fungsi ruang | tergantung cerita / tidak ada | diuji lewat perbuatan episode |
| W31 | Alat kerja | baik | 15 jenis benda dengan titik pegang |
| W32 | Benda pribadi | baik | pemilik benda tercatat per frame |
| W33 | Informasi | perlu revisi | papan tersedia, simbolnya belum bisa ditulis per seri |
| W34 | Pengumuman | tergantung cerita / tidak ada | belum ada poster |
| W35 | Jejak aktivitas | perlu revisi | isi rak tetap; belum berubah sesudah dipakai |
| W36 | Bekas penggunaan | perlu revisi | aus mengikuti tepi, belum titik sentuh |
| W37 | Dampak cerita | baik | `state` benda dan `delta` kanon |
| W38 | Petunjuk | baik | urutan `events` mengatur kapan petunjuk terlihat |
| W39 | Musim | perlu revisi | hanya lewat warna, kelopak, dan cuaca |
| W40 | Kebutuhan warga | tergantung cerita / tidak ada | keputusan seri |
| W41 | Aktivitas mandiri | perlu revisi | warga berjalan dan berhenti; belum punya tugas tangan |
| W42 | Interaksi | baik | serah terima dengan satu pemilik per frame, dites |
| W43 | Fauna | tergantung cerita / tidak ada | hanya bunyi |
| W44 | Kendaraan | tergantung cerita / tidak ada | belum ada |
| W45 | Perdagangan | tergantung cerita / tidak ada | belum ada |
| W46 | Cuaca | baik | langit, cahaya, basah, hujan, dan tetes dari satu sumber |
| W47 | Angin | baik | satu arah dan fase untuk daun, rumput, kain, rambut |
| W48 | Kehidupan interior | perlu revisi | jendela menyala, tanpa siluet |
| W49 | Kehidupan jauh | perlu revisi | terbatas pada `folk` |
| W50 | Perjalanan waktu | baik | profil cahaya per episode, bisa berubah di tengah |
| V01 | Shape language | baik | lima siluet tokoh, enam bangunan |
| V02 | Silhouette readability | baik | terbaca pada papan 300 piksel |
| V03 | Visual hierarchy | perlu revisi | area tengah kadang ramai pada tempat dengan banyak bangunan |
| V04 | Value grouping | perlu revisi | malam dan reda baik; sore masih cenderung merata di tengah |
| V05 | Color scripting | baik | profil cahaya bisa berganti menurut event |
| V06 | Scale hierarchy | baik |  |
| V07 | Visual rest areas | perlu revisi | bergantung denah; belum diperiksa otomatis |
| V08 | Foreground framing | perlu revisi | bisa lewat `cam`; tidak diusulkan otomatis |
| V09 | Depth staging | baik |  |
| V10 | Occlusion cues | baik |  |
| V11 | Leading lines | tergantung cerita / tidak ada | keputusan denah |
| V12 | Negative space | baik | kamera memberi ruang ke arah pandang |
| V13 | Atmospheric perspective | baik | kabut menurut jarak dan profil |
| V14 | Motion parallax | baik | geometri dan kamera sungguhan |
| V15 | Shot scale progression | baik | `cek` menegur ukuran berulang |
| V16 | Camera height and pitch | baik | `cek` menegur tinggi yang monoton |
| V17 | Focal length and field of view | baik | lensa menurut ukuran shot |
| V18 | Perspective compression | baik | `lens` per shot |
| V19 | Motivated camera movement | baik | `why` wajib; alasan kembar ditegur |
| V20 | Depth of field and focus pull | baik | `focus` dua sasaran |
| V21 | Screen direction and eyeline match | baik | pemeriksa garis aksi |
| V22 | Modular environment kit | baik |  |
| V23 | Bevel and edge treatment | baik |  |
| V24 | Thickness and cross-section | baik |  |
| V25 | Joinery and seams | perlu revisi | lihat W28 |
| V26 | Secondary forms | baik |  |
| V27 | Controlled procedural variation | baik | acak per nama, tidak bergeser saat benda lain dihapus |
| V28 | Level of detail | perlu revisi | bangunan jauh lebih ringan; pohon jauh belum |
| V29 | UV mapping and texel density | baik | diganti tekstur padat dalam meter |
| V30 | Albedo variation | baik |  |
| V31 | Roughness mapping | baik |  |
| V32 | Normal and bump mapping | baik | dari tinggi prosedural |
| V33 | Displacement mapping | tergantung cerita / tidak ada | relief cukup dari geometri dan bump |
| V34 | Directional grain and anisotropy | baik | serat mengikuti batang; pantulan anisotropik tidak ada |
| V35 | Weathering and edge wear | baik |  |
| V36 | Motivated lighting | baik |  |
| V37 | Directional sunlight | baik | satu arah per profil |
| V38 | Key-to-fill ratio | baik |  |
| V39 | Rim and back lighting | baik |  |
| V40 | Bounce lighting and color bleeding | perlu revisi | warna pantul dari kubah dan hemisfer, bukan bidang terdekat |
| V41 | Global illumination | tergantung cerita / tidak ada | tidak ada; pantulan adalah pendekatan |
| V42 | Practical lights | baik | empat lampu terdekat, tanpa bayangan sendiri |
| V43 | Cast and receive shadows | baik |  |
| V44 | Contact shadows | baik |  |
| V45 | Ambient occlusion | perlu revisi | pendekatan dari kubah berbayang, tanpa SSAO |
| V46 | Shadow bias and penumbra | baik |  |
| V47 | Specular highlights and reflections | baik | batu basah, logam, keramik |
| V48 | Volumetric light scattering | tergantung cerita / tidak ada | tidak ada berkas cahaya |
| V49 | Height fog and haze | perlu revisi | kabut jarak saja |
| V50 | Branching hierarchy | baik | batang, cabang, ranting |
| V51 | Canopy massing and negative space | baik |  |
| V52 | Leaf clustering and orientation | baik |  |
| V53 | Leaf translucency | baik |  |
| V54 | Ground cover and root integration | perlu revisi | rumput ada; akar sederhana |
| V55 | Wind field and phase offset | baik |  |
| V56 | Environmental FX interaction | perlu revisi | tetes dan uap; percik hujan tidak bereaksi pada tokoh |
| V57 | Character model consistency | baik |  |
| V58 | Anatomical articulation | baik |  |
| V59 | Facial rig and expression range | baik | 24 perasaan |
| V60 | Gaze targeting | baik |  |
| V61 | Hand posing and grip | baik | jangkauan dites; ketepatan ibu jari dinilai mata |
| V62 | Line of action | perlu revisi | badan condong saat bekerja; pose besar masih lembut |
| V63 | Asymmetry and micro-expressions | baik |  |
| V64 | Anticipation | baik |  |
| V65 | Timing and spacing | baik |  |
| V66 | Motion arcs | baik |  |
| V67 | Weight shift and balance | perlu revisi | ada saat melangkah; mengangkat beban belum |
| V68 | Foot locking and inverse kinematics | baik | geser di bawah 2 cm per frame, dites |
| V69 | Contact constraints and prop handoff | baik | dites |
| V70 | Follow-through and overlapping action | baik | pegas pada rambut, lengan, benda |
| V71 | Visual storytelling | baik | contoh payung dan kincir; tanpa penguji manusia |
| V72 | Blocking and staging | perlu revisi | mesin menolak yang tertutup, tidak mengarang blocking |
| V73 | Setup and payoff | baik | `setup`, `change`, `proof` wajib |
| V74 | Reveal and information control | baik | lima susunan di ARAHAN |
| V75 | Cut on action | baik | `cek` menegur potongan di frame kontak |
| V76 | Reaction timing | baik |  |
| V77 | Shot rhythm and contrast | baik |  |
| V78 | Linear workflow and color management | baik |  |
| V79 | Exposure and tone mapping | baik |  |
| V80 | Bloom and highlight roll-off | baik |  |
| V81 | Anti-aliasing and temporal stability | perlu revisi | pola jauh ditipiskan menurut piksel; belum dinilai pada layar besar |
| V82 | Motion blur and shutter angle | baik |  |
| V83 | Mobile safe zones and contrast | perlu revisi | subtitle dijauhkan dari wajah dan area tombol; subjek tidak diperiksa terhadap UI |
| V84 | Deterministic rendering and shard continuity | baik | pose dites; piksel antarbagian dibandingkan |
