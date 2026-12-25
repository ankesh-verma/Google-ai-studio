interface MandalaLogoProps {
  size?: number;
  variant?: 'default' | 'light';
  className?: string;
}

const PETAL_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const INNER_ANGLES = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];

export function MandalaLogo({
  size = 30,
  variant = 'default',
  className = '',
}: MandalaLogoProps) {
  const isLight = variant === 'light';
  const primary = isLight ? '#F5B727' : '#B81D4E';
  const secondary = isLight ? '#FFF6E5' : '#D97706';
  const accent = isLight ? '#5EEAD4' : '#0A6E6E';
  const coreBg = isLight ? '#5A102A' : '#FFF6E5';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Outer hairline ring */}
      <circle cx="32" cy="32" r="29" stroke={secondary} strokeWidth="1.35" opacity="0.7" />

      {/* 8 outer lotus petals in Royal Crimson / Marigold */}
      <g stroke={primary} strokeWidth="1.5" strokeLinejoin="round">
        {PETAL_ANGLES.map((angle) => (
          <path
            key={`outer-${angle}`}
            d="M32 6C36.8 12.2 38.2 18.8 32 24.5C25.8 18.8 27.2 12.2 32 6Z"
            fill={primary}
            fillOpacity={isLight ? '0.28' : '0.18'}
            transform={`rotate(${angle} 32 32)`}
          />
        ))}
      </g>

      {/* 8 alternating inner peacock-teal / marigold diamond petals */}
      <g stroke={accent} strokeWidth="1.25" strokeLinejoin="round">
        {INNER_ANGLES.map((angle) => (
          <path
            key={`inner-${angle}`}
            d="M32 13C35 17.5 35.5 22 32 25.5C28.5 22 29 17.5 32 13Z"
            fill={accent}
            fillOpacity={isLight ? '0.32' : '0.22'}
            transform={`rotate(${angle} 32 32)`}
          />
        ))}
      </g>

      {/* Outer perimeter marigold dots */}
      <g fill={secondary}>
        {INNER_ANGLES.map((angle) => (
          <circle
            key={`dot-${angle}`}
            cx="32"
            cy="7.5"
            r="1.6"
            transform={`rotate(${angle} 32 32)`}
          />
        ))}
      </g>

      {/* Inner sanctuary rings */}
      <circle cx="32" cy="32" r="10.5" fill={coreBg} stroke={primary} strokeWidth="1.75" />
      <circle cx="32" cy="32" r="6.2" stroke={secondary} strokeWidth="1.25" />

      {/* 8 micro rays inside core */}
      <g stroke={accent} strokeWidth="1.2" strokeLinecap="round">
        {PETAL_ANGLES.map((angle) => (
          <line
            key={`ray-${angle}`}
            x1="32"
            y1="23.2"
            x2="32"
            y2="25.6"
            transform={`rotate(${angle} 32 32)`}
          />
        ))}
      </g>

      {/* Central sindoor / gold seed */}
      <circle cx="32" cy="32" r="3" fill={primary} />
    </svg>
  );
}
