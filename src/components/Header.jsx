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
    <header className="relative z-10 w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-7xl px-4 py-3.5 sm:px-6 sm:py-4 lg:px-8">
        {/* Top Row: Brand & Navigation */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="group flex min-w-0 items-center gap-3 transition-transform active:scale-95">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-100 transition group-hover:border-slate-700">
              <Swords className="h-5 w-5 shrink-0 text-white" />
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2E5B] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#FF2E5B]" />
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate text-lg font-black tracking-tight text-white sm:text-2xl">
                  台股 KOL 多空大亂鬥
                </span>
                <span className="font-esports inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-800 bg-slate-900 px-2 py-0.5 text-xs font-bold tracking-wider text-slate-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF2E5B]" />
                  LIVE
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-400">
                收錄 <span className="font-mono-num tabular-nums font-bold text-slate-200">{totalCount}</span> 位台灣財經網紅觀點 ・ AI 摘要對決
              </p>
            </div>
          </Link>

          {/* Navigation Tabs + Search & Expand Controls */}
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <nav
              aria-label="主導覽選單"
              className="grid w-full grid-cols-2 gap-1 rounded-lg border border-slate-800 bg-slate-900 p-1 sm:inline-flex sm:w-auto"
            >
              <button
                type="button"
                onClick={() => onNavigate('arena')}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-transform active:scale-95 sm:min-h-0 ${
                  activePage === 'arena'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Swords className="h-3.5 w-3.5 shrink-0 text-[#FF2E5B]" />
                多空戰情室
              </button>
              <button
                type="button"
                onClick={() => onNavigate('methodology')}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-transform active:scale-95 sm:min-h-0 ${
                  activePage === 'methodology'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                指標方法論
              </button>
            </nav>

            {activePage === 'arena' && (
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <div className="relative min-w-0 flex-1 sm:w-52 sm:flex-initial">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="搜尋網紅、金句或標的..."
                    className="min-h-[44px] w-full rounded-lg border border-slate-800 bg-slate-900 py-2 pl-9 pr-9 text-base text-slate-100 placeholder-slate-500 transition hover:border-slate-700 focus:border-slate-600 focus:outline-none sm:min-h-0 sm:text-sm"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      aria-label="清除搜尋"
                      className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-slate-400 transition-transform active:scale-95 hover:bg-slate-800 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onToggleExpandAll}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 transition-transform active:scale-95 hover:border-slate-700 hover:text-white sm:min-h-0"
                >
                  <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="whitespace-nowrap">{allExpanded ? '全部收合' : '全部展開'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Hot Tickers Filter Strip — Mobile Horizontal Scroll + Right Fade Hint */}
        {activePage === 'arena' && (
          <div className="relative mt-3 border-t border-slate-800/70 pt-3">
            <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap pr-10 sm:flex-wrap sm:pr-0">
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-400">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                熱門標的：
              </span>
              <button
                type="button"
                onClick={() => onSelectTicker('')}
                className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full px-3.5 py-1 text-xs font-semibold transition-transform active:scale-95 sm:min-h-0 sm:px-3 ${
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
                    className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-transform active:scale-95 sm:min-h-0 sm:px-3 ${
                      active
                        ? 'border border-[#FF2E5B]/60 bg-[#FF2E5B]/15 text-white'
                        : 'border border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span>{ticker}</span>
                    <span className="font-mono-num tabular-nums rounded-full bg-slate-950 px-1.5 py-0.5 text-xs text-slate-400">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            {/* Subtle right fade cue on mobile */}
            <div className="pointer-events-none absolute inset-y-0 right-0 top-3 w-10 bg-gradient-to-l from-slate-950 to-transparent sm:hidden" />
          </div>
        )}
      </div>
    </header>
  );
}
