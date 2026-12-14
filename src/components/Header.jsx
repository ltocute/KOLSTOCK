import { Link } from 'react-router-dom';
import { BookOpen, Search, Swords, X, Sparkles, ChevronsUpDown } from 'lucide-react';

export default function Header({
  activePage,
  onNavigate,
  totalCount,
  searchQuery,
  onSearchChange,
  selectedTicker,
  onSelectTicker,
  hotTickers,
  allExpanded,
  onToggleExpandAll,
}) {
  return (
    <header className="relative z-10 border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        {/* Top Row: Brand & Status */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-100 transition group-hover:border-slate-700">
              <Swords className="h-5 w-5 text-white" />
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2E5B] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#FF2E5B]" />
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xl font-black tracking-tight text-white sm:text-2xl">
                  台股 KOL 多空大亂鬥
                </span>
                <span className="font-esports inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-slate-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF2E5B]" />
                  LIVE ARENA
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                收錄 <span className="font-mono-num tabular-nums font-bold text-slate-200">{totalCount}</span> 位台灣財經網紅最新觀點 ・ AI 摘要一鍵展開對決
              </p>
            </div>
          </Link>

          {/* Navigation Tabs + Search & Expand Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <nav aria-label="主導覽選單" className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => onNavigate('arena')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition ${
                  activePage === 'arena'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Swords className="h-3.5 w-3.5 text-[#FF2E5B]" />
                多空戰情室
              </button>
              <button
                type="button"
                onClick={() => onNavigate('methodology')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition ${
                  activePage === 'methodology'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
                指標計算方法論
              </button>
            </nav>

            {activePage === 'arena' && (
              <>
                <div className="relative flex-1 sm:w-56 sm:flex-initial">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="搜尋網紅、金句或標的..."
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 py-2 pl-9 pr-8 text-sm text-slate-100 placeholder-slate-500 transition hover:border-slate-700 focus:border-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-700/50"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      aria-label="清除搜尋"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onToggleExpandAll}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-700 hover:text-white"
                >
                  <ChevronsUpDown className="h-3.5 w-3.5 text-slate-400" />
                  {allExpanded ? '全部收合' : '全部展開 AI 摘要'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Hot Tickers Filter Strip */}
        {activePage === 'arena' && (
          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-800/70 pt-3">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-slate-400" />
              熱門交鋒標的：
            </span>
            <button
              type="button"
              onClick={() => onSelectTicker('')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedTicker === ''
                  ? 'border border-slate-600 bg-slate-800 text-white'
                  : 'border border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              全部標的
            </button>
            {hotTickers.map(({ ticker, count }) => {
              const active = selectedTicker === ticker;
              return (
                <button
                  key={ticker}
                  type="button"
                  onClick={() => onSelectTicker(active ? '' : ticker)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'border border-[#FF2E5B]/60 bg-[#FF2E5B]/15 text-white'
                      : 'border border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <span>{ticker}</span>
                  <span className="font-mono-num tabular-nums rounded-full bg-slate-950 px-1.5 py-0.2 text-[10px] text-slate-400">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
}
