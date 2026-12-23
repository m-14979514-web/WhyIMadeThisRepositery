import { useState } from 'react';
import { X } from 'lucide-react';
import { SKINS, UPGRADES } from '../game/data';
import { SkinDef, UpgradeDef } from '../game/types';

interface ShopModalProps {
  credits: number;
  upgrades: Record<UpgradeDef['id'], number>;
  ownedSkins: SkinDef['id'][];
  equippedSkin: SkinDef['id'];
  onBuyUpgrade: (id: UpgradeDef['id']) => void;
  onSelectOrBuySkin: (id: SkinDef['id']) => void;
  onClose: () => void;
}

export function ShopModal({
  credits,
  upgrades,
  ownedSkins,
  equippedSkin,
  onBuyUpgrade,
  onSelectOrBuySkin,
  onClose,
}: ShopModalProps) {
  const [tab, setTab] = useState<'upgrades' | 'skins'>('upgrades');

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(8, 14, 22, 0.7)' }}
      onClick={onClose}
    >
      <div
        className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl text-white shadow-2xl"
        style={{
          backgroundColor: 'rgba(15, 24, 38, 0.96)',
          border: '1px solid rgba(255,255,255,0.14)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-baseline gap-3">
            <h2 className="font-display text-xl font-bold text-white">Shop</h2>
            <span className="font-mono-num text-sm font-semibold text-[#F5B73B]">
              {credits} credits
            </span>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close shop"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="flex items-center gap-1 border-b border-white/10 px-6 py-3">
          <button
            onClick={() => setTab('upgrades')}
            className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === 'upgrades'
                ? 'bg-[#F5B73B] text-[#141E2B]'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Abilities
          </button>
          <button
            onClick={() => setTab('skins')}
            className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === 'skins'
                ? 'bg-[#F5B73B] text-[#141E2B]'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Character Skins
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 gap-3 overflow-y-auto p-6 sm:grid-cols-2">
          {tab === 'upgrades' &&
            UPGRADES.map((u) => {
              const lvl = upgrades[u.id];
              const maxed = lvl >= u.maxLevel;
              const cost = maxed ? 0 : u.costs[lvl];
              const canAfford = !maxed && credits >= cost;

              return (
                <div
                  key={u.id}
                  className="flex flex-col justify-between gap-3 rounded-xl p-4"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.09)',
                  }}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-white">{u.name}</h3>
                      <span className="font-mono-num text-xs text-slate-300">
                        Lv {lvl}/{u.maxLevel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{u.description}</p>
                    <div className="mt-3 flex gap-1.5">
                      {Array.from({ length: u.maxLevel }).map((_, idx) => (
                        <div
                          key={idx}
                          className={`h-1.5 flex-1 rounded-full ${
                            idx < lvl ? 'bg-[#F5B73B]' : 'bg-white/15'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    disabled={maxed || !canAfford}
                    onClick={() => onBuyUpgrade(u.id)}
                    className={`w-full rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                      maxed
                        ? 'cursor-default bg-white/10 text-slate-400'
                        : canAfford
                          ? 'cursor-pointer bg-[#F5B73B] text-[#141E2B] hover:bg-[#FFC752]'
                          : 'cursor-not-allowed bg-white/8 text-slate-400'
                    }`}
                  >
                    {maxed ? 'Maxed' : `Upgrade · ${cost} credits`}
                  </button>
                </div>
              );
            })}

          {tab === 'skins' &&
            SKINS.map((s) => {
              const owned = ownedSkins.includes(s.id);
              const equipped = equippedSkin === s.id;
              const canAfford = credits >= s.cost;

              return (
                <div
                  key={s.id}
                  className="flex flex-col justify-between gap-3 rounded-xl p-4"
                  style={{
                    backgroundColor: equipped ? 'rgba(245, 183, 59, 0.12)' : 'rgba(255,255,255,0.05)',
                    border: equipped ? '1px solid rgba(245, 183, 59, 0.55)' : '1px solid rgba(255,255,255,0.09)',
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-base font-bold text-white">{s.name}</h3>
                      <div className="flex items-center gap-1" aria-hidden="true">
                        <span
                          className="h-4 w-4 rounded-full border border-white/25"
                          style={{ backgroundColor: s.primaryColor }}
                        />
                        <span
                          className="h-4 w-4 rounded-full border border-white/25"
                          style={{ backgroundColor: s.secondaryColor }}
                        />
                        <span
                          className="h-4 w-4 rounded-full border border-white/25"
                          style={{ backgroundColor: s.accentColor }}
                        />
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{s.description}</p>
                  </div>
                  <button
                    disabled={equipped || (!owned && !canAfford)}
                    onClick={() => onSelectOrBuySkin(s.id)}
                    className={`w-full rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                      equipped
                        ? 'cursor-default bg-white/14 text-[#F5B73B]'
                        : owned
                          ? 'cursor-pointer bg-white/18 text-white hover:bg-white/26'
                          : canAfford
                            ? 'cursor-pointer bg-[#F5B73B] text-[#141E2B] hover:bg-[#FFC752]'
                            : 'cursor-not-allowed bg-white/8 text-slate-400'
                    }`}
                  >
                    {equipped ? 'Equipped' : owned ? 'Equip' : `Buy · ${s.cost} credits`}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
