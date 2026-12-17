# DermaLens

**[Buka aplikasi di Streamlit](https://dermalens-umm.streamlit.app/)**

Dashboard Streamlit untuk penelitian **Klasifikasi Penyakit Kulit Menggunakan Arsitektur ConvNeXt dan Explainable Artificial Intelligence** oleh Tegar Reski Pratama dan Agus Eko Minarno, Universitas Muhammadiyah Malang. [Kapsul Code Ocean 5886613](https://codeocean.com/capsule/5886613/tree) dapat diakses sesuai status publikasi dan izin kapsul.

## Menjalankan aplikasi

Gunakan Python 3.12. Jalankan perintah berikut dari direktori repo.

```sh
python -m pip install -r requirements.txt
python -m streamlit run streamlit_app.py
```

Di Streamlit Community Cloud gunakan branch `main` dan berkas `streamlit_app.py`. Tidak membutuhkan GPU, token API, atau data privat.

## Membaca hasil

- **Ringkasan dan perbandingan** menampilkan empat konfigurasi pada 3.961 citra uji internal. A1 dan A2 memakai jaringan asli. B1 dan B2 menggunakan guard pada fitur. Angka 1 berarti head-only dan 2 berarti fine-tuning parsial. F1 makro validasi menentukan pemilihan A2 sebelum evaluasi uji.
- **Matriks kesalahan** menampilkan acuan per baris dan prediksi per kolom. Persentase menggunakan jumlah citra pada baris tersebut. Klik kelas atau sel untuk melihat rinciannya.
- **Uji eksternal** mencakup 10 nevus dan 10 melanoma ISIC dengan 10 kelas keluaran. A2 benar pada 3.226/3.961 citra internal dan 4/20 citra eksternal. Keempat model melewatkan seluruh melanoma eksternal. Kedua set memiliki distribusi berbeda dan tidak dapat digabungkan. Pemisahan per pasien belum dipastikan.
- **Explainable AI** menampilkan dua contoh prediksi A2 yang keliru dari set eksternal. Setiap metode memiliki skala sendiri. Nilai ilustrasi berasal dari inferensi ulang dan dapat berbeda sedikit akibat pembulatan atau komputasi. Ringkasan XAI internal memakai 20 citra lain, dua per kelas, dengan lima seed.
- **Metodologi** menjelaskan protokol, pembagian data, serta keterbatasan. Gunakan pencarian untuk membuka temuan terkurasi. CSV menyediakan angka sebelum pembulatan pada layar. Nilai kosong menandakan penyebut nol.

## Sumber dan batas penggunaan

Aplikasi membaca `data.json` berisi hasil agregat internal dan prediksi eksternal dari ekspor evaluasi penelitian. Python memeriksa akurasi terhadap matriks, jumlah kasus eksternal, dan SHA-256 foto CC0 saat pemuatan. Komponen Streamlit merender visualisasi lokal tanpa layanan analitik tambahan. Inferensi dan pelatihan tidak dilakukan di aplikasi. Seluruh bobot, masker, fitur, identitas sampel dan citra internal dikecualikan.

Hanya untuk evaluasi penelitian. Jangan gunakan untuk diagnosis atau keputusan klinis.

- Angka penelitian dan visualisasi XAI diadaptasi dengan penyusunan ulang grafik dari karya Tegar Reski Pratama dan Agus Eko Minarno, Universitas Muhammadiyah Malang, kapsul 5886613, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Citra eksternal berasal dari [ISIC Archive](https://www.isic-archive.com/) dan berlisensi [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Tautan sumber serta SHA-256 tiap citra ada di `manifest` dalam `data.json`. Citra telah dikonversi ke RGB dan diubah ukurannya ke 224 × 224.
- Plus Jakarta Sans didistribusikan dengan SIL Open Font License 1.1 di `FONT-LICENSE.txt`.
