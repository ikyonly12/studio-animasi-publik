// pied-piper: diisi dari atas ke bawah. Panduan satu halaman: references/cepat.md. Cek: node tools/cek.mjs --scene pied-piper
import * as S from '../engine/shapes.js';
import { dariShot, jadwal, kameraKartu, buatFilm, patung } from '../engine/film.js';
import { rancang } from '../engine/rancang.js'; // references/set.md
import { bahan, SILUET } from '../engine/bahan.js';
import { monster } from '../engine/monster.js'; // hanya kalau naskahnya punya lawan bukan manusia: references/aksi.md
import { genggam } from '../engine/benda.js';

// Semua isi berkas ini lahir dari scenes/pied-piper.naskah.md. Caranya: references/dari-naskah.md. Hindari membuka film lain untuk ditiru.

// TAHAP 1: CERITA. Isi ini, ASAL, dan SHOT, lalu cek. Hindari menggambar dulu.
// Sumber: Lüneburg manuscript lewat Wikipedia, Grimm Deutsche Sagen 1816 lewat Ashliman, Britannica Hameln; dibaca di scenes/pied-piper.riset.md.
// Dipilih: lapisan tertua tanpa tikus dulu, lalu lapisan Grimm dengan tikus dan penolakan bayaran.
// Tambahan: wali kota sebagai pembicara penolakan warga; jaket tertinggal di jalan sunyi.
const CERITA0 = {
  masalah: 'Peniup pipa perak mengambil 130 anak keluar gerbang timur Hamelin dan tidak ada jejak mereka.',
  taruhan: 'Para ibu kehilangan anak-anak mereka selamanya dan kota kehilangan jawaban tentang apa yang terjadi.',
  andai: 'Bagaimana kalau cerita yang semua orang kenal, tikus dan upah yang ditolak, bukan bagian tertua legenda ini?',
  tanya: 'Lapisan mana yang benar: anak-anak yang begitu saja lenyap, atau balas dendam peniup yang tidak dibayar?',
  harga: 'Hamelin membayar dengan 130 anak dan satu jalan yang selamanya dibiarkan tanpa musik.',
  balasan: 'Jalan yang dulu penuh anak dan musik pipa kini kosong dan sunyi, hanya jaket satu anak tertinggal.',
  buktiTaruhan: { kutipan: 'He took one hundred thirty children', risiko: '130 anak hilang dan para ibu tidak menemukan jejak apa pun' },
  tokoh: 'children', tujuan: 'n1', lawan: ['piper', [1,2,3,5,6,9,11,12,14]] };
export const PEMBUKA = { mulai: 0, tegak: 2.4, masalah: 'Peniup besar di gerbang timur meniup pipa perak sementara barisan anak sudah bergerak keluar kota.' };
/** Sebutannya di naskah, disalin persis. Yang tidak ada di naskah: 'tambahan: kenapa perlu' (paling banyak dua). Benda di tangan ditambah di sini juga. */
export const ASAL = { piper: 'young man', mayor: 'tambahan: wali kota mewakili warga yang menolak membayar dalam versi kemudian', ibuA: 'Their mothers', ibuB: 'Their mothers', ibuC: 'Their mothers', anakJaket: 'One boy', wargaA: 'They', gerbangTimur: 'east gate', jalanTua: 'town', calvary: 'hill called Calvary', kotaLain: 'town after town', weser: 'tambahan: sungai Weser tempat tikus versi Grimm ditenggelamkan', balai: 'They refused to pay him', jalanSunyi: 'one street silent', pipaPerak: 'silver pipe', jaket: 'jacket', kantongEmas: 'gold' };
/** Temuan di scenes/pied-piper.riset.md yang melahirkannya: 'T3 T7: apa yang jadi terlihat karena temuan itu'. Kerjakan risetnya dulu: references/riset-kisah.md. Benda di tangan ditambah di sini juga. */
export const RISET = {
  piper: 'T1 T11: pemuda tampan berpakaian bagus dan mantel banyak warna, bukan monster',
  mayor: 'T3 T9: pejabat kota kaya berantai jabatan dan mantel tebal yang menolak membayar',
  ibuA: 'T1 T14: ibu berkerudung dan celemek mencari anaknya dari kota ke kota',
  ibuB: 'T1 T13: ibu tinggi bercelemek membawa selendang anak yang hilang',
  ibuC: 'T1: ibu tua bungkuk bertongkat ikut mencari tanpa jejak',
  anakJaket: 'T5: anak berkemeja yang berbalik mengambil jaketnya dan selamat',
  wargaA: 'T14: warga pembuat roti bercelemek tepung di kota pasar',
  gerbangTimur: 'T7 T13: gerbang batu timur Hamelin dengan rumah rangka kayu dan jalan keluar anak-anak',
  jalanTua: 'T8 T13: jalan batu sempit rumah setengah kayu tempat pipa terdengar ke setiap pintu',
  calvary: 'T1 T7: bukit Calvary di luar gerbang tempat barisan lenyap tanpa jejak',
  kotaLain: 'T1 T13: gerbang dan menara kota lain yang didatangi para ibu mencari anak',
  weser: 'T6 T15: sungai Weser tempat gerombolan tikus versi kemudian mengikuti pipa ke air',
  balai: 'T3 T13: balai kota dengan meja dewan dan kantong emas upah yang ditolak',
  jalanSunyi: 'T8: jalan tanpa drum yang kosong, tanpa musik dan tarian, jaket tertinggal',
  pipaPerak: 'T12: pipa perak bentuk aneh berkilau di tangan peniup dekat mulut',
  jaket: 'T5: jaket anak yang membuatnya berbalik dan selamat',
  kantongEmas: 'T3: kantong emas upah yang dijanjikan lalu ditolak warga' };
/** kutip = kata-kata naskah yang digambar shot ini, disalin persis. Jumlah, panjang, dan urutan shot ikut ceritanya: tambah atau buang bloknya.
 *  Semua detik di dalam satu blok dihitung dari AWAL SHOT ITU. Tambahkan di shot yang tepat: tujuan: true (kalimat pertamanya menyebut apa yang dikejar), lawan: true (lawan terlihat), balikan: [detik, 'apa'], puncak: [detik, 'perubahan yang terlihat'].
 *  sebab: ['makanya|tapi|sementara|lalu', nomor shot, 'kenapa', 'bukti: nama yang berubah di shot itu dan masih terlihat di awal shot ini'].
 *  ukuran dibiarkan '' = mesin memilih dari kenapa. Boleh juga: serong, sudut, lensa, gerak, sisi, jarak, kuasa, benda, emosi, warna, suasana, rasa, tatap: { piper: 'nama' }, letak: { piper: [x, 0, z] }, pegang: { benda: 'piper.A' }, bunyi: [[detik, 'nama', keras]].
 *  aksi: [[detik, 'gerak', { siapa, ke, kata: 'kata kerja di kutip yang menyuruh gerak ini' }]] (references/aksi.md); dunia: { bagian: [detik, 'keadaan'] } (references/set.md). */
