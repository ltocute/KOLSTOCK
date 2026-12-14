import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Eye, RefreshCw, TrendingDown, TrendingUp } from 'lucide-react';
import Header from './components/Header.jsx';
import BattleBar from './components/BattleBar.jsx';
import HistoryChart from './components/HistoryChart.jsx';
import DailyReportCard from './components/DailyReportCard.jsx';
import KolCard from './components/KolCard.jsx';
import MethodologyPage from './components/MethodologyPage.jsx';
import LegalPages from './components/LegalPages.jsx';

const VALID_PAGES = new Set(['arena', 'methodology', 'about', 'privacy', 'disclaimer', 'contact']);
const LEGAL_PAGES = new Set(['about', 'privacy', 'disclaimer', 'contact']);

function getPageFromHash() {
  const hash = window.location.hash.replace(/^#/, '');
  return VALID_PAGES.has(hash) ? hash : 'arena';
}

function normalizeKol(raw, index) {
  const stanceRaw = (raw.sentiment ?? raw.stance ?? 'neutral').toLowerCase();
  const stance = stanceRaw === 'bull' || stanceRaw === 'bear' ? stanceRaw : 'neutral';
  const confidenceValue = Number(raw.score ?? raw.confidence ?? 50);
  const confidence = Number.isFinite(confidenceValue)
    ? Math.max(0, Math.min(100, Math.round(confidenceValue)))
    : 50;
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
    confidence,
    quote: raw.key_quote ?? raw.quote ?? '',
    points,
    tickers,
    videoTitle: raw.videoTitle || '最新盤後觀點分析',
    publishedAt: raw.publishedAt || '最新發布',
    youtubeUrl: raw.youtubeUrl || '#',
  };
}

