"""DermaLens | Interactive research dashboard based on audited CSV exports."""
from base64 import b64encode
from hashlib import sha256
import json
from pathlib import Path

import streamlit as st
from lab import validate

ROOT = Path(__file__).resolve().parent
st.set_page_config(page_title="DermaLens · Interactive AI Research Platform", page_icon="🔬",
                   layout="wide", initial_sidebar_state="collapsed")


def encode(path):
    return b64encode(path.read_bytes()).decode("ascii")


def checked_data():
    """Only explicit tables and public media are made available to the UI."""
    data = {}
    for source in ("data.json", "research.json"):
        obj = json.loads((ROOT / source).read_text(encoding="utf-8"))
        if data.keys() & obj.keys():
            raise ValueError("Duplicate table")
        data.update(obj)
    validate(data)
    for row in data["comparison_models"]:
        row["correct"] = sum(r[f"pred_{r['actual']}"] for r in data["confusion_matrices"]
                             if r["model"] == row["model"])
    media = {x["thumbnail"]: x["sha256"] for x in data["manifest"]}
    media.update({
        "ISIC_0000002.png": "a7fe0cd764350823bb38b9f96380f51f6cf67b264b21f43eb8389e188865c3ce",
        "ISIC_0000005.png": "9ea8f6b873eec61a3552caf84641f40b8c25b63189ea09f830928e44b3cab2e2",
    })
    for name, digest in media.items():
        if Path(name).name != name or sha256((ROOT / "static" / name).read_bytes()).hexdigest() != digest:
            raise ValueError("Invalid media")
    return data


MODULES = ("home", "pipeline", "development", "evaluation", "explain", "library")
FILES = ["app.js", "style.css", "jakarta.woff2", "data.json", "research.json", "lab.py"]
FILES += [f"ui/{module}.{ext}" for module in MODULES for ext in ("css", "js")]


@st.cache_data(show_spinner=False)
def render(revision):
    def read(filename):
        return (ROOT / filename).read_text(encoding="utf-8")

    # Bundle local modules inside the isolated component lifecycle, with no CDN.
    css = read("style.css").replace("__FONT__", encode(ROOT / "jakarta.woff2"))
    css += "\n" + "\n".join(read(f"ui/{module}.css") for module in MODULES)
    parts = "\n".join(read(f"ui/{module}.js") for module in MODULES)
    js = read("app.js").replace("// @pages", parts)
    return css, js, checked_data()


try:
    files = [ROOT / name for name in FILES] + sorted((ROOT / "static").glob("*.png"))
    css, js, tables = render(tuple((file.name, file.stat().st_mtime_ns) for file in files))
except (ValueError, TypeError, KeyError, OSError, IndexError, AssertionError) as error:
    st.error("Data penelitian belum dapat ditampilkan. Berkas tidak lengkap atau gagal diverifikasi. "
             "Silakan muat ulang atau hubungi pengelola DermaLens.")
    st.stop()

dashboard = st.components.v2.component(
    "dermalens", html='<div id="dl"><div class="skeleton" role="status">Memuat DermaLens…</div></div>',
    css=css, js=js, isolate_styles=False
)
dashboard(data={"tables": tables}, key="dashboard")
