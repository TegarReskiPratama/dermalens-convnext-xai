"""Integrity checks for the public DermaLens tables. No training dependencies."""
from collections import Counter, defaultdict
from hashlib import sha256
from itertools import product
import json
from math import fsum, isclose, isfinite
from pathlib import Path
import re
from statistics import fmean

MODELS = ("A1", "A2", "B1", "B2")
CLASSES = range(10)
METHODS = ("Grad-CAM++", "LIME", "SHAP")
SEEDS = range(42, 47)
FRACTIONS = (0.1, 0.2, 0.3)
STATUS = ("detected", "not_detected", "uncertain")
MATRIX = "model actual " + " ".join(f"pred_{i}" for i in CLASSES)
XAI = "model method n fidelity_advantage repeat_rho brightness_rho seconds"

# Exact allowlist so fields such as private sample paths cannot enter the browser.
SCHEMA = {
    "class_counts": "class_id name train validation test",
    "comparison_models": (
        "model condition stage epoch rank_validation val_macro_f1 n_test accuracy "
        "balanced_accuracy macro_precision macro_f1 weighted_f1 top3_accuracy roc_auc_ovr_macro"
    ),
    "per_class": "model class_id name support precision recall f1 roc_auc_ovr",
    "confusion_matrices": MATRIX,
    "external_classification_report": "model class_id name support predicted precision recall",
    "external_comparison": "model n correct accuracy nevus_correct melanoma_correct",
    "external_confusion_matrices": MATRIX,
    "external_predictions": "model isic_id truth predicted correct " + " ".join(f"p{i}" for i in CLASSES),
    "external_xai_examples": "isic_id reference target probability seed lime_r2 shap_residual",
    "manifest": "filename class_id class_name isic_id license source_url sha256 subset thumbnail",
    "audit": (
        "raw clean exact_duplicates label_conflicts damaged near_pairs groups development largest_group "
        "hash_size hamming_threshold not_detected uncertain detected"
    ),
    "dataset": "class_id raw total modality detected uncertain not_detected mask_qc_pass detected_qc_pass class_weight",
    "resolutions": "width height n",
    "guard": (
        "grid min_fraction dilation n_train_candidates fraction_blocked blocked test_candidates "
        "fully_covered n_sampled n_resolved validated"
    ),
    "probes": "probe model n mean_drop abs_change abs_control control_drop excess_drop flip_rate control_flip_rate",
    "contrasts": "condition stage view stratum n_images n_groups delta_accuracy_pp ci95_lo_pp ci95_hi_pp",
    "environment": "name version",
    "history": "model epoch lr seconds train_loss train_accuracy train_macro_f1 val_loss val_accuracy val_macro_f1",
    "config": (
        "model seed batch_size image_size patience weight_decay amp channels_last deterministic stochastic_depth_prob "
        "lr max_epochs trainable total frozen optimizer pretrained modules stop_reason best_epoch epochs seconds "
        "mean std rotation_degrees probability brightness_min brightness_max contrast_min contrast_max"
    ),
    "metrics": "model val_loss val_accuracy macro_recall log_loss brier_multiclass_sum ece_top_label ece_bins",
    "calibration": "model bin n accuracy confidence",
    "curves": "model class_id tp fp",
    "xai_macro": XAI,
    "xai_per_class": XAI + " class_id",
    "xai_seed": "model method seed n fidelity_advantage seconds",
    "xai_fraction": "model method fraction n fidelity_advantage",
    "xai_fit": "model seed n lime_r2 shap_abs_residual",
}
TEXT = set((
    "class_name condition filename isic_id license mean method modality model modules name optimizer "
    "pretrained probe reference sha256 source_url stage std stop_reason stratum subset target thumbnail version view"
).split())
FLAGS = {"amp", "channels_last", "deterministic", "validated"}
# Reviewed canonical JSON. See docs/data.md before replacing this checksum.
SNAPSHOT = "5d5f6418e8cf5bc98f6a643091a0bda345a592cee985eb9d45f8f7e8b9f63fc9"


def _require(ok, context):
    if not ok:
        raise ValueError(f"Artefak tidak konsisten ({context})")


def _equal(a, b, context):
    if a is None or b is None:
        _require(a is b, context)
    else:
        _require(isclose(a, b, rel_tol=1e-10, abs_tol=1e-12), context)


