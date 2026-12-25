import { useEffect, useState } from 'react';
import {
  Mail,
  Menu,
  RotateCcw,
  ShoppingBag,
  X,
} from 'lucide-react';
import { MandalaLogo } from './MandalaLogo';

interface HeaderProps {
  bagCount: number;
  appliedPromoCode: string | null;
  onOpenBag: () => void;
  onApplyRefillCode: () => void;
  onOpenFeedback: () => void;
}

const MENU_LINKS = [
  { href: '#top', label: 'Home', hint: 'Top of page' },
  { href: '#drops', label: 'Seasonal Drops', hint: '6 house pickles & countdowns' },
  { href: '#tester-box', label: 'Tester Pickle Box', hint: 'Pick any 4 × 100g jars' },
  { href: '#flights', label: 'Tasting Flights & Gifting', hint: 'Mini samplers & festive boxes' },
  { href: '#pairings', label: 'Meal-Pairing Guides', hint: 'Quick table combos' },
  { href: '#pickup', label: 'Refills & Pune Pickup', hint: 'PCMC / Pune slots & jar credit' },
];

export function Header({
  bagCount,
  appliedPromoCode,
  onOpenBag,
  onApplyRefillCode,
  onOpenFeedback,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FFF6E5]/95 backdrop-blur-sm border-b border-[#DDA15E]/70">
        <div className="rajasthan-trim" aria-hidden="true" />
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Left: Hamburger options button + Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu options"
              aria-expanded={menuOpen}
              className="p-2 -ml-2 text-[#26110E] hover:bg-[#FBE6D6] rounded-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B81D4E]"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 font-display text-2xl font-semibold tracking-tight text-[#26110E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B81D4E]"
            >
              <MandalaLogo size={32} />
              <span>Picklebox</span>
            </a>
          </div>

          {/* Center: Clean single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64382A]"
          >
            <a
              href="#drops"
              className="hover:text-[#B81D4E] hover:underline underline-offset-4 decoration-[#D97706] transition-colors whitespace-nowrap shrink-0"
            >
              Drops
            </a>
            <a
              href="#flights"
              className="hover:text-[#B81D4E] hover:underline underline-offset-4 decoration-[#D97706] transition-colors whitespace-nowrap shrink-0"
            >
              Flights
            </a>
            <a
              href="#pairings"
              className="hover:text-[#B81D4E] hover:underline underline-offset-4 decoration-[#D97706] transition-colors whitespace-nowrap shrink-0"
            >
              Pairings
            </a>
            <a
              href="#pickup"
              className="hover:text-[#B81D4E] hover:underline underline-offset-4 decoration-[#D97706] transition-colors whitespace-nowrap shrink-0"
            >
              Pickup
            </a>
          </nav>

          {/* Right: Bag CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenBag}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#FFF6E5] bg-[#B81D4E] hover:bg-[#92143B] border border-[#92143B] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B81D4E]"
            >
              <ShoppingBag className="w-4 h-4 text-[#F5B727]" strokeWidth={1.75} />
              <span className="tabular-nums">Bag ({bagCount})</span>
            </button>
          </div>
        </div>
        <div
          className="indian-toran absolute top-full left-0 right-0"
          aria-hidden="true"
        />
      </header>

      {/* Slide-out Left Options Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-start bg-[#26110E]/45 backdrop-blur-[2px] animate-fade-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Picklebox menu options"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="w-full max-w-[320px] h-full bg-[#FFF6E5] border-r border-[#E4BA82] flex flex-col justify-between animate-slide-in-left shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="px-6 h-16 border-b border-[#E4BA82] bg-[#FFFDFA] flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-display text-xl font-medium text-[#26110E]">
                  <MandalaLogo size={24} />
                  <span>Picklebox</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu options"
                  className="p-2 -mr-2 text-[#64382A] hover:text-[#26110E] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.75} />
                </button>
              </div>

              <nav aria-label="Storefront options" className="px-4 py-5">
                <p className="px-2 text-xs font-medium text-[#64382A] mb-2">
                  Explore
                </p>
                <ul className="space-y-1">
                  {MENU_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="block px-3 py-2.5 rounded-sm hover:bg-[#FFFDFA] transition-colors group"
                      >
                        <span className="block text-sm font-medium text-[#26110E] group-hover:text-[#B81D4E]">
                          {link.label}
                        </span>
                        <span className="block text-xs text-[#64382A] mt-0.5">
                          {link.hint}
                        </span>
                      </a>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenFeedback();
                      }}
                      className="w-full text-left block px-3 py-2.5 rounded-sm hover:bg-[#FFFDFA] transition-colors group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B81D4E]"
                    >
                      <span className="block text-sm font-medium text-[#26110E] group-hover:text-[#B81D4E]">
                        Feedback
                      </span>
                      <span className="block text-xs text-[#64382A] mt-0.5">
                        Rate a jar or share tasting notes
                      </span>
                    </button>
                  </li>
                </ul>

                <div className="mt-6 pt-5 border-t border-[#E4BA82] space-y-2 px-1">
                  <p className="px-2 text-xs font-medium text-[#64382A] mb-2">
                    Quick actions
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenBag();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium text-[#26110E] bg-[#FFFDFA] border border-[#E4BA82] hover:border-[#26110E] rounded-sm transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-[#B81D4E]" strokeWidth={1.75} />
                      <span>View Bag</span>
                    </span>
                    <span className="text-xs text-[#64382A] tabular-nums">{bagCount}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onApplyRefillCode();
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium text-[#26110E] bg-[#FFFDFA] border border-[#E4BA82] hover:border-[#26110E] rounded-sm transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <RotateCcw className="w-4 h-4 text-[#B81D4E]" strokeWidth={1.75} />
                      <span>Apply REFILL10</span>
                    </span>
                    <span className="text-xs text-[#B81D4E]">
                      {appliedPromoCode === 'REFILL10' ? 'Active' : '10% off'}
                    </span>
                  </button>
                </div>
              </nav>
            </div>

            <div className="px-6 py-5 border-t border-[#E4BA82] bg-[#FFFDFA]">
              <a
                href="mailto:ankeshv.584@gmail.com?subject=Picklebox%20Inquiry"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#26110E] hover:text-[#B81D4E] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#B81D4E]" strokeWidth={1.75} />
                <span>ankeshv.584@gmail.com</span>
              </a>
              <p className="text-[11px] text-[#64382A] mt-1">
                Pimpri-Chinchwad &amp; Pune · Weekend pickups
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