export const SHOT = [
  { lama: 7.0, tempat: 'gerbangTimur', kutip: 'They refused to pay him. He took one hundred thirty children. That is how Hamelin tells it now.', gambar: 'Peniup besar berpakaian tambal warna-warni meniup pipa perak di gerbang timur, barisan anak bergerak keluar, orang dewasa tertinggal di belakang gerbang', kata: [[0.02, 'narator', 'They refused to pay him. He took one hundred thirty children.'], [4.3, 'narator', 'That is how Hamelin tells it now.']], kenapa: 'ungkap', berubah: 'Barisan anak meninggalkan kota mengikuti pipa', serong:12, lihat: ['piper', 'ibuA'], aksi: [[0, 'lari', { siapa: 'piper', dari: [-0.95, -0.65], sampai: [-0.55, -1.25], kata: 'took' }]], dunia: { gerbang: [0.6,'terbuka'], barisanAnak: [1.2,'goyang'] }, lawan:true, tujuan:true, balikan:[1.2,'anak-anak sudah bergerak keluar kota'], emosi:{piper:'tekad',ibuA:'takut'}, suasana:'senja', rasa:'tegang', ukuran:'sedang', tatap:{piper:'ibuA',ibuA:'piper'}, pegang:{pipaPerak:'piper.A'}, benda:{pipaPerak:'pemicu'}, detail:[{apa:'pipa perak berkilau di mulut peniup',serong:12, lihat:'pipaPerak',besar:0.12,pada:1.5}] , reaksi: [4.6,'ibuA','tangan terulur ke barisan anak'] },
  { lama: 6.5, tempat: 'gerbangTimur', kutip: 'But the oldest written account tells a stranger story. No rats. No bargain. No unpaid fee.', gambar: 'Halaman catatan tua kertas raksasa terbuka di gerbang, hanya pipa perak dan barisan anak, tidak ada tikus atau kantong emas', sebab: ['tapi', 1, 'Versi terkenal ternyata bukan lapisan tertua', 'barisanAnak'], kata: [[0.12, 'narator', 'But the oldest written account tells a stranger story.'], [3.62, 'narator', 'No rats. No bargain. No unpaid fee.']], kenapa: 'ungkap', berubah: 'Versi terkenal dibongkar menjadi lapisan tertua tanpa tikus', serong:-10, lihat: ['piper', 'ibuA'], aksi: [[0.6, 'menari', { siapa: 'piper', kata: 'story' }], [1, 'gemetar', { siapa: 'ibuA', kata: 'stranger' }]], dunia: { halamanTua: [0.8,'terbuka'], kantongBayaran: [2.4,'hilang'] }, balikan:[2.4,'tidak ada tikus dan tidak ada upah di catatan tertua'], emosi:{piper:'netral',ibuA:'kaget'}, tatap:{ibuA:'piper'}, suasana:'kenangan', rasa:'tegang', ukuran:'sedang', pegang:{pipaPerak:'piper.A'} , reaksi: [3.6,'ibuA','menatap halaman tanpa tikus'] },
  { lama: 3.81, tempat: 'jalanTua', kutip: 'Just a handsome young man with a silver pipe.', gambar: 'Pemuda tampan berpakaian bagus berjalan meniup pipa perak menyusuri jalan rumah rangka kayu, pintu dan jendela terbuka', sebab: ['makanya', 2, 'Catatan tertua menunjuk pemuda berpipa perak', 'piper'], kata: [[0.3, 'narator', 'Just a handsome young man with a silver pipe.']], kenapa: 'kenalkan', berubah: 'Peniup masuk kota dan musiknya menyebar ke setiap rumah', letak:{ibuA:[5,0,-4],wargaA:[6.5,0,-5],anakJaket:[2.9,0,-5.5]}, serong:14, lihat: ['piper'], aksi: [[0, 'lari', { siapa: 'piper', dari: [-1.18, -0.55], sampai: [-0.58, -1.25], kata: 'tambahan: peniup masuk menyusuri kota' }]], dunia: { tikusJalan: [0,'hilang'], pintuRumah: [1.0,'terbuka'], jendela: [2.2,'nyala'] }, lawan:true, sendiri:true, emosi:{piper:'gembira'}, suasana:'siang', rasa:'tenang', ukuran:'sedang', pegang:{pipaPerak:'piper.A'}, lebur:'pipa perak yang sama'  },
  { lama: 6.94, tempat: 'jalanTua', kutip: 'On June twenty-sixth, twelve eighty-four, he played through the town. Every child who heard him followed.', gambar: 'Anak-anak berbeda rupa keluar dari pintu-pintu rumah dan berbalik mengikuti bunyi pipa', sebab: ['makanya', 3, 'Musik pipa terdengar ke rumah-rumah', 'pintuRumah'], kata: [[0.15, 'narator', 'On June twenty-sixth, twelve eighty-four, he played through the town.'], [4.58, 'narator', 'Every child who heard him followed.']], kenapa: 'tekan', berubah: 'Anak-anak meninggalkan rumah mengikuti pipa', letak:{ibuA:[5,0,-4],wargaA:[6.5,0,-5],anakJaket:[-0.35,0,-1.25],piper:[1.35,0,-2.65]}, serong:12, tatap:{anakJaket:'piper'}, sendiri:true, lihat: ['anakJaket'], aksi: [[0.8, 'lari', { siapa: 'anakJaket', dari: [2.9, -5.5], sampai: [-0.35, -1.25], kata: 'followed' }]], dunia: { pintuRumah: [0.5,'terbuka'] }, emosi:{anakJaket:'kaget',piper:'tekad'}, ukuran:'sedang', pegang:{pipaPerak:'piper.A'} , tanpaDetail: 'twenty-sixth adalah tanggal, bukan jumlah benda' },
  { lama: 3.81, tempat: 'gerbangTimur', kutip: 'One hundred thirty children walked out the east gate.', gambar: 'Barisan panjang anak-anak memenuhi jalan keluar gerbang timur menuju bukit, ibu-ibu tertinggal di dalam kota', sebab: ['makanya', 4, 'Anak-anak yang mendengar mengikuti keluar kota', 'piper'], kata: [[0.3, 'narator', 'One hundred thirty children walked out the east gate.']], kenapa: 'ikuti', berubah: 'Seluruh barisan anak keluar dari Hamelin', serong:16, sendiri:true, lihat: ['piper', 'ibuA'], aksi: [[0.4, 'menari', { siapa: 'piper', kata: 'walked' }], [0.6, 'gemetar', { siapa: 'ibuA', kata: 'walked' }]], dunia: { gerbang: [0.2,'terbuka'], barisanAnak: [0.5,'masukGerbang',2.6] }, lawan:true, emosi:{piper:'tekad',ibuA:'sedih'}, suasana:'senja', rasa:'sedih', ukuran:'sedang', lensa:'normal', sudut:'tinggi', jarak:'jauh', kuasa:'piper', lebur:'barisan anak yang sama', pegang:{pipaPerak:'piper.A'}, detail:[{apa:'barisan anak panjang keluar gerbang timur',serong:16, lihat:'barisanAnak',jumlah:1,besar:0.45,pada:1.0},{apa:'lengkung gerbang timur menelan ekor barisan',lihat:'gerbang',besar:0.3,pada:1.0}], tatap:{ibuA:'piper'}, reaksi:[2.6,'ibuA','tangan terulur ke barisan yang pergi'], letak:{piper:[-1.9,0,-2.75],ibuA:[0.95,0,-0.85]} },
  { lama: 3.04, tempat: 'calvary', kutip: 'At the hill called Calvary, they vanished.', gambar: 'Barisan anak naik bukit Calvary lalu hilang di balik lipatan bukit, hanya pipa dan jalan kosong tersisa', sebab: ['makanya', 5, 'Barisan keluar gerbang menuju Calvary', 'piper'], kata: [[0.3, 'narator', 'At the hill called Calvary, they vanished.']], kenapa: 'tekan', berubah: 'Anak-anak lenyap di bukit tanpa jejak', letak:{anakJaket:[-2.9,0.75,-6.2]}, serong:-14, lihat: ['piper', 'ibuA'], aksi: [[1.2, 'gemetar', { siapa: 'ibuA', kata: 'vanished' }]], dunia: { lipatanBukit: [1.4,'terbuka'], barisanBukit: [1.6,'masukLubang',1.2] }, balikan:[2.0,'barisan anak lenyap di Calvary'], emosi:{ibuA:'sedih',piper:'netral'}, tatap:{ibuA:'piper'}, sendiri:true, suasana:'mendung', rasa:'sedih', ukuran:'sedang', lebur:'barisan menuju bukit', reaksi:[2.2,'ibuA','wajah runtuh melihat jalan kosong'], pegang:{pipaPerak:'piper.A'} },
  { lama: 5.85, tempat: 'kotaLain', kutip: 'Their mothers searched town after town. They found no footprints, no bodies, no answer.', gambar: 'Tiga ibu berbeda rupa mengetuk gerbang kota lain, menunjuk jalan kosong dan menggeleng tanpa jawaban', sebab: ['makanya', 6, 'Anak-anak lenyap sehingga ibu mencari', 'ibuA'], kata: [[0.12, 'narator', 'Their mothers searched town after town.'], [2.62, 'narator', 'They found no footprints, no bodies, no answer.']], kenapa: 'pandang', berubah: 'Pencarian para ibu berakhir tanpa jejak', serong:-14, lihat: ['ibuA', 'ibuB', 'ibuC'], aksi: [[0.8, 'gemetar', { siapa: 'ibuB', kata: 'searched' }], [2.8, 'berlutut', { siapa: 'ibuA', kata: 'found' }]], dunia: { gerbangKota: [1.0,'terbuka'], lentera: [2.6,'redup'] }, emosi:{ibuA:'sedih',ibuB:'takut',ibuC:'sedih'}, suasana:'mendung', rasa:'sedih', ukuran:'lebar', lebur:'jalan kosong yang sama' },
  { lama: 3.14, tempat: 'jalanTua', kutip: 'Centuries later, storytellers added the rats.', gambar: 'Halaman cerita baru terbuka di jalan yang sama dan tikus-tikus kecil bermunculan dari rumah-rumah', sebab: ['tapi', 7, 'Pencarian tanpa jawaban kemudian ditambahi tikus oleh pencerita', 'ibuA'], kata: [[0.3, 'narator', 'Centuries later, storytellers added the rats.']], kenapa: 'ungkap', berubah: 'Lapisan tikus ditambahkan berabad-abad kemudian', letak:{piper:[5,0,-4],anakJaket:[6.5,0,-5],ibuA:[-0.05,0,-1.35],wargaA:[-1.45,0,-2.35]}, serong:-10, lihat: ['wargaA', 'ibuA'], tatap:{wargaA:'ibuA'}, aksi: [[1.2, 'lari', { siapa: 'wargaA', dari: [-1.45, -2.35], sampai: [-1.05, -1.75], kata: 'added' }]], dunia: { tikusJalan: [0.4,'utuh'], halamanBaru: [0.6,'terbuka'] }, balikan:[1.0,'tikus muncul sebagai tambahan cerita kemudian'], emosi:{wargaA:'takut',ibuA:'kaget'}, suasana:'siang', rasa:'tegang', ukuran:'lebar', lebur:'jalan Hamelin yang sama', detail:[{apa:'gerombolan tikus keluar dari rumah',lihat:'tikusJalan',jumlah:1,besar:0.45,pada:1.8}] , reaksi: [1.8,'wargaA','mundur melihat tikus bermunculan'] },
  { lama: 3.95, tempat: 'weser', kutip: 'Now the piper clears the town, then begs his pay.', gambar: 'Peniup meniup pipa di tepi Weser, gerombolan tikus mengikuti masuk air, lalu ia menengadahkan tangan meminta bayaran', sebab: ['makanya', 8, 'Tikus tambahan itu dibersihkan peniup ke Weser', 'tikusJalan'], kata: [[0.05, 'narator', 'Now the piper clears the town,'], [2.42, 'narator', 'then begs his pay.']], kenapa: 'ikuti', berubah: 'Tikus dibersihkan dan upah ditagih', serong:10, lihat: ['piper', 'wargaA'], aksi: [[0, 'lari', { siapa: 'piper', dari: [-1.35, -0.65], sampai: [-1.02, -1.32], kata: 'clears' }], [2.7, 'berlutut', { siapa: 'piper', kata: 'begs' }]], dunia: { tikusJalan: [0.8,'masukAir',1.55], ombak: [1.3,'goyang'] }, lawan:true, emosi:{piper:'tekad',wargaA:'kaget'}, tatap:{wargaA:'piper',piper:'wargaA'}, letak:{wargaA:[0.18,0,-1.5]}, suasana:'siang', rasa:'lega', ukuran:'lebar', sudut:'tinggi', lebur:'gerombolan yang mengikuti pipa', pegang:{pipaPerak:'piper.A'}, detail:[{apa:'tikus masuk air Weser',lihat:'tikusJalan',besar:0.45,pada:0.7}] },
  { lama: 3.2, tempat: 'balai', kutip: 'The rats are gone. We owe you nothing.', gambar: 'Wali kota besar di balai mengibaskan tangan menolak, kantong emas ditarik menjauh dari peniup', sebab: ['tapi', 9, 'Kota bersih tetapi bayaran ditolak', 'piper'], kata: [[0.05, 'mayor', 'The rats are gone. We owe you nothing.']], kenapa: 'tekan', berubah: 'Warga menolak membayar peniup', serong:-12, lihat: ['mayor'], aksi: [[1.4, 'dorong', { siapa: 'mayor', ke: 'piper', kata: 'gone' }]], dunia: { kantongMeja: [1.6,'terlempar'], lilin: [2.2,'redup'] }, lawan:true, emosi:{mayor:'marah',piper:'marah'}, tatap:{mayor:'piper',piper:'mayor'}, letak:{mayor:[0.74,0,-1.5],piper:[-0.8,0,-1.05]}, suasana:'aula', rasa:'tegang', ukuran:'sedang', lebur:'tangan menagih yang sama', pegang:{kantongEmas:'mayor.A'} },
  { lama: 4.2, tempat: 'balai', kutip: 'Then keep your gold. I will take what you love.', gambar: 'Peniup menatap wali kota dan warga, mengangkat pipa perak sebagai ancaman balasan', sebab: ['makanya', 10, 'Penolakan membuat peniup mengancam balasan', 'mayor'], kata: [[0.05, 'piper', 'Then keep your gold. I will take what you love.']], kenapa: 'tekan', berubah: 'Peniup mengancam mengambil yang dicintai kota', serong:16, lihat: ['piper', 'mayor'], aksi: [[1.8, 'menari', { siapa: 'piper', kata: 'take' }], [2.4, 'gemetar', { siapa: 'mayor', kata: 'take' }], [2.8, 'gemetar', { siapa: 'mayor', kata: 'love' }]], dunia: { lilin: [2.6,'mati'], tirai: [3.0,'goyang'] }, lawan:true, balikan:[2.4,'ancaman berbalik ke anak-anak kota'], emosi:{piper:'marah',mayor:'takut'}, tatap:{piper:'mayor',mayor:'piper'}, letak:{mayor:[0.74,0,-1.5],piper:[-0.8,0,-1.05]}, suasana:'ancaman', rasa:'takut', ukuran:'dekat', pegang:{pipaPerak:'piper.A'}, reaksi:[3.1,'mayor','mata melebar dan mundur'] },
  { lama: 3.43, tempat: 'jalanTua', kutip: 'He played again, and the children came running.', gambar: 'Pintu rumah terbuka serentak, anak-anak berlari ke jalan mengikuti pipa peniup bertopi merah', sebab: ['makanya', 11, 'Ancaman dibayar dengan musik kedua', 'piper'], kata: [[0.3, 'narator', 'He played again, and the children came running.']], kenapa: 'tekan', berubah: 'Anak-anak kembali berlari mengikuti pipa', letak:{ibuA:[5,0,-4],wargaA:[6.5,0,-5],anakJaket:[0.62,0,-1.3],piper:[-0.88,0,-1.15]}, serong:8, tatap:{anakJaket:'piper'}, lihat: ['anakJaket', 'piper'], aksi: [[0.6, 'lari', { siapa: 'anakJaket', dari: [-0.1, -2.45], sampai: [0.62, -1.3], kata: 'running' }]], dunia: { pintuRumah: [0.4,'terbuka'], tikusJalan: [1.2,'hilang'] }, lawan:true, emosi:{anakJaket:'kaget',ibuA:'takut'}, suasana:'senja', rasa:'tegang', reaksi:[2.6,'anakJaket','berlari tanpa menoleh'], ukuran:'sedang', lebur:'pipa yang diangkat', pegang:{pipaPerak:'piper.A'} , reaksi: [2.6,'ibuA','berlari mengejar anak-anak'] },
  { lama: 3.81, tempat: 'jalanTua', kutip: 'One boy turned back for his jacket, and lived.', gambar: 'Anak berkemeja berbalik dari barisan, mengambil jaketnya di pagar, sementara anak lain terus pergi', sebab: ['tapi', 12, 'Satu anak berbalik dari barisan yang berlari', 'ibuA'], kata: [[0.3, 'narator', 'One boy turned back for his jacket, and lived.']], kenapa: 'detail', berubah: 'Satu anak selamat karena berbalik mengambil jaket', letak:{piper:[5,0,-4],wargaA:[6.5,0,-5],ibuA:[0.82,0,-2.25],anakJaket:[-0.3,0,-1.2]}, serong:12, tatap:{anakJaket:'ibuA',ibuA:'anakJaket'}, lihat: ['anakJaket', 'ibuA'], aksi: [[0.2, 'lari', { siapa: 'anakJaket', dari: [-0.25, -1.9], sampai: [-0.2, -1.15], kata: 'turned' }]], dunia: { jaketPagar: [1.6,'terangkat'] }, emosi:{anakJaket:'kaget',ibuA:'lega'}, suasana:'senja', rasa:'lega', ukuran:'sedang', pegang:{jaket:'anakJaket.A'}, detail:[{apa:'jaket anak yang diambil kembali',letak:{piper:[5,0,-4],wargaA:[6.5,0,-5],ibuA:[0.82,0,-2.25]}, serong:12, lihat:'jaket',besar:0.14,pada:2.0}] },
  { lama: 2.66, tempat: 'calvary', kutip: 'The rest disappeared into the hill.', gambar: 'Barisan anak masuk lipatan bukit dan hilang, anak berjaket tertinggal jauh di jalan', sebab: ['makanya', 13, 'Anak yang berbalik selamat sementara sisanya masuk bukit', 'jaket'], kata: [[0.3, 'narator', 'The rest disappeared into the hill.']], kenapa: 'tekan', berubah: 'Anak-anak lain hilang ke dalam bukit', letak:{piper:[-1.55,0,-1.9],anakJaket:[0.42,0,-1.6],ibuA:[1.7,0.75,-3.4]}, serong:-14, tatap:{anakJaket:'piper',ibuA:'piper'}, lihat: ['anakJaket', 'piper'], sendiri:true, aksi: [[1.4, 'berlutut', { siapa: 'ibuA', kata: 'disappeared' }]], dunia: { lipatanBukit: [0.3,'terbuka'], barisanBukit: [0.4,'tertelen',1.75] }, lawan:true, puncak:[1.5,'barisan anak hilang ke dalam bukit'], emosi:{ibuA:'sedih',anakJaket:'sedih'}, suasana:'duka', rasa:'sedih', ukuran:'lebar', sudut:'tinggi', lensa:'normal', lebur:'barisan anak yang sama', pegang:{pipaPerak:'piper.A',jaket:'anakJaket.A'}, reaksi:[1.9,'anakJaket','memeluk jaket dan menatap bukit kosong'], detail:[{apa:'barisan anak masuk lubang bukit',lihat:'barisanBukit',besar:0.4,pada:0.9},{apa:'lubang hitam di bukit Calvary',lihat:'lipatanBukit',besar:0.55,pada:2.3}] },
  { lama: 2.27, tempat: 'jalanSunyi', kutip: 'So which story is true?', gambar: 'Dua halaman cerita berdampingan di jalan kosong: pipa tanpa tikus dan pipa dengan tikus, tidak ada jawaban', sebab: ['tapi', 14, 'Kehilangan itu menyisakan dua versi yang bertentangan', 'anakJaket'], kata: [[0.3, 'narator', 'So which story is true?']], kenapa: 'pandang', berubah: 'Dua lapisan legenda dipertanyakan', letak:{ibuA:[3.6,0,-2.0]}, serong:10, lihat: ['anakJaket'], aksi: [[1.2, 'gemetar', { siapa: 'anakJaket', kata: 'true' }]], dunia: { halamanDua: [0.8,'terbuka'], drumTertutup: [0,'hilang'], tandaSunyi: [0,'hilang'] }, emosi:{anakJaket:'sedih'}, suasana:'mendung', rasa:'sedih', ukuran:'dekat', lebur:'bukit kosong menjadi jalan kosong', pegang:{jaket:'anakJaket.A'} },
  { lama: 5.79, tempat: 'jalanSunyi', kutip: 'Hamelin still keeps one street silent. No drums. No dancing. No music at all.', gambar: 'Jalan sunyi Hamelin kosong, drum dan alat musik tertutup kain, jaket anak tertinggal di pagar, tidak ada yang menari', sebab: ['makanya', 15, 'Pertanyaan tanpa jawaban dijaga sebagai jalan sunyi', 'halamanDua'], kata: [[0.12, 'narator', 'Hamelin still keeps one street silent.'], [2.56, 'narator', 'No drums. No dancing. No music at all.']], kenapa: 'lega', berubah: 'Jalan tetap sunyi sampai kini', lihat: ['anakJaket','ibuA'], aksi: [[4.65, 'berlutut', { siapa: 'anakJaket', kata: 'silent' }]], dunia: { lenteraSunyi: [2.35,'mati'], halamanDua: [1.2,'miring'], drumTertutup: [0.2,'utuh'], tandaSunyi: [0.2,'utuh'] }, emosi:{anakJaket:'sedih',ibuA:'sedih'}, tatap:{anakJaket:'ibuA',ibuA:'anakJaket'}, letak:{anakJaket:[0.28,0,-1.0],ibuA:[1.22,0,-1.45]}, suasana:'mendung', rasa:'sedih', ukuran:'lebar', serong:16, detail:[{apa:'drum merah tertutup kain hitam, stik bersilang',lihat:'drumTertutup',besar:0.34,pada:3.0},{apa:'tanda nota musik dicoret merah',lihat:'tandaSunyi',besar:0.3,pada:3.0}], pegang:{jaket:'anakJaket.A'} }];
