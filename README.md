# Zidan Bagus Setiawan • Cutaway × Kontur

[Buka portofolio](https://zidanbagus.github.io/portofolio-zidan/) • Edisi V3.

## Preview

Jalankan `python3 preview.py` di folder hasil ekstrak (Python 3.11+). Buka <http://127.0.0.1:8134/portofolio-zidan/>. Server hanya menerima koneksi loopback. Hentikan dengan Ctrl+C. Situs statis tidak memerlukan npm, akun, API key, ataupun proses build.

- Tampilan bawaan menggunakan dua gambar WebP yang dibuka dengan dua bidang yang bergerak berlawanan. Tekan Utuh, Terbelah atau ubah slider. Gunakan panah untuk langkah 5%, Home dan End untuk ujung.
- Tombol Coba 3D memuat Three.js lokal dan model prosedural. Gunakan Putar atau seret model. Kembali ke Versi ringan untuk membuang konteks WebGL. Tambahkan ?mode=3d ke URL saat membandingkan biaya muat awal.
- Klik Lapisan kabel untuk penampang dan penjelasan. Model adalah ilustrasi. Jumlah serat dan kawat tidak menyatakan spesifikasi teknik.
- Galeri menyediakan lima karya dengan tautan #kabel, #baarle, #banjir, #lift dan #gempa. Pemutar YouTube memerlukan jaringan dan asal yang diterima YouTube. Tautan langsung tetap tersedia.
- Pemandu memakai aturan lokal, tanpa layanan AI jaringan. Suara opsional disediakan browser. Ketersediaan dan penanganan suara bergantung pada platform. Hanya preferensi tema disimpan di localStorage.
- Gunakan `python3 tools/offline.py` untuk membuat Zidan-Preview-V3.html di direktori kerja. Buka di browser yang mengizinkan JavaScript lokal. Pemutar dalam berkas lokal memakai tautan YouTube. Semua aset, termasuk pustaka 3D, tertanam dalam berkas tersebut. Ukuran HTML mandiri berbeda dari transfer awal server.

## Isi

- index.html, style.css dan app.js menangani struktur semantik, tampilan, interaksi, pemandu dan pemutar.
- lab/model.js membuat geometri, bahan, pencahayaan dan pengaturan render. lab/three.min.js berasal dari npm three 0.160.1, lisensi MIT di lab/LICENSE. Build global dipilih untuk preview offline. Pertimbangkan modul ES sebelum pemeliharaan jangka panjang.
- assets berisi ilustrasi konsep dari proses desain, sprite editorial tiga episode, gambar kabel dan font lokal Archivo serta Instrument Serif (SIL OFL, berkas atribusi disertakan). kabel.webp merupakan cuplikan thumbnail YouTube episode 9EroiHpQWQg dari kanal BedahDalam 3D. Gunakan materi yang sudah memperoleh persetujuan pemilik sebelum publikasi.
- Peta adalah ilustrasi editorial dan tidak menunjukkan batas faktual. Gambar tiga episode di sprite adalah ilustrasi, bukan rekaman kejadian.
- README, poster media sosial dan teks peran ditujukan untuk peninjauan Zidan. Tidak ada dokumen operasional, nominal, detail akses, data pribadi tambahan, atau foto wajah.
- SVG lama di akar proyek dipertahankan dari main. Halaman V3 tidak meminta berkas tersebut.

## Uji ulang

Buka situs melalui subpath preview dengan profil bersih. Bandingkan mode bawaan dan ?mode=3d memakai Lighthouse mobile lima kali per mode dengan Chrome dan konfigurasi sama. Periksa slider di 0/25/50/75/100%, mode gerak dikurangi, tema, keyboard, rotasi layar, filter 5/4/1, tombol kembali, layar pemutar, pemulihan fokus dan kondisi WebGL gagal. Uji TalkBack, VoiceOver serta pemutaran video pada perangkat fisik secara terpisah.

Galeri mendukung gestur geser, tombol panah dan navigasi keyboard. Model 3D menyesuaikan resolusi saat digerakkan dan memulihkan detail setelah berhenti.


## Revisi V3

Pada bagian Proses, pilih satu dari lima simpul atau gunakan Kembali dan Lanjut. Garis bergerak menunjukkan hubungan peran dalam satu siklus produksi. Nama pada panel detail dan tombol pada diagram mengendalikan pilihan yang sama. Arah dan keputusan akhir tetap milik Zidan.

Model interaktif menggunakan profil putar, sisi membulat, tekstur prosedural dan sorot lampu. Mode terang menggunakan bidang gelap berbatas tegas. Tombol galeri punya label tertulis. Pemandu memakai ekspresi yang mengikuti bagian halaman dan mengenali pertanyaan sederhana. Pengaturan gerak minim juga berlaku untuk diagram.
