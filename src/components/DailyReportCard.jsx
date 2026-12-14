import { useState } from 'react';
import {
  ChevronDown,
  Clock,
  FileText,
  Newspaper,
  Sparkles,
  Tag,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

export default function DailyReportCard({ report, selectedTicker, onSelectTicker }) {
  const [expanded, setExpanded] = useState(false);

  if (!report || !report.title) {
    return null;
  }

  const taiex = report.taiex || {};
  const isUp = Number(taiex.change || 0) >= 0;
  const sign = isUp ? '+' : '';
  const sections = Array.isArray(report.sections) ? report.sections : [];

  return (
    <section
      aria-label="今日台股多空風向總結日報"
      className="relative mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-lg transition-colors hover:border-slate-700"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400 via-[#FF2E5B] to-cyan-400" />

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
        className="flex cursor-pointer flex-col gap-3 p-4 transition-colors hover:bg-white/[0.02] focus:outline-none sm:px-6 sm:py-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-500/15 text-amber-300">
              <Newspaper className="h-4 w-4" />
            </span>
            <span className="font-esports rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold tracking-widest text-amber-300">
              DAILY AI BRIEFING
            </span>
            <h2 className="break-words text-sm font-black leading-snug tracking-tight text-white sm:truncate sm:text-lg">
              {report.title}
            </h2>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs text-slate-400 sm:pl-10">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {report.updatedAt || report.date} 更新
            </span>
            {report.wordCount && (
              <span className="inline-flex items-center gap-1 tabular-nums text-slate-400">
                <FileText className="h-3 w-3 text-slate-400" />約 {report.wordCount} 字深度總結
              </span>
            )}
          </div>
        </div>

        {/* Right Controls: TAIEX Badge + Expand Toggle */}
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {taiex.close > 0 && (
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                isUp
                  ? 'border-[#FF2E5B]/40 bg-[#FF2E5B]/12 text-[#FF6B8A]'
                  : 'border-[#00E676]/40 bg-[#00E676]/12 text-[#4DFF9B]'
              }`}
            >
              {isUp ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              <span className="font-mono-num tabular-nums text-white">{Number(taiex.close).toLocaleString()}</span>
              <span className="font-mono-num tabular-nums">
                ({sign}
                {Number(taiex.changePct || 0).toFixed(2)}%)
              </span>
            </div>
          )}

          <span className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-bold text-slate-200 transition-transform active:scale-95 sm:min-h-0">
            {expanded ? '收合日報' : '展開總結日報'}
            <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
          </span>
        </div>
      </div>

      {/* Expandable Full Report Body */}
      {expanded && (
        <div className="border-t border-slate-800 px-4 pb-5 pt-4 sm:px-6 sm:pb-6">
          <p className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-sm leading-relaxed text-slate-200">
            {report.lead}
          </p>

          {sections.length > 0 && (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 transition hover:border-slate-700"
                >
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
                    <span className="font-mono-num tabular-nums flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-800 text-xs font-extrabold text-cyan-300">
                      {idx + 1}
                    </span>
                    {sec.heading}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{sec.content}</p>
                </div>
              ))}
            </div>
          )}

          {/* Hot Tickers Filter Row */}
          {(report.hotTickers || []).length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-800/80 pt-3.5">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                日報焦點：
              </span>
              {report.hotTickers.map((ticker) => {
                const active = selectedTicker === ticker;
                return (
                  <button
                    key={ticker}
                    type="button"
                    onClick={() => onSelectTicker(active ? '' : ticker)}
                    className={`inline-flex min-h-[44px] items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold transition-transform active:scale-95 sm:min-h-0 sm:px-2 sm:py-0.5 ${
                      active
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-700/80 bg-[#080B13] text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    <Tag className="h-2.5 w-2.5 opacity-70" />
                    {ticker}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