export const RIWAYAT = {};

// Turunan. Hindari ditulis tangan.
export const { meta, CERITA, ADEGAN, ALUR, KARTU, PINDAH, NASKAH, CUE: CUE_SHOT } = dariShot({ meta: { id: 'pied-piper', fps: 30, bahasa: 'en', format: 'portrait', size: [1920, 1080], tall: [1080, 1920], defaultStyle: 'jahit' }, CERITA: CERITA0, SHOT });
export const { TAKE, SHOTS, BEATS, UCAP, SUBS } = jadwal({ meta, ADEGAN, PINDAH, NASKAH }, new URL('./pied-piper.suara.json', import.meta.url));

// TAHAP 2: GAMBAR, setelah naskah disetujui. Satu bagian, satu lembar gambar, lalu bagian berikutnya. Tulis lembar rancangannya dulu (references/dari-naskah.md). Yang kosong tampil sebagai kardus.
// Rancangan gambar: tiap tokoh dan tempat hanya masuk akal untuk legenda Hamelin ini.
const lapisKotak=(x,y,w,h,c,c2)=>({p:S.rrect(x,y,w,h,0.05),c,c2:c2||c,h:0.45,r:0.05});
const tambal=(warna)=>({hias:({lebar,leher,pinggang,keliman})=>[
  lapisKotak(-lebar*0.62,pinggang,lebar*0.58,leher-pinggang,warna[0]),
  lapisKotak(0.02,keliman,lebar*0.6,pinggang-keliman,warna[1]),
  lapisKotak(-lebar*0.58,keliman+0.08,lebar*0.5,(pinggang-keliman)*0.55,warna[2])]});
const celemek=(c)=>({hias:({lebar,leher,pinggang,keliman})=>[
  {p:S.curve([[-lebar*0.48,leher-0.08],[lebar*0.48,leher-0.08],[lebar*0.62,keliman],[-lebar*0.62,keliman]],true,4),c,c2:c,h:0.35,r:0.04},
  lapisKotak(-lebar*0.25,pinggang-0.18,lebar*0.5,0.24,'#f3e5c3')]});
