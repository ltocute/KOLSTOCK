import { Eye, ShieldAlert } from 'lucide-react';
import KolCard from './KolCard.jsx';

export default function NeutralZone({
  neutralList,
  expandedIds,
  onToggleCard,
  selectedTicker,
  onSelectTicker,
}) {
  return (
    <section aria-label="觀望陣營專區" className="mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/25 bg-[#101522]/85 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-400/15 text-amber-300">
            <Eye className="h-5 w-5" />
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-base font-black tracking-wide text-amber-300 sm:text-lg">
              中立觀望陣營
              <span className="font-esports rounded bg-amber-400/15 px-2 py-0.5 text-[11px] font-bold tracking-wider text-amber-200">
                NEUTRAL ZONE
              </span>
            </h2>
            <p className="text-xs text-slate-400">多空訊號交錯，主張嚴控部位、等待方向明朗的理性派</p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#090C14] px-3 py-1.5 text-xs font-semibold text-slate-300">
          <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
          共 <span className="font-mono-num text-sm font-extrabold text-amber-300">{neutralList.length}</span> 位觀望
        </div>
      </div>

      {neutralList.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-[#0C101B]/60 p-8 text-center text-sm text-slate-500">
          目前篩選條件下沒有觀望陣營的網紅
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {neutralList.map((kol) => (
            <KolCard
              key={kol.id}
              kol={kol}
              isExpanded={expandedIds.has(kol.id)}
              onToggle={() => onToggleCard(kol.id)}
              selectedTicker={selectedTicker}
              onSelectTicker={onSelectTicker}
            />
          ))}
        </div>
      )}
    </section>
  );
}
