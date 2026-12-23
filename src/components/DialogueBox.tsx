import { useEffect, useRef, useState } from 'react';
import { CircleDot, Diamond, Flame, Gem, Radio, Shield, Skull, Sparkles, Sun } from 'lucide-react';
import { DialogueChoice, DialogueNode, DialogueSpeaker } from '../game/types';
import { CoinIcon } from './CoinIcon';

interface DialogueBoxProps {
  node: DialogueNode;
  distanceMeters: number;
  panic: number;
  onChoose: (choice: DialogueChoice) => void;
  onAdvance: () => void;
  onTypeBlip: (speaker: DialogueSpeaker, panic: number) => void;
  onClose: () => void;
}

export function DialogueBox({
  node,
  distanceMeters,
  panic,
  onChoose,
  onAdvance,
  onTypeBlip,
  onClose,
}: DialogueBoxProps) {
  const [visibleChars, setVisibleChars] = useState(0);
  const onTypeBlipRef = useRef(onTypeBlip);
  const panicRef = useRef(panic);
  const onAdvanceRef = useRef(onAdvance);
  onTypeBlipRef.current = onTypeBlip;
  panicRef.current = panic;
  onAdvanceRef.current = onAdvance;

  // Reset typing cleanly every time the dialogue node changes
  useEffect(() => {
    setVisibleChars(0);
  }, [node.id]);

  // Smooth typewriter progression with subtle speech blips (never cancelled by HUD ticks!)
  useEffect(() => {
    if (visibleChars >= node.line.length) return;
    const isPlayer = node.speaker === 'player';
    const charNow = node.line[visibleChars];
    const baseDelay = isPlayer ? 36 : 19;
    const pauseDelay =
      charNow === '.' || charNow === '!' || charNow === '?'
        ? 130
        : charNow === ',' || charNow === '—'
          ? 60
          : baseDelay;

    const timer = window.setTimeout(() => {
      const nextIdx = Math.min(node.line.length, visibleChars + 1);
      setVisibleChars(nextIdx);
      if (charNow && charNow !== ' ' && nextIdx % 2 === 0) {
        onTypeBlipRef.current(node.speaker, Math.max(node.shiverIntensity, panicRef.current));
      }
    }, pauseDelay);

    return () => window.clearTimeout(timer);
  }, [visibleChars, node.id, node.line, node.speaker, node.shiverIntensity]);

  const isTyping = visibleChars < node.line.length;
  const shownText = node.line.slice(0, visibleChars);
  const isPlayer = node.speaker === 'player';
  const isGuard = node.speaker === 'guard';
  const isDiamond = node.speaker === 'diamond';
  const isLight = node.speaker === 'light';
  const isNiceSun = node.speaker === 'nice_sun';
  const isSatelliteKing = node.speaker === 'satellite_king';
  const isMarsMonster = node.speaker === 'mars_monster';
  const isDustChild = node.speaker === 'dust_child';
  const isGanymedeCore = node.speaker === 'ganymede_core';
  const isGoldCircle = node.speaker === 'gold_circle';
  const isShivering =
    !isPlayer &&
    !isLight &&
    !isNiceSun &&
    !isSatelliteKing &&
    !isDustChild &&
    !isGanymedeCore &&
    !isGoldCircle &&
    (node.shiverIntensity >= 0.6 || panic >= 0.55);

  const speakerName = isPlayer
    ? 'You'
    : isGuard
      ? 'Fizz & Sparkle · Crystal Guards'
      : isDiamond
        ? 'Lord Fizz · Cowardly Diamond'
        : isLight
          ? 'The Circle Of Light'
          : isNiceSun
            ? 'The Nice Sun'
            : isSatelliteKing
              ? 'King Of The Satellites'
              : isMarsMonster
                ? 'Mars Monsters · Cowardly Bullies'
                : isDustChild
                  ? 'Dust Child · No Coward at All'
                  : isGanymedeCore
                    ? 'Ganymede Labyrinth Core'
                    : isGoldCircle
                      ? 'The Round Gold Circle'
                      : 'Sir Shivers · King of All Coins';

  const speakerColorClass = isPlayer
    ? 'text-[#7CE8E0]'
    : isGuard
      ? 'text-[#A5E8FF]'
      : isDiamond
        ? 'text-[#C8F7FF]'
        : isLight
          ? 'text-[#FFF4A3]'
          : isNiceSun
            ? 'text-[#FFD75E]'
            : isSatelliteKing
              ? 'text-[#9ED8FF]'
              : isMarsMonster
                ? 'text-[#FF9AC0]'
                : isDustChild
                  ? 'text-[#FFC98A]'
                  : isGanymedeCore
                    ? 'text-[#9AEBFF]'
                    : isGoldCircle
                      ? 'text-[#FFE066]'
                      : 'text-[#FFE066]';

  const borderColor = isPlayer
    ? 'rgba(124, 232, 224, 0.55)'
    : isNiceSun || isGoldCircle
      ? 'rgba(255, 206, 84, 0.85)'
      : isSatelliteKing || isGanymedeCore
        ? 'rgba(142, 212, 255, 0.78)'
        : isDustChild
          ? 'rgba(255, 173, 107, 0.85)'
          : isMarsMonster
            ? 'rgba(255, 118, 152, 0.78)'
            : isLight
              ? 'rgba(255, 240, 138, 0.72)'
              : isDiamond || isGuard
                ? node.speakerMood === 'panicked'
                  ? 'rgba(165, 232, 255, 0.85)'
                  : 'rgba(143, 219, 255, 0.45)'
                : node.speakerMood === 'panicked'
                  ? 'rgba(255, 195, 77, 0.78)'
                  : 'rgba(255, 255, 255, 0.16)';

  const moodLabel = isPlayer
    ? node.speakerMood === 'brave'
      ? 'Shouting bravely'
      : 'Speaking quietly'
    : node.speakerMood === 'brave'
      ? 'Standing fearless'
      : node.speakerMood === 'bully'
        ? 'Kicking dust rudely'
        : node.speakerMood === 'warm'
          ? 'Glowing warmly'
          : node.speakerMood === 'royal'
            ? 'Grateful and proud'
            : node.speakerMood === 'childish'
              ? 'Bouncing cheerfully'
              : node.speakerMood === 'panicked'
                ? isDiamond
                  ? 'Fizzing in panic'
                  : isMarsMonster
                    ? 'Running away scared'
                    : 'Trembling violently'
                : node.speakerMood === 'nervous'
                  ? isGoldCircle
                    ? 'Worried about his astronauts'
                    : 'Sweating nervously'
                  : node.speakerMood === 'flattered'
                    ? 'Briefly proud'
                    : node.speakerMood === 'surrender'
                      ? 'Giving up'
                      : 'Acting brave';

  const closeLabel =
    node.id === 'palace_unlocked'
      ? 'Enter Big Palace'
      : node.id === 'guards_open'
        ? 'Enter Palace'
        : node.id === 'light_moon_done'
          ? 'Explore Moonlit Maze'
          : node.id === 'nice_sun_wait'
            ? 'Stay in Sun Maze'
            : node.id === 'sat_king_revisit'
              ? 'Stay on Moon'
              : node.id === 'ganymede_core_win' || node.id === 'ganymede_core_gun_ready'
                ? 'Stay on Ganymede'
                : node.id === 'gold_circle_win'
                  ? 'Celebrate on Jupiter'
                  : 'Continue';

  const handleTapBox = () => {
    if (isTyping) {
      // Tap while typing -> skip instantly to full line
      setVisibleChars(node.line.length);
    } else if (node.autoNextNodeId) {
      // Tap when finished -> advance to next spoken line
      onAdvance();
    }
  };

  // Also allow Space or Enter to skip typing / advance
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        if (isTyping) {
          e.preventDefault();
          setVisibleChars(node.line.length);
        } else if (node.autoNextNodeId) {
          e.preventDefault();
          onAdvanceRef.current();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isTyping, node.line.length, node.autoNextNodeId]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-16 z-30 flex justify-center px-4">
      <div
        role="button"
        tabIndex={0}
        onClick={handleTapBox}
        className={`pointer-events-auto w-full max-w-2xl cursor-pointer rounded-2xl p-5 text-white shadow-2xl transition-colors ${
          isShivering ? 'animate-shiver' : ''
        }`}
        style={{
          backgroundColor: isPlayer
            ? 'rgba(18, 36, 46, 0.94)'
            : 'rgba(13, 22, 34, 0.95)',
          border: `1px solid ${borderColor}`,
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {isPlayer ? (
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-[#0F1F29]"
                style={{ backgroundColor: '#7CE8E0' }}
              >
                You
              </div>
            ) : isGuard ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#244D75] text-[#A5E8FF]">
                <Shield className="h-5 w-5" />
              </div>
            ) : isDiamond ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1C4D6E] text-[#C8F7FF]">
                <Diamond className="h-5 w-5" />
              </div>
            ) : isLight ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF099] text-[#4A3400]">
                <Sun className="h-5 w-5" />
              </div>
            ) : isNiceSun ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFD24C] text-[#4A2E00] shadow-md">
                <Sparkles className="h-5 w-5" />
              </div>
            ) : isSatelliteKing ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1C4D7A] text-[#9ED8FF] shadow-md">
                <Radio className="h-5 w-5" />
              </div>
            ) : isMarsMonster ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5A2444] text-[#FF9AC0] shadow-md">
                <Skull className="h-5 w-5" />
              </div>
            ) : isDustChild ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D96E38] text-[#FFF1DB] shadow-md">
                <Flame className="h-5 w-5" />
              </div>
            ) : isGanymedeCore ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#174E78] text-[#9AEBFF] shadow-md">
                <Gem className="h-5 w-5" />
              </div>
            ) : isGoldCircle ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFE066] text-[#4A2E00] shadow-md">
                <CircleDot className="h-5 w-5" />
              </div>
            ) : (
              <CoinIcon type="secret" size={40} />
            )}
            <div>
              <h3 className={`font-display text-lg font-bold leading-tight ${speakerColorClass}`}>
                {speakerName}
              </h3>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span>{moodLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{distanceMeters}m away</span>
              </div>
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="cursor-pointer rounded-lg px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10 hover:text-white"
          >
            Close
          </button>
        </div>

        {/* Typewriter line */}
        <p className="mt-4 min-h-[3.2rem] text-sm leading-relaxed text-slate-100 md:text-base">
          {shownText}
          {isTyping && (
            <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 bg-[#FFE066]" />
          )}
        </p>

        {/* Bottom row: choices once line completes, or tap-to-skip / tap-to-continue hint */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          {!isTyping && node.choices.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {node.choices.map((c) => (
                <button
                  key={c.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onChoose(c);
                  }}
                  className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 md:text-sm ${
                    c.triggerUnlockPalace ||
                    c.triggerClaim ||
                    c.triggerOpenGuards ||
                    c.triggerEnterSunPortal ||
                    c.triggerGrantMap ||
                    c.triggerGrantMarsMap ||
                    c.triggerGrantLaunchGun ||
                    c.triggerGrantJupiterMap
                      ? 'bg-[#FFE066] text-[#141E2B] hover:bg-[#FFEC99]'
                      : c.triggerTravelMars || c.triggerTravelJupiter
                        ? 'bg-[#FF8E5B] text-[#260E05] hover:bg-[#FFA980]'
                        : c.triggerGrantAstronautShirt || c.triggerTravelGanymede
                          ? 'bg-[#9AEBFF] text-[#0D2138] hover:bg-[#C2F4FF]'
                          : c.triggerAwakenMoon || c.triggerTravelMoon
                            ? 'bg-[#9BC2FF] text-[#0E1A36] hover:bg-[#B8D4FF]'
                            : c.triggerScareMarsMonsters || c.id === 'mars_shout_cowards'
                              ? 'bg-[#E85D4A] text-white hover:bg-[#F26E5B]'
                              : c.id.startsWith('come_with_me')
                                ? 'bg-[#7CE8E0] text-[#102029] hover:bg-[#9AF2EC]'
                                : c.id.startsWith('ask_end')
                                  ? 'bg-[#E85D4A] text-white hover:bg-[#F26E5B]'
                                  : 'bg-white/12 text-white hover:bg-white/20'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex w-full items-center justify-end">
              {!isTyping && !node.autoNextNodeId ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                  }}
                  className="cursor-pointer rounded-xl bg-[#FFE066] px-4 py-2 text-xs font-bold text-[#141E2B] hover:bg-[#FFEC99] md:text-sm"
                >
                  {closeLabel}
                </button>
              ) : (
                <span className="font-mono-num text-xs font-medium text-slate-300">
                  {isTyping ? 'Tap to skip' : 'Tap to continue'}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