const rantai={pakai:[{nama:'rantaiJabatan',induk:'dada',at:[0,0.72,0.08],lapis:[
  {p:S.ellipse(0,0,0.34,0.24,24),c:'#d9a441',h:0.25,r:0.03,glow:0.25},
  {p:S.ellipse(0,-0.28,0.13,0.16,18),c:'#f2c14e',h:0.35,r:0.03,glow:0.4}]}]};
const topiMerah={topiLapis:[
  {p:S.curve([[-0.52,0],[-0.34,0.42],[0.05,0.72],[0.48,0.38],[0.54,0]],true,5),c:'#b3312c',c2:'#7e1f22',h:0.55,r:0.08},
  lapisKotak(-0.58,-0.08,1.16,0.13,'#5d2b1f')],topiY:0.98};
export const TOKOH = {
  piper:{umur:'dewasa',sosok:'maskulin',kulit:'#e8b48c',baju:'#315f8f',aksen:'#d94f3d',raga:{tungkai:1.18,batang:1.08,bahu:0.92,tebal:0.82,kepala:0.94,leher:1.35},wajah:{lebar:0.9,panjang:1.08,dahi:1.05,rahang:0.82,dagu:1.08,pipi:0.9},mata:{besar:1.08,sipit:0.82,jarak:1.02,miring:-6,iris:'#24425f'},alis:{tebal:0.8,panjang:1.15,miring:-10},hidungRupa:{lebar:0.78,panjang:1.45},telinga:{besar:0.8,runcing:0.35},rambut:{panjang:0.42,lebat:0.72,poni:-0.25,belah:0.45,tepi:'ombak',ikat:'kuda'},atasan:'mantel',lengan:'panjang',leherBaju:'tinggi',bawahan:'ketat',alas:'bot',sabuk:{warna:'#4a2c1c',lebar:0.14,gesper:'#d9d9d9'},lusuh:0.18,...tambal(['#d94f3d','#e9b949','#3f7d5a']),...topiMerah},
  mayor:{umur:'lansia',sosok:'maskulin',kulit:'#d99a72',baju:'#5d2f4f',aksen:'#d9a441',raga:{tungkai:0.82,batang:0.94,bahu:1.28,tebal:1.42,kepala:1.05,leher:0.62,perut:0.9},wajah:{lebar:1.14,panjang:0.94,dahi:0.9,rahang:1.3,dagu:0.9,pipi:1.12},mata:{besar:0.82,sipit:0.62,jarak:0.92,miring:8,iris:'#3a2a1c'},alis:{tebal:1.9,panjang:1.2,miring:14},hidungRupa:{lebar:1.45,panjang:0.9},telinga:{besar:1.25,runcing:0},rambut:{panjang:0.18,lebat:0.35,poni:0.7,belah:-0.7,tepi:'lurus'},jenggot:{panjang:0.72,lebat:0.85,ujung:'belah',warna:'#d8d2c4'},kumis:{panjang:1.5,tebal:1.6,arah:0.4,warna:'#d8d2c4'},atasan:'mantel',lengan:'lebar',leherBaju:'bulu',bawahan:'longgar',alas:'sepatu',sabuk:{warna:'#2e1d16',lebar:0.2,gesper:'#d9a441'},lusuh:0.03,...rantai},
  ibuA:{umur:'dewasa',sosok:'feminin',kulit:'#e5ad84',baju:'#7a4a63',aksen:'#e8dcc0',raga:{tungkai:1.02,batang:0.94,bahu:0.9,tebal:1.02,kepala:1.0,leher:0.95,perut:0.25},wajah:{lebar:0.96,panjang:1.05,dahi:1.0,rahang:0.78,dagu:0.95,pipi:1.0},mata:{besar:1.15,sipit:0.9,jarak:1.0,miring:-4,iris:'#4a2d1c'},alis:{tebal:0.75,panjang:1.05,miring:-12},hidungRupa:{lebar:0.85,panjang:1.05},rambut:{panjang:0.72,lebat:0.8,poni:0.2,belah:0,tepi:'ombak',ikat:'cepol'},atasan:'gaun',lengan:'siku',leherBaju:'syal',rok:'#5d3a52',alas:'sepatu',lusuh:0.34,...celemek('#e8dcc0')},
  ibuB:{umur:'dewasa',sosok:'feminin',kulit:'#c98a63',baju:'#3f6b5a',aksen:'#f0d48a',raga:{tungkai:1.3,batang:1.18,bahu:0.74,tebal:0.76,kepala:0.86,leher:1.3},wajah:{lebar:0.86,panjang:1.12,dahi:1.1,rahang:0.7,dagu:1.15,pipi:0.88},mata:{besar:1.0,sipit:1.05,jarak:1.08,miring:5,iris:'#24351f'},alis:{tebal:1.05,panjang:0.9,miring:-6},hidungRupa:{lebar:0.72,panjang:1.55},rambut:{panjang:0.95,lebat:0.92,poni:-0.6,belah:-0.8,tepi:'ikal',ikat:'kepang'},atasan:'silang',lengan:'panjang',leherBaju:'v',rok:'#2f5145',alas:'bot',lusuh:0.22,...celemek('#f0d48a')},
  ibuC:{umur:'lansia',sosok:'feminin',kulit:'#e0a37e',baju:'#4a4e69',aksen:'#c9ada7',raga:{tungkai:0.78,batang:0.86,bahu:1.05,tebal:1.18,kepala:1.08,leher:0.58,perut:0.55},wajah:{lebar:1.08,panjang:0.92,dahi:0.85,rahang:1.05,dagu:0.88,pipi:1.08},mata:{besar:0.78,sipit:0.58,jarak:0.9,miring:10,iris:'#33261d'},alis:{tebal:1.45,panjang:1.1,miring:12},hidungRupa:{lebar:1.25,panjang:1.15},rambut:{panjang:0.55,lebat:0.55,poni:0.55,belah:0.6,tepi:'lurus',ikat:'cepol'},atasan:'gamis',lengan:'lebar',leherBaju:'kelepak',rok:'#3a3e57',alas:'sandal',lusuh:0.48,...celemek('#c9ada7')},
  anakJaket:{umur:'anak',sosok:'maskulin',kulit:'#eab48d',baju:'#f1e4c3',aksen:'#b3312c',raga:{tungkai:1.12,batang:0.82,bahu:0.74,tebal:0.76,kepala:1.16,leher:0.8},wajah:{lebar:1.02,panjang:0.96,dahi:1.08,rahang:0.62,dagu:0.9,pipi:1.08},mata:{besar:1.22,sipit:0.95,jarak:1.05,miring:-3,iris:'#315f8f'},alis:{tebal:0.65,panjang:0.9,miring:-8},hidungRupa:{lebar:0.75,panjang:0.8},rambut:{panjang:0.28,lebat:0.85,poni:-0.45,belah:0.25,tepi:'jabrik'},atasan:'kemeja',lengan:'panjang',leherBaju:'tanpa',bawahan:'selutut',alas:'sepatu',lusuh:0.28},
  wargaA:{umur:'dewasa',sosok:'maskulin',kulit:'#d99a72',baju:'#8a6d3b',aksen:'#f3e5c3',raga:{tungkai:0.94,batang:0.98,bahu:1.18,tebal:1.22,kepala:1.02,leher:0.78,perut:0.6},wajah:{lebar:1.1,panjang:0.96,dahi:0.92,rahang:1.18,dagu:0.92,pipi:1.1},mata:{besar:0.88,sipit:0.7,jarak:0.94,miring:6,iris:'#3a2a1c'},alis:{tebal:1.55,panjang:1.05,miring:10},hidungRupa:{lebar:1.3,panjang:1.0},rambut:{panjang:0.24,lebat:0.6,poni:0.5,belah:0.2,tepi:'lurus'},kumis:{panjang:1.25,tebal:1.35,arah:-0.3,warna:'#5d4037'},atasan:'kemeja',lengan:'siku',leherBaju:'tanpa',bawahan:'longgar',alas:'sepatu',lusuh:0.4,...celemek('#f3e5c3')},
};
const bentukRumah=(w=2.2,h=2.6)=>S.curve([[-w/2,0],[-w/2,h*0.62],[-w*0.58,h*0.68],[0,h],[w*0.58,h*0.68],[w/2,h*0.62],[w/2,0]],true,3);
const rumahKayu=(c='#ead9b0',atap='#7a3f2c')=>[
  ...bahan(bentukRumah(),'kain',{c,aksen:'#5d4037'}),
  {p:S.curve([[-1.28,1.72],[0,2.72],[1.28,1.72],[0.95,1.58],[0,2.28],[-0.95,1.58]],true,3),c:atap,c2:'#4e2a20',h:0.7,r:0.08},
  lapisKotak(-0.72,0.75,0.42,0.55,'#8ecae6'),lapisKotak(0.3,0.75,0.42,0.55,'#ffd98a'),
  lapisKotak(-0.24,0,0.48,0.95,'#5d4037'),
  {stroke:{p:[[-1.05,0.2],[-1.05,1.65],[1.05,1.65],[1.05,0.2]],w:0.09,c:'#4e342e'}},
  {stroke:{p:[[-1.05,1.65],[0,0.85],[1.05,1.65]],w:0.07,c:'#4e342e'}}];
const gerbangBatu=()=>[
  ...bahan(S.curve([[-2.2,0],[-2.2,3.4],[-1.55,4.15],[1.55,4.15],[2.2,3.4],[2.2,0],[1.05,0],[1.05,2.35],[0,3.0],[-1.05,2.35],[-1.05,0]],true,3),'batu',{c:'#6d625d'}),
  lapisKotak(-1.02,0,0.16,2.45,'#5d4037'),lapisKotak(0.86,0,0.16,2.45,'#5d4037'),
  {p:S.ellipse(0,3.55,0.42,0.3,20),c:'#d9a441',h:0.5,r:0.05,glow:0.2}];
