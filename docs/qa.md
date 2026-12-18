# Pengujian DermaLens 2.0

Pengujian lokal dilakukan pada 19 Desember 2026 di Windows dengan Python 3.12.10, Streamlit 1.55.0 dan Playwright. Lingkungan aplikasi khusus dipasang dari `requirements.txt`. Pemeriksaan `pip check` lulus. Alat pengujian browser berjalan di lingkungan pengembangan terpisah.

## Hasil pengujian

| Lingkup | Pemeriksaan dan hasil |
| --- | --- |
| Navigasi dan ukuran layar | Chromium dan Microsoft Edge melewati 20 halaman pada lebar 360, 390, 768, 1.024, 1.440 dan 1.920 piksel. Tidak terdeteksi luapan horizontal halaman, tujuan menu hilang, angka tidak valid atau galat JavaScript dalam pengujian akhir. Tabel dan galeri lebar memiliki area gulir sendiri. |
| Akses dan tema | Menu sentuh, buka dan tutup bilah samping, tema terang, gelap dan sistem, preferensi setelah muat ulang, pengurangan gerak, Escape, pencarian kelas dan model serta hasil kosong berhasil. |
| Alur penelitian | Sepuluh tujuan indeks dan 19 panel detail dapat dibuka. Pada 360, 768 dan 1.440 piksel, indikator bab mengikuti tujuan dan panel kembali ditutup. |
| Pengembangan | Filter data, 10 kelas, titik piksel, lapisan jaringan, kontrol Guard, rincian konfigurasi serta riwayat empat model diperiksa. Kurva dapat diperbesar, dibaca dengan papan ketik dan diekspor. |
| Evaluasi | Empat model, 11 metrik, pengurutan kelas, 400 sel matriks dalam mode jumlah, persentase baris, 10 kelas ROC dan presisi–recall serta kalibrasi berhasil diuji. 40 unduhan grafik evaluasi PNG atau SVG berhasil dibaca. |
| ISIC dan XAI | Pemeriksaan kedua tema mencakup galeri, filter hasil, dua panel sumber, pembanding geser, perbesaran, evaluasi dan unduhan. Komposit asli selebar 1.820 piksel. |
| Ekspor | 27 CSV dan satu JSON memuat 10.540 baris sumber. Kolom sumber JSON, angka dan teks CSV serta nama model diperiksa dengan skrip evaluasi. Pengujian memberi jeda antarunduhan untuk menghindari pembatasan unduhan beruntun pada browser. |
| Publikasi dan referensi | DOI mengarah ke kapsul publik versi 1. Registri DataCite mencatat judul yang sama. Pemeriksaan otomatis terhadap beberapa situs penerbit dibatasi HTTP 403. Tautan DOI dan tujuan pengalihannya diperiksa terpisah. |

Pratinjau lokal tersedia untuk [desktop 1.440 × 950](desktop.png) dan [ponsel 390 × 850](mobile.png). Keduanya diambil dengan pengurangan gerak aktif.

## Integritas penelitian

- Validator memeriksa 27 tabel dan menetapkan sidik gabungan SHA-256 `5d5f6418e8cf5bc98f6a643091a0bda345a592cee985eb9d45f8f7e8b9f63fc9`. [Panduan data](data.md) menjelaskan cara menghitungnya.
- Dari 26.412 citra internal, 18.489 dipakai untuk pelatihan, 3.962 untuk validasi dan 3.961 untuk pengujian. Jumlah diagonal matriks A2 adalah 3.226. Angka ini cocok dengan akurasi 81,44%. F1 makro uji 0,7395 dan F1 makro validasi 0,7536 mempunyai fungsi berbeda.
- Hasil 4 dari 20 pada A2 eksternal berasal dari prediksi ISIC tersimpan. Seluruh 20 halaman sumber dapat dibuka. Metadata API ISIC cocok dengan 20 ID pada manifes dan mencatat semuanya publik dengan `copyright_license` bernilai `CC-0`.
- Server juga memeriksa SHA-256 setiap gambar, termasuk dua komposit atribusi. Berkas PDF yang diunduh diuji kesamaan isinya dengan salinan lokal.
- [Uji gangguan](../tests/integrity.py) meliputi 27 penghilangan tabel masing-masing, 37 perubahan nilai yang tidak sah serta 10 kasus berkas hilang atau rusak. Seluruh kasus ditolak dan aplikasi kembali menampilkan data setelah tiap pemulihan berkas. Semua simulasi berjalan pada salinan sementara. Streamlit AppTest mengganti fungsi registrasi komponen v2 selama uji tersebut. Playwright menjalankan komponen sebenarnya pada server Streamlit.

## Performa beranda

Perbandingan lokal menggunakan dua server Streamlit, revisi `4e76434` dan versi 2.0, masing-masing sudah aktif sebelum pengukuran. Tiga konteks Chromium baru per versi membuka beranda pada ukuran 1.440 × 920. Pengukuran berlangsung dari awal navigasi sampai judul utama dan font siap. Ukuran data dihitung dengan menjumlahkan panjang bingkai WebSocket yang diterima Playwright sampai titik tersebut.

| Pengukuran | Versi sebelumnya | Versi 2.0 |
| --- | ---: | ---: |
| Data WebSocket per pembukaan | 3.578.781 byte | 942.776 byte |
| Waktu tiga pembukaan (ms) | 1.158 / 1.644 / 1.149 | 1.090 / 1.110 / 1.092 |
| Median | 1.158 ms | 1.092 ms |

Ukuran data teramati berkurang 73,7% setelah gambar dipisahkan dari muatan awal. Angka tersebut mengukur isi bingkai yang sudah diterima browser. Besar transfer jaringan sesungguhnya dipengaruhi kompresi. Selisih median 66 ms pada tiga pembukaan belum cukup untuk menyimpulkan peningkatan kecepatan di internet. Waktu aktivasi ulang aplikasi yang tidur di Community Cloud belum masuk pengukuran.

## Mengulang pemeriksaan

Ikuti [panduan lokal](../README.md). Setelah perubahan terpasang di Streamlit, jalankan `python tests/cloud.py` dalam lingkungan yang memuat Playwright. Pengujian membuka sesi baru tanpa akun, mencari komponen dalam halaman Streamlit, memeriksa 20 halaman, galeri, penggeser, unduhan PDF dan navigasi layar kecil. Skrip menerima URL server lokal sebagai argumen untuk simulasi sebelum rilis.

## Batasan yang tersisa

- Kedua browser uji memakai mesin Chromium. Pengujian ukuran ponsel dan tablet memakai simulasi viewport dan sentuhan. Safari, Firefox, perangkat fisik, pembaca layar dan audit formal WCAG AA belum tercakup.
- Bahasa antarmuka utama adalah bahasa Indonesia dengan istilah teknis penelitian. Terjemahan penuh bahasa Inggris belum tersedia.
- Platform menampilkan hasil tersimpan. Tidak tersedia unggahan foto pasien, diagnosis, pelatihan atau prediksi baru. Beberapa artefak eksperimen memerlukan akses sah ke arsip asli.
- Identitas pasien lintas pembagian belum dapat dipastikan. Sampel eksternal kecil dan berbeda dari distribusi internal. Hasil ini tidak menetapkan penyebab turunnya akurasi.
- Kurva presisi–recall memakai titik hitungan TP dan FP yang tersimpan setelah peringkasan ROC. Titik ambang antara tidak tersedia. Dua panel XAI eksternal berupa komposit tetap sehingga perbandingan memakai batas geser dan perbesaran. Peta atribusi mentah untuk mengatur opasitas belum tersedia.
