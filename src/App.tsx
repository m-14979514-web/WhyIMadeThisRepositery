import { useEffect, useRef, useState } from 'react';
import { DialogueBox } from './components/DialogueBox';
import { Hotbar } from './components/Hotbar';
import { HudOverlay } from './components/HudOverlay';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { TitleOverlay } from './components/TitleOverlay';
import { VictoryOverlay } from './components/VictoryOverlay';
import { COIN_TYPES, TOTAL_HIDDEN_COINS } from './game/data';
import { CoinTypeId, GameSnapshot } from './game/types';
import { WorldEngine } from './game/world';

const emptyCounts = COIN_TYPES.reduce((acc, c) => {
  acc[c.id] = 0;
  return acc;
}, {} as Record<CoinTypeId, number>);

const initialSnapshot: GameSnapshot = {
  phase: 'title',
  collectedCount: 0,
  totalCoins: TOTAL_HIDDEN_COINS,
  countsByType: emptyCounts,
  credits: 0,
  upgrades: { jump: 0, dash: 0, magnet: 0, speed: 0, glide: 0, compass: 0 },
  ownedSkins: ['wayfarer'],
  equippedSkin: 'wayfarer',
  muted: false,
  invertY: false,
  altitude: 0,
  playerX: 0,
  playerZ: 0,
  playerYaw: 0,
  ascentProgress: 0,
  ascentRemaining: 10,
  dashCooldownRatio: 0,
  compassCooldownRatio: 0,
  attackCooldownRatio: 0,
  gunCooldownRatio: 0,
  distanceToTalkingCoin: 180,
  talkingCoinPanic: 0,
  nearTalkingCoin: false,
  dialogueOpen: false,
  currentDialogue: null,
  cloudBark: null,
  askedWhereEnd: false,
  palaceUnlocked: false,
  distanceToSecretCoin: 160,
  secretFound: false,
  inDiamondSky: false,
  guardsPassed: false,
  hasSunMap: false,
  moonAwakened: false,
  moonUnlocked: false,
  villainsDefeated: 0,
  villainsTotal: 3,
  villains: [],
  hasAstronautShirt: false,
  marsUnlocked: false,
  marsMonstersCleared: false,
  hasMarsMap: false,
  marsFoundKidIds: [],
  marsKidsTotal: 4,
  ganymedeUnlocked: false,
  ganymedeKeyIds: [],
  ganymedeKeysTotal: 3,
  ganymedeGateOpen: false,
  ganymedeCompleted: false,
  hasLaunchGun: false,
  jupiterUnlocked: false,
  hasJupiterMap: false,
  jupiterFoundAstronautIds: [],
  jupiterAstronautsTotal: 5,
  jupiterEvilKeysDefeated: 0,
  jupiterEvilKeys: [],
  jupiterCompleted: false,
  oxygenPercent: 100,
  oxygenShirtProtected: false,
  jumpDisabled: false,
  savedPhase: null,
  activeRealmTarget: null,
  toast: null,
  isGrounded: true,
  inWater: false,
  pointerLocked: false,
  playTimeSec: 0,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<WorldEngine | null>(null);
  const [snap, setSnap] = useState<GameSnapshot>(initialSnapshot);
  const [hotbarOpen, setHotbarOpen] = useState(true);
  const [shopOpen, setShopOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    if (!mountRef.current) return;
    const engine = new WorldEngine(mountRef.current, (next) => {
      setSnap(next);
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Tab' || e.code === 'KeyI') {
        e.preventDefault();
        setHotbarOpen((prev) => !prev);
      } else if (e.code === 'KeyB') {
        setShopOpen((prev) => !prev);
        setSettingsOpen(false);
      } else if (e.code === 'Escape') {
        setShopOpen(false);
        setSettingsOpen(false);
        engineRef.current?.closeDialogue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isPlaying =
    snap.phase === 'island' ||
    snap.phase === 'clouds' ||
    snap.phase === 'ascending' ||
    snap.phase === 'diamond_ascending' ||
    snap.phase === 'diamond' ||
    snap.phase === 'sun_ascending' ||
    snap.phase === 'sun_stage' ||
    snap.phase === 'moon_ascending' ||
    snap.phase === 'moon_stage' ||
    snap.phase === 'mars_ascending' ||
    snap.phase === 'mars_stage' ||
    snap.phase === 'ganymede_ascending' ||
    snap.phase === 'ganymede_stage' ||
    snap.phase === 'jupiter_ascending' ||
    snap.phase === 'jupiter_stage';

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#FFE28A]">
      {/* Dedicated isolated WebGL canvas container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Title Screen */}
      {snap.phase === 'title' && (
        <TitleOverlay
          hasProgress={snap.collectedCount > 0 || Boolean(snap.savedPhase)}
          savedPhase={snap.savedPhase}
          collectedCount={snap.collectedCount}
          totalCoins={snap.totalCoins}
          onStart={() => engineRef.current?.startGame()}
        />
      )}

      {/* Active Gameplay HUD */}
      {isPlaying && (
        <HudOverlay
          snap={snap}
          onOpenShop={() => {
            setShopOpen(true);
            setSettingsOpen(false);
          }}
          onOpenSettings={() => {
            setSettingsOpen(true);
            setShopOpen(false);
          }}
          onPulse={() => engineRef.current?.triggerCompassPulse()}
          onTalk={() => engineRef.current?.interactActiveTarget()}
          onToggleMoon={() => engineRef.current?.toggleMoon()}
          onAttack={() => engineRef.current?.triggerAttack()}
          onTravelMars={() => engineRef.current?.startMarsAscent()}
          onTravelGanymede={() => engineRef.current?.startGanymedeAscent()}
          onTravelJupiter={() => engineRef.current?.startJupiterAscent()}
        />
      )}

      {/* Toggleable Coin-Type Hotbar (always available during gameplay) */}
      {(snap.phase === 'island' ||
        snap.phase === 'clouds' ||
        snap.phase === 'diamond' ||
        snap.phase === 'sun_stage' ||
        snap.phase === 'moon_stage' ||
        snap.phase === 'mars_stage' ||
        snap.phase === 'ganymede_stage' ||
        snap.phase === 'jupiter_stage') &&
        !snap.dialogueOpen && (
        <Hotbar
          open={hotbarOpen}
          onToggle={() => setHotbarOpen((prev) => !prev)}
          countsByType={snap.countsByType}
          collectedCount={snap.collectedCount}
          totalCoins={snap.totalCoins}
        />
      )}

      {/* Talking Coin Dialogue */}
      {snap.dialogueOpen && snap.currentDialogue && (
        <DialogueBox
          node={snap.currentDialogue}
          distanceMeters={snap.distanceToTalkingCoin}
          panic={snap.talkingCoinPanic}
          onChoose={(choice) => engineRef.current?.chooseDialogue(choice)}
          onAdvance={() => engineRef.current?.advanceDialogue()}
          onTypeBlip={(speaker, panic) => engineRef.current?.playTypeBlip(speaker, panic)}
          onClose={() => engineRef.current?.closeDialogue()}
        />
      )}

      {/* Shop Modal */}
      {shopOpen && (
        <ShopModal
          credits={snap.credits}
          upgrades={snap.upgrades}
          ownedSkins={snap.ownedSkins}
          equippedSkin={snap.equippedSkin}
          onBuyUpgrade={(id) => engineRef.current?.buyUpgrade(id)}
          onSelectOrBuySkin={(id) => engineRef.current?.selectOrBuySkin(id)}
          onClose={() => setShopOpen(false)}
        />
      )}

      {/* Settings Modal */}
      {settingsOpen && (
        <SettingsModal
          phase={snap.phase}
          muted={snap.muted}
          invertY={snap.invertY}
          hasSunMap={snap.hasSunMap}
          moonUnlocked={snap.moonUnlocked}
          marsUnlocked={snap.marsUnlocked}
          ganymedeUnlocked={snap.ganymedeUnlocked}
          jupiterUnlocked={snap.jupiterUnlocked}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onToggleInvertY={() => engineRef.current?.toggleInvertY()}
          onWarpClouds={() => engineRef.current?.triggerCloudAscent()}
          onVisitSun={() => engineRef.current?.visitSunStage()}
          onVisitMoon={() => engineRef.current?.visitMoonStage()}
          onVisitMars={() => engineRef.current?.visitMarsStage()}
          onVisitGanymede={() => engineRef.current?.visitGanymedeStage()}
          onVisitJupiter={() => engineRef.current?.visitJupiterStage()}
          onReset={() => engineRef.current?.resetProgress()}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {/* Victory Finale */}
      {snap.phase === 'victory' && (
        <VictoryOverlay
          collectedCount={snap.collectedCount}
          totalCoins={snap.totalCoins}
          playTimeSec={snap.playTimeSec}
          onExploreDiamond={() => engineRef.current?.exploreDiamondSky()}
          onContinue={() => engineRef.current?.continueExploring()}
          onReset={() => engineRef.current?.resetProgress()}
        />
      )}
    </div>
  );
}
