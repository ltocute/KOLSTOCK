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

import json
import os
import sys
import time
from datetime import datetime, timezone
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


def fetch_latest_video(channel_id: str) -> dict | None:
    """透過 YouTube RSS 抓取該頻道最新一集影片資訊。"""
    rss_url = YOUTUBE_RSS_TEMPLATE.format(channel_id=channel_id)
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

    return {
        "video_id": video_id,
        "title": getattr(chosen, "title", "").strip(),
        "description": getattr(chosen, "summary", "").strip()[:2000],
        "published": getattr(chosen, "published", ""),
        "link": f"https://www.youtube.com/watch?v={video_id}",
        "channel_title": getattr(feed.feed, "title", "").strip(),
    }


def fetch_chinese_transcript(video_id: str) -> str | None:
    """
    抓取指定影片的繁體中文 / 中文字幕。
    同時相容 youtube-transcript-api v1.x 與 0.6.x。
    """
    try:
        # youtube-transcript-api >= 1.0 寫法
        if hasattr(YouTubeTranscriptApi, "fetch"):
            ytt_api = YouTubeTranscriptApi()
            try:
                fetched = ytt_api.fetch(video_id, languages=TRANSCRIPT_LANG_PRIORITY)
                text = " ".join(snippet.text.strip() for snippet in fetched if snippet.text.strip())
                return text[:MAX_TRANSCRIPT_CHARS] if text else None
            except Exception:
                # 嘗試列出所有可用字幕並尋找中文字幕或可翻譯字幕
                transcript_list = ytt_api.list(video_id)
                for transcript in transcript_list:
                    if transcript.language_code.lower().startswith("zh"):
                        fetched = transcript.fetch()
                        text = " ".join(s.text.strip() for s in fetched if s.text.strip())
                        return text[:MAX_TRANSCRIPT_CHARS] if text else None
                return None

        # youtube-transcript-api 0.6.x 寫法
        segments = YouTubeTranscriptApi.get_transcript(video_id, languages=TRANSCRIPT_LANG_PRIORITY)
        text = " ".join(seg.get("text", "").strip() for seg in segments if seg.get("text", "").strip())
        return text[:MAX_TRANSCRIPT_CHARS] if text else None
    except Exception as exc:
        print(f"  [防呆] 影片 {video_id} 無法取得中文字幕（{exc.__class__.__name__}）")
        return None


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
【分析流派】{channel_info.get("styleTag", "台股財經")}
【影片標題】{video_info["title"]}

{source_block}

請嚴格遵守以下規則：
1. 一律使用繁體中文（台灣股市慣用語，如：權值股、外資、投信、均線、台積電）。
2. sentiment 只能是 "bull"（看多）、"bear"（看空）或 "neutral"（中立觀望）。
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

    if not CHANNELS_PATH.exists():
        print(f"[錯誤] 找不到頻道設定檔：{CHANNELS_PATH}", file=sys.stderr)
        return 1

    channels = json.loads(CHANNELS_PATH.read_text(encoding="utf-8"))
    existing_by_cid, existing_by_id = load_existing_kols(OUTPUT_PATH)
    client = genai.Client(api_key=api_key)

    print(
        f"開始抓取 {len(channels)} 位台灣財經 KOL 最新影片（使用模型：{DEFAULT_MODEL}，"
        f"已載入 {len(existing_by_id)} 筆舊資料作為防呆備援）...\n"
    )

    results: list[dict] = []
    updated_count = 0
    preserved_count = 0
    skipped_count = 0

    for idx, ch in enumerate(channels, start=1):
        name = ch["name"]
        channel_id = ch["channel_id"]
        existing = find_existing_record(ch, existing_by_cid, existing_by_id)
        print(f"[{idx}/{len(channels)}] 處理中：{name} ({channel_id})")

        try:
            video = fetch_latest_video(channel_id)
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
            transcript = fetch_chinese_transcript(video["video_id"])

            # 字幕抓取防呆：直播剛結束尚未生成字幕或抓取失敗時，保留上次舊資料不報錯中斷
            if not transcript:
                if existing:
                    results.append(existing)
                    preserved_count += 1
                    print(
                        f"  [保留舊資料] 本次抓不到中文字幕，已沿用 {name} 上次在 kols.json 的舊資料"
                        f"（原影片：{existing.get('videoTitle', '無標題')}）\n"
                    )
                else:
                    skipped_count += 1
                    print(f"  [略過] {name} 本次抓不到中文字幕，且 kols.json 尚無舊資料可保留\n")
                continue

            print(f"  成功取得字幕（共 {len(transcript)} 字）")
            analysis = analyze_with_gemini(client, DEFAULT_MODEL, ch, video, transcript)
            record = {
                "id": ch.get("id") or f"kol-{idx:02d}",
                "name": name,
                "channel": ch.get("channel") or video.get("channel_title") or name,
                "channel_id": channel_id,
                "handle": ch.get("handle", ""),
                "avatarInitials": ch.get("avatarInitials") or name[0],
                "styleTag": ch.get("styleTag", "台股財經"),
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
    print(
        f"完成！共寫入 {len(results)} 筆資料至 {OUTPUT_PATH}\n"
        f"（本次更新：{updated_count} 位｜保留舊資料：{preserved_count} 位｜無舊資料略過：{skipped_count} 位）"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
