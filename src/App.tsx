import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { BagDrawer } from './components/BagDrawer';
import { FeedbackDrawer } from './components/FeedbackSection';
import { Header } from './components/Header';
import { JharokhaDivider, LotusCornerFrame } from './components/IndianMotifs';
import { MandalaLogo } from './components/MandalaLogo';
import { MealPairings } from './components/MealPairings';
import { QueryWidget } from './components/QueryWidget';
import { RefillAndPickup } from './components/RefillAndPickup';
import { SafeImage } from './components/SafeImage';
import {
  HeroParallax,
  ParallaxBanner,
  ScrollProgressRail,
  ScrollSection,
} from './components/ScrollTransition';
import { SeasonalDrops } from './components/SeasonalDrops';
import { TastingFlights } from './components/TastingFlights';
import { IMAGES, PROMO_CODES, SEASONAL_DROPS } from './data/catalog';
import type {
  CartItem,
  DropItem,
  MealPairing,
  SavedOrder,
  TastingFlight,
  WaitlistEntry,
} from './types/store';

const STORAGE_KEYS = {
  cart: 'picklebox_cart_v2',
  waitlist: 'picklebox_waitlist_v2',
  promo: 'picklebox_promo_v1',
  pickup: 'picklebox_pickup_v1',
  orders: 'picklebox_orders_v1',
  inventory: 'picklebox_inventory_v2',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, []));
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>(() =>
    readStorage(STORAGE_KEYS.waitlist, []),
  );
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(() =>
    readStorage(STORAGE_KEYS.promo, null),
  );
  const [pickupSelection, setPickupSelection] = useState<{
    slotId: string;
    summary: string;
  } | null>(() => readStorage(STORAGE_KEYS.pickup, null));
  const [orders, setOrders] = useState<SavedOrder[]>(() =>
    readStorage(STORAGE_KEYS.orders, []),
  );
  const [remainingById, setRemainingById] = useState<Record<string, number>>(() => {
    const defaults: Record<string, number> = {};
    SEASONAL_DROPS.forEach((drop) => {
      defaults[drop.id] = drop.remainingJars;
    });
    return readStorage(STORAGE_KEYS.inventory, defaults);
  });

  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Anchor countdown target timestamps once on boot so they tick reliably without drifting on re-render
  const targetTimestamps = useMemo(() => {
    const now = Date.now();
    const map: Record<string, number> = {};
    SEASONAL_DROPS.forEach((drop) => {
      map[drop.id] = now + drop.countdownHoursFromBoot * 3600 * 1000;
    });
    return map;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.waitlist, JSON.stringify(waitlist));
    } catch {
      // ignore storage errors
    }
  }, [waitlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.promo, JSON.stringify(appliedPromoCode));
    } catch {
      // ignore storage errors
    }
  }, [appliedPromoCode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.pickup, JSON.stringify(pickupSelection));
    } catch {
      // ignore storage errors
    }
  }, [pickupSelection]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(remainingById));
    } catch {
      // ignore storage errors
    }
  }, [remainingById]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const upsertCartItem = (incoming: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.key === incoming.key);
      if (existing) {
        return prev.map((item) =>
          item.key === incoming.key
            ? { ...item, quantity: item.quantity + incoming.quantity }
            : item,
        );
      }
      return [...prev, incoming];
    });
  };

  const handleAddDropToBag = (drop: DropItem) => {
    upsertCartItem({
      key: `drop:${drop.id}`,
      productId: drop.id,
      name: drop.name,
      variantLabel: `${drop.localName} · ${drop.weight}`,
      unitPrice: drop.price,
      quantity: 1,
      kind: 'drop',
      isPreOrder: drop.status === 'preorder',
      dispatchNote: drop.status === 'preorder' ? drop.dispatchNote : undefined,
      image: drop.image,
    });
    showToast(
      drop.status === 'preorder'
        ? `Reserved ${drop.name} pre-order jar`
        : `Added ${drop.name} to bag`,
    );
  };

  const handleAddFlight = (flight: TastingFlight) => {
    upsertCartItem({
      key: `flight:${flight.id}`,
      productId: flight.id,
      name: flight.name,
      variantLabel: flight.jarSize,
      unitPrice: flight.price,
      quantity: 1,
      kind: 'flight',
      image: flight.image,
    });
    showToast(`Added ${flight.name} to bag`);
  };

  const handleAddCustomFlight = (size: 3 | 4, flavors: string[], price: number) => {
    const key = `flight:tester-${size}:${[...flavors].sort().join('|')}`;
    upsertCartItem({
      key,
      productId: `tester-box-${size}`,
      name: `Tester Pickle Box (${size} × 100g)`,
      variantLabel: flavors.join(', '),
      unitPrice: price,
      quantity: 1,
      kind: 'flight',
    });
    showToast(`Added Tester Pickle Box (${size} × 100g)`);
    setIsBagOpen(true);
  };

  const handleAddPairingJar = (pairing: MealPairing) => {
    upsertCartItem({
      key: `pairing:${pairing.jarId}`,
      productId: pairing.jarId,
      name: pairing.pickleName,
      variantLabel: `Paired for ${pairing.dish} · ${pairing.jarWeight}`,
      unitPrice: pairing.jarPrice,
      quantity: 1,
      kind: 'pairing',
      image: pairing.image,
    });
    showToast(`Added ${pairing.pickleName} for ${pairing.dish}`);
  };

  const handleJoinWaitlist = (drop: DropItem, email: string, jarPreference: string) => {
    setWaitlist((prev) => {
      const normalized = email.toLowerCase();
      const existingIdx = prev.findIndex(
        (entry) => entry.dropId === drop.id && entry.email.toLowerCase() === normalized,
      );
      const updatedEntry: WaitlistEntry = {
        id: existingIdx >= 0 ? prev[existingIdx].id : `${drop.id}-${Date.now()}`,
        dropId: drop.id,
        dropName: drop.name,
        email,
        jarPreference,
        joinedAt: new Date().toISOString(),
      };
      if (existingIdx >= 0) {
        const clone = [...prev];
        clone[existingIdx] = updatedEntry;
        return clone;
      }
      return [updatedEntry, ...prev];
    });
    showToast(`Email alert saved for ${drop.name}`);
  };

  const handleRemoveWaitlist = (entryId: string) => {
    setWaitlist((prev) => prev.filter((item) => item.id !== entryId));
    showToast('Waitlist alert removed');
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleApplyPromo = (code: string | null): { ok: boolean; message: string } => {
    if (!code) {
      setAppliedPromoCode(null);
      return { ok: true, message: 'Promo code removed.' };
    }
    const found = PROMO_CODES.find((p) => p.code === code.toUpperCase());
    if (!found) {
      return {
        ok: false,
        message: 'Unknown code. Try REFILL10, FIRSTBOX, or DIWALI15.',
      };
    }
    setAppliedPromoCode(found.code);
    showToast(`Code ${found.code} applied (${found.discountPercent}% off)`);
    return { ok: true, message: `${found.label}.` };
  };

  const handleSelectPickupSlot = (slotId: string, summary: string) => {
    setPickupSelection({ slotId, summary });
    showToast(`Pickup slot saved: ${summary}`);
  };

  const handleCompleteOrder = (draft: Omit<SavedOrder, 'orderNumber' | 'placedAt'>) => {
    const orderNumber = `PB-${1042 + orders.length}`;
    const saved: SavedOrder = {
      ...draft,
      orderNumber,
      placedAt: new Date().toISOString(),
    };

    // Decrement remaining stock for purchased seasonal drop jars
    setRemainingById((prev) => {
      const next = { ...prev };
      draft.items.forEach((item) => {
        if (next[item.productId] !== undefined) {
          next[item.productId] = Math.max(0, next[item.productId] - item.quantity);
        }
      });
      return next;
    });

    setOrders((prev) => [saved, ...prev]);
    setCart([]);
    setAppliedPromoCode(null);
    showToast(`Order #${orderNumber} confirmed`);
  };

  const bagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FFF6E5] text-[#26110E]">
      <Header
        bagCount={bagCount}
        appliedPromoCode={appliedPromoCode}
        onOpenBag={() => setIsBagOpen(true)}
        onApplyRefillCode={() => handleApplyPromo('REFILL10')}
        onOpenFeedback={() => setIsFeedbackOpen(true)}
      />
      <ScrollProgressRail />

      <main className="flex-1 overflow-x-clip">
        {/* Indian Haveli Jharokha Arch Hero */}
        <ScrollSection>
          <section className="rajasthan-hero-wash border-b border-[#DDA15E]/65">
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 pb-12 sm:pt-16 sm:pb-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <HeroParallax
                  speed={-0.08}
                  className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left py-2 lg:py-6"
                >
                  <div className="inline-flex items-center justify-center lg:justify-start gap-2.5 text-xs font-semibold text-[#B81D4E] mb-4">
                    <span className="h-px w-8 bg-[#D97706]" aria-hidden="true" />
                    <span>Royal Rajasthani Craft · Pimpri-Chinchwad &amp; Pune</span>
                    <span className="h-px w-8 bg-[#D97706] lg:hidden" aria-hidden="true" />
                  </div>
                  <h1 className="font-display text-[clamp(2.5rem,4.7vw,3.95rem)] font-semibold leading-[1.06] tracking-tight text-[#26110E]">
                    Sun-cured homemade achar, sealed in small royal runs.
                  </h1>
                  <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#64382A] max-w-[54ch] mx-auto lg:mx-0">
                    Heritage family recipes pressed in wood-mill mustard oil with hand-pounded
                    Rajasthani-inspired spices and zero preservatives. Reserve seasonal batches
                    before they close, build a 4-jar tester dabba, or pick up warm glass jars
                    across Pune every weekend.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-5">
                    <a
                      href="#drops"
                      className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-medium text-[#FFF6E5] bg-[#B81D4E] hover:bg-[#92143B] border border-[#D97706]/60 transition-colors rounded-sm whitespace-nowrap shadow-xs"
                    >
                      <span>Shop Seasonal Drops</span>
                      <ArrowRight className="w-4 h-4 text-[#F5B727]" strokeWidth={1.75} />
                    </a>
                    <a
                      href="#tester-box"
                      className="text-sm font-semibold text-[#26110E] underline underline-offset-4 decoration-[#D97706] hover:text-[#B81D4E] hover:decoration-[#B81D4E] transition-colors whitespace-nowrap"
                    >
                      Build a tester box (4 × 100g)
                    </a>
                  </div>
                </HeroParallax>

                {/* Jharokha Arch Framed Hero Photography */}
                <div className="lg:col-span-5 flex justify-center lg:justify-end">
                  <div className="relative w-full max-w-[440px] p-2.5 bg-[#FFFDFA] border border-[#DDA15E] rounded-t-[220px] shadow-sm">
                    <div className="jharokha-arch overflow-hidden bg-[#FBE6D6] aspect-[4/5] w-full">
                      <HeroParallax speed={0.12} className="w-full h-full">
                        <SafeImage
                          src={IMAGES.hero}
                          alt="Four glass jars of Picklebox homemade Indian pickles on limestone counter with brass tasting spoon"
                          fallbackTitle="Picklebox Seasonal Spread"
                          className="w-full h-full object-cover"
                        />
                      </HeroParallax>
                    </div>
                    <div className="mt-2.5 py-2 border-t border-[#E4BA82] text-center">
                      <p className="font-display text-sm font-semibold text-[#B81D4E]">
                        Picklebox · Sun-Cured Heritage Achar
                      </p>
                    </div>
                    <div className="pointer-events-none select-none" aria-hidden="true">
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#FFF6E5] p-1 rounded-full border border-[#DDA15E]">
                        <MandalaLogo size={28} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-column Heritage Ledger Strip */}
              <div className="relative mt-12 sm:mt-16 py-7 px-5 sm:px-8 bg-[#FFFDFA] indian-frame grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                <LotusCornerFrame size={16} />
                <div>
                  <p className="font-display text-lg font-semibold text-[#B81D4E] tabular-nums">
                    40–60 jars
                  </p>
                  <p className="text-xs text-[#64382A] mt-1">
                    Capped per batch to avoid overproduction
                  </p>
                </div>
                <div className="lg:pl-6 lg:border-l lg:border-[#E4BA82]">
                  <p className="font-display text-lg font-semibold text-[#0A6E6E]">
                    Zero preservatives
                  </p>
                  <p className="text-xs text-[#64382A] mt-1">
                    Cold-pressed oil, rock salt &amp; sunlight
                  </p>
                </div>
                <div className="lg:pl-6 lg:border-l lg:border-[#E4BA82]">
                  <p className="font-display text-lg font-semibold text-[#D97706]">
                    3- &amp; 4-jar flights
                  </p>
                  <p className="text-xs text-[#64382A] mt-1">
                    Mini 100g samplers &amp; festive gifting boxes
                  </p>
                </div>
                <div className="lg:pl-6 lg:border-l lg:border-[#E4BA82]">
                  <p className="font-display text-lg font-semibold text-[#26110E]">
                    ₹0 Pune pickup
                  </p>
                  <p className="text-xs text-[#64382A] mt-1">
                    Wakad, Pimple Saudagar, Baner &amp; Kothrud
                  </p>
                </div>
              </div>
            </div>
          </section>
        </ScrollSection>

        {/* Seasonal & Pre-Order Drops */}
        <ScrollSection side="right">
          <SeasonalDrops
            drops={SEASONAL_DROPS}
            targetTimestamps={targetTimestamps}
            remainingById={remainingById}
            waitlist={waitlist}
            onAddDropToBag={handleAddDropToBag}
            onJoinWaitlist={handleJoinWaitlist}
            onRemoveWaitlist={handleRemoveWaitlist}
          />
        </ScrollSection>

        {/* Full-bleed Parallax Editorial Interlude */}
        <ParallaxBanner
          imageSrc={IMAGES.flightBox}
          imageAlt="Picklebox four-jar tasting box on limestone counter in morning sunlight"
          kicker="Pimpri-Chinchwad home kitchen · Sun-cured craft"
          headline="Slow spices, glass jars, zero shortcuts."
          caption="Every batch is hand-sliced, salted, and rested in natural sunlight before being sealed in reusable glass — built for everyday dal-rice bowls and thoughtful gifting."
        />

        {/* Tasting Flights & Festive Gifting */}
        <ScrollSection side="left">
          <TastingFlights
            onAddFlight={handleAddFlight}
            onAddCustomFlight={handleAddCustomFlight}
          />
        </ScrollSection>

        {/* Meal-Pairing Guides */}
        <ScrollSection side="right">
          <MealPairings onAddPairingJar={handleAddPairingJar} />
        </ScrollSection>

        {/* Refill Perks & PCMC / Pune Pickup */}
        <ScrollSection side="left">
          <RefillAndPickup
            appliedPromoCode={appliedPromoCode}
            selectedPickupSlotId={pickupSelection?.slotId ?? null}
            completedOrderCount={orders.length}
            onApplyPromoCode={(code) => {
              handleApplyPromo(code);
            }}
            onSelectPickupSlot={handleSelectPickupSlot}
          />
        </ScrollSection>
      </main>

      {/* Royal Rajasthani Haveli Footer */}
      <footer className="bg-[#5A102A] indian-jaali-dark text-[#FFF6E5]">
        <div className="rajasthan-trim" aria-hidden="true" />
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 text-center">
          <div className="inline-flex flex-col items-center">
            <MandalaLogo size={46} variant="light" />
            <p className="font-display text-3xl font-semibold text-[#FFF6E5] mt-3">
              Picklebox
            </p>
            <p className="text-xs font-medium text-[#F5B727] mt-1 tracking-wide">
              Small-Batch Homemade Indian Achar · Royal Jaipur Palette
            </p>
            <p className="text-xs text-[#FCEFD9]/85 mt-1.5">
              Pimple Saudagar, Pimpri-Chinchwad · Pune, Maharashtra
            </p>
          </div>

          <JharokhaDivider variant="light" className="my-8" />

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs font-medium text-[#FCEFD9]/90">
            <a href="#drops" className="hover:text-[#F5B727] transition-colors">
              Seasonal Drops
            </a>
            <span className="text-[#F5B727]/60" aria-hidden="true">
              ◆
            </span>
            <a href="#flights" className="hover:text-[#F5B727] transition-colors">
              Tasting Flights
            </a>
            <span className="text-[#F5B727]/60" aria-hidden="true">
              ◆
            </span>
            <a href="#pairings" className="hover:text-[#F5B727] transition-colors">
              Meal Pairings
            </a>
            <span className="text-[#F5B727]/60" aria-hidden="true">
              ◆
            </span>
            <a href="#pickup" className="hover:text-[#F5B727] transition-colors">
              Refills &amp; Pickup
            </a>
          </div>
          <p className="text-[11px] text-[#F5B727]/75 mt-6">
            © 2026 Picklebox · Made with sun, spice &amp; patience in Pune
          </p>
        </div>
      </footer>

      {/* Slide-Over Bag & Checkout Drawer */}
      <BagDrawer
        isOpen={isBagOpen}
        items={cart}
        appliedPromoCode={appliedPromoCode}
        selectedPickupSlotId={pickupSelection?.slotId ?? null}
        selectedPickupSummary={pickupSelection?.summary ?? null}
        lastOrder={orders[0] ?? null}
        onClose={() => setIsBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onApplyPromo={handleApplyPromo}
        onSelectPickup={handleSelectPickupSlot}
        onCompleteOrder={handleCompleteOrder}
      />

      {/* Slide-Over Feedback Drawer (opened exclusively from hamburger menu) */}
      <FeedbackDrawer
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        onNotify={showToast}
      />

      {/* Right-corner Query Widget */}
      <QueryWidget onNotify={showToast} />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2.5 bg-[#26110E] text-[#FFF6E5] text-xs font-medium rounded-sm shadow-lg whitespace-nowrap"
        >
          <Check className="w-3.5 h-3.5 text-[#F3C46B]" strokeWidth={2.5} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
