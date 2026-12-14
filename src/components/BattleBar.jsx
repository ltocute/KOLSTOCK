import { Flame, TrendingDown, TrendingUp, Zap } from 'lucide-react';

function RedBullIcon({ className }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 10C7 14 10 15.5 13 15L14 11L18 13L22 11L23 15C26 15.5 29 14 31 10C31.5 15.5 28.5 19.5 24.5 20.5L23.5 26.5L18 30L12.5 26.5L11.5 20.5C7.5 19.5 4.5 15.5 5 10Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="14.5" cy="19" r="1.4" fill="currentColor" />
      <circle cx="21.5" cy="19" r="1.4" fill="currentColor" />
      <path d="M15.5 24.5H20.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function GreenBearIcon({ className }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="10" cy="12" r="3.5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <circle cx="26" cy="12" r="3.5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2" />
      <path
        d="M9 17.5C9 12.8 13 10 18 10C23 10 27 12.8 27 17.5C27 23.5 23.2 28.5 18 29.5C12.8 28.5 9 23.5 9 17.5Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="14.5" cy="18" r="1.4" fill="currentColor" />
      <circle cx="21.5" cy="18" r="1.4" fill="currentColor" />
      <path d="M15 23.5L18 22L21 23.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function BattleBar({ bullList, bearList, neutralCount }) {
  const bullCount = bullList.length;
  const bearCount = bearList.length;
  const activeTotal = bullCount + bearCount;

  const bullPercent = activeTotal > 0 ? Math.round((bullCount / activeTotal) * 100) : 50;
  const bearPercent = activeTotal > 0 ? 100 - bullPercent : 50;

  const bullAvgConfidence =
    bullCount > 0 ? Math.round(bullList.reduce((acc, item) => acc + item.confidence, 0) / bullCount) : 0;
  const bearAvgConfidence =
    bearCount > 0 ? Math.round(bearList.reduce((acc, item) => acc + item.confidence, 0) / bearCount) : 0;

  return (
    <section
      aria-label="紅牛與綠熊多空血條"
      className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl transition-colors hover:border-slate-700 sm:p-7"
    >
      {/* Prominent top neon accent line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#FF2E5B] via-amber-400/80 to-[#00E676]" />

      {/* Header stats row */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        {/* Red Bull Side */}
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#FF2E5B]/50 bg-[#FF2E5B]/15 text-[#FF2E5B] shadow-lg shadow-[#FF2E5B]/20">
            <RedBullIcon className="h-9 w-9" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black tracking-wide text-[#FF4D73] sm:text-2xl">紅牛看多陣營</span>
              <span className="font-esports rounded bg-[#FF2E5B]/20 px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#FF6B8A]">
                BULL
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
                <TrendingUp className="h-3.5 w-3.5 text-[#FF2E5B]" />
                <span className="font-mono-num tabular-nums text-lg font-black text-white">{bullCount}</span> 位網紅
              </span>
              <span>
                平均戰力 <span className="font-mono-num tabular-nums font-bold text-[#FF6B8A]">{bullAvgConfidence}%</span>
              </span>
            </div>
          </div>
        </div>

        {/* Center VS Badge */}
        <div className="hidden flex-col items-center sm:flex">
          <div className="font-esports inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-950 px-4 py-1.5 text-xs font-bold tracking-widest text-amber-300">
            <Flame className="h-3.5 w-3.5 text-[#FF2E5B]" />
            多空陣營對決血條
            <Zap className="h-3.5 w-3.5 text-[#00E676]" />
          </div>
          {neutralCount > 0 && (
            <span className="mt-1.5 text-xs text-slate-400">
              另有 <span className="font-mono-num tabular-nums font-bold text-amber-400">{neutralCount}</span> 位網紅純觀望
            </span>
          )}
        </div>

        {/* Green Bear Side */}
        <div className="flex flex-row-reverse items-center justify-end gap-4 sm:flex-row sm:text-right">
          <div>
            <div className="flex items-center gap-2 sm:justify-end">
              <span className="font-esports rounded bg-[#00E676]/15 px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#4DFF9B]">
                BEAR
              </span>
              <span className="text-xl font-black tracking-wide text-[#00E676] sm:text-2xl">綠熊看空陣營</span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-400 sm:justify-end">
              <span>
                平均戰力 <span className="font-mono-num tabular-nums font-bold text-[#4DFF9B]">{bearAvgConfidence}%</span>
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
                <span className="font-mono-num tabular-nums text-lg font-black text-white">{bearCount}</span> 位網紅
                <TrendingDown className="h-3.5 w-3.5 text-[#00E676]" />
              </span>
            </div>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#00E676]/50 bg-[#00E676]/15 text-[#00E676] shadow-lg shadow-[#00E676]/20">
            <GreenBearIcon className="h-9 w-9" />
          </div>
        </div>
      </div>

      {/* Primary Hero Esports HP Battle Bar */}
      <div className="relative mt-6">
        <div className="relative flex h-12 w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-1 shadow-inner">
          {/* Bull Bar (Left) */}
          <div
            style={{ width: `${bullPercent}%` }}
            className="battle-bar-red relative flex h-full items-center justify-start overflow-hidden rounded-l-lg bg-gradient-to-r from-[#B80D36] via-[#FF2E5B] to-[#FF5C7C] px-4 transition-all duration-700 ease-out"
          >
            <div className="animate-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            <span className="font-mono-num tabular-nums relative z-10 text-lg font-black text-white drop-shadow sm:text-xl">
              {bullPercent}%
            </span>
          </div>

          {/* Center Clash Divider */}
          <div className="relative z-20 -mx-2 flex items-center justify-center">
            <div className="font-esports flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-300/90 bg-slate-950 text-xs font-black tracking-tighter text-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.65)]">
              VS
            </div>
          </div>

          {/* Bear Bar (Right) */}
          <div
            style={{ width: `${bearPercent}%` }}
            className="battle-bar-green relative flex h-full items-center justify-end overflow-hidden rounded-r-lg bg-gradient-to-l from-[#008F4C] via-[#00C867] to-[#00E676] px-4 transition-all duration-700 ease-out"
          >
            <div className="animate-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            <span className="font-mono-num tabular-nums relative z-10 text-lg font-black text-slate-950 drop-shadow-sm sm:text-xl">
              {bearPercent}%
            </span>
          </div>
        </div>

        {/* Scale ticks */}
        <div className="mt-2.5 flex items-center justify-between text-xs font-medium text-slate-400">
          <span className="text-[#FF5C7C]/85">▲ 紅牛主攻優勢區</span>
          <span className="font-mono-num tabular-nums text-slate-400">50% 多空分水嶺</span>
          <span className="text-[#00E676]/85">綠熊反攻壓制區 ▼</span>
        </div>
      </div>
    </section>
  );
}
