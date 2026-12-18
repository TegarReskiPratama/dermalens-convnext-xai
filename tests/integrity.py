"""Run with python tests/integrity.py. Only temporary copies are modified."""
import json
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from streamlit.testing.v1 import AppTest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from lab import validate


def read(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


# Check the specific validation step so the final digest cannot mask a broken rule.
# Each change affects the first record of the named table.
MUTATIONS = [
    ("class_counts", "extra", "unexpected", "class_counts"),
    ("dataset", "total", True, "dataset"),
    ("guard", "validated", 0, "guard"),
    ("history", "lr", float("nan"), "history"),
    ("per_class", "recall", None, "per_class"),
    ("class_counts", "test", -1, "split"),
    ("audit", "raw", 0, "audit"),
    ("dataset", "class_weight", 0, "class_weight"),
    ("resolutions", "n", 0, "resolutions"),
    ("guard", "blocked", 0, "guard"),
    ("guard", "validated", True, "validation detector"),
    ("probes", "excess_drop", 2, "probe"),
    ("contrasts", "delta_accuracy_pp", 100, "accuracy contrast"),
    ("config", "frozen", 0, "parameters"),
    ("history", "epoch", 0, "history"),
    ("comparison_models", "epoch", 0, "checkpoint"),
    ("comparison_models", "rank_validation", 0, "validation ranking"),
    ("comparison_models", "accuracy", 0, "accuracy"),
    ("confusion_matrices", "pred_0", -1, "confusion_matrices"),
    ("per_class", "f1", 2, "per_class"),
    ("curves", "tp", 1, "ROC endpoints"),
    ("calibration", "n", 0, "calibration"),
    ("metrics", "ece_top_label", 2, "ECE"),
    ("manifest", "thumbnail", "other.png", "thumbnail"),
    ("external_predictions", "p0", -1, "ISIC scores"),
    ("external_predictions", "predicted", 10, "ISIC labels"),
    ("external_confusion_matrices", "pred_0", -1, "external_confusion_matrices"),
    ("external_classification_report", "recall", 0, "external_classification_report"),
    ("external_comparison", "correct", 21, "ISIC total"),
    ("external_xai_examples", "probability", 0, "XAI score"),
    ("xai_macro", "n", 19, "XAI subset"),
    ("xai_per_class", "repeat_rho", 2, "repeat_rho"),
    ("xai_seed", "seed", 47, "xai_seed"),
    ("xai_fraction", "fidelity_advantage", 2, "XAI fractions"),
    ("xai_fit", "n", 19, "XAI fit"),
    ("environment", "version", "changed", "SHA-256"),
    ("comparison_models", "top3_accuracy", 0, "SHA-256"),
]


class Integrity(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        data, research = read("data.json"), read("research.json")
        if data.keys() & research.keys():
            raise AssertionError("Duplicate tables in source files")
        cls.tables = data | research
        validate(cls.tables)

    def test_missing_tables(self):
        self.assertEqual(len(self.tables), 27)
        for name in self.tables:
            with self.subTest(table=name):
                partial = self.tables.copy()
                del partial[name]
                with self.assertRaisesRegex(ValueError, r"\(tabel\)"):
                    validate(partial)

    def test_mutations(self):
        for table, key, value, reason in MUTATIONS:
            with self.subTest(table=table, field=key, reason=reason):
                first, *rest = self.tables[table]
                changed = [{**first, key: value}, *rest]
                with self.assertRaisesRegex(ValueError, rf"\({reason}\)"):
                    validate({**self.tables, table: changed})

    def test_streamlit_recovery(self):
        # AppTest has no browser component registry. Observe the v2 handoff,
        # leaving Streamlit's cache, validation, st.error and st.stop intact.
        with TemporaryDirectory() as folder, patch("streamlit.components.v2.component") as component:
            root = Path(folder)
            for name in ("streamlit_app.py", "lab.py", "app.js", "style.css", "jakarta.woff2",
                         "data.json", "research.json"):
                shutil.copyfile(ROOT / name, root / name)
            for name in ("ui", "static"):
                shutil.copytree(ROOT / name, root / name)

            app = AppTest.from_file(str(root / "streamlit_app.py"), default_timeout=15)

            def check_success():
                component.reset_mock()
                app.run()
                self.assertFalse(app.exception)
                self.assertFalse(app.error)
                component.return_value.assert_called_once()
                data = component.return_value.call_args.kwargs["data"]["tables"]
                self.assertEqual(data.keys(), self.tables.keys())

            thumb = "static/" + self.tables["manifest"][0]["thumbnail"]
            panel = "static/" + self.tables["external_xai_examples"][0]["isic_id"] + ".png"
            corrupt = read("data.json")
            corrupt["comparison_models"][0]["accuracy"] = 0
            duplicate = read("research.json") | {"class_counts": self.tables["class_counts"]}
            cases = [
                ("data.json", None),
                ("research.json", None),
                ("data.json", b'{"truncated":'),
                ("research.json", json.dumps(duplicate).encode()),
                ("data.json", json.dumps(corrupt).encode()),
                ("ui/explain.js", None),
                (thumb, None),
                (thumb, b"invalid thumbnail"),
                (panel, None),
                (panel, b"invalid panel"),
            ]
            check_success()
            for case, (name, damage) in enumerate(cases, start=1):
                with self.subTest(case=case, file=name):
                    path = root / name
                    try:
                        if damage is None:
                            path.unlink()
                        else:
                            path.write_bytes(damage)
                        component.reset_mock()
                        app.run()
                        self.assertFalse(app.exception)
                        component.assert_not_called()
                        self.assertEqual(len(app.error), 1)
                        self.assertIn("gagal diverifikasi", app.error[0].value)
                        self.assertNotIn(folder, app.error[0].value)
                        self.assertNotIn(name, app.error[0].value)
                    finally:
                        shutil.copyfile(ROOT / name, path)
                    check_success()


if __name__ == "__main__":
    unittest.main(verbosity=2)
