import { useEffect, useMemo, useState } from 'react';
import { Check, Mail, Star, Trash2, X } from 'lucide-react';
import { FLIGHT_FLAVORS } from '../data/catalog';
import { JharokhaDivider, LotusCornerFrame } from './IndianMotifs';

const STORAGE_KEY = 'picklebox_feedback_v1';
const RECIPIENT_EMAIL = 'ankeshv.584@gmail.com';

const RATING_LABELS: Record<number, string> = {
  1: 'Needs work',
  2: 'Okay',
  3: 'Good',
  4: 'Really liked it',
  5: 'Loved it',
};

const PRODUCT_OPTIONS = [
  'Overall Experience',
  'Tester Pickle Box (4 × 100g)',
  ...FLIGHT_FLAVORS.map((f) => f.name),
];

export interface FeedbackEntry {
  id: string;
  name: string;
  area: string;
  product: string;
  rating: number;
  comment: string;
  createdAt: string;
}

function readFeedback(): FeedbackEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as FeedbackEntry[]) : [];
  } catch {
    return [];
  }
}

interface FeedbackDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify?: (message: string) => void;
}

export function FeedbackDrawer({ isOpen, onClose, onNotify }: FeedbackDrawerProps) {
  const [entries, setEntries] = useState<FeedbackEntry[]>(() => readFeedback());
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [product, setProduct] = useState<string>(PRODUCT_OPTIONS[0]);
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<FeedbackEntry | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const averageRating = useMemo(() => {
    if (entries.length === 0) return null;
    const sum = entries.reduce((acc, item) => acc + item.rating, 0);
    return (sum / entries.length).toFixed(1);
  }, [entries]);

  if (!isOpen) return null;

  const persist = (next: FeedbackEntry[]) => {
    setEntries(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedComment = comment.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (trimmedComment.length < 5) {
      setError('Please share a short note about the taste, spice level, or experience.');
      return;
    }

    const entry: FeedbackEntry = {
      id: `FB-${Date.now()}`,
      name: trimmedName,
      area: area.trim(),
      product,
      rating,
      comment: trimmedComment,
      createdAt: new Date().toISOString(),
    };

    persist([entry, ...entries]);
    setLastSubmitted(entry);
    setName('');
    setArea('');
    setComment('');
    setRating(5);
    setProduct(PRODUCT_OPTIONS[0]);
    setError('');
    onNotify?.('Thank you — your feedback has been saved.');
  };

  const handleRemove = (id: string) => {
    persist(entries.filter((item) => item.id !== id));
    if (lastSubmitted?.id === id) setLastSubmitted(null);
    onNotify?.('Feedback entry removed');
  };

  const buildMailtoHref = (entry: FeedbackEntry) => {
    const subject = `Picklebox Feedback (${entry.rating}/5): ${entry.product} — ${entry.name}`;
    const body = [
      `Name: ${entry.name}`,
      entry.area ? `Area: ${entry.area}` : null,
      `Product: ${entry.product}`,
      `Rating: ${entry.rating} / 5 (${RATING_LABELS[entry.rating]})`,
      '',
      'Feedback:',
      entry.comment,
    ]
      .filter(Boolean)
      .join('\n');

    return `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  };

  const activeStars = hoverRating || rating;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#26110E]/50 backdrop-blur-[2px] animate-fade-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[600px] h-full bg-[#FFF6E5] rajasthan-bandhani-bg border-l border-[#DDA15E] flex flex-col animate-slide-in-right shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rajasthan-trim shrink-0" aria-hidden="true" />

        {/* Drawer Header */}
        <div className="px-6 py-4 bg-[#FFFDFA] border-b border-[#E4BA82] flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-semibold text-[#B81D4E]">
              Guest Book · Small-batch notes
            </p>
            <h2
              id="feedback-drawer-title"
              className="font-display text-2xl font-semibold text-[#26110E] leading-tight"
            >
              Tell us how your jar tasted
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback panel"
            className="p-2 -mr-2 text-[#64382A] hover:text-[#26110E] hover:bg-[#FBE6D6] rounded-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B81D4E]"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-6 space-y-8">
          <p className="text-sm leading-relaxed text-[#64382A]">
            Every batch gets better from your notes — too fiery, just tangy enough, or a
            flavor you want us to sun-cure next.
          </p>

          {/* Feedback Form */}
          <form
            onSubmit={handleSubmit}
            className="relative bg-[#FFFDFA] indian-frame p-6 space-y-4"
            noValidate
          >
            <LotusCornerFrame size={16} />

            {/* Star rating selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#26110E]">Rating</span>
                <span className="text-xs text-[#64382A] tabular-nums">
                  {activeStars} / 5 · {RATING_LABELS[activeStars]}
                </span>
              </div>
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((value) => {
                  const filled = value <= activeStars;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={rating === value}
                      aria-label={`${value} out of 5 stars`}
                      onClick={() => setRating(value)}
                      onMouseEnter={() => setHoverRating(value)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1.5 rounded-sm hover:bg-[#FBE6D6] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B81D4E]"
                    >
                      <Star
                        className={`w-5 h-5 transition-colors ${
                          filled
                            ? 'fill-[#D97706] text-[#D97706]'
                            : 'fill-transparent text-[#D5BFA1]'
                        }`}
                        strokeWidth={1.75}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="feedback-product"
                className="block text-xs font-medium text-[#26110E] mb-1"
              >
                Which pickle or box?
              </label>
              <select
                id="feedback-product"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#FFF6E5] border border-[#E4BA82] rounded-sm focus:outline-none focus:border-[#B81D4E]"
              >
                {PRODUCT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="feedback-name"
                  className="block text-xs font-medium text-[#26110E] mb-1"
                >
                  Your name
                </label>
                <input
                  id="feedback-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Meera Patil"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#FFF6E5] border border-[#E4BA82] rounded-sm focus:outline-none focus:border-[#B81D4E]"
                />
              </div>
              <div>
                <label
                  htmlFor="feedback-area"
                  className="block text-xs font-medium text-[#26110E] mb-1"
                >
                  Area (optional)
                </label>
                <input
                  id="feedback-area"
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Wakad / Baner"
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#FFF6E5] border border-[#E4BA82] rounded-sm focus:outline-none focus:border-[#B81D4E]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="feedback-comment"
                className="block text-xs font-medium text-[#26110E] mb-1"
              >
                Your feedback
              </label>
              <textarea
                id="feedback-comment"
                rows={3}
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Share notes on spice heat, oil balance, packaging, or pickup..."
                className="w-full px-3 py-2 text-sm bg-[#FFF6E5] border border-[#E4BA82] rounded-sm focus:outline-none focus:border-[#B81D4E]"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-[#B52328]" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-medium text-[#FFF6E5] bg-[#B81D4E] hover:bg-[#92143B] transition-colors rounded-sm cursor-pointer"
            >
              Submit Feedback
            </button>

            {lastSubmitted && (
              <div className="pt-3 border-t border-[#E4BA82] flex flex-col gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0A6E6E]">
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                  <span>Saved your note for {lastSubmitted.product}.</span>
                </span>
                <a
                  href={buildMailtoHref(lastSubmitted)}
                  className="inline-flex items-center gap-1.5 text-[#64382A] hover:text-[#26110E] underline underline-offset-4"
                >
                  <Mail className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Email a copy to {RECIPIENT_EMAIL}</span>
                </a>
              </div>
            )}
          </form>

          <JharokhaDivider label="Recent Tasting Notes" />

          {/* Live Feedback Wall */}
          <div>
            {averageRating && (
              <p className="text-xs text-[#64382A] tabular-nums mb-4">
                <span className="font-semibold text-[#26110E]">{averageRating} / 5</span> ·{' '}
                {entries.length} {entries.length === 1 ? 'note' : 'notes'}
              </p>
            )}

            {entries.length === 0 ? (
              <div className="py-8 px-5 bg-[#FFFDFA] border border-[#E4BA82]">
                <p className="font-display text-lg font-semibold text-[#26110E]">
                  No notes submitted yet
                </p>
                <p className="text-sm text-[#64382A] mt-1.5 leading-relaxed">
                  Be the first to rate a jar or the 4 × 100g Tester Pickle Box. Your feedback
                  appears right here immediately and helps us dial in our next batch.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E4BA82] bg-[#FFFDFA] border border-[#E4BA82] px-5">
                {entries.map((entry) => {
                  const formattedDate = new Date(entry.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });
                  return (
                    <li key={entry.id} className="py-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64382A]">
                            <span className="font-semibold text-[#26110E]">
                              {entry.name}
                            </span>
                            {entry.area && <span>· {entry.area}</span>}
                            <span>· {entry.product}</span>
                            <span>· {formattedDate}</span>
                          </div>
                          <div className="mt-1.5 flex items-center gap-1 text-xs text-[#D97706]">
                            <span className="flex items-center gap-0.5" aria-hidden="true">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <Star
                                  key={n}
                                  className={`w-3.5 h-3.5 ${
                                    n <= entry.rating
                                      ? 'fill-[#D97706] text-[#D97706]'
                                      : 'fill-transparent text-[#D5BFA1]'
                                  }`}
                                />
                              ))}
                            </span>
                            <span className="ml-1 tabular-nums text-[#64382A]">
                              {entry.rating}/5 · {RATING_LABELS[entry.rating]}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemove(entry.id)}
                          aria-label={`Remove feedback by ${entry.name}`}
                          className="p-1 text-[#64382A] hover:text-[#B52328] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#26110E]">
                        {entry.comment}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
