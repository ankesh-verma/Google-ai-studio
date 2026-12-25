import { useEffect, useRef, type ReactNode } from 'react';
import { MandalaLogo } from './MandalaLogo';

interface ScrollSectionProps {
  children: ReactNode;
  className?: string;
  side?: 'left' | 'right' | 'center';
}

/**
 * Continuous bidirectional scroll transition wrapper.
 * Smoothly interpolates opacity, horizontal/vertical slide, and subtle scale
 * directly from scroll position on every frame so both upcoming and previous
 * sections glide fluidly sideways and vertically without abrupt snaps.
 */
export function ScrollSection({
  children,
  className = '',
  side = 'center',
}: ScrollSectionProps) {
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

    const xSign = side === 'left' ? -1 : side === 'right' ? 1 : 0;

    const computeTarget = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      if (rect.top > vh) return -1;
      if (rect.bottom < 0) return 1;

      const enterStart = vh;
      const enterEnd = vh * 0.66;
      if (rect.top > enterEnd) {
        const t = (rect.top - enterEnd) / Math.max(1, enterStart - enterEnd);
        return -Math.min(1, Math.max(0, t));
      }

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
      const eased = dist * dist * (3 - 2 * dist);
      const opacity = 1 - eased * 0.34;
      const translateY = p < 0 ? eased * 24 : -eased * 18;
      const translateX = p < 0 ? xSign * eased * 44 : -xSign * eased * 32;
      const scale = 1 - eased * 0.016;

      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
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
  }, [side]);

  return (
    <div ref={ref} className={`will-change-[transform,opacity] ${className}`}>
      {children}
    </div>
  );
}

/**
 * Viewport-relative parallax layer for images and editorial elements anywhere on the page.
 * Shifts smoothly inside its container as the element travels across the viewport.
 */
export function ParallaxLayer({
  children,
  rangeY = 26,
  scale = 1.12,
  className = '',
}: {
  children: ReactNode;
  rangeY?: number;
  scale?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      el.style.transform = 'none';
      return;
    }

    let rafId: number | null = null;
    let currentOffset = 0;
    let targetOffset = 0;
    let looping = false;

    const computeOffset = () => {
      const parent = el.parentElement ?? el;
      const rect = parent.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // -1 when element center is at bottom edge, 0 at viewport center, +1 at top edge
      const center = rect.top + rect.height / 2;
      const normalized = (vh / 2 - center) / Math.max(1, vh / 2 + rect.height / 2);
      const clamped = Math.max(-1, Math.min(1, normalized));
      return clamped * rangeY;
    };

    const apply = (offsetY: number) => {
      el.style.transform = `translate3d(0, ${offsetY.toFixed(2)}px, 0) scale(${scale})`;
    };

    const tick = () => {
      const diff = targetOffset - currentOffset;
      if (Math.abs(diff) < 0.15) {
        currentOffset = targetOffset;
        apply(currentOffset);
        looping = false;
        rafId = null;
        return;
      }
      currentOffset += diff * 0.16;
      apply(currentOffset);
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      targetOffset = computeOffset();
      if (!looping) {
        looping = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    currentOffset = computeOffset();
    targetOffset = currentOffset;
    apply(currentOffset);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [rangeY, scale]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * Full-bleed editorial parallax window with depth-separated photography and foreground copy.
 */
export function ParallaxBanner({
  imageSrc,
  imageAlt,
  kicker,
  headline,
  caption,
}: {
  imageSrc: string;
  imageAlt: string;
  kicker: string;
  headline: string;
  caption: string;
}) {
  return (
    <section
      aria-label={headline}
      className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px] overflow-hidden bg-[#26110E]"
    >
      <div className="rajasthan-trim absolute top-0 left-0 right-0 z-20" aria-hidden="true" />
      <div className="absolute inset-0">
        <ParallaxLayer rangeY={56} scale={1.22} className="w-full h-full">
          <img
            src={imageSrc}
            alt={imageAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </ParallaxLayer>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#4A0B24]/92 via-[#293D7A]/52 to-[#5A102A]/28"
      />
      <div className="relative z-10 h-full max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col justify-end pb-12 sm:pb-16">
        <ParallaxLayer rangeY={-18} scale={1} className="max-w-2xl">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <MandalaLogo size={24} variant="light" />
            <p className="text-xs font-semibold text-[#F5B727] tracking-wide">{kicker}</p>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold leading-[1.12] tracking-tight text-[#FFF6E5]">
            {headline}
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#FCEFD9]/95 max-w-[52ch]">
            {caption}
          </p>
        </ParallaxLayer>
      </div>
      <div className="rajasthan-trim absolute bottom-0 left-0 right-0 z-20" aria-hidden="true" />
    </section>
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
      className="fixed top-[70px] left-0 right-0 z-40 h-[3px] bg-transparent pointer-events-none"
    >
      <div
        ref={barRef}
        className="h-full w-full bg-gradient-to-r from-[#B81D4E] via-[#F5B727] to-[#0A6E6E] origin-left will-change-transform"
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
  speed = 0.12,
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
      const offset = Math.max(-72, Math.min(72, y * speed));
      const scale = speed > 0 ? 1.06 + Math.min(0.08, (y / 800) * 0.08) : 1;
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
