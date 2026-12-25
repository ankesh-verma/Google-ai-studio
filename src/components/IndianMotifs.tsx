import { MandalaLogo } from './MandalaLogo';

interface JharokhaDividerProps {
  label?: string;
  variant?: 'default' | 'light';
  className?: string;
}

/**
 * Centered lotus/mandala rule separating major sections of the Indian storefront template.
 */
export function JharokhaDivider({
  label,
  variant = 'default',
  className = '',
}: JharokhaDividerProps) {
  const isLight = variant === 'light';
  const lineColor = isLight ? 'bg-[#F5B727]/60' : 'bg-[#D97706]/65';
  const dotColor = isLight ? 'fill-[#5EEAD4]' : 'fill-[#B81D4E]';
  const textColor = isLight ? 'text-[#F5B727]' : 'text-[#B81D4E]';

  return (
    <div className={`flex items-center justify-center gap-3.5 ${className}`} aria-hidden={!label}>
      <span className={`h-px flex-1 max-w-[160px] ${lineColor}`} />
      <svg width="8" height="8" viewBox="0 0 8 8" className="shrink-0" aria-hidden="true">
        <polygon points="4,0 8,4 4,8 0,4" className={dotColor} />
      </svg>
      <MandalaLogo size={label ? 22 : 28} variant={isLight ? 'light' : 'default'} />
      {label && (
        <span className={`text-xs font-semibold tracking-wide whitespace-nowrap ${textColor}`}>
          {label}
        </span>
      )}
      <svg width="8" height="8" viewBox="0 0 8 8" className="shrink-0" aria-hidden="true">
        <polygon points="4,0 8,4 4,8 0,4" className={dotColor} />
      </svg>
      <span className={`h-px flex-1 max-w-[160px] ${lineColor}`} />
    </div>
  );
}

/**
 * Delicate Rajasthani brass corner flourishes placed on key heritage frames
 * (Tester Box tray, Hero frame, Refill voucher, Rasoi ledger, Feedback card).
 */
export function LotusCornerFrame({
  color = '#C47800',
  size = 18,
}: {
  color?: string;
  size?: number;
}) {
  const strokeProps = {
    stroke: color,
    strokeWidth: 1.4,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  const cornerSvg = (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M2 18V5C2 3.34 3.34 2 5 2H18" {...strokeProps} />
      <path d="M6 14V7.5C6 6.67 6.67 6 7.5 6H14" stroke={color} strokeWidth="1" fill="none" opacity="0.65" />
      <circle cx="4.5" cy="4.5" r="1.3" fill={color} />
    </svg>
  );

  return (
    <div className="pointer-events-none select-none" aria-hidden="true">
      <div className="absolute top-2 left-2">{cornerSvg}</div>
      <div className="absolute top-2 right-2 -scale-x-100">{cornerSvg}</div>
      <div className="absolute bottom-2 left-2 -scale-y-100">{cornerSvg}</div>
      <div className="absolute bottom-2 right-2 -scale-x-100 -scale-y-100">{cornerSvg}</div>
    </div>
  );
}