const halaman=(c='#f3e5c3',motif)=>[
  {p:S.curve([[-1.15,0],[-0.95,2.7],[0,3.05],[0.95,2.7],[1.15,0]],true,5),c,c2:'#d9c49a',h:0.55,r:0.08},
  {stroke:{p:[[-0.72,2.35],[0.72,2.35]],w:0.07,c:'#6d4c41'}},
  {stroke:{p:[[-0.72,1.9],[0.45,1.9]],w:0.06,c:'#6d4c41'}},
  {stroke:{p:[[-0.72,1.45],[0.65,1.45]],w:0.06,c:'#6d4c41'}},
  ...(motif==='pipa'?[{p:S.capsule(-0.55,0.55,0.55,0.95,0.09,0.07,10),c:'#9fb3c8',h:0.4,r:0.03},{p:S.ellipse(0,0.32,0.2,0.24,14),c:'#b3312c',h:0.4,r:0.03}]:motif==='tikus'?[{p:S.ellipse(-0.05,0.55,0.5,0.3,18),c:'#6d625d',h:0.4,r:0.05},{p:S.ellipse(0.28,0.88,0.2,0.22,14),c:'#e8b4a6',h:0.35,r:0.03},{stroke:{p:[[-0.5,0.55],[-0.85,0.75]],w:0.09,c:'#e8b4a6'}}]:[{p:S.ellipse(0,0.72,0.34,0.42,20),c:'#b3312c',h:0.4,r:0.04}])];
const anakKecil=(c,kepala='#eab48d',rambut='#4a2c1c',gaya=0)=>[
  {p:S.curve([[-0.24,0],[-0.18,0.62],[0,0.78],[0.18,0.62],[0.24,0]],true,4),c,c2:c,h:0.45,r:0.05},
  lapisKotak(-0.2,0.34,0.4,0.09,'#f3e5c3'),
  {stroke:{p:[[-0.2,0.62],[-0.42,0.34]],w:0.11,c}},{stroke:{p:[[0.2,0.62],[0.42,0.4]],w:0.11,c}},
  {p:S.ellipse(-0.13,0.03,0.11,0.05,10),c:'#3e2723',h:0.3,r:0.02},{p:S.ellipse(0.13,0.03,0.11,0.05,10),c:'#3e2723',h:0.3,r:0.02},
  {p:S.ellipse(0,0.98,0.27,0.3,20),c:kepala,h:0.55,r:0.06},
  {p:S.ellipse(-0.09,1.0,0.04,0.055,10),c:'#263238',h:0.2,r:0.01},
  {p:S.ellipse(0.09,1.0,0.04,0.055,10),c:'#263238',h:0.2,r:0.01},
  {p:S.curve([[-0.07,0.86],[0,0.82],[0.07,0.86]],false,3),c:'#8d5a4a',h:0.15,r:0.01},
  ...(gaya===0?[{p:S.curve([[-0.3,1.14],[-0.1,1.44],[0.22,1.42],[0.32,1.12],[0.05,1.24],[-0.14,1.22]],true,4),c:rambut,h:0.45,r:0.04},{p:S.ellipse(0.3,1.16,0.16,0.05,12),c:'#b3312c',h:0.3,r:0.02}]:[]),
  ...(gaya===1?[{p:S.ellipse(0,1.3,0.17,0.15,14),c:rambut,h:0.5,r:0.05},{p:S.curve([[-0.28,1.1],[-0.2,1.34],[0.2,1.34],[0.28,1.1],[0,1.22]],true,4),c:rambut,h:0.45,r:0.04}]:[]),
  ...(gaya===2?[{p:S.curve([[-0.28,1.12],[-0.24,1.42],[-0.1,1.26],[0,1.5],[0.1,1.27],[0.24,1.44],[0.28,1.12],[0,1.22]],true,3),c:rambut,h:0.45,r:0.03}]:[]),
  ...(gaya===3?[{p:S.curve([[-0.3,0.72],[-0.32,1.3],[0.32,1.3],[0.3,0.72],[0.18,0.9],[0.16,1.18],[-0.16,1.18],[-0.18,0.9]],true,4),c:rambut,h:0.4,r:0.04},{p:S.ellipse(0.3,0.66,0.07,0.07,10),c:'#e9b949',h:0.3,r:0.02}]:[]),
  ...(gaya===4?[{p:S.curve([[-0.34,0.78],[-0.3,1.42],[0.3,1.42],[0.34,0.78],[0.2,0.86],[0.18,1.28],[-0.18,1.28],[-0.2,0.86]],true,4),c:'#5d4a72',h:0.5,r:0.05}]:[])];
const WARNA_ANAK=['#c94f6d','#315f8f','#e9b949','#3f7d5a','#7a4a63','#d97b36','#4a90b8','#a63d40','#6a994e','#5d4a72'];
const barisan=(n=25,kolom=5)=>Array.from({length:n},(_,i)=>{const r=Math.floor(i/kolom),k=i%kolom,sk=0.86+((i*37)%5)*0.07-r*0.045;
  return anakKecil(WARNA_ANAK[i%10],['#eab48d','#c98a63','#f0c09a','#a96b45','#8a5a3b'][i%5],['#4a2c1c','#1d1d1d','#8a5a2b','#5d4037','#2e1d16'][i%5],i%5)
  .map(l=>({...l,p:l.p&&S.move(l.p,(k-(kolom-1)/2)*0.56+(r%2)*0.2,r*0.3,sk),stroke:l.stroke&&{...l.stroke,p:S.move(l.stroke.p,(k-(kolom-1)/2)*0.56+(r%2)*0.2,r*0.3,sk)}}));}).flat();
const tikusKecil=(c='#6d625d')=>[
  {p:S.ellipse(0,0.24,0.44,0.26,20),c,c2:'#4e4541',h:0.45,r:0.06},
  {p:S.curve([[0.3,0.38],[0.72,0.3],[0.84,0.14],[0.34,0.08]],true,4),c,c2:c,h:0.4,r:0.04},
  {p:S.ellipse(0.30,0.53,0.15,0.18,16),c:'#e8b4a6',h:0.4,r:0.04},{p:S.ellipse(0.50,0.51,0.12,0.15,14),c:'#e8b4a6',h:0.4,r:0.04},
  {p:S.ellipse(0.8,0.2,0.1,0.08,12),c:'#e8b4a6',h:0.35,r:0.02},
  {p:S.ellipse(0.62,0.3,0.055,0.065,10),c:'#1d1d1d',h:0.2,r:0.01},
  {stroke:{p:[[0.78,0.22],[1.12,0.3]],w:0.035,c:'#f3e5c3'}},{stroke:{p:[[0.78,0.16],[1.1,0.08]],w:0.035,c:'#f3e5c3'}},
  {p:S.ellipse(-0.22,0.04,0.13,0.05,10),c:'#e8b4a6',h:0.3,r:0.02},{p:S.ellipse(0.28,0.04,0.13,0.05,10),c:'#e8b4a6',h:0.3,r:0.02},
  {stroke:{p:[[-0.4,0.22],[-0.7,0.36],[-0.92,0.16]],w:0.09,c:'#e8b4a6'}}];
const gerombolanTikus=(n=6,kolom=3)=>Array.from({length:n},(_,i)=>{const r=Math.floor(i/kolom),k=i%kolom,sk=0.92-r*0.1;
  return tikusKecil(['#9a8a7d','#a89280','#8d7d72','#b09a86'][i%4])
  .map(l=>({...l,p:l.p&&S.move(l.p,(k-(kolom-1)/2)*1.28+(r%2?0.3:-0.3),r*0.5,sk),stroke:l.stroke&&{...l.stroke,p:S.move(l.stroke.p,(k-(kolom-1)/2)*1.28+(r%2?0.3:-0.3),r*0.5,sk)}}));}).flat();
const pohon=(c='#4f772d')=>[
  {p:S.curve([[-0.14,0],[-0.08,1.25],[0.08,1.25],[0.16,0]],true,3),c:'#5d4037',h:0.6,r:0.05},
  {p:S.blob(0,1.85,0.78,0.72,7,0.16),c,c2:'#31572c',h:0.75,r:0.12},
  {p:S.blob(-0.48,1.45,0.45,0.42,9,0.14),c:'#6a994e',h:0.65,r:0.1}];
const lentera=(c='#ffd98a')=>[
  lapisKotak(-0.07,0,0.14,1.55,'#3e2723'),
  {p:S.rrect(-0.28,1.5,0.56,0.68,0.08),c,h:0.5,r:0.06,glow:0.75},
  {p:S.curve([[-0.38,2.18],[0,2.48],[0.38,2.18]],true,3),c:'#3e2723',h:0.45,r:0.04}];
const pagarJaket=()=>[
  lapisKotak(-0.85,0,0.14,1.15,'#5d4037'),lapisKotak(0.7,0,0.14,1.15,'#5d4037'),
  lapisKotak(-0.95,0.82,1.9,0.14,'#795548'),lapisKotak(-0.95,0.38,1.9,0.12,'#6d4c41')];
const drumTutup=()=>[
  {p:S.ellipse(0,0.62,0.68,0.72,24),c:'#b3312c',c2:'#7e1f22',h:0.65,r:0.08},
  {p:S.ellipse(0,0.58,0.48,0.54,24),c:'#e8dcc0',h:0.5,r:0.05},
  {stroke:{p:[[-0.48,0.58],[-0.34,1.02],[0,1.12],[0.34,1.02],[0.48,0.58],[0.34,0.14],[0,0.04],[-0.34,0.14],[-0.48,0.58]],w:0.09,c:'#d9a441'}},
  {stroke:{p:[[-0.48,0.2],[-0.24,0.95],[0,0.18],[0.24,0.95],[0.48,0.2]],w:0.05,c:'#3e2723'}},
  {p:S.curve([[-0.8,1.04],[-0.55,1.48],[0,1.62],[0.55,1.48],[0.8,1.04],[0.45,0.9],[0,1.0],[-0.45,0.9]],true,5),c:'#23202b',c2:'#14121a',h:0.6,r:0.07},
  {stroke:{p:[[-0.52,0.92],[0.42,0.30]],w:0.10,c:'#d9b36c'}},{stroke:{p:[[0.52,0.92],[-0.42,0.30]],w:0.10,c:'#d9b36c'}},
  {p:S.ellipse(-0.54,0.96,0.11,0.09,12),c:'#f3e5c3',h:0.35,r:0.03},{p:S.ellipse(0.54,0.96,0.11,0.09,12),c:'#f3e5c3',h:0.35,r:0.03}];
const tandaSunyi=()=>[
  lapisKotak(-0.07,-0.40,0.14,2.30,'#5d4037'),
  {p:S.rrect(-0.62,1.35,1.24,0.95,0.08),c:'#f3e5c3',c2:'#d9c49a',h:0.5,r:0.05},
  {stroke:{p:[[-0.62,1.35],[0.62,1.35],[0.62,2.30],[-0.62,2.30],[-0.62,1.35]],w:0.07,c:'#5d4037'}},
  {p:S.ellipse(-0.22,1.62,0.2,0.15,14),c:'#263238',h:0.4,r:0.03},
  lapisKotak(-0.05,1.62,0.09,0.55,'#263238'),lapisKotak(-0.05,2.05,0.34,0.14,'#263238'),
  {stroke:{p:[[-0.55,1.42],[0.55,2.24]],w:0.16,c:'#b3312c'}}];
