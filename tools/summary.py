"""Generate the public research brief with reportlab and fonttools[woff].

From the repository root run python tools/summary.py. Optional argument: a second
output path. The dashboard serves the generated PDF and needs no build packages.
"""
from io import BytesIO
import json
from pathlib import Path
import sys

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as ReportFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from lab import validate

DOI = "10.24433/CO.5886613.v1"
TITLE = "Klasifikasi Penyakit Kulit Menggunakan Arsitektur ConvNeXt dan Explainable Artificial Intelligence"
TEAM = "Tim Peneliti Universitas Muhammadiyah Malang"
MODELS = {
    "A1": "Original – Head-Only (A1)",
    "A2": "Original – Partial Fine-Tuning (A2)",
    "B1": "Watermark Guard – Head-Only (B1)",
    "B2": "Watermark Guard – Partial Fine-Tuning (B2)",
}
INK, BODY, MUTED = "#131D38", "#293A55", "#485D77"
VIOLET, TEAL, ROSE = "#6346B7", "#006C65", "#9C344D"
PALETTE = {"A1": "#0B7EA3", "A2": VIOLET, "B1": "#B75A12", "B2": TEAL}
RULE = "#D6DEEA"
WIDTH, HEIGHT = A4
LEFT, RIGHT = 39, WIDTH - 39
SPAN = RIGHT - LEFT
NORMAL, BOLD = "Jakarta", "JakartaBold"


def register_fonts():
    source = TTFont(ROOT / "jakarta.woff2")
    for name, weight in ((NORMAL, 490), (BOLD, 735)):
        font = instantiateVariableFont(source, {"wght": weight}, inplace=False)
        font.flavor = None
        # ReportLab deduplicates faces by PostScript name, even at distinct weights.
        font["name"].setName(f"PlusJakartaSans-{weight}", 6, 3, 1, 1033)
        stream = BytesIO()
        font.save(stream)
        stream.seek(0)
        pdfmetrics.registerFont(ReportFont(name, stream))


def number(n):
    return f"{n:,}".replace(",", ".")


def decimal(x, places=4):
    return f"{x:.{places}f}".replace(".", ",")


def pct(x):
    return decimal(100 * x, 2) + "%"


