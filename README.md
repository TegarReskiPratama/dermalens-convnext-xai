# DermaLens 2.0

**[Buka dashboard di Streamlit](https://dermalens-umm.streamlit.app/)** · [Kapsul publik](https://codeocean.com/capsule/3446858/tree/v1) · [DOI versi 1](https://doi.org/10.24433/CO.5886613.v1) · [Ringkasan PDF](static/DermaLens.pdf)

**Klasifikasi Penyakit Kulit Menggunakan Arsitektur ConvNeXt dan Explainable Artificial Intelligence**

Tegar Reski Pratama · Teknik Informatika · Universitas Muhammadiyah Malang

DermaLens menyajikan hasil eksperimen ConvNeXt-Tiny untuk 10 kelas penyakit kulit. Ikuti **Alur penelitian** untuk melihat cara data dibersihkan dan model dipilih. Buka **Matriks konfusi** untuk menelusuri kesalahan per kelas, lalu bandingkan dengan **Uji eksternal** dan **Eksplorasi XAI**.

![Beranda DermaLens dengan lensa interaktif, ringkasan uji internal dan hasil eksternal](docs/desktop.png)

[Pratinjau pada ponsel](docs/mobile.png) · [Desain, arsitektur dan animasi](docs/design.md) · [Kamus data](docs/data.md) · [Pengujian dan batasan](docs/qa.md) · [Riwayat perubahan](CHANGELOG.md)

## Cara membaca hasil

- Keempat model memakai pembagian data yang sama. **Original – Partial Fine-Tuning (A2)** dipilih berdasarkan F1 makro validasi sebesar 0,7536 pada epoch 13. Pemilihan ini dilakukan sebelum melihat hasil uji.
- Pada 3.961 citra uji internal, A2 menghasilkan 3.226 prediksi benar (81,44%) dengan F1 makro 0,7395. Baris matriks menunjukkan kelas acuan, kolom menunjukkan prediksi. Pilih sel untuk melihat jumlah dan proporsi dalam kelas acuan.
- Pada 20 citra eksternal ISIC, A2 hanya benar pada 4 citra. Keempat model melewatkan seluruh 10 melanoma dalam sampel ini. Sampel eksploratif hanya mencakup dua kelas acuan, sedangkan model tetap memiliki 10 kelas keluaran. Hasil internal dan eksternal disajikan terpisah.
- Panel Grad-CAM++, LIME dan SHAP memperlihatkan dua contoh kesalahan A2 pada citra eksternal. Setiap metode memiliki skala sendiri. Evaluasi kuantitatif XAI internal memakai 20 citra lain, dua per kelas. Jangan menafsirkan peta atribusi sebagai penetapan lokasi penyakit.
- Tekan `/` atau `Ctrl+K` untuk mencari istilah, model atau kelas. Tekan `Esc` untuk menutup dialog. Pengaturan tampilan mencakup tema terang, gelap, mengikuti sistem, serta pengurangan gerak. Di layar kecil, buka menu di kiri atas.

## Menjalankan aplikasi

Gunakan Python 3.12 dan jalankan perintah berikut dari direktori repositori di PowerShell.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe lab.py
.\.venv\Scripts\python.exe -m streamlit run streamlit_app.py
```

Buka [localhost pada port 8501](http://localhost:8501). Di Linux atau macOS gunakan `.venv/bin/python` sebagai pengganti `.\.venv\Scripts\python.exe`. Streamlit 1.55.0 menjalankan aplikasi dengan CPU. Seluruh data yang digunakan tersedia dalam repositori. Aplikasi tidak membutuhkan kredensial, GPU, API model atau akses ke citra internal.

## Struktur proyek

```text
dermalens/
├── .streamlit/config.toml  Pengaturan tema, berkas statis dan kompresi
├── streamlit_app.py        Pemuat dan komponen Streamlit
├── lab.py                  Skema, pemeriksaan silang dan sidik data
├── data.json               12 tabel hasil dan manifes
├── research.json           15 tabel tambahan
├── app.js                  Navigasi, pengaturan, pencarian dan unduhan
├── style.css               Tata letak, warna dan pola interaksi bersama
├── ui/                     Modul berpasangan .js dan .css
│   ├── home.*              Beranda
│   ├── pipeline.*          Alur penelitian
│   ├── development.*       Data, arsitektur, Guard, konfigurasi dan pelatihan
│   ├── evaluation.*        Metrik, kelas, matriks, kurva dan kalibrasi
│   ├── explain.*           ISIC dan Explainable AI
│   └── library.*           Temuan, keterbatasan, metode, artefak dan profil
├── static/                 20 gambar ISIC, dua komposit XAI dan PDF
├── jakarta.woff2           Plus Jakarta Sans
├── FONT-LICENSE.txt        Lisensi font
├── tests/                  Uji integritas, tampilan dan evaluasi
├── tools/summary.py        Pembuat ringkasan PDF
├── docs/                   Dokumentasi dan tangkapan layar
├── requirements.txt        Dependensi aplikasi
├── CHANGELOG.md
└── README.md
```

## Pengujian dan pembuatan PDF

Di terminal kedua, gunakan lingkungan Python yang sama. Playwright dan pembuat PDF hanya diperlukan untuk pengembangan. Biarkan server lokal berjalan saat menguji antarmuka.

```powershell
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe tests/integrity.py
.\.venv\Scripts\python.exe -m pip install playwright
.\.venv\Scripts\python.exe -m playwright install chromium
.\.venv\Scripts\python.exe tests/browser.py
.\.venv\Scripts\python.exe tests/evaluation.py
```

Kedua skrip browser menerima URL server lokal sebagai argumen pertama. Variabel lingkungan `DL_CHROME` dapat menunjuk ke berkas program Chromium atau Edge. Atur `DL_SCREENSHOTS` ke direktori tujuan sebelum menjalankan `tests/browser.py` untuk menyimpan pratinjau.

Untuk membangun ulang PDF setelah data diverifikasi, pasang `reportlab` dan `fonttools[woff]`, lalu jalankan `python tools/summary.py` di lingkungan tersebut. Tinjau kembali kedua halaman sebelum merilis perubahan. Salinan siap pakai sudah tersedia di `static/DermaLens.pdf`.

## Deployment di Streamlit Community Cloud

1. Pilih repositori `TegarReskiPratama/dermalens-convnext-xai`, cabang `main`, berkas utama `streamlit_app.py` dan Python 3.12. Pada aplikasi yang sudah terhubung, gunakan deployment yang sama.
2. Pertahankan `.streamlit/config.toml` dan jalankan dari akar repositori. Hanya berkas dalam `static/` yang dimaksudkan untuk disajikan langsung oleh [server statis Streamlit](https://docs.streamlit.io/develop/concepts/configuration/serving-static-files).
3. Jalankan pengujian, tinjau berkas yang akan dikirim, lalu dorong revisi ke `main`. Periksa log build melalui [Streamlit Community Cloud](https://share.streamlit.io/).
4. Periksa versi publik tanpa login. Buka galeri, geser pembanding XAI, unduh PDF dan cocokkan angka beranda. Jika validasi gagal, kembalikan berkas dari revisi yang terverifikasi dan periksa ulang sumber perubahan.

## Sumber dan penggunaan

- Tim Peneliti Universitas Muhammadiyah Malang, [kapsul penelitian versi 1 dan daftar penulis lengkap](https://doi.org/10.24433/CO.5886613.v1). Hasil dan visualisasi penelitian disajikan ulang dalam tabel, grafik dan ringkasan dengan atribusi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Rincian sumber tambahan tersedia di [panduan data](docs/data.md).
- [Skin Diseases Image Dataset](https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset) merupakan sumber citra internal. Repositori tidak mendistribusikan foto internal, identitas sampel, posisi sampel, bobot, masker atau fitur individual.
- [ISIC Archive](https://www.isic-archive.com/) menyediakan 20 contoh eksternal [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) yang dikonversi ke RGB dan diubah ukurannya menjadi 224 × 224 piksel. Tautan sumber dan SHA-256 berkas lokal ada di `manifest`.
- Plus Jakarta Sans menggunakan [SIL Open Font License 1.1](FONT-LICENSE.txt).

DermaLens merupakan platform visualisasi hasil penelitian klasifikasi penyakit kulit berbasis Artificial Intelligence dan Explainable AI. Platform ini dikembangkan untuk tujuan akademik dan penelitian, bukan sebagai alat diagnosis medis atau pengganti pemeriksaan tenaga kesehatan.
