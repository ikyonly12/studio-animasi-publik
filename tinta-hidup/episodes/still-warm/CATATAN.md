# Still Warm — catatan produksi (uji 60 detik)
- Ide: Arsy mengantar satu roti hangat ke Rosa dalam 30 detik buatannya; genangan memakan kertas misinya, kucing menjaga jalan, akhir hangat makan bersama di bangku.
- Suara (keputusan user untuk test ini: Muse TTS, BUKAN ElevenLabs): Arsy = avocado_v2:vdc_16748 (Youthful F American, speed 105), Rosa = avocado_v2:MAI_01 Aria (Warm F American, 95), Narator = avocado_v2:casper (Storyteller M American, 95). Dikunci untuk test ini; ganti hanya dengan izin user.
- Timeline: 1451 frame @24fps = 60,46 dtk, 14 shot, 11 ucapan, kartu misi di s140.
- Render: hanya GitHub Actions repo ikyonly12/studio-animasi-publik, workflow render-tinta.yml (mode pratinjau untuk still+siap.json; mode render 40 shard + rakit master bersuara di job gabung).
- Masalah ditemukan: docs hentak format objek vs kode pasangan [t,kuat]; kontak serah/duduk perlu banyak iterasi uji_benda; sambungan mata meloncat di beberapa cut (uji_sambungan 5/13).
