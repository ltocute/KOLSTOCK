import { Search, Swords, X, Sparkles, ChevronsUpDown } from 'lucide-react';

export default function Header({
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
    <header className="relative z-10 border-b border-slate-800/80 bg-[#07090F]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        {/* Top Row: Brand & Status */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#FF2E5B]/40 bg-gradient-to-br from-[#FF2E5B]/25 via-[#111622] to-[#00E676]/25 shadow-lg shadow-[#FF2E5B]/10">
              <Swords className="h-6 w-6 text-white" />
              <span className="absolute -right-1 -top-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF2E5B] opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-[#FF2E5B]" />
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-2xl font-black tracking-tight text-transparent sm:text-3xl">
                  台股 KOL 多空大亂鬥
                </h1>
                <span className="font-esports inline-flex items-center gap-1.5 rounded-full border border-[#FF2E5B]/40 bg-[#FF2E5B]/15 px-2.5 py-0.5 text-xs font-bold tracking-wider text-[#FF5C7C]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF2E5B]" />
                  LIVE ARENA
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
                收錄 <span className="font-mono-num font-bold text-slate-200">{totalCount}</span> 位台灣財經網紅最新觀點 ・ AI 摘要一鍵展開對決
              </p>
            </div>
          </div>

          {/* Search & Expand Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="搜尋網紅、金句或標的..."
                className="w-full rounded-lg border border-slate-700/80 bg-[#0E131F] py-2 pl-9 pr-8 text-sm text-slate-100 placeholder-slate-500 transition focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#101624] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800/80"
            >
              <ChevronsUpDown className="h-3.5 w-3.5 text-cyan-400" />
              {allExpanded ? '全部收合' : '全部展開 AI 摘要'}
            </button>
          </div>
        </div>

        {/* Hot Tickers Filter Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            熱門交鋒標的：
          </span>
          <button
            type="button"
            onClick={() => onSelectTicker('')}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              selectedTicker === ''
                ? 'border border-cyan-400/60 bg-cyan-500/20 text-cyan-200 shadow-sm shadow-cyan-500/20'
                : 'border border-slate-800 bg-[#0E131F] text-slate-400 hover:border-slate-600 hover:text-slate-200'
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
                    ? 'border border-[#FF2E5B]/70 bg-[#FF2E5B]/20 text-white shadow-sm shadow-[#FF2E5B]/25'
                    : 'border border-slate-800 bg-[#0E131F] text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                <span>{ticker}</span>
                <span className="font-mono-num rounded-full bg-slate-800/90 px-1.5 py-0.2 text-[10px] text-slate-400">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
