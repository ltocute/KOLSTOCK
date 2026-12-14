#!/usr/bin/env python3
"""
自動根據 public/data/kols.json 產出標準 public/sitemap.xml。

使用方式：
    python scripts/generate_sitemap.py
可透過環境變數 SITE_URL 指定正式網域（預設 https://kolstock.vercel.app）。
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from xml.sax.saxutils import escape

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
KOLS_PATH = PROJECT_ROOT / "public" / "data" / "kols.json"
HOT_STOCKS_PATH = PROJECT_ROOT / "public" / "data" / "hot_stocks.json"
SITEMAP_PATH = PROJECT_ROOT / "public" / "sitemap.xml"
TAIPEI_TZ = timezone(timedelta(hours=8))

DEFAULT_SITE_URL = "https://kolstock.vercel.app"

STATIC_ROUTES = [
    ("/", "daily", "1.0"),
    ("/methodology", "weekly", "0.7"),
    ("/about", "monthly", "0.5"),
    ("/privacy", "monthly", "0.4"),
    ("/disclaimer", "monthly", "0.4"),
    ("/contact", "monthly", "0.4"),
]


def generate_sitemap(site_url: str | None = None) -> Path:
    base_url = (site_url or os.getenv("SITE_URL") or DEFAULT_SITE_URL).rstrip("/")
    today_str = datetime.now(TAIPEI_TZ).strftime("%Y-%m-%d")

    urls: list[tuple[str, str, str, str]] = []
    for path, changefreq, priority in STATIC_ROUTES:
        loc = f"{base_url}{path}" if path != "/" else f"{base_url}/"
        urls.append((loc, today_str, changefreq, priority))

    if KOLS_PATH.exists():
        kols = json.loads(KOLS_PATH.read_text(encoding="utf-8"))
        if isinstance(kols, list):
            seen_ids: set[str] = set()
            for kol in kols:
                kol_id = str(kol.get("id", "")).strip()
                if not kol_id or kol_id in seen_ids:
                    continue
                seen_ids.add(kol_id)
                urls.append((f"{base_url}/kol/{kol_id}", today_str, "daily", "0.8"))

    if HOT_STOCKS_PATH.exists():
        hot_stocks = json.loads(HOT_STOCKS_PATH.read_text(encoding="utf-8"))
        if isinstance(hot_stocks, list):
            seen_slugs: set[str] = set()
            for stock in hot_stocks:
                slug = str(stock.get("slug", "")).strip()
                if not slug or slug in seen_slugs:
                    continue
                seen_slugs.add(slug)
                urls.append((f"{base_url}/stock/{slug}", today_str, "daily", "0.85"))

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for loc, lastmod, changefreq, priority in urls:
        lines.extend(
            [
                "  <url>",
                f"    <loc>{escape(loc)}</loc>",
                f"    <lastmod>{lastmod}</lastmod>",
                f"    <changefreq>{changefreq}</changefreq>",
                f"    <priority>{priority}</priority>",
                "  </url>",
            ]
        )
    lines.append("</urlset>")

    SITEMAP_PATH.parent.mkdir(parents=True, exist_ok=True)
    SITEMAP_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"已產出 {SITEMAP_PATH}（共 {len(urls)} 個網址，lastmod={today_str}）")
    return SITEMAP_PATH


if __name__ == "__main__":
    generate_sitemap()
