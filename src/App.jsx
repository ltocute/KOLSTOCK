import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AlertTriangle, ChevronDown, ChevronsUpDown, Flame, RefreshCw, TrendingDown, TrendingUp } from 'lucide-react';
import Header from './components/Header.jsx';
import BattleBar from './components/BattleBar.jsx';
import HotStocksBanner from './components/HotStocksBanner.jsx';
import HistoryChart from './components/HistoryChart.jsx';
import DailyReportCard from './components/DailyReportCard.jsx';
import KolCard from './components/KolCard.jsx';
import KolDetailPage from './components/KolDetailPage.jsx';
import StockDetailPage from './components/StockDetailPage.jsx';
import MethodologyPage from './components/MethodologyPage.jsx';
import LegalPages from './components/LegalPages.jsx';

const PAGE_PATHS = {
  arena: '/',
  methodology: '/methodology',
  about: '/about',
  privacy: '/privacy',
  disclaimer: '/disclaimer',
  contact: '/contact',
};

const LEGAL_META = {
  about: {
    title: '關於我們｜台股KOL多空大亂鬥',
    description: '認識台股 KOL 多空大亂鬥：透過 AI 量化台灣財經 YouTuber 多空情緒並對照加權指數的獨立數據實驗室。',
  },
  privacy: {
    title: '隱私權政策 (Privacy Policy)｜台股KOL多空大亂鬥',
    description: '台股 KOL 多空大亂鬥隱私權政策說明：免註冊瀏覽、Cookie 使用與資料保護條款。',
  },
  disclaimer: {
    title: '免責聲明（非投資建議）｜台股KOL多空大亂鬥',
    description: '台股 KOL 多空大亂鬥免責聲明：本站所有 AI 摘要與多空數據僅供研究參考，不構成任何投資建議。',
  },
  contact: {
    title: '聯絡我們｜台股KOL多空大亂鬥',
    description: '推薦台灣財經頻道、回報數據誤差或提出創作者收錄調整申請，歡迎聯絡台股 KOL 多空大亂鬥。',
  },
};

function deriveStanceLabel(signedScore, stance) {
  if (signedScore >= 60) return '強力看多';
  if (signedScore >= 11) return '謹慎偏多';
  if (signedScore <= -60) return '強力看空';
  if (signedScore <= -11) return '謹慎偏空';
  if (stance === 'bull') return '謹慎偏多';
  if (stance === 'bear') return '謹慎偏空';
  return '純觀望';
}

function normalizeKol(raw, index) {
  const stanceRaw = (raw.sentiment ?? raw.stance ?? 'neutral').toLowerCase();
  const stance = stanceRaw === 'bull' || stanceRaw === 'bear' ? stanceRaw : 'neutral';
  const rawNum = Number(raw.score ?? raw.confidence ?? 0);
  const clamped = Number.isFinite(rawNum) ? Math.max(-100, Math.min(100, Math.round(rawNum))) : 0;
  // 相容舊資料（舊版 bear 為正數 0~100，新版為有號 -100~+100）
  const signedScore =
    stance === 'bear' && clamped > 0 ? -clamped : stance === 'neutral' && clamped === 50 && !raw.stance_label ? 0 : clamped;
  const confidence = Math.abs(signedScore);
  const stanceLabel = raw.stance_label || deriveStanceLabel(signedScore, stance);
  const points = Array.isArray(raw.summary)
    ? raw.summary
    : Array.isArray(raw.points)
      ? raw.points
      : [];
  const tickers = Array.isArray(raw.tags)
    ? raw.tags
    : Array.isArray(raw.tickers)
      ? raw.tickers
      : [];

  return {
    ...raw,
    id: raw.id || `kol-${index + 1}`,
    name: raw.name || '未命名 KOL',
    channel: raw.channel || raw.name || '財經頻道',
    avatarInitials: raw.avatarInitials || (raw.name ? raw.name.slice(0, 1) : 'K'),
    styleTag: raw.category ?? raw.styleTag ?? '台股財經',
    validDays: raw.valid_days ?? null,
    isStale: Boolean(raw.isStale),
    stance,
    stanceLabel,
    signedScore,
    confidence,
    quote: raw.key_quote ?? raw.quote ?? '',
    points,
    tickers,
    videoTitle: raw.videoTitle || '最新盤後觀點分析',
    publishedAt: raw.publishedAt || '最新發布',
    youtubeUrl: raw.youtubeUrl || '#',
  };
}

