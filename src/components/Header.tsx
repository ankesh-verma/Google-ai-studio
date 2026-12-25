import { useEffect, useState } from 'react';
import {
  Mail,
  Menu,
  RotateCcw,
  ShoppingBag,
  X,
} from 'lucide-react';

interface HeaderProps {
  bagCount: number;
  appliedPromoCode: string | null;
  onOpenBag: () => void;
  onApplyRefillCode: () => void;
}

const MENU_LINKS = [
  { href: '#top', label: 'Home', hint: 'Top of page' },
  { href: '#drops', label: 'Seasonal Drops', hint: '6 house pickles & countdowns' },
  { href: '#tester-box', label: 'Tester Pickle Box', hint: 'Pick any 4 × 100g jars' },
  { href: '#flights', label: 'Tasting Flights & Gifting', hint: 'Mini samplers & festive boxes' },
  { href: '#pairings', label: 'Meal-Pairing Guides', hint: 'Quick table combos' },
  { href: '#pickup', label: 'Refills & Pune Pickup', hint: 'PCMC / Pune slots & jar credit' },
  { href: '#feedback', label: 'Feedback', hint: 'Rate a jar or share tasting notes' },
];

export function Header({
  bagCount,
  appliedPromoCode,
  onOpenBag,
  onApplyRefillCode,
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
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-[#E2DFD8]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Left: Hamburger options button + Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu options"
              aria-expanded={menuOpen}
              className="p-2 -ml-2 text-[#1A1918] hover:bg-[#F0EEE9] rounded-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A2C]"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
            <a
              href="#top"
              className="font-display text-2xl font-medium tracking-tight text-[#1A1918] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F3A2C]"
            >
              Picklebox
            </a>
          </div>

          {/* Center: Clean single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5852]"
          >
            <a
              href="#drops"
              className="hover:text-[#1A1918] hover:underline underline-offset-4 decoration-[#1F3A2C] transition-colors whitespace-nowrap shrink-0"
            >
              Drops
            </a>
            <a
              href="#flights"
              className="hover:text-[#1A1918] hover:underline underline-offset-4 decoration-[#1F3A2C] transition-colors whitespace-nowrap shrink-0"
            >
              Flights
            </a>
            <a
              href="#pairings"
              className="hover:text-[#1A1918] hover:underline underline-offset-4 decoration-[#1F3A2C] transition-colors whitespace-nowrap shrink-0"
            >
              Pairings
            </a>
            <a
              href="#pickup"
              className="hover:text-[#1A1918] hover:underline underline-offset-4 decoration-[#1F3A2C] transition-colors whitespace-nowrap shrink-0"
            >
              Pickup
            </a>
          </nav>

          {/* Right: Bag CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenBag}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#F8F7F4] bg-[#1F3A2C] hover:bg-[#162B20] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A2C]"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
              <span className="tabular-nums">Bag ({bagCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Left Options Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-start bg-[#1A1918]/45 backdrop-blur-[2px] animate-fade-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Picklebox menu options"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="w-full max-w-[320px] h-full bg-[#F8F7F4] border-r border-[#E2DFD8] flex flex-col justify-between animate-slide-in-left shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="px-6 h-16 border-b border-[#E2DFD8] bg-white flex items-center justify-between">
                <span className="font-display text-xl font-medium text-[#1A1918]">
                  Picklebox
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu options"
                  className="p-2 -mr-2 text-[#5C5852] hover:text-[#1A1918] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.75} />
                </button>
              </div>

              <nav aria-label="Storefront options" className="px-4 py-5">
                <p className="px-2 text-xs font-medium text-[#5C5852] mb-2">
                  Explore
                </p>
                <ul className="space-y-1">
                  {MENU_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="block px-3 py-2.5 rounded-sm hover:bg-white transition-colors group"
                      >
                        <span className="block text-sm font-medium text-[#1A1918] group-hover:text-[#1F3A2C]">
                          {link.label}
                        </span>
                        <span className="block text-xs text-[#5C5852] mt-0.5">
                          {link.hint}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 pt-5 border-t border-[#E2DFD8] space-y-2 px-1">
                  <p className="px-2 text-xs font-medium text-[#5C5852] mb-2">
                    Quick actions
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenBag();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium text-[#1A1918] bg-white border border-[#E2DFD8] hover:border-[#1A1918] rounded-sm transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-[#1F3A2C]" strokeWidth={1.75} />
                      <span>View Bag</span>
                    </span>
                    <span className="text-xs text-[#5C5852] tabular-nums">{bagCount}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onApplyRefillCode();
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium text-[#1A1918] bg-white border border-[#E2DFD8] hover:border-[#1A1918] rounded-sm transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <RotateCcw className="w-4 h-4 text-[#1F3A2C]" strokeWidth={1.75} />
                      <span>Apply REFILL10</span>
                    </span>
                    <span className="text-xs text-[#1F3A2C]">
                      {appliedPromoCode === 'REFILL10' ? 'Active' : '10% off'}
                    </span>
                  </button>
                </div>
              </nav>
            </div>

            <div className="px-6 py-5 border-t border-[#E2DFD8] bg-white">
              <a
                href="mailto:ankeshv.584@gmail.com?subject=Picklebox%20Inquiry"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1918] hover:text-[#1F3A2C] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#1F3A2C]" strokeWidth={1.75} />
                <span>ankeshv.584@gmail.com</span>
              </a>
              <p className="text-[11px] text-[#5C5852] mt-1">
                Pimpri-Chinchwad &amp; Pune · Weekend pickups
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
