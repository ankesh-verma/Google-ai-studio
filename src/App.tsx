import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { BagDrawer } from './components/BagDrawer';
import { FeedbackSection } from './components/FeedbackSection';
import { Header } from './components/Header';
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
    <div id="top" className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#1A1918]">
      <Header
        bagCount={bagCount}
        appliedPromoCode={appliedPromoCode}
        onOpenBag={() => setIsBagOpen(true)}
        onApplyRefillCode={() => handleApplyPromo('REFILL10')}
      />
      <ScrollProgressRail />

      <main className="flex-1 overflow-x-clip">
        {/* Editorial Split Hero */}
        <ScrollSection>
          <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <HeroParallax
                speed={-0.09}
                className="lg:col-span-6 flex flex-col justify-center py-4 lg:py-8"
              >
                <p className="text-xs font-medium text-[#5C5852] mb-3">
                  Pimpri-Chinchwad &amp; Pune · Small-batch home kitchen
                </p>
                <h1 className="font-display text-[clamp(2.4rem,4.5vw,3.75rem)] font-medium leading-[1.08] tracking-tight text-[#1A1918]">
                  Sun-cured homemade achar, sealed in small runs.
                </h1>
                <p className="mt-5 text-base leading-relaxed text-[#5C5852] max-w-[54ch]">
                  Family recipes pressed in wood-mill oil with zero artificial preservatives. Order
                  seasonal pre-order batches before they close, sample a 3-jar flight, or pick up
                  warm jars across Pune every weekend.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <a
                    href="#drops"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-[#F8F7F4] bg-[#1F3A2C] hover:bg-[#162B20] transition-colors rounded-sm whitespace-nowrap"
                  >
                    <span>Shop Seasonal Drops</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </a>
                  <a
                    href="#tester-box"
                    className="text-sm font-medium text-[#1A1918] underline underline-offset-4 decoration-[#E2DFD8] hover:decoration-[#1F3A2C] transition-colors whitespace-nowrap"
                  >
                    Build a tester box (4 × 100g)
                  </a>
                </div>
              </HeroParallax>

              <div className="lg:col-span-6 min-h-[300px] sm:min-h-[380px] overflow-hidden bg-[#F0EEE9] border border-[#E2DFD8]">
                <HeroParallax speed={0.14} className="w-full h-full">
                  <SafeImage
                    src={IMAGES.hero}
                    alt="Four glass jars of Picklebox homemade Indian pickles on limestone counter with brass tasting spoon"
                    fallbackTitle="Picklebox Seasonal Spread"
                    className="w-full h-full lg:h-full object-cover"
                  />
                </HeroParallax>
              </div>
            </div>

            {/* 4-column hairline info strip */}
            <div className="mt-10 sm:mt-14 pt-6 border-t border-[#E2DFD8] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div>
                <p className="text-sm font-semibold text-[#1A1918] tabular-nums">40–60 jars</p>
                <p className="text-xs text-[#5C5852] mt-1">
                  Capped per batch to avoid overproduction
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1A1918]">Zero preservatives</p>
                <p className="text-xs text-[#5C5852] mt-1">
                  Cold-pressed oil, rock salt &amp; sunlight
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1A1918]">3- &amp; 4-jar flights</p>
                <p className="text-xs text-[#5C5852] mt-1">
                  Mini 100g samplers &amp; festive gifting boxes
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1A1918]">₹0 Pune pickup</p>
                <p className="text-xs text-[#5C5852] mt-1">
                  Wakad, Pimple Saudagar, Baner &amp; Kothrud
                </p>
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

        {/* Customer Feedback */}
        <ScrollSection side="right">
          <FeedbackSection onNotify={showToast} />
        </ScrollSection>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E2DFD8] bg-[#F0EEE9] py-12">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-xl font-medium text-[#1A1918]">Picklebox</p>
            <p className="text-xs text-[#5C5852] mt-1">
              Homemade pickles from Pimple Saudagar, Pimpri-Chinchwad · Pune, Maharashtra
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#5C5852]">
            <a href="#drops" className="hover:text-[#1A1918] transition-colors">
              Seasonal Drops
            </a>
            <a href="#flights" className="hover:text-[#1A1918] transition-colors">
              Tasting Flights
            </a>
            <a href="#pairings" className="hover:text-[#1A1918] transition-colors">
              Meal Pairings
            </a>
            <a href="#pickup" className="hover:text-[#1A1918] transition-colors">
              Refills &amp; Pickup
            </a>
            <a href="#feedback" className="hover:text-[#1A1918] transition-colors">
              Feedback
            </a>
            <span className="text-[#5C5852]/70">© 2026 Picklebox</span>
          </div>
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

      {/* Right-corner Query Widget */}
      <QueryWidget onNotify={showToast} />

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A1918] text-[#F8F7F4] text-xs font-medium rounded-sm shadow-lg whitespace-nowrap"
        >
          <Check className="w-3.5 h-3.5 text-[#A7C9B5]" strokeWidth={2.5} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
