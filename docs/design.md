# Arsitektur dan desain DermaLens 2.0

DermaLens menyajikan hasil eksperimen tersimpan. Pengunjung dapat mengikuti alur penelitian, memeriksa metrik dan menelusuri kesalahan prediksi tanpa mengunggah citra atau menjalankan inferensi.

## Aliran data dan antarmuka

1. [Pemuat Streamlit](../streamlit_app.py) menggabungkan `data.json` dan `research.json`. [Validator](../lab.py) memeriksa skema serta konsistensi antartabel. Pemuat menghitung jumlah prediksi benar dari diagonal matriks dan memeriksa SHA-256 gambar publik. Kegagalan validasi menghentikan tampilan hasil. [Panduan data](data.md) menjelaskan sumber dan satuan.
2. Streamlit menggabungkan CSS, JavaScript dan font lokal. `st.cache_data` menggunakan revisi berkas sebagai kunci. Komponen `st.components.v2.component` menerima seluruh tabel sekaligus. Peramban hanya membentuk tampilan halaman aktif. Galeri dan panel XAI pada alur penelitian menggunakan pemuatan gambar bertahap.
3. [Pengendali antarmuka](../app.js) mengatur halaman, model, pencarian, dialog dan ekspor. Peramban menyimpan preferensi tema, gerak dan lebar menu. Saat halaman berganti, pengendali melepas pengamat dan penangan peristiwa yang terdaftar untuk halaman sebelumnya.

| Modul | Tanggung jawab |
| --- | --- |
| [Beranda](../ui/home.js) | Ilustrasi lensa, ringkasan model dan peringkat validasi. |
| [Alur penelitian](../ui/pipeline.js) | Sepuluh bab, 15 tahap utama dan empat konfigurasi pada dua cabang eksperimen. |
| [Pengembangan](../ui/development.js) | Dataset, ConvNeXt-Tiny, Watermark Guard, konfigurasi dan riwayat pelatihan. |
| [Evaluasi](../ui/evaluation.js) | Perbandingan, kelas, matriks konfusi, kurva dan kalibrasi. |
| [Penjelasan](../ui/explain.js) | Prediksi ISIC, panel XAI asli dan evaluasi kuantitatif. |
| [Dokumentasi](../ui/library.js) | Temuan, keterbatasan, metode, artefak dan profil penelitian. |

## Membaca alur penelitian

Pengantar → dataset → mutu data → arsitektur → rancangan eksperimen → pelatihan → kinerja → XAI → uji ISIC → simpulan.

Indeks tetap mengikuti posisi baca. Pengunjung dapat menggulir bebas atau langsung memilih bab. Setiap simpul membuka tujuan, masukan, metode, parameter, proses, keluaran, grafik, artefak dan langkah berikutnya. Kedua cabang berawal dari ConvNeXt-Tiny pralatih dan bertemu di evaluasi. Narasi mengikuti model terpilih berdasarkan F1 makro validasi meskipun pengunjung memilih model lain di halaman analisis.

Ilustrasi lensa, fitur dan masker berlabel konseptual. Kurva memakai log per epoch. Contoh XAI pada alur berasal dari panel ISIC asli untuk melanoma yang keliru diprediksi sebagai nevus melanositik. Evaluasi kuantitatif XAI memakai sampel internal terpisah.

## Sistem visual dan gerak

[Gaya bersama](../style.css) menyediakan tema gelap, terang dan sistem, font Plus Jakarta Sans, angka tabular dan indikator fokus. Setiap modul memiliki CSS bernama sama. Grafik yang membandingkan konfigurasi menggunakan palet model berikut.

| Konfigurasi | Warna |
| --- | --- |
| Original – Head-Only (A1) | Sian |
| Original – Partial Fine-Tuning (A2) | Ungu |
| Watermark Guard – Head-Only (B1) | Jingga |
| Watermark Guard – Partial Fine-Tuning (B2) | Hijau mint |

Interaksi umum memakai `--speed` 180 ms. Transisi halaman berlangsung 300 ms, kemunculan bagian 480 ms dan penggambaran garis 700–940 ms. Gerak latar berlangsung 12–21 detik per siklus. `IntersectionObserver` menandai bagian yang terlihat dan menjeda gerak latar di luar layar. `requestAnimationFrame` membatasi pembaruan posisi baca, sedangkan `ResizeObserver` menyesuaikan grafik pelatihan dengan ruang yang tersedia.

Pilihan **Kurangi gerak** dan preferensi perangkat `prefers-reduced-motion` menonaktifkan animasi serta transisi. Garis, label dan nilai akhir tetap tersedia. Pada lebar hingga 1.050 piksel, menu samping berubah menjadi panel yang dapat dibuka. Hingga 710 piksel, indeks bab memakai daftar pilihan dan tombol sebelumnya serta berikutnya. Pengunjung dapat memakai papan ketik untuk membuka simpul, menelusuri epoch dan memilih piksel.

## Keputusan untuk 31 teknik animasi

