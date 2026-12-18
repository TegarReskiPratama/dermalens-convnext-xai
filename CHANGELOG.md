# Riwayat perubahan

## 2.0 · 19 Desember 2026

### Fitur yang dipertahankan

Beranda dan perbandingan empat konfigurasi, matriks konfusi per kelas, galeri ISIC, dua contoh XAI eksternal, uraian metode, pencarian serta unduhan tabel tetap dapat diakses. Kode model A1, A2, B1 dan B2 tetap menjadi kunci data. Nilai dalam `data.json` dan isi 22 gambar penelitian tetap sama dengan revisi `4e76434`.

### Fitur baru

- Enam halaman berkembang menjadi 20 halaman dalam lima kelompok navigasi. Beranda menampilkan ilustrasi lensa interaktif dan hasil internal serta eksternal secara terpisah.
- Alur penelitian memiliki 10 bab dan 19 panel detail, termasuk dua cabang eksperimen. Penjelasan arsitektur dan Watermark Guard membedakan ilustrasi konsep dari hasil eksperimen.
- Eksplorasi data mencakup audit, pembagian, distribusi kelas dan pemeriksaan normalisasi RGB pada citra eksternal. Halaman pengembangan menampilkan konfigurasi dan 61 catatan epoch dari log asli.
- Perbandingan menampilkan 11 metrik. Pengunjung dapat mengurutkan kelas, menelusuri sel matriks dan memeriksa ROC, presisi–recall serta kalibrasi. Pembanding XAI mendukung geser dan perbesaran. Hasil kuantitatif dilengkapi rincian per metode.
- Tersedia halaman temuan, keterbatasan, referensi, artefak dan profil. Tautan publik merujuk ke versi 1 di Code Ocean. Pengguna bisa mengunduh 27 tabel dalam CSV atau JSON, grafik tertentu sebagai PNG atau SVG dan ringkasan dua halaman dalam PDF.
- Tema terang, gelap dan sistem, pengurangan gerak, menu ringkas, pintasan pencarian dan navigasi layar sentuh melengkapi tampilan.
- Gambar dimuat pada halaman yang membutuhkannya. Server memeriksa skema, keterkaitan tabel dan SHA-256 sebelum meneruskan data ke peramban.

### Berkas rilis

| Tindakan | Berkas |
| --- | --- |
| Diperbarui | `streamlit_app.py`, `app.js`, `style.css`, `.streamlit/config.toml`, `README.md` |
| Dipindahkan tanpa perubahan isi | 22 PNG dari `media/` ke `static/` |
| Data dan validasi | `research.json`, `lab.py` |
| Tampilan | Pasangan `.js` dan `.css` di `ui/` untuk `home`, `pipeline`, `development`, `evaluation`, `explain` dan `library` |
| Ringkasan | `tools/summary.py` dan `static/DermaLens.pdf` |
| Pengujian | `tests/browser.py`, `tests/evaluation.py`, `tests/integrity.py` dan `tests/cloud.py` |
| Dokumentasi | `CHANGELOG.md`, `docs/design.md`, `docs/data.md`, `docs/qa.md`, `docs/desktop.png` dan `docs/mobile.png` |

Dependensi runtime tetap `streamlit==1.55.0`. Lihat [hasil pengujian dan batasan](docs/qa.md) sebelum menafsirkan hasil.

## 1.x

[Revisi acuan](https://github.com/TegarReskiPratama/dermalens-convnext-xai/tree/4e76434) menyajikan enam halaman dan 12 tabel pada Streamlit Community Cloud.
