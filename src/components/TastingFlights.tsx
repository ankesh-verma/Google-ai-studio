import { useMemo, useState } from 'react';
import { Gift, Minus, Plus, X } from 'lucide-react';
import { FLIGHT_FLAVORS, TASTING_FLIGHTS } from '../data/catalog';
import type { TastingFlight } from '../types/store';
import { SafeImage } from './SafeImage';
import { ParallaxLayer } from './ScrollTransition';

interface TastingFlightsProps {
  onAddFlight: (flight: TastingFlight) => void;
  onAddCustomFlight: (size: 3 | 4, flavors: string[], price: number) => void;
}

const TESTER_BOX_CAPACITY = 4;

export function TastingFlights({ onAddFlight, onAddCustomFlight }: TastingFlightsProps) {
  // Ordered list of 100g jar slots (max 4 jars, allows picking any 4 types or repeating a favorite)
  const [selectedSlots, setSelectedSlots] = useState<string[]>([
    'mango-sliced',
    'kathal-jackfruit',
    'red-chilli-schezwan',
    'ole-ginger-green-chili',
  ]);
  const [showCorporate, setShowCorporate] = useState(false);
  const [corpName, setCorpName] = useState('');
  const [corpEmail, setCorpEmail] = useState('');
  const [corpCount, setCorpCount] = useState('25 boxes');
  const [corpSubmitted, setCorpSubmitted] = useState(false);
  const [corpError, setCorpError] = useState('');

  const addFlavorSlot = (id: string) => {
    setSelectedSlots((prev) => {
      if (prev.length >= TESTER_BOX_CAPACITY) return prev;
      return [...prev, id];
    });
  };

  const removeOneFlavorSlot = (id: string) => {
    setSelectedSlots((prev) => {
      const idx = prev.lastIndexOf(id);
      if (idx === -1) return prev;
      return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
    });
  };

  const removeSlotAtIndex = (index: number) => {
    setSelectedSlots((prev) => prev.filter((_, i) => i !== index));
  };

  const countsByFlavor = useMemo(() => {
    const counts: Record<string, number> = {};
    selectedSlots.forEach((id) => {
      counts[id] = (counts[id] ?? 0) + 1;
    });
    return counts;
  }, [selectedSlots]);

  const itemizedSelection = useMemo(() => {
    return Object.entries(countsByFlavor).map(([id, qty]) => {
      const flavor = FLIGHT_FLAVORS.find((f) => f.id === id)!;
      return {
        flavor,
        qty,
        lineTotal: flavor.pricePer100g * qty,
      };
    });
  }, [countsByFlavor]);

  const totalPrice = useMemo(
    () => itemizedSelection.reduce((sum, entry) => sum + entry.lineTotal, 0),
    [itemizedSelection],
  );

  const isBoxFull = selectedSlots.length === TESTER_BOX_CAPACITY;
  const slotsRemaining = TESTER_BOX_CAPACITY - selectedSlots.length;

  const handleBuildSubmit = () => {
    if (!isBoxFull) return;
    const summaryLabels = itemizedSelection.map(({ flavor, qty }) =>
      qty > 1 ? `${qty}× ${flavor.name} (100g)` : `${flavor.name} (100g)`,
    );
    onAddCustomFlight(4, summaryLabels, totalPrice);
  };

  const handleCorporateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!corpName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(corpEmail.trim())) {
      setCorpError('Enter your name and a valid work email.');
      return;
    }
    setCorpError('');
    setCorpSubmitted(true);
  };

  return (
    <section
      id="flights"
      className="bg-[#F0EEE9] border-y border-[#E2DFD8] py-16 sm:py-24"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E2DFD8]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#5C5852] mb-2">
              Tasting flights · Housewarming &amp; festive boxes
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1A1918]">
              Mini samplers &amp; keepsake gifting
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#5C5852]">
              New to Picklebox or gifting friends in Pune? Start with 100g mini glass jars packed
              in rigid forest-green boxes for housewarmings, Diwali, and team gifting.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowCorporate((v) => !v);
              setCorpSubmitted(false);
            }}
            className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2.5 text-sm font-medium text-[#1A1918] bg-white border border-[#E2DFD8] hover:border-[#1A1918] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Gift className="w-4 h-4 text-[#1F3A2C]" strokeWidth={1.75} />
            <span>{showCorporate ? 'Hide bulk inquiry' : 'Corporate & Diwali bulk'}</span>
          </button>
        </div>

        {/* Optional Bulk / Corporate Gifting Inquiry Panel */}
        {showCorporate && (
          <div className="mt-8 bg-white border border-[#E2DFD8] p-6 sm:p-8">
            {corpSubmitted ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#1F3A2C]">
                    Gifting inquiry saved for {corpName}
                  </p>
                  <p className="text-sm text-[#5C5852] mt-1">
                    We will send custom sleeve options and volume pricing for {corpCount} to{' '}
                    {corpEmail}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCorporate(false)}
                  className="px-4 py-2 text-xs font-medium text-[#1A1918] border border-[#E2DFD8] rounded-sm whitespace-nowrap cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleCorporateSubmit}
                className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
                noValidate
              >
                <div className="md:col-span-3">
                  <label
                    htmlFor="corp-name"
                    className="block text-xs font-medium text-[#5C5852] mb-1.5"
                  >
                    Name / Company
                  </label>
                  <input
                    id="corp-name"
                    type="text"
                    value={corpName}
                    onChange={(e) => setCorpName(e.target.value)}
                    placeholder="Ananya Kulkarni"
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-[#E2DFD8] bg-[#F8F7F4] rounded-sm focus:outline-none focus:border-[#1F3A2C]"
                  />
                </div>
                <div className="md:col-span-4">
                  <label
                    htmlFor="corp-email"
                    className="block text-xs font-medium text-[#5C5852] mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="corp-email"
                    type="email"
                    value={corpEmail}
                    onChange={(e) => setCorpEmail(e.target.value)}
                    placeholder="team@company.in"
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-[#E2DFD8] bg-[#F8F7F4] rounded-sm focus:outline-none focus:border-[#1F3A2C]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label
                    htmlFor="corp-count"
                    className="block text-xs font-medium text-[#5C5852] mb-1.5"
                  >
                    Box count
                  </label>
                  <select
                    id="corp-count"
                    value={corpCount}
                    onChange={(e) => setCorpCount(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 text-sm border border-[#E2DFD8] bg-[#F8F7F4] rounded-sm focus:outline-none focus:border-[#1F3A2C]"
                  >
                    <option>15 boxes</option>
                    <option>25 boxes</option>
                    <option>50 boxes</option>
                    <option>100+ boxes</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <button
                    type="submit"
                    className="w-full min-h-[42px] px-4 py-2 text-sm font-medium text-[#F8F7F4] bg-[#1F3A2C] hover:bg-[#162B20] transition-colors rounded-sm whitespace-nowrap cursor-pointer"
                  >
                    Request Box Quote
                  </button>
                </div>
                {corpError && (
                  <p className="md:col-span-12 text-xs font-medium text-[#8F2D1E]" role="alert">
                    {corpError}
                  </p>
                )}
              </form>
            )}
          </div>
        )}

        {/* Curated Flight Cards */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {TASTING_FLIGHTS.map((flight) => (
            <article
              key={flight.id}
              className="flex flex-col bg-white border border-[#E2DFD8] h-full"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#F0EEE9]">
                <ParallaxLayer rangeY={24} scale={1.12} className="w-full h-full">
                  <SafeImage
                    src={flight.image}
                    alt={flight.name}
                    fallbackTitle={flight.name}
                    className="w-full h-full object-cover"
                  />
                </ParallaxLayer>
              </div>
              <div className="p-6 sm:p-7 flex flex-col flex-1">
                <div className="text-xs text-[#5C5852] mb-2">
                  {flight.occasion} · {flight.jarSize}
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-2xl font-medium text-[#1A1918]">
                    {flight.name}
                  </h3>
                  <div className="flex items-baseline gap-2 tabular-nums shrink-0">
                    <span className="text-xs text-[#5C5852] line-through">
                      ₹{flight.compareAtPrice}
                    </span>
                    <span className="text-lg font-semibold text-[#1A1918]">
                      ₹{flight.price}
                    </span>
                  </div>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5C5852]">
                  {flight.subtitle}
                </p>
                <p className="mt-3 text-xs text-[#1A1918]">
                  Includes: {flight.includedFlavors.join(' · ')}
                </p>
                <div className="mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => onAddFlight(flight)}
                    className="w-full py-2.5 px-4 text-sm font-medium text-[#F8F7F4] bg-[#1F3A2C] hover:bg-[#162B20] transition-colors rounded-sm cursor-pointer"
                  >
                    Add {flight.jarCount}-Jar Box · ₹{flight.price}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Interactive Tester Pickle Box (4 × 100g) */}
        <div
          id="tester-box"
          className="mt-10 bg-white border border-[#E2DFD8] p-6 sm:p-8 lg:p-10"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#E2DFD8]">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#1F3A2C] mb-2">
                Tester Pickle Box · Pick any 4 jars (100g each)
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#1A1918] leading-snug">
                Four mini jars. Zero commitment. Full spice drama.
              </h3>
              <p className="text-sm text-[#5C5852] mt-2 leading-relaxed">
                Why guess your favorite when you can taste four? Build a custom 400g sampler
                from any of our six house pickles — your box total updates live from the exact
                100g jars you pick.
              </p>
            </div>
            <div className="flex items-center gap-3 self-start lg:self-auto shrink-0">
              <span className="text-xs font-medium text-[#5C5852] tabular-nums">
                {selectedSlots.length} of {TESTER_BOX_CAPACITY} jars filled
              </span>
              {selectedSlots.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedSlots([])}
                  className="text-xs font-medium text-[#5C5852] hover:text-[#8F2D1E] underline underline-offset-4 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Clear box
                </button>
              )}
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: 6 Flavor Picker Cards with 100g prices and +/- controls */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {FLIGHT_FLAVORS.map((flavor) => {
                const qty = countsByFlavor[flavor.id] ?? 0;
                const isSelected = qty > 0;
                const canAddMore = !isBoxFull;

                return (
                  <div
                    key={flavor.id}
                    className={`flex items-center gap-3.5 p-3.5 border rounded-sm transition-colors ${
                      isSelected
                        ? 'border-[#1F3A2C] bg-[#1F3A2C]/[0.03]'
                        : 'border-[#E2DFD8] bg-white'
                    }`}
                  >
                    <div className="w-14 h-14 shrink-0 overflow-hidden bg-[#F0EEE9] border border-[#E2DFD8]">
                      <SafeImage
                        src={flavor.image}
                        alt={flavor.name}
                        fallbackTitle={flavor.localName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-[#1A1918] leading-snug">
                        {flavor.name}
                      </h4>
                      <p className="text-xs text-[#5C5852] mt-0.5 truncate">
                        {flavor.heat} · 100g jar
                      </p>
                      <p className="text-xs font-semibold text-[#1F3A2C] mt-1 tabular-nums">
                        ₹{flavor.pricePer100g}
                        <span className="font-normal text-[#5C5852]"> / 100g</span>
                      </p>
                    </div>

                    <div className="inline-flex items-center border border-[#E2DFD8] bg-white shrink-0">
                      <button
                        type="button"
                        onClick={() => removeOneFlavorSlot(flavor.id)}
                        disabled={qty === 0}
                        aria-label={`Remove one 100g ${flavor.name}`}
                        className="p-2 text-[#1A1918] hover:bg-[#F0EEE9] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums text-[#1A1918]">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => addFlavorSlot(flavor.id)}
                        disabled={!canAddMore}
                        aria-label={`Add one 100g ${flavor.name}`}
                        className="p-2 text-[#1A1918] hover:bg-[#F0EEE9] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: 4-Slot Box Tray & Live Price Breakdown */}
            <aside className="lg:col-span-4 bg-[#F8F7F4] border border-[#E2DFD8] p-5 sm:p-6">
              <p className="text-xs font-medium text-[#5C5852] mb-3">
                Your 4 × 100g Tester Box
              </p>

              {/* 4 visual slots */}
              <div className="grid grid-cols-2 gap-2.5">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const flavorId = selectedSlots[slotIdx];
                  const flavor = flavorId
                    ? FLIGHT_FLAVORS.find((f) => f.id === flavorId)
                    : null;

                  if (!flavor) {
                    return (
                      <div
                        key={slotIdx}
                        className="h-[68px] border border-dashed border-[#C9C4BA] bg-white/60 flex items-center justify-center px-2 text-center"
                      >
                        <span className="text-[11px] text-[#5C5852]">
                          Slot {slotIdx + 1} · Empty
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={`${flavor.id}-${slotIdx}`}
                      className="relative h-[68px] border border-[#E2DFD8] bg-white p-2 flex items-center gap-2"
                    >
                      <div className="w-10 h-10 shrink-0 overflow-hidden bg-[#F0EEE9]">
                        <SafeImage
                          src={flavor.image}
                          alt={flavor.name}
                          fallbackTitle={flavor.localName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 pr-3">
                        <p className="text-[11px] font-medium text-[#1A1918] leading-tight truncate">
                          {flavor.localName}
                        </p>
                        <p className="text-[11px] text-[#5C5852] tabular-nums mt-0.5">
                          ₹{flavor.pricePer100g}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSlotAtIndex(slotIdx)}
                        aria-label={`Remove ${flavor.name} from slot ${slotIdx + 1}`}
                        className="absolute top-1 right-1 p-0.5 text-[#5C5852] hover:text-[#8F2D1E] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Dynamic itemized price breakdown */}
              <div className="mt-5 pt-4 border-t border-[#E2DFD8] space-y-2 text-xs">
                {itemizedSelection.length === 0 ? (
                  <p className="text-[#5C5852]">
                    Tap + on any pickle to fill your 4-jar tester box.
                  </p>
                ) : (
                  itemizedSelection.map(({ flavor, qty, lineTotal }) => (
                    <div
                      key={flavor.id}
                      className="flex items-center justify-between gap-2 text-[#5C5852]"
                    >
                      <span className="truncate">
                        {qty} × {flavor.name}
                      </span>
                      <span className="tabular-nums font-medium text-[#1A1918] shrink-0">
                        ₹{lineTotal}
                      </span>
                    </div>
                  ))
                )}
                <div className="flex items-center justify-between text-[#5C5852]">
                  <span>Forest-green tester box</span>
                  <span className="text-[#1F3A2C] font-medium">Free</span>
                </div>
                <div className="pt-2.5 border-t border-[#E2DFD8] flex items-baseline justify-between">
                  <span className="text-sm font-medium text-[#1A1918]">
                    Calculated box price
                  </span>
                  <span className="text-xl font-semibold text-[#1A1918] tabular-nums">
                    ₹{totalPrice}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={!isBoxFull}
                onClick={handleBuildSubmit}
                className="mt-5 w-full py-2.5 px-4 text-sm font-medium text-[#F8F7F4] bg-[#1F3A2C] hover:bg-[#162B20] disabled:opacity-45 disabled:cursor-not-allowed transition-colors rounded-sm whitespace-nowrap cursor-pointer"
              >
                {isBoxFull
                  ? `Add Tester Box · ₹${totalPrice}`
                  : `Pick ${slotsRemaining} more ${slotsRemaining === 1 ? 'jar' : 'jars'} (100g)`}
              </button>
              <p className="mt-2.5 text-[11px] text-[#5C5852] text-center">
                400g total · Taste all four, then supersize your favorite.
              </p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
