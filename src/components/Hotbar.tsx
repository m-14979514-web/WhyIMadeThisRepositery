import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { COIN_TYPES } from '../game/data';
import { CoinTypeDef, CoinTypeId } from '../game/types';
import { CoinIcon } from './CoinIcon';

interface HotbarProps {
  open: boolean;
  onToggle: () => void;
  countsByType: Record<CoinTypeId, number>;
  collectedCount: number;
  totalCoins: number;
}

export function Hotbar({
  open,
  onToggle,
  countsByType,
  collectedCount,
  totalCoins,
}: HotbarProps) {
  const [selected, setSelected] = useState<CoinTypeDef | null>(null);

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 flex w-full max-w-[min(860px,95vw)] -translate-x-1/2 flex-col items-center gap-2">
      {/* Detail card when a slot is clicked */}
      {open && selected && (
        <div
          className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl px-4 py-3 text-left text-white shadow-lg"
          style={{
            backgroundColor: 'rgba(13, 22, 34, 0.9)',
            border: '1px solid rgba(255,255,255,0.14)',
          }}
        >
          <CoinIcon type={selected.id} dimmed={countsByType[selected.id] === 0} size={36} />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-sm font-bold text-white">
                {countsByType[selected.id] === 0 ? `${selected.name} (Unfound)` : selected.name}
              </span>
              <span className="font-mono-num text-xs text-[#F5B73B]">
                {countsByType[selected.id]} / {selected.total}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-300">{selected.biomeHint}</p>
          </div>
          <button
            onClick={() => setSelected(null)}
            className="cursor-pointer rounded-md px-2 py-1 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
          >
            Close
          </button>
        </div>
      )}

      {/* Toggle tab attached cleanly to bottom dock */}
      <button
        onClick={onToggle}
        className="pointer-events-auto flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1E2E42] whitespace-nowrap shrink-0"
        style={{
          backgroundColor: 'rgba(13, 22, 34, 0.86)',
          border: '1px solid rgba(255,255,255,0.14)',
        }}
        title="Toggle coin hotbar (Tab)"
      >
        <span className="font-mono-num">
          Hotbar · {collectedCount}/{totalCoins}
        </span>
        {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
      </button>

      {/* Main Hotbar Grid showing ALL coin types (found + unfound) */}
      {open && (
        <div
          className="pointer-events-auto grid w-full grid-cols-4 gap-1.5 rounded-2xl p-2 shadow-2xl sm:grid-cols-8"
          style={{
            backgroundColor: 'rgba(13, 22, 34, 0.88)',
            border: '1px solid rgba(255,255,255,0.14)',
          }}
        >
          {COIN_TYPES.map((ct) => {
            const count = countsByType[ct.id] || 0;
            const unfound = count === 0;
            const complete = count >= ct.total;
            const active = selected?.id === ct.id;

            return (
              <button
                key={ct.id}
                onClick={() => setSelected(active ? null : ct)}
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl px-1.5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#F5B73B] ${
                  active
                    ? 'bg-white/18'
                    : unfound
                      ? 'bg-white/4 hover:bg-white/10'
                      : complete
                        ? 'bg-[#F5B73B]/18 hover:bg-[#F5B73B]/25'
                        : 'bg-white/8 hover:bg-white/14'
                }`}
                title={`${ct.name}: ${count}/${ct.total}`}
              >
                <CoinIcon type={ct.id} dimmed={unfound} size={28} />
                <span
                  className={`max-w-full truncate text-[10px] font-medium leading-none ${
                    unfound ? 'text-slate-400' : 'text-slate-100'
                  }`}
                >
                  {ct.name.split(' ')[0]}
                </span>
                <span
                  className={`font-mono-num text-[11px] font-semibold leading-none ${
                    complete ? 'text-[#F5B73B]' : unfound ? 'text-slate-500' : 'text-white'
                  }`}
                >
                  {count}/{ct.total}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
