#!/usr/bin/env python3
"""
台股 KOL 多空大亂鬥 — 自動抓取最新 YouTube 影片、字幕與 Gemini AI 分析腳本

流程：
1. 讀取 scripts/channels.json 中的台灣財經 YouTube 頻道清單。
2. 使用 feedparser 讀取每個頻道的 YouTube RSS 取得最新影片 ID、標題與發布時間。
3. 使用 youtube-transcript-api 抓取繁中 / 中文字幕。
4. 使用 google-genai SDK 呼叫 Gemini Flash，強制輸出結構化 JSON（sentiment、score、summary、key_quote、tags）。
5. 自動覆寫 public/data/kols.json。

使用前請先設定環境變數：
    export GEMINI_API_KEY="你的_API_KEY"
（Windows PowerShell：$env:GEMINI_API_KEY="你的_API_KEY"，或放入專案根目錄 .env 檔）
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import time
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Literal

import feedparser
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from youtube_transcript_api import YouTubeTranscriptApi

# 專案路徑設定
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
CHANNELS_PATH = SCRIPT_DIR / "channels.json"
OUTPUT_PATH = PROJECT_ROOT / "public" / "data" / "kols.json"
HISTORY_PATH = PROJECT_ROOT / "public" / "data" / "history.json"
DAILY_REPORT_PATH = PROJECT_ROOT / "public" / "data" / "daily_report.json"
HOT_STOCKS_PATH = PROJECT_ROOT / "public" / "data" / "hot_stocks.json"
TAIPEI_TZ = timezone(timedelta(hours=8))

STOCK_SLUG_OVERRIDES = {
    "加權指數": "taiex",
    "台股": "tw-stock",
    "台指期": "txf",
    "美股": "us-stocks",
    "費城半導體": "sox",
    "ai概念股": "ai-stocks",
    "老ai": "legacy-ai",
    "重電": "heavy-electric",
    "航運": "shipping",
    "金融股": "financials",
    "高股息": "high-dividend",
    "美債": "us-treasury",
}

# 可透過環境變數覆寫的模型名稱（預設使用 Gemini 3.5 Flash-Lite）
DEFAULT_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
YOUTUBE_RSS_TEMPLATE = "https://www.youtube.com/feeds/videos.xml?channel_id={channel_id}"
TRANSCRIPT_LANG_PRIORITY = ["zh-TW", "zh-Hant", "zh-HK", "zh-Hans", "zh-CN", "zh"]
MAX_TRANSCRIPT_CHARS = 15000


class KolAnalysisSchema(BaseModel):
    """Gemini 強制輸出的結構化分析格式。"""

    sentiment: Literal["bull", "bear", "neutral"] = Field(
        description="整體台股/大盤多空立場：看多填 bull、看空填 bear、中立或觀望填 neutral"
    )
    score: int = Field(
        ge=0,
        le=100,
        description="立場強度 / 信心戰力指數（0 到 100 的整數，越堅定越高）",
    )
    key_quote: str = Field(
        description="一句最具代表性、吸睛且符合該網紅語氣的繁體中文核心金句（20~45字，不含引號）"
    )
    summary: list[str] = Field(
        min_length=3,
        max_length=3,
        description="精煉的 3 點繁體中文核心投資觀點，每點約 25~55 字",
    )
    tags: list[str] = Field(
        min_length=1,
        max_length=4,
        description="影片中重點提及的台股/美股標的或指數標籤，格式如 '2330 台積電'、'0050 元大台灣50'、'加權指數'、'NVDA'",
    )


class DailyReportSection(BaseModel):
    """每日總結日報單一段落結構。"""

    heading: str = Field(description="段落小標題（10~20字，繁體中文）")
    content: str = Field(description="段落內文（約 180~230 字，繁體中文專業財經評論語氣）")


class DailyReportSchema(BaseModel):
    """Gemini 強制輸出的 800 字今日台股多空風向總結日報結構。"""

    title: str = Field(description="吸引眼球的今日台股多空風向總結日報主標題（20~36字）")
    lead: str = Field(description="開篇核心導言（65~100字），一句話總結今日大盤漲跌與網紅多空溫差")
    sections: list[DailyReportSection] = Field(
        min_length=4,
        max_length=4,
        description="恰好 4 個結構化段落（總字數約 800 字）：1.今日大盤表現與網紅情緒溫度 2.紅牛看多陣營核心論點 3.綠熊看空與觀望派風險警示 4.焦點標的交鋒與反指標觀察總結",
    )


def format_relative_time(published_str: str | None) -> str:
    """將 RSS 的 ISO8601 發布時間轉為繁體中文相對時間或日期。"""
    if not published_str:
        return "最新發布"
    try:
        dt = datetime.fromisoformat(published_str.replace("Z", "+00:00"))
        now = datetime.now(timezone.utc)
        diff_seconds = max(0, int((now - dt).total_seconds()))
        if diff_seconds < 3600:
            mins = max(1, diff_seconds // 60)
            return f"{mins} 分鐘前"
        if diff_seconds < 86400:
            hours = diff_seconds // 3600
            return f"{hours} 小時前"
        days = diff_seconds // 86400
        if days <= 7:
            return f"{days} 天前"
        return dt.strftime("%Y/%m/%d")
    except ValueError:
        return published_str[:10]


def calc_days_since(published_str: str | None) -> float | None:
    """計算影片發布時間距離現在已過天數（浮點數），無法解析時回傳 None。"""
    if not published_str:
        return None
    try:
        dt = datetime.fromisoformat(published_str.replace("Z", "+00:00"))
        now = datetime.now(timezone.utc)
        return max(0.0, (now - dt).total_seconds() / 86400.0)
    except ValueError:
        return None


def fetch_latest_video(channel_info: dict) -> dict | None:
    """透過預先組好的 rss_url（或 channel_id）抓取該頻道最新一集影片資訊。"""
    channel_id = channel_info["channel_id"]
    rss_url = channel_info.get("rss_url") or YOUTUBE_RSS_TEMPLATE.format(channel_id=channel_id)
    feed = feedparser.parse(rss_url)
    if getattr(feed, "bozo", False) and not feed.entries:
        print(f"  [警告] RSS 解析失敗 ({channel_id}): {getattr(feed, 'bozo_exception', 'unknown')}")
        return None
    if not feed.entries:
        print(f"  [警告] 頻道 {channel_id} 目前沒有 RSS 影片項目")
        return None

    # 優先略過明顯為 Shorts 的項目（若全都是 Shorts 則退回第一筆）
    chosen = feed.entries[0]
    for entry in feed.entries[:5]:
        link = getattr(entry, "link", "")
        if "/shorts/" not in link:
            chosen = entry
            break

    video_id = getattr(chosen, "yt_videoid", None)
    if not video_id:
        link = getattr(chosen, "link", "")
        if "v=" in link:
            video_id = link.split("v=")[-1].split("&")[0]
        elif "/shorts/" in link:
            video_id = link.split("/shorts/")[-1].split("?")[0]

    if not video_id:
        return None

    published_str = getattr(chosen, "published", "")
    return {
        "video_id": video_id,
        "title": getattr(chosen, "title", "").strip(),
        "description": getattr(chosen, "summary", "").strip()[:2000],
        "published": published_str,
        "days_since": calc_days_since(published_str),
        "link": f"https://www.youtube.com/watch?v={video_id}",
        "channel_title": getattr(feed.feed, "title", "").strip(),
    }


def fetch_chinese_transcript(video_id: str) -> tuple[str | None, str | None]:
    """
    抓取指定影片的繁體中文 / 中文字幕。
    同時相容 youtube-transcript-api v1.x 與 0.6.x。
    回傳 (字幕文字或 None, 失敗原因類別名稱或 None)。
    """
    try:
        # youtube-transcript-api >= 1.0 寫法
        if hasattr(YouTubeTranscriptApi, "fetch"):
            ytt_api = YouTubeTranscriptApi()
            try:
                fetched = ytt_api.fetch(video_id, languages=TRANSCRIPT_LANG_PRIORITY)
                text = " ".join(snippet.text.strip() for snippet in fetched if snippet.text.strip())
                return (text[:MAX_TRANSCRIPT_CHARS], None) if text else (None, "EmptyTranscript")
            except Exception as primary_exc:
                # 嘗試列出所有可用字幕並尋找中文字幕
                try:
                    transcript_list = ytt_api.list(video_id)
                    for transcript in transcript_list:
                        if transcript.language_code.lower().startswith("zh"):
                            fetched = transcript.fetch()
                            text = " ".join(s.text.strip() for s in fetched if s.text.strip())
                            return (text[:MAX_TRANSCRIPT_CHARS], None) if text else (None, "EmptyTranscript")
                    return None, "NoChineseTranscript"
                except Exception as list_exc:
                    err_name = list_exc.__class__.__name__ or primary_exc.__class__.__name__
                    print(f"  [防呆] 影片 {video_id} 無法取得中文字幕（{err_name}）")
                    return None, err_name

        # youtube-transcript-api 0.6.x 寫法
        segments = YouTubeTranscriptApi.get_transcript(video_id, languages=TRANSCRIPT_LANG_PRIORITY)
        text = " ".join(seg.get("text", "").strip() for seg in segments if seg.get("text", "").strip())
        return (text[:MAX_TRANSCRIPT_CHARS], None) if text else (None, "EmptyTranscript")
    except Exception as exc:
        err_name = exc.__class__.__name__
        print(f"  [防呆] 影片 {video_id} 無法取得中文字幕（{err_name}）")
        return None, err_name


def load_existing_kols(path: Path) -> tuple[dict[str, dict], dict[str, dict]]:
    """
    預先讀取上次寫入的 public/data/kols.json，作為單一頻道抓取失敗時的防呆備援。
    回傳 (以 channel_id 為鍵的字典, 以 id 為鍵的字典)。
    """
    by_channel_id: dict[str, dict] = {}
    by_id: dict[str, dict] = {}
    if not path.exists():
        return by_channel_id, by_id

    try:
        raw_list = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(raw_list, list):
            for item in raw_list:
                if not isinstance(item, dict):
                    continue
                if item.get("channel_id"):
                    by_channel_id[str(item["channel_id"])] = item
                if item.get("id"):
                    by_id[str(item["id"])] = item
    except Exception as exc:
        print(f"[警告] 讀取舊版 {path.name} 失敗（{exc}），將以空白備援啟動", file=sys.stderr)

    return by_channel_id, by_id


def fetch_taiex_history_yahoo(range_str: str = "3mo") -> dict[str, float]:
    """從 Yahoo Finance 公開 API（^TWII）抓取台灣加權指數真實歷史收盤點數。"""
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/%5ETWII?interval=1d&range={range_str}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=12) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    result = payload["chart"]["result"][0]
    timestamps = result.get("timestamp", [])
    closes = result["indicators"]["quote"][0].get("close", [])
    mapping: dict[str, float] = {}
    for ts, close in zip(timestamps, closes):
        if close is None:
            continue
        date_str = datetime.fromtimestamp(ts, TAIPEI_TZ).strftime("%Y-%m-%d")
        mapping[date_str] = round(float(close), 2)
    return mapping


def fetch_taiex_history_twse(months: int = 2) -> dict[str, float]:
    """備援：從台灣證交所（TWSE）公開 API（FMTQIK）抓取大盤發行量加權股價指數。"""
    mapping: dict[str, float] = {}
    now = datetime.now(TAIPEI_TZ)
    for offset in range(months):
        year = now.year
        month = now.month - offset
        while month <= 0:
            month += 12
            year -= 1
        date_param = f"{year:04d}{month:02d}01"
        url = f"https://www.twse.com.tw/rwd/zh/afterTrading/FMTQIK?date={date_param}&response=json"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        for row in payload.get("data", []):
            # row[0] 格式為民國年 "115/12/14"，row[4] 為發行量加權股價指數
            try:
                parts = row[0].strip().split("/")
                ad_year = int(parts[0]) + 1911
                date_str = f"{ad_year:04d}-{int(parts[1]):02d}-{int(parts[2]):02d}"
                taiex_val = round(float(str(row[4]).replace(",", "")), 2)
                mapping[date_str] = taiex_val
            except Exception:
                continue
    return mapping


def fetch_taiex_history() -> dict[str, float]:
    """優先使用 Yahoo Finance (^TWII) 公開 API，失敗時自動切換 TWSE 公開 API。"""
    try:
        data = fetch_taiex_history_yahoo("3mo")
        if data:
            print(f"已從 Yahoo Finance (^TWII) 公開 API 取得 {len(data)} 個交易日真實加權指數")
            return data
    except Exception as exc:
        print(f"[提示] Yahoo Finance 公開 API 暫時無法連線（{exc.__class__.__name__}），改用 TWSE 公開 API...")

    try:
        data = fetch_taiex_history_twse(months=3)
        if data:
            print(f"已從台灣證交所（TWSE）公開 API 取得 {len(data)} 個交易日真實加權指數")
            return data
    except Exception as exc:
        print(f"[警告] TWSE 公開 API 亦無法連線（{exc.__class__.__name__}），將沿用既有加權指數")

    return {}


def resolve_taiex_for_date(date_str: str, taiex_map: dict[str, float], fallback: float) -> float:
    """回傳指定日期的真實收盤點數；若為休市日則自動對齊最近前一個交易日。"""
    if not taiex_map:
        return fallback
    if date_str in taiex_map:
        return taiex_map[date_str]
    earlier_dates = [d for d in taiex_map.keys() if d <= date_str]
    if earlier_dates:
        return taiex_map[max(earlier_dates)]
    return fallback


def update_daily_history(results: list[dict] | None = None, sync_only: bool = False) -> list[dict]:
    """將今日多空百分比與真實公開 API 加權指數同步寫入 public/data/history.json。"""
    taiex_map = fetch_taiex_history()

    history: list[dict] = []
    if HISTORY_PATH.exists():
        try:
            loaded = json.loads(HISTORY_PATH.read_text(encoding="utf-8"))
            if isinstance(loaded, list):
                history = [row for row in loaded if isinstance(row, dict) and row.get("date")]
        except Exception as exc:
            print(f"[警告] 讀取 {HISTORY_PATH.name} 失敗（{exc}），將重新建立歷史序列", file=sys.stderr)

    # 先以公開 API 真實數據校正既有歷史紀錄中的加權指數
    last_known = 37000.0
    for row in history:
        resolved = resolve_taiex_for_date(row["date"], taiex_map, float(row.get("taiex", last_known)))
        row["taiex"] = resolved
        last_known = resolved

    if not sync_only and results is not None:
        bull_count = sum(1 for r in results if (r.get("sentiment") or r.get("stance")) == "bull")
        bear_count = sum(1 for r in results if (r.get("sentiment") or r.get("stance")) == "bear")
        neutral_count = sum(1 for r in results if (r.get("sentiment") or r.get("stance")) == "neutral")
        active = bull_count + bear_count
        bull_pct = round((bull_count / active) * 100) if active > 0 else 50
        bear_pct = 100 - bull_pct if active > 0 else 50

        today_str = datetime.now(TAIPEI_TZ).strftime("%Y-%m-%d")
        taiex_today = resolve_taiex_for_date(today_str, taiex_map, last_known)

        today_entry = {
            "date": today_str,
            "bullCount": bull_count,
            "bearCount": bear_count,
            "neutralCount": neutral_count,
            "bullPct": bull_pct,
            "bearPct": bear_pct,
            "taiex": taiex_today,
        }

        updated = False
        for i, row in enumerate(history):
            if row.get("date") == today_str:
                history[i] = today_entry
                updated = True
                break
        if not updated:
            history.append(today_entry)

    history.sort(key=lambda x: x["date"])
    HISTORY_PATH.parent.mkdir(parents=True, exist_ok=True)
    HISTORY_PATH.write_text(json.dumps(history, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if history:
        latest = history[-1]
        print(
            f"已更新歷史多空比至 {HISTORY_PATH}（共 {len(history)} 筆｜最新 {latest['date']}："
            f"看多 {latest['bullPct']}% / 加權 {latest['taiex']:,.2f}）"
        )
    return history


def make_stock_slug(stock_name: str) -> str:
    """將個股／ETF／指數名稱轉為乾淨且穩定的英文或代號 SEO slug。"""
    cleaned = stock_name.strip()
    lower = cleaned.lower()

    # 1. 優先擷取台股／ETF 代號（例如 2330 台積電 -> 2330、00679B 元大美債20年 -> 00679b）
    code_match = re.search(r"\b(\d{4,6}[a-zA-Z]?)\b", cleaned)
    if code_match:
        return code_match.group(1).lower()

    # 2. 常見中文指數／題材語意對照
    if lower in STOCK_SLUG_OVERRIDES:
        return STOCK_SLUG_OVERRIDES[lower]

    # 3. 純英文或英數字美股代號（例如 NVDA -> nvda、ASIC -> asic）
    ascii_slug = re.sub(r"[^a-z0-9]+", "-", lower).strip("-")
    if ascii_slug and re.fullmatch(r"[a-z0-9-]+", ascii_slug):
        # 若原字串僅由英文數字與空白組成才直接用
        if not re.search(r"[\u4e00-\u9fff]", cleaned):
            return ascii_slug

    # 4. 其他未收錄中文題材：組合英數前綴或穩定短雜湊，確保 URL 100% 安全無亂碼
    digest = hashlib.sha1(cleaned.encode("utf-8")).hexdigest()[:8]
    return f"{ascii_slug}-{digest}" if ascii_slug else f"topic-{digest}"


def generate_hot_stocks(results: list[dict]) -> list[dict]:
    """統計全部網紅 tags 中被點名的個股／ETF，產出 public/data/hot_stocks.json。"""
    grouped: dict[str, dict] = {}
    for r in results:
        stance = (r.get("sentiment") or r.get("stance") or "neutral").lower()
        if stance not in ("bull", "bear", "neutral"):
            stance = "neutral"

        kol_entry = {
            "id": r.get("id", ""),
            "name": r.get("name", ""),
            "channel": r.get("channel") or r.get("name", ""),
            "avatarInitials": r.get("avatarInitials") or (r.get("name") or "K")[0],
            "styleTag": r.get("category") or r.get("styleTag") or "台股財經",
            "sentiment": stance,
            "score": int(r.get("score") or r.get("confidence") or 50),
            "key_quote": r.get("key_quote") or r.get("quote") or "",
            "summary": r.get("summary") or r.get("points") or [],
            "videoTitle": r.get("videoTitle") or "",
            "publishedAt": r.get("publishedAt") or "最新發布",
            "youtubeUrl": r.get("youtubeUrl") or "#",
        }

        seen_in_kol: set[str] = set()
        for raw_tag in r.get("tags") or r.get("tickers") or []:
            tag = str(raw_tag).strip()
            if not tag:
                continue
            slug = make_stock_slug(tag)
            if slug in seen_in_kol:
                continue
            seen_in_kol.add(slug)

            if slug not in grouped:
                grouped[slug] = {
                    "stock_name": tag,
                    "slug": slug,
                    "mention_count": 0,
                    "bullish_count": 0,
                    "bearish_count": 0,
                    "neutral_count": 0,
                    "kols": [],
                }
            bucket = grouped[slug]
            # 若後出現的標籤名稱更完整（例如 "2330 台積電" 勝過 "2330"），保留較完整者
            if len(tag) > len(bucket["stock_name"]):
                bucket["stock_name"] = tag

            bucket["mention_count"] += 1
            if stance == "bull":
                bucket["bullish_count"] += 1
            elif stance == "bear":
                bucket["bearish_count"] += 1
            else:
                bucket["neutral_count"] += 1
            bucket["kols"].append(kol_entry)

    hot_stocks = sorted(
        grouped.values(),
        key=lambda x: (-x["mention_count"], -(x["bullish_count"] + x["bearish_count"]), x["slug"]),
    )

    HOT_STOCKS_PATH.parent.mkdir(parents=True, exist_ok=True)
    HOT_STOCKS_PATH.write_text(json.dumps(hot_stocks, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"已產出今日熱門點名股聲量榜至 {HOT_STOCKS_PATH}（共 {len(hot_stocks)} 檔標的）")
    return hot_stocks


def generate_daily_report(
    client: genai.Client,
    model: str,
    results: list[dict],
    history: list[dict],
) -> None:
    """綜合全部網紅最新觀點與當日大盤漲跌，透過 Gemini 產出約 800 字今日台股多空風向總結日報。"""
    if not results:
        print("[提示] 無網紅資料，略過產出今日總結日報")
        return

    bulls = [r for r in results if (r.get("sentiment") or r.get("stance")) == "bull"]
    bears = [r for r in results if (r.get("sentiment") or r.get("stance")) == "bear"]
    neutrals = [r for r in results if (r.get("sentiment") or r.get("stance")) == "neutral"]
    active = len(bulls) + len(bears)
    bull_pct = round((len(bulls) / active) * 100) if active > 0 else 50
    bear_pct = 100 - bull_pct if active > 0 else 50

    # 計算當日大盤點數與漲跌
    taiex_close = 0.0
    taiex_change = 0.0
    taiex_change_pct = 0.0
    if history:
        latest = history[-1]
        taiex_close = float(latest.get("taiex", 0.0))
        if len(history) >= 2:
            prev_close = float(history[-2].get("taiex", taiex_close))
            taiex_change = round(taiex_close - prev_close, 2)
            taiex_change_pct = round((taiex_change / prev_close) * 100, 2) if prev_close else 0.0

    # 統計熱門交鋒標的
    ticker_counts: dict[str, int] = {}
    for r in results:
        for tag in r.get("tags") or r.get("tickers") or []:
            ticker_counts[tag] = ticker_counts.get(tag, 0) + 1
    hot_tickers = [t for t, _ in sorted(ticker_counts.items(), key=lambda x: -x[1])[:5]]

    # 整理全部網紅觀點摘要作為 prompt 上下文
    kol_briefs = []
    for r in results:
        stance_zh = {"bull": "看多", "bear": "看空", "neutral": "觀望"}.get(
            r.get("sentiment") or r.get("stance") or "neutral", "觀望"
        )
        points = "；".join(r.get("summary") or r.get("points") or [])
        kol_briefs.append(
            f"- {r.get('name')}（{r.get('category') or r.get('styleTag', '')}｜{stance_zh} {r.get('score', 50)}%）："
            f"金句「{r.get('key_quote') or r.get('quote', '')}」；重點：{points}；標的：{', '.join(r.get('tags') or [])}"
        )

    now_taipei = datetime.now(TAIPEI_TZ)
    today_str = now_taipei.strftime("%Y-%m-%d")
    sign = "+" if taiex_change >= 0 else ""

    prompt = f"""你是台灣資深股市主筆與行為金融分析師，請綜合以下今日（{today_str}）台灣加權指數表現與全部 {len(results)} 位財經 KOL 的最新觀點，撰寫一篇約 **800 字** 的原創深度專欄「今日台股多空風向總結日報」。