Penomoran mengikuti [kumpulan contoh animasi web SVGator](https://www.svgator.com/blog/website-animation-examples-and-effects/). Kolom keputusan membedakan teknik yang diterapkan, disederhanakan atau dilewati. Nama kelas dan fungsi menunjuk ke implementasi lokal.

| No. | Teknik | Keputusan | Implementasi dan alasan |
| --- | --- | --- | --- |
| 1 | Perenderan waktu nyata | Disederhanakan | SVG merespons pilihan lapisan. Canvas membaca piksel lewat `wirePixel()`. Keduanya cukup untuk inspeksi tanpa mesin 3D. |
| 2 | Scrollytelling | Diterapkan | `mountPipeline()` menyelaraskan indeks dengan bab yang terlihat agar posisi baca mudah ditemukan. |
| 3 | Grafis AR dan VR | Dilewati | Lensa berupa ilustrasi SVG dua dimensi. Pembacaan hasil tidak memerlukan kamera atau perangkat imersif. |
| 4 | Tipografi ekspresif | Disederhanakan | Judul muncul bersama bagian melalui `dl-enter`. Huruf tetap utuh agar istilah teknis mudah dibaca. |
| 5 | Animasi kolaboratif langsung | Dilewati | Setiap pengunjung mengatur tampilan sendiri. Tidak ada sesi penyuntingan bersama. |
| 6 | Gerak latar halus | Diterapkan | Partikel bergerak perlahan di sekitar lensa untuk memberi kedalaman pada ilustrasi. |
| 7 | Animasi garis | Diterapkan | Garis pemindai `dl-scan` dan jalur jaringan menuntun mata dari citra ke fitur. |
| 8 | Garis tergambar bertahap | Diterapkan | `jy-line` dan `dv-draw` menelusuri konektor serta kurva melalui `stroke-dashoffset`. Koordinat data tetap. |
| 9 | Perubahan bentuk | Disederhanakan | `updateSpot()` mengubah penekanan lapisan melalui opasitas. Geometri dan citra penelitian tetap utuh. |
| 10 | Logo bergerak | Diterapkan | `dl-trace` menelusuri elips logo untuk memperkenalkan identitas DermaLens. |
| 11 | Ikon bergerak | Diterapkan | Ikon navigasi dan unduhan bergeser sedikit untuk menandai tindakan yang tersedia. |
| 12 | Interaksi mikro | Diterapkan | Tombol merespons tekanan dan pilihan aktif mendapat penanda agar perubahan mudah dikenali. |
| 13 | Karakter animasi | Dilewati | Pesan teks langsung menjelaskan data yang tidak tersedia. |
| 14 | Kedalaman semu | Diterapkan | Tumpukan bidang SVG pada arsitektur menampilkan susunan fitur dan terangkat saat mendapat fokus. |
| 15 | Gulir vertikal dan horizontal | Diterapkan | Bab tersusun vertikal. Galeri XAI dapat digeser mendatar saat ruang sempit agar panel tetap terbaca. |
| 16 | Media campuran | Diterapkan | Foto ISIC berlisensi, panel atribusi asli, teks dan grafik menghubungkan prediksi dengan bukti. |
| 17 | Gerak cair | Dilewati | Distorsi bentuk berisiko mengaburkan batas citra dan daerah atribusi. |
| 18 | Gradien bergerak | Diterapkan | `dl-glide` menggeser latar beranda selama 21 detik agar ilustrasi tetap menjadi pusat perhatian. |
| 19 | Animasi isometrik | Diterapkan | Kisi miring pada pengantar bergerak di atas skema kulit untuk menjelaskan pemetaan spasial. |
| 20 | Animasi latar halaman | Disederhanakan | Partikel bergerak di atas kisi statis pada beranda. Area data memakai latar tenang agar perbandingan mudah dibaca. |
| 21 | Coretan animasi | Dilewati | Label dan konektor geometris menjaga istilah serta dimensi fitur terbaca. |
| 22 | Transisi halaman | Diterapkan | `arrival` muncul pada kunjungan pertama ke halaman selama komponen aktif. Pemilihan ulang model tidak memicu transisi halaman. |
| 23 | Animasi pembuka | Diterapkan | `lensArt()` dan pemilih empat fase menghubungkan masukan, ekstraksi fitur, klasifikasi dan penjelasan. |
| 24 | Kerangka pemuatan | Diterapkan | `skeleton` menandai ruang komponen saat antarmuka mulai dimuat. |
| 25 | Indikator pemuatan | Disederhanakan | `dl-shimmer` dan status teks berbagi kerangka awal. Tidak ada persentase pelatihan simulasi. |
| 26 | Respons penunjuk | Diterapkan | Sorotan kartu, lapisan dan sel matriks membantu menemukan elemen interaktif. Tombol juga dapat dipilih melalui papan ketik. |
| 27 | Neumorfisme | Dilewati | Batas dan warna aktif yang jelas menjaga keterbacaan kontrol di kedua tema. |
| 28 | Efek kaca | Diterapkan | Transparansi dan pengaburan latar pada menu serta indeks membedakan navigasi dari isi. |
| 29 | Efek tanah liat | Dilewati | Bentuk dekoratif tebal akan mengurangi ruang label dan grafik. |
| 30 | Buku digital beranimasi | Dilewati | Ringkasan PDF tersedia langsung untuk diunduh. Dokumen dapat dibaca dengan penampil pilihan pengguna. |
| 31 | Stop-motion | Dilewati | Arsip publik tidak menyediakan rangkaian bingkai prapemrosesan yang lengkap. Inspeksi piksel menunjukkan konversi RGB ke tensor pada citra ISIC. |

## Pemeriksaan saat mengubah tampilan

Periksa lebar 360, 390, 768, 1.024, 1.440 dan 1.920 piksel. Uji kedua tema, navigasi papan ketik, penutupan dialog dengan Escape, perpindahan langsung antarbab dan pengurangan gerak. Pastikan judul tujuan terlihat di bawah navigasi, nama model lengkap terbaca, serta angka pada grafik, tabel dan hasil unduh konsisten.
