import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { MEAL_PAIRINGS } from '../data/catalog';
import type { MealPairing } from '../types/store';
import { JharokhaDivider, LotusCornerFrame } from './IndianMotifs';
import { SafeImage } from './SafeImage';

interface MealPairingsProps {
  onAddPairingJar: (pairing: MealPairing) => void;
}

export function MealPairings({ onAddPairingJar }: MealPairingsProps) {
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const handleAdd = (pairing: MealPairing) => {
    onAddPairingJar(pairing);
    setRecentlyAddedId(pairing.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === pairing.id ? null : curr));
    }, 1500);
  };

  return (
    <section id="pairings" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <JharokhaDivider label="Spice Kitchen · Meal-Pairing Guide" className="mb-4" />
        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#26110E]">
          What to spoon them on tonight
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#64382A]">
          Skip the guesswork. Here are our favorite everyday Indian table pairings — from
          tiffin theplas to late-night khichdi — with one-click jars.
        </p>
      </div>

      {/* Double-ruled Peacock Teal Rajasthani Menu Ledger */}
      <div className="relative bg-[#FFFDFA] rajasthan-teal-frame px-5 sm:px-9 py-2 sm:py-4">
        <LotusCornerFrame color="#0A6E6E" size={18} />
        <div className="divide-y divide-[#E4BA82]">
          {MEAL_PAIRINGS.map((pairing, idx) => {
            const isAdded = recentlyAddedId === pairing.id;
            return (
              <article
                key={pairing.id}
                className="py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
              >
                {/* Index & Arched Photo thumbnail */}
                <div className="md:col-span-3 flex items-center gap-4">
                  <span className="font-display text-lg font-semibold text-[#B81D4E] tabular-nums w-7 shrink-0">
                    0{idx + 1}.
                  </span>
                  <div className="w-24 h-20 shrink-0 p-1 bg-[#FFF6E5] rounded-t-[48px] border border-[#DDA15E]">
                    <div className="w-full h-full overflow-hidden rounded-t-[42px] bg-[#FBE6D6]">
                      <SafeImage
                        src={pairing.image}
                        alt={`${pairing.pickleName} paired with ${pairing.dish}`}
                        fallbackTitle={pairing.pickleName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Pairing combo prose */}
                <div className="md:col-span-6">
                  <div className="text-xs font-medium text-[#D97706] mb-1">
                    {pairing.prepTime} · {pairing.heat} · {pairing.jarWeight}
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#26110E] leading-snug">
                    {pairing.dish}{' '}
                    <span className="text-[#B81D4E] font-normal">+</span>{' '}
                    {pairing.pickleName}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#64382A] max-w-[60ch]">
                    {pairing.whyItWorks}
                  </p>
                </div>

                {/* One-click Add Jar button */}
                <div className="md:col-span-3 flex md:justify-end">
                  <button
                    type="button"
                    onClick={() => handleAdd(pairing)}
                    className={`inline-flex items-center justify-center gap-2 min-w-[168px] px-4 py-2.5 text-sm font-medium rounded-sm border transition-colors whitespace-nowrap cursor-pointer ${
                      isAdded
                        ? 'bg-[#0A6E6E] border-[#0A6E6E] text-[#FFF6E5]'
                        : 'bg-[#FFF6E5] border-[#B81D4E] text-[#B81D4E] hover:bg-[#B81D4E] hover:text-[#FFF6E5]'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" strokeWidth={2} />
                        <span>Added to bag</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" strokeWidth={1.75} />
                        <span className="tabular-nums">Add jar · ₹{pairing.jarPrice}</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
