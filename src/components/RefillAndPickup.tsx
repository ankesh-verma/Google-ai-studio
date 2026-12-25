import { useState } from 'react';
import { Check, Copy, MapPin, RotateCcw } from 'lucide-react';
import { PICKUP_HUBS } from '../data/catalog';
import { JharokhaDivider, LotusCornerFrame } from './IndianMotifs';

interface RefillAndPickupProps {
  appliedPromoCode: string | null;
  selectedPickupSlotId: string | null;
  completedOrderCount: number;
  onApplyPromoCode: (code: string) => void;
  onSelectPickupSlot: (slotId: string, summary: string) => void;
}

export function RefillAndPickup({
  appliedPromoCode,
  selectedPickupSlotId,
  completedOrderCount,
  onApplyPromoCode,
  onSelectPickupSlot,
}: RefillAndPickupProps) {
  const [activeHubId, setActiveHubId] = useState(PICKUP_HUBS[0].id);
  const [copiedCode, setCopiedCode] = useState(false);

  const activeHub = PICKUP_HUBS.find((h) => h.id === activeHubId) ?? PICKUP_HUBS[0];
  const isRefillApplied = appliedPromoCode === 'REFILL10';

  const handleCopyAndApply = () => {
    onApplyPromoCode('REFILL10');
    if (navigator.clipboard) {
      navigator.clipboard.writeText('REFILL10').catch(() => {});
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <section
      id="pickup"
      className="border-t border-[#DDA15E]/70 bg-[#FFFDFA] py-16 sm:py-24"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <JharokhaDivider label="Jar Credits · Refills & Pune Pickup" className="mb-10" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Refill & Repeat-Buyer Perks */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#B81D4E] mb-2">
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Refill &amp; repeat-buyer perks</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#26110E]">
              Return clean jars, save on your next batch
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#64382A]">
              Most of our regulars reorder every 45 days. Hand back a rinsed Picklebox glass jar
              during pickup for ₹40 credit, or use our returning-customer code at checkout.
            </p>

            {/* Heritage Refill Voucher card */}
            <div className="mt-8 p-7 bg-[#FFF6E5] indian-voucher">
              <LotusCornerFrame color="#B81D4E" size={14} />
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#64382A]">Repeat-buyer code</p>
                  <p className="text-xl font-semibold tracking-wide text-[#26110E] mt-0.5 tabular-nums">
                    REFILL10
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAndApply}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#FFF6E5] bg-[#B81D4E] hover:bg-[#92143B] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isRefillApplied || copiedCode ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={2} />
                      <span>Applied to bag</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" strokeWidth={1.75} />
                      <span>Apply 10% off</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-3 text-xs text-[#64382A]">
                10% off any refill jar or tasting box. Also valid on pickup orders alongside
                your ₹40 glass jar return credit.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-6 pt-6 border-t border-[#E4BA82]">
              <div>
                <p className="text-2xl font-semibold text-[#26110E] tabular-nums">₹40</p>
                <p className="text-xs text-[#64382A] mt-1">
                  Credit per returned 250g/300g glass jar
                </p>
              </div>
              <div>
                <p className="text-2xl font-semibold text-[#26110E] tabular-nums">
                  {completedOrderCount > 0 ? completedOrderCount : '60 days'}
                </p>
                <p className="text-xs text-[#64382A] mt-1">
                  {completedOrderCount > 0
                    ? 'Orders saved on this device'
                    : 'Reorder window for priority drops'}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Pimpri-Chinchwad / Pune Pickup Slot Selector */}
          <div className="lg:col-span-7 lg:pl-12 lg:border-l border-[#E4BA82]">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#B81D4E] mb-2">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Local pickup · Pimpri-Chinchwad &amp; Pune</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#26110E]">
              Skip delivery fees with weekend pickup
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#64382A]">
              Pick a neighborhood handoff slot below. We will reserve your jars at ₹0 delivery
              fee and send a reminder two hours before the window opens.
            </p>

            {/* Neighborhood selector tabs */}
            <div
              role="tablist"
              aria-label="Pickup neighborhoods"
              className="mt-6 flex flex-wrap gap-2"
            >
              {PICKUP_HUBS.map((hub) => {
                const isSelected = hub.id === activeHub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveHubId(hub.id)}
                    className={`px-4 py-2 text-sm font-medium rounded-sm border transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-[#B81D4E] border-[#B81D4E] text-[#FFF6E5]'
                        : 'bg-[#FFF6E5] border-[#E4BA82] text-[#26110E] hover:border-[#26110E]'
                    }`}
                  >
                    {hub.area}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 pt-5 border-t border-[#E4BA82]">
              <p className="text-sm font-medium text-[#26110E]">{activeHub.area}</p>
              <p className="text-xs text-[#64382A] mt-0.5">{activeHub.landmark}</p>

              <div className="mt-4 divide-y divide-[#E4BA82] border-y border-[#E4BA82]">
                {activeHub.slots.map((slot) => {
                  const isPicked = selectedPickupSlotId === slot.id;
                  const summary = `${activeHub.area} · ${slot.day}, ${slot.window}`;
                  return (
                    <div
                      key={slot.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#26110E]">
                          {slot.day} · {slot.window}
                        </p>
                        <p className="text-xs text-[#64382A] mt-0.5 tabular-nums">
                          {slot.spotsLeft} pickup spots remaining · Free handoff
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectPickupSlot(slot.id, summary)}
                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isPicked
                            ? 'bg-[#B81D4E] border-[#B81D4E] text-[#FFF6E5]'
                            : 'bg-[#FFFDFA] border-[#E4BA82] text-[#26110E] hover:border-[#26110E]'
                        }`}
                      >
                        {isPicked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                        <span>{isPicked ? 'Selected in bag' : 'Choose this slot'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
