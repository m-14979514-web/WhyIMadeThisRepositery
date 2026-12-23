import { CoinIcon } from './CoinIcon';

interface VictoryOverlayProps {
  collectedCount: number;
  totalCoins: number;
  playTimeSec: number;
  onExploreDiamond: () => void;
  onContinue: () => void;
  onReset: () => void;
}

export function VictoryOverlay({
  collectedCount,
  totalCoins,
  playTimeSec,
  onExploreDiamond,
  onContinue,
  onReset,
}: VictoryOverlayProps) {
  const mins = Math.floor(playTimeSec / 60);
  const secs = Math.floor(playTimeSec % 60);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 18, 30, 0.68)' }}
    >
      <div
        className="w-full max-w-lg rounded-2xl p-8 text-center text-white shadow-2xl"
        style={{
          backgroundColor: 'rgba(12, 26, 44, 0.95)',
          border: '1px solid rgba(154, 235, 255, 0.6)',
        }}
      >
        <div className="flex justify-center">
          <CoinIcon type="secret" size={64} />
        </div>
        <h2 className="font-display mt-4 text-3xl font-extrabold text-[#9AEBFF]">
          Welcome to the Sky of Diamond
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-200">
          You searched the golden lighthouse, earned the respect of Sir Shivers—King of All Coins—entered his Big Palace, and claimed the Secret Coin.
        </p>

        <div className="mt-5 flex items-center justify-center gap-3 text-xs text-slate-300">
          <span className="font-mono-num">
            {collectedCount}/{totalCoins} island coins
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">1 Secret Diamond Coin</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">
            {mins}m {secs}s
          </span>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            onClick={onExploreDiamond}
            className="cursor-pointer rounded-xl bg-[#9AEBFF] px-6 py-2.5 text-sm font-bold text-[#0F2233] hover:bg-[#BDF3FF]"
          >
            Explore Sky of Diamond
          </button>
          <button
            onClick={onContinue}
            className="cursor-pointer rounded-xl bg-[#F5B73B] px-5 py-2.5 text-sm font-bold text-[#141E2B] hover:bg-[#FFC752]"
          >
            Return to island
          </button>
          <button
            onClick={onReset}
            className="cursor-pointer rounded-xl bg-white/12 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/22"
          >
            Play again
          </button>
        </div>
      </div>
    </div>
  );
}
