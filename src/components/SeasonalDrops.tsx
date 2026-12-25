import { useMemo, useState } from 'react';
import { Bell, Check, Mail, X } from 'lucide-react';
import type { DropItem, DropStatus, WaitlistEntry } from '../types/store';
import { Countdown } from './Countdown';
import { SafeImage } from './SafeImage';
import { ParallaxLayer } from './ScrollTransition';

type FilterTab = 'all' | DropStatus;

interface SeasonalDropsProps {
  drops: DropItem[];
  targetTimestamps: Record<string, number>;
  remainingById: Record<string, number>;
  waitlist: WaitlistEntry[];
  onAddDropToBag: (drop: DropItem) => void;
  onJoinWaitlist: (drop: DropItem, email: string, jarPreference: string) => void;
  onRemoveWaitlist: (entryId: string) => void;
}

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Batches' },
  { id: 'open', label: 'Open Now' },
  { id: 'preorder', label: 'Pre-Order' },
  { id: 'waitlist', label: 'Waitlist' },
];

const STATUS_LABEL: Record<DropStatus, string> = {
  open: 'Open Now',
  preorder: 'Pre-Order',
  waitlist: 'Waitlist Only',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SeasonalDrops({
  drops,
  targetTimestamps,
  remainingById,
  waitlist,
  onAddDropToBag,
  onJoinWaitlist,
  onRemoveWaitlist,
}: SeasonalDropsProps) {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [activeWaitlistDrop, setActiveWaitlistDrop] = useState<DropItem | null>(null);
  const [modalEmail, setModalEmail] = useState('');
  const [modalPreference, setModalPreference] = useState('1 × 300g jar');
  const [modalError, setModalError] = useState('');
  const [modalSubmitted, setModalSubmitted] = useState(false);

  // Quick multi-flavor email alert bar state
  const [quickEmail, setQuickEmail] = useState('');
  const [quickFlavors, setQuickFlavors] = useState<string[]>([
    'kathal-jackfruit',
    'red-chilli-schezwan',
  ]);
  const [quickError, setQuickError] = useState('');
  const [quickSuccess, setQuickSuccess] = useState('');

  const filteredDrops = useMemo(() => {
    if (filter === 'all') return drops;
    return drops.filter((d) => d.status === filter);
  }, [drops, filter]);

  const waitlistDropIds = useMemo(
    () => new Set(waitlist.map((entry) => entry.dropId)),
    [waitlist],
  );

  const openWaitlistModal = (drop: DropItem) => {
    setActiveWaitlistDrop(drop);
    setModalEmail('');
    setModalPreference('1 × 300g jar');
    setModalError('');
    setModalSubmitted(false);
  };

  const closeWaitlistModal = () => {
    setActiveWaitlistDrop(null);
    setModalError('');
    setModalSubmitted(false);
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWaitlistDrop) return;
    const trimmed = modalEmail.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setModalError('Enter a valid email address so we can notify you before public release.');
      return;
    }
    onJoinWaitlist(activeWaitlistDrop, trimmed, modalPreference);
    setModalError('');
    setModalSubmitted(true);
  };

  const toggleQuickFlavor = (dropId: string) => {
    setQuickFlavors((prev) =>
      prev.includes(dropId) ? prev.filter((id) => id !== dropId) : [...prev, dropId],
    );
    setQuickSuccess('');
  };

  const handleQuickAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickEmail.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setQuickError('Please enter a valid email address.');
      setQuickSuccess('');
      return;
    }
    if (quickFlavors.length === 0) {
      setQuickError('Select at least one upcoming flavor to watch.');
      setQuickSuccess('');
      return;
    }

    let addedCount = 0;
    quickFlavors.forEach((flavorId) => {
      const drop = drops.find((d) => d.id === flavorId);
      if (drop) {
        onJoinWaitlist(drop, trimmed, 'Early access alert');
        addedCount += 1;
      }
    });

    setQuickError('');
    setQuickSuccess(
      `Alert saved for ${addedCount} seasonal ${addedCount === 1 ? 'batch' : 'batches'}. We will email ${trimmed} 2 hours before sealing opens.`,
    );
    setQuickEmail('');
  };

  return (
    <section id="drops" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E2DFD8]">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#5C5852] mb-2">
            Seasonal batches · Small-run curing
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1A1918]">
            Pre-order drops &amp; batch countdowns
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#5C5852]">
            We seal only 40 to 60 jars per harvest across our six house flavors so nothing sits
            on a shelf. Reserve open jars before the timer closes, or join the waitlist for
            upcoming runs like Red Chilli (Schezwan Style).
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter seasonal drops"
          className="inline-flex items-center gap-1 p-1 bg-[#F0EEE9] rounded-sm self-start lg:self-auto"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A2C] ${
                  isActive
                    ? 'bg-white text-[#1A1918] shadow-xs'
                    : 'text-[#5C5852] hover:text-[#1A1918]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product drop grid */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
        {filteredDrops.map((drop) => {
          const remaining = remainingById[drop.id] ?? drop.remainingJars;
          const isSoldOut = remaining <= 0 && drop.status !== 'waitlist';
          const reservedCount = Math.max(0, drop.totalJars - remaining);
          const progressPct =
            drop.status === 'waitlist'
              ? 100
              : Math.min(100, Math.round((reservedCount / drop.totalJars) * 100));
          const isSubscribed = waitlistDropIds.has(drop.id);
          const liveWaitlistCount =
            drop.waitlistBaseCount + waitlist.filter((w) => w.dropId === drop.id).length;

          return (
            <article
              key={drop.id}
              className="group flex flex-col h-full bg-white border border-[#E2DFD8] transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F0EEE9]">
                <ParallaxLayer rangeY={22} scale={1.12} className="w-full h-full">
                  <SafeImage
                    src={drop.image}
                    alt={`${drop.name} (${drop.localName}) homemade pickle jar`}
                    fallbackTitle={drop.name}
                    accentHex={drop.accentHex}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </ParallaxLayer>
              </div>

              <div className="flex flex-col flex-1 p-5 sm:p-6">
                {/* Clean unboxed metadata row */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C5852] mb-2">
                  <span>
                    {drop.batchCode} · {drop.heat}
                  </span>
                  <span
                    className={`font-semibold ${
                      drop.status === 'preorder'
                        ? 'text-[#9A5B13]'
                        : drop.status === 'waitlist' || isSoldOut
                          ? 'text-[#5C5852]'
                          : 'text-[#1F3A2C]'
                    }`}
                  >
                    {isSoldOut ? 'Batch Sold Out' : STATUS_LABEL[drop.status]}
                  </span>
                </div>

                {/* Title & price baseline */}
                <div className="flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-medium text-[#1A1918] leading-snug">
                      {drop.name}
                    </h3>
                    <p className="text-xs text-[#5C5852] mt-0.5 truncate">
                      {drop.localName} · {drop.weight}
                    </p>
                  </div>
                  <span className="text-base font-semibold text-[#1A1918] tabular-nums shrink-0">
                    ₹{drop.price}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#5C5852]">
                  {drop.description}
                </p>

                {/* Live countdown timer */}
                <div className="mt-5">
                  <Countdown
                    targetTimestamp={targetTimestamps[drop.id]}
                    label={drop.countdownLabel}
                  />
                </div>

                {/* Batch quantity tracker */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    {drop.status === 'waitlist' ? (
                      <>
                        <span className="text-[#1A1918] font-medium tabular-nums">
                          {drop.totalJars} jars planned for next cure
                        </span>
                        <span className="text-[#5C5852] tabular-nums">
                          {liveWaitlistCount} on alert list
                        </span>
                      </>
                    ) : isSoldOut ? (
                      <>
                        <span className="text-[#8F2D1E] font-medium">
                          All {drop.totalJars} jars claimed
                        </span>
                        <span className="text-[#5C5852] tabular-nums">
                          {liveWaitlistCount} waiting
                        </span>
                      </>
                    ) : drop.status === 'preorder' ? (
                      <>
                        <span className="text-[#9A5B13] font-medium tabular-nums">
                          {reservedCount} of {drop.totalJars} jars reserved
                        </span>
                        <span className="text-[#5C5852] tabular-nums">
                          {remaining} left
                        </span>
                      </>
                    ) : (
                      <>
                        <span
                          className={`font-medium tabular-nums ${
                            remaining <= 10 ? 'text-[#8F2D1E]' : 'text-[#1F3A2C]'
                          }`}
                        >
                          {remaining} of {drop.totalJars} jars left
                        </span>
                        <span className="text-[#5C5852] tabular-nums">
                          {progressPct}% claimed
                        </span>
                      </>
                    )}
                  </div>
                  <div
                    className="h-1.5 w-full bg-[#F0EEE9] overflow-hidden"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={drop.totalJars}
                    aria-valuenow={drop.status === 'waitlist' ? 0 : reservedCount}
                    aria-label={`${drop.name} batch allocation`}
                  >
                    <div
                      className={`h-full transition-all duration-300 ${
                        drop.status === 'waitlist'
                          ? 'bg-[#E2DFD8]'
                          : drop.status === 'preorder'
                            ? 'bg-[#9A5B13]'
                            : remaining <= 10
                              ? 'bg-[#8F2D1E]'
                              : 'bg-[#1F3A2C]'
                      }`}
                      style={{ width: `${drop.status === 'waitlist' ? 100 : progressPct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-[#5C5852]">{drop.dispatchNote}</p>
                </div>

                {/* Action buttons pushed to bottom for clean card alignment */}
                <div className="mt-auto pt-5 flex items-center gap-2.5">
                  {drop.status === 'waitlist' || isSoldOut ? (
                    <button
                      type="button"
                      onClick={() => openWaitlistModal(drop)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#F8F7F4] bg-[#1F3A2C] hover:bg-[#162B20] transition-colors rounded-sm whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A2C]"
                    >
                      {isSubscribed ? (
                        <>
                          <Check className="w-4 h-4" strokeWidth={2} />
                          <span>Alert active · Update</span>
                        </>
                      ) : (
                        <>
                          <Bell className="w-4 h-4" strokeWidth={1.75} />
                          <span>Join Email Waitlist</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onAddDropToBag(drop)}
                        className="flex-1 inline-flex items-center justify-center px-3.5 py-2.5 text-sm font-medium text-[#F8F7F4] bg-[#1F3A2C] hover:bg-[#162B20] transition-colors rounded-sm whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A2C]"
                      >
                        {drop.status === 'preorder'
                          ? `Pre-Order · ₹${drop.price}`
                          : `Add Jar · ₹${drop.price}`}
                      </button>
                      <button
                        type="button"
                        onClick={() => openWaitlistModal(drop)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-medium text-[#1A1918] border border-[#E2DFD8] hover:border-[#1A1918] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A2C]"
                        aria-label={`Email alert for ${drop.name}`}
                      >
                        {isSubscribed ? (
                          <Check className="w-4 h-4 text-[#1F3A2C]" strokeWidth={2} />
                        ) : (
                          <Bell className="w-4 h-4 text-[#5C5852]" strokeWidth={1.75} />
                        )}
                        <span>{isSubscribed ? 'Saved' : 'Alert'}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Dedicated Email Waitlist Alert Strip for Upcoming Flavors */}
      <div className="mt-14 pt-10 border-t border-[#E2DFD8]">
        <div className="bg-[#F0EEE9] p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1F3A2C] mb-2">
                <Mail className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Early Batch Alerts</span>
              </div>
              <h3 className="font-display text-2xl sm:text-[26px] font-medium text-[#1A1918] leading-snug">
                Never miss a seasonal jar release
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5C5852]">
                Choose the flavors you want to catch next — including Kathal (Jackfruit), Whole
                Red Chilli, and Red Chilli (Schezwan Style). Waitlist subscribers receive a
                private link two hours before we open pre-orders publicly.
              </p>
            </div>

            <form
              onSubmit={handleQuickAlertSubmit}
              className="lg:col-span-7 flex flex-col gap-4"
              noValidate
            >
              <div>
                <span className="block text-xs font-medium text-[#5C5852] mb-2">
                  Select upcoming flavors to track
                </span>
                <div className="flex flex-wrap gap-2">
                  {drops.map((drop) => {
                    const selected = quickFlavors.includes(drop.id);
                    return (
                      <button
                        key={drop.id}
                        type="button"
                        onClick={() => toggleQuickFlavor(drop.id)}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap cursor-pointer ${
                          selected
                            ? 'bg-[#1F3A2C] border-[#1F3A2C] text-[#F8F7F4]'
                            : 'bg-white border-[#E2DFD8] text-[#1A1918] hover:border-[#1A1918]'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
                        <span>{drop.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <label htmlFor="quick-waitlist-email" className="sr-only">
                  Email address for waitlist alerts
                </label>
                <input
                  id="quick-waitlist-email"
                  type="email"
                  value={quickEmail}
                  onChange={(e) => {
                    setQuickEmail(e.target.value);
                    if (quickError) setQuickError('');
                  }}
                  placeholder="you@example.com"
                  className="flex-1 min-h-[44px] px-4 py-2.5 text-sm bg-white border border-[#E2DFD8] text-[#1A1918] placeholder:text-[#5C5852]/70 rounded-sm focus:outline-none focus:border-[#1F3A2C]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-6 py-2.5 text-sm font-medium text-[#F8F7F4] bg-[#1F3A2C] hover:bg-[#162B20] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A2C]"
                >
                  Notify Me Before Drop
                </button>
              </div>

              {quickError && (
                <p className="text-xs font-medium text-[#8F2D1E]" role="alert">
                  {quickError}
                </p>
              )}
              {quickSuccess && (
                <p className="text-xs font-medium text-[#1F3A2C]" role="status">
                  {quickSuccess}
                </p>
              )}

              {waitlist.length > 0 && (
                <div className="pt-3 border-t border-[#E2DFD8]">
                  <p className="text-xs font-medium text-[#5C5852] mb-2">
                    Your saved drop alerts ({waitlist.length})
                  </p>
                  <ul className="divide-y divide-[#E2DFD8]/80">
                    {waitlist.map((entry) => (
                      <li
                        key={entry.id}
                        className="py-2 flex items-center justify-between gap-4 text-xs"
                      >
                        <div className="min-w-0 truncate">
                          <span className="font-medium text-[#1A1918]">{entry.dropName}</span>
                          <span className="text-[#5C5852]">
                            {' '}
                            · {entry.email} · {entry.jarPreference}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveWaitlist(entry.id)}
                          className="text-[#5C5852] hover:text-[#8F2D1E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Waitlist Alert Modal */}
      {activeWaitlistDrop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1918]/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="waitlist-modal-title"
          onClick={closeWaitlistModal}
        >
          <div
            className="w-full max-w-md bg-white border border-[#E2DFD8] p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#5C5852]">
                  {activeWaitlistDrop.batchCode} · {activeWaitlistDrop.season}
                </p>
                <h3
                  id="waitlist-modal-title"
                  className="font-display text-2xl font-medium text-[#1A1918] mt-1"
                >
                  {activeWaitlistDrop.name} alerts
                </h3>
              </div>
              <button
                type="button"
                onClick={closeWaitlistModal}
                className="p-1.5 text-[#5C5852] hover:text-[#1A1918] transition-colors cursor-pointer"
                aria-label="Close waitlist dialog"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            {modalSubmitted ? (
              <div className="mt-5 pt-5 border-t border-[#E2DFD8]">
                <p className="text-sm font-medium text-[#1F3A2C]">
                  You are on the early-access list.
                </p>
                <p className="mt-2 text-sm text-[#5C5852] leading-relaxed">
                  We saved <span className="font-medium text-[#1A1918]">{modalEmail}</span> for{' '}
                  {activeWaitlistDrop.name} ({modalPreference}). Expect a single email 2 hours
                  before jars open so we never overproduce.
                </p>
                <button
                  type="button"
                  onClick={closeWaitlistModal}
                  className="mt-6 w-full py-2.5 px-4 text-sm font-medium text-[#F8F7F4] bg-[#1F3A2C] hover:bg-[#162B20] transition-colors rounded-sm cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleModalSubmit} className="mt-5 space-y-4" noValidate>
                <p className="text-sm text-[#5C5852] leading-relaxed">
                  Tell us how many jars you might like — this helps us size the next sun-curing
                  batch accurately.
                </p>

                <div>
                  <label
                    htmlFor="waitlist-email-input"
                    className="block text-xs font-medium text-[#1A1918] mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="waitlist-email-input"
                    type="email"
                    required
                    value={modalEmail}
                    onChange={(e) => {
                      setModalEmail(e.target.value);
                      if (modalError) setModalError('');
                    }}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-[#E2DFD8] text-[#1A1918] rounded-sm focus:outline-none focus:border-[#1F3A2C]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#1A1918] mb-1.5">
                    Expected quantity
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {['1 × 300g jar', '2 × 300g jars', 'Gift box'].map((pref) => (
                      <button
                        key={pref}
                        type="button"
                        onClick={() => setModalPreference(pref)}
                        className={`py-2 px-2 text-xs font-medium border rounded-sm transition-colors cursor-pointer ${
                          modalPreference === pref
                            ? 'bg-[#1F3A2C] border-[#1F3A2C] text-[#F8F7F4]'
                            : 'bg-white border-[#E2DFD8] text-[#1A1918] hover:border-[#1A1918]'
                        }`}
                      >
                        {pref}
                      </button>
                    ))}
                  </div>
                </div>

                {modalError && (
                  <p className="text-xs font-medium text-[#8F2D1E]" role="alert">
                    {modalError}
                  </p>
                )}

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={closeWaitlistModal}
                    className="flex-1 py-2.5 px-4 text-sm font-medium text-[#1A1918] border border-[#E2DFD8] hover:border-[#1A1918] transition-colors rounded-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 px-4 text-sm font-medium text-[#F8F7F4] bg-[#1F3A2C] hover:bg-[#162B20] transition-colors rounded-sm cursor-pointer"
                  >
                    Save Email Alert
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