class Brief:
    def __init__(self, output, data):
        self.data = data
        self.c = canvas.Canvas(output, pagesize=A4, pageCompression=1, lang="id-ID")
        self.c.setCreator("DermaLens")
        self.c.setTitle(TITLE)
        self.c.setSubject("Ringkasan penelitian DermaLens")
        self.c.setAuthor(TEAM)
        self.models = {r["model"]: r for r in data["comparison_models"]}
        self.selected = min(self.models, key=lambda k: self.models[k]["rank_validation"])

    def text(self, x, top, value, size=10, fill=BODY, font=NORMAL, *, right=False, limit=None):
        width = pdfmetrics.stringWidth(value, font, size)
        x = x - width if right else x
        if x < LEFT - 1 or x + width > RIGHT + 1 or (limit and width > limit):
            raise ValueError(f"Text too wide: {value!r}")
        self.c.setFont(font, size)
        self.c.setFillColor(HexColor(fill))
        self.c.drawString(x, HEIGHT - top, value)
        return width

    def paragraph(self, top, value, *, x=LEFT, width=SPAN, size=10.4, leading=16, fill=BODY, lines=3):
        chunks = simpleSplit(value, NORMAL, size, width)
        if len(chunks) > lines:
            raise ValueError(f"Too many lines: {value!r}")
        for i, line in enumerate(chunks):
            self.text(x, top + i * leading, line, size, fill)

    def box(self, x, top, w, h, fill, r=0):
        self.c.setFillColor(HexColor(fill))
        self.c.roundRect(x, HEIGHT - top - h, w, h, r, stroke=0, fill=1)

    def line(self, top, left=LEFT, width=SPAN):
        self.box(left, top, width, 0.6, RULE)

    def page(self, n, label):
        c = self.c
        c.bookmarkPage(f"page{n}")
        c.addOutlineEntry(label, f"page{n}")
        c.saveState()
        c.translate(LEFT + 13, HEIGHT - 41)
        c.setLineWidth(1.45)
        for color in (VIOLET, "#5090BE", TEAL):
            c.setStrokeColor(HexColor(color))
            c.ellipse(-6, -12, 6, 12)
            c.rotate(60)
        c.setFillColor(HexColor(INK))
        c.circle(0, 0, 2, fill=1, stroke=0)
        c.restoreState()
        self.text(LEFT + 34, 46, "DermaLens", 14, INK, BOLD)
        self.text(RIGHT, 45, f"0{n}   /   {label.upper()}", 8.8, TEAL, BOLD, right=True)
        self.line(63)
        self.line(784)
        self.text(LEFT, 804, "Universitas Muhammadiyah Malang", 8.6, MUTED, BOLD)
        w = self.text(RIGHT, 804, "Code Ocean    DOI " + DOI, 8.6, VIOLET, BOLD, right=True)
        c.linkURL("https://doi.org/" + DOI, (RIGHT - w, HEIGHT - 810, RIGHT, HEIGHT - 791), relative=0)

    def performance(self):
        self.page(1, "Ringkasan penelitian")
        d = self.data
        chosen = self.models[self.selected]
        audit = d["audit"][0]
        guard = d["guard"][0]
        self.text(LEFT, 102, "Klasifikasi Penyakit Kulit Menggunakan", 22.4, INK, BOLD)
        self.text(LEFT, 132, "Arsitektur ConvNeXt dan Explainable", 22.4, INK, BOLD)
        self.text(LEFT, 162, "Artificial Intelligence", 22.4, INK, BOLD)
        self.text(LEFT, 188, "Tegar Reski Pratama   /   Teknik Informatika, Universitas Muhammadiyah Malang", 10, MUTED)
        self.paragraph(219, "Penelitian ini menguji pengaruh partial fine-tuning dan pembatasan fitur watermark "
                       "terhadap klasifikasi sepuluh kelas penyakit kulit dengan ConvNeXt-Tiny.", lines=2)
        self.text(LEFT, 274, "Pembagian data berdasarkan kelompok kemiripan", 14.5, INK, BOLD)
        self.paragraph(297, f"Dari {number(audit['raw'])} citra Kaggle, tim menyisihkan {number(audit['exact_duplicates'])} "
                       f"duplikat identik berlabel sama dan {number(audit['label_conflicts'])} citra dengan konflik label. "
                       f"Tersisa {number(audit['clean'])} citra dalam {number(audit['groups'])} kelompok.", lines=2)
        x = LEFT
        for key, label, color in (("train", "Latih", VIOLET), ("validation", "Validasi", TEAL), ("test", "Uji", "#6197BE")):
            count = sum(r[key] for r in d["class_counts"])
            width = SPAN * count / audit["clean"]
            self.box(x, 332, width - 1.7, 9, color, 1.5)
            self.text(x, 357, f"{label}  {number(count)}", 8.3, INK, BOLD, limit=width - 2)
            x += width
        self.text(LEFT, 395, "Hasil empat konfigurasi", 14.5, INK, BOLD)
        self.text(RIGHT, 394, "Urutan menurut F1 makro validasi", 9.1, MUTED, right=True)
        ends = (343, 408, 482, RIGHT - 9)
        self.text(LEFT + 10, 421, "Konfigurasi", 8.5, MUTED, BOLD)
        for end, title in zip(ends, ("Epoch", "F1 validasi", "Akurasi uji", "F1 uji")):
            self.text(end, 421, title, 8.5, MUTED, BOLD, right=True)
        self.line(429)
        for i, row in enumerate(sorted(self.models.values(), key=lambda r: r["rank_validation"])):
            key = row["model"]
            y = 449 + i * 30
            if key == self.selected:
                self.box(LEFT, y - 19, SPAN, 29, "#F0ECFD", 3)
            self.box(LEFT + 9, y - 7, 7, 7, PALETTE[key], 2)
            self.text(LEFT + 23, y, MODELS[key], 9.5, INK, BOLD if i == 0 else NORMAL, limit=242)
            vals = (str(row["epoch"]), decimal(row["val_macro_f1"]), pct(row["accuracy"]), decimal(row["macro_f1"]))
            for end, value in zip(ends, vals):
                self.text(end, y, value, 9.6, INK, BOLD if i == 0 else NORMAL, right=True)
            self.line(y + 10)
        self.paragraph(568, f"Semua F1 di tabel adalah rerata makro. {MODELS[self.selected]} terpilih pada "
                       f"epoch {chosen['epoch']} sebelum evaluasi uji. Model ini mengklasifikasikan "
                       f"{number(round(chosen['accuracy'] * chosen['n_test']))} dari {number(chosen['n_test'])} citra uji dengan benar.",
                       size=9.4, fill=MUTED, leading=14, lines=2)
        self.box(LEFT, 607, SPAN, 154, "#EDF7F7", 10)
        self.text(LEFT + 16, 634, "Apa pengaruh fine-tuning dan Watermark Guard?", 13.3, TEAL, BOLD)
        def diff(a, b):
            return decimal((self.models[a]["accuracy"] - self.models[b]["accuracy"]) * 100, 2)
        self.paragraph(659, f"Melatih tahap fitur terakhir bersama kepala klasifikasi menaikkan akurasi uji "
                       f"sebesar {diff('A2', 'A1')} poin persentase pada cabang Original dan {diff('B2', 'B1')} poin persentase pada cabang Guard.",
                       x=LEFT+16, width=SPAN-32, lines=2)
        self.paragraph(705, f"Guard membatasi {guard['blocked']} dari {number(guard['grid']**2)} posisi fitur setelah stem. "
                       f"Setelah fine-tuning, akurasinya {diff('A2', 'B2')} poin persentase lebih rendah daripada cabang Original. "
                       "Detektor belum divalidasi secara manual. Penyebab selisih ini masih belum pasti.",
                       x=LEFT+16, width=SPAN-32, lines=3)
        self.c.showPage()

    def evidence(self):
        self.page(2, "Evaluasi dan batas interpretasi")
        d = self.data
        selected = self.selected
        xai = [row for row in d["xai_macro"] if row["model"] == selected]
        ext = next(row for row in d["external_comparison"] if row["model"] == selected)
        matrix = {r["actual"]: r for r in d["external_confusion_matrices"] if r["model"] == selected}
        melanoma = sum(matrix[5][f"pred_{i}"] for i in range(10))
        self.text(LEFT, 105, "Bagaimana model menjelaskan prediksi?", 21.3, INK, BOLD)
        self.text(LEFT, 130, MODELS[selected], 11, VIOLET, BOLD)
        self.paragraph(159, f"Tiga metode menjelaskan kelas prediksi yang sama untuk setiap citra. Evaluasi mencakup "
                       f"{xai[0]['n']} citra uji internal, dua per kelas, dengan lima seed dan tiga fraksi penutupan.", lines=2)
        ends = (259, 352, 447, RIGHT - 8)
        self.text(LEFT + 8, 206, "Metode", 9, MUTED, BOLD)
        for end, title in zip(ends, ("Fidelity", "Stabilitas", "Kecerahan", "Detik/citra")):
            self.text(end, 206, title, 9, MUTED, BOLD, right=True)
        self.line(215)
        for i, row in enumerate(xai):
            y = 236 + i * 31
            method = "Partition SHAP" if row["method"] == "SHAP" else row["method"]
            self.text(LEFT + 8, y, method, 10.1, INK, BOLD)
            for end, k in zip(ends, ("fidelity_advantage", "repeat_rho", "brightness_rho", "seconds")):
                self.text(end, y, decimal(row[k]), 10.1, INK, right=True)
            self.line(y + 10)
        self.paragraph(329, "Fidelity mengukur tambahan penurunan probabilitas saat area penting ditutup dibandingkan "
                       "area acak seluas sama. Stabilitas dan respons terhadap perubahan kecerahan ±1% memakai korelasi "
                       "peringkat Spearman. Nilai mendekati 1 menunjukkan urutan atribusi yang serupa.",
                       size=9.6, leading=14.5, fill=MUTED, lines=3)
        self.box(LEFT, 378, 3, 42, VIOLET)
        self.paragraph(394, "LIME menunjukkan fidelity tertinggi, tetapi paling lambat dan kurang stabil antarulangan. "
                       "Grad-CAM++ paling cepat. Peta atribusi masih memerlukan penilaian ahli.",
                       x=LEFT+15, width=SPAN-15, lines=2)
        self.text(LEFT, 465, "Uji eksternal pada citra ISIC", 17.7, INK, BOLD)
        self.text(LEFT, 498, f"{ext['correct']} dari {ext['n']} prediksi benar", 15.5, ROSE, BOLD)
        self.text(RIGHT, 497, f"{ext['melanoma_correct']} dari {melanoma} melanoma dikenali", 11, ROSE, BOLD, right=True)
        self.text(LEFT, 529, "Kelas acuan", 9, MUTED, BOLD)
        self.text(LEFT + 133, 529, "Kelas prediksi dan jumlah citra", 9, MUTED, BOLD)
        self.line(538)
        shades = ("#E7F5F2", "#EEE9FA", "#E8F0F9")
        captions = ("Nevus", "Lesi mirip keratosis", "Karsinoma sel basal")
        for i, actual in enumerate((4, 5)):
            y = 548 + i * 33
            self.text(LEFT, y+16, ("Nevus", "Melanoma")[i], 10, INK, BOLD)
            for x, width, key, shade, caption in zip((172, 250, 400), (72, 144, RIGHT-400), (4, 2, 1), shades, captions):
                self.box(x, y, width, 24, shade, 3)
                count = matrix[actual][f"pred_{key}"]
                self.text(x+7, y+16, f"{count}  {caption}", 9.1, INK, BOLD, limit=width-9)
        self.paragraph(632, f"Model memprediksi {matrix[5]['pred_4']} dari {melanoma} melanoma sebagai nevus. "
                       "Sampel eksploratif ISIC hanya mencakup dua kelas acuan. Perbedaan ukuran sampel dan komposisi kelas "
                       "membatasi perbandingan langsung dengan hasil uji internal.", lines=3)
        self.box(LEFT, 693, SPAN, 69, "#F2F4F9", 8)
        self.paragraph(713, "DermaLens merupakan platform visualisasi hasil penelitian klasifikasi penyakit kulit berbasis "
                       "Artificial Intelligence dan Explainable AI. Platform ini dikembangkan untuk tujuan akademik "
                       "dan penelitian, bukan sebagai alat diagnosis medis atau pengganti pemeriksaan tenaga kesehatan.",
                       size=9.3, leading=14.5, fill=BODY, x=LEFT+13, width=SPAN-26, lines=3)
        self.c.showPage()


def build():
    data = {}
    for filename in ("data.json", "research.json"):
        tables = json.loads((ROOT / filename).read_text(encoding="utf-8"))
        if data.keys() & tables.keys():
            raise ValueError("Tabel ganda")
        data.update(tables)
    validate(data)
    register_fonts()
    output = BytesIO()
    doc = Brief(output, data)
    doc.performance()
    doc.evidence()
    doc.c.save()
    return output.getvalue()


if __name__ == "__main__":
    pdf = build()
    (ROOT / "static" / "DermaLens.pdf").write_bytes(pdf)
    if len(sys.argv) > 1:
        Path(sys.argv[1]).write_bytes(pdf)