【今日大盤數據】
- 台灣加權指數（TAIEX）：{taiex_close:,.2f} 點
- 單日漲跌：{sign}{taiex_change:,.2f} 點（{sign}{taiex_change_pct:.2f}%）

【今日網紅多空統計】
- 紅牛看多：{len(bulls)} 位（{bull_pct}%）
- 綠熊看空：{len(bears)} 位（{bear_pct}%）
- 中立觀望：{len(neutrals)} 位
- 焦點標的：{', '.join(hot_tickers)}

【全部網紅最新觀點彙整】
{chr(10).join(kol_briefs)}

【撰寫要求】
1. 一律使用繁體中文（台灣股市專業術語，如權值股、外資、投信、籌碼、均線、反指標）。
2. 全文（導言 + 4 個段落）總字數控制在 **750 ~ 900 字** 之間，內容紮實不空泛。
3. 4 個段落主題依序為：
   - 第 1 段：今日大盤漲跌走勢與網紅多空溫度計總覽
   - 第 2 段：紅牛看多陣營的核心做多邏輯與看好族群
   - 第 3 段：綠熊看空與觀望陣營的風險示警與分歧焦點
   - 第 4 段：熱門標的交鋒與市場情緒（反指標）觀察結語
4. 客觀中立，不可給予個股買賣建議，文末自然融入風險意識提醒。
"""

    max_retries = 3
    parsed: DailyReportSchema | None = None
    for attempt in range(1, max_retries + 1):
        try:
            response = client.models.generate_content(
                model=model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=DailyReportSchema,
                    temperature=0.4,
                ),
            )
            parsed = (
                response.parsed
                if getattr(response, "parsed", None) is not None
                else DailyReportSchema.model_validate_json(response.text)
            )
            break
        except Exception as exc:
            if attempt < max_retries:
                wait_sec = 2 * attempt
                print(f"[日報重試 {attempt}/{max_retries - 1}] Gemini 呼叫異常（{exc.__class__.__name__}），{wait_sec} 秒後重試...")
                time.sleep(wait_sec)
            else:
                print(f"[警告] 今日總結日報生成失敗（{exc}），保留原有 daily_report.json", file=sys.stderr)
                return

    if parsed is None:
        return

    sections_data = [{"heading": s.heading, "content": s.content} for s in parsed.sections]
    full_text = parsed.lead + "".join(s["content"] for s in sections_data)
    word_count = len(full_text.replace(" ", "").replace("\n", ""))

    report_payload = {
        "date": today_str,
        "updatedAt": now_taipei.strftime("%Y-%m-%d %H:%M"),
        "title": parsed.title,
        "lead": parsed.lead,
        "wordCount": word_count,
        "taiex": {
            "close": taiex_close,
            "change": taiex_change,
            "changePct": taiex_change_pct,
        },
        "sentimentStats": {
            "bullCount": len(bulls),
            "bearCount": len(bears),
            "neutralCount": len(neutrals),
            "bullPct": bull_pct,
            "bearPct": bear_pct,
            "totalCount": len(results),
        },
        "hotTickers": hot_tickers,
        "sections": sections_data,
    }

    DAILY_REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    DAILY_REPORT_PATH.write_text(json.dumps(report_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"已產出今日台股多空風向總結日報至 {DAILY_REPORT_PATH}（共約 {word_count} 字）")


def find_existing_record(
    channel_info: dict,
    by_channel_id: dict[str, dict],
    by_id: dict[str, dict],
) -> dict | None:
    """從既有 kols.json 中找出該位網紅的上次紀錄。"""
    cid = str(channel_info.get("channel_id", ""))
    if cid and cid in by_channel_id:
        return by_channel_id[cid]
    kol_id = str(channel_info.get("id", ""))
    if kol_id and kol_id in by_id:
        return by_id[kol_id]
    return None


def analyze_with_gemini(
    client: genai.Client,
    model: str,
    channel_info: dict,
    video_info: dict,
    transcript: str | None,
) -> KolAnalysisSchema:
    """呼叫 Gemini Flash 並透過 Pydantic Schema 強制輸出指定 JSON 結構。"""
    desc_block = f"【影片資訊欄說明】\n{video_info['description']}\n\n" if video_info.get("description") else ""
    source_block = (
        f"{desc_block}【影片逐字稿字幕】\n{transcript}"
        if transcript
        else f"{desc_block}【影片逐字稿字幕】\n（此影片尚未提供字幕，請依據影片標題、資訊欄說明與該財經創作者常見分析脈絡，審慎給出觀點摘要與立場評估）"
    )

    prompt = f"""你是台灣股市專業財經編輯，請閱讀以下台灣財經 YouTube 網紅最新影片資訊，整理成結構化的多空對決分析資料。