export const TEMPAT = {
  gerbangTimur:(kit)=>rancang(kit,{kunci:'gerbangTimur',langit:'#c97b4a',suasana:'senja',lipat:true,lantai:{bahan:'tanah',c:'#7a5c3e'},jalur:{c:'#c9b18c',titik:[[-0.4,1.6],[0,-3],[0.4,-9]],lebar:1.5},bagian:{
    bukitJauh:{lapis:bahan(SILUET.bukit(15,4.6),'daun',{c:'#7a9a5b'}),di:[[0,-13,1.25]],jauh:true},
    rumahKiri:{lapis:rumahKayu('#ead9b0','#7a3f2c'),di:[[-3.15,-5.2,1.0],[-3.8,-8.4,0.88]]},
    rumahKanan:{lapis:rumahKayu('#e3cfa5','#5d4a72'),di:[[3.2,-5.5,0.98],[3.9,-8.8,0.86]]},
    gerbang:{lapis:gerbangBatu(),di:[[0,-3.55,1.42]],keadaan:{terbuka:{putarY:0,skala:1.04}}},
    halamanTua:{lapis:halaman('#f6ead0','pipa'),di:[[-2.55,-4.75,0.6]],keadaan:{terbuka:{putarY:-14,skala:1.08}}},
    kantongBayaran:{lapis:[{p:S.blob(0,0.42,0.42,0.46,5,0.08),c:'#8a6d3b',h:0.6,r:0.08},{p:S.ellipse(0,0.92,0.18,0.12,14),c:'#d9a441',h:0.4,r:0.03,glow:0.25}],di:[[-1.95,-2.42,0.85]]},
    barisanAnak:{lapis:barisan(25,5),di:[[0,-2.15,1.22]],bertahap:0.05,keadaan:{masukGerbang:{geser:[0,0,-2.0],skala:0.62,goyang:0.5}}},
    lenteraGerbang:{lapis:lentera(),di:[[-1.8,0.55,0.72],[1.82,0.45,0.68]],nyala:{kuat:1.4,jari:5}},
    semakDepan:{lapis:pohon('#5b8e4e'),di:[[-1.85,1.0,0.42],[1.88,0.9,0.4]]}, menaraGerbang:{lapis:bahan(SILUET.menara(1.5,6.4),'batu',{c:'#7d8a99'}),di:[[-2.7,-6.2,1.0],[2.75,-6.6,0.95]]}, batuGerbang:{lapis:bahan(SILUET.batu(0.9,0.5,5),'batu',{c:'#8d99ae'}),di:[[-1.4,0.25,0.8],[1.45,0.15,0.72]]}
  }}),
  jalanTua:(kit)=>rancang(kit,{kunci:'jalanTua',langit:'#4f7fa8',suasana:'siang',lantai:{bahan:'batu',c:'#9a8a74'},jalur:{c:'#cbb18c',titik:[[0,1.8],[0,-4],[0.3,-10]],lebar:1.35},bagian:{
    menaraJauh:{lapis:bahan(SILUET.menara(3.2,7),'batu',{c:'#8d99ae'}),di:[[-2.8,-12,1.1]],jauh:true},
    bukitJauh:{lapis:bahan(SILUET.bukit(14,3.8),'daun',{c:'#8fae6b'}),di:[[2.5,-13,1.15]],jauh:true},
    rumahKiri:{lapis:rumahKayu('#f0dfba','#8a3b2e'),di:[[-2.45,-3.6,1.05],[-3.2,-7.2,0.92]]},
    rumahKanan:{lapis:rumahKayu('#e8d3ae','#315f8f'),di:[[2.5,-3.9,1.02],[3.3,-7.6,0.9]]},
    pintuRumah:{lapis:[lapisKotak(-0.42,0,0.84,1.65,'#5d4037'),lapisKotak(-0.3,0.18,0.6,1.3,'#2f2018'),{p:S.ellipse(0.24,0.82,0.07,0.07,10),c:'#d9a441',h:0.3,r:0.02}],di:[[-1.85,-2.85,0.95],[1.85,-3.05,0.9]],bertahap:0.25},
    jendela:{lapis:[lapisKotak(-0.45,0,0.9,0.9,'#ffd98a'),{stroke:{p:[[0,0],[0,0.9]],w:0.07,c:'#5d4037'}},{stroke:{p:[[-0.45,0.45],[0.45,0.45]],w:0.07,c:'#5d4037'}}],di:[[-1.9,-1.4,0.85,{y:1.55}],[1.95,-1.7,0.8,{y:1.65}]],gantung:true,nyala:{kuat:0.8,jari:4}},
    halamanBaru:{lapis:halaman('#f1dfba','tikus'),di:[[2.45,-3.72,0.62]],keadaan:{terbuka:{putarY:-14,skala:1.08}}},
    anakJalan:{lapis:barisan(15,5),di:[[0.15,-3.15,1.02]],bertahap:0.06},
    tikusJalan:{lapis:gerombolanTikus(6,3),di:[[0,-0.5,1.3]],bertahap:0.05},
    jaketPagar:{lapis:pagarJaket(),di:[[-1.65,-3.05,0.9]]},
    jemuran:{lapis:[lapisKotak(-0.9,1.45,1.8,0.07,'#5d4037'),lapisKotak(-0.72,0.82,0.42,0.62,'#c94f6d'),lapisKotak(-0.12,0.9,0.42,0.54,'#5b8e7d'),lapisKotak(0.48,0.8,0.42,0.64,'#e9b949')],di:[[2.05,-3.55,0.9]],ayun:true},
    semakDepan:{lapis:pohon('#6a994e'),di:[[-1.9,0.95,0.44],[1.92,0.85,0.42]]}
  }}),
  calvary:(kit)=>rancang(kit,{kunci:'calvary',langit:'#d8c9e8',suasana:'duka',lantai:{bahan:'rumput',c:'#7a9a5b'},undak:[[-3.2,0.75,'#86a866'],[-6.5,1.45,'#74945a']],jalur:{c:'#c9b18c',titik:[[0,1.6],[0.2,-3],[0,-8]],lebar:1.25},bagian:{
    bukitJauh:{lapis:bahan(SILUET.bukit(16,5.4),'daun',{c:'#6f8f63'}),di:[[0,-13,1.3]],jauh:true},
    lipatanBukit:{lapis:[{p:S.curve([[-2.3,0],[-1.7,2.5],[0,3.35],[1.7,2.5],[2.3,0],[0.72,0],[0.45,1.55],[0,1.95],[-0.45,1.55],[-0.72,0]],true,5),c:'#5f7f4f',c2:'#3f5a36',h:0.85,r:0.12},{p:S.ellipse(0,1.02,0.62,1.02,22),c:'#141f10',h:0.6,r:0.06},{stroke:{p:[[-0.62,0.15],[-0.55,1.15],[0,1.95],[0.55,1.15],[0.62,0.15]],w:0.13,c:'#d9c49a'}}],di:[[0,-3.7,1.45]],keadaan:{terbuka:{putarY:0,skala:1.05}}},
    barisanBukit:{lapis:barisan(20,5),di:[[0,-2.5,1.08]],bertahap:0.05,keadaan:{masukLubang:{geser:[0,0,-0.85],skala:0.72,goyang:0.4},tertelen:{geser:[0,0.1,-1.75],skala:0.48,goyang:0.3}}},
    salibBukit:{lapis:[lapisKotak(-0.09,0,0.18,1.7,'#5d4037'),lapisKotak(-0.48,1.18,0.96,0.16,'#5d4037')],di:[[-1.85,-3.6,0.9],[1.9,-3.9,0.82]]},
    pohonBukit:{lapis:pohon('#4f772d'),di:[[-2.7,-3.2,0.9],[2.8,-3.5,0.85],[-3.4,-6.8,0.85]]},
    batuDepan:{lapis:bahan(SILUET.batu(1.15,0.75,4),'batu',{c:'#8d99ae'}),di:[[-1.55,1.0,0.9],[1.6,0.9,0.8]]}
  }}),
  kotaLain:(kit)=>rancang(kit,{kunci:'kotaLain',langit:'#3f5a6b',suasana:'mendung',lantai:{bahan:'tanah',c:'#6d5a43'},undak:[[-3.0,0.4,'#7a6a50']],jalur:{c:'#b7a88f',titik:[[0,1.7],[0,-4],[0,-9]],lebar:1.3},bagian:{
    menaraJauh:{lapis:bahan(SILUET.menara(3.6,7.6),'batu',{c:'#7d8a99'}),di:[[2.7,-12,1.15]],jauh:true},
    rumahJauh:{lapis:rumahKayu('#ddd0b4','#6d4c41'),di:[[-3.1,-8,0.95],[3.3,-7.4,0.9]]},
    gerbangKota:{lapis:gerbangBatu(),di:[[1.05,-4.6,0.95]],keadaan:{terbuka:{putarY:0,skala:1.03}}},
    rumahKiri:{lapis:rumahKayu('#e8dcc0','#7a3f2c'),di:[[-2.55,-4.0,1.0]]},
    rumahKanan:{lapis:rumahKayu('#dfd2b8','#4a5d7a'),di:[[2.75,-4.5,0.96]]},
    lentera:{lapis:lentera('#ffe0a3'),di:[[-1.5,-0.9,0.9],[1.55,-1.1,0.85]],nyala:{kuat:1.1,jari:4.5}},
    gerobak:{lapis:[lapisKotak(-0.85,0.45,1.7,0.55,'#795548'),{p:S.ellipse(-0.55,0.32,0.32,0.32,18),c:'#4e342e',h:0.5,r:0.05},{p:S.ellipse(0.55,0.32,0.32,0.32,18),c:'#4e342e',h:0.5,r:0.05},lapisKotak(-0.65,1.0,1.3,0.28,'#d9b36c')],di:[[2.05,-4.05,0.9]]},
    semakDepan:{lapis:pohon('#5f7161'),di:[[-1.85,1.0,0.44],[1.88,0.9,0.42]]}, papanKota:{lapis:[lapisKotak(-0.08,0,0.16,1.7,'#5d4037'),lapisKotak(-0.65,1.25,1.3,0.42,'#d9b36c'),lapisKotak(-0.5,0.72,1.0,0.34,'#b3312c')],di:[[1.42,0.95,0.9],[-1.48,-2.4,0.82]]}
  }}),
  weser:(kit)=>rancang(kit,{kunci:'weser',langit:'#a9d6e5',suasana:'siang',lantai:{bahan:'tanah',c:'#9a8a68'},air:{z:[-7,-2.2],n:5,c:'#4a90b8',tinggi:0.32},jalur:{c:'#c9b18c',titik:[[-0.5,1.7],[0,-1.8]],lebar:1.2},bagian:{
    bukitJauh:{lapis:bahan(SILUET.bukit(15,4.2),'daun',{c:'#7a9a5b'}),di:[[0,-13,1.25]],jauh:true},
    rumahTepi:{lapis:rumahKayu('#ead9b0','#7a3f2c'),di:[[-2.75,-3.4,0.95],[2.85,-3.7,0.9]]},
    tikusJalan:{lapis:gerombolanTikus(6,3),di:[[0.1,-0.8,1.45,{balik:true}]],keadaan:{masukAir:{geser:[0.25,-0.4,-1.15]}}},
    ombak:{lapis:[{p:S.curve([[-1.7,0.18],[-1.05,0.55],[-0.35,0.18],[0.35,0.55],[1.05,0.18],[1.7,0.55],[1.7,0],[-1.7,0]],true,6),c:'#a8dcf0',c2:'#4a90b8',h:0.5,r:0.06}],di:[[0,-2.85,1.3],[0,-4.3,1.5]],apung:true},
    perahu:{lapis:[{p:S.curve([[-1.05,0.35],[1.05,0.35],[0.72,-0.12],[-0.72,-0.12]],true,4),c:'#7a4a2b',c2:'#4e2f1c',h:0.65,r:0.08},lapisKotak(-0.07,0.35,0.14,1.35,'#5d4037'),{p:S.curve([[0.08,1.62],[0.78,0.72],[0.08,0.72]],true,3),c:'#f3e5c3',h:0.45,r:0.05}],di:[[1.75,-3.2,0.9]],apung:true},
    pohonTepi:{lapis:pohon('#5b8e4e'),di:[[-1.95,0.85,0.5],[1.98,0.75,0.46],[-2.8,-2.6,0.85]]},
    batuDepan:{lapis:bahan(SILUET.batu(1.05,0.68,8),'batu',{c:'#8d99ae'}),di:[[-1.45,1.05,0.7],[1.5,0.95,0.62]]}, menaraWeser:{lapis:bahan(SILUET.menara(1.6,6.8),'batu',{c:'#7d8a99'}),di:[[-2.3,-5.8,1.0],[2.35,-6.2,0.95]]}, lenteraWeser:{lapis:lentera(),di:[[-1.6,-1.88,0.88],[1.65,-2.32,0.83]],nyala:{kuat:1.2,jari:4.5}}
  }}),
  balai:(kit)=>rancang(kit,{kunci:'balai',langit:'#6d597a',suasana:'aula',lantai:{bahan:'kayu',c:'#7a5636'},jalur:{c:'#a63d40',titik:[[0,1.8],[0,-4]],lebar:1.45},bagian:{
    dindingJauh:{lapis:bahan(S.rrect(-4.4,0,8.8,5.6,0.08),'kayu',{c:'#8a6a4a'}),di:[[0,-9.2,1.25]],jauh:true},
    jendelaBalai:{lapis:[lapisKotak(-0.65,0,1.3,2.2,'#ffd98a'),{stroke:{p:[[0,0],[0,2.2]],w:0.09,c:'#4e342e'}},{stroke:{p:[[-0.65,1.1],[0.65,1.1]],w:0.09,c:'#4e342e'}}],di:[[-2.35,-5.2,1.0,{y:1.5}],[2.35,-5.2,1.0,{y:1.5}]],gantung:true,nyala:{kuat:1.0,jari:5}},
    mejaDewan:{lapis:[lapisKotak(-1.65,0.72,3.3,0.28,'#5d4037'),lapisKotak(-1.45,0,0.28,0.78,'#4e342e'),lapisKotak(1.17,0,0.28,0.78,'#4e342e'),lapisKotak(-1.5,1.0,3.0,0.12,'#7a5636')],di:[[0,-2.15,1.05]]},
    kantongMeja:{lapis:[{p:S.blob(0,0.42,0.46,0.5,5,0.08),c:'#8a6d3b',h:0.6,r:0.08},{p:S.ellipse(0,0.95,0.2,0.13,14),c:'#d9a441',h:0.4,r:0.03,glow:0.45},{p:S.ellipse(-0.3,0.1,0.14,0.14,12),c:'#f2c14e',h:0.4,r:0.02,glow:0.4},{p:S.ellipse(0.32,0.06,0.12,0.12,12),c:'#e9b949',h:0.4,r:0.02,glow:0.4}],di:[[0,-2.1,1.05,{y:1.05}]]},
    lilin:{lapis:[lapisKotak(-0.12,0,0.24,0.72,'#f3e5c3'),{p:S.ellipse(0,0.92,0.16,0.28,16),c:'#ffb703',h:0.4,r:0.04,glow:0.9}],di:[[-1.15,-2.05,0.9,{y:1.02}],[1.15,-2.05,0.9,{y:1.02}]],api:[0,0.92,0.28],nyala:{kuat:1.6,jari:5}},
    tirai:{lapis:[{p:S.curve([[-0.65,0],[-0.45,2.8],[0.45,2.8],[0.65,0],[0.25,0.35],[0,0],[-0.25,0.35]],true,5),c:'#7f1d2d',c2:'#4d1220',h:0.6,r:0.08}],di:[[-2.15,-3.4,1.05],[2.15,-3.4,1.05]],gantung:true,ayun:true},
    kursiDewan:{lapis:[lapisKotak(-0.55,0.55,1.1,0.22,'#5d4037'),lapisKotak(-0.55,0.72,0.18,1.25,'#4e342e'),lapisKotak(0.37,0.72,0.18,1.25,'#4e342e'),lapisKotak(-0.45,0,0.16,0.58,'#3e2723'),lapisKotak(0.29,0,0.16,0.58,'#3e2723')],di:[[-1.55,-2.9,0.95],[1.55,-2.9,0.95]]},
    tiangDepan:{lapis:bahan(SILUET.tiang(0.72,4.4),'kayu',{c:'#6d4c41'}),di:[[-1.62,0.9,0.88],[1.62,0.9,0.88]]}, kursiDepan:{lapis:[lapisKotak(-0.55,0.55,1.1,0.22,'#5d4037'),lapisKotak(-0.55,0.72,0.18,1.25,'#4e342e'),lapisKotak(0.37,0.72,0.18,1.25,'#4e342e')],di:[[-1.78,1.15,0.74],[1.8,1.05,0.7]]}
  }}),
  jalanSunyi:(kit)=>rancang(kit,{kunci:'jalanSunyi',langit:'#8fa3b5',suasana:'mendung',lantai:{bahan:'batu',c:'#8a8578'},jalur:{c:'#c2b49a',titik:[[0,1.8],[0,-4],[0.2,-10]],lebar:1.6},bagian:{
    menaraJauh:{lapis:bahan(SILUET.menara(3.1,6.8),'batu',{c:'#7d8a99'}),di:[[-2.7,-12,1.05]],jauh:true},
    rumahKiri:{lapis:rumahKayu('#ddd2ba','#6d4c41'),di:[[-2.5,-3.8,1.0],[-3.25,-7.4,0.9]]},
    rumahKanan:{lapis:rumahKayu('#d8cbb2','#4a5d7a'),di:[[2.55,-4.1,0.98],[3.35,-7.8,0.88]]},
    halamanDua:{lapis:[...halaman('#f6ead0','pipa').map(l=>({...l,p:l.p&&S.move(l.p,-0.72,0,0.82),stroke:l.stroke&&{...l.stroke,p:S.move(l.stroke.p,-0.72,0,0.82)}})),...halaman('#e9d8b4','tikus').map(l=>({...l,p:l.p&&S.move(l.p,0.72,0,0.82),stroke:l.stroke&&{...l.stroke,p:S.move(l.stroke.p,0.72,0,0.82)}}))],di:[[0.55,-4.38,0.78]]},
    drumTertutup:{lapis:drumTutup(),di:[[-1.25,-2.2,1.58]]},
    tandaSunyi:{lapis:tandaSunyi(),di:[[2.05,-3.35,1.75,{y:0.05}]]},
    jaketPagar:{lapis:pagarJaket(),di:[[-1.75,-3.1,0.85]]},
    lenteraSunyi:{lapis:lentera('#3a4149'),di:[[-1.6,-2.95,0.8],[1.65,-3.68,0.75]],nyala:{kuat:0.8,jari:3.0}},
    pohonSunyi:{lapis:pohon('#5f7161'),di:[[-1.95,-3.3,0.8],[2.0,-3.6,0.75]]},
    depanSunyi:{lapis:pohon('#5f7161'),di:[[1.95,1.2,0.34],[-1.98,1.1,0.32]]}
  }})
};
export const BENDA = {
  pipaPerak:genggam([
    {p:S.capsule(-0.52,0.02,0.52,0.16,0.085,0.065,12),c:'#e8eef2',c2:'#9fb3c8',h:0.55,r:0.04,glow:0.35},
    {p:S.ellipse(0.55,0.17,0.13,0.1,16),c:'#f7fbfd',h:0.5,r:0.03,glow:0.45},
    {p:S.ellipse(-0.18,0.09,0.055,0.055,10),c:'#546e7a',h:0.3,r:0.01},
    {p:S.ellipse(0.02,0.12,0.055,0.055,10),c:'#546e7a',h:0.3,r:0.01},
    {p:S.ellipse(0.22,0.14,0.055,0.055,10),c:'#546e7a',h:0.3,r:0.01}],{sudut:-54,nyala:0.25}),
  jaket:genggam([
    {p:S.curve([[-0.42,0.42],[-0.18,0.58],[0.18,0.58],[0.42,0.42],[0.58,-0.28],[0.34,-0.36],[0.28,0.05],[0.24,-0.52],[-0.24,-0.52],[-0.28,0.05],[-0.34,-0.36],[-0.58,-0.28]],true,4),c:'#b3312c',c2:'#7e1f22',h:0.6,r:0.07},
    lapisKotak(-0.08,-0.48,0.16,0.95,'#e9b949'),
    lapisKotak(-0.2,0.34,0.4,0.14,'#5d2b1f')],{sudut:12}),
  kantongEmas:genggam([
    {p:S.blob(0,-0.08,0.36,0.42,5,0.08),c:'#8a6d3b',c2:'#5d4725',h:0.65,r:0.08},
    {p:S.ellipse(0,0.38,0.17,0.12,14),c:'#d9a441',h:0.45,r:0.03,glow:0.3},
    {p:S.ellipse(-0.12,-0.12,0.11,0.11,12),c:'#f2c14e',h:0.4,r:0.02,glow:0.35},
    {p:S.ellipse(0.14,-0.2,0.1,0.1,12),c:'#e9b949',h:0.4,r:0.02,glow:0.3}],{sudut:8,nyala:0.2})
};
export const POSE = {
  piper:{1:[[0.2,{lenA:{to:[0.44,0.76]},lenB:{to:[-0.05,0.82]}}]],2:[[0.2,{lenA:{to:[0.44,0.76]},lenB:{to:[-0.05,0.82]}}]],3:[[0.2,{lenA:{to:[0.44,0.76]},lenB:{to:[-0.05,0.82]}}]],5:[[0.2,{lenA:{to:[0.44,0.76]},lenB:{to:[-0.05,0.82]}}]],6:[[0.2,{lenA:{to:[0.44,0.76]},lenB:{to:[-0.05,0.82]}}]],9:[[0.2,{lenA:{to:[0.44,0.76]},lenB:{to:[-0.05,0.82]}}],[2.45,{lenA:{to:[0.44,0.76]},lenB:{to:[-0.05,0.82]}}],[2.75,{lenA:{to:[0.52,0.48]},lenB:{to:[-0.28,0.32]}}]],11:[[0.4,{lenA:{to:[0.12,0.82]},lenB:{to:[-0.3,0.5]}}]],12:[[0.2,{lenA:{to:[0.44,0.76]},lenB:{to:[-0.05,0.82]}}]],14:[[0.2,{lenA:{to:[0.44,0.76]},lenB:{to:[-0.05,0.82]}}]]},
  ibuA:{1:[[0.6,{lenA:{to:[0.55,0.85]},lenB:{to:[-0.35,0.5]}}],[4.4,{lenA:{to:[0.48,0.78]},lenB:{to:[-0.3,0.42]}}]],5:[[0.4,{lenA:{to:[0.58,0.88]},lenB:{to:[-0.2,0.45]}}]],7:[[2.6,{lenA:{to:[0.35,0.55]},lenB:{to:[-0.35,0.55]}}]]},
  ibuB:{7:[[0.8,{lenA:{to:[0.45,0.82]},lenB:{to:[-0.28,0.48]}}]]},
  ibuC:{7:[[1.4,{lenA:{to:[0.38,0.68]},lenB:{to:[-0.42,0.36]}}]]},
  wargaA:{8:[[0.6,{lenA:{to:[0.42,0.72]},lenB:{to:[-0.35,0.45]}}]]},
  mayor:{10:[[0.5,{lenA:{to:[0.55,0.72]},lenB:{to:[-0.42,0.38]}}]]},
  anakJaket:{14:[[0.4,{lenA:{to:[0.34,0.32]},lenB:{to:[-0.3,0.3]}}]],15:[[0.4,{lenA:{to:[0.22,0.55]},lenB:{to:[-0.22,0.55]}}]],13:[[1.2,{lenA:{to:[0.3,0.62]},lenB:{to:[-0.25,0.5]}}]],16:[[2.8,{lenA:{to:[0.18,0.45]},lenB:{to:[-0.18,0.45]}}]]}
};

