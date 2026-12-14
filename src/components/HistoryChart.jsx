import { useMemo, useState } from 'react';
import { Activity, AlertTriangle, BookOpen, ChevronDown, LineChart, TrendingUp } from 'lucide-react';

function getSentimentZone(bullPct) {
  if (bullPct >= 75) {
    return {
      label: '極端看多（過熱警戒）',
      badgeClass: 'border-[#FF2E5B]/50 bg-[#FF2E5B]/20 text-[#FF6B8A]',
    };
  }
  if (bullPct >= 60) {
    return {
      label: '偏多順勢區',
      badgeClass: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
    };
  }
  if (bullPct <= 25) {
    return {
      label: '極端看空（恐慌反指標）',
      badgeClass: 'border-[#00E676]/50 bg-[#00E676]/20 text-[#4DFF9B]',
    };
  }
  if (bullPct <= 40) {
    return {
      label: '偏空防禦區',
      badgeClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
    };
  }
  return {
    label: '多空分歧均衡區',
    badgeClass: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
  };
}

export default function HistoryChart({ history, onOpenMethodology }) {
  const recent = useMemo(() => (Array.isArray(history) ? history.slice(-30) : []), [history]);
  const [expanded, setExpanded] = useState(false);
  const [hoverIdx, setHoverIdx] = useState(null);

  const stats = useMemo(() => {
    if (recent.length === 0) return null;
    const latest = recent[recent.length - 1];
    const avgBull = Math.round(recent.reduce((sum, d) => sum + d.bullPct, 0) / recent.length);
    const taiexValues = recent.map((d) => d.taiex);
    const minTaiex = Math.min(...taiexValues);
    const maxTaiex = Math.max(...taiexValues);
    const pad = Math.max(80, Math.round((maxTaiex - minTaiex) * 0.15));
    return {
      latest,
      avgBull,
      yTaiexMin: Math.floor((minTaiex - pad) / 50) * 50,
      yTaiexMax: Math.ceil((maxTaiex + pad) / 50) * 50,
    };
  }, [recent]);

  if (!stats || recent.length < 2) {
    return null;
  }

  // SVG coordinate system
  const width = 960;
  const height = 310;
  const padLeft = 52;
  const padRight = 64;
  const padTop = 24;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (index) => padLeft + (index / (recent.length - 1)) * plotW;
  const getBullY = (pct) => padTop + ((100 - pct) / 100) * plotH;
  const getTaiexY = (val) => {
    const span = stats.yTaiexMax - stats.yTaiexMin || 1;
    return padTop + ((stats.yTaiexMax - val) / span) * plotH;
  };

  const bullPath = recent
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getBullY(d.bullPct).toFixed(1)}`)
    .join(' ');

  const bullAreaPath = `${bullPath} L ${getX(recent.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const taiexPath = recent
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getTaiexY(d.taiex).toFixed(1)}`)
    .join(' ');

  const activeIndex = hoverIdx !== null ? hoverIdx : recent.length - 1;
  const activePoint = recent[activeIndex];
  const activeZone = getSentimentZone(activePoint.bullPct);

  const bullTicks = [100, 75, 50, 25, 0];
  const taiexTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
    Math.round(stats.yTaiexMax - ratio * (stats.yTaiexMax - stats.yTaiexMin))
  );

  // Show ~6 evenly spaced X-axis labels
  const xLabelStep = Math.max(1, Math.floor((recent.length - 1) / 5));

  return (
    <section
      aria-label="近 30 日網紅多空情緒與加權指數走勢圖"
      className="relative mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-lg transition-colors hover:border-slate-700"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FF2E5B]/80 via-sky-400/80 to-[#00E676]/80" />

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
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-500/15 text-sky-300">
              <LineChart className="h-4 w-4" />
            </span>
            <h2 className="text-base font-black tracking-tight text-white sm:text-lg">
              近 {recent.length} 日網紅多空情緒 vs 加權指數走勢圖
            </h2>
            <span className="font-esports rounded-full border border-sky-400/35 bg-sky-500/10 px-2.5 py-0.5 text-xs font-bold tracking-wider text-sky-300">
              ORIGINAL INDEX
            </span>
          </div>
          {expanded && (
            <p className="mt-1 text-xs text-slate-400">
              每日盤前盤後自動累積至 <code className="text-slate-300">history.json</code> ・ 加權指數同步自 Yahoo Finance (<code className="text-slate-300">^TWII</code>) / TWSE 公開 API
            </p>
          )}
        </div>

        {/* Summary KPI Chips + Methodology Link + Expand Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs">
            <span className="text-slate-400">30日均看多 </span>
            <span className="font-mono-num tabular-nums font-extrabold text-[#FF5C7C]">{stats.avgBull}%</span>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs">
            <span className="text-slate-400">最新加權 </span>
            <span className="font-mono-num tabular-nums font-extrabold text-sky-300">{stats.latest.taiex.toLocaleString()}</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenMethodology();
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-transform active:scale-95 hover:border-slate-700 hover:text-white sm:min-h-0 sm:px-2.5"
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            反指標方法論
          </button>
          <span className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-bold text-slate-200 transition-transform active:scale-95 sm:min-h-0">
            {expanded ? '收合走勢圖' : '展開走勢圖'}
            <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
          </span>
        </div>
      </div>

      {/* Expandable Chart Body */}
      {expanded && (
        <div className="border-t border-slate-800 px-4 pb-5 pt-4 sm:px-6 sm:pb-6">
          {/* Interactive Telemetry Bar (Updates on Hover) */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 font-mono-num tabular-nums font-bold text-white">
            <Activity className="h-3.5 w-3.5 text-amber-400" />
            {activePoint.date}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF2E5B]" />
            <span className="text-slate-400">看多比</span>
            <strong className="font-mono-num tabular-nums text-sm text-[#FF5C7C]">{activePoint.bullPct}%</strong>
            <span className="tabular-nums text-slate-400">
              （{activePoint.bullCount}多 / {activePoint.bearCount}空 / {activePoint.neutralCount}觀望）
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
            <span className="text-slate-400">加權指數</span>
            <strong className="font-mono-num tabular-nums text-sm text-sky-300">{activePoint.taiex.toLocaleString()}</strong>
          </span>
        </div>

        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${activeZone.badgeClass}`}>
          {(activePoint.bullPct >= 75 || activePoint.bullPct <= 25) && <AlertTriangle className="h-3 w-3" />}
          {activeZone.label}
        </span>
      </div>

      {/* Dual-Axis SVG Chart */}
      <div className="no-scrollbar mt-3 w-full max-w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto min-w-[640px] w-full select-none"
          role="img"
          aria-label="近 30 日網紅看多百分比與台股加權指數雙軸折線圖"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="bullAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF2E5B" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FF2E5B" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Extreme Zones Highlight Bands */}
          <rect
            x={padLeft}
            y={getBullY(100)}
            width={plotW}
            height={getBullY(75) - getBullY(100)}
            fill="#FF2E5B"
            fillOpacity="0.06"
          />
          <rect
            x={padLeft}
            y={getBullY(25)}
            width={plotW}
            height={getBullY(0) - getBullY(25)}
            fill="#00E676"
            fillOpacity="0.06"
          />

          {/* Horizontal Grid Lines & Dual Y-Axis Labels */}
          {bullTicks.map((tick, idx) => {
            const y = getBullY(tick);
            const isExtremeHigh = tick === 75;
            const isExtremeLow = tick === 25;
            const strokeColor = isExtremeHigh
              ? 'rgba(255, 46, 91, 0.45)'
              : isExtremeLow
                ? 'rgba(0, 230, 118, 0.45)'
                : 'rgba(148, 163, 184, 0.14)';

            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={padLeft + plotW}
                  y2={y}
                  stroke={strokeColor}
                  strokeWidth={isExtremeHigh || isExtremeLow ? 1.2 : 1}
                  strokeDasharray={isExtremeHigh || isExtremeLow ? '5 4' : '2 4'}
                />
                {/* Left Y-axis: Bull % */}
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="font-mono-num fill-slate-400 text-xs"
                >
                  {tick}%
                </text>
                {/* Right Y-axis: TAIEX */}
                <text
                  x={padLeft + plotW + 10}
                  y={y + 4}
                  textAnchor="start"
                  className="font-mono-num fill-sky-400/80 text-xs"
                >
                  {taiexTicks[idx].toLocaleString()}
                </text>
              </g>
            );
          })}

          {/* Extreme Zone Inline Labels */}
          <text x={padLeft + 8} y={getBullY(75) - 6} className="fill-[#FF5C7C]/80 text-xs font-bold">
            ▲ 75% 極端看多警戒線（過熱反指標）
          </text>
          <text x={padLeft + 8} y={getBullY(25) + 14} className="fill-[#00E676]/80 text-xs font-bold">
            ▼ 25% 極端看空警戒線（恐慌反指標）
          </text>

          {/* Bull Area & Line */}
          <path d={bullAreaPath} fill="url(#bullAreaGrad)" />
          <path
            d={bullPath}
            fill="none"
            stroke="#FF2E5B"
            strokeWidth="2.6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* TAIEX Line */}
          <path
            d={taiexPath}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Active Crosshair & Dots */}
          <line
            x1={getX(activeIndex)}
            y1={padTop}
            x2={getX(activeIndex)}
            y2={padTop + plotH}
            stroke="rgba(226, 232, 240, 0.35)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <circle
            cx={getX(activeIndex)}
            cy={getBullY(activePoint.bullPct)}
            r="5.5"
            fill="#FF2E5B"
            stroke="#090C14"
            strokeWidth="2"
          />
          <circle
            cx={getX(activeIndex)}
            cy={getTaiexY(activePoint.taiex)}
            r="5.5"
            fill="#38BDF8"
            stroke="#090C14"
            strokeWidth="2"
          />

          {/* X-Axis Dates */}
          {recent.map((d, i) => {
            if (i % xLabelStep !== 0 && i !== recent.length - 1) return null;
            return (
              <text
                key={d.date}
                x={getX(i)}
                y={height - 12}
                textAnchor="middle"
                className="font-mono-num fill-slate-500 text-xs"
              >
                {d.date.slice(5)}
              </text>
            );
          })}

          {/* Invisible Hover Hit Columns */}
          {recent.map((d, i) => {
            const colW = plotW / (recent.length - 1);
            return (
              <rect
                key={d.date}
                x={Math.max(padLeft, getX(i) - colW / 2)}
                y={padTop}
                width={colW}
                height={plotH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIdx(i)}
              />
            );
          })}
        </svg>
      </div>

      {/* Legend Footer */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-3 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-[#FF2E5B]" />
            網紅看多比（左軸 %）
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-sky-400" />
            台股加權指數 TAIEX（右軸 點）
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-slate-500">
          <TrendingUp className="h-3.5 w-3.5 text-slate-500" />
          滑鼠移至圖表各日期可檢視當日詳細多空分布
        </span>
      </div>
        </div>
      )}
    </section>
  );
}