【網紅名稱】{channel_info["name"]}
【頻道名稱】{channel_info["channel"]}
【分析流派】{channel_info.get("category") or channel_info.get("styleTag", "台股財經")}
【影片標題】{video_info["title"]}

{source_block}

請嚴格遵守以下規則：
1. 一律使用繁體中文（台灣股市慣用語，如：權值股、外資、投信、均線、台積電）。
2. sentiment 只能是 "bull"（看多）、"bear"（看空）或 "neutral"（中立觀望）。注意辨識台灣財經影片常見的「標題黨／反問句」，若僅有標題且語意曖昧不足以判定方向，請審慎歸類為 "neutral"。
3. score 為 0~100 整數，代表該網紅在這支影片中立場的堅定程度。
4. key_quote 提煉出一句最有張力與辨識度的核心金句。
5. summary 必須恰好為 3 點陣列，具體摘要影片提到的產業、籌碼、總經或操作重點。
6. tags 列出 1~4 個最相關的股票代號與名稱或指數標籤（例如 "2330 台積電"、"0050 元大台灣50"、"加權指數"）。
"""

    max_retries = 3
    last_exc: Exception | None = None
    for attempt in range(1, max_retries + 1):
        try:
            response = client.models.generate_content(
                model=model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=KolAnalysisSchema,
                    temperature=0.3,
                ),
            )
            if getattr(response, "parsed", None) is not None:
                return response.parsed
            return KolAnalysisSchema.model_validate_json(response.text)
        except Exception as exc:
            last_exc = exc
            if attempt < max_retries:
                wait_sec = 2 * attempt
                print(f"  [重試 {attempt}/{max_retries - 1}] Gemini 呼叫異常（{exc.__class__.__name__}），{wait_sec} 秒後重試...")
                time.sleep(wait_sec)
            else:
                raise last_exc
    raise RuntimeError("Gemini 分析未回傳結果")


def main() -> int:
    parser = argparse.ArgumentParser(description="台股 KOL 多空大亂鬥資料抓取腳本")
    parser.add_argument(
        "--sync-taiex-only",
        action="store_true",
        help="僅從公開 API 同步更新 history.json 中的真實加權指數（不呼叫 Gemini）",
    )
    parser.add_argument(
        "--report-only",
        action="store_true",
        help="直接依據現有 kols.json 與 history.json 產出 800 字今日台股多空風向總結日報",
    )
    parser.add_argument(
        "--hot-stocks-only",
        action="store_true",
        help="直接依據現有 kols.json 產出 hot_stocks.json 與更新 sitemap.xml（不呼叫 Gemini）",
    )
    args = parser.parse_args()

    if args.sync_taiex_only:
        update_daily_history(sync_only=True)
        return 0

    if args.hot_stocks_only:
        if not OUTPUT_PATH.exists():
            print(f"[錯誤] 找不到 {OUTPUT_PATH}，無法產出熱門點名股", file=sys.stderr)
            return 1
        existing_kols = json.loads(OUTPUT_PATH.read_text(encoding="utf-8"))
        generate_hot_stocks(existing_kols)
        try:
            from generate_sitemap import generate_sitemap

            generate_sitemap()
        except Exception as exc:
            print(f"[警告] 自動產出 sitemap.xml 失敗（{exc}）", file=sys.stderr)
        return 0

    load_dotenv(PROJECT_ROOT / ".env")

    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        print(
            "[錯誤] 找不到 GEMINI_API_KEY 環境變數。\n"
            "請先執行（PowerShell）：$env:GEMINI_API_KEY='你的金鑰'\n"
            "或在專案根目錄建立 .env 檔案寫入 GEMINI_API_KEY=你的金鑰",
            file=sys.stderr,
        )
        return 1

    client = genai.Client(api_key=api_key)

    if args.report_only:
        if not OUTPUT_PATH.exists():
            print(f"[錯誤] 找不到 {OUTPUT_PATH}，無法產出日報", file=sys.stderr)
            return 1
        existing_kols = json.loads(OUTPUT_PATH.read_text(encoding="utf-8"))
        existing_hist = (
            json.loads(HISTORY_PATH.read_text(encoding="utf-8")) if HISTORY_PATH.exists() else []
        )
        generate_daily_report(client, DEFAULT_MODEL, existing_kols, existing_hist)
        return 0

    if not CHANNELS_PATH.exists():
        print(f"[錯誤] 找不到頻道設定檔：{CHANNELS_PATH}", file=sys.stderr)
        return 1

    channels = json.loads(CHANNELS_PATH.read_text(encoding="utf-8"))
    existing_by_cid, existing_by_id = load_existing_kols(OUTPUT_PATH)

    print(
        f"開始抓取 {len(channels)} 位台灣財經 KOL 最新影片（使用模型：{DEFAULT_MODEL}，"
        f"已載入 {len(existing_by_id)} 筆舊資料作為防呆備援）...\n"
    )

    results: list[dict] = []
    updated_count = 0
    preserved_count = 0
    stale_neutral_count = 0
    skipped_count = 0

    for idx, ch in enumerate(channels, start=1):
        name = ch["name"]
        channel_id = ch["channel_id"]
        category = ch.get("category") or ch.get("styleTag", "台股財經")
        valid_days = int(ch.get("valid_days", 3))
        existing = find_existing_record(ch, existing_by_cid, existing_by_id)
        print(f"[{idx}/{len(channels)}] 處理中：{name}（{category}｜有效天數 {valid_days} 天）")

        try:
            video = fetch_latest_video(ch)
            if not video:
                if existing:
                    results.append(existing)
                    preserved_count += 1
                    print(f"  [保留舊資料] 無法取得最新影片 RSS，沿用上次 kols.json 紀錄\n")
                else:
                    skipped_count += 1
                    print(f"  [略過] 無法取得 {name} 的最新影片，且無舊資料可保留\n")
                continue

            print(f"  最新影片：{video['title']} ({video['video_id']})")

            # 超過 valid_days 未發新片 → 自動歸類到觀望區（neutral）
            days_since = video.get("days_since")
            if days_since is not None and days_since > valid_days:
                base = existing if existing else {}
                stale_record = {
                    **base,
                    "id": ch.get("id") or f"kol-{idx:02d}",
                    "name": name,
                    "channel": ch.get("channel") or video.get("channel_title") or name,
                    "channel_id": channel_id,
                    "handle": ch.get("handle", ""),
                    "avatarInitials": ch.get("avatarInitials") or name[0],
                    "category": category,
                    "styleTag": category,
                    "valid_days": valid_days,
                    "isStale": True,
                    "videoId": video["video_id"],
                    "videoTitle": video["title"],
                    "publishedAt": format_relative_time(video["published"]),
                    "youtubeUrl": video["link"],
                    "sentiment": "neutral",
                    "score": 50,
                    "key_quote": base.get("key_quote")
                    or f"已超過 {valid_days} 天未發布新影片，系統自動移至觀望區等待最新觀點。",
                    "summary": base.get("summary")
                    or [
                        f"距離上一支公開長片已超過 {int(days_since)} 天（超過本頻道 {valid_days} 天有效窗口）。",
                        "為避免過期盤勢看法干擾當日紅牛與綠熊多空血條，系統已自動歸類至觀望陣營。",
                        "待頻道發布最新一期影片後，將自動重新計算多空立場與 AI 摘要。",
                    ],
                    "tags": base.get("tags") or ["加權指數"],
                }
                results.append(stale_record)
                stale_neutral_count += 1
                print(
                    f"  [自動觀望] 距上次發片已 {days_since:.1f} 天（超過 valid_days={valid_days} 天），自動歸類至觀望區\n"
                )
                continue

            transcript, transcript_err = fetch_chinese_transcript(video["video_id"])

            # 智慧雙軌防呆：
            # 1) 已有舊資料，且屬於「直播剛結束(<3小時)」或「暫時性 IP 限流(IpBlocked)」→ 保留舊資料
            # 2) 頻道明確關閉字幕(TranscriptsDisabled) 或「首次收錄尚無舊資料」→ 降級改以標題+資訊欄說明分析
            if not transcript:
                just_published = days_since is not None and days_since < (3.0 / 24.0)
                should_preserve = existing is not None and (
                    transcript_err == "IpBlocked" or (just_published and transcript_err != "TranscriptsDisabled")
                )
                if should_preserve:
                    preserved_record = {
                        **existing,
                        "id": ch.get("id") or existing.get("id") or f"kol-{idx:02d}",
                        "category": category,
                        "styleTag": category,
                        "valid_days": valid_days,
                    }
                    results.append(preserved_record)
                    preserved_count += 1
                    print(
                        f"  [保留舊資料] 原因={transcript_err}，沿用 {name} 上次在 kols.json 的舊資料"
                        f"（原影片：{existing.get('videoTitle', '無標題')}）\n"
                    )
                    continue
                print(f"  [智慧降級] 原因={transcript_err or '無字幕'}，改以「影片標題＋資訊欄說明」進行 Gemini 分析")
            else:
                print(f"  成功取得字幕（共 {len(transcript)} 字）")

            analysis = analyze_with_gemini(client, DEFAULT_MODEL, ch, video, transcript)
            record = {
                "id": ch.get("id") or f"kol-{idx:02d}",
                "name": name,
                "channel": ch.get("channel") or video.get("channel_title") or name,
                "channel_id": channel_id,
                "handle": ch.get("handle", ""),
                "avatarInitials": ch.get("avatarInitials") or name[0],
                "category": category,
                "styleTag": category,
                "valid_days": valid_days,
                "isStale": False,
                "videoId": video["video_id"],
                "videoTitle": video["title"],
                "publishedAt": format_relative_time(video["published"]),
                "youtubeUrl": video["link"],
                # Gemini 結構化輸出標準欄位
                "sentiment": analysis.sentiment,
                "score": analysis.score,
                "key_quote": analysis.key_quote,
                "summary": analysis.summary,
                "tags": analysis.tags,
            }
            results.append(record)
            updated_count += 1
            print(f"  分析完成：立場={analysis.sentiment} | 戰力={analysis.score}% | 標籤={analysis.tags}\n")
        except Exception as exc:
            if existing:
                results.append(existing)
                preserved_count += 1
                print(f"  [保留舊資料] 處理 {name} 時發生異常（{exc}），已沿用上次 kols.json 舊資料\n")
            else:
                skipped_count += 1
                print(f"  [錯誤略過] 處理 {name} 失敗且無舊資料可保留：{exc}\n")

        # 避免觸發 API 速率限制
        time.sleep(1.0)

    if not results:
        print("[警告] 本次無可寫入的 KOL 資料，保留原有 public/data/kols.json 不覆寫。", file=sys.stderr)
        return 1

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    generate_hot_stocks(results)
    history = update_daily_history(results)
    generate_daily_report(client, DEFAULT_MODEL, results, history)
    try:
        from generate_sitemap import generate_sitemap

        generate_sitemap()
    except Exception as exc:
        print(f"[警告] 自動產出 sitemap.xml 失敗（{exc}）", file=sys.stderr)
    print(
        f"完成！共寫入 {len(results)} 筆資料至 {OUTPUT_PATH}\n"
        f"（本次更新：{updated_count} 位｜逾時自動觀望：{stale_neutral_count} 位｜"
        f"保留舊資料：{preserved_count} 位｜無舊資料略過：{skipped_count} 位）"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
