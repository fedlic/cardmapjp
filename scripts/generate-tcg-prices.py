#!/usr/bin/env python3
"""Generate the /en/prices data snapshot (src/data/tcg-prices.json).

Reads the TCGEX "new price list" Google Sheet (read-only) via the Google
Workspace CLI, extracts sealed booster box rows from the Pokemon and
ONE PIECE tabs, and writes FEDLIC TOKYO's public selling prices
(sheet price x 1.10, rounded to the nearest JPY 10) as JSON.

The /en/prices page renders from this snapshot, so refreshing the board is:
  python3 scripts/generate-tcg-prices.py && git commit ... && redeploy.

Parsing rules mirror the daily price-image pipeline (fedlic-ig):
rows whose name contains "sealed box", JPY price >= 1000, excluding
"case" and "dead" rows. Duplicate products (the sheet repeats items in
release sections and the general section) keep the first occurrence.
"""
import json
import math
import subprocess
import sys
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

SPREADSHEET_ID = "171ozvKL_3q23tVaaJpl1M_S3a8gABUe02B0pujwt4BU"
GWS = "/opt/hatch/bin/hatch_gws_cli"
MARKUP = 1.10
JST = timezone(timedelta(hours=9))

TABS = {
    "pokemon": " pokemon booster box",
    "onepiece": "OP booster box",
}

OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "tcg-prices.json"


def fetch(tab: str):
    rng = f"{tab}!B1:F900"
    out = subprocess.run(
        [GWS, "sheets", "spreadsheets", "values", "get",
         "--params", json.dumps({"spreadsheetId": SPREADSHEET_ID, "range": rng})],
        capture_output=True, text=True, check=True,
    )
    return json.loads(out.stdout).get("values", [])


def parse_price(s):
    if not s:
        return None
    s = s.replace("¥", "").replace(",", "").strip()
    try:
        return int(float(s))
    except ValueError:
        return None


def clean_name(raw: str) -> str:
    n = " ".join(raw.split())
    for token in ("MOQ:6", "MOQ:60", "MOQ:100", "MOQ:1000"):
        n = n.replace(token, "")
    n = " ".join(n.split()).strip()
    low = n.lower()
    idx = low.find("sealed box")
    if idx >= 0:
        n = n[: idx + len("sealed box")]
    return n.replace("unsealed box", "Unsealed Box").replace(
        "sealed box", "Sealed Box")


def round10(x: float) -> int:
    return int(math.floor(x / 10 + 0.5) * 10)


def updated_stamp(rows) -> str:
    for r in rows[:5]:
        for c in r:
            if c and "UPDATED at" in c:
                return " ".join(c.split())
    return ""


def collect(rows):
    items, seen = [], set()
    for r in rows:
        if len(r) < 5:
            continue
        name, change, price = r[1], r[2].strip(), parse_price(r[3])
        if price is None or price < 1000:
            continue
        low = name.lower()
        if "sealed box" not in low or "dead" in low or "case" in low:
            continue
        cleaned = clean_name(name)
        if cleaned in seen:
            continue
        seen.add(cleaned)
        items.append({
            "name": cleaned,
            "priceJpy": round10(price * MARKUP),
            "change": change if change in ("UP", "DOWN", "RESTOCKED") else "",
        })
    return items


def fetch_usd_rate() -> float:
    with urllib.request.urlopen(
            "https://open.er-api.com/v6/latest/JPY", timeout=20) as r:
        data = json.loads(r.read())
    return float(data["rates"]["USD"])


def main() -> int:
    data = {
        "generatedAt": datetime.now(JST).strftime("%Y-%m-%d %H:%M JST"),
        "usdRate": fetch_usd_rate(),
        "tabs": {},
    }
    for key, tab in TABS.items():
        rows = fetch(tab)
        data["tabs"][key] = {
            "sheetUpdated": updated_stamp(rows),
            "items": collect(rows),
        }
        print(f"{key}: {len(data['tabs'][key]['items'])} items", file=sys.stderr)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    print(f"wrote {OUT}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