export default function App() {
  const [activePage, setActivePage] = useState(getPageFromHash);
  const [kols, setKols] = useState([]);
  const [history, setHistory] = useState([]);
  const [dailyReport, setDailyReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicker, setSelectedTicker] = useState('');
  const [expandedIds, setExpandedIds] = useState(() => new Set());

  const handleNavigate = (page) => {
    const next = VALID_PAGES.has(page) ? page : 'arena';
    setActivePage(next);
    window.history.replaceState(null, '', next === 'arena' ? '#' : `#${next}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const loadKols = async () => {
    setLoading(true);
    setError('');
    try {
      const [kolRes, historyRes, reportRes] = await Promise.all([
        fetch('/data/kols.json'),
        fetch('/data/history.json').catch(() => null),
        fetch('/data/daily_report.json').catch(() => null),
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
    } catch (err) {
      setError(err instanceof Error ? err.message : '資料讀取發生未知錯誤');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadKols();
  }, []);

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

  const bullList = useMemo(() => filteredKols.filter((k) => k.stance === 'bull'), [filteredKols]);
  const bearList = useMemo(() => filteredKols.filter((k) => k.stance === 'bear'), [filteredKols]);
  const neutralList = useMemo(() => filteredKols.filter((k) => k.stance === 'neutral'), [filteredKols]);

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
      setExpandedIds(new Set(filteredKols.map((k) => k.id)));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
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

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activePage === 'methodology' ? (
          <MethodologyPage onBack={() => handleNavigate('arena')} />
        ) : LEGAL_PAGES.has(activePage) ? (
          <LegalPages
            page={activePage}
            onNavigate={handleNavigate}
            onBack={() => handleNavigate('arena')}
          />
        ) : (
          <>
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

                {/* 30-Day Original Sentiment vs TAIEX Chart */}
                <HistoryChart history={history} onOpenMethodology={() => handleNavigate('methodology')} />

                {/* Daily 800-Word AI Briefing Report */}
                <DailyReportCard
                  report={dailyReport}
                  selectedTicker={selectedTicker}
                  onSelectTicker={setSelectedTicker}
                />

            {/* Active Filter Indicator */}
            {(searchQuery || selectedTicker) && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200">
                <span>
                  篩選結果：共找到 <strong className="font-mono-num text-white">{filteredKols.length}</strong> 位網紅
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

            {/* Main Three-Column Arena: Left Bull | Center Neutral | Right Bear */}
            <section aria-label="看多、觀望、看空三欄對決區" className="relative mt-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Left Column: Red Bull (看多) */}
                <div>
                  <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 transition-colors hover:border-slate-700">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FF2E5B]/15 text-[#FF4D73]">
                        <TrendingUp className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-black text-[#FF5C7C] sm:text-base">看多派 ・ 紅牛</h2>
                        <p className="truncate text-xs text-slate-400">點選卡片展開 AI 摘要</p>
                      </div>
                    </div>
                    <span className="font-mono-num tabular-nums shrink-0 rounded-lg border border-[#FF2E5B]/35 bg-[#FF2E5B]/12 px-2.5 py-1 text-xs font-extrabold text-[#FF6B8A]">
                      {bullList.length} 位
                    </span>
                  </div>

                  {bullList.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
                      目前篩選條件下沒有看多陣營的網紅
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {bullList.map((kol) => (
                        <KolCard
                          key={kol.id}
                          kol={kol}
                          isExpanded={expandedIds.has(kol.id)}
                          onToggle={() => handleToggleCard(kol.id)}
                          selectedTicker={selectedTicker}
                          onSelectTicker={setSelectedTicker}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Center Column: Neutral (中立觀望) */}
                <div>
                  <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 transition-colors hover:border-slate-700">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                        <Eye className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-black text-amber-300 sm:text-base">中立派 ・ 觀望區</h2>
                        <p className="truncate text-xs text-slate-400">多空分歧或逾時自動觀望</p>
                      </div>
                    </div>
                    <span className="font-mono-num tabular-nums shrink-0 rounded-lg border border-amber-400/35 bg-amber-400/12 px-2.5 py-1 text-xs font-extrabold text-amber-200">
                      {neutralList.length} 位
                    </span>
                  </div>

                  {neutralList.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
                      目前篩選條件下沒有中立觀望的網紅
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {neutralList.map((kol) => (
                        <KolCard
                          key={kol.id}
                          kol={kol}
                          isExpanded={expandedIds.has(kol.id)}
                          onToggle={() => handleToggleCard(kol.id)}
                          selectedTicker={selectedTicker}
                          onSelectTicker={setSelectedTicker}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column: Green Bear (看空) */}
                <div>
                  <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 transition-colors hover:border-slate-700">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#00E676]/15 text-[#00E676]">
                        <TrendingDown className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-black text-[#00E676] sm:text-base">看空派 ・ 綠熊</h2>
                        <p className="truncate text-xs text-slate-400">點選卡片展開 AI 摘要</p>
                      </div>
                    </div>
                    <span className="font-mono-num tabular-nums shrink-0 rounded-lg border border-[#00E676]/35 bg-[#00E676]/12 px-2.5 py-1 text-xs font-extrabold text-[#4DFF9B]">
                      {bearList.length} 位
                    </span>
                  </div>

                  {bearList.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
                      目前篩選條件下沒有看空陣營的網紅
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {bearList.map((kol) => (
                        <KolCard
                          key={kol.id}
                          kol={kol}
                          isExpanded={expandedIds.has(kol.id)}
                          onToggle={() => handleToggleCard(kol.id)}
                          selectedTicker={selectedTicker}
                          onSelectTicker={setSelectedTicker}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
              </>
            )}
          </>
        )}
      </main>

      <footer className="mt-14 border-t border-slate-800 bg-slate-950 py-8 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="text-sm font-black tracking-wide text-slate-200">台股 KOL 多空大亂鬥</p>
              <p className="mt-0.5 text-xs text-slate-500">
                © 2026 台股 KOL 多空大亂鬥 ・ AI 驅動台股社群情緒量化實驗室
              </p>
            </div>

            <nav aria-label="頁尾導覽連結" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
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
                  className={`font-semibold transition ${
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

          <div className="mt-5 border-t border-slate-800/70 pt-4 text-center text-[11px] leading-relaxed text-slate-500 sm:text-left">
            免責警語：本站 AI 摘要、多空血條與歷史走勢圖僅供資訊整理與研究參考，不構成任何投資建議或買賣邀約。投資一定有風險，請審慎評估並自負盈虧。
          </div>
        </div>
      </footer>
    </div>
  );
}
