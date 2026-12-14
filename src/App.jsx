import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, RefreshCw, Swords, TrendingDown, TrendingUp } from 'lucide-react';
import Header from './components/Header.jsx';
import BattleBar from './components/BattleBar.jsx';
import KolCard from './components/KolCard.jsx';
import NeutralZone from './components/NeutralZone.jsx';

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
    styleTag: raw.styleTag || '台股財經',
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
  const [kols, setKols] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicker, setSelectedTicker] = useState('');
  const [expandedIds, setExpandedIds] = useState(() => new Set());

  const loadKols = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/data/kols.json');
      if (!response.ok) {
        throw new Error(`無法載入網紅資料（HTTP ${response.status}）`);
      }
      const data = await response.json();
      setKols(Array.isArray(data) ? data.map(normalizeKol) : []);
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
    <div className="min-h-screen text-slate-100">
      <Header
        totalCount={kols.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedTicker={selectedTicker}
        onSelectTicker={setSelectedTicker}
        hotTickers={hotTickers}
        allExpanded={allExpanded}
        onToggleExpandAll={handleToggleExpandAll}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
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

            {/* Main Dual-Column Arena: Left Bull vs Right Bear */}
            <section aria-label="左多右空雙欄對決區" className="relative mt-8">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
                {/* Left Column: Red Bull (看多) */}
                <div>
                  <div className="mb-4 flex items-center justify-between rounded-xl border border-[#FF2E5B]/35 bg-gradient-to-r from-[#FF2E5B]/15 to-[#101522] px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF2E5B]/20 text-[#FF4D73]">
                        <TrendingUp className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-black text-[#FF5C7C] sm:text-lg">看多派 ・ 紅牛主攻區</h2>
                        <p className="text-xs text-slate-400">點選任意卡片即可展開 AI 金句與 3 點觀點</p>
                      </div>
                    </div>
                    <span className="font-mono-num rounded-lg border border-[#FF2E5B]/40 bg-[#FF2E5B]/15 px-2.5 py-1 text-sm font-extrabold text-[#FF6B8A]">
                      {bullList.length} 位
                    </span>
                  </div>

                  {bullList.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-800 bg-[#0C101B]/60 p-8 text-center text-sm text-slate-500">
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

                {/* Right Column: Green Bear (看空) */}
                <div>
                  <div className="mb-4 flex items-center justify-between rounded-xl border border-[#00E676]/35 bg-gradient-to-r from-[#101522] to-[#00E676]/15 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00E676]/20 text-[#00E676]">
                        <TrendingDown className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-black text-[#00E676] sm:text-lg">看空派 ・ 綠熊防線區</h2>
                        <p className="text-xs text-slate-400">點選任意卡片即可展開 AI 金句與 3 點觀點</p>
                      </div>
                    </div>
                    <span className="font-mono-num rounded-lg border border-[#00E676]/40 bg-[#00E676]/15 px-2.5 py-1 text-sm font-extrabold text-[#4DFF9B]">
                      {bearList.length} 位
                    </span>
                  </div>

                  {bearList.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-800 bg-[#0C101B]/60 p-8 text-center text-sm text-slate-500">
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

              {/* Subtle center vertical battle line on desktop */}
              <div className="pointer-events-none absolute inset-y-16 left-1/2 hidden -translate-x-1/2 flex-col items-center lg:flex">
                <div className="h-full w-px bg-gradient-to-b from-transparent via-slate-700/70 to-transparent" />
                <div className="absolute top-12 flex h-8 w-8 items-center justify-center rounded-full border border-slate-700 bg-[#090C15] text-slate-400 shadow-lg">
                  <Swords className="h-4 w-4" />
                </div>
              </div>
            </section>

            {/* Bottom Neutral Zone */}
            <NeutralZone
              neutralList={neutralList}
              expandedIds={expandedIds}
              onToggleCard={handleToggleCard}
              selectedTicker={selectedTicker}
              onSelectTicker={setSelectedTicker}
            />
          </>
        )}
      </main>

      <footer className="mt-14 border-t border-slate-800/80 bg-[#06080D] py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4">
          <p className="font-semibold text-slate-400">台股 KOL 多空大亂鬥 ・ 資料驅動前端展示專案</p>
          <p className="mt-1">
            本站所載 15 位財經網紅與觀點皆為模擬展示資料（載入自 <code className="text-slate-300">/data/kols.json</code>），不構成任何投資建議。
          </p>
        </div>
      </footer>
    </div>
  );
}