export const LETAK = {
  gerbangTimur: { piper: [-0.82,0,-1.0], ibuA: [0.72,0,-1.12] },
  jalanTua: { piper: [-0.78,0,-1.0], ibuA: [0.62,0,-1.25], anakJaket: [0.05,0,-1.8], wargaA: [-1.55,0,-3.25] },
  calvary: { piper: [-0.82,0,-1.05], ibuA: [0.75,0,-1.25], anakJaket: [0.08,0,-2.6] },
  kotaLain: { ibuA: [-0.28,0,-1.05], ibuB: [1.12,0,-2.2], ibuC: [-1.42,0,-2.85] },
  weser: { piper: [-0.82,0,-1.05], wargaA: [0.78,0,-2.2] },
  balai: { piper: [-0.68,0,-1.1], mayor: [0.74,0,-1.25] },
  jalanSunyi: { anakJaket: [-0.68,0,-1.05], ibuA: [0.32,0,-2.2] } };
export const MAIN = {};
/** Kosong = kamera dihitung dari kartu. Isi KAM[nomor take] hanya untuk take yang butuh lintasan khusus. */
export const KAM = {};
export const camera = kameraKartu({ meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, TOKOH, LETAK, POSE, KAM });

// TAHAP 3: MUSIK, setelah gambar disetujui: references/audio.md.
// Motif pipa diwakili celesta/harp tinggi (bank tidak punya pipa literal); musik berhenti total di jalan sunyi.
export const MUSIC = { gaya: 'skor', from: 0, to: meta.duration, tema: 'piper', bagian: [
  { a: 0, b: 7, suasana: 'mencekam', energi: [0.5, 0.7], tema: 'potong', alat: ['celesta', 'string_pad', 'upright_bass'], kenapa: 'vonis pembuka, anak sudah bergerak keluar gerbang' },
  { a: 7, b: 17.31, suasana: 'penasaran', energi: [0.3, 0.45], tema: 'tanya', alat: ['harp', 'felt_piano', 'string_pad'], kenapa: 'catatan tertua, pemuda berpipa perak masuk kota' },
  { a: 17.31, b: 28.06, suasana: 'kejar', energi: [0.45, 0.75], tema: 'potong', alat: ['celesta', 'pizzicato', 'upright_bass'], kenapa: 'pipa dimainkan keliling kota, anak mengikuti keluar gerbang' },
  { a: 28.06, b: 36.95, suasana: 'duka', energi: [0.35, 0.2], tema: 'tidak', alat: ['felt_piano', 'string_pad'], kenapa: 'lenyap di Calvary, ibu mencari tanpa jejak' },
  { a: 36.95, b: 44.04, suasana: 'jahil', energi: [0.4, 0.6], tema: 'tanya', alat: ['marimba', 'pizzicato', 'celesta'], kenapa: 'lapisan kemudian: tikus ditambahkan dan dibersihkan ke Weser' },
  { a: 44.04, b: 51.44, suasana: 'tegang', energi: [0.45, 0.8], tema: 'potong', alat: ['felt_piano', 'string_pad', 'upright_bass'], kenapa: 'penolakan bayaran dan ancaman peniup' },
  { a: 51.44, b: 58.68, suasana: 'kejar', energi: [0.65, 0.85], tema: 'potong', alat: ['celesta', 'pizzicato', 'marimba', 'upright_bass'], kenapa: 'pipa dimainkan lagi, anak berlari, satu berbalik' },
  { a: 58.68, b: 63.61, suasana: 'duka', energi: [0.85, 0.25], tema: 'tidak', alat: ['felt_piano', 'string_pad'], kenapa: 'sisanya hilang ke bukit, pertanyaan tanpa jawaban' }],
  aksen: [[28.06, 'henti', 'barisan lenyap di Calvary'], [51.44, 'naik', 'pipa dimainkan lagi'], [60.18, 'gantung', 'lubang bukit kosong']],
  hening: [[28.06, 29.0], [63.61, 69.4]] };
