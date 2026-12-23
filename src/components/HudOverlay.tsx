import { Compass, Crosshair, Flame, KeyRound, MessageCircle, Moon, Rocket, Settings, ShoppingBag, Sparkles, Sun, Swords, Wind } from 'lucide-react';
import {
  CIRCLE_OF_LIGHT_POS,
  DUST_CHILD_POS,
  GANYMEDE_CORE_POS,
  GANYMEDE_KEYS,
  GANYMEDE_WALLS,
  MARS_LOST_KIDS,
  NICE_SUN_POS,
  SUN_MAZE_WALLS,
} from '../game/data';
import { GameSnapshot } from '../game/types';
import { CoinIcon } from './CoinIcon';
import { JupiterMap } from './JupiterMap';

interface HudOverlayProps {
  snap: GameSnapshot;
  onOpenShop: () => void;
  onOpenSettings: () => void;
  onPulse: () => void;
  onTalk: () => void;
  onToggleMoon: () => void;
  onAttack: () => void;
  onTravelMars: () => void;
  onTravelGanymede: () => void;
  onTravelJupiter: () => void;
}

export function HudOverlay({
  snap,
  onOpenShop,
  onOpenSettings,
  onPulse,
  onTalk,
  onToggleMoon,
  onAttack,
  onTravelMars,
  onTravelGanymede,
  onTravelJupiter,
}: HudOverlayProps) {
  const moonAllDefeated = snap.villainsTotal > 0 && snap.villainsDefeated >= snap.villainsTotal;
  const marsAllKidsFound = snap.marsKidsTotal > 0 && snap.marsFoundKidIds.length >= snap.marsKidsTotal;
  const jupiterAllFound =
    snap.jupiterAstronautsTotal > 0 &&
    snap.jupiterFoundAstronautIds.length >= snap.jupiterAstronautsTotal;
  const playerArrowX = -Math.sin(snap.playerYaw) * 4.2;
  const playerArrowZ = -Math.cos(snap.playerYaw) * 4.2;
  return (
    <div className="pointer-events-none fixed inset-0 z-[25]">
      {/* Top Bar: Clean left readout + compact right actions */}
      <div className="flex items-start justify-between gap-4 p-4 md:p-5">
        {/* Top-left compact stats readout (unboxed separators, zero pill clutter) */}
        <div
          className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-4 py-2.5 text-white"
          style={{
            backgroundColor: 'rgba(13, 22, 34, 0.82)',
            border: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div className="flex items-center gap-2">
            <CoinIcon type={snap.phase === 'clouds' ? 'secret' : 'sun_gold'} size={22} />
            <span className="font-mono-num text-sm font-semibold text-white">
              {snap.collectedCount}/{snap.totalCoins}
            </span>
          </div>
          <span className="text-white/30" aria-hidden="true">·</span>
          <span className="font-mono-num text-xs font-medium text-[#F5B73B]">
            {snap.credits} credits
          </span>
          <span className="hidden text-white/30 sm:inline" aria-hidden="true">·</span>
          <span className="font-mono-num hidden text-xs text-slate-300 sm:inline">
            Alt {snap.altitude}m
          </span>
          {snap.phase === 'clouds' && !snap.secretFound && (
            <>
              <span className="text-white/30" aria-hidden="true">·</span>
              {snap.palaceUnlocked ? (
                <span className="font-mono-num text-xs font-semibold text-[#9AEBFF]">
                  {snap.distanceToSecretCoin}m to Secret Coin (Big Palace)
                </span>
              ) : (
                <span
                  className={`font-mono-num text-xs font-semibold ${
                    snap.distanceToTalkingCoin < 50 ? 'text-[#FFE066]' : 'text-slate-200'
                  }`}
                >
                  {snap.distanceToTalkingCoin}m to King
                  {snap.distanceToTalkingCoin < 50 ? ' (panicking)' : ''}
                </span>
              )}
            </>
          )}
          {snap.phase === 'diamond' && (
            <>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span className="font-mono-num text-xs font-semibold text-[#9AEBFF]">
                {snap.guardsPassed ? 'Carbonated Crystals Palace' : 'Crystal Guards Ahead'}
              </span>
            </>
          )}
          {snap.phase === 'sun_stage' && (
            <>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span
                className={`font-mono-num text-xs font-semibold ${
                  snap.moonAwakened ? 'text-[#B8D4FF]' : 'text-[#FFE885]'
                }`}
              >
                {snap.moonAwakened ? 'Moonlit Labyrinth' : 'Sun Labyrinth'}
              </span>
            </>
          )}
          {snap.phase === 'moon_stage' && (
            <>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span
                className={`font-mono-num text-xs font-semibold ${
                  moonAllDefeated ? 'text-[#9AEBFF]' : 'text-[#FFB37A]'
                }`}
              >
                {moonAllDefeated
                  ? 'Satellite Palace Saved'
                  : `Villains ${snap.villainsDefeated}/${snap.villainsTotal}`}
              </span>
            </>
          )}
          {snap.phase === 'mars_stage' && (
            <>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span className="font-mono-num text-xs font-semibold text-[#FFC98A]">
                {!snap.marsMonstersCleared
                  ? 'Save the Dust Child'
                  : marsAllKidsFound
                    ? 'All Kids Saved'
                    : `Kids ${snap.marsFoundKidIds.length}/${snap.marsKidsTotal}`}
              </span>
            </>
          )}
          {snap.phase === 'ganymede_stage' && (
            <>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span className="font-mono-num flex items-center gap-1 text-xs font-semibold text-[#9AEBFF]">
                <KeyRound className="h-3.5 w-3.5" />
                {snap.ganymedeCompleted
                  ? 'Labyrinth Complete'
                  : snap.ganymedeGateOpen
                    ? 'Gate Open'
                    : `Keys ${snap.ganymedeKeyIds.length}/${snap.ganymedeKeysTotal}`}
              </span>
            </>
          )}
          {snap.phase === 'jupiter_stage' && (
            <>
              <span className="text-white/30" aria-hidden="true">·</span>
              <span className="font-mono-num text-xs font-semibold text-[#FFE066]">
                {jupiterAllFound
                  ? 'All 5 Astronauts Safe!'
                  : `Astronauts ${snap.jupiterFoundAstronautIds.length}/${snap.jupiterAstronautsTotal}`}
              </span>
              <span className="hidden text-white/30 sm:inline" aria-hidden="true">·</span>
              <span className="font-mono-num hidden text-xs text-[#FF9AC0] sm:inline">
                Keys blasted {snap.jupiterEvilKeysDefeated}
              </span>
            </>
          )}
        </div>

        {/* Top-right functional actions */}
        <div className="pointer-events-auto flex items-center gap-2">
          {snap.phase === 'clouds' && !snap.dialogueOpen && (
            <button
              onClick={onTalk}
              className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#F5B73B] px-3.5 text-xs font-bold text-[#141E2B] shadow-lg transition-colors hover:bg-[#FFC752] whitespace-nowrap shrink-0"
              title="Chat with Sir Shivers (E)"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat with Shivers</span>
            </button>
          )}
          {snap.phase === 'diamond' && !snap.dialogueOpen && (
            <button
              onClick={onTalk}
              className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#8FE8FF] px-3.5 text-xs font-bold text-[#102033] shadow-lg transition-colors hover:bg-[#B8F2FF] whitespace-nowrap shrink-0"
              title="Interact (E)"
            >
              <MessageCircle className="h-4 w-4" />
              <span>
                {snap.activeRealmTarget === 'portal'
                  ? 'Portal of the Sun'
                  : snap.activeRealmTarget === 'diamond'
                    ? 'Chat with Lord Fizz'
                    : 'Chat with Guards'}
              </span>
            </button>
          )}
          {snap.phase === 'sun_stage' && !snap.dialogueOpen && (
            <>
              <button
                onClick={onToggleMoon}
                className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold shadow-lg transition-colors whitespace-nowrap shrink-0 ${
                  snap.moonAwakened
                    ? 'bg-[#FFE066] text-[#141E2B] hover:bg-[#FFEC99]'
                    : 'bg-[#9BC2FF] text-[#0E1A36] hover:bg-[#B8D4FF]'
                }`}
                title="Toggle Sun and Moon"
              >
                {snap.moonAwakened ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{snap.moonAwakened ? 'Summon the Sun' : 'Awaken the Moon'}</span>
              </button>
              <button
                onClick={onTalk}
                className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold shadow-lg transition-colors whitespace-nowrap shrink-0 ${
                  snap.activeRealmTarget === 'nice_sun'
                    ? 'bg-[#FFD24C] text-[#3A2200] hover:bg-[#FFDF7A]'
                    : 'bg-[#FFF099] text-[#2B2000] hover:bg-[#FFF6BD]'
                }`}
                title="Interact (E)"
              >
                {snap.activeRealmTarget === 'nice_sun' ? (
                  <Sparkles className="h-4 w-4" />
                ) : (
                  <MessageCircle className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">
                  {snap.activeRealmTarget === 'nice_sun' ? 'Nice Sun' : 'Circle of Light'}
                </span>
              </button>
            </>
          )}
          {snap.phase === 'moon_stage' && !snap.dialogueOpen && (
            <>
              {!moonAllDefeated ? (
                <button
                  onClick={onAttack}
                  disabled={snap.attackCooldownRatio > 0}
                  className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold shadow-lg transition-colors whitespace-nowrap shrink-0 ${
                    snap.attackCooldownRatio > 0
                      ? 'cursor-not-allowed bg-[#FF8A5B]/55 text-[#1B0E0A]'
                      : 'bg-[#FF8A5B] text-[#1B0E0A] hover:bg-[#FFA47D]'
                  }`}
                  title="Star Strike Attack (F)"
                >
                  <Swords className="h-4 w-4" />
                  <span>Star Strike (F)</span>
                </button>
              ) : (
                <button
                  onClick={onTalk}
                  className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9AEBFF] px-3.5 text-xs font-bold text-[#0E2238] shadow-lg transition-colors hover:bg-[#C2F4FF] whitespace-nowrap shrink-0"
                  title="Chat with King of Satellites (E)"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat with King</span>
                </button>
              )}
              {snap.hasAstronautShirt && (
                <button
                  onClick={onTravelMars}
                  className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#FF8E5B] px-3.5 text-xs font-bold text-[#260E05] shadow-lg transition-colors hover:bg-[#FFA980] whitespace-nowrap shrink-0"
                  title="Fly to Mars"
                >
                  <Rocket className="h-4 w-4" />
                  <span>Mars</span>
                </button>
              )}
            </>
          )}
          {snap.phase === 'mars_stage' && !snap.dialogueOpen && (
            <>
              <button
                onClick={onTalk}
                className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFAE7A] px-3.5 text-xs font-bold text-[#2E1305] shadow-lg transition-colors hover:bg-[#FFC7A1] whitespace-nowrap shrink-0"
              >
                <Flame className="h-4 w-4" />
                <span>{snap.marsMonstersCleared ? 'Dust Child' : 'Confront Monsters'}</span>
              </button>
              {marsAllKidsFound && (
                <button
                  onClick={onTravelGanymede}
                  className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#9AEBFF] px-3.5 text-xs font-bold text-[#0E2238] shadow-lg transition-colors hover:bg-[#C2F4FF] whitespace-nowrap shrink-0"
                >
                  <Rocket className="h-4 w-4" />
                  <span>Ganymede</span>
                </button>
              )}
            </>
          )}
          {snap.phase === 'ganymede_stage' && snap.hasLaunchGun && !snap.dialogueOpen && (
            <button
              onClick={onTravelJupiter}
              className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFE066] px-3.5 text-xs font-bold text-[#2B1800] shadow-lg transition-colors hover:bg-[#FFEC99] whitespace-nowrap shrink-0"
              title="Fire Launch Gun to Jupiter"
            >
              <Rocket className="h-4 w-4" />
              <span>Jupiter</span>
            </button>
          )}
          {snap.phase === 'jupiter_stage' && !snap.dialogueOpen && (
            <>
              <button
                onClick={onAttack}
                disabled={snap.gunCooldownRatio > 0}
                className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold shadow-lg transition-colors whitespace-nowrap shrink-0 ${
                  snap.gunCooldownRatio > 0
                    ? 'cursor-not-allowed bg-[#FFE066]/55 text-[#2B1800]'
                    : 'bg-[#FFE066] text-[#2B1800] hover:bg-[#FFEC99]'
                }`}
                title="Shoot Evil Keys (F)"
              >
                <Crosshair className="h-4 w-4" />
                <span>Shoot (F)</span>
              </button>
              <button
                onClick={onTalk}
                className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFB37A] px-3.5 text-xs font-bold text-[#2E1305] shadow-lg transition-colors hover:bg-[#FFC99E] whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Gold Circle</span>
              </button>
            </>
          )}
          {snap.phase === 'island' && (
            <button
              onClick={onPulse}
              disabled={snap.compassCooldownRatio > 0}
              className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 ${
                snap.compassCooldownRatio > 0
                  ? 'cursor-not-allowed opacity-55'
                  : 'hover:bg-[#1F3147]'
              }`}
              style={{
                backgroundColor: 'rgba(13, 22, 34, 0.84)',
                border: '1px solid rgba(255,255,255,0.14)',
              }}
              title="Highlight nearest coin (Q)"
            >
              <Compass className="h-4 w-4 text-[#F5B73B]" />
              <span className="hidden sm:inline">Pulse</span>
            </button>
          )}
          <button
            onClick={onOpenShop}
            className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1F3147] whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'rgba(13, 22, 34, 0.84)',
              border: '1px solid rgba(255,255,255,0.14)',
            }}
            title="Open shop (B)"
          >
            <ShoppingBag className="h-4 w-4 text-[#F5B73B]" />
            <span className="hidden sm:inline">Shop</span>
          </button>
          <button
            onClick={onOpenSettings}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-white transition-colors hover:bg-[#1F3147] shrink-0"
            style={{
              backgroundColor: 'rgba(13, 22, 34, 0.84)',
              border: '1px solid rgba(255,255,255,0.14)',
            }}
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Pickup / Radar Toast */}
      {snap.toast && (
        <div className="mt-1 flex justify-center px-4">
          <div
            className="flex items-center gap-2.5 rounded-xl px-4 py-2 text-white shadow-lg"
            style={{
              backgroundColor: 'rgba(13, 22, 34, 0.88)',
              border: '1px solid rgba(245, 183, 59, 0.4)',
            }}
          >
            <CoinIcon type={snap.toast.coinType} size={22} />
            <span className="font-display text-sm font-bold">{snap.toast.title}</span>
            <span className="text-white/30" aria-hidden="true">·</span>
            <span className="font-mono-num text-xs text-slate-200">{snap.toast.subtitle}</span>
          </div>
        </div>
      )}

      {/* Moon Stage Villain Health Strip */}
      {snap.phase === 'moon_stage' && !moonAllDefeated && !snap.dialogueOpen && (
        <div className="mt-1 flex justify-center px-4">
          <div
            className="flex flex-wrap items-center justify-center gap-3 rounded-xl px-4 py-2 text-white shadow-lg"
            style={{
              backgroundColor: 'rgba(13, 22, 34, 0.84)',
              border: '1px solid rgba(255, 138, 91, 0.42)',
            }}
          >
            {snap.villains.map((v) => (
              <div key={v.id} className="flex items-center gap-2">
                <span
                  className={`text-xs font-semibold ${
                    v.defeated ? 'text-slate-500 line-through' : 'text-slate-100'
                  }`}
                >
                  {v.name}
                </span>
                <div className="h-2 w-14 overflow-hidden rounded-full bg-white/15">
                  <div
                    className={`h-full transition-all duration-150 ${
                      v.defeated ? 'bg-slate-600' : 'bg-[#FF6B4A]'
                    }`}
                    style={{ width: `${Math.round((v.hp / Math.max(1, v.maxHp)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ganymede Pressure & Oxygen Supply Bar */}
      {snap.phase === 'ganymede_stage' && !snap.dialogueOpen && (
        <div className="mt-1 flex justify-center px-4">
          <div
            className="flex flex-wrap items-center gap-3 rounded-xl px-4 py-2 text-white shadow-lg"
            style={{
              backgroundColor: 'rgba(13, 22, 34, 0.86)',
              border: snap.oxygenShirtProtected
                ? '1px solid rgba(154, 235, 255, 0.65)'
                : '1px solid rgba(255, 138, 91, 0.72)',
            }}
          >
            <Wind
              className={`h-4 w-4 ${
                snap.oxygenShirtProtected ? 'text-[#9AEBFF]' : 'text-[#FF9E6B]'
              }`}
            />
            <span className="font-mono-num text-xs font-bold">
              O₂ {snap.oxygenPercent}%
            </span>
            <div className="h-2 w-24 overflow-hidden rounded-full bg-white/15">
              <div
                className={`h-full transition-all duration-150 ${
                  snap.oxygenShirtProtected ? 'bg-[#8FE8FF]' : 'bg-[#FF8A5B]'
                }`}
                style={{ width: `${snap.oxygenPercent}%` }}
              />
            </div>
            <span className="text-[11px] text-slate-200">
              {snap.oxygenShirtProtected
                ? 'Diamond Astronaut Shirt · Full Oxygen Supply'
                : 'Crushing pressure! Oxygen dropping...'}
            </span>
            <span className="text-white/30" aria-hidden="true">·</span>
            <span className="text-[11px] font-semibold text-[#FFE066]">No Jumping</span>
          </div>
        </div>
      )}

      {/* Ascent Banners: Clouds, Sky of Diamond, Portal of the Sun, Moon, Mars, Ganymede, Jupiter */}
      {(snap.phase === 'ascending' ||
        snap.phase === 'diamond_ascending' ||
        snap.phase === 'sun_ascending' ||
        snap.phase === 'moon_ascending' ||
        snap.phase === 'mars_ascending' ||
        snap.phase === 'ganymede_ascending' ||
        snap.phase === 'jupiter_ascending') && (() => {
        const isDia = snap.phase === 'diamond_ascending';
        const isSun = snap.phase === 'sun_ascending';
        const isMoon = snap.phase === 'moon_ascending';
        const isMars = snap.phase === 'mars_ascending';
        const isGany = snap.phase === 'ganymede_ascending';
        const isJup = snap.phase === 'jupiter_ascending';
        const p = snap.ascentProgress;
        const stageText = isJup
          ? p < 0.45
            ? 'Launch Gun firing toward Jupiter'
            : p < 0.85
              ? 'Soaring into swirling storm clouds'
              : 'Round Gold Circle ahead'
          : isGany
            ? p < 0.45
              ? 'Departing Mars for Jupiter'
              : p < 0.85
                ? 'Entering Ganymede pressure'
                : 'Locked Ice Labyrinth ahead'
          : isMars
            ? p < 0.45
              ? 'Leaving Moon orbit'
              : p < 0.85
                ? 'Descending through red dust'
                : 'Approaching Mars craters'
            : isMoon
              ? p < 0.45
                ? 'Flying with the Nice Sun'
                : p < 0.85
                  ? 'Reaching the awakened Moon'
                  : 'Satellite Palace ahead'
              : isSun
                ? p < 0.45
                  ? 'Entering the Portal of the Sun'
                  : p < 0.85
                    ? 'Crossing into blinding golden light'
                    : 'Sun Labyrinth ahead'
                : isDia
                  ? p < 0.45
                    ? 'Secret Coin awakened'
                    : p < 0.85
                      ? 'Rising to the Sky of Diamond'
                      : 'Arriving in diamond light'
                  : p < 0.25
                    ? 'Liftoff from Suncrest Island'
                    : p < 0.58
                      ? 'Piercing the heavenly gold sky'
                      : p < 0.85
                        ? 'Big Palace ahead in the clouds'
                        : 'Landing in the clouds';
        const cloudFlash =
          Math.max(0, 1 - Math.abs(p - 0.52) / 0.14) *
          (isSun ? 0.8 : isMoon || isGany ? 0.4 : isMars ? 0.48 : 0.55);
        return (
          <>
            <div
              className="pointer-events-none fixed inset-0"
              style={{
                backgroundColor: isMars
                  ? `rgba(255, 168, 120, ${cloudFlash.toFixed(3)})`
                  : isMoon || isGany
                    ? `rgba(182, 212, 255, ${cloudFlash.toFixed(3)})`
                    : isSun
                      ? `rgba(255, 250, 214, ${cloudFlash.toFixed(3)})`
                      : isDia
                        ? `rgba(205, 244, 255, ${cloudFlash.toFixed(3)})`
                        : `rgba(255, 244, 204, ${cloudFlash.toFixed(3)})`,
              }}
            />
            <div className="fixed inset-x-0 top-20 flex flex-col items-center gap-3 px-4">
              <div
                className="w-full max-w-md rounded-2xl px-6 py-4 text-center text-white shadow-2xl"
                style={{
                  backgroundColor: 'rgba(13, 22, 34, 0.86)',
                  border: isMars
                    ? '1px solid rgba(255, 142, 91, 0.72)'
                    : isMoon || isGany
                      ? '1px solid rgba(155, 194, 255, 0.72)'
                      : isDia
                        ? '1px solid rgba(154, 235, 255, 0.65)'
                        : '1px solid rgba(255, 224, 102, 0.52)',
                }}
              >
                <div
                  className={`font-display text-2xl font-bold ${
                    isMars
                      ? 'text-[#FFC099]'
                      : isMoon || isGany
                        ? 'text-[#B8D4FF]'
                        : isDia
                          ? 'text-[#9AEBFF]'
                          : isSun
                            ? 'text-[#FFF4A3]'
                            : 'text-[#FFE066]'
                  }`}
                >
                  {stageText}
                </div>
                <div className="font-mono-num mt-1 text-sm text-slate-100">
                  {snap.ascentRemaining.toFixed(1)}s · Altitude {snap.altitude}m
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className={`h-full transition-all duration-100 ${
                      isMars
                        ? 'bg-[#FF8E5B]'
                        : isMoon || isGany
                          ? 'bg-[#9BC2FF]'
                          : isDia
                            ? 'bg-[#8FE8FF]'
                            : isSun
                              ? 'bg-[#FFF08A]'
                              : 'bg-[#F5B73B]'
                    }`}
                    style={{ width: `${Math.round(p * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </>
        );
      })()}

      {/* Sir Shivers Floating Speech Bark while approaching inside the Floating Castle */}
      {snap.phase === 'clouds' && !snap.dialogueOpen && !snap.secretFound && snap.cloudBark && (
        <div className="fixed inset-x-0 top-20 flex justify-center px-4">
          <div
            className={`max-w-lg rounded-2xl px-5 py-3 text-center text-sm text-white shadow-xl ${
              snap.cloudBark.mood === 'panicked' ? 'animate-shiver' : ''
            }`}
            style={{
              backgroundColor: 'rgba(13, 22, 34, 0.86)',
              border:
                snap.cloudBark.mood === 'boastful'
                  ? '1px solid rgba(255,255,255,0.18)'
                  : '1px solid rgba(255, 224, 102, 0.55)',
            }}
          >
            <span className="font-display font-bold text-[#FFE066]">Sir Shivers: </span>
            <span>&ldquo;{snap.cloudBark.text}&rdquo;</span>
          </div>
        </div>
      )}

      {/* Sun Labyrinth Minimap (unlocked after meeting Lord Fizz) */}
      {snap.phase === 'sun_stage' && snap.hasSunMap && !snap.dialogueOpen && (
        <div
          className="fixed bottom-24 left-4 rounded-2xl p-3 text-white shadow-xl"
          style={{
            backgroundColor: 'rgba(13, 22, 34, 0.86)',
            border: '1px solid rgba(255, 218, 102, 0.48)',
          }}
        >
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="font-display text-[11px] font-bold uppercase tracking-wide text-[#FFE066]">
              Sun Maze Map
            </span>
            <span className="font-mono-num text-[10px] text-slate-300">Lord Fizz</span>
          </div>
          <svg viewBox="-40 -86 80 100" className="h-36 w-28 rounded-lg bg-[#1A2434]/95">
            {/* Maze Walls synced 1:1 with SUN_MAZE_WALLS */}
            {SUN_MAZE_WALLS.map((w, idx) => (
              <rect
                key={idx}
                x={w.x - w.w / 2}
                y={w.z - w.d / 2}
                width={w.w}
                height={w.d}
                rx={0.5}
                fill="#D9A84E"
              />
            ))}
            {/* Entry marker */}
            <circle cx={0} cy={4} r={2} fill="#7CE8E0" opacity={0.85} />
            {/* Moon Pedestal marker */}
            <circle cx={0} cy={-59} r={3.1} fill="#9BC2FF" stroke="#FFFFFF" strokeWidth={0.7} />
            {/* Circle of Light marker */}
            <circle
              cx={CIRCLE_OF_LIGHT_POS.x}
              cy={CIRCLE_OF_LIGHT_POS.z}
              r={2.8}
              fill="#FFF4A3"
            />
            {/* Nice Sun golden star marker */}
            <circle
              cx={NICE_SUN_POS.x}
              cy={NICE_SUN_POS.z}
              r={5.2}
              fill="#FFD24C"
              opacity={0.32}
            />
            <circle
              cx={NICE_SUN_POS.x}
              cy={NICE_SUN_POS.z}
              r={3.2}
              fill="#FFD24C"
              stroke="#FFFFFF"
              strokeWidth={0.8}
            />
            {/* Player position & facing indicator */}
            <line
              x1={snap.playerX}
              y1={snap.playerZ}
              x2={snap.playerX + playerArrowX}
              y2={snap.playerZ + playerArrowZ}
              stroke="#7CE8E0"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <circle
              cx={snap.playerX}
              cy={snap.playerZ}
              r={2.7}
              fill="#3BF5E6"
              stroke="#0E1B2A"
              strokeWidth={0.9}
            />
          </svg>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-slate-300">
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-[#FFD24C]" />
              Sun
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-[#FFF4A3]" />
              Light
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-[#9BC2FF]" />
              Moon
            </span>
          </div>
        </div>
      )}

      {/* Digital Mars Map (unlocked after rescuing Dust Child from cowardly monsters) */}
      {snap.phase === 'mars_stage' && snap.hasMarsMap && !snap.dialogueOpen && (
        <div
          className="fixed bottom-24 left-4 w-44 rounded-2xl p-3 text-white shadow-xl"
          style={{
            backgroundColor: 'rgba(13, 22, 34, 0.88)',
            border: '1px solid rgba(255, 148, 92, 0.58)',
          }}
        >
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="font-display text-[11px] font-bold uppercase tracking-wide text-[#FFC099]">
              Digital Mars Map
            </span>
            <span className="font-mono-num text-[10px] text-[#7CE8E0]">
              {snap.marsFoundKidIds.length}/{snap.marsKidsTotal}
            </span>
          </div>
          <svg viewBox="-46 -84 92 104" className="h-36 w-full rounded-lg bg-[#2E140E]/95">
            {/* Mars Craters */}
            {MARS_LOST_KIDS.map((k) => {
              const found = snap.marsFoundKidIds.includes(k.id);
              return (
                <g key={k.id}>
                  <circle cx={k.x} cy={k.z} r={7.2} fill="none" stroke="#8C422B" strokeWidth={1.1} />
                  {!found && (
                    <circle cx={k.x} cy={k.z} r={5.4} fill={k.color} opacity={0.28} />
                  )}
                  <circle
                    cx={k.x}
                    cy={k.z}
                    r={3.2}
                    fill={found ? '#4ADE80' : '#FFE0A3'}
                    stroke="#FFFFFF"
                    strokeWidth={0.8}
                  />
                </g>
              );
            })}
            {/* Brave Dust Child */}
            <circle cx={DUST_CHILD_POS.x} cy={DUST_CHILD_POS.z} r={3.6} fill="#FF8E5B" stroke="#FFFFFF" strokeWidth={0.8} />
            {/* Player position & facing indicator */}
            <line
              x1={snap.playerX}
              y1={snap.playerZ}
              x2={snap.playerX + playerArrowX}
              y2={snap.playerZ + playerArrowZ}
              stroke="#7CE8E0"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <circle cx={snap.playerX} cy={snap.playerZ} r={3.1} fill="#3BF5E6" stroke="#0E1B2A" strokeWidth={0.9} />
          </svg>
          <div className="mt-1.5 text-[10px] leading-snug text-amber-100/90">
            &ldquo;Search every red crater where brave dust shines!&rdquo;
          </div>
        </div>
      )}

      {/* Ganymede Key & Labyrinth Map (always available on Ganymede!) */}
      {snap.phase === 'ganymede_stage' && !snap.dialogueOpen && (
        <div
          className="fixed bottom-24 left-4 rounded-2xl p-3 text-white shadow-xl"
          style={{
            backgroundColor: 'rgba(13, 22, 34, 0.88)',
            border: '1px solid rgba(154, 235, 255, 0.56)',
          }}
        >
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="font-display text-[11px] font-bold uppercase tracking-wide text-[#9AEBFF]">
              Ganymede Map
            </span>
            <span className="font-mono-num text-[10px] text-[#FFE066]">
              {snap.ganymedeKeyIds.length}/{snap.ganymedeKeysTotal} Keys
            </span>
          </div>
          <svg viewBox="-44 -80 88 116" className="h-40 w-32 rounded-lg bg-[#0C1D33]/95">
            {GANYMEDE_WALLS.map((w, idx) => {
              if (w.isGate && snap.ganymedeGateOpen) return null;
              return (
                <rect
                  key={idx}
                  x={w.x - w.w / 2}
                  y={w.z - w.d / 2}
                  width={w.w}
                  height={w.d}
                  rx={0.5}
                  fill={w.isGate ? '#FFD66B' : '#7BC8E8'}
                />
              );
            })}
            {/* Core Sanctuary Crystal */}
            <circle
              cx={GANYMEDE_CORE_POS.x}
              cy={GANYMEDE_CORE_POS.z}
              r={4.2}
              fill="#9AEBFF"
              stroke="#FFFFFF"
              strokeWidth={0.9}
            />
            {/* Uncollected Keys */}
            {GANYMEDE_KEYS.map((k) => {
              if (snap.ganymedeKeyIds.includes(k.id)) return null;
              return (
                <g key={k.id}>
                  <circle cx={k.x} cy={k.z} r={5.4} fill={k.color} opacity={0.32} />
                  <circle cx={k.x} cy={k.z} r={3.2} fill={k.color} stroke="#FFFFFF" strokeWidth={0.8} />
                </g>
              );
            })}
            {/* Player position & facing indicator */}
            <line
              x1={snap.playerX}
              y1={snap.playerZ}
              x2={snap.playerX + playerArrowX}
              y2={snap.playerZ + playerArrowZ}
              stroke="#7CE8E0"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <circle cx={snap.playerX} cy={snap.playerZ} r={3.0} fill="#3BF5E6" stroke="#0E1B2A" strokeWidth={0.9} />
          </svg>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-slate-300">
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-[#FFD66B]" />
              Key/Gate
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-[#9AEBFF]" />
              Core
            </span>
          </div>
        </div>
      )}

      {/* Scrolling Jupiter Astronaut Map (unlocked after speaking to the Round Gold Circle!) */}
      {snap.phase === 'jupiter_stage' && snap.hasJupiterMap && !snap.dialogueOpen && (
        <JupiterMap
          playerX={snap.playerX}
          playerZ={snap.playerZ}
          playerYaw={snap.playerYaw}
          foundAstronautIds={snap.jupiterFoundAstronautIds}
          evilKeys={snap.jupiterEvilKeys}
        />
      )}

      {/* Floating contextual interaction button positioned cleanly above Hotbar */}
      {snap.nearTalkingCoin && !snap.dialogueOpen && (() => {
        const label =
          snap.phase === 'clouds'
            ? snap.distanceToTalkingCoin > 14
              ? 'Go chat with Shivers (E)'
              : 'Chat with Shivers (E)'
            : snap.phase === 'diamond'
              ? snap.activeRealmTarget === 'portal'
                ? 'Enter Portal of the Sun (E)'
                : snap.activeRealmTarget === 'diamond'
                  ? 'Chat with Lord Fizz (E)'
                  : 'Chat with Guards (E)'
              : snap.phase === 'sun_stage'
                ? snap.activeRealmTarget === 'nice_sun'
                  ? 'Chat with Nice Sun (E)'
                  : 'Chat with Circle of Light (E)'
                : snap.phase === 'mars_stage'
                  ? snap.marsMonstersCleared
                    ? marsAllKidsFound
                      ? 'Launch to Ganymede with Dust Child (E)'
                      : 'Talk to Dust Child (E)'
                    : 'Confront Monsters (E)'
                  : snap.phase === 'ganymede_stage'
                    ? snap.hasLaunchGun
                      ? 'Launch to Jupiter (E)'
                      : 'Talk to Labyrinth Core (E)'
                    : snap.phase === 'jupiter_stage'
                      ? jupiterAllFound
                        ? 'Celebrate with Round Gold Circle (E)'
                        : 'Talk to Round Gold Circle (E)'
                      : 'Chat with King of Satellites (E)';
        const bgClass =
          snap.phase === 'diamond' || snap.phase === 'moon_stage' || snap.phase === 'ganymede_stage'
            ? 'bg-[#8FE8FF] text-[#102033] hover:bg-[#B8F2FF]'
            : snap.phase === 'mars_stage'
              ? 'bg-[#FFAE7A] text-[#2E1305] hover:bg-[#FFC7A1]'
              : snap.phase === 'sun_stage'
                ? snap.activeRealmTarget === 'nice_sun'
                  ? 'bg-[#FFD24C] text-[#3A2200] hover:bg-[#FFDF7A]'
                  : 'bg-[#FFF099] text-[#2B2000] hover:bg-[#FFF6BD]'
                : 'bg-[#F5B73B] text-[#141E2B] hover:bg-[#FFC752]';
        return (
          <div className="pointer-events-auto fixed bottom-44 left-1/2 z-30 -translate-x-1/2">
            <button
              onClick={onTalk}
              className={`animate-subtle-float cursor-pointer rounded-xl px-6 py-2.5 text-sm font-bold shadow-xl transition-transform hover:scale-[1.03] whitespace-nowrap ${bgClass}`}
            >
              {label}
            </button>
          </div>
        );
      })()}

      {/* Compact bottom Star Strike button during Moon villain combat */}
      {snap.phase === 'moon_stage' && !moonAllDefeated && !snap.dialogueOpen && (
        <div className="pointer-events-auto fixed bottom-44 left-1/2 z-30 -translate-x-1/2">
          <button
            onClick={onAttack}
            disabled={snap.attackCooldownRatio > 0}
            className={`cursor-pointer rounded-xl px-6 py-2.5 text-sm font-bold shadow-xl transition-transform whitespace-nowrap ${
              snap.attackCooldownRatio > 0
                ? 'cursor-not-allowed bg-[#FF8A5B]/55 text-[#1B0E0A]'
                : 'bg-[#FF8A5B] text-[#1B0E0A] hover:scale-[1.03] hover:bg-[#FFA47D]'
            }`}
          >
            {snap.attackCooldownRatio > 0 ? 'Recharging Star Strike...' : 'Star Strike (F) · Dash / Stomp'}
          </button>
        </div>
      )}

      {/* Compact bottom Shoot Gun button while exploring Jupiter */}
      {snap.phase === 'jupiter_stage' && !snap.nearTalkingCoin && !snap.dialogueOpen && (
        <div className="pointer-events-auto fixed bottom-44 left-1/2 z-30 -translate-x-1/2">
          <button
            onClick={onAttack}
            disabled={snap.gunCooldownRatio > 0}
            className={`cursor-pointer rounded-xl px-6 py-2.5 text-sm font-bold shadow-xl transition-transform whitespace-nowrap ${
              snap.gunCooldownRatio > 0
                ? 'cursor-not-allowed bg-[#FFE066]/55 text-[#2B1800]'
                : 'bg-[#FFE066] text-[#2B1800] hover:scale-[1.03] hover:bg-[#FFEC99]'
            }`}
          >
            Shoot Evil Keys (F)
          </button>
        </div>
      )}
    </div>
  );
}