function formatTopNames(list) {
  if (!list || list.length === 0) return '目前無網紅';
  const top3 = list.slice(0, 3).map((k) => k.name.replace(/（.*?）|\(.*?\)/g, '').trim());
  return list.length > 3 ? `${top3.join('、')} 等 ${list.length} 人` : top3.join('、');
}

function sumPower(list) {
  return list.reduce((sum, k) => sum + (k.confidence || 0), 0);
}

export default function App({ initialData }) {
  const location = useLocation();
  const navigate = useNavigate();
  const hasInitialKols = Array.isArray(initialData?.kols) && initialData.kols.length > 0;
  const [kols, setKols] = useState(() => (hasInitialKols ? initialData.kols.map(normalizeKol) : []));
  const [history, setHistory] = useState(() => (Array.isArray(initialData?.history) ? initialData.history : []));
  const [dailyReport, setDailyReport] = useState(() =>
    initialData?.dailyReport && typeof initialData.dailyReport === 'object' ? initialData.dailyReport : null
  );
  const [hotStocks, setHotStocks] = useState(() =>
    Array.isArray(initialData?.hotStocks) ? initialData.hotStocks : []
  );
  const [loading, setLoading] = useState(!hasInitialKols);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicker, setSelectedTicker] = useState('');
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [bearExpanded, setBearExpanded] = useState(false);
  const [bullExpanded, setBullExpanded] = useState(false);

  const activePage = useMemo(() => {
    const p = location.pathname;
    if (p === '/methodology') return 'methodology';
    if (p === '/about') return 'about';
    if (p === '/privacy') return 'privacy';
    if (p === '/disclaimer') return 'disclaimer';
    if (p === '/contact') return 'contact';
    if (p.startsWith('/kol/')) return 'kol';
    if (p.startsWith('/stock/')) return 'stock';
    return 'arena';
  }, [location.pathname]);

  const handleNavigate = (page) => {
    navigate(PAGE_PATHS[page] || '/');
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname]);

  const loadKols = async () => {
    setLoading(true);
    setError('');
    try {
      const [kolRes, historyRes, reportRes, hotStocksRes] = await Promise.all([
        fetch('/data/kols.json'),
        fetch('/data/history.json').catch(() => null),
        fetch('/data/daily_report.json').catch(() => null),
        fetch('/data/hot_stocks.json').catch(() => null),
      ]);
      if (!kolRes.ok) {
        throw new Error(`無法載入網紅資料（HTTP ${kolRes.status}）`);
      }
      const data = await kolRes.json();
      setKols(Array.isArray(data) ? data.map(normalizeKol) : []);

      if (historyRes && historyRes.ok) {
        const histData = await historyRes.json();
        setHistory(Array.isArray(histData) ? histData : []);
      }

      if (reportRes && reportRes.ok) {
        const repData = await reportRes.json();
        setDailyReport(repData && typeof repData === 'object' ? repData : null);
      }

      if (hotStocksRes && hotStocksRes.ok) {
        const stocksData = await hotStocksRes.json();
        setHotStocks(Array.isArray(stocksData) ? stocksData : []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '資料讀取發生未知錯誤');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hasInitialKols) {
      loadKols();
    }
  }, [hasInitialKols]);

  // Compute hot tickers sorted by frequency
  const hotTickers = useMemo(() => {
    const counts = new Map();
    for (const kol of kols) {
      for (const ticker of kol.tickers || []) {
        counts.set(ticker, (counts.get(ticker) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([ticker, count]) => ({ ticker, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [kols]);

  // Filter KOLs by search query and selected ticker
  const filteredKols = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return kols.filter((kol) => {
      if (selectedTicker && !(kol.tickers || []).includes(selectedTicker)) {
        return false;
      }
      if (!query) return true;

      const haystack = [
        kol.name,
        kol.channel,
        kol.styleTag,
        kol.videoTitle,
        kol.quote,
        ...(kol.points || []),
        ...(kol.tickers || []),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [kols, searchQuery, selectedTicker]);

  const bullList = useMemo(
    () => filteredKols.filter((k) => k.stance === 'bull').sort((a, b) => b.confidence - a.confidence),
    [filteredKols]
  );
  const bearList = useMemo(
    () => filteredKols.filter((k) => k.stance === 'bear').sort((a, b) => b.confidence - a.confidence),
    [filteredKols]
  );
  const neutralList = useMemo(
    () => filteredKols.filter((k) => k.stance === 'neutral').sort((a, b) => b.confidence - a.confidence),
    [filteredKols]
  );

  const bearTotalPower = useMemo(() => sumPower(bearList), [bearList]);
  const bullTotalPower = useMemo(() => sumPower(bullList), [bullList]);

  // 搜尋關鍵字或點選標的時，自動展開有命中結果的陣營，避免結果藏在收合區裡
  useEffect(() => {
    if (searchQuery.trim() || selectedTicker) {
      if (bearList.length > 0) setBearExpanded(true);
      if (bullList.length > 0) setBullExpanded(true);
    }
  }, [searchQuery, selectedTicker, bearList.length, bullList.length]);

  const allCampsExpanded = bearExpanded && bullExpanded;

  const handleToggleAllCamps = () => {
    if (allCampsExpanded) {
      setBearExpanded(false);
      setBullExpanded(false);
    } else {
      setBearExpanded(true);
      setBullExpanded(true);
    }
  };

  const allExpanded = filteredKols.length > 0 && filteredKols.every((k) => expandedIds.has(k.id));

  const handleToggleCard = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleToggleExpandAll = () => {
    if (allExpanded) {
      setExpandedIds(new Set());
    } else {
      setBearExpanded(true);
      setBullExpanded(true);
      setExpandedIds(new Set(filteredKols.map((k) => k.id)));
    }
  };

  const latestDate = useMemo(() => {
    if (dailyReport?.date) return dailyReport.date;
    if (history.length > 0) return history[history.length - 1].date;
    return new Date().toISOString().slice(0, 10);
  }, [dailyReport, history]);

  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://kolstock.vercel.app';

  const homeWebSiteSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: '台股 KOL 多空大亂鬥',
      alternateName: '台股財經網紅多空情緒戰情室',
      url: `${siteOrigin}/`,
      inLanguage: 'zh-Hant',
      description:
        '每日自動追蹤台灣熱門財經 YouTuber 最新多空立場、AI 重點摘要、近 30 日多空情緒對照加權指數走勢圖與 800 字總結日報。',
    }),
    [siteOrigin]
  );

  const homeFaqSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: '台股 KOL 多空大亂鬥如何計算紅牛看多與綠熊看空百分比？',
          acceptedAnswer: {
            '@type': 'Answer',
            text: '系統將明確表態看多與看空的財經網紅納入血條計算，公式為：看多比 = 看多人數 ÷ (看多人數 + 看空人數) × 100%。中立觀望或超過有效發片天數的網紅會獨立歸類至中立派觀望區，不稀釋多空對決張力。',
          },
        },
        {
          '@type': 'Question',
          name: '網紅看多比超過 75% 或低於 25% 代表什麼市場反指標現象？',
          acceptedAnswer: {
            '@type': 'Answer',
            text: '當看多比突破 75%（極端看多）時，代表市場樂觀情緒高度一致、追價籌碼可能趨於擁擠，需留意高檔鈍化與震盪風險；當看多比跌破 25%（極端看空）時，往往代表恐慌盤與融資大幅清洗，可作為觀察中短期超跌反彈的行為金融反指標。',
          },
        },
        {
          '@type': 'Question',
          name: '網站多久更新一次台灣財經網紅觀點與加權指數走勢？',
          acceptedAnswer: {
            '@type': 'Answer',
            text: '透過 GitHub Actions 自動化管線，系統每天於台灣時間早上 08:30（開盤前）與晚上 19:00（盤後解盤高峰）自動抓取最新影片字幕、呼叫 Gemini AI 量化分析，並同步更新近 30 日加權指數對照圖與 800 字總結日報。',
          },
        },
      ],
    }),
    []
  );

  const arenaContent = (
    <>
      <Helmet>
        <title>台股 KOL 多空大亂鬥｜紅牛 vs 綠熊即時情緒戰情室</title>
        <meta
          name="description"
          content="每日自動追蹤台灣熱門財經 YouTuber 最新多空立場、AI 重點摘要、近 30 日多空情緒對照加權指數走勢圖與 800 字總結日報。"
        />
        <link rel="canonical" href={`${siteOrigin}/`} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="台股 KOL 多空大亂鬥" />
        <meta property="og:locale" content="zh_TW" />
        <meta property="og:title" content="台股 KOL 多空大亂鬥｜紅牛 vs 綠熊即時情緒戰情室" />
        <meta
          property="og:description"
          content="一次看懂台灣財經網紅最新多空對決！含紅牛綠熊多空血條、AI 影片摘要、30 日情緒對照加權指數走勢圖與每日 800 字總結日報。"
        />
        <meta property="og:url" content={`${siteOrigin}/`} />
        <meta property="og:image" content={`${siteOrigin}/og-cover.svg`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="台股 KOL 多空大亂鬥｜紅牛 vs 綠熊即時情緒戰情室" />
        <meta
          name="twitter:description"
          content="一次看懂台灣財經網紅最新多空對決！含 AI 摘要、30 日多空情緒對照加權指數走勢圖與每日總結日報。"
        />
        <meta name="twitter:image" content={`${siteOrigin}/og-cover.svg`} />
        <script type="application/ld+json">{JSON.stringify(homeWebSiteSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(homeFaqSchema)}</script>
      </Helmet>

      {loading && (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-400">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-[#FF2E5B]" />
          <p className="text-sm font-medium">正在載入台股 KOL 戰情資料...</p>
        </div>
      )}

      {!loading && error && (
        <div className="mx-auto my-12 max-w-md rounded-2xl border border-red-500/40 bg-red-950/20 p-6 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-red-400" />
          <h2 className="mt-3 text-lg font-bold text-white">資料讀取失敗</h2>
          <p className="mt-1 text-sm text-red-200/80">{error}</p>
          <button
            type="button"
            onClick={loadKols}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#FF2E5B] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#ff476e]"
          >
            <RefreshCw className="h-4 w-4" />
            重新載入
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Top Battle Bar */}
          <BattleBar bullList={bullList} bearList={bearList} neutralCount={neutralList.length} />

          {/* Active Filter Indicator */}
          {(searchQuery || selectedTicker) && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200">
              <span>
                篩選結果：共找到 <strong className="font-mono-num tabular-nums text-white">{filteredKols.length}</strong> 位網紅
                {selectedTicker && (
                  <>
                    {' '}
                    ・標的：<strong className="text-white">{selectedTicker}</strong>
                  </>
                )}
                {searchQuery && (
                  <>
                    {' '}
                    ・關鍵字：<strong className="text-white">「{searchQuery}」</strong>
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTicker('');
                }}
                className="font-bold text-cyan-300 underline underline-offset-2 hover:text-white"
              >
                清除篩選
              </button>
            </div>
          )}

          {/* Main Dual-Column Arena — Directly Below Battle Bar (Default Collapsed) */}
          <section aria-label="左空軍右多軍雙欄對決區" className="relative mt-6">
            {/* Section Header with One-Click Expand/Collapse All Camps */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-black tracking-wide text-white sm:text-base">
                  陣營對決清單（點擊總覽卡展開）
                </h2>
              </div>
              <button
                type="button"
                onClick={handleToggleAllCamps}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 transition-transform active:scale-95 hover:border-slate-700 hover:text-white sm:min-h-0"
              >
                <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                {allCampsExpanded ? '全部收合' : '全部展開'}
              </button>
            </div>

            <div className="grid grid-cols-2 items-start gap-2.5 sm:gap-6">
              {/* Left Column: Green Bear (空軍陣營) */}
              <div className="min-w-0">
                <button
                  type="button"
                  aria-expanded={bearExpanded}
                  onClick={() => setBearExpanded((prev) => !prev)}
                  className={`group flex min-h-[44px] w-full flex-col rounded-2xl border bg-slate-900 p-3 text-left shadow-lg transition-all active:scale-[0.98] sm:p-5 ${
                    bearExpanded
                      ? 'border-[#00E676]/60'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#00E676] shadow-[0_0_8px_rgba(0,230,118,0.8)] sm:hidden" />
                      <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#00E676]/40 bg-[#00E676]/15 text-[#00E676] sm:inline-flex">
                        <TrendingDown className="h-4 w-4 shrink-0" />
                      </span>
                      <span className="truncate text-sm font-black text-[#00E676] sm:text-lg">空軍陣營</span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300 sm:h-5 sm:w-5 ${
                        bearExpanded ? 'rotate-180 text-[#00E676]' : ''
                      }`}
                    />
                  </div>

                  {/* Count & Total Power */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span className="font-mono-num tabular-nums rounded-md border border-[#00E676]/35 bg-[#00E676]/12 px-2 py-0.5 font-extrabold text-[#4DFF9B]">
                      {bearList.length} 人
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      <Flame className="h-3.5 w-3.5 shrink-0 text-[#00E676]" />
                      總戰力{' '}
                      <strong className="font-mono-num tabular-nums font-black text-white">
                        {bearTotalPower}
                      </strong>
                    </span>
                  </div>

                  {/* Top 3 Preview */}
                  <p className="mt-2.5 line-clamp-2 w-full break-words border-t border-slate-800/80 pt-2 text-xs leading-relaxed text-slate-400">
                    {formatTopNames(bearList)}
                  </p>
                </button>

                {/* Expanded Bear KOL List */}
                {bearExpanded && (
                  <div className="animate-panel-reveal mt-2.5 space-y-2.5 sm:mt-4 sm:space-y-4">
                    {bearList.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400 sm:p-8 sm:text-sm">
                        無符合條件的空軍陣營網紅
                      </div>
                    ) : (
                      bearList.map((kol) => (
                        <KolCard
                          key={kol.id}
                          kol={kol}
                          isExpanded={expandedIds.has(kol.id)}
                          onToggle={() => handleToggleCard(kol.id)}
                          selectedTicker={selectedTicker}
                          onSelectTicker={setSelectedTicker}
                        />
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Right Column: Red Bull (多軍陣營) */}
              <div className="min-w-0">
                <button
                  type="button"
                  aria-expanded={bullExpanded}
                  onClick={() => setBullExpanded((prev) => !prev)}
                  className={`group flex min-h-[44px] w-full flex-col rounded-2xl border bg-slate-900 p-3 text-left shadow-lg transition-all active:scale-[0.98] sm:p-5 ${
                    bullExpanded
                      ? 'border-[#FF2E5B]/60'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FF2E5B] shadow-[0_0_8px_rgba(255,46,91,0.85)] sm:hidden" />
                      <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FF2E5B]/40 bg-[#FF2E5B]/15 text-[#FF4D73] sm:inline-flex">
                        <TrendingUp className="h-4 w-4 shrink-0" />
                      </span>
                      <span className="truncate text-sm font-black text-[#FF5C7C] sm:text-lg">多軍陣營</span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300 sm:h-5 sm:w-5 ${
                        bullExpanded ? 'rotate-180 text-[#FF5C7C]' : ''
                      }`}
                    />
                  </div>

                  {/* Count & Total Power */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span className="font-mono-num tabular-nums rounded-md border border-[#FF2E5B]/35 bg-[#FF2E5B]/12 px-2 py-0.5 font-extrabold text-[#FF6B8A]">
                      {bullList.length} 人
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      <Flame className="h-3.5 w-3.5 shrink-0 text-[#FF2E5B]" />
                      總戰力{' '}
                      <strong className="font-mono-num tabular-nums font-black text-white">
                        {bullTotalPower}
                      </strong>
                    </span>
                  </div>

                  {/* Top 3 Preview */}
                  <p className="mt-2.5 line-clamp-2 w-full break-words border-t border-slate-800/80 pt-2 text-xs leading-relaxed text-slate-400">
                    {formatTopNames(bullList)}
                  </p>
                </button>

                {/* Expanded Bull KOL List */}
                {bullExpanded && (
                  <div className="animate-panel-reveal mt-2.5 space-y-2.5 sm:mt-4 sm:space-y-4">
                    {bullList.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400 sm:p-8 sm:text-sm">
                        無符合條件的多軍陣營網紅
                      </div>
                    ) : (
                      bullList.map((kol) => (
                        <KolCard
                          key={kol.id}
                          kol={kol}
                          isExpanded={expandedIds.has(kol.id)}
                          onToggle={() => handleToggleCard(kol.id)}
                          selectedTicker={selectedTicker}
                          onSelectTicker={setSelectedTicker}
                        />
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Top 5 Hot Mentioned Stocks Banner */}
          <HotStocksBanner hotStocks={hotStocks} />

          {/* 30-Day Original Sentiment vs TAIEX Chart */}
          <HistoryChart history={history} onOpenMethodology={() => handleNavigate('methodology')} />

          {/* Daily 800-Word AI Briefing Report */}
          <DailyReportCard
            report={dailyReport}
            selectedTicker={selectedTicker}
            onSelectTicker={setSelectedTicker}
          />
        </>
      )}
    </>
  );

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-slate-950 text-slate-100">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        totalCount={kols.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedTicker={selectedTicker}
        onSelectTicker={setSelectedTicker}
        hotTickers={hotTickers}
        allExpanded={allExpanded}
        onToggleExpandAll={handleToggleExpandAll}
      />

      <main className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        <Routes>
          <Route path="/" element={arenaContent} />
          <Route
            path="/kol/:id"
            element={
              loading ? (
                <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-slate-400">
                  <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-700 border-t-[#FF2E5B]" />
                  <p className="text-sm font-medium">正在載入網紅專屬分析頁...</p>
                </div>
              ) : (
                <KolDetailPage
                  kols={kols}
                  latestDate={latestDate}
                  onSelectTicker={setSelectedTicker}
                  onSelectCategory={(cat) => setSearchQuery(cat)}
                />
              )
            }
          />
          <Route
            path="/stock/:slug"
            element={
              loading ? (
                <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-slate-400">
                  <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-700 border-t-[#FF2E5B]" />
                  <p className="text-sm font-medium">正在載入個股多空聲量分析頁...</p>
                </div>
              ) : (
                <StockDetailPage hotStocks={hotStocks} latestDate={latestDate} />
              )
            }
          />
          <Route
            path="/methodology"
            element={
              <>
                <Helmet>
                  <title>指標計算方法論｜如何用 AI 量化市場情緒與解讀反指標 - 台股KOL多空大亂鬥</title>
                  <meta
                    name="description"
                    content="完整揭露台股 KOL 多空大亂鬥的 AI 量化資料管線、紅牛看多比公式，以及極端看多與極端看空市場反指標解讀方法。"
                  />
                </Helmet>
                <MethodologyPage onBack={() => handleNavigate('arena')} />
              </>
            }
          />
          {['about', 'privacy', 'disclaimer', 'contact'].map((legalId) => (
            <Route
              key={legalId}
              path={`/${legalId}`}
              element={
                <>
                  <Helmet>
                    <title>{LEGAL_META[legalId].title}</title>
                    <meta name="description" content={LEGAL_META[legalId].description} />
                  </Helmet>
                  <LegalPages
                    page={legalId}
                    onNavigate={handleNavigate}
                    onBack={() => handleNavigate('arena')}
                  />
                </>
              }
            />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="mt-14 border-t border-slate-800 bg-slate-950 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-8 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="text-sm font-black tracking-wide text-slate-200">台股 KOL 多空大亂鬥</p>
              <p className="mt-0.5 text-xs text-slate-500">
                © 2026 台股 KOL 多空大亂鬥 ・ AI 驅動台股社群情緒量化實驗室
              </p>
            </div>

            <nav aria-label="頁尾導覽連結" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-5">
              {[
                { id: 'methodology', label: '指標計算方法論' },
                { id: 'about', label: '關於我們' },
                { id: 'privacy', label: '隱私權政策 (Privacy Policy)' },
                { id: 'disclaimer', label: '免責聲明（非投資建議）' },
                { id: 'contact', label: '聯絡我們' },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavigate(link.id)}
                  className={`inline-flex min-h-[44px] items-center px-1 font-semibold transition-transform active:scale-95 sm:min-h-0 sm:px-0 ${
                    activePage === link.id
                      ? 'text-cyan-300 underline underline-offset-4'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-5 border-t border-slate-800/70 pt-4 text-center text-xs leading-relaxed text-slate-500 sm:text-left">
            免責警語：本站 AI 摘要、多空血條與歷史走勢圖僅供資訊整理與研究參考，不構成任何投資建議或買賣邀約。投資一定有風險，請審慎評估並自負盈虧。
          </div>
        </div>
      </footer>
    </div>
  );
}