// Bunyi tempat menyeberang antarshot + sunyi yang disengaja; CUE_SHOT dari gerakan tetap dipakai.
export const CUE = [...CUE_SHOT,
  { t: 0, bunyi: 'angin', keras: 0.35, lama: 7, ekor: 1, stem: 'suasana', sebab: 'angin gerbang timur dan barisan anak' },
  { t: 6.6, bunyi: 'gumam', keras: 0.3, lama: 4, jarak: 'jauh', stem: 'suasana', sebab: 'warga tertinggal di belakang gerbang' },
  { t: 13.2, bunyi: 'angin', keras: 0.3, lama: 4.5, ekor: 1, stem: 'suasana', sebab: 'jalan tua Hamelin' },
  { t: 14.5, bunyi: 'pintu-kayu', keras: 0.45, sebab: 'pintu membuka mendengar pipa' },
  { t: 23.8, bunyi: 'gumam', keras: 0.35, lama: 4.5, jarak: 'jauh', stem: 'suasana', sebab: 'massa anak keluar gerbang timur' },
  { t: 27.6, bunyi: 'angin', keras: 0.4, lama: 3.8, ekor: 1.2, stem: 'suasana', sebab: 'angin bukit Calvary menyeberang masuk' },
  { t: 30.7, bunyi: 'angin', keras: 0.3, lama: 6.5, ekor: 1, stem: 'suasana', sebab: 'ibu mencari dari kota ke kota' },
  { t: 32.5, bunyi: 'pintu-kayu', keras: 0.4, sebab: 'ibu mengetuk pintu kota lain' },
  { t: 36.6, bunyi: 'gumam', keras: 0.3, lama: 3.5, jarak: 'jauh', stem: 'suasana', sebab: 'kota dan tikus versi kemudian' },
  { t: 39.6, bunyi: 'ombak', keras: 0.5, lama: 4.5, ekor: 1, stem: 'suasana', sebab: 'sungai Weser menyeberang masuk' },
  { t: 41.2, bunyi: 'mendarat-air', keras: 0.55, sebab: 'tikus masuk air Weser' },
  { t: 43.7, bunyi: 'nyala', keras: 0.3, lama: 7.5, stem: 'suasana', sebab: 'lilin balai kota' },
  { t: 51.1, bunyi: 'gumam', keras: 0.4, lama: 4, jarak: 'jauh', stem: 'suasana', sebab: 'anak-anak berlari keluar rumah' },
  { t: 51.6, bunyi: 'pintu-kayu', keras: 0.5, sebab: 'pintu-pintu membuka serentak' },
  { t: 56.5, bunyi: 'kain-kibar', keras: 0.45, sebab: 'jaket anak yang berbalik' },
  { t: 58.3, bunyi: 'angin', keras: 0.35, lama: 3.4, ekor: 1, stem: 'suasana', sebab: 'angin lubang bukit' },
  { t: 61.34, sunyi: 'pertanyaan tanpa jawaban di jalan kosong, musik dan bunyi ditahan', lama: 2.27 },
  { t: 63.61, sunyi: 'jalan sunyi Hamelin: tanpa drum, tanpa tarian, tanpa musik sama sekali', lama: 5.79 }];
export const create = (studio, o) => buatFilm(studio, { meta, SHOT, ADEGAN, TAKE, SUBS, UCAP, camera, TOKOH, LETAK, TEMPAT, BENDA, POSE, MAIN }, o);
