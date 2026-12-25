import { useEffect, useState } from 'react';

interface CountdownProps {
  targetTimestamp: number;
  label: string;
}

function splitTime(msRemaining: number) {
  const clamped = Math.max(0, msRemaining);
  const totalSeconds = Math.floor(clamped / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    days,
    hours,
    minutes,
    seconds,
    isExpired: clamped === 0,
  };
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function Countdown({ targetTimestamp, label }: CountdownProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const { days, hours, minutes, seconds, isExpired } = splitTime(targetTimestamp - now);

  if (isExpired) {
    return (
      <div className="flex items-center justify-between py-2.5 border-y border-[#E2DFD8] text-xs">
        <span className="text-[#5C5852]">{label}</span>
        <span className="font-medium text-[#1A1918]">Closed for this run</span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 py-2.5 border-y border-[#E2DFD8] text-xs">
      <span className="text-[#5C5852] whitespace-nowrap truncate">{label}</span>
      <span
        className="font-semibold text-[#1A1918] tabular-nums tracking-tight whitespace-nowrap shrink-0"
        aria-live="off"
      >
        {days}d {pad(hours)}h {pad(minutes)}m {pad(seconds)}s
      </span>
    </div>
  );
}