def _schema(data):
    _require(isinstance(data, dict) and data.keys() == SCHEMA.keys(), "tabel")
    for name, columns in SCHEMA.items():
        fields = set(columns.split())
        rows = data[name]
        _require(isinstance(rows, list) and rows, name)
        for row in rows:
            _require(isinstance(row, dict) and row.keys() == fields, name)
            for key, value in row.items():
                if name == "external_classification_report" and key in ("precision", "recall") and value is None:
                    continue  # Checked against its denominator in _matrix.
                if key in TEXT:
                    valid = isinstance(value, str) and value.strip()
                elif key in FLAGS:
                    valid = type(value) is bool
                else:
                    valid = type(value) in (float, int) and isfinite(value)
                _require(valid, name)
            if "model" in row:
                _require(row["model"] in MODELS, name)
            if "class_id" in row:
                _require(row["class_id"] in CLASSES, name)


def _index(data, table, *columns, expected=None):
    rows = data[table]
    result = {tuple(row[col] for col in columns): row for row in rows}
    _require(len(result) == len(rows), table)
    if expected is not None:
        _require(result.keys() == set(expected), table)
    return result


def _dataset(data):
    counts = data["class_counts"]
    _require([r["class_id"] for r in counts] == list(CLASSES), "class_counts")
    sizes = {s: sum(r[s] for r in counts) for s in ("train", "validation", "test")}
    audit, = data["audit"]
    _require(sum(sizes.values()) == audit["clean"], "split")
    _require(audit["raw"] == sum(audit[k] for k in ("clean", "exact_duplicates", "label_conflicts", "damaged")), "audit")
    details = _index(data, "dataset", "class_id", expected=product(CLASSES))
    for i, row in enumerate(counts):
        detail = details[i,]
        _require(sum(row[k] for k in sizes) == detail["total"] == sum(detail[k] for k in STATUS), "dataset")
        _require(detail["modality"] == ("dermoscopy" if i in (1, 2, 4, 5) else "clinical"), "modality")
        _require(detail["detected_qc_pass"] <= detail["mask_qc_pass"] <= detail["detected"] + detail["uncertain"], "QC")
        _equal(detail["class_weight"], sizes["train"] / (len(CLASSES) * row["train"]), "class_weight")
    for field in (*STATUS, "raw"):
        _require(sum(r[field] for r in details.values()) == audit[field], field)
    res = _index(data, "resolutions", "width", "height")
    _require(sum(row["n"] for row in res.values()) == audit["clean"], "resolutions")
    guard, = data["guard"]
    _equal(guard["blocked"] / guard["grid"]**2, guard["fraction_blocked"], "guard")
    _require(guard["fully_covered"] <= guard["test_candidates"] <= sizes["test"], "coverage")
    _require(guard["n_resolved"] <= guard["n_sampled"] and not guard["validated"], "validation detector")
    return sizes["test"]


def _matrix(data, external):
    names = data["class_counts"]
    table = "external_confusion_matrices" if external else "confusion_matrices"
    report = "external_classification_report" if external else "per_class"
    matrix = _index(data, table, "model", "actual", expected=product(MODELS, CLASSES))
    rows = _index(data, report, "model", "class_id", expected=product(MODELS, CLASSES))
    for model, i in rows:
        r = rows[model, i]
        cells = [matrix[model, i][f"pred_{j}"] for j in CLASSES]
        _require(all(type(x) is int and x >= 0 for x in cells), table)
        support = sum(cells)
        predicted = sum(matrix[model, j][f"pred_{i}"] for j in CLASSES)
        _require(r["support"] == support and r["name"] == names[i]["name"], report)
        _equal(r["precision"], cells[i] / predicted if predicted else None, report)
        _equal(r["recall"], cells[i] / support if support else None, report)
        if external:
            _require(predicted == r["predicted"], report)
        else:
            _require(support == names[i]["test"], report)
            _equal(r["f1"], 2 * cells[i] / (support + predicted), report)
    return matrix, rows


