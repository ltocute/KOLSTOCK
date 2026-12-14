import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, Flame } from 'lucide-react';

export default function HotStocksBanner({ hotStocks }) {
  const [expanded, setExpanded] = useState(false);
  const top5 = Array.isArray(hotStocks) ? hotStocks.slice(0, 5) : [];
  if (top5.length === 0) return null;

  return (
    <section
      aria-label="今日 KOL 狂點名 TOP 5"
      className="relative mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-lg transition-colors hover:border-slate-700"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FF2E5B]/80 via-amber-400/80 to-[#00E676]/80" />

      {/* Clickable Collapsible Header */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setExpanded((prev) => !prev);
          }
        }}
        className="flex min-h-[44px] cursor-pointer flex-col gap-3 p-4 transition-colors hover:bg-white/[0.02] focus:outline-none sm:px-6 sm:py-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#FF2E5B]/40 bg-[#FF2E5B]/15 text-[#FF5C7C]">
            <Flame className="h-4 w-4 shrink-0" />
          </span>
          <h2 className="text-base font-black tracking-tight text-white sm:text-lg">
            今日 KOL 狂點名 TOP 5
          </h2>
          <span className="font-esports rounded-full border border-slate-800 bg-slate-950 px-2.5 py-0.5 text-xs font-bold tracking-wider text-slate-400">
            HOT MENTIONS
          </span>
        </div>

        {/* Preview Pills (Horizontal scroll with right fade cue) + Expand Toggle */}
        <div className="flex w-full min-w-0 items-center justify-between gap-2 lg:w-auto lg:justify-end">
          {!expanded && (
            <div className="relative min-w-0 flex-1 lg:flex-initial">
              <div className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap pr-8 lg:pr-0">
                {top5.slice(0, 3).map((stock, idx) => (
                  <Link
                    key={stock.slug}
                    to={`/stock/${stock.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-transform active:scale-95 hover:border-slate-600 hover:text-white sm:min-h-0 sm:px-2.5"
                  >
                    <span className="font-mono-num tabular-nums text-xs font-extrabold text-amber-300">
                      #{idx + 1}
                    </span>
                    <span>{stock.stock_name}</span>
                    <span className="font-mono-num tabular-nums text-xs text-slate-400">
                      {stock.mention_count}位
                    </span>
                  </Link>
                ))}
              </div>
              <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-slate-900 to-transparent lg:hidden" />
            </div>
          )}

          <span className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-bold text-slate-200 transition-transform active:scale-95 sm:min-h-0">
            {expanded ? '收合聲量榜' : '展開聲量榜'}
            <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
          </span>
        </div>
      </div>

      {/* Expandable TOP 5 Cards — Mobile swipeable peek + right fade hint, 5-col grid on desktop */}
      {expanded && (
        <div className="border-t border-slate-800 px-4 pb-5 pt-4 sm:px-6 sm:pb-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>依今日全部財經網紅提及次數排序</span>
            <span>左滑或點擊進入個股分析頁</span>
          </div>

          <div className="relative">
            <div className="no-scrollbar flex flex-nowrap gap-3 overflow-x-auto pb-1 pr-8 snap-x snap-mandatory lg:grid lg:grid-cols-5 lg:overflow-visible lg:pr-0">
              {top5.map((stock, index) => {
                const total = stock.mention_count || 1;
                const bullW = Math.round((stock.bullish_count / total) * 100);
                const bearW = Math.round((stock.bearish_count / total) * 100);
                const neutW = Math.max(0, 100 - bullW - bearW);

                return (
                  <Link
                    key={stock.slug}
                    to={`/stock/${stock.slug}`}
                    className="group flex w-[72vw] max-w-[235px] shrink-0 snap-start flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-4 transition-transform active:scale-95 hover:border-slate-600 lg:w-auto lg:max-w-none"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-num tabular-nums rounded border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-xs font-extrabold text-amber-300">
                          #{index + 1}
                        </span>
                        <span className="font-mono-num tabular-nums text-xs font-bold text-slate-300">
                          <strong className="text-white">{stock.mention_count}</strong> 位點名
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-1">
                        <h3 className="truncate text-sm font-black text-white transition group-hover:text-cyan-300">
                          {stock.stock_name}
                        </h3>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                      </div>
                    </div>

                    {/* Mini Bull / Neutral / Bear Bar */}
                    <div className="mt-3.5">
                      <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-900">
                        {bullW > 0 && (
                          <div
                            style={{ width: `${bullW}%` }}
                            className="h-full bg-[#FF2E5B]"
                            title={`看多 ${stock.bullish_count} 位`}
                          />
                        )}
                        {neutW > 0 && (
                          <div
                            style={{ width: `${neutW}%` }}
                            className="h-full bg-amber-400/75"
                            title={`觀望 ${stock.neutral_count} 位`}
                          />
                        )}
                        {bearW > 0 && (
                          <div
                            style={{ width: `${bearW}%` }}
                            className="h-full bg-[#00E676]"
                            title={`看空 ${stock.bearish_count} 位`}
                          />
                        )}
                      </div>

                      <div className="font-mono-num tabular-nums mt-2 flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#FF5C7C]">{stock.bullish_count}多</span>
                        <span className="text-slate-400">{stock.neutral_count}中</span>
                        <span className="text-[#00E676]">{stock.bearish_count}空</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            {/* Right fade cue hinting horizontal scroll on mobile */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-slate-900 to-transparent lg:hidden" />
          </div>
        </div>
      )}
    </section>
  );
}
