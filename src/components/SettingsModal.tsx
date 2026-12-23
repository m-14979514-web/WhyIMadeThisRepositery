import { X } from 'lucide-react';
import { GamePhase } from '../game/types';

interface SettingsModalProps {
  phase: GamePhase;
  muted: boolean;
  invertY: boolean;
  hasSunMap: boolean;
  moonUnlocked: boolean;
  marsUnlocked: boolean;
  ganymedeUnlocked: boolean;
  jupiterUnlocked: boolean;
  onToggleMute: () => void;
  onToggleInvertY: () => void;
  onWarpClouds: () => void;
  onVisitSun: () => void;
  onVisitMoon: () => void;
  onVisitMars: () => void;
  onVisitGanymede: () => void;
  onVisitJupiter: () => void;
  onReset: () => void;
  onClose: () => void;
}

export function SettingsModal({
  phase,
  muted,
  invertY,
  hasSunMap,
  moonUnlocked,
  marsUnlocked,
  ganymedeUnlocked,
  jupiterUnlocked,
  onToggleMute,
  onToggleInvertY,
  onWarpClouds,
  onVisitSun,
  onVisitMoon,
  onVisitMars,
  onVisitGanymede,
  onVisitJupiter,
  onReset,
  onClose,
}: SettingsModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(8, 14, 22, 0.7)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl text-white shadow-2xl"
        style={{
          backgroundColor: 'rgba(15, 24, 38, 0.96)',
          border: '1px solid rgba(255,255,255,0.14)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 className="font-display text-lg font-bold">Settings</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-3 p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-200">Sound effects</span>
            <button
              onClick={onToggleMute}
              className="cursor-pointer rounded-lg bg-white/12 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              {muted ? 'Off' : 'On'}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-200">Invert camera vertical</span>
            <button
              onClick={onToggleInvertY}
              className="cursor-pointer rounded-lg bg-white/12 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              {invertY ? 'On' : 'Off'}
            </button>
          </div>

          <div className="my-2 h-px bg-white/10" />

          <div className="text-xs leading-relaxed text-slate-300">
            Controls: WASD / Arrows to move · Space to jump (disabled under Ganymede pressure!) · Shift to dash · F to attack Moon villains or shoot Evil Keys on Jupiter · Q to pulse nearest coin · Tab to toggle hotbar · B to open shop · Drag to look around.
          </div>

          {phase === 'island' && (
            <button
              onClick={() => {
                onWarpClouds();
                onClose();
              }}
              className="mt-2 w-full cursor-pointer rounded-xl bg-[#F5B73B] px-4 py-2.5 text-xs font-bold text-[#141E2B] hover:bg-[#FFC752]"
            >
              Launch 10s Flight to Clouds
            </button>
          )}

          {hasSunMap && phase !== 'sun_stage' && (
            <button
              onClick={() => {
                onVisitSun();
                onClose();
              }}
              className="w-full cursor-pointer rounded-xl bg-[#FFD24C] px-4 py-2.5 text-xs font-bold text-[#3A2200] hover:bg-[#FFDF7A]"
            >
              Visit Sun Labyrinth
            </button>
          )}

          {moonUnlocked && phase !== 'moon_stage' && (
            <button
              onClick={() => {
                onVisitMoon();
                onClose();
              }}
              className="w-full cursor-pointer rounded-xl bg-[#9AEBFF] px-4 py-2.5 text-xs font-bold text-[#0E2238] hover:bg-[#C2F4FF]"
            >
              Visit King of Satellites
            </button>
          )}

          {marsUnlocked && phase !== 'mars_stage' && (
            <button
              onClick={() => {
                onVisitMars();
                onClose();
              }}
              className="w-full cursor-pointer rounded-xl bg-[#FF8E5B] px-4 py-2.5 text-xs font-bold text-[#260E05] hover:bg-[#FFA980]"
            >
              Visit Mars
            </button>
          )}

          {ganymedeUnlocked && phase !== 'ganymede_stage' && (
            <button
              onClick={() => {
                onVisitGanymede();
                onClose();
              }}
              className="w-full cursor-pointer rounded-xl bg-[#8CE8FF] px-4 py-2.5 text-xs font-bold text-[#0E2238] hover:bg-[#B8F2FF]"
            >
              Visit Ganymede Labyrinth
            </button>
          )}

          {jupiterUnlocked && phase !== 'jupiter_stage' && (
            <button
              onClick={() => {
                onVisitJupiter();
                onClose();
              }}
              className="w-full cursor-pointer rounded-xl bg-[#FFE066] px-4 py-2.5 text-xs font-bold text-[#2B1800] hover:bg-[#FFEC99]"
            >
              Visit Jupiter
            </button>
          )}

          <button
            onClick={() => {
              onReset();
              onClose();
            }}
            className="w-full cursor-pointer rounded-xl bg-[#B8323A]/85 px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#C93B44]"
          >
            Reset all progress
          </button>
        </div>
      </div>
    </div>
  );
}
