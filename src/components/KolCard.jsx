import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  Clock,
  ExternalLink,
  Flame,
  PauseCircle,
  Quote,
  Sparkles,
  Tag,
  TrendingDown,
  TrendingUp,
  Youtube,
} from 'lucide-react';

const STANCE_CONFIG = {
  bull: {
    label: '看多',
    enLabel: 'BULLISH',
    border: 'border-slate-800 hover:border-slate-600',
    expandedBorder: 'border-[#FF2E5B]/70 glow-bull',
    avatarBg: 'from-[#FF2E5B] to-[#9E0B2C]',
    badge: 'border-[#FF2E5B]/40 bg-[#FF2E5B]/15 text-[#FF6B8A]',
    barFill: 'from-[#B80D36] to-[#FF2E5B]',
    quoteBg: 'border-[#FF2E5B]/30 bg-[#FF2E5B]/[0.07]',
    quoteIcon: 'text-[#FF4D73]',
    pointDot: 'bg-[#FF2E5B] text-white',
    accentText: 'text-[#FF5C7C]',
    Icon: TrendingUp,
  },
  bear: {
    label: '看空',
    enLabel: 'BEARISH',
    border: 'border-slate-800 hover:border-slate-600',
    expandedBorder: 'border-[#00E676]/65 glow-bear',
    avatarBg: 'from-[#00E676] to-[#007A3D]',
    badge: 'border-[#00E676]/40 bg-[#00E676]/12 text-[#4DFF9B]',
    barFill: 'from-[#007A3D] to-[#00E676]',
    quoteBg: 'border-[#00E676]/25 bg-[#00E676]/[0.06]',
    quoteIcon: 'text-[#00E676]',
    pointDot: 'bg-[#00E676] text-slate-950',
    accentText: 'text-[#00E676]',
    Icon: TrendingDown,
  },
  neutral: {
    label: '觀望',
    enLabel: 'NEUTRAL',
    border: 'border-slate-800 hover:border-slate-600',
    expandedBorder: 'border-amber-400/65 glow-neutral',
    avatarBg: 'from-amber-400 to-amber-700',
    badge: 'border-amber-400/35 bg-amber-400/12 text-amber-300',
    barFill: 'from-amber-600 to-amber-400',
    quoteBg: 'border-amber-400/25 bg-amber-400/[0.06]',
    quoteIcon: 'text-amber-400',
    pointDot: 'bg-amber-400 text-slate-950',
    accentText: 'text-amber-300',
    Icon: PauseCircle,
  },
};

export default function KolCard({ kol, isExpanded, onToggle, selectedTicker, onSelectTicker }) {
  const theme = STANCE_CONFIG[kol.stance] || STANCE_CONFIG.neutral;
  const StanceIcon = theme.Icon;

  return (
    <article
      className={`group relative overflow-hidden rounded-xl border bg-slate-900 transition-all duration-200 ${
        isExpanded ? theme.expandedBorder : theme.border
      }`}
    >
      {/* Clickable Card Header */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        className="cursor-pointer p-4 transition-colors hover:bg-white/[0.02] focus:outline-none sm:p-5"
      >
        {/* Top Row: Avatar, Name, Stance Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${theme.avatarBg} text-lg font-black text-white shadow-md ring-2 ring-white/10`}
            >
              {kol.avatarInitials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/kol/${kol.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="truncate text-base font-bold text-white transition hover:text-cyan-300"
                >
                  {kol.name}
                </Link>
                <span className="rounded border border-slate-800 bg-slate-950 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                  {kol.styleTag}
                </span>
                {kol.isStale && (
                  <span className="rounded border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                    逾 {kol.validDays || 3} 天未發片・自動觀望
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                <span className="truncate">{kol.channel}</span>
                <span>•</span>
                <span className="inline-flex shrink-0 items-center gap-1 tabular-nums text-slate-400">
                  <Clock className="h-3 w-3" />
                  {kol.publishedAt}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${theme.badge}`}
          >
            <StanceIcon className="h-3.5 w-3.5" />
            <span>{kol.stanceLabel || theme.label}</span>
          </div>
        </div>

        {/* Confidence Energy Meter */}
        <div className="mt-3.5 flex items-center gap-2.5">
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-slate-400">
            <Flame className={`h-3.5 w-3.5 ${theme.accentText}`} />
            情緒分數
          </span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-950">
            <div
              style={{ width: `${kol.confidence}%` }}
              className={`h-full rounded-full bg-gradient-to-r ${theme.barFill} transition-all duration-500`}
            />
          </div>
          <span className={`font-mono-num tabular-nums text-xs font-extrabold ${theme.accentText}`}>
            {kol.signedScore > 0 ? `+${kol.signedScore}` : kol.signedScore}
          </span>
        </div>

        {/* Video Title */}
        <p className="mt-3 line-clamp-2 text-sm font-semibold leading-snug text-slate-100 group-hover:text-white">
          「{kol.videoTitle}」
        </p>

        {/* Bottom Preview Row: Tickers + Expand Prompt */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {kol.tickers.map((ticker) => {
              const isSelected = selectedTicker === ticker;
              return (
                <button
                  key={ticker}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectTicker(isSelected ? '' : ticker);
                  }}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700/80 bg-[#090D16] text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  <Tag className="h-2.5 w-2.5 opacity-70" />
                  {ticker}
                </button>
              );
            })}
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 transition group-hover:text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            {isExpanded ? '收合摘要' : '展開 AI 摘要'}
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
            />
          </span>
        </div>
      </div>

      {/* Expandable AI Summary Panel */}
      {isExpanded && (
        <div className="border-t border-slate-800 bg-slate-950/80 px-4 pb-5 pt-4 sm:px-5">
          {/* AI Summary Header */}
          <div className="mb-3 flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300">
              <Sparkles className="h-3 w-3" />
              AI 影片重點摘要
            </div>
            <span className="font-esports text-[11px] font-semibold tracking-wider text-slate-500">
              {theme.enLabel} REPORT
            </span>
          </div>

          {/* Golden Quote */}
          <div className={`relative rounded-xl border p-3.5 ${theme.quoteBg}`}>
            <Quote className={`mb-1 h-4 w-4 ${theme.quoteIcon}`} />
            <p className="text-sm font-bold leading-relaxed text-white">「{kol.quote}」</p>
          </div>

          {/* 3 Key Points */}
          <div className="mt-4">
            <h4 className="mb-2.5 text-xs font-bold tracking-wider text-slate-400">核心 3 點觀點</h4>
            <ul className="space-y-2.5">
              {kol.points.map((point, index) => (
                <li key={index} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-200">
                  <span
                    className={`font-mono-num tabular-nums mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-extrabold ${theme.pointDot}`}
                  >
                    {index + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Footer: Detail Page Link + YouTube Link */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-800/80 pt-3.5">
            <Link
              to={`/kol/${kol.id}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-cyan-300 transition hover:border-cyan-400/60 hover:text-white"
            >
              網紅專屬分析頁
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href={kol.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-600/20 px-3.5 py-2 text-xs font-bold text-red-200 transition hover:border-red-400 hover:bg-red-600/35 hover:text-white"
            >
              <Youtube className="h-4 w-4 text-red-400" />
              觀看 YouTube 原影片
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>
          </div>
        </div>
      )}
    </article>
  );
}
