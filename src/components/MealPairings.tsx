import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { MEAL_PAIRINGS } from '../data/catalog';
import type { MealPairing } from '../types/store';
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
      <div className="max-w-2xl pb-8 border-b border-[#E2DFD8]">
        <p className="text-xs font-medium text-[#5C5852] mb-2">
          Meal-pairing guides · Quick table combos
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1A1918]">
          What to spoon them on tonight
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#5C5852]">
          Skip the guesswork. Here are our favorite everyday pairings — from tiffin theplas to
          late-night khichdi — with one-click jars.
        </p>
      </div>

      <div className="divide-y divide-[#E2DFD8]">
        {MEAL_PAIRINGS.map((pairing, idx) => {
          const isAdded = recentlyAddedId === pairing.id;
          return (
            <article
              key={pairing.id}
              className="py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
            >
              {/* Index & Photo thumbnail */}
              <div className="md:col-span-3 flex items-center gap-4">
                <span className="text-xs font-medium text-[#5C5852] tabular-nums w-6 shrink-0">
                  0{idx + 1}.
                </span>
                <div className="w-24 h-[72px] shrink-0 overflow-hidden bg-[#F0EEE9] border border-[#E2DFD8]">
                  <SafeImage
                    src={pairing.image}
                    alt={`${pairing.pickleName} paired with ${pairing.dish}`}
                    fallbackTitle={pairing.pickleName}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Pairing combo prose */}
              <div className="md:col-span-6">
                <div className="text-xs text-[#5C5852] mb-1">
                  {pairing.prepTime} · {pairing.heat} · {pairing.jarWeight}
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-medium text-[#1A1918] leading-snug">
                  {pairing.dish}{' '}
                  <span className="text-[#5C5852] font-normal">+</span>{' '}
                  {pairing.pickleName}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5C5852] max-w-[60ch]">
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
                      ? 'bg-[#1F3A2C] border-[#1F3A2C] text-[#F8F7F4]'
                      : 'bg-white border-[#1A1918] text-[#1A1918] hover:bg-[#1F3A2C] hover:border-[#1F3A2C] hover:text-[#F8F7F4]'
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
    </section>
  );
}
