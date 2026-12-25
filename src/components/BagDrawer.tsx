import { useEffect, useState } from 'react';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';
import { PICKUP_HUBS, PROMO_CODES } from '../data/catalog';
import type { CartItem, SavedOrder } from '../types/store';

interface BagDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  appliedPromoCode: string | null;
  selectedPickupSlotId: string | null;
  selectedPickupSummary: string | null;
  lastOrder: SavedOrder | null;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onApplyPromo: (code: string | null) => { ok: boolean; message: string };
  onSelectPickup: (slotId: string, summary: string) => void;
  onCompleteOrder: (order: Omit<SavedOrder, 'orderNumber' | 'placedAt'>) => void;
}

const FREE_DELIVERY_THRESHOLD = 750;

export function BagDrawer({
  isOpen,
  items,
  appliedPromoCode,
  selectedPickupSlotId,
  selectedPickupSummary,
  lastOrder,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onApplyPromo,
  onSelectPickup,
  onCompleteOrder,
}: BagDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>(
    selectedPickupSlotId ? 'pickup' : 'delivery',
  );
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (selectedPickupSlotId) {
      setFulfillment('pickup');
    }
  }, [selectedPickupSlotId]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const promoObj = appliedPromoCode
    ? PROMO_CODES.find((p) => p.code === appliedPromoCode)
    : null;
  const discount =
    promoObj && subtotal >= promoObj.minSubtotal
      ? Math.round((subtotal * promoObj.discountPercent) / 100)
      : 0;
  const deliveryFee =
    fulfillment === 'pickup' || subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : 60;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onApplyPromo(promoInput.trim().toUpperCase());
    setPromoFeedback(res);
    if (res.ok) setPromoInput('');
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, ''))) {
      setFormError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (fulfillment === 'delivery' && (!address.trim() || !/^\d{6}$/.test(pincode.trim()))) {
      setFormError('Enter your delivery address and a 6-digit Pune/PCMC pincode.');
      return;
    }
    if (fulfillment === 'pickup' && !selectedPickupSummary) {
      const firstHub = PICKUP_HUBS[0];
      const firstSlot = firstHub.slots[0];
      onSelectPickup(firstSlot.id, `${firstHub.area} · ${firstSlot.day}, ${firstSlot.window}`);
    }

    setFormError('');
    const addressOrSlot =
      fulfillment === 'pickup'
        ? selectedPickupSummary || `${PICKUP_HUBS[0].area} · ${PICKUP_HUBS[0].slots[0].day}, ${PICKUP_HUBS[0].slots[0].window}`
        : `${address.trim()}, ${pincode.trim()}`;

    onCompleteOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      fulfillment,
      addressOrSlot,
      paymentMethod: 'upi',
      items: [...items],
      subtotal,
      discount,
      deliveryFee,
      total,
      promoApplied: promoObj ? promoObj.code : undefined,
    });
    setStep('confirmed');
  };

  const resetAndClose = () => {
    setStep('bag');
    setFormError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#26110E]/45 backdrop-blur-[2px] animate-fade-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-md bg-[#FFF6E5] h-full flex flex-col border-l border-[#E4BA82] animate-slide-in-right shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4BA82] bg-[#FFFDFA] flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-medium text-[#26110E]">
              {step === 'confirmed'
                ? 'Order confirmed'
                : step === 'checkout'
                  ? 'Checkout'
                  : 'Your Picklebox bag'}
            </h2>
            {step === 'bag' && (
              <p className="text-xs text-[#64382A] tabular-nums">
                {items.reduce((s, i) => s + i.quantity, 0)} items · Free Pune delivery over ₹
                {FREE_DELIVERY_THRESHOLD}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-2 text-[#64382A] hover:text-[#26110E] transition-colors cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div key={step} className="flex-1 overflow-y-auto overflow-x-hidden px-6 py-5 animate-step-slide">
          {step === 'confirmed' && lastOrder ? (
            <div className="space-y-5">
              <div className="p-5 bg-[#FFFDFA] border border-[#E4BA82]">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B81D4E] mb-2">
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                  <span>Order #{lastOrder.orderNumber}</span>
                </div>
                <p className="font-display text-2xl font-medium text-[#26110E]">
                  Thank you, {lastOrder.customerName}.
                </p>
                <p className="text-sm text-[#64382A] mt-2 leading-relaxed">
                  {lastOrder.fulfillment === 'pickup'
                    ? `Reserved for local pickup: ${lastOrder.addressOrSlot}.`
                    : `Preparing fresh dispatch to ${lastOrder.addressOrSlot}.`}
                </p>
                <p className="text-xs text-[#64382A] mt-2">
                  Payment: UPI upon confirmation · {lastOrder.phone}
                </p>
              </div>

              <div className="bg-[#FFFDFA] border border-[#E4BA82] divide-y divide-[#E4BA82]">
                {lastOrder.items.map((item) => (
                  <div
                    key={item.key}
                    className="px-4 py-3 flex items-center justify-between text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#26110E]">
                        {item.quantity} × {item.name}
                      </p>
                      <p className="text-xs text-[#64382A]">{item.variantLabel}</p>
                    </div>
                    <span className="tabular-nums font-medium text-[#26110E]">
                      ₹{item.unitPrice * item.quantity}
                    </span>
                  </div>
                ))}
                <div className="px-4 py-3 flex items-center justify-between text-sm font-semibold text-[#26110E] bg-[#FBE6D6]">
                  <span>Total paid / due</span>
                  <span className="tabular-nums">₹{lastOrder.total}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-2.5 px-4 text-sm font-medium text-[#FFF6E5] bg-[#B81D4E] hover:bg-[#92143B] transition-colors rounded-sm cursor-pointer"
              >
                Continue browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-xl text-[#26110E]">Your bag is empty</p>
              <p className="text-sm text-[#64382A] mt-2 max-w-xs mx-auto">
                Add a seasonal drop jar, build a 3-jar tasting flight, or tap a meal pairing to
                get started.
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="mt-6 px-5 py-2.5 text-sm font-medium text-[#FFF6E5] bg-[#B81D4E] hover:bg-[#92143B] transition-colors rounded-sm cursor-pointer"
              >
                Explore seasonal drops
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-6">
              {/* Item list */}
              <ul className="divide-y divide-[#E4BA82] border-y border-[#E4BA82] bg-[#FFFDFA]">
                {items.map((item) => (
                  <li key={item.key} className="p-4 flex gap-3.5">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium text-[#26110E] leading-snug">
                          {item.name}
                        </h3>
                        <span className="text-sm font-semibold text-[#26110E] tabular-nums shrink-0">
                          ₹{item.unitPrice * item.quantity}
                        </span>
                      </div>
                      <p className="text-xs text-[#64382A] mt-0.5">{item.variantLabel}</p>
                      {item.isPreOrder && item.dispatchNote && (
                        <p className="text-xs text-[#D97706] mt-1">{item.dispatchNote}</p>
                      )}
                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#E4BA82] bg-[#FFF6E5]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            className="p-1.5 text-[#26110E] hover:bg-[#FBE6D6] cursor-pointer"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-medium tabular-nums text-[#26110E]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            className="p-1.5 text-[#26110E] hover:bg-[#FBE6D6] cursor-pointer"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          className="p-1.5 text-[#64382A] hover:text-[#B52328] transition-colors cursor-pointer"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Fulfillment toggle */}
              <div>
                <p className="text-xs font-medium text-[#64382A] mb-2">Fulfillment</p>
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#FBE6D6] rounded-sm">
                  <button
                    type="button"
                    onClick={() => setFulfillment('delivery')}
                    className={`py-2 px-3 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                      fulfillment === 'delivery'
                        ? 'bg-[#FFFDFA] text-[#26110E] shadow-xs'
                        : 'text-[#64382A] hover:text-[#26110E]'
                    }`}
                  >
                    Home Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillment('pickup')}
                    className={`py-2 px-3 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                      fulfillment === 'pickup'
                        ? 'bg-[#FFFDFA] text-[#26110E] shadow-xs'
                        : 'text-[#64382A] hover:text-[#26110E]'
                    }`}
                  >
                    PCMC / Pune Pickup (₹0)
                  </button>
                </div>
                {fulfillment === 'pickup' && (
                  <p className="mt-2 text-xs text-[#B81D4E]">
                    {selectedPickupSummary
                      ? `Selected slot: ${selectedPickupSummary}`
                      : 'Default slot: Wakad · Friday, 5:30 PM – 8:00 PM'}
                  </p>
                )}
              </div>

              {/* Promo code input */}
              <div>
                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <label htmlFor="promo-code-input" className="sr-only">
                    Promo code
                  </label>
                  <input
                    id="promo-code-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (try REFILL10)"
                    className="flex-1 min-h-[40px] px-3 py-2 text-xs bg-[#FFFDFA] border border-[#E4BA82] rounded-sm focus:outline-none focus:border-[#B81D4E]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-medium text-[#26110E] border border-[#26110E] hover:bg-[#26110E] hover:text-white transition-colors rounded-sm whitespace-nowrap cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
                {appliedPromoCode && (
                  <div className="mt-2 flex items-center justify-between text-xs text-[#B81D4E]">
                    <span>Code {appliedPromoCode} applied</span>
                    <button
                      type="button"
                      onClick={() => {
                        onApplyPromo(null);
                        setPromoFeedback(null);
                      }}
                      className="text-[#64382A] hover:text-[#B52328] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
                {promoFeedback && (
                  <p
                    className={`mt-1.5 text-xs ${
                      promoFeedback.ok ? 'text-[#B81D4E]' : 'text-[#B52328]'
                    }`}
                  >
                    {promoFeedback.message}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <form id="picklebox-checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="text-xs font-medium text-[#64382A] hover:text-[#26110E] underline underline-offset-4 cursor-pointer"
              >
                Back to bag summary
              </button>

              <div>
                <label className="block text-xs font-medium text-[#26110E] mb-1">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Rohan Deshmukh"
                  className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-[#FFFDFA] border border-[#E4BA82] rounded-sm focus:outline-none focus:border-[#B81D4E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#26110E] mb-1">
                  Mobile number (WhatsApp updates)
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9822012345"
                  className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-[#FFFDFA] border border-[#E4BA82] rounded-sm focus:outline-none focus:border-[#B81D4E]"
                />
              </div>

              {fulfillment === 'delivery' ? (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#26110E] mb-1">
                      Delivery address
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Flat / Society, Street, Area"
                      className="w-full px-3.5 py-2 text-sm bg-[#FFFDFA] border border-[#E4BA82] rounded-sm focus:outline-none focus:border-[#B81D4E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#26110E] mb-1">
                      Pincode
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="411027"
                      className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-[#FFFDFA] border border-[#E4BA82] rounded-sm tabular-nums focus:outline-none focus:border-[#B81D4E]"
                    />
                  </div>
                </>
              ) : (
                <div className="p-4 bg-[#FFFDFA] border border-[#E4BA82]">
                  <p className="text-xs font-medium text-[#26110E]">Pickup window</p>
                  <p className="text-sm text-[#64382A] mt-1">
                    {selectedPickupSummary ||
                      `${PICKUP_HUBS[0].area} · ${PICKUP_HUBS[0].slots[0].day}, ${PICKUP_HUBS[0].slots[0].window}`}
                  </p>
                  <p className="text-xs text-[#B81D4E] mt-1.5">
                    Bring clean rinsed Picklebox jars for ₹40 instant credit at pickup.
                  </p>
                </div>
              )}

              <div className="p-3.5 bg-[#FFFDFA] border border-[#E4BA82]">
                <p className="text-xs font-medium text-[#26110E]">Payment method</p>
                <p className="text-xs text-[#64382A] mt-1">
                  Prepaid via UPI link shared on WhatsApp after order confirmation.
                </p>
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#B52328]" role="alert">
                  {formError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Footer totals & CTA */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="px-6 py-5 bg-[#FFFDFA] border-t border-[#E4BA82] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#64382A]">
                <span>Subtotal</span>
                <span className="tabular-nums">₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#B81D4E]">
                  <span>Discount ({appliedPromoCode})</span>
                  <span className="tabular-nums">−₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-[#64382A]">
                <span>{fulfillment === 'pickup' ? 'Local pickup' : 'Delivery'}</span>
                <span className="tabular-nums">
                  {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#26110E] pt-2 border-t border-[#E4BA82]">
                <span>Total</span>
                <span className="tabular-nums">₹{total}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 px-4 text-sm font-medium text-[#FFF6E5] bg-[#B81D4E] hover:bg-[#92143B] transition-colors rounded-sm cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="picklebox-checkout-form"
                className="w-full py-3 px-4 text-sm font-medium text-[#FFF6E5] bg-[#B81D4E] hover:bg-[#92143B] transition-colors rounded-sm cursor-pointer"
              >
                Place Order · ₹{total}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
