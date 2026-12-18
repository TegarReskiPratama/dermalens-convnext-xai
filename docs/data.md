# Panduan data DermaLens

DermaLens membaca **27 tabel** dari dua berkas JSON UTF-8. Setiap nama tabel menunjuk ke daftar baris. [Skema di lab.py](../lab.py) memuat daftar lengkap kolom, tipe nilai yang diterima, dan pemeriksaan konsistensi. Aplikasi menampilkan hasil eksperimen tersimpan tanpa melatih model atau menjalankan inferensi.

## Asal data

- [data.json](../data.json) memuat 12 tabel. Sebelas tabel berasal dari CSV hasil evaluasi [kapsul Code Ocean](https://doi.org/10.24433/CO.5886613.v1). Tabel `manifest` menghubungkan daftar citra dalam `testing_dataset.zip` dengan nama berkas lokal untuk galeri.
- [research.json](../research.json) memuat 15 tabel tambahan dari arsip eksperimen yang sama. Sumbernya mencakup audit citra, pembagian data, konfigurasi, log pelatihan, evaluasi Guard, kalibrasi, dan pengukuran XAI. Titik kurva berasal dari probabilitas dalam `evaluasi.zip`. Berkas tambahan ini memuat agregat dari catatan eksperimen yang tidak semuanya tersedia dalam kapsul publik.
- Sumber internal adalah [Skin Diseases Image Dataset versi 1](https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset). Dari 27.153 berkas, 501 duplikat identik dan 240 berkas dengan konflik label dikeluarkan. Sebanyak 26.412 citra tersisa terbagi menjadi 18.489 citra latih, 3.962 validasi, dan 3.961 uji.
- Sumber eksternal adalah [ISIC Archive](https://www.isic-archive.com/). Set akhir memuat 10 nevus melanositik dan 10 melanoma dengan lisensi CC0 1.0. Sepuluh nevus pada uji pendahuluan yang memiliki ID sama dengan citra uji internal sudah diganti. Hanya hasil set akhir yang disajikan.

## Kunci dan satuan

`model` menghubungkan hasil untuk empat konfigurasi ConvNeXt-Tiny. Huruf A berarti fitur asli dan B berarti Watermark Guard. Angka 1 berarti pelatihan kepala klasifikasi dan 2 berarti pelatihan lanjutan pada kepala serta tahap fitur terakhir. A2 terpilih pada epoch 13 berdasarkan F1 makro validasi tertinggi. Jika skor sama, loss validasi lebih rendah diutamakan.

`class_id` bernilai 0–9 sesuai urutan `class_counts`. Kode yang sama berlaku untuk `actual`, `truth`, indeks dalam `pred_0` hingga `pred_9`, dan indeks dalam `p0` hingga `p9`. `isic_id` hanya menghubungkan data eksternal. Jangan menggabungkan pengamatan eksternal dan internal untuk menghitung satu akurasi.

Probabilitas, akurasi, presisi, recall, dan F1 disimpan pada skala 0–1. Akhiran `_pp` berarti poin persentase. Durasi `seconds` dalam detik. Nilai `null` pada presisi atau recall eksternal menandakan penyebut nol. Tampilan menggunakan tanda — dan CSV menyisakan sel kosong.

## Kamus tabel

### data.json

| Tabel | Baris | Arti satu baris dan kolom utama |
| --- | ---: | --- |
| `class_counts` | 10 | Satu kelas, dengan nama dan jumlah citra `train`, `validation`, dan `test`. |
| `comparison_models` | 4 | Satu model, kondisi, tahap, epoch terpilih, peringkat dan F1 validasi, serta metrik uji internal termasuk akurasi top-3 dan AUC makro. |
| `per_class` | 40 | Satu model dan kelas acuan, dengan jumlah citra acuan (`support`), presisi, recall, F1, dan AUC satu lawan semua. |
| `confusion_matrices` | 40 | Satu model dan kelas acuan internal (`actual`). Sepuluh kolom `pred_*` menghitung citra menurut kelas prediksi. |
| `external_comparison` | 4 | Satu model pada 20 citra ISIC, dengan jumlah benar, akurasi, dan jumlah benar untuk masing-masing kelas acuan. |
| `external_classification_report` | 40 | Satu model dan kelas keluaran, dengan jumlah acuan (`support`), jumlah prediksi (`predicted`), presisi, dan recall. |
| `external_confusion_matrices` | 40 | Satu model dan kelas acuan ISIC. Format mengikuti matriks internal. Hanya baris kelas 4 dan 5 yang memiliki citra acuan. |
| `external_predictions` | 80 | Satu model dan ID ISIC. `truth` adalah kode acuan, `predicted` kode dengan probabilitas tertinggi dari sepuluh keluaran, dan `correct` bernilai 1 jika cocok atau 0 jika berbeda. |
| `manifest` | 20 | Satu ID ISIC, kelas, sumber, lisensi, subset, nama PNG di arsip, SHA-256 PNG RGB 224 × 224, dan nama berkas galeri (`thumbnail`). |
| `external_xai_examples` | 2 | Satu contoh A2 per kelas eksternal. `reference` dan `target` adalah nama kelas acuan dan prediksi. Skor inferensi ilustrasi, seed, R² LIME, dan residu SHAP disimpan terpisah dari prediksi uji. |
| `xai_macro` | 12 | Satu model dan metode XAI, dengan rerata lintas sepuluh kelas pada 20 citra uji internal. |
| `xai_per_class` | 120 | Satu model, metode, dan kelas acuan. Metrik sama dengan `xai_macro` untuk dua citra per kelas. |

### research.json

| Tabel | Baris | Arti satu baris dan kolom utama |
| --- | ---: | --- |
| `audit` | 1 | Jumlah berkas awal, hasil kurasi, alasan eksklusi, pasangan serupa, kelompok kemiripan, parameter pHash, jumlah citra pengembangan detektor, dan status deteksi watermark. |
| `dataset` | 10 | Satu kelas, dengan jumlah awal dan bersih, perkiraan modalitas berdasarkan label, status deteksi, hasil pemeriksaan mutu masker, dan bobot kelas untuk pelatihan. |
| `resolutions` | 390 | Jumlah citra bersih (`n`) per pasangan lebar dan tinggi dalam piksel setelah orientasi, sebelum pengubahan ukuran. |
| `guard` | 1 | Ukuran kisi, ambang, dilasi, jumlah dan fraksi posisi yang diblokir, kandidat latih dan uji, cakupan, serta status validasi detektor. |
| `probes` | 12 | Satu model dan jenis gangguan. Mencatat penurunan skor, perubahan absolut dan proporsi prediksi berubah pada gangguan serta kontrol. `excess_drop` adalah selisih rerata penurunan keduanya. |
| `contrasts` | 8 | Satu tahap dan strata uji. Selisih akurasi Guard dikurangi model asli pada tahap yang sama, interval 95%, jumlah citra dan jumlah kelompok. |
| `environment` | 23 | Nama komponen perangkat atau perangkat lunak beserta tipe atau versi dalam eksperimen awal. |
| `config` | 4 | Satu model, dengan seed, hiperparameter, bobot awal, modul yang dilatih, jumlah parameter, normalisasi, augmentasi, epoch terbaik, alasan berhenti, dan durasi total. |
| `history` | 61 | Satu model dan epoch. Memuat laju belajar, durasi, loss, akurasi, serta F1 makro pada data latih dan validasi. |
| `metrics` | 4 | Satu model, dengan loss dan akurasi validasi, recall makro uji, log loss, skor Brier multikelas, ECE untuk kelas teratas, dan jumlah interval. |
| `calibration` | 48 | Satu model dan interval skor tertinggi yang terisi. `bin` memakai indeks 0–14. `n`, `accuracy`, dan `confidence` menyatakan jumlah, akurasi, dan rerata skor tertinggi. |
| `curves` | 9.450 | Satu titik berurutan pada kurva satu model dan kelas. `tp` dan `fp` adalah jumlah positif benar dan positif palsu kumulatif. Urutan baris menentukan lintasan kurva. |
| `xai_seed` | 60 | Satu model, metode, dan seed (42–46). Fidelity dirata-ratakan atas tiga fraksi masker dan 20 citra. Durasi adalah rerata per penjelasan. |
| `xai_fraction` | 36 | Satu model, metode, dan fraksi piksel (0,1, 0,2 atau 0,3). Fidelity dirata-ratakan atas lima seed dan 20 citra. |
| `xai_fit` | 20 | Satu model dan seed. Rerata R² tertimbang LIME serta nilai absolut residu aditivitas SHAP pada 20 citra. |

## Membaca hasil dan batasannya

- Pada `curves`, skor yang sama masuk bersama dan titik segaris diringkas. AUC ROC tetap dapat dihitung dari titik tersebut. Ambang probabilitas dan semua titik antara tidak tersedia. Gunakan kurva presisi–recall sebagai visualisasi deskriptif.
- XAI internal membandingkan Grad-CAM++, LIME, dan Partition SHAP (`SHAP`) untuk kelas prediksi masing-masing model. `fidelity_advantage` mengukur selisih penurunan probabilitas target saat menutup area penting dibandingkan kontrol acak berukuran sama. `repeat_rho` dan `brightness_rho` merangkum korelasi peringkat Spearman antarulangan dan setelah kecerahan diubah ±1%. Ulangan memakai citra yang sama. Dua contoh eksternal menggambarkan prediksi A2 yang keliru. Inferensi ulang untuk ilustrasi bisa menghasilkan skor sedikit berbeda.
- Pengelompokan kemiripan tidak menjamin pemisahan per pasien. Modalitas internal merupakan perkiraan berdasarkan kelas. Status `validated` detektor watermark bernilai `false`. Cakupan kandidat oleh Guard tidak membuktikan ketepatan deteksi atau hubungan sebab akibat.
- Keempat model gagal mengenali kesepuluh melanoma eksternal. Cakupan kelas dan ukuran sampel berbeda dari uji internal. Seluruh hasil ditujukan untuk evaluasi penelitian dan tidak mendukung penggunaan untuk diagnosis.

## Memeriksa dan memperbarui data

Dari direktori proyek, jalankan `python lab.py` untuk memeriksa kedua berkas dengan pustaka standar Python. Pemeriksaan mencakup skema, pembagian data, konsistensi metrik terhadap matriks, peringkat validasi, AUC, ECE, prediksi ISIC, agregat XAI, dan SHA-256 gabungan tabel. Saat memuat aplikasi, [streamlit_app.py](../streamlit_app.py) juga memeriksa 20 PNG galeri dan dua PNG ilustrasi secara terpisah.

Unduhan CSV dan JSON memuat tabel lengkap meskipun tampilan sedang difilter. Aplikasi menambahkan beberapa kolom saat menyajikan data.

- `comparison_models` memuat `correct` dari jumlah elemen diagonal matriks internal. CSV `all_metrics` menggabungkan tabel ini dengan `metrics` berdasarkan model.
- `external_xai_examples` menyertakan kode model A2. Kolom `model_name` dan `class_label` melengkapi tabel yang memiliki kode terkait.
- `curves` menyertakan koordinat `fpr`, `recall`, dan `precision`. Titik awal tanpa prediksi positif diberi presisi 1 sebagai konvensi penggambaran kurva.

Gunakan kedua berkas sumber untuk menjalankan verifikasi karena skema sumber tidak menyertakan kolom tambahan tersebut.

Saat menyiapkan revisi, cocokkan setiap perubahan dengan hasil evaluasi dan manifes sumber. Periksa ulang angka yang tidak dapat dihitung dari agregat, termasuk akurasi top-3 dan durasi. Singkirkan jalur lokal, identitas atau nama berkas sampel internal, citra internal, masker, fitur, dan bobot model. Tinjau pula perubahan skema, dokumentasi, dan media.

Nilai `SNAPSHOT` di `lab.py` adalah SHA-256 hasil serialisasi gabungan kedua objek JSON dalam UTF-8 dengan `sort_keys=True`, `ensure_ascii=False`, `allow_nan=False`, dan `separators=(",", ":")`. Pertahankan urutan baris. Perbarui nilai tersebut setelah peninjauan sumber selesai, lalu jalankan kembali pemeriksaan. Kecocokan hash menunjukkan kesamaan dengan versi yang ditinjau. Verifikasi asal data tetap memerlukan arsip eksperimen.
