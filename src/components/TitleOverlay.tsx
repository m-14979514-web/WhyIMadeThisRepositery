import { ResumablePhase } from '../game/types';

interface TitleOverlayProps {
  hasProgress: boolean;
  savedPhase: ResumablePhase | null;
  collectedCount: number;
  totalCoins: number;
  onStart: () => void;
}

const PHASE_LABELS: Record<ResumablePhase, string> = {
  island: 'Suncrest Island',
  clouds: 'Cloud Castle',
  diamond: 'Sky of Diamond',
  sun_stage: 'Sun Labyrinth',
  moon_stage: 'Moon Stage',
  mars_stage: 'Mars',
  ganymede_stage: 'Ganymede',
  jupiter_stage: 'Jupiter',
  victory: 'Sky of Diamond',
};

export function TitleOverlay({
  hasProgress,
  savedPhase,
  collectedCount,
  totalCoins,
  onStart,
}: TitleOverlayProps) {
  const resumeLabel = savedPhase ? `Continue at ${PHASE_LABELS[savedPhase]}` : 'Continue';
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-8 md:p-14">
      <div className="flex items-center justify-between text-xs font-medium tracking-wide text-white/90">
        <span className="font-mono-num">{savedPhase ? PHASE_LABELS[savedPhase] : 'Suncrest Island'}</span>
        <span className="font-mono-num">
          {collectedCount} / {totalCoins} collected
        </span>
      </div>

      <div className="flex flex-col items-start gap-6">
        <div
          className="max-w-xl rounded-2xl px-7 py-6"
          style={{ backgroundColor: 'rgba(13, 24, 36, 0.72)' }}
        >
          <h1
            className="font-display text-5xl font-extrabold tracking-tight text-white md:text-6xl"
            style={{ textWrap: 'balance' }}
          >
            Suncrest Coins
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-200 md:text-base">
            Explore the coastal island, uncover all 200 hidden coins, and journey from the golden clouds through the Moon, Mars, and Ganymede.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              onClick={onStart}
              className="pointer-events-auto cursor-pointer rounded-xl bg-[#F5B73B] px-7 py-3 text-sm font-bold text-[#141E2B] transition-transform duration-150 hover:scale-[1.02] hover:bg-[#FFC752] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0"
            >
              {hasProgress || savedPhase ? resumeLabel : 'Play'}
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span>WASD Move</span>
              <span aria-hidden="true">·</span>
              <span>Space Jump</span>
              <span aria-hidden="true">·</span>
              <span>Drag Camera</span>
            </div>
          </div>
        </div>
      </div>

      <div className="h-2" />
    </div>
  );
}
