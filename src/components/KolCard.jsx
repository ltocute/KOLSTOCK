import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Flame,
  PauseCircle,
  Quote,
  Share2,
  Sparkles,
  Tag,
  TrendingDown,
  TrendingUp,
  X,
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
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const theme = STANCE_CONFIG[kol.stance] || STANCE_CONFIG.neutral;
  const StanceIcon = theme.Icon;
  const signedScoreText = kol.signedScore > 0 ? `+${kol.signedScore}` : `${kol.signedScore}`;

  const handleCopyQuote = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/kol/${kol.id}` : `https://kolstock.vercel.app/kol/${kol.id}`;
    const text = `【${kol.name}｜${kol.stanceLabel || theme.label} ${signedScoreText}】\n「${kol.quote}」\n\n看完整 AI 摘要與台股多空對決：${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article
      className={`group relative w-full min-w-0 overflow-hidden rounded-xl border bg-slate-900 transition-all duration-200 ${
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
        className="cursor-pointer p-4 transition-transform active:scale-[0.98] hover:bg-white/[0.02] focus:outline-none sm:p-5 sm:active:scale-100"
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
                <span className="rounded border border-slate-800 bg-slate-950 px-1.5 py-0.5 text-xs font-medium text-slate-400">
                  {kol.styleTag}
                </span>
                {kol.isStale && (
                  <span className="rounded border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-xs font-bold text-amber-300">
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
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-400">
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
        <p className="mt-3 line-clamp-2 break-words text-sm font-semibold leading-snug text-slate-100 group-hover:text-white">
          「{kol.videoTitle}」
        </p>

        {/* Bottom Preview Row: Tickers + Expand Prompt */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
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
                  className={`inline-flex min-h-[44px] max-w-full items-center gap-1 break-words rounded-md border px-2.5 py-1 text-xs font-semibold transition-transform active:scale-95 sm:min-h-0 sm:px-2 sm:py-0.5 ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700/80 bg-[#090D16] text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  <Tag className="h-3 w-3 shrink-0 opacity-70" />
                  <span className="truncate">{ticker}</span>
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
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-bold text-cyan-300">
              <Sparkles className="h-3 w-3 shrink-0" />
              AI 影片重點摘要
            </div>
            <span className="font-esports text-xs font-semibold tracking-wider text-slate-500">
              {theme.enLabel} REPORT
            </span>
          </div>

          {/* Golden Quote */}
          <div className={`relative rounded-xl border p-3.5 ${theme.quoteBg}`}>
            <Quote className={`mb-1 h-4 w-4 shrink-0 ${theme.quoteIcon}`} />
            <p className="break-words text-sm font-bold leading-relaxed text-white">「{kol.quote}」</p>
          </div>

          {/* 3 Key Points */}
          <div className="mt-4">
            <h4 className="mb-2.5 text-xs font-bold tracking-wider text-slate-400">核心 3 點觀點</h4>
            <ul className="space-y-2.5">
              {kol.points.map((point, index) => (
                <li key={index} className="flex min-w-0 items-start gap-2.5 text-sm leading-relaxed text-slate-200">
                  <span
                    className={`font-mono-num tabular-nums mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-extrabold ${theme.pointDot}`}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 break-words">{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Footer: Detail Page + Share Quote Card + YouTube Link */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/kol/${kol.id}`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-cyan-300 transition-transform active:scale-95 hover:border-cyan-400/60 hover:text-white sm:min-h-0"
              >
                專屬分析頁
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShareOpen(true);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 transition-transform active:scale-95 hover:border-slate-500 hover:text-white sm:min-h-0"
              >
                <Share2 className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                金句分享卡
              </button>
            </div>
            <a
              href={kol.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-600/20 px-3 py-2 text-xs font-bold text-red-200 transition-transform active:scale-95 hover:border-red-400 hover:bg-red-600/35 hover:text-white sm:min-h-0"
            >
              <Youtube className="h-4 w-4 shrink-0 text-red-400" />
              觀看原影片
              <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" />
            </a>
          </div>
        </div>
      )}

      {/* Quote Share Card Modal — Mobile Bottom Sheet, Desktop Centered Dialog */}
      {shareOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${kol.name} 金句分享卡`}
          onClick={() => setShareOpen(false)}
          className="fixed inset-0 z-50 flex min-h-dvh items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full overflow-hidden rounded-t-2xl border border-slate-700 bg-slate-900 shadow-2xl sm:w-[92vw] sm:max-w-md sm:rounded-2xl"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#FF2E5B] via-amber-400 to-[#00E676]" />

            {/* Mobile Bottom Sheet Drag Handle */}
            <div className="flex justify-center pt-2.5 sm:hidden">
              <div className="h-1 w-10 rounded-full bg-slate-700" />
            </div>

            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 sm:py-3">
              <span className="text-xs font-bold text-slate-300">金句分享卡（可截圖或複製分享）</span>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                aria-label="關閉視窗"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 transition-transform active:scale-95 hover:bg-slate-800 hover:text-white sm:h-8 sm:w-8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${theme.avatarBg} text-base font-black text-white`}
                  >
                    {kol.avatarInitials}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-base font-black text-white">{kol.name}</div>
                    <div className="truncate text-xs text-slate-400">{kol.styleTag}</div>
                  </div>
                </div>
                <span className={`font-mono-num tabular-nums shrink-0 rounded-lg border px-2.5 py-1 text-xs font-extrabold ${theme.badge}`}>
                  {kol.stanceLabel || theme.label} {signedScoreText}
                </span>
              </div>

              <div className={`mt-4 rounded-xl border p-4 ${theme.quoteBg}`}>
                <Quote className={`mb-1.5 h-5 w-5 ${theme.quoteIcon}`} />
                <p className="break-words text-sm font-black leading-relaxed text-white sm:text-base">「{kol.quote}」</p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {kol.tickers.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 text-xs font-semibold text-slate-300"
                  >
                    #{t}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-800 pt-3.5">
                <span className="text-xs font-bold text-slate-500">台股 KOL 多空大亂鬥</span>
                <button
                  type="button"
                  onClick={handleCopyQuote}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-black text-slate-950 transition-transform active:scale-95 hover:brightness-110 sm:min-h-0 sm:px-3.5"
                >
                  {copied ? <Check className="h-3.5 w-3.5 shrink-0" /> : <Copy className="h-3.5 w-3.5 shrink-0" />}
                  {copied ? '已複製金句！' : '複製金句與連結'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
