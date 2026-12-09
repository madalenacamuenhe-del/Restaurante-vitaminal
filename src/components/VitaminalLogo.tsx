import { useManager } from '../context/ManagerContext';
import { OFFICIAL_ASSETS } from '../data/vitaminalData';
import { SafeImage } from './SafeImage';

interface VitaminalLogoProps {
  variant?: 'dark' | 'light';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function VitaminalLogo({
  variant = 'dark',
  showWordmark = true,
  size = 'md',
}: VitaminalLogoProps) {
  const { getOptionalPhotoUrl } = useManager();
  const logoUrl = getOptionalPhotoUrl('logo', OFFICIAL_ASSETS.logo);

  const iconSize = size === 'sm' ? 36 : size === 'lg' ? 52 : 42;
  const textColor =
    variant === 'light' ? 'text-white' : 'text-[var(--brand-primary-dark)]';
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      {logoUrl ? (
        <span
          style={{ width: iconSize, height: iconSize }}
          className="inline-flex shrink-0 overflow-hidden rounded-full border-2 border-[var(--brand-accent)] bg-white p-0.5 shadow-xs"
        >
          <SafeImage
            src={logoUrl}
            fallbackSrc={OFFICIAL_ASSETS.logo}
            alt="Logótipo oficial do restaurante Vitaminal"
            fallbackLabel="VL"
            className="h-full w-full rounded-full object-cover"
          />
        </span>
      ) : (
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 44 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <circle
            cx="22"
            cy="22"
            r="21"
            fill={variant === 'light' ? '#FFFFFF' : 'var(--brand-primary)'}
          />
          <text
            x="22"
            y="27"
            textAnchor="middle"
            fill={variant === 'light' ? 'var(--brand-primary)' : '#FFFFFF'}
            fontFamily="Outfit, sans-serif"
            fontWeight="700"
            fontSize="16"
          >
            VL
          </text>
        </svg>
      )}
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight ${textSize} ${textColor}`}
        >
          Vitaminal
        </span>
      )}
    </span>
  );
}
