import { useCallback, useEffect, useRef, useState } from 'react';
import { Crosshair, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react';
import {
  GOLD_CIRCLE_POS,
  JUPITER_ASTRONAUTS,
  JUPITER_BOUNCE_PADS,
  JUPITER_PLATFORMS,
} from '../game/data';
import { EvilKeyHudInfo } from '../game/types';

interface JupiterMapProps {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  foundAstronautIds: number[];
  evilKeys: EvilKeyHudInfo[];
}

// World coordinate extents of the sprawling Jupiter archipelago
const MAP_MIN_X = -132;
const MAP_MAX_X = 132;
const MAP_MIN_Z = -180;
const MAP_MAX_Z = 68;
const WORLD_W = MAP_MAX_X - MAP_MIN_X; // 264
const WORLD_H = MAP_MAX_Z - MAP_MIN_Z; // 248

export function JupiterMap({
  playerX,
  playerZ,
  playerYaw,
  foundAstronautIds,
  evilKeys,
}: JupiterMapProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1.9);
  const dragRef = useRef<{ active: boolean; x: number; y: number; left: number; top: number }>({
    active: false,
    x: 0,
    y: 0,
    left: 0,
    top: 0,
  });

  const canvasW = Math.round(WORLD_W * zoom);
  const canvasH = Math.round(WORLD_H * zoom);

  const centerOnPlayer = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const px = (playerX - MAP_MIN_X) * zoom;
    const pz = (playerZ - MAP_MIN_Z) * zoom;
    el.scrollTo({
      left: Math.max(0, px - el.clientWidth / 2),
      top: Math.max(0, pz - el.clientHeight / 2),
      behavior: 'smooth',
    });
  }, [playerX, playerZ, zoom]);

  // Center once on mount so the player immediately sees the Round Gold Circle & nearby bridges
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const px = (playerX - MAP_MIN_X) * zoom;
    const pz = (playerZ - MAP_MIN_Z) * zoom;
    el.scrollLeft = Math.max(0, px - el.clientWidth / 2);
    el.scrollTop = Math.max(0, pz - el.clientHeight / 2);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      left: el.scrollLeft,
      top: el.scrollTop,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !dragRef.current.active) return;
    el.scrollLeft = dragRef.current.left - (e.clientX - dragRef.current.x);
    el.scrollTop = dragRef.current.top - (e.clientY - dragRef.current.y);
  };

  const stopDrag = () => {
    dragRef.current.active = false;
  };

  const arrowX = -Math.sin(playerYaw) * 8;
  const arrowZ = -Math.cos(playerYaw) * 8;

  return (
    <div
      className={`pointer-events-auto fixed z-30 rounded-2xl p-3 text-white shadow-2xl transition-all ${
        expanded
          ? 'bottom-20 left-4 right-4 max-w-2xl sm:right-auto sm:w-[540px]'
          : 'bottom-24 left-4 w-64 sm:w-72'
      }`}
      style={{
        backgroundColor: 'rgba(20, 14, 12, 0.9)',
        border: '1px solid rgba(255, 206, 102, 0.58)',
      }}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div>
          <div className="font-display text-xs font-bold uppercase tracking-wide text-[#FFE066]">
            Jupiter Astronaut Map
          </div>
          <div className="font-mono-num text-[10px] text-amber-100/80">
            Scroll / drag · {foundAstronautIds.length}/{JUPITER_ASTRONAUTS.length} found
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(1.1, Number((z - 0.35).toFixed(2))))}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-white/10 text-amber-100 hover:bg-white/20"
            title="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.min(3.2, Number((z + 0.35).toFixed(2))))}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-white/10 text-amber-100 hover:bg-white/20"
            title="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={centerOnPlayer}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-white/10 text-[#7CE8E0] hover:bg-white/20"
            title="Center on player"
          >
            <Crosshair className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-white/10 text-amber-100 hover:bg-white/20"
            title={expanded ? 'Shrink map' : 'Expand map'}
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Scrollable, draggable map screen */}
      <div
        ref={scrollRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stopDrag}
        onPointerLeave={stopDrag}
        className={`cursor-grab overflow-auto rounded-lg border border-amber-200/20 active:cursor-grabbing ${
          expanded ? 'h-72 sm:h-80' : 'h-40'
        }`}
        style={{ backgroundColor: '#3A1C12' }}
      >
        <svg
          viewBox={`${MAP_MIN_X} ${MAP_MIN_Z} ${WORLD_W} ${WORLD_H}`}
          width={canvasW}
          height={canvasH}
          className="block select-none"
        >
          {/* Swirling Jupiter atmosphere bands */}
          <rect x={MAP_MIN_X} y={-180} width={WORLD_W} height={42} fill="#4D2418" />
          <rect x={MAP_MIN_X} y={-138} width={WORLD_W} height={38} fill="#6E3520" />
          <rect x={MAP_MIN_X} y={-100} width={WORLD_W} height={40} fill="#8E482A" />
          <rect x={MAP_MIN_X} y={-60} width={WORLD_W} height={42} fill="#68301B" />
          <rect x={MAP_MIN_X} y={-18} width={WORLD_W} height={40} fill="#824024" />
          <rect x={MAP_MIN_X} y={22} width={WORLD_W} height={46} fill="#522618" />

          {/* Great Red Spot zone */}
          <ellipse cx={0} cy={-98} rx={26} ry={18} fill="#C74B32" opacity={0.48} />

          {/* All Jupiter platforms synced 1:1 with JUPITER_PLATFORMS */}
          {JUPITER_PLATFORMS.map((p, idx) => (
            <rect
              key={idx}
              x={p.x - p.w / 2}
              y={p.z - p.d / 2}
              width={p.w}
              height={p.d}
              rx={2}
              fill={p.yOffset >= 6 ? '#F5C46B' : p.yOffset > 0 ? '#E8AE68' : '#D9935B'}
              stroke="#FFE8B5"
              strokeWidth={0.9}
              opacity={0.92}
            />
          ))}

          {/* Bounce pads */}
          {JUPITER_BOUNCE_PADS.map((bp, idx) => (
            <circle key={idx} cx={bp.x} cy={bp.z} r={3.2} fill="#7CE8E0" stroke="#0F2A33" strokeWidth={0.8} />
          ))}

          {/* Round Gold Circle NPC */}
          <circle
            cx={GOLD_CIRCLE_POS.x}
            cy={GOLD_CIRCLE_POS.z}
            r={6.8}
            fill="#FFE066"
            opacity={0.3}
          />
          <circle
            cx={GOLD_CIRCLE_POS.x}
            cy={GOLD_CIRCLE_POS.z}
            r={4.2}
            fill="#FFE066"
            stroke="#3B2200"
            strokeWidth={1}
          />
          <text
            x={GOLD_CIRCLE_POS.x}
            y={GOLD_CIRCLE_POS.z + 9.5}
            textAnchor="middle"
            fontSize={5.8}
            fill="#FFE899"
            fontWeight="bold"
          >
            Gold Circle
          </text>

          {/* 5 Missing Astronauts with names & elevation tags */}
          {JUPITER_ASTRONAUTS.map((a) => {
            const found = foundAstronautIds.includes(a.id);
            return (
              <g key={a.id}>
                {!found && (
                  <circle cx={a.x} cy={a.z} r={8.5} fill={a.suitColor} opacity={0.32} />
                )}
                <circle
                  cx={a.x}
                  cy={a.z}
                  r={4.6}
                  fill={found ? '#4ADE80' : a.suitColor}
                  stroke="#FFFFFF"
                  strokeWidth={1.1}
                />
                <text
                  x={a.x}
                  y={a.z - 6.5}
                  textAnchor="middle"
                  fontSize={5.6}
                  fill={found ? '#BBF7D0' : '#FFFFFF'}
                  fontWeight="bold"
                >
                  {a.name.replace('Astro ', '')}{a.yOffset > 0 ? ` +${a.yOffset}m` : ''}
                </text>
              </g>
            );
          })}

          {/* Live Chasing Evil Keys */}
          {evilKeys.map((ek) => (
            <g key={ek.id} transform={`translate(${ek.x}, ${ek.z})`}>
              <polygon points="0,-3.8 3.8,0 0,3.8 -3.8,0" fill="#FF3B66" stroke="#FFE066" strokeWidth={0.7} />
            </g>
          ))}

          {/* Live Player arrow */}
          <line
            x1={playerX}
            y1={playerZ}
            x2={playerX + arrowX}
            y2={playerZ + arrowZ}
            stroke="#7CE8E0"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <circle cx={playerX} cy={playerZ} r={4.2} fill="#3BF5E6" stroke="#0B1B24" strokeWidth={1.2} />
        </svg>
      </div>

      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-amber-100/85">
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-[#FFE066]" />
          Gold Circle
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-[#9AEBFF]" />
          Astronaut
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rotate-45 bg-[#FF3B66]" />
          Evil Key
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-[#7CE8E0]" />
          Bounce
        </span>
      </div>
    </div>
  );
}
