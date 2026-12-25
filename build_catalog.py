"""Construit le catalogue initial à partir du recensement fourni."""
import csv
import json
from pathlib import Path
import unicodedata

root = Path(__file__).resolve().parent
source = root.parent / "urhc_export_20261225_093005.csv"
def fold(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
groups = ["Chorale polyphonique", "Chorale d’animation", "Chorale", "Fanfare", "Folklore", "Cantique", "Zinli", "Toba", "Gota", "Masségohoun", "Massé", "Musique"]
rhythms = ["Masségohoun", "Massé", "Zinli", "Zéni", "Toba", "Gota", "Cenkoumen", "Cantique"]
with source.open(encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f, delimiter=";"))
items = []
for r in rows:
    title = r["title"].strip()
    normalized = fold(title).replace("'", "’")
    group = next((g for g in groups if fold(g) in normalized), "")
    if not group and "fanfa" in normalized:
        group = "Fanfare"
    rhythm = next((g for g in rhythms if fold(g) in normalized), "")
    items.append({
        "id": r["video_id"], "title": title, "category": r["category"] or "Autres",
        "group": group, "rhythm": rhythm, "year": r["published_at"][:4],
        "language": r["language"], "channel": r["channel_title"].strip(),
        "thumbnail": r["thumbnail_url"], "published": r["published_at"],
        "views": r["view_count"], "likes": r["like_count"],
        "description": r["description"], "url": r["url"],
        "parish": "", "region": "", "speaker": "", "hidden": False
    })
(root / "catalog.js").write_text("window.URHC_CATALOG=" + json.dumps(items, ensure_ascii=True, separators=(",", ":")) + ";\n", encoding="utf-8")
print(f"{len(items)} médias exportés.")
