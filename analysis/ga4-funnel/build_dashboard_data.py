"""Turn the BigQuery result of funnel.sql (saved as CSV) into src/data/dashboards/ga4-funnel.json.

Usage:
    python3 analysis/ga4-funnel/build_dashboard_data.py ~/Downloads/bq-results.csv

Standard library only. Re-running overwrites the JSON.
"""

import csv
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "src" / "data" / "dashboards" / "ga4-funnel.json"

# GA4 placeholder values -> readable labels
MEDIUM_LABELS = {
    "organic": "Organic search",
    "(none)": "Direct",
    "referral": "Referral",
    "cpc": "Paid search",
    "<Other>": "Other",
    "(data deleted)": "Unattributed",
    "(null)": "Unattributed",
}
DEVICE_LABELS = {"desktop": "Desktop", "mobile": "Mobile", "tablet": "Tablet"}
TOP_CATEGORIES = 8


def num(value, kind=float):
    return kind(value) if value not in ("", None) else 0


def rate(part, whole):
    return round(part / whole, 6) if whole else 0


def load(path):
    with open(path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    expected = {"section", "dim", "sort_order", "users", "sessions", "conversions", "orders", "revenue", "days"}
    missing = expected - set(rows[0].keys() if rows else [])
    if missing:
        sys.exit(f"CSV is missing columns {sorted(missing)}. Was it exported from funnel.sql?")
    by_section = {}
    for r in rows:
        by_section.setdefault(r["section"], []).append(r)
    for s in ("total", "funnel", "medium", "device", "week", "category"):
        if s not in by_section:
            sys.exit(f"CSV has no '{s}' rows. Was the full query run?")
    return by_section


def segment(rows, labels):
    """Merge raw values that map to the same label, then sort by sessions."""
    merged = {}
    for r in rows:
        label = labels.get(r["dim"], r["dim"])
        m = merged.setdefault(label, {"label": label, "users": 0, "sessions": 0, "conversions": 0, "orders": 0, "revenue": 0.0})
        m["users"] += num(r["users"], int)
        m["sessions"] += num(r["sessions"], int)
        m["conversions"] += num(r["conversions"], int)
        m["orders"] += num(r["orders"], int)
        m["revenue"] += num(r["revenue"])
    out = sorted(merged.values(), key=lambda m: m["sessions"], reverse=True)
    for m in out:
        m["revenue"] = round(m["revenue"], 2)
        m["conversionRate"] = rate(m["conversions"], m["sessions"])
    return out


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    s = load(sys.argv[1])

    t = s["total"][0]
    totals = {
        "users": num(t["users"], int),
        "sessions": num(t["sessions"], int),
        "conversions": num(t["conversions"], int),
        "orders": num(t["orders"], int),
        "revenue": round(num(t["revenue"]), 2),
        "days": num(t["days"], int),
    }
    totals["conversionRate"] = rate(totals["conversions"], totals["sessions"])
    # Orders are not used for AOV: the sample lacks transaction_id in some weeks (e.g. early Nov 2020),
    # so revenue per purchasing session is the reliable "order value" measure here.
    totals["revenuePerConversion"] = round(totals["revenue"] / totals["conversions"], 2) if totals["conversions"] else 0

    steps = sorted(s["funnel"], key=lambda r: num(r["sort_order"], int))
    first = num(steps[0]["sessions"], int)
    funnel, prev = [], None
    for r in steps:
        n = num(r["sessions"], int)
        funnel.append({"step": r["dim"], "sessions": n, "ofStart": rate(n, first), "ofPrevious": rate(n, prev) if prev else 1})
        prev = n

    weeks = []
    for r in sorted(s["week"], key=lambda r: r["dim"]):
        if num(r["days"], int) < 7:  # partial week at either end of the window
            continue
        sessions, conv = num(r["sessions"], int), num(r["conversions"], int)
        weeks.append({
            "weekStart": r["dim"],
            "sessions": sessions,
            "conversions": conv,
            "revenue": round(num(r["revenue"]), 2),
            "conversionRate": rate(conv, sessions),
        })

    cats = sorted(
        ({"label": r["dim"], "revenue": round(num(r["revenue"]), 2), "units": num(r["conversions"], int), "orders": num(r["orders"], int)}
         for r in s["category"]),
        key=lambda c: c["revenue"], reverse=True,
    )
    top, rest = cats[:TOP_CATEGORIES], cats[TOP_CATEGORIES:]
    if rest:
        top.append({
            "label": f"All other ({len(rest)})",
            "revenue": round(sum(c["revenue"] for c in rest), 2),
            "units": sum(c["units"] for c in rest),
            "orders": None,  # orders overlap across categories, so they can't be summed
        })

    data = {
        "source": {
            "name": "GA4 obfuscated sample e-commerce dataset (Google Merchandise Store)",
            "url": "https://developers.google.com/analytics/bigquery/web-ecommerce-demo-dataset",
            "start": "2020-11-01",
            "end": "2021-01-31",
            "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        },
        "totals": totals,
        "funnel": funnel,
        "byMedium": segment(s["medium"], MEDIUM_LABELS),
        "byDevice": segment(s["device"], DEVICE_LABELS),
        "weekly": weeks,
        "categories": top,
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUT.relative_to(ROOT)}")
    print(f"  {totals['sessions']:,} sessions, {totals['conversions']:,} converting, "
          f"conversion rate {totals['conversionRate']:.2%}, revenue ${totals['revenue']:,.0f}, "
          f"revenue per purchasing session ${totals['revenuePerConversion']:.2f}")
    print(f"  {len(weeks)} full weeks, {len(cats)} categories, {len(funnel)} funnel steps")


if __name__ == "__main__":
    main()
