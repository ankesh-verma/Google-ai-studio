import { useEffect, useRef, type ReactNode } from 'react';

interface ScrollSectionProps {
  children: ReactNode;
  className?: string;
}

/**
 * Continuous bidirectional scroll transition wrapper.
 * Smoothly interpolates opacity, translateY, and subtle scale directly from
 * scroll position on every frame so both upcoming and previous sections glide
 * fluidly without abrupt threshold snaps.
 */
export function ScrollSection({ children, className = '' }: ScrollSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      el.style.opacity = '1';
      el.style.transform = 'none';
      return;
    }

    let rafId: number | null = null;
    let currentProgress = 0;
    let targetProgress = 0;
    let isLooping = false;

    // Normalized position: -1 (well below viewport), 0 (in focus), +1 (well above viewport)
    const computeTarget = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      if (rect.top > vh) {
        return -1;
      }
      if (rect.bottom < 0) {
        return 1;
      }

      // Fade/glide in smoothly across bottom 32% of viewport
      const enterStart = vh;
      const enterEnd = vh * 0.68;
      if (rect.top > enterEnd) {
        const t = (rect.top - enterEnd) / Math.max(1, enterStart - enterEnd);
        return -Math.min(1, Math.max(0, t));
      }

      // Fade/glide out gently across top 28% of viewport
      const exitStart = vh * 0.28;
      const exitEnd = -Math.min(rect.height * 0.15, 60);
      if (rect.bottom < exitStart) {
        const t = (exitStart - rect.bottom) / Math.max(1, exitStart - exitEnd);
        return Math.min(1, Math.max(0, t));
      }

      return 0;
    };

    const applyVisual = (p: number) => {
      const dist = Math.abs(p);
      // Ease curve keeps mid-screen crystal crisp (100% opacity, scale 1)
      const eased = dist * dist * (3 - 2 * dist);
      const opacity = 1 - eased * 0.34;
      const translateY = p < 0 ? eased * 32 : -eased * 22;
      const scale = 1 - eased * 0.018;

      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.002) {
        currentProgress = targetProgress;
        applyVisual(currentProgress);
        isLooping = false;
        rafId = null;
        return;
      }
      // Silky exponential lerp toward target scroll position
      currentProgress += diff * 0.14;
      applyVisual(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      targetProgress = computeTarget();
      if (!isLooping) {
        isLooping = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Snap initial visual immediately on mount so above-the-fold hero is crisp instantly
    currentProgress = computeTarget();
    targetProgress = currentProgress;
    applyVisual(currentProgress);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={ref} className={`will-change-[transform,opacity] ${className}`}>
      {children}
    </div>
  );
}

/**
 * Thin compositor-driven scroll progress indicator anchored beneath the sticky header.
 */
export function ScrollProgressRail() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId: number | null = null;
    let current = 0;
    let target = 0;
    let looping = false;

    const getTarget = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      return docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
    };

    const tick = () => {
      const bar = barRef.current;
      if (!bar) {
        looping = false;
        return;
      }
      const diff = target - current;
      if (Math.abs(diff) < 0.0005) {
        current = target;
        bar.style.transform = `scaleX(${current.toFixed(4)})`;
        looping = false;
        rafId = null;
        return;
      }
      current += diff * 0.18;
      bar.style.transform = `scaleX(${current.toFixed(4)})`;
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      target = getTarget();
      if (!looping) {
        looping = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    current = getTarget();
    target = current;
    if (barRef.current) {
      barRef.current.style.transform = `scaleX(${current.toFixed(4)})`;
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-16 left-0 right-0 z-40 h-[2px] bg-transparent pointer-events-none"
    >
      <div
        ref={barRef}
        className="h-full w-full bg-[#1F3A2C] origin-left will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

/**
 * Gentle GPU-accelerated parallax wrapper for hero media & text depth.
 */
export function HeroParallax({
  children,
  speed = 0.08,
  className = '',
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId: number | null = null;
    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let looping = false;

    const apply = (y: number) => {
      const el = ref.current;
      if (!el) return;
      const offset = Math.max(-44, Math.min(44, y * speed));
      const scale = speed > 0 ? 1 + Math.min(0.045, (y / 900) * 0.045) : 1;
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.25) {
        currentY = targetY;
        apply(currentY);
        looping = false;
        rafId = null;
        return;
      }
      currentY += diff * 0.14;
      apply(currentY);
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      targetY = window.scrollY;
      if (!looping) {
        looping = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    apply(currentY);
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [speed]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