def _training(data, model, summary, metrics):
    cfg = next(c for c in data["config"] if c["model"] == model)
    log = [row for row in data["history"] if row["model"] == model]
    _require(cfg["total"] == cfg["trainable"] + cfg["frozen"], "parameters")
    _require(summary["stage"] == ("head_only" if model[1] == "1" else "partial_fine_tuning"), "stage")
    _require(summary["condition"] == ("original" if model[0] == "A" else "guard"), "condition")
    _require([r["epoch"] for r in log] == list(range(1, cfg["epochs"] + 1)), "history")
    _require(all(r["lr"] == cfg["lr"] and r["seconds"] > 0 for r in log), "history")
    _equal(fsum(r["seconds"] for r in log), cfg["seconds"], "duration")
    best = min(log, key=lambda r: (-r["val_macro_f1"], r["val_loss"]))
    _require(best["epoch"] == cfg["best_epoch"] == summary["epoch"], "checkpoint")
    _equal(best["val_macro_f1"], summary["val_macro_f1"], "val_macro_f1")
    for key in ("val_accuracy", "val_loss"):
        _equal(best[key], metrics[key], key)
    if cfg["stop_reason"] == "patience":
        _require(len(log) == best["epoch"] + cfg["patience"], "patience")
    else:
        _require(len(log) == cfg["max_epochs"], "max_epochs")


def _classification(data, test_size):
    matrix, per_class = _matrix(data, external=False)
    summaries = _index(data, "comparison_models", "model", expected=product(MODELS))
    metrics = _index(data, "metrics", "model", expected=product(MODELS))
    _index(data, "config", "model", expected=product(MODELS))
    _index(data, "calibration", "model", "bin")
    order = sorted(MODELS, key=lambda m: (-summaries[m,]["val_macro_f1"], metrics[m,]["val_loss"]))
    curves = defaultdict(list)
    for r in data["curves"]:
        curves[r["model"], r["class_id"]].append((r["fp"], r["tp"]))
    for rank, model in enumerate(order, 1):
        s, extra = summaries[model,], metrics[model,]
        _require(s["n_test"] == test_size and s["rank_validation"] == rank, "validation ranking")
        _training(data, model, s, extra)
        rows = [per_class[model, i] for i in CLASSES]
        correct = sum(matrix[model, i][f"pred_{i}"] for i in CLASSES)
        _equal(correct / test_size, s["accuracy"], "accuracy")
        _equal(extra["macro_recall"], s["balanced_accuracy"], "macro_recall")
        _equal(fsum(r["support"] * r["f1"] for r in rows) / test_size, s["weighted_f1"], "weighted_f1")
        for metric, field in (("balanced_accuracy", "recall"), ("macro_precision", "precision"),
                              ("macro_f1", "f1"), ("roc_auc_ovr_macro", "roc_auc_ovr")):
            _equal(s[metric], fmean(r[field] for r in rows), metric)
        for i, r in enumerate(rows):
            points = curves[model, i]
            pos = r["support"]
            neg = test_size - pos
            _require(points and points[0] == (0, 0) and points[-1] == (neg, pos), "ROC endpoints")
            twice_area = 0
            for (x, y), (u, v) in zip(points, points[1:]):
                _require(x <= u and y <= v and (x, y) != (u, v), "ROC")
                twice_area += (u - x) * (v + y)
            _equal(twice_area / (2 * pos * neg), r["roc_auc_ovr"], "ROC-AUC")
        bins = [r for r in data["calibration"] if r["model"] == model]
        _require(sum(r["n"] for r in bins) == test_size, "calibration")
        _equal(fsum(r["n"] * r["accuracy"] for r in bins), correct, "calibration accuracy")
        ece = fsum(r["n"] * abs(r["accuracy"] - r["confidence"]) for r in bins) / test_size
        _equal(ece, extra["ece_top_label"], "ECE")
    for row in data["contrasts"]:
        if row["stratum"] == "all":
            stage = "1" if row["stage"] == "head_only" else "2"
            delta = summaries["B" + stage,]["accuracy"] - summaries["A" + stage,]["accuracy"]
            _equal(100 * delta, row["delta_accuracy_pp"], "accuracy contrast")
    for row in data["probes"]:
        # The run took float32 differences before averaging the paired changes.
        _require(isclose(row["mean_drop"] - row["control_drop"], row["excess_drop"], abs_tol=1e-8), "probe")
    return order[0]



