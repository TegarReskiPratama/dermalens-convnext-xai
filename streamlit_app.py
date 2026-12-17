"""DermaLens | Interactive research dashboard based on audited CSV exports."""
from base64 import b64encode
from hashlib import sha256
import json
from pathlib import Path

import streamlit as st

ROOT = Path(__file__).resolve().parent
st.set_page_config(page_title="DermaLens · Evaluasi ConvNeXt-Tiny", page_icon="🔬",
                   layout="wide", initial_sidebar_state="collapsed")


def encode(path):
    return b64encode(path.read_bytes()).decode("ascii")


def checked_data():
    data = json.loads((ROOT / "data.json").read_text(encoding="utf-8"))
    for row in data["comparison_models"]:
        model = row["model"]
        matrix = [r for r in data["confusion_matrices"] if r["model"] == model]
        n = sum(r[f"pred_{i}"] for r in matrix for i in range(10))
        correct = sum(r[f"pred_{r['actual']}"] for r in matrix)
        if n != row["n_test"] or abs(correct / n - row["accuracy"]) > 1e-9:
            raise ValueError(f"Matriks tidak cocok untuk {model}")
        row["correct"] = correct
        ext = [r for r in data["external_predictions"] if r["model"] == model]
        ref = next(r for r in data["external_comparison"] if r["model"] == model)
        if len(ext) != ref["n"] or sum(r["truth"] == r["predicted"] for r in ext) != ref["correct"]:
            raise ValueError(f"Hasil eksternal tidak cocok untuk {model}")
    media = {}
    for item in data["manifest"]:
        path = ROOT / "media" / (item["isic_id"] + "_thumb.png")
        if (item["license"] != "CC0-1.0" or item["thumbnail"] != path.name
                or sha256(path.read_bytes()).hexdigest() != item["sha256"]):
            raise ValueError("Periksa lisensi dan integritas citra ISIC")
        media[path.name] = encode(path)
    for item in data["external_xai_examples"]:
        path = ROOT / "media" / (item["isic_id"] + ".png")
        media[path.name] = encode(path)
    return data, media


@st.cache_data(show_spinner=False)
def render(revision):
    data, media = checked_data()
    css = (ROOT / "style.css").read_text(encoding="utf-8").replace("__FONT__", encode(ROOT / "jakarta.woff2"))
    js = (ROOT / "app.js").read_text(encoding="utf-8")
    return css, js, data, media


css, js, tables, media = render(tuple((ROOT / file).stat().st_mtime_ns for file in
                                     ("app.js", "style.css", "data.json", "jakarta.woff2")))
dashboard = st.components.v2.component(
    "dermalens", html='<div id="dl"></div>', css=css, js=js, isolate_styles=False
)
dashboard(data={"tables": tables, "media": media}, key="dashboard")
