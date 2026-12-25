export type DropStatus = 'open' | 'preorder' | 'waitlist';

export type HeatLevel = 'Sweet & Tangy' | 'Mild' | 'Medium' | 'Fiery';

export interface DropItem {
  id: string;
  batchCode: string;
  name: string;
  localName: string;
  season: string;
  status: DropStatus;
  price: number;
  weight: string;
  heat: HeatLevel;
  oil: string;
  description: string;
  tastingNote: string;
  totalJars: number;
  remainingJars: number;
  /** Offset from initial load in hours so countdowns remain live in preview */
  countdownHoursFromBoot: number;
  countdownLabel: string;
  dispatchNote: string;
  waitlistBaseCount: number;
  image: string;
  accentHex: string;
}

export interface FlightFlavor {
  id: string;
  name: string;
  localName: string;
  heat: HeatLevel;
  swatch: string;
  pricePer100g: number;
  image: string;
}

export interface TastingFlight {
  id: string;
  name: string;
  jarCount: 3 | 4;
  jarSize: string;
  price: number;
  compareAtPrice: number;
  subtitle: string;
  occasion: string;
  includedFlavors: string[];
  image: string;
}

export interface MealPairing {
  id: string;
  dish: string;
  dishNote: string;
  pickleName: string;
  jarId: string;
  jarPrice: number;
  jarWeight: string;
  heat: HeatLevel;
  whyItWorks: string;
  prepTime: string;
  image: string;
}

export interface PickupHub {
  id: string;
  area: string;
  landmark: string;
  slots: {
    id: string;
    day: string;
    window: string;
    spotsLeft: number;
  }[];
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  kind: 'drop' | 'flight' | 'pairing';
  isPreOrder?: boolean;
  dispatchNote?: string;
  image?: string;
}

export interface WaitlistEntry {
  id: string;
  dropId: string;
  dropName: string;
  email: string;
  jarPreference: string;
  joinedAt: string;
}

export interface PromoCode {
  code: string;
  discountPercent: number;
  flatOff?: number;
  label: string;
  minSubtotal: number;
}

export interface SavedOrder {
  orderNumber: string;
  placedAt: string;
  customerName: string;
  phone: string;
  fulfillment: 'delivery' | 'pickup';
  addressOrSlot: string;
  paymentMethod: 'upi';
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  promoApplied?: string;
}