def _external(data, selected):
    matrix, _ = _matrix(data, external=True)
    names = [r["name"] for r in data["class_counts"]]
    manifest = _index(data, "manifest", "isic_id")
    _require(Counter(r["class_id"] for r in manifest.values()) == {4: 10, 5: 10}, "ISIC")
    for (key,), r in manifest.items():
        _require(re.fullmatch(r"ISIC_\d{7}", key) and r["thumbnail"] == key + "_thumb.png", "thumbnail")
        _require(r["class_name"] == names[r["class_id"]] and r["license"] == "CC0-1.0", "manifest")
    predictions = _index(data, "external_predictions", "model", "isic_id",
                         expected=product(MODELS, [key for (key,) in manifest]))
    summaries = _index(data, "external_comparison", "model", expected=product(MODELS))
    for model in MODELS:
        cm = Counter()
        for key, in manifest:
            p = predictions[model, key]
            probs = [p[f"p{i}"] for i in CLASSES]
            _require(all(0 <= v <= 1 for v in probs) and abs(fsum(probs) - 1) < 1e-5, "ISIC scores")
            actual, pred = manifest[key,]["class_id"], probs.index(max(probs))
            _require((actual, pred, int(actual == pred)) == (p["truth"], p["predicted"], p["correct"]), "ISIC labels")
            cm[actual, pred] += 1
        for i, j in product(CLASSES, repeat=2):
            _require(cm[i, j] == matrix[model, i][f"pred_{j}"], "ISIC matrix")
        s = summaries[model,]
        _require(s["n"] == len(manifest) and s["correct"] == cm[4, 4] + cm[5, 5], "ISIC total")
        _require(s["nevus_correct"] == cm[4, 4] and s["melanoma_correct"] == cm[5, 5], "ISIC per class")
        _equal(s["accuracy"], s["correct"] / s["n"], "ISIC accuracy")
    # Stored explanation runs have their own scores. Match their identities and targets.
    for example in data["external_xai_examples"]:
        p = predictions[selected, example["isic_id"]]
        _require(example["reference"] == names[p["truth"]] and example["target"] == names[p["predicted"]], "XAI ISIC")
        # Keep the original tolerance used in the capsule's example verification.
        _require(abs(example["probability"] - p[f"p{p['predicted']}"]) < 0.001, "XAI score")


def _explanations(data):
    macro = _index(data, "xai_macro", "model", "method", expected=product(MODELS, METHODS))
    classes = _index(data, "xai_per_class", "model", "method", "class_id", expected=product(MODELS, METHODS, CLASSES))
    seeds = _index(data, "xai_seed", "model", "method", "seed", expected=product(MODELS, METHODS, SEEDS))
    fractions = _index(data, "xai_fraction", "model", "method", "fraction", expected=product(MODELS, METHODS, FRACTIONS))
    fit = _index(data, "xai_fit", "model", "seed", expected=product(MODELS, SEEDS))
    for (model, method), avg in macro.items():
        by_class = [classes[model, method, i] for i in CLASSES]
        by_seed = [seeds[model, method, i] for i in SEEDS]
        by_fraction = [fractions[model, method, f] for f in FRACTIONS]
        _require(avg["n"] == 20 and all(r["n"] == 2 for r in by_class), "XAI subset")
        _require(all(r["n"] == avg["n"] for r in by_seed + by_fraction), "XAI replicates")
        _require(all(fit[model, seed]["n"] == avg["n"] for seed in SEEDS), "XAI fit")
        for key in ("fidelity_advantage", "seconds", "repeat_rho", "brightness_rho"):
            _equal(fmean(r[key] for r in by_class), avg[key], key)
        for key in ("fidelity_advantage", "seconds"):
            _equal(fmean(r[key] for r in by_seed), avg[key], key)
        _equal(fmean(r["fidelity_advantage"] for r in by_fraction), avg["fidelity_advantage"], "XAI fractions")


def validate(data):
    """Check merged JSON before serving it. Raise ValueError without exposing raw records."""
    try:
        _schema(data)
        selected = _classification(data, _dataset(data))
        _external(data, selected)
        _explanations(data)
        # Also protect values that cannot be recomputed from the public aggregates,
        # e.g. log loss, timings and top-3 accuracy.
        payload = json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)
        _require(sha256(payload.encode("utf-8")).hexdigest() == SNAPSHOT, "SHA-256")
    except (KeyError, IndexError, TypeError, StopIteration, ArithmeticError) as exc:
        raise ValueError("Artefak tidak lengkap atau format data tidak sesuai.") from exc


if __name__ == "__main__":
    tables = {}
    for filename in ("data.json", "research.json"):
        bundle = json.loads(Path(__file__).with_name(filename).read_text(encoding="utf-8"))
        _require(not tables.keys() & bundle.keys(), "tabel ganda")
        tables.update(bundle)
    validate(tables)
    print(f"Lolos verifikasi untuk {len(tables)} tabel. SHA-256 {SNAPSHOT}")
