import { useMemo, useState } from 'react';
import { Check, Mail, Star, Trash2 } from 'lucide-react';
import { FLIGHT_FLAVORS } from '../data/catalog';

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

interface FeedbackSectionProps {
  onNotify?: (message: string) => void;
}

export function FeedbackSection({ onNotify }: FeedbackSectionProps) {
  const [entries, setEntries] = useState<FeedbackEntry[]>(() => readFeedback());
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [product, setProduct] = useState<string>(PRODUCT_OPTIONS[0]);
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<FeedbackEntry | null>(null);

  const averageRating = useMemo(() => {
    if (entries.length === 0) return null;
    const sum = entries.reduce((acc, item) => acc + item.rating, 0);
    return (sum / entries.length).toFixed(1);
  }, [entries]);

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
    <section
      id="feedback"
      className="border-t border-[#E2DFD8] bg-[#F8F7F4] py-16 sm:py-24"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Feedback Submission Form */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#1F3A2C] mb-2">
              Customer feedback · Small-batch notes
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#1A1918]">
              Tell us how your jar tasted
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#5C5852]">
              Every batch gets better from your notes — too fiery, just tangy enough, or a
              flavor you want us to sun-cure next.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-8 bg-white border border-[#E2DFD8] p-6 space-y-4"
              noValidate
            >
              {/* Star rating selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-[#1A1918]">Rating</span>
                  <span className="text-xs text-[#5C5852] tabular-nums">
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
                        className="p-1.5 rounded-sm hover:bg-[#F0EEE9] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A2C]"
                      >
                        <Star
                          className={`w-5 h-5 transition-colors ${
                            filled
                              ? 'fill-[#9A5B13] text-[#9A5B13]'
                              : 'fill-transparent text-[#C9C4BA]'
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
                  className="block text-xs font-medium text-[#1A1918] mb-1"
                >
                  Which pickle or box?
                </label>
                <select
                  id="feedback-product"
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E2DFD8] rounded-sm focus:outline-none focus:border-[#1F3A2C]"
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
                    className="block text-xs font-medium text-[#1A1918] mb-1"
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
                    className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E2DFD8] rounded-sm focus:outline-none focus:border-[#1F3A2C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="feedback-area"
                    className="block text-xs font-medium text-[#1A1918] mb-1"
                  >
                    Area (optional)
                  </label>
                  <input
                    id="feedback-area"
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="Wakad / Baner"
                    className="w-full min-h-[42px] px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E2DFD8] rounded-sm focus:outline-none focus:border-[#1F3A2C]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="feedback-comment"
                  className="block text-xs font-medium text-[#1A1918] mb-1"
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
                  className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E2DFD8] rounded-sm focus:outline-none focus:border-[#1F3A2C]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-[#8F2D1E]" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-medium text-[#F8F7F4] bg-[#1F3A2C] hover:bg-[#162B20] transition-colors rounded-sm cursor-pointer"
              >
                Submit Feedback
              </button>

              {lastSubmitted && (
                <div className="pt-3 border-t border-[#E2DFD8] flex flex-col gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#1F3A2C]">
                    <Check className="w-4 h-4" strokeWidth={2.5} />
                    <span>Saved your note for {lastSubmitted.product}.</span>
                  </span>
                  <a
                    href={buildMailtoHref(lastSubmitted)}
                    className="inline-flex items-center gap-1.5 text-[#5C5852] hover:text-[#1A1918] underline underline-offset-4"
                  >
                    <Mail className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Email a copy to {RECIPIENT_EMAIL}</span>
                  </a>
                </div>
              )}
            </form>
          </div>

          {/* Right: Live Feedback Wall */}
          <div className="lg:col-span-7 lg:pl-12 lg:border-l border-[#E2DFD8]">
            <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-[#E2DFD8]">
              <h3 className="font-display text-2xl font-medium text-[#1A1918]">
                Recent tasting notes
              </h3>
              {averageRating && (
                <p className="text-sm text-[#5C5852] tabular-nums shrink-0">
                  <span className="font-semibold text-[#1A1918]">{averageRating} / 5</span> ·{' '}
                  {entries.length} {entries.length === 1 ? 'note' : 'notes'}
                </p>
              )}
            </div>

            {entries.length === 0 ? (
              <div className="py-12 border-b border-[#E2DFD8]">
                <p className="font-display text-xl text-[#1A1918]">
                  No notes submitted yet
                </p>
                <p className="text-sm text-[#5C5852] mt-2 max-w-[46ch] leading-relaxed">
                  Be the first to rate a jar or the 4 × 100g Tester Pickle Box. Your feedback
                  appears right here immediately and helps us dial in our next sun-curing batch.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E2DFD8]">
                {entries.map((entry) => {
                  const formattedDate = new Date(entry.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });
                  return (
                    <li key={entry.id} className="py-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C5852]">
                            <span className="font-semibold text-[#1A1918]">
                              {entry.name}
                            </span>
                            {entry.area && <span>· {entry.area}</span>}
                            <span>· {entry.product}</span>
                            <span>· {formattedDate}</span>
                          </div>
                          <div className="mt-1.5 flex items-center gap-1 text-xs text-[#9A5B13]">
                            <span className="flex items-center gap-0.5" aria-hidden="true">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <Star
                                  key={n}
                                  className={`w-3.5 h-3.5 ${
                                    n <= entry.rating
                                      ? 'fill-[#9A5B13] text-[#9A5B13]'
                                      : 'fill-transparent text-[#C9C4BA]'
                                  }`}
                                />
                              ))}
                            </span>
                            <span className="ml-1 tabular-nums text-[#5C5852]">
                              {entry.rating}/5 · {RATING_LABELS[entry.rating]}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemove(entry.id)}
                          aria-label={`Remove feedback by ${entry.name}`}
                          className="p-1 text-[#5C5852] hover:text-[#8F2D1E] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#1A1918]">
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
    </section>
  );
}
