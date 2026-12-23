import { COIN_TYPE_MAP } from '../game/data';
import { CoinTypeId } from '../game/types';

interface CoinIconProps {
  type: CoinTypeId | 'secret';
  dimmed?: boolean;
  size?: number;
}

export function CoinIcon({ type, dimmed = false, size = 28 }: CoinIconProps) {
  const isSecret = type === 'secret';
  const def = isSecret ? null : COIN_TYPE_MAP[type];
  const fill = dimmed ? '#334155' : isSecret ? '#FFE066' : def!.color;
  const rim = dimmed ? '#64748B' : isSecret ? '#FFF8D6' : def!.rimColor;
  const core = dimmed ? '#1E293B' : isSecret ? '#9E1F2A' : def!.emissiveColor;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={dimmed ? 'opacity-65' : ''}
    >
      <circle cx="18" cy="18" r="15" fill={rim} />
      <circle cx="18" cy="18" r="12" fill={fill} />
      <circle cx="18" cy="18" r="9.2" stroke={core} strokeWidth="1.4" strokeOpacity={dimmed ? 0.5 : 0.45} />
      {type === 'sun_gold' && (
        <path d="M18 10L20.2 15.2L26 16L21.5 19.8L22.8 25.5L18 22.5L13.2 25.5L14.5 19.8L10 16L15.8 15.2L18 10Z" fill={rim} />
      )}
      {type === 'coral_sea' && (
        <path d="M18 10C13.5 14 12 18.5 18 25C24 18.5 22.5 14 18 10Z" fill={rim} />
      )}
      {type === 'moss_grove' && (
        <path d="M18 10L24 21H12L18 10Z" fill={rim} />
      )}
      {type === 'ember_forge' && (
        <path d="M18 9C21 14 23 16.5 22.5 21C22 24 20 26 18 26C16 26 14 24 13.5 21C13 17 15.5 14 18 9Z" fill={rim} />
      )}
      {type === 'driftwood' && (
        <path d="M18 10V25M12 15H24M13 21C14 23.5 22 23.5 23 21" stroke={rim} strokeWidth="2.2" strokeLinecap="round" />
      )}
      {type === 'crystal_prism' && (
        <path d="M18 9L24 18L18 27L12 18L18 9Z" fill={rim} />
      )}
      {type === 'gale_feather' && (
        <path d="M11 22C14 15 19 11 25 11C23 17 19 21 11 22Z" fill={rim} />
      )}
      {type === 'solar_crown' && (
        <path d="M11 23L12.5 14L18 18L23.5 14L25 23H11Z" fill={rim} />
      )}
      {isSecret && (
        <>
          <circle cx="14.5" cy="16.5" r="2" fill="#1E293B" />
          <circle cx="21.5" cy="16.5" r="2" fill="#1E293B" />
          <ellipse cx="18" cy="22" rx="3" ry="2.2" fill="#1E293B" />
        </>
      )}
    </svg>
  );
}
